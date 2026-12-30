# Monica – Workflow (Bauplan)

> Schritt-für-Schritt-Plan für Claude, um `concept.md` umzusetzen.
> Stand: 30.12.2026 · Grundlage: `concept.md` (Design-Variante **B**)

**Legende**
- 🤖 = macht Claude
- 🙋 = macht Julius (selten, meist nur klicken, bestätigen oder etwas liefern)
- ✅ = Prüfpunkt: Julius schaut es sich auf dem iPhone an, bevor es weitergeht

**Regeln für Claude**
- Immer nur eine Phase auf einmal. Am Ende jeder Phase committen, pushen und Julius kurz auf Deutsch zeigen, was neu ist.
- Julius' Ideen, die unterwegs kommen, zuerst in `concept.md` eintragen und dann hier einplanen.
- Technische Fragen entscheidet Claude selbst. Design- und Inhaltsfragen gehen an Julius.
- Keine Geheimnisse (API-Schlüssel, Passwörter) ins Git-Repo.

**Ausgangslage:** Git und Node.js sind installiert. Die GitHub-CLI (`gh`) fehlt noch, Julius hat einen GitHub-Account.

**Feedback:** Rückmeldungen von Julius und was daraus wurde stehen in `feedback.md` (Nummern F-01 …). Commits, die eine davon umsetzen, nennen die Nummer.

**Fortschritt**
- ✔ 0.1, 0.2: GitHub-CLI installiert, eingeloggt als `Johnthelemon` (mit `workflow`-Berechtigung)
- ✔ 1.1–1.6: Repository https://github.com/Johnthelemon/monica (öffentlich), live unter **https://johnthelemon.github.io/monica/**
- ✔ 1.7: Icon liegt auf dem iPhone
- ✔ 3.1/3.2 (Teil 1): ~110 Lebensmittel mit Nährwerten, Allergenen, Alternativen (`src/data/foods.ts`), 27 Funktionen (`src/data/actions.ts`)
- ✔ 4.1–4.4: Graph → TRN (`src/lib/trn.ts`, getestet), Rezeptansicht, Nährwerte, Portionen; 4 Beispielrezepte
- ✔ 5.1, 5.2, 5.4 (Allergien): Startliste, Suche nach Name/Zutat, Kategorien, Profil mit Allergien und „Tauschen“
- ✔ 0.3 + 2.1–2.4, 2.6: Supabase-Projekt, Tabellen mit Sicherheitsregeln (`supabase/migrations/`), Foto-Bucket, Bewertungen pro Gerät, Autor-Login per E-Mail + Passwort (Code-Mail geht im Gratis-Plan nicht), Beispielrezepte als Rückfall
- ✔ 6.1–6.7: Node-Editor (React Flow, Punkte-Raster mit Tropfen-Welle, Zutaten-Menü zum Ziehen, Mengen, Funktionen mit Zeit/Temperatur, Verbinden, Tabellen-Vorschau, Details mit Fotos, Speichern/Bearbeiten/Löschen, Entwurf bleibt auf dem Gerät)
- ✔ Editor-Umbau nach Feedback F-08–F-15 (Suchleiste unten, Auswählen + „Was passiert damit?“, Auto-Anordnung, Mülleimer, passende Schritt-Optionen, Schnelleingabe, Live-Zeit/kcal)
- ⏳ Julius: Screenshot vom „Bildschirm-Test“ (Profil, ganz unten) → Leerraum unten beheben (F-09/F-06); Feedback zum neuen Editor (6.8)
- ⏳ Danach Lücken bis Phase 6 schließen: 4.5 Fotos wischen, 5.3 Filter Zeit/Niveau, 5.4 Abneigungen, 3.1 mehr Lebensmittel → dann Phase 7 Kochmodus

---

## Phase 0 – Accounts & Werkzeuge

| # | Wer | Schritt |
|---|---|---|
| 0.1 | 🤖 | GitHub-CLI installieren (`winget install GitHub.cli`) |
| 0.2 | 🙋 | `! gh auth login` im Chat eingeben und im Browser bestätigen (Claude erklärt jeden Klick) |
| 0.3 | 🙋 | Supabase-Account anlegen (supabase.com, „Sign in with GitHub“), dann ein neues Projekt „monica“ (Region Frankfurt) erstellen. Claude erklärt, welche zwei Werte (Projekt-URL, Schlüssel) Julius kopieren soll. |
| 0.4 | 🙋 | Später, vor Phase 9: Anthropic-Account (console.anthropic.com) mit ca. 5 € Guthaben und Ausgabenlimit, dann API-Schlüssel erstellen. **Den Schlüssel nie in den Chat kopieren.** Claude zeigt, wie er direkt bei Supabase hinterlegt wird. |

## Phase 1 – Projekt-Grundgerüst & erstes Icon auf dem iPhone
*Ziel: Schon am ersten Tag liegt eine (noch leere) Monica-App auf dem iPhone.*

| # | Wer | Schritt |
|---|---|---|
| 1.1 | 🤖 | `git init`, `.gitignore`, `README.md`; `concept.md`, `workflow.md` und `design/` übernehmen |
| 1.2 | 🤖 | Projekt mit Vite + React + TypeScript anlegen, Ordnerstruktur festlegen (`src/screens`, `src/components`, `src/data`, `src/lib`) |
| 1.3 | 🤖 | Design-Grundlagen aus Variante B als Tokens: Farben (#1C1714, #F0A040, #FBF5EC …), Schriften (DM Serif Display, Inter), Radien, Niveau-Farben |
| 1.4 | 🤖 | PWA einrichten: Manifest (Name „Monica“, Vollbild, Farben), App-Icons (vorläufig „M“ in Handschrift-Optik), Service Worker für Offline und Updates |
| 1.5 | 🤖 | GitHub-Repo `monica` erstellen, GitHub Actions für automatisches Deployment auf GitHub Pages einrichten |
| 1.6 | 🤖 | Startbildschirm-Hülle mit Header „Monica“ und Navigation unten (Rezepte, Einkauf, +, Library, Sterne) |
| 1.7 | 🙋✅ | Link in Safari öffnen → Teilen → „Zum Home-Bildschirm“ → **Icon ist da!** |

## Phase 2 – Datenmodell & Cloud (Supabase)

| # | Wer | Schritt |
|---|---|---|
| 2.1 | 🤖 | Datenmodell festlegen: `recipes` (Name, Kategorie, Portionen, Zeit, Niveau, Fotos, Quelle, Graph als JSON), `ratings` (Rezept, Sterne, Geräte-ID), `foods` (siehe Phase 3) |
| 2.2 | 🤖 | Tabellen und Sicherheitsregeln in Supabase: Lesen dürfen alle, Rezepte schreiben nur Julius, Bewertungen alle (1 pro Gerät) |
| 2.3 | 🤖 | Speicher-Bucket für Rezeptfotos |
| 2.4 | 🤖 | Login nur für Julius (E-Mail + Passwort; Konto von Hand in Supabase angelegt). Das „+“ und Bearbeiten sind nur eingeloggt sichtbar. |
| 2.5 | 🤖 | Lokaler Gerätespeicher für Profil, Library, Sterne und Einkaufslisten (IndexedDB) |
| 2.6 | 🤖 | 3–4 Beispielrezepte anlegen (z. B. die Gemüsepfanne aus dem Design), damit man etwas sieht |

## Phase 3 – Lebensmittel-Datenbank & Icons

| # | Wer | Schritt |
|---|---|---|
| 3.1 | 🤖 | Liste mit ca. 300–500 gängigen Lebensmitteln zusammenstellen, Nährwerte aus offenen Daten (USDA FoodData Central) pro 100 g, deutsche Namen |
| 3.2 | 🤖 | Pro Lebensmittel: Kategorie (Kochzutaten, Gemüse, Obst, Fleisch, Fisch, Milchprodukte, Getreide …), Stückgewicht, Löffel-Umrechnung, EU-Allergene, Alternativen, Supermarkt-Bereich |
| 3.3 | 🤖 | Illustrierte Icons im Stil von `design/icons/` für die häufigsten ~100 Lebensmittel und alle Funktionen. Die übrigen bekommen ein Kategorie-Icon als Platzhalter. |
| 3.4 | 🙋✅ | Icon-Stil abnehmen (Claude zeigt eine Übersichtsseite), Wünsche äußern |
| 3.5 | 🤖 | Liste der ~25 Funktionen mit Icons (schneiden, würfeln, reiben, braten, kochen, dünsten, backen, mischen, kneten, ruhen lassen …) |

## Phase 4 – Rezeptansicht & TRN-Tabelle

| # | Wer | Schritt |
|---|---|---|
| 4.1 | 🤖 | Umwandlung Graph → TRN-Tabelle (Kern-Logik, mit automatischen Tests) |
| 4.2 | 🤖 | Rezeptseite wie Design B: Foto, Kacheln für Zeit, Niveau und Bewertung, Portionen, Makros, TRN-Tabelle, Buttons |
| 4.3 | 🤖 | Nährwert-Berechnung aus Graph und Datenbank, pro Portion und gesamt |
| 4.4 | 🤖 | Portionen umrechnen (Mengen und Nährwerte) |
| 4.5 | 🤖 | Fotos ansehen (mehrere, zum Wischen) |
| 4.6 | 🙋✅ | Beispielrezepte auf dem iPhone ansehen |

## Phase 5 – Startliste, Suche, Filter, Profil

| # | Wer | Schritt |
|---|---|---|
| 5.1 | 🤖 | Startliste wie Design B: Foto, Name, Zeit-Plakette, farbiges Niveau, Sterne, Makros |
| 5.2 | 🤖 | Kategorien-Chips und Suche nach Name und Zutat |
| 5.3 | 🤖 | Filter: Zeit, Niveau, Kategorie |
| 5.4 | 🤖 | Profil: Allergien (14 EU-Allergene) und Abneigungen. Allergie-Hinweise **nur bei gesetzter Allergie**, dann mit Alternative und „Tauschen“-Knopf. Abneigungen ausfiltern oder markieren. |
| 5.5 | 🤖 | Community-Bewertung (Sterne, 1 pro Gerät) |
| 5.6 | 🙋✅ | Durchklicken, Feedback |

## Phase 6 – Node-Editor (das Herzstück)

| # | Wer | Schritt |
|---|---|---|
| 6.1 | 🤖 | Fläche mit React Flow: Punkte-Raster, Zoomen und Verschieben mit Fingern, Design B (dunkel, leuchtende Kabel, farbige Node-Köpfe) |
| 6.2 | 🤖 | Kategorie-Leiste unten und Zutaten-Menü mit Icons, Zutaten **auf die Fläche ziehen** |
| 6.3 | 🤖 | **Tropfen-Welle** beim Ablegen (nur Deckkraft der Punkte; aus bei „Bewegung reduzieren“) |
| 6.4 | 🤖 | Menge per Tippen (g, ml, Stück, EL, TL, Prise) mit automatischer Gramm-Umrechnung |
| 6.5 | 🤖 | Funktions-Nodes (Liste + Freitext, optional Zeit und Temperatur) und Ergebnis-Node |
| 6.6 | 🤖 | Verbinden durch Ziehen von Anschluss zu Anschluss; Prüfungen wie „Zutat ist nicht verbunden“ |
| 6.7 | 🤖 | Live-TRN-Vorschau, Metadaten (Name, Fotos, Kategorie, Portionen, Niveau, Zeit), Speichern in die Cloud |
| 6.8 | 🙋✅ | **Erstes eigenes Rezept bauen**, ausführliches Feedback zur Bedienung |

## Phase 7 – Kochmodus

| # | Wer | Schritt |
|---|---|---|
| 7.1 | 🤖 | Reihenfolge der Schritte aus dem Graphen berechnen, Parallel-Tipps erkennen („während … kannst du …“) |
| 7.2 | 🤖 | Mise-en-place-Liste zum Abhaken |
| 7.3 | 🤖 | Karten-Ansicht (wischen) und TRN-Ansicht mit Leuchtspur, umschaltbar; Bildschirm bleibt an |
| 7.4 | 🤖 | Mehrere Timer parallel mit Ton und Vibration |
| 7.5 | 🤖 | Sprachsteuerung („weiter“, „zurück“, „Timer starten“), so weit es iOS erlaubt |
| 7.6 | 🙋 | **Omas Sprüche** liefern (Liste) |
| 7.7 | 🤖 | Abschluss-Bildschirm mit zufälligem Oma-Spruch, Review (Sterne, Foto, Notiz), Eintrag in die Library |
| 7.8 | 🙋✅ | Einmal echt damit kochen |

## Phase 8 – Einkauf, Library, Michelin-Sterne

| # | Wer | Schritt |
|---|---|---|
| 8.1 | 🤖 | Mehrere Einkaufslisten; Zutaten aus Rezepten übernehmen (nach Portionen, gleiche Zutaten addiert); eigene Artikel |
| 8.2 | 🤖 | Vorrat „Hab ich schon“; Sortierung nach Supermarkt-Bereich, Reihenfolge per Ziehen änderbar; abhaken |
| 8.3 | 🤖 | Persönliche Library (gekochte Gerichte mit Datum, Foto, Notiz) |
| 8.4 | 🤖 | Michelin-Sterne: Regeln aus dem Konzept, Fortschrittsanzeige |
| 8.5 | 🙋✅ | Testeinkauf mit der App |

## Phase 9 – Rezept-Import (Link & Foto)
*Voraussetzung: Schritt 0.4 (Anthropic-Account und Schlüssel).*

| # | Wer | Schritt |
|---|---|---|
| 9.1 | 🙋 | API-Schlüssel bei Supabase als Geheimnis hinterlegen (Claude führt durch) |
| 9.2 | 🤖 | Supabase Edge Function `import-recipe`: Link → Seite laden → strukturierte Rezeptdaten auslesen (falls vorhanden) |
| 9.3 | 🤖 | Claude-API (aktuellstes passendes Modell, mit Bild-Verständnis für Fotos) → festes Antwortformat: Zutaten, Mengen, Funktionen, Verbindungen, Metadaten |
| 9.4 | 🤖 | Zutaten der Lebensmittel-Datenbank zuordnen; nicht erkannte markieren |
| 9.5 | 🤖 | Import-Bildschirm: Link einfügen (kopierten Link automatisch vorschlagen) oder Foto aufnehmen bzw. wählen → Entwurf im Node-Editor |
| 9.6 | 🤖 | Schutz: nur Julius darf importieren, Begrenzung pro Tag |
| 9.7 | 🙋✅ | 3 Rezepte importieren: eine Website, eine Kochbuchseite, eine handgeschriebene Karte |

## Phase 10 – Omas Handschrift & Feinschliff

| # | Wer | Schritt |
|---|---|---|
| 10.1 | 🙋 | Fotos von Omas Handschrift liefern (ideal: das Wort „Monica“ und weitere Buchstaben) |
| 10.2 | 🤖 | Daraus einen sauberen Vektor-Schriftzug für Header, App-Icon und Startbildschirm machen |
| 10.3 | 🤖 | Leere Zustände, Ladeanimationen, Fehlermeldungen auf Deutsch, Barrierefreiheit (Kontraste, große Tippflächen) |
| 10.4 | 🤖 | Tests auf iPhone-Größen, Offline-Test, Performance |
| 10.5 | 🙋✅ | Familien-Link teilen, erste Rückmeldungen sammeln |

---

## Nach dem Start
- Neue Ideen → `concept.md` → neue Phase hier.
- Offene Punkte aus `concept.md` (Datensicherung bei neuem Handy, Community-Fotos, weitere Bewertungskriterien) werden als eigene Phasen eingeplant, sobald sie entschieden sind.
