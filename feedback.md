# Monica – Feedback & Änderungen

Hier landet jede Rückmeldung von Julius: was aufgefallen ist, was wir entschieden haben und ob es umgesetzt ist.
Commits, die eine Rückmeldung umsetzen, nennen ihre Nummer (z. B. `F-07: …`). So bleibt nachvollziehbar, **warum** sich etwas geändert hat.

**Status:** 🆕 neu · 💬 wird besprochen · 🔨 in Arbeit · ✅ erledigt · ⏸️ später · ❌ verworfen

---

## Übersicht

| Nr. | Bereich | Kurz | Status |
|---|---|---|---|
| F-01 | Design | Variante B gewählt, mit Änderungen | ✅ |
| F-02 | Rezeptansicht | Allergene nur zeigen, wenn jemand eine Allergie angibt | ✅ |
| F-03 | Rezeptansicht | Niveau und Zeit hervorheben, Niveau farbig | ✅ |
| F-04 | Node-Editor | Punkte statt Kästchen, Tropfen-Welle beim Ablegen | ✅ |
| F-05 | Node-Editor | Echte, stilisierte Icons statt Platzhaltern | 🔨 |
| F-06 | iPhone | Navigationsleiste nicht bündig unten, Verlauf oben weg | ⏸️ |
| F-07 | Node-Editor | „Noch viel Verbesserungspotenzial“ – aufgeteilt in F-08 bis F-15 | ✅ |
| F-08 | Ganze App | Oberer Rand wird von iOS weichgezeichnet – dort keine Knöpfe | ✅ |
| F-09 | Ganze App | Unten ungenutzter Platz – Bedienung nach unten holen | 🔨 |
| F-10 | Node-Editor | Beim Ziehen Mülleimer unten zum Entfernen | ✅ |
| F-11 | Node-Editor | Weniger! Icon-Menü ersetzen, z. B. durch eine Suchleiste unten | ✅ |
| F-12 | Node-Editor | Optionen passend zur Funktion (kein °C beim Kleinschneiden) | ✅ |
| F-13 | Node-Editor | Auswählen statt Kabelziehen, Fläche ordnet sich selbst (Claude-Vorschlag) | ✅ |
| F-14 | Node-Editor | Schnelleingabe mit Menge: „200 g Karotten“, Liste einfügen (Claude-Vorschlag) | ✅ |
| F-15 | Node-Editor | „Fertig“-Baustein rechnet Zeit und kcal live mit (Claude-Vorschlag) | ✅ |

---

## Einträge

### F-01 · Design-Variante B
- **Datum:** 30.12.2026
- **Julius:** „B gefällt mir am besten aber mit folgenden Änderungen …“
- **Entscheidung:** Variante B (warme Creme-Seiten, dunkler Kopf, Amber, DM Serif Display + Inter, dunkler Node-Editor). Die Änderungen sind F-02 bis F-05.
- **Status:** ✅ in `concept.md` § 4 und den Design-Tokens umgesetzt

### F-02 · Allergene nur bei Bedarf
- **Datum:** 30.12.2026
- **Julius:** „Allergene nur anzeigen wenn jemand eine Allergie angibt.“
- **Warum:** Ohne Allergie sind die Hinweise nur Lärm.
- **Entscheidung:** Hinweise erscheinen nur, wenn im Profil eine passende Allergie gesetzt ist. Dann gibt es eine Alternative und einen „Tauschen“-Knopf.
- **Status:** ✅

### F-03 · Niveau und Zeit hervorheben
- **Datum:** 30.12.2026
- **Julius:** „Niveau und Zeit irgendwie hervorheben … bei Schwierigkeit auch farblich markieren.“
- **Entscheidung:** Die Zeit bekommt eine dunkle Plakette. Das Niveau ist farbig: Einfach grün, Mittel gelb, Schwer rot. Das gilt in der Liste und in der Rezeptansicht.
- **Status:** ✅

### F-04 · Punkte-Raster mit Tropfen-Welle
- **Datum:** 30.12.2026
- **Julius:** „Keine Kästchen im Hintergrund sondern so Punkte … wenn man etwas auf den Canvas zieht und loslässt, dass dann wie ein Tropfen auf dem Wasser eine Welle davon weggeht. Die Welle aber nur auf den Punkten.“
- **Entscheidung:** Die Punkte werden einzeln gezeichnet. Beim Ablegen oder Tippen läuft eine Welle nur über ihre Deckkraft. Bei „Bewegung reduzieren“ gibt es keine Welle.
- **Status:** ✅ (`src/editor/DotGrid.tsx`)

### F-05 · Hochwertige Icons
- **Datum:** 30.12.2026
- **Julius:** „Echte Icons, also so stilisierte Beispielbilder ähnlich wie Emojis aber hochwertiger.“
- **Entscheidung:** Es gibt einen eigenen Icon-Stil (`design/icons/`). Bisher sind 11 Icons gezeichnet, der Rest zeigt den Anfangsbuchstaben.
- **Status:** 🔨 Weitere Icons folgen (workflow 3.3). Danach gibt Julius den Stil auf einer Übersichtsseite frei (3.4).

### F-06 · iPhone: Leiste unten und Verlauf oben
- **Datum:** 30.12.2026
- **Julius:** „Die Navigationsleiste unten ist deutlich zu weit oben … oben hast du so einen Verlauf-Effekt, der kann gerne weg.“ Danach: „Ja egal, lass uns erstmal die Funktionen weitermachen.“
- **Entscheidung:** Ein erster Fix ist drin (Hintergrund schwarz, Leiste unten angedockt). Der Rest wird später nochmal geprüft.
- **Status:** ⏸️ später (Phase 10.4)

### F-07 · Node-Editor verbessern
- **Datum:** 30.12.2026
- **Julius:** „Ich sehe noch viel Verbesserungspotenzial.“
- **Status:** ✅ Aufgeteilt in F-08 bis F-15 (Screenshot `screenshots/SS_03.png`)

### F-08 · Oberer Rand ist tabu
- **Datum:** 30.12.2026
- **Julius:** „Alles am oberen Rand wird glaube ich durch iOS und durch die Website weichgezeichnet, da dürfen keine Buttons oder wichtige Funktionen sein.“
- **Warum:** iOS legt unter der Statusleiste einen Weichzeichner. Knöpfe dort sind schlecht lesbar und mit dem Daumen schwer zu erreichen.
- **Entscheidung:** Im Editor gibt es oben keine Knöpfe mehr, nur noch die Punkte-Fläche. Auf allen anderen Seiten haben Knöpfe mehr Abstand zur Statusleiste. Die „Weiter“-Seite hat ihre Knöpfe unten.
- **Status:** ✅

### F-09 · Platz unten nutzen
- **Datum:** 30.12.2026
- **Julius:** „Gleichzeitig ist unten super viel Platz auf dem Bildschirm, wo vielleicht die normale Navigationsleiste sein kann?“
- **Warum:** Unten liegt die Daumenzone. Außerdem bleibt dort eine leere Fläche – vermutlich derselbe iOS-Fehler wie bei F-06.
- **Entscheidung:** Die ganze Bedienung des Editors liegt unten in einer Leiste: ✕, Suchfeld und „Weiter“. Den Leerraum unter der Leiste misst die neue Seite „Bildschirm-Test“ (Profil → ganz unten). Mit Julius' Screenshot davon wird der iOS-Fehler gezielt behoben (auch F-06).
- **Status:** 🔨 wartet auf den Screenshot vom Bildschirm-Test

### F-10 · Mülleimer beim Ziehen
- **Datum:** 30.12.2026
- **Julius:** „Wenn ich Sachen drage mit dem Finger, soll unten ein Mülleimersymbol auftauchen, dass ich die Symbole easy wieder entfernen kann.“
- **Entscheidung:** Sobald ein Baustein gezogen wird, wird die untere Leiste zum Mülleimer. Loslassen entfernt den Baustein, „Rückgängig“ holt ihn zurück. Zieht man auf einen anderen Baustein, wird er dort angeschlossen.
- **Status:** ✅

### F-11 · Weniger ist mehr
- **Datum:** 30.12.2026
- **Julius:** „Die Idee ist gut, aber Usability ist wirklich terrible. Wir brauchen weniger. Vielleicht ist die Idee mit den vielen Icons auch schlecht? Maybe nur im Hintergrund die Liste und unten ist nur eine Searchbar, mit der man die Nodes aufrufen kann.“
- **Entscheidung:** Kategorie-Knöpfe und Icon-Raster sind weg. Es gibt nur noch ein Suchfeld: Zutaten und Schritte gemischt, bei leerem Feld „Zuletzt benutzt“. Icons bleiben als Erkennungszeichen auf den Bausteinen.
- **Status:** ✅

### F-12 · Optionen passend zur Funktion
- **Datum:** 30.12.2026
- **Julius:** „Beim Kleinschneiden stand da wie lange Zeit und wie viel Grad Celsius. Das ergibt überhaupt keinen Sinn.“
- **Entscheidung:** Jeder Schritt zeigt nur, was passt. Schneiden fragt „Wie?“ (fein, grob, in Scheiben …), Braten fragt Hitze und Dauer, Kochen und Ruhen die Dauer, Backen Temperatur, Ober-/Unterhitze oder Umluft und die Dauer. Mischen fragt nichts. Zutaten bieten nur passende Einheiten und Schnellwahl-Mengen.
- **Status:** ✅

### F-13 · Auswählen statt Kabelziehen
- **Datum:** 30.12.2026
- **Vorschlag von Claude, von Julius angenommen.**
- **Warum:** Präzises Ziehen auf einem kleinen Bildschirm ist fummelig. Ein Rezept folgt immer dem Muster „diese Zutaten → das passiert damit“, genau wie die TRN-Tabelle.
- **Entscheidung:** Bausteine antippen wählt sie aus. Dann wählt man „Was passiert damit?“, und alle ausgewählten fließen in den neuen Schritt. Neue Zutaten sind gleich ausgewählt. Die Fläche ordnet sich immer selbst im Tabellen-Raster. Kabel und Ziehen gibt es weiterhin als Zusatz.
- **Status:** ✅

### F-14 · Schnelleingabe mit Menge
- **Datum:** 30.12.2026
- **Vorschlag von Claude, von Julius angenommen.**
- **Entscheidung:** Im Suchfeld versteht Monica „200 g Karotten“, „2 Zwiebeln“, „1 EL Öl“ oder „eine Prise Salz“, auch Mehrzahl und andere Namen wie „Möhren“ oder „Pilze“. Fügt man eine Zutatenliste mit mehreren Zeilen ein, entstehen alle Bausteine auf einmal.
- **Status:** ✅

### F-15 · Der „Fertig“-Baustein rechnet mit
- **Datum:** 30.12.2026
- **Vorschlag von Claude, von Julius angenommen.**
- **Entscheidung:** Der Ergebnis-Baustein zeigt live die Gesamtzeit und die kcal pro Portion. Parallele Zweige zählen nur einmal, es zählt der längste Weg. Auf der „Weiter“-Seite ist die Zeit damit schon ausgefüllt.
- **Status:** ✅
