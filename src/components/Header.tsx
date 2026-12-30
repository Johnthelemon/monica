import { Icon } from './Icon';

interface HeaderProps {
  stars: number;
}

export function Header({ stars }: HeaderProps) {
  return (
    <header className="app-header">
      <h1 className="app-logo">Monica</h1>
      <button className="star-chip" aria-label={`Profil, ${stars} Michelin-Sterne`}>
        <span style={{ color: 'var(--color-amber)', display: 'flex' }}>
          <Icon name="star" size={18} filled />
        </span>
        {stars}
      </button>
    </header>
  );
}
