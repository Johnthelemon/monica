import type { Difficulty } from '../data/types';
import { DIFFICULTY_LABELS } from '../lib/recipe';
import { Icon } from './Icon';

export function TimePill({ minutes }: { minutes: number }) {
  return (
    <span className="pill pill-time">
      <Icon name="clock" size={13} strokeWidth={2.4} />
      {minutes} min
    </span>
  );
}

export function DifficultyPill({ difficulty }: { difficulty: Difficulty }) {
  return (
    <span className={`pill pill-${difficulty}`}>
      <Icon name="hat" size={13} strokeWidth={2.2} />
      {DIFFICULTY_LABELS[difficulty]}
    </span>
  );
}

export function Rating({ average, count }: { average: number; count?: number }) {
  return (
    <span className="rating">
      ★ {average.toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
      {count !== undefined && <span className="rating-count"> ({count})</span>}
    </span>
  );
}
