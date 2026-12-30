import { useMemo, useState } from 'react';
import { ALLERGEN_LABELS, getFood } from '../data/foods';
import type { Recipe, RecipeGraph } from '../data/types';
import { Icon } from '../components/Icon';
import { TrnTable } from '../components/TrnTable';
import { macroSplit, recipeNutrition, scale } from '../lib/nutrition';
import { useProfile } from '../lib/profile';
import { allergenHits, DIFFICULTY_LABELS, ingredientName } from '../lib/recipe';
import { useRecipes } from '../lib/recipes';
import { StarRating } from '../components/StarRating';
import { useAuth } from '../lib/auth';
import { goBack, href } from '../lib/router';
import { Placeholder } from './Placeholder';

const DIFFICULTY_LEVEL = { easy: 1, medium: 2, hard: 3 } as const;

/** Replaces swapped ingredients (allergy alternatives) in the graph. */
function applySwaps(graph: RecipeGraph, swaps: Record<string, string>): RecipeGraph {
  return {
    ...graph,
    nodes: graph.nodes.map((n) =>
      n.kind === 'ingredient' && swaps[n.id] ? { ...n, foodId: swaps[n.id], label: undefined } : n,
    ),
  };
}

export function RecipeDetail({ id }: { id: string }) {
  const { recipes, examples, status } = useRecipes();
  const recipe = recipes.find((r) => r.id === id);
  if (!recipe) {
    return status === 'loading' ? null : <Placeholder title="Rezept nicht gefunden" text="Vielleicht wurde es gelöscht." />;
  }
  return <RecipeView recipe={recipe} canRate={!examples} />;
}

function RecipeView({ recipe, canRate }: { recipe: Recipe; canRate: boolean }) {
  const profile = useProfile();
  const { isAdmin } = useAuth();
  const [servings, setServings] = useState(recipe.servings);
  const [swaps, setSwaps] = useState<Record<string, string>>({});

  const graph = useMemo(() => applySwaps(recipe.graph, swaps), [recipe.graph, swaps]);
  const shown = { ...recipe, graph };
  const factor = servings / recipe.servings;
  const perServing = scale(recipeNutrition(graph).total, 1 / recipe.servings);
  const split = macroSplit(perServing);
  const hits = allergenHits(shown, profile);
  const level = DIFFICULTY_LEVEL[recipe.difficulty];

  return (
    <article className="detail">
      <div className="detail-hero">
        {recipe.photos[0] ? (
          <img src={recipe.photos[0]} alt={recipe.title} />
        ) : (
          <span className="detail-hero-empty" aria-hidden="true">
            {recipe.title.charAt(0)}
          </span>
        )}
        <button className="detail-back" aria-label="Zurück" onClick={() => goBack()}>
          <Icon name="back" size={22} strokeWidth={2} />
        </button>
        {isAdmin && canRate && (
          <a className="detail-edit" href={href({ name: 'editor', id: recipe.id })}>
            <Icon name="edit" size={18} strokeWidth={2} /> Bearbeiten
          </a>
        )}
      </div>

      <div className="detail-body">
        <h1 className="detail-title">{recipe.title}</h1>

        <div className="detail-tiles">
          <div className="tile tile-time">
            <span className="tile-label">Zeit</span>
            <span className="tile-value">
              <Icon name="clock" size={15} strokeWidth={2.4} />
              {recipe.timeMinutes} min
            </span>
          </div>
          <div className={`tile tile-${recipe.difficulty}`}>
            <span className="tile-label">Niveau</span>
            <span className="tile-value">{DIFFICULTY_LABELS[recipe.difficulty]}</span>
            <span className="level-bars" aria-label={`Stufe ${level} von 3`}>
              {[1, 2, 3].map((i) => (
                <span key={i} className={i <= level ? 'on' : ''} />
              ))}
            </span>
          </div>
          <div className="tile tile-rating">
            <span className="tile-label">Bewertung</span>
            {recipe.rating ? (
              <>
                <span className="tile-value rating">★ {recipe.rating.average.toLocaleString('de-DE', { minimumFractionDigits: 1 })}</span>
                <span className="tile-sub">{recipe.rating.count} Bewertungen</span>
              </>
            ) : (
              <span className="tile-sub">noch keine</span>
            )}
          </div>
        </div>

        <section className="panel" aria-label="Portionen und Nährwerte">
          <div className="panel-row">
            <span className="panel-title">Portionen</span>
            <div className="stepper">
              <button aria-label="Weniger Portionen" onClick={() => setServings((s) => Math.max(1, s - 1))} disabled={servings <= 1}>
                <Icon name="minus" size={20} strokeWidth={2.2} />
              </button>
              <span aria-live="polite">{servings}</span>
              <button aria-label="Mehr Portionen" onClick={() => setServings((s) => Math.min(50, s + 1))}>
                <Icon name="plus" size={20} strokeWidth={2.2} />
              </button>
            </div>
          </div>
          <div className="macro-bar" aria-hidden="true">
            <span className="mb-protein" style={{ width: `${split.protein}%` }} />
            <span className="mb-carbs" style={{ width: `${split.carbs}%` }} />
            <span className="mb-fat" style={{ width: `${split.fat}%` }} />
          </div>
          <div className="macros">
            <div>
              <strong className="kcal">{Math.round(perServing.kcal)}</strong>
              <span>kcal</span>
            </div>
            <div>
              <strong>{Math.round(perServing.protein)} g</strong>
              <span>Eiweiß</span>
            </div>
            <div>
              <strong>{Math.round(perServing.carbs)} g</strong>
              <span>Kohlenh.</span>
            </div>
            <div>
              <strong>{Math.round(perServing.fat)} g</strong>
              <span>Fett</span>
            </div>
          </div>
          <span className="panel-note">pro Portion</span>
        </section>

        {hits.map(({ allergen, node }) => {
          const food = getFood(node.foodId);
          const alternative = food?.alternatives?.map(getFood).find((a) => a && !a.allergens.some((x) => profile.allergies.includes(x)));
          return (
            <div key={`${node.id}-${allergen}`} className="allergy-box">
              <div className="allergy-text">
                <strong>
                  Enthält {ALLERGEN_LABELS[allergen]} ({ingredientName(node)})
                </strong>
                {alternative ? (
                  <span>Alternative: {alternative.name}</span>
                ) : (
                  <span>{food?.alternativeNote ?? 'Leider kenne ich noch keine passende Alternative.'}</span>
                )}
              </div>
              {alternative && (
                <button onClick={() => setSwaps((s) => ({ ...s, [node.id]: alternative.id }))}>Tauschen</button>
              )}
            </div>
          );
        })}

        <div className="section-head">
          <h2>Rezept</h2>
          <span>von links nach rechts lesen</span>
        </div>
        <TrnTable graph={graph} factor={factor} allergies={profile.allergies} />

        {Object.keys(swaps).length > 0 && (
          <button className="link-button" onClick={() => setSwaps({})}>
            Original-Zutaten wiederherstellen
          </button>
        )}

        {canRate && <StarRating recipeId={recipe.id} />}

        <div className="detail-actions">
          <button className="btn-primary" disabled>
            Kochmodus starten <small>bald</small>
          </button>
          <button className="btn-secondary" disabled>
            Auf die Einkaufsliste <small>bald</small>
          </button>
        </div>
      </div>
    </article>
  );
}
