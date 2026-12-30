import { useState } from 'react';
import { rate, useMyRating } from '../lib/ratings';

/** Lets this device give 1–5 stars to a cloud recipe. */
export function StarRating({ recipeId }: { recipeId: string }) {
  const mine = useMyRating(recipeId);
  const [error, setError] = useState(false);

  const give = async (stars: number) => {
    setError(false);
    try {
      await rate(recipeId, stars);
    } catch {
      setError(true);
    }
  };

  return (
    <div className="star-rating">
      <span className="star-rating-label">{mine ? 'Deine Bewertung' : 'Wie fandest du es?'}</span>
      <div className="star-rating-stars" role="radiogroup" aria-label="Bewertung">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            role="radio"
            aria-checked={mine === n}
            aria-label={`${n} ${n === 1 ? 'Stern' : 'Sterne'}`}
            className={mine && n <= mine ? 'on' : ''}
            onClick={() => give(n)}
          >
            ★
          </button>
        ))}
      </div>
      {error && <span className="star-rating-error">Hat nicht geklappt – bist du online?</span>}
    </div>
  );
}
