# Monica – Konzept

> Eine Rezept-App, benannt nach Oma Monica.
> Status: **Entwurf** · Stand: 30.12.2026

---

## 1. Vision

Monica ist eine Rezept-App fürs iPhone, die Rezepte auf zwei neue Arten behandelt:

1. **Eingeben über einen Node-Editor**, wie in DaVinci Resolve: Zutaten werden auf eine Fläche gezogen, mit Funktionen wie „kleinschneiden“ oder „anbraten“ verbunden, und am Ende steht das fertige Gericht.
2. **Anzeigen als Tabular Recipe Notation (TRN)**, wie bei *Cooking for Engineers*: links die Zutaten, rechts davon die Arbeitsschritte als Zellen, die sich über die Zutaten spannen, die gerade kombiniert werden. Gelesen wird von links nach rechts.

**Der Kern:** Node-Graph und TRN-Tabelle haben dieselbe Struktur. Die App erzeugt die Tabelle deshalb **automatisch** aus dem Graphen. Man zeichnet ein Rezept einmal und bekommt die übersichtliche Küchenansicht ohne Mehraufwand.

Dazu kommen Nährwerte, Allergie-Hinweise mit Alternativen, Bewertungen, ein Kochmodus und eine Einkaufsliste.

### Beispiel

Node-Graph:
```
[Karotten 200 g] ─┐
[Pilze 250 g]   ──┼─► (kleinschneiden) ─┐
[Zwiebel 1 Stk] ─┘                     ├─► (anbraten, 8 min) ─► [Gemüsepfanne]
[Olivenöl 2 EL] ───────────────────────┘
```

Daraus wird die TRN-Tabelle:

| Zutat         |                 |                      |              |
|---------------|-----------------|----------------------|--------------|
| Karotten 200 g| kleinschneiden  | anbraten, 8 min      | Gemüsepfanne |
| Pilze 250 g   | ↑               | ↑                    | ↑            |
| Zwiebel 1 Stk | ↑               | ↑                    | ↑            |
| Olivenöl 2 EL |                 | ↑                    | ↑            |

(In der App sind das echte verbundene Zellen, keine Pfeile.)

---

## 2. Nutzer & Rollen

| Wer | Was darf er/sie? |
|---|---|
| **Julius (Admin)** | Rezepte anlegen, bearbeiten, löschen, Fotos hochladen. Meldet sich per E-Mail an. |
| **Familie & alle mit Link** | Rezepte ansehen, filtern, kochen, Einkaufsliste nutzen, **bewerten**. Ohne Login. |

- Bewertungen funktionieren ohne Login. Als einfacher Schutz gibt es **eine Bewertung pro Gerät**.
- Das **Profil** mit Allergien und Abneigungen hat jede Person auf ihrem eigenen Gerät. Es wird dort gespeichert, ein Login ist nicht nötig.

---

## 3. Funktionen

### 3.1 Startbildschirm (Rezeptliste)
Eine Listenansicht, jede Zeile enthält:
- **Foto** des Gerichts
- **Name**
- **Makronährstoffe** pro Portion (kcal, Eiweiß, Kohlenhydrate, Fett)
- **Schwierigkeit** und **Zeitaufwand**
- **Community-Bewertung** (Sterne)
- Hinweis, falls das Rezept ein Allergen aus dem eigenen Profil enthält

Oben ein Header mit **„Monica“ in Omas Handschrift**, darunter Suche und Kategorien.

### 3.2 Rezept-Ansicht
- Foto(s) groß, damit man vor dem Kochen sieht, wie es aussehen soll
- TRN-Tabelle (automatisch aus dem Graphen)
- Nährwerte pro Portion und gesamt
- Bewertungen: Schwierigkeit, Zeitaufwand (vergeben von Julius) und Community-Sterne
- **Portionen umrechnen**: Mengen und Nährwerte passen sich an
- Allergen-Hinweise mit Alternativen (siehe 3.5)
- Buttons: **Kochmodus starten** und **Auf Einkaufsliste**

### 3.3 Node-Editor (Rezept eingeben), nur für Julius
- **Unten eine Leiste mit Kategorie-Icons**: z. B. Kochzutaten (Öl, Mehl, Gewürze …), Gemüse, Fleisch, weitere wie Milchprodukte, Obst, Fisch und Getreide/Nudeln.
- Ein Tipp auf eine Kategorie öffnet ein **Menü mit Zutaten-Icons**. Diese zieht man auf die Fläche.
- **Menge per Tippen** auf das Icon, z. B. „200 g“, „2 Stück“, „1 EL“. Stück und Löffel rechnet die App automatisch in Gramm um, damit die Nährwerte stimmen.
- **Funktions-Nodes** wie „kleinschneiden“, „anbraten“ oder „mischen“ werden mit Zutaten oder anderen Funktionen **verbunden**.
  - Es gibt eine feste Liste mit ca. 20–30 Funktionen mit Icon (schneiden, würfeln, reiben, braten, kochen, dünsten, backen, mischen, rühren, kneten, marinieren, ruhen lassen …).
  - Zusätzlich sind **eigene Funktionen als Freitext** möglich.
  - Optional lassen sich **Zeit und Temperatur** angeben, z. B. „backen, 180 °C, 25 min“. Der Kochmodus nutzt das für Timer.
- Am Ende steht ein **Ergebnis-Node**, also das fertige Gericht.
- Dazu kommen Metadaten: Name, Fotos, Kategorie, Portionen, Schwierigkeit, Zeitaufwand und Notizen.
- Die **TRN-Vorschau** aktualisiert sich live beim Bauen.

### 3.3b Rezept importieren (Link oder Foto), nur für Julius
Gefällt dir ein Rezept auf einer Website, im Kochbuch oder auf Omas Karteikarte, holst du es so in die App:

1. In der App auf **„Importieren“** tippen.
2. **Link einfügen** (aus Safari kopiert) **oder Foto wählen bzw. aufnehmen** (Kochbuchseite, Screenshot, handgeschriebene Karte).
3. Eine **KI (Claude über die Anthropic-API)** liest das Rezept aus und baut daraus automatisch:
   - die Zutaten mit Mengen, passend zur Lebensmittel-Datenbank (für die Nährwerte),
   - die Funktionen (schneiden, anbraten …) mit Zeit und Temperatur,
   - die **Verbindungen**, also welche Zutaten in welchen Schritt gehen. Daraus entstehen Node-Graph und TRN-Tabelle.
   - Name, Portionen, Zeitaufwand, einen Vorschlag für das Niveau und die Kategorie. Bei einem Link wird auch das Foto der Website übernommen.
4. Das Ergebnis öffnet sich als **Entwurf im Node-Editor**. Du prüfst und korrigierst es und tippst auf „Fertig“.
   - Zutaten, die nicht in der Datenbank stehen, werden markiert („Nährwerte fehlen – zuordnen?“).
   - Die Quelle (Link) wird am Rezept gespeichert.

**Technik dahinter:** Damit der geheime API-Schlüssel nicht in der App steckt, läuft der Import über eine kleine Funktion bei Supabase (Edge Function). Websites, die ihr Rezept strukturiert anbieten (das tun die meisten großen Rezeptseiten), werden zuerst direkt ausgelesen. Die KI ordnet dann nur noch Schritte und Verbindungen. Das ist genauer und günstiger.

**Kosten:** ein paar Cent pro Import. Julius braucht einen Account bei Anthropic (console.anthropic.com) mit etwas Guthaben, z. B. 5 €. Ein Ausgabenlimit wird dort eingestellt, damit nie mehr ausgegeben wird.

> Hinweis iPhone: Web-Apps können auf dem iPhone nicht im „Teilen“-Menü von Safari erscheinen. Der Weg ist deshalb: Link kopieren → in Monica „Importieren“ → einfügen. Die App erkennt einen kopierten Link automatisch und schlägt ihn vor.

### 3.4 Nährwerte
- Im Hintergrund liegt eine **kuratierte Lebensmittel-Datenbank** mit ca. 300–500 gängigen Lebensmitteln:
  - deutscher Name, Icon, Kategorie
  - Nährwerte pro 100 g (kcal, Eiweiß, Kohlenhydrate, davon Zucker, Fett, Ballaststoffe)
  - typisches Stückgewicht (z. B. 1 Zwiebel ≈ 80 g)
  - enthaltene Allergene
  - mögliche Alternativen
- Quelle sind offene, frei nutzbare Daten (z. B. USDA FoodData Central), übersetzt und aufbereitet.
- Die Datenbank funktioniert **offline**. Fehlende Lebensmittel kann Julius ergänzen.

### 3.5 Allergien & Abneigungen
- Im **Profil** (auf dem eigenen Gerät) wählt man:
  - **Allergien** aus den 14 EU-Hauptallergenen (Gluten, Krebstiere, Eier, Fisch, Erdnüsse, Soja, Milch, Schalenfrüchte, Sellerie, Senf, Sesam, Sulfite, Lupinen, Weichtiere)
  - **Abneigungen**, also einzelne Zutaten, die man nicht mag (z. B. Pilze)
- **Allergien:** Rezepte werden nicht einfach versteckt. Die App sagt: *„Enthält Milch, du kannst stattdessen Hafermilch nehmen.“* Die betroffene Zutat ist in der TRN-Tabelle markiert, und die Alternative wird direkt angeboten.
- **Abneigungen:** Diese Rezepte lassen sich ausfiltern oder werden markiert.

### 3.6 Bewertungen
- **Von Julius pro Rezept:** Schwierigkeit (z. B. 1–3 Kochmützen) und Zeitaufwand (Minuten bzw. kurz/mittel/lang). Weitere Kriterien sind offen, siehe Offene Punkte.
- **Community:** 1–5 Sterne, ohne Login, eine Bewertung pro Gerät.

### 3.7 Kategorien & Suche
- Kategorien wie Frühstück, Hauptgericht, Beilage, Suppe, Kuchen & Gebäck, Dessert, vegetarisch, vegan
- Suche nach Rezeptname **und nach Zutat**, z. B. „Was kann ich mit Zucchini machen?“
- Filter: Kategorie, Schwierigkeit, Zeitaufwand, Allergien und Abneigungen aus dem Profil

### 3.8 Kochmodus ⭐
**Ablauf:** Mise en place → Kochen → Abschluss → (optional) Review

1. **Mise en place**: Vor dem Start erscheint eine Abhak-Liste aller Zutaten mit Mengen („Leg dir bereit: 200 g Karotten, 1 Zwiebel …“), passend zur gewählten Portionenzahl.
2. **Kochen**: Der Bildschirm bleibt an.
   - **Zwei Ansichten, umschaltbar:**
     - **Karten** (Standard): ein Schritt pro Bildschirm, riesige Schrift, wischen oder tippen für „weiter“. Auf der Karte stehen die Zutaten dieses Schritts mit Menge.
     - **TRN-Tabelle mit Leuchtspur**: Die aktuelle Spalte leuchtet, erledigte Zellen sind ausgegraut. So sieht man, wo man im Rezept steht.
   - **Mehrere Timer parallel**: Schritte mit Zeitangabe bekommen einen Timer-Knopf. Mehrere Timer laufen gleichzeitig, sind immer sichtbar und melden sich am Ende mit Ton und Vibration.
   - **Smarte Parallel-Tipps**: Die App erkennt am Graphen, was unabhängig voneinander ist, und schlägt vor: *„Während die Nudeln 10 min kochen, kannst du schon die Soße machen.“*
   - **Sprachsteuerung**: „Weiter“, „zurück“, „Timer starten“, ohne das Handy anzufassen. Auf dem iPhone ist das in Web-Apps nur eingeschränkt möglich. Es wird so gut gebaut, wie iOS es zulässt, notfalls in einer späteren Version.
3. **Abschluss-Bildschirm**: schön gestaltet, mit einem **Spruch von Oma**, z. B. „Lasst es euch schmecken!“. Die Sprüche werden zufällig gewählt, die Liste erarbeiten wir später. Darunter ein **Review-Knopf**.
4. **Review** (nach Tipp auf den Knopf):
   - **Bewerten** mit Sternen (zählt zur Community-Bewertung)
   - **Foto machen** vom eigenen Ergebnis
   - **Notiz hinterlassen**, z. B. „Nächstes Mal weniger Salz“. Sie wird beim nächsten Kochen dieses Rezepts angezeigt.
5. Das Gericht landet automatisch in der **persönlichen Library** (siehe 3.10).

### 3.9 Einkaufsliste / Einkaufs-App 🛒
Die Einkaufsliste ist ein eigener Bereich der App, den man auch **unabhängig von Rezepten** zum Einkaufen nutzen kann.

- **Jeder für sich**: Die Listen liegen auf dem eigenen Gerät, ohne Login und ohne Teilen.
- **Mehrere Listen**, z. B. „Wocheneinkauf“, „Drogerie“, „Geburtstag Oma“
- **Aus Rezepten befüllen**: Ein Tipp setzt die Zutaten passend zur Portionenzahl auf eine gewählte Liste. Gleiche Zutaten werden **addiert**, z. B. 2 Zwiebeln + 1 Zwiebel = 3 Zwiebeln.
- **Eigene Artikel** frei hinzufügen, z. B. „Klopapier“
- **Vorrat / „Hab ich schon“**: Basics wie Salz, Öl oder Mehl lassen sich als „immer da“ markieren. Sie landen dann nicht automatisch auf der Liste, werden aber dezent angezeigt, falls man nachkaufen will.
- **Sortierung nach Supermarkt-Bereich**: Obst & Gemüse, Backwaren, Kühlregal, Fleisch & Fisch, Tiefkühl, Trockenware, Getränke, Drogerie … Die Reihenfolge ist voreingestellt, lässt sich aber **selbst verschieben**, passend zum eigenen Supermarkt.
- Im Laden **abhaken**. Erledigte Artikel rutschen nach unten.

### 3.10 Persönliche Library & Michelin-Sterne 🏅
- **Library**: Jedes gekochte Gericht wird mit Datum, eigenem Foto, eigener Notiz und eigener Bewertung gesammelt. So sieht man, was man schon gemacht hat und wie oft.
- **Michelin-Sterne (Gamification)**, angelehnt an den Guide Michelin:

| Stern | Bedingung |
|---|---|
| ⭐ | **5 Gerichte** der Stufe *Einfach* oder höher gekocht |
| ⭐⭐ | **10 Gerichte** der Stufe *Mittel* oder höher gekocht |
| ⭐⭐⭐ | **Je ein schwieriges Gericht aus allen Kategorien** (Kuchen, Eintopf, Vegetarisch …) gekocht |

- Im Profil sieht man Fortschritt und Sterne, z. B. „Noch 2 mittlere Gerichte bis zum zweiten Stern“.
- Library und Sterne gehören der jeweiligen Person und liegen auf ihrem Gerät (kein Login).

---

## 4. Design

- **Grundstimmung: warm.** Das Gefühl soll an Omas Rezeptkarten erinnern: warme Farben, Papier-Anmutung, freundlich.
- **Omas Handschrift**: Der Schriftzug „Monica“ oben im Header und als App-Icon. Julius liefert Fotos von Omas Handschrift, daraus wird ein sauberer Vektor-Schriftzug.
- **Node-Editor optisch inspiriert von DaVinci Resolve**: klare Nodes, schöne geschwungene Verbindungslinien, Raster im Hintergrund. Wie warm oder dunkel der Editor wird, entscheiden die Design-Varianten.
- Große Touch-Flächen, damit man die App in der Küche auch mit nassen oder mehligen Fingern bedienen kann.
- **Design-Varianten:** Bevor programmiert wird, baut Claude in **Claude Design** 3–4 Varianten nebeneinander, jeweils mit Startbildschirm, Rezeptansicht mit TRN, Node-Editor und einer Kochmodus-Skizze. Julius vergleicht, kommentiert und wählt aus. Die Entscheidung wird hier eingetragen.

**Design-Leinwand:** https://claude.ai/artifact/LBBTr5GLZ5pStnK1szRAwt
- **A · Rezeptkarte**: Papier-Creme, Serifenschrift, Karteikarten-Nodes, Linien wie im Kassenbuch
- **B · Warm + DaVinci-Editor**: warme helle Rezeptseiten, dunkler Kopfbereich, Node-Editor dunkel mit leuchtenden Kabeln und farbigen Node-Köpfen
- **C · Modern mit Wärme**: hell, runde Karten, Tomatenrot und Safran, Makro-Balken, farbige Kabel je Zutatenkategorie

> **Gewählt: Variante B** (30.12.2026), mit diesen Anpassungen:
> - **Allergene nur anzeigen, wenn im Profil eine Allergie hinterlegt ist.** Ohne Allergie erscheinen keine Allergen-Hinweise.
> - **Zeit und Niveau hervorgehoben**: Zeit als dunkle Kachel mit Amber-Schrift, Niveau farbig (Einfach = grün, Mittel = gelb, Schwer = rot).
> - **Node-Editor**: Punkte-Raster statt Kästchen, Farben bleiben wie in B.
> - **Tropfen-Welle**: Wenn man etwas auf die Fläche zieht und loslässt (oder auf die Fläche tippt), läuft eine Welle wie bei einem Tropfen auf Wasser durch die Punkte. Es ändert sich nur die Deckkraft der Punkte, der Hintergrund bleibt gleich. Wer im iPhone „Bewegung reduzieren“ eingeschaltet hat, sieht keine Welle.
> - **Illustrierte Icons** (stilisiert, emoji-artig, aber hochwertiger) für Zutaten, Kategorien und Funktionen. Die ersten liegen in `design/icons/` (Karotte, Zwiebel, Pilz, Paprika, Tomate, Zucchini, Butter, Kochzutaten, Fleisch, Messer, Pfanne). Für die ganze Lebensmittel-Datenbank kommen weitere im gleichen Stil dazu.
> - Restliche Bildschirme (Kochmodus, Einkauf, Library, Profil) werden im Stil B direkt in der App gestaltet.

---

## 5. Technik
*Diese Entscheidungen trifft Claude. Kurz erklärt, damit Julius weiß, was dahintersteckt.*

| Baustein | Lösung | Was heißt das? |
|---|---|---|
| App-Art | **PWA** (Progressive Web App) | Eine Webseite, die sich wie eine App verhält. Auf dem iPhone: Safari → Teilen → „Zum Home-Bildschirm“. Danach gibt es ein Icon, und die App startet im Vollbild ohne App Store. |
| Hosting | **GitHub Pages** | GitHub stellt die App kostenlos ins Internet. Julius hat bereits einen Account. |
| Cloud & Sync | **Supabase** (kostenloser Plan) | Online-Datenbank für Rezepte und Bewertungen, Speicher für Fotos und Login für Julius. Damit ist alles auf allen Geräten gleich. |
| Programmierung | React + Vite + TypeScript | Weit verbreitetes, solides Werkzeug für Web-Apps |
| Node-Editor | React Flow | Fertige Bibliothek für Node-Editoren mit Ziehen, Verbinden und Zoomen. Funktioniert auch mit Touch. |
| Profil, Library, Sterne, Einkaufslisten | Auf dem Gerät gespeichert | Kein Login nötig. Jede Person hat ihre eigenen Daten. |
| Bildschirm an, Timer, Sprache | Browser-Funktionen (Wake Lock, Benachrichtigungen, Spracherkennung) | iOS erlaubt in Web-Apps nicht alles. Sprachsteuerung wird so gut gebaut, wie es geht. |
| Rezept-Import | Supabase Edge Function + Claude-API | Liest Links und Fotos aus und macht daraus einen Node-Graphen. Der API-Schlüssel liegt sicher auf dem Server, nicht in der App. |
| Updates | GitHub Actions | Jede Änderung geht automatisch online. Die App auf dem iPhone aktualisiert sich von selbst. |

**Kosten:** 0 € für App, Hosting und Datenbank (kostenloser Rahmen). Nur der **Rezept-Import** kostet ein paar Cent pro Rezept (Anthropic-Guthaben mit Ausgabenlimit).

---

## 6. Offene Punkte

- [x] ~~Kochmodus im Detail~~ → siehe 3.8
- [x] ~~Einkaufs-App-Umfang~~ → siehe 3.9
- [ ] **Omas Sprüche** für den Abschluss-Bildschirm sammeln (Liste erarbeiten wir zusammen)
- [ ] **Persönliche Daten auf neues Handy mitnehmen?** Library, Sterne, Profil und Listen liegen auf dem Gerät. Später optional „Daten sichern“ per Login oder Export?
- [ ] **Eigene Fotos aus dem Review**: nur privat in der Library oder auch als Community-Foto am Rezept? (Wenn öffentlich, braucht es eine Freigabe durch Julius.)
- [ ] **Michelin-Sterne**: Welche Kategorien zählen für den dritten Stern? Gibt es zusätzliche Abzeichen?
- [ ] **Handschrift-Samples**: Julius liefert Fotos (Rezeptkarte, Brief, Postkarte …). Ideal ist das Wort „Monica“ oder einzelne Buchstaben.
- [ ] **Weitere Bewertungskriterien** neben Schwierigkeit und Zeit, z. B. Kosten, „Omas Original“-Stempel?
- [ ] **Omas persönliche Note**: Widmung, „Omas Original“-Markierung für ihre eigenen Rezepte?
- [x] ~~Design-Variante wählen~~ → B mit Anpassungen (siehe 4.)
- [ ] **Anthropic-Account** für den Rezept-Import anlegen (Anleitung kommt in `workflow.md`)
- [ ] Kategorien der Zutaten-Leiste im Node-Editor final festlegen
- [ ] Weitere Ideen von Julius werden hier laufend ergänzt

---

## 7. Nächste Schritte

1. ✅ Konzept-Entwurf (dieses Dokument)
2. ✅ Kochmodus & Einkaufs-App geklärt (restliche offene Punkte können parallel geklärt werden)
3. ✅ Design-Varianten in Claude Design → Variante B gewählt
4. ✅ `workflow.md`: Schritt-für-Schritt-Bauplan für Claude
5. ⏳ Bauen, veröffentlichen, aufs iPhone holen
