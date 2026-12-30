import { lazy, Suspense, useState } from 'react';
import { BottomNav, type Tab } from './components/BottomNav';
import { Header } from './components/Header';
import { useAuth } from './lib/auth';
import { href, navigate, useRoute } from './lib/router';
import { Placeholder } from './screens/Placeholder';
import { ProfileScreen } from './screens/ProfileScreen';
import { RecipeDetail } from './screens/RecipeDetail';
import { RecipeList } from './screens/RecipeList';
import { ScreenTest } from './screens/ScreenTest';

// Only the author needs the editor, so everyone else never downloads it.
const Editor = lazy(() => import('./screens/Editor').then((m) => ({ default: m.Editor })));

const placeholders: Record<Exclude<Tab, 'recipes'>, { title: string; text: string }> = {
  shopping: {
    title: 'Einkauf',
    text: 'Deine Einkaufslisten, sortiert nach Supermarkt-Bereich.',
  },
  library: {
    title: 'Deine Library',
    text: 'Alles, was du schon gekocht hast, mit Fotos und Notizen.',
  },
  stars: {
    title: 'Michelin-Sterne',
    text: 'Koch dich zum ersten Stern: 5 Gerichte der Stufe Einfach oder höher.',
  },
};

export function App() {
  const route = useRoute();
  const [tab, setTab] = useState<Tab>('recipes');
  const { isAdmin } = useAuth();

  if (route.name === 'editor') {
    return (
      <Suspense fallback={<div className="editor" />}>
        <Editor key={route.id ?? 'new'} id={route.id} />
      </Suspense>
    );
  }

  if (route.name === 'screen-test') return <ScreenTest />;

  if (route.name === 'recipe') {
    return (
      <div className="app">
        <RecipeDetail id={route.id} />
      </div>
    );
  }

  if (route.name === 'profile') {
    return (
      <div className="app">
        <ProfileScreen />
      </div>
    );
  }

  return (
    <div className="app">
      <Header stars={0} />
      <main className="app-main">
        {tab === 'recipes' ? (
          <RecipeList />
        ) : (
          <Placeholder {...placeholders[tab]} />
        )}
      </main>
      <BottomNav
        active={tab}
        onChange={(t) => {
          setTab(t);
          if (window.location.hash !== href({ name: 'home' })) window.location.hash = href({ name: 'home' });
        }}
        onAdd={isAdmin ? () => navigate({ name: 'editor' }) : undefined}
      />
    </div>
  );
}
