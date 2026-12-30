import { useState } from 'react';
import { BottomNav, type Tab } from './components/BottomNav';
import { Header } from './components/Header';
import { href, useRoute } from './lib/router';
import { Placeholder } from './screens/Placeholder';
import { ProfileScreen } from './screens/ProfileScreen';
import { RecipeDetail } from './screens/RecipeDetail';
import { RecipeList } from './screens/RecipeList';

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
  const [showEditorHint, setShowEditorHint] = useState(false);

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
        {showEditorHint ? (
          <Placeholder title="Node-Editor" text="Hier baust du bald Rezepte aus Zutaten und Funktionen zusammen." />
        ) : tab === 'recipes' ? (
          <RecipeList />
        ) : (
          <Placeholder {...placeholders[tab]} />
        )}
      </main>
      <BottomNav
        active={tab}
        onChange={(t) => {
          setShowEditorHint(false);
          setTab(t);
          if (window.location.hash !== href({ name: 'home' })) window.location.hash = href({ name: 'home' });
        }}
        onAdd={() => setShowEditorHint(true)}
      />
    </div>
  );
}
