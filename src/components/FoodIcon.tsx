import { getFood } from '../data/foods';
import { foodIcon } from '../lib/recipe';

/** The ingredient's illustration, or its initial in a soft bubble until one is drawn. */
export function FoodIcon({ foodId, size = 28 }: { foodId: string; size?: number }) {
  const src = foodIcon(foodId);
  if (src) return <img src={src} alt="" width={size} height={size} className="food-icon" />;
  const name = getFood(foodId)?.name ?? '?';
  return (
    <span className="food-icon food-icon-fallback" style={{ width: size, height: size, fontSize: size * 0.45 }} aria-hidden="true">
      {name.charAt(0)}
    </span>
  );
}
