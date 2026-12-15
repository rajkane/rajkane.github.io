# rajkane.github.io

Statická dvojjazyčná stránka vytváraná pomocou Node.js.

## Vývoj a nasadenie

```sh
npm ci
npm run build
node --test tests/build.test.js
```

Výsledná stránka je v priečinku `public/`. GitHub Actions ju pri zmene vetvy
`main` alebo `site-v2` zostaví a nasadí na GitHub Pages.

## Obsah a Pages CMS

Konfigurácia CMS je v `.pages.yml`. Nastavenia stránky a preklady sú v
`content/settings.yml`. Pri ich úprave cez CMS sa ostatné položky zachovajú.

Nové projekty sa v CMS vytvárajú ako Markdown súbory v `content/projects/`;
obsah pre oba jazyky je v poliach `body_sk` a `body_en`. Existujúcu meteorickú
stanicu možno v CMS upravovať samostatne: metadáta a obsah SK a EN sú tri
oddelené položky. Projekt používa priečinok `content/projects/meteor-station/`.

Obrázky nahrané cez CMS sú v `content/uploads/`. Build ich publikuje pod
`/images/`, takže rovnaké odkazy fungujú na slovenských aj anglických stránkach.
Staršie obrázky projektu v jeho podpriečinku `images/` zostávajú podporované.

Vzorce možno v obsahu projektov zapisovať ako `$x^2$` v texte alebo
`$$x^2$$` na samostatnom riadku. Vykresľujú sa počas buildu pomocou KaTeX,
bez načítavania skriptov alebo fontov z externej služby. Pri úprave vzorcov
v Pages CMS používajte režim Source.

E-mail na stránke používa HTML entity proti jednoduchému zberu adries. Odkaz
funguje aj bez JavaScriptu, nejde však o spoľahlivú ochranu proti spamu:
adresa je naďalej verejná aj v `content/settings.yml`.