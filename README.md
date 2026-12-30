# Monica

Rezepte aus Omas Küche: eine Web-App fürs iPhone. Rezepte werden über einen Node-Editor eingegeben und als Tabular Recipe Notation angezeigt.

- Konzept: [`concept.md`](concept.md)
- Bauplan: [`workflow.md`](workflow.md)
- Design-Icons: [`design/icons/`](design/icons)

## Entwicklung

```sh
npm install
npm run dev      # lokaler Server
npm run build    # Produktions-Build nach dist/
npm run icons    # App-Icons aus public/icons/icon.svg erzeugen
```

Jeder Push auf `main` wird automatisch über GitHub Actions auf GitHub Pages veröffentlicht.

## Aufs iPhone

Link in Safari öffnen → Teilen → „Zum Home-Bildschirm“.
