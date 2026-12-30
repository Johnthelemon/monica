import { useEffect, useState } from 'react';

export type Route =
  | { name: 'home' }
  | { name: 'recipe'; id: string }
  | { name: 'profile' }
  | { name: 'editor'; id?: string }
  | { name: 'screen-test' };

function parse(hash: string): Route {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  if (parts[0] === 'rezept' && parts[1]) return { name: 'recipe', id: decodeURIComponent(parts[1]) };
  if (parts[0] === 'profil') return { name: 'profile' };
  if (parts[0] === 'neu') return { name: 'editor' };
  if (parts[0] === 'test') return { name: 'screen-test' };
  if (parts[0] === 'bearbeiten' && parts[1]) return { name: 'editor', id: decodeURIComponent(parts[1]) };
  return { name: 'home' };
}

export function href(route: Route): string {
  switch (route.name) {
    case 'home':
      return '#/';
    case 'recipe':
      return `#/rezept/${encodeURIComponent(route.id)}`;
    case 'profile':
      return '#/profil';
    case 'editor':
      return route.id ? `#/bearbeiten/${encodeURIComponent(route.id)}` : '#/neu';
    case 'screen-test':
      return '#/test';
  }
}

export function navigate(route: Route, { replace = false } = {}) {
  if (replace) window.location.replace(href(route));
  else window.location.hash = href(route);
}

/** Minimal hash router, so iOS back-swipe and links work without a server. */
export function useRoute(): Route {
  const [route, setRoute] = useState(() => parse(window.location.hash));
  useEffect(() => {
    const onChange = () => {
      setRoute(parse(window.location.hash));
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}

export function goBack(fallback: Route = { name: 'home' }) {
  if (window.history.length > 1) window.history.back();
  else window.location.hash = href(fallback);
}
