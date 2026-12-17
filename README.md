# rajkane.github.io

Statická dvojjazyčná stránka vytváraná pomocou Node.js.

## Vývoj a nasadenie

```sh
npm ci
npm run build
node --test tests/build.test.js tests/project-urls.test.js tests/csp.test.js
```

Výsledná stránka je v priečinku `public/`. GitHub Actions ju pri zmene vetvy
`main` alebo `site-v2` zostaví a nasadí na GitHub Pages.

## Obsah a Pages CMS

Konfigurácia CMS je v `.pages.yml`. Nastavenia stránky a preklady sú v
`content/settings.yml`. Pri ich úprave cez CMS sa ostatné položky zachovajú.
Nastavenie **Predvolený jazyk** určuje presmerovanie hlavnej adresy webu
(`dtorac.dev/`) na `/sk/` alebo `/en/`. Priame jazykové odkazy sa nemenia.

Nové projekty sa v CMS vytvárajú ako Markdown súbory v `content/projects/`;
obsah pre oba jazyky je v poliach `body_sk` a `body_en`. Existujúcu meteorickú
stanicu možno v CMS upravovať samostatne: metadáta a obsah SK a EN sú tri
oddelené položky. Projekt používa priečinok `content/projects/meteor-station/`.

Pri novom projekte možno v CMS ručne vyplniť voliteľné polia URL projektu
(SK) a URL projektu (EN), napríklad `novy-projekt` a `new-project`. Používaj
malé písmená bez diakritiky, číslice a pomlčky medzi slovami. Prázdne pole
použije názov súboru projektu, takže adresy existujúcich projektov zostanú
nezmenené. URL po publikovaní nemeň: stará adresa sa automaticky
nepresmeruje. Duplicitná alebo neplatná URL zastaví build s chybou.

V CMS nahrávaj obrázky cez existujúcu knižnicu médií pri výbere poľa
Náhľadový obrázok alebo pri vkladaní obrázka do textu. Ukladajú sa do
`content/uploads/`; nový priečinok pre každý obrázok vytvárať netreba. Build
ich publikuje pod `/images/`, takže rovnaké odkazy fungujú na slovenskej aj
anglickej stránke.
Staršie obrázky projektu v jeho podpriečinku `images/` zostávajú podporované.
V obsahu detailu projektu sa prvý Markdown obrázok načíta hneď a ďalšie
obrázky odložene. Obrázky sa vycentrujú a zmenšia podľa šírky obsahu bez
zmeny pomeru strán. Build vytvára optimalizované WebP verzie pre web a JPEG
verzie pre sociálne náhľady z JPG, PNG a WebP obrázkov v `content/uploads/`;
pôvodné súbory ponecháva zachované. Optimalizované obrázky majú maximálnu
šírku 1200 px; pomer strán sa zachová a menšie obrázky sa nezväčšujú.

CSP povoľuje základné meranie Google Analytics bez povoľovania všetkých
vložených skriptov. Reklamné požiadavky na DoubleClick zostávajú blokované.

Vzorce možno v obsahu projektov zapisovať ako `$x^2$` v texte alebo
`$$x^2$$` na samostatnom riadku. Vykresľujú sa počas buildu pomocou KaTeX,
bez načítavania skriptov alebo fontov z externej služby. Články obsahujúce
vzorce upravujte v Pages CMS v režime Source aj pri iných zmenách: vizuálny
editor môže zápis vzorcov pri uložení zmeniť a pokaziť ich zobrazenie.

E-mail na stránke používa HTML entity proti jednoduchému zberu adries. Odkaz
funguje aj bez JavaScriptu, nejde však o spoľahlivú ochranu proti spamu:
adresa je naďalej verejná aj v `content/settings.yml`.