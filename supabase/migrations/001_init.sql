-- Monica: initial schema (Phase 2 in workflow.md)
-- Run once in the Supabase SQL editor.

-- ---------- Admins ----------
-- Only people listed here may create or change recipes and photos.
-- The admin e-mail is inserted separately (not stored in this public file).
create table if not exists public.admins (
  email text primary key
);
alter table public.admins enable row level security;
-- No policies: nobody can read or change this table through the API.

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admins
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

-- ---------- Recipes ----------
create table if not exists public.recipes (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 200),
  categories text[] not null default '{}',
  vegetarian boolean not null default false,
  vegan boolean not null default false,
  servings integer not null default 2 check (servings between 1 and 100),
  time_minutes integer not null default 30 check (time_minutes between 0 and 10000),
  difficulty text not null default 'easy' check (difficulty in ('easy', 'medium', 'hard')),
  photos text[] not null default '{}',
  source text,
  original boolean not null default false,
  graph jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.recipes enable row level security;

create policy "recipes are readable by everyone"
  on public.recipes for select using (true);
create policy "admins insert recipes"
  on public.recipes for insert with check (public.is_admin());
create policy "admins update recipes"
  on public.recipes for update using (public.is_admin()) with check (public.is_admin());
create policy "admins delete recipes"
  on public.recipes for delete using (public.is_admin());

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists recipes_touch on public.recipes;
create trigger recipes_touch before update on public.recipes
  for each row execute function public.touch_updated_at();

-- ---------- Ratings (one per device, no login) ----------
create table if not exists public.ratings (
  recipe_id uuid not null references public.recipes (id) on delete cascade,
  device_id uuid not null,
  stars smallint not null check (stars between 1 and 5),
  created_at timestamptz not null default now(),
  primary key (recipe_id, device_id)
);
alter table public.ratings enable row level security;

create policy "ratings are readable by everyone"
  on public.ratings for select using (true);
create policy "anyone can rate"
  on public.ratings for insert with check (true);
create policy "anyone can change a rating"
  on public.ratings for update using (true) with check (true);

create or replace view public.recipe_ratings
with (security_invoker = true) as
  select recipe_id, round(avg(stars)::numeric, 1) as average, count(*)::integer as count
  from public.ratings
  group by recipe_id;

-- ---------- Photos ----------
insert into storage.buckets (id, name, public)
values ('recipe-photos', 'recipe-photos', true)
on conflict (id) do nothing;

create policy "recipe photos are public"
  on storage.objects for select using (bucket_id = 'recipe-photos');
create policy "admins upload recipe photos"
  on storage.objects for insert with check (bucket_id = 'recipe-photos' and public.is_admin());
create policy "admins change recipe photos"
  on storage.objects for update using (bucket_id = 'recipe-photos' and public.is_admin());
create policy "admins delete recipe photos"
  on storage.objects for delete using (bucket_id = 'recipe-photos' and public.is_admin());
