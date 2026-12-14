# Návod na vývoj a údržbu

## Rýchly start

Jednoducho otvorte `index.html` v prehliadači - žiadne inštalácie ani build procesy nie sú potrebné.

## Ako pridať nový projekt

1. Otvorte `index.html` a nájdite sekciu `<ul class="project-list" id="projectList">`
2. Pridajte nový `<li>` s triedou `project-row` a patričným `data-cat` atribútom
3. Príklad:
```html
<li class="project-row" data-cat="astro sw">
    <span class="line-num">08</span>
    <div class="project-meta">
        <span class="project-title" data-i18n="p8_title">Názov projektu</span>
        <span class="project-tags">Technológia · Nástroj</span>
    </div>
    <div class="project-body">
        <span data-i18n="p8_body">Popis projektu...</span>
        <div><a href="https://..." target="_blank" rel="noopener noreferrer" class="project-link">link.com</a></div>
    </div>
</li>
```

4. Pridajte prekladové reťazce do `js/translations.js`:
```javascript
p8_title: "Názov projektu",
p8_body: "Popis projektu..."
```

5. Aby bol projekt skrytý po štandardnom zobrazení, pridajte triedu `is-collapsed`:
```html
<li class="project-row is-collapsed" data-cat="astro sw">
```

## Kategórie projektov

Projekty sa filtujú podľa kategórií v atribúte `data-cat`. Dostupné kategórie:
- `astro` - Astronómia
- `sw` - Softvér
- `hw` - Hardvér

Projekt môže mať viaceré kategórie (oddelené medzerou): `data-cat="astro sw hw"`

## Úprava textu a prekladov

Všetky textové reťazce sú v súbore `js/translations.js`. Štruktúra:
```javascript
window.TRANSLATIONS = {
    sk: { /* slovenčina */ },
    en: { /* angličtina */ }
}
```

Ak pridáte nový textový prvok s atribútom `data-i18n="klic"`, musíte pridať kľúč do oboch jazykov.

## Úprava štýlov

Všetky CSS pravidlá sú v `css/styles.css`. 

### CSS premenné (várovat):
```css
:root {
    --bg: #ffffff;        /* Pozadie */
    --text: #1a1a1a;      /* Farba textu */
    --accent: #0f5298;    /* Akcentná farba */
    /* ... ďalšie */
}
```

Jednoducho zmeňte hodnotu CSS premennej a zmena sa aplikuje na celú stránku.

## Testovanie na mobiloch

Stránka je plne responzívna. Testujte v DevTools:
- Chrome: F12 → Ctrl+Shift+M (mobile view)
- Firefox: F12 → Ctrl+Shift+M
- Safari: Cmd+Option+I

Breakpoint pre mobily: `max-width: 48rem` (768px)

## Performance optimalizácia

Všetky súbory sú už optimalizované:
- ✅ Bez verziovania JavaScript
- ✅ Bez minifikácie (pre ľahšiu údržbu)
- ✅ CSS premenné namiesto duplicitných hodnôt
- ✅ Vanilla JavaScript bez závislostí

Ak si želáte ďalšiu optimizáciu:
1. Minifikujte CSS a JS
2. Pridajte cache busting verzie
3. Implementujte service workera

## Prispôsobenie vzhľadu

Ak si želáte zmeniť farby alebo typografiu, pozrite sa na CSS premenné v `css/styles.css`. Všetko je v jednom mieste.

Príklad zmeny primárnej farby:
```css
:root {
    --accent: #2563eb;      /* Zmena z tmavomodrá na modrej */
    --accent-hover: #1d4ed8; /* Hover stav */
}
```

## Deployment

Projektu nevyžaduje žiadny build proces. Jednoducho uploadujte všetky súbory na server:
```
index.html
css/styles.css
js/app.js
js/translations.js
```

## Ako pridať novú funkcionalitu

Pozrite sa na `js/app.js`:
- `initMenuToggle()` - Správa mobilného menu
- `initProjectFilters()` - Filtrovanie projektov
- `initLanguageSwitcher()` - Prepínanie jazykov

Nové kódy pridajte ako nové funkcie a zaregistrujte ich v `DOMContentLoaded` sluchačovi.

## Debugging

Ak niečo nefunguje:
1. Otvorte DevTools (F12)
2. Pozrite sa na Console záložku - sú tam chyby?
3. Skontrolujte Network záložku - všetky súbory sa načítali?
4. Skontrolujte HTML - všetky `data-i18n` atribúty majú vstupy v `translations.js`?

## Prispôsobenie domény

Ak chcete zmeniť doménu alebo URL:
1. Skontrolujte všetky `href` a `src` atribúty v `index.html`
2. Skontrolujte všetky URLs v `js/translations.js` v textoch

## Ďalšie pomôcky

- [MDN - HTML](https://developer.mozilla.org/en-US/docs/Web/HTML)
- [MDN - CSS](https://developer.mozilla.org/en-US/docs/Web/CSS)
- [MDN - JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
- [WebAIM - Accessibility](https://webaim.org/)

Viac otázok? Pozrite sa na `STRUCTURE.md`.
