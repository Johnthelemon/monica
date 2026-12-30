-- Newer Supabase projects no longer grant table access to the API roles by
-- default. Row level security (001_init.sql) still decides what each role may
-- actually see or change; these grants only open the door for it.

grant usage on schema public to anon, authenticated;

grant select on public.recipes to anon, authenticated;
grant insert, update, delete on public.recipes to authenticated;

grant select, insert, update on public.ratings to anon, authenticated;

grant select on public.recipe_ratings to anon, authenticated;

grant execute on function public.is_admin() to anon, authenticated;
