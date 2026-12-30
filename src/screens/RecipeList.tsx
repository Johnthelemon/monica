import { useMemo, useState } from 'react';
import type { Recipe, RecipeCategory } from '../data/types';
import { DifficultyPill, Rating, TimePill } from '../components/Pills';
import { Icon } from '../components/Icon';
import { recipeNutrition, scale } from '../lib/nutrition';
import { useProfile } from '../lib/profile';
import { allergenHits, CATEGORY_LABELS, containsDisliked, ingredientName, ingredients } from '../lib/recipe';
import { useRecipes } from '../lib/recipes';
import { href } from '../lib/router';
import { ALLERGEN_LABELS } from '../data/foods';

type Filter = 'all' | RecipeCategory | 'vegetarian';

function normalize(s: string) {
  return s.toLocaleLowerCase('de-DE').normalize('NFD').replace(/[̀-ͯ]/g, '');
}

export function RecipeList() {
  const { recipes, examples, status } = useRecipes();
  const profile = useProfile();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');

  const filters = useMemo(() => {
    const used = new Set(recipes.flatMap((r) => r.categories));
    const list: { id: Filter; label: string }[] = [{ id: 'all', label: 'Alle' }];
    for (const c of Object.keys(CATEGORY_LABELS) as RecipeCategory[]) {
      if (used.has(c)) list.push({ id: c, label: CATEGORY_LABELS[c] });
    }
    if (recipes.some((r) => r.vegetarian)) list.push({ id: 'vegetarian', label: 'Vegetarisch' });
    return list;
  }, [recipes]);

  const visible = recipes.filter((r) => {
    if (filter === 'vegetarian' && !r.vegetarian) return false;
    if (filter !== 'all' && filter !== 'vegetarian' && !r.categories.includes(filter)) return false;
    if (!query.trim()) return true;
    const q = normalize(query.trim());
    return normalize(r.title).includes(q) || ingredients(r).some((n) => normalize(ingredientName(n)).includes(q));
  });

  return (
    <>
      <div className="list-tools">
        <label className="search">
          <Icon name="search" size={20} />
          <input
            type="search"
            aria-label="Rezept oder Zutat suchen"
            placeholder="Rezept oder Zutat suchen"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <div className="chips" role="group" aria-label="Kategorie">
          {filters.map((f) => (
            <button key={f.id} className="chip" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {examples && status !== 'loading' && (
        <p className="list-banner">
          Das sind Beispielrezepte. Sobald das erste echte Rezept in der Cloud ist, verschwinden sie.
        </p>
      )}
      {status === 'offline' && <p className="list-banner">Offline – du siehst die zuletzt geladenen Rezepte.</p>}

      <ul className="recipe-list">
        {visible.map((r) => (
          <li key={r.id}>
            <RecipeRow recipe={r} warnings={warningsFor(r, profile)} />
          </li>
        ))}
      </ul>
      {visible.length === 0 && <p className="list-empty">Nichts gefunden. Versuch es mit einer anderen Zutat.</p>}
    </>
  );
}

function warningsFor(recipe: Recipe, profile: ReturnType<typeof useProfile>): string | undefined {
  const hits = allergenHits(recipe, profile);
  if (hits.length) {
    const names = [...new Set(hits.map((h) => ALLERGEN_LABELS[h.allergen]))];
    return `Enthält ${names.join(', ')} · Alternative ansehen`;
  }
  if (containsDisliked(recipe, profile)) return 'Enthält etwas, das du nicht magst';
  return undefined;
}

function RecipeRow({ recipe, warnings }: { recipe: Recipe; warnings?: string }) {
  const perServing = scale(recipeNutrition(recipe.graph).total, 1 / recipe.servings);
  return (
    <a className="recipe-row" href={href({ name: 'recipe', id: recipe.id })}>
      {recipe.photos[0] ? (
        <img className="recipe-thumb" src={recipe.photos[0]} alt="" />
      ) : (
        <span className="recipe-thumb recipe-thumb-empty" aria-hidden="true">
          {recipe.title.charAt(0)}
        </span>
      )}
      <span className="recipe-row-body">
        <span className="recipe-row-title">{recipe.title}</span>
        <span className="recipe-row-meta">
          <TimePill minutes={recipe.timeMinutes} />
          <DifficultyPill difficulty={recipe.difficulty} />
          {recipe.rating && <Rating average={recipe.rating.average} />}
        </span>
        <span className="macro-pills">
          <span className="macro-pill macro-kcal">{Math.round(perServing.kcal)} kcal</span>
          <span className="macro-pill">E {Math.round(perServing.protein)}</span>
          <span className="macro-pill">K {Math.round(perServing.carbs)}</span>
          <span className="macro-pill">F {Math.round(perServing.fat)}</span>
        </span>
        {warnings && <span className="recipe-row-warning">{warnings}</span>}
      </span>
    </a>
  );
}
