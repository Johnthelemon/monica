import { useState } from 'react';
import { BottomNav, type Tab } from './components/BottomNav';
import { Header } from './components/Header';
import { Placeholder } from './screens/Placeholder';

const screens: Record<Tab, { title: string; text: string }> = {
  recipes: {
    title: 'Bald gibt’s hier Omas Rezepte',
    text: 'Hier erscheint die Liste aller Rezepte mit Foto, Zeit, Niveau und Nährwerten.',
  },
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
  const [tab, setTab] = useState<Tab>('recipes');
  const [showEditorHint, setShowEditorHint] = useState(false);

  return (
    <div className="app">
      <Header stars={0} />
      <main className="app-main">
        {showEditorHint ? (
          <Placeholder title="Node-Editor" text="Hier baust du bald Rezepte aus Zutaten und Funktionen zusammen." />
        ) : (
          <Placeholder {...screens[tab]} />
        )}
      </main>
      <BottomNav
        active={tab}
        onChange={(t) => {
          setShowEditorHint(false);
          setTab(t);
        }}
        onAdd={() => setShowEditorHint(true)}
      />
    </div>
  );
}
