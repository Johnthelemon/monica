import { href } from '../lib/router';
import { Icon } from './Icon';

interface HeaderProps {
  stars: number;
}

export function Header({ stars }: HeaderProps) {
  return (
    <header className="app-header">
      <h1 className="app-logo">Monica</h1>
      <div className="header-actions">
        <span className="star-chip" aria-label={`${stars} Michelin-Sterne`}>
          <span style={{ color: 'var(--color-amber)', display: 'flex' }}>
            <Icon name="star" size={18} filled />
          </span>
          {stars}
        </span>
        <a className="icon-button icon-button-night" href={href({ name: 'profile' })} aria-label="Profil und Allergien">
          <Icon name="user" size={22} />
        </a>
      </div>
    </header>
  );
}
