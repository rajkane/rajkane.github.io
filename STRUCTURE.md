# Ing. Daniel Toráč - Osobná webová stránka

Profesionálna osobná stránka s oddelením CSS a JavaScript kódu do samostatných súborov.

## Štruktúra projektu

```
.
├── index.html              # Hlavný HTML súbor
├── css/
│   └── styles.css          # Všetky CSS štýly
├── js/
│   ├── translations.js     # Prekladové reťazce (SK/EN)
│   └── app.js              # Aplikačná logika
└── README.md               # Táto dokumentácia
```

## Súbory a ich funkcie

### `index.html`
- Čistý semantic HTML
- Referencuje na CSS a JS súbory
- Bez inline styloch alebo skriptov
- SEO optimalizovaný

### `css/styles.css`
- Všetky CSS pravidlá
- CSS premenné (custom properties) pre farby a typografiu
- Responsívny dizajn s media queries
- Podpora pre zníženie pohybu (prefers-reduced-motion)

### `js/translations.js`
- Словари pre slovenčinu a angličtinu
- Vyexportovaná ako globálny objekt `window.TRANSLATIONS`
- Všetky textové reťazce sú centralizované

### `js/app.js`
- Inicializácia menu
- Filtrovanie projektov
- Prepínanie jazykov
- Aktualizácia DOM prvkov

## Vlastnosti

✅ **Separation of Concerns** - HTML, CSS a JS v samostatných súboroch
✅ **i18n Support** - Podpora slovenčiny a angličtiny
✅ **Responsive Design** - Funguje na mobiloch aj desktopu
✅ **Accessibility** - ARIA atribúty, keyboard navigácia
✅ **CSS Variables** - Jednoduché prispôsobenie farieb a typografie
✅ **Modern JavaScript** - Bez závislostí, vanilla JS

## Používanie

Jednoducho otvorte `index.html` v prehliadači. Žiadne build nástroje alebo inštalácia závislostí sa nevyžaduje.

### Vývoj

Ak chcete upraviť štýly:
- Editujte `css/styles.css`

Ak chcete upriaviť funkcionalitu:
- Editujte `js/app.js`

Ak chcete upriaviť texty:
- Editujte `js/translations.js`

## Technológie

- **HTML5** - Semantic markup
- **CSS3** - Flexbox, Grid, Custom Properties
- **Vanilla JavaScript** - Bez frameworkov a knižníc
- **Responsive Design** - Mobile-first prístup

## Browser Support

- Chrome/Edge: ✅
- Firefox: ✅
- Safari: ✅
- Mobile browsers: ✅

## Autor

Ing. Daniel Toráč
Hlohovec, Slovensko
