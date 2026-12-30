import { useEffect, useState } from 'react';

export type Route =
  | { name: 'home' }
  | { name: 'recipe'; id: string }
  | { name: 'profile' };

function parse(hash: string): Route {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  if (parts[0] === 'rezept' && parts[1]) return { name: 'recipe', id: decodeURIComponent(parts[1]) };
  if (parts[0] === 'profil') return { name: 'profile' };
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
  }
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
