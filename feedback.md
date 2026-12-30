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
| F-07 | Node-Editor | „Noch viel Verbesserungspotenzial“ – Details folgen | 💬 |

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
- **Status:** 💬 Julius sammelt die Punkte. Jeder Punkt wird ein eigener Eintrag ab F-08.
