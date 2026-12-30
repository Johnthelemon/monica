import { Icon } from './Icon';

export type Tab = 'recipes' | 'shopping' | 'library' | 'stars';

interface BottomNavProps {
  active: Tab;
  onChange: (tab: Tab) => void;
  /** Only the recipe author gets the "+" button. */
  onAdd?: () => void;
}

const tabs: { id: Tab; label: string; icon: 'book' | 'cart' | 'bookmark' | 'star' }[] = [
  { id: 'recipes', label: 'Rezepte', icon: 'book' },
  { id: 'shopping', label: 'Einkauf', icon: 'cart' },
  { id: 'library', label: 'Library', icon: 'bookmark' },
  { id: 'stars', label: 'Sterne', icon: 'star' },
];

export function BottomNav({ active, onChange, onAdd }: BottomNavProps) {
  const button = (t: (typeof tabs)[number]) => (
    <button
      key={t.id}
      className="nav-button"
      aria-label={t.label}
      aria-current={active === t.id ? 'page' : undefined}
      onClick={() => onChange(t.id)}
    >
      <Icon name={t.icon} />
    </button>
  );

  return (
    <nav className="bottom-nav" aria-label="Hauptnavigation">
      {tabs.slice(0, 2).map(button)}
      {onAdd && (
        <button className="nav-add" aria-label="Neues Rezept" onClick={onAdd}>
          <Icon name="plus" strokeWidth={2.2} />
        </button>
      )}
      {tabs.slice(2).map(button)}
    </nav>
  );
}
