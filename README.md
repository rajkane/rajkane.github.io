# rajkane.github.io

Statická dvojjazyčná stránka vytváraná pomocou Node.js.

## Vývoj a nasadenie

```sh
npm ci
npm run build
node --test tests/*.test.js
```

Výsledná stránka je v priečinku `public/`. GitHub Actions ju pri zmene vetvy
`main` alebo `site-v2` zostaví a nasadí na GitHub Pages.
Build minifikuje CSS a JavaScript v `public/`; zdrojové súbory ostávajú
čitateľné.

## Obsah a Pages CMS

Konfigurácia CMS je v `.pages.yml`. Nastavenia stránky a preklady sú v
`content/settings.yml`. Pri ich úprave cez CMS sa ostatné položky zachovajú.
Texty sekcií O mne, Práca a Kontakt možno upravovať samostatne pre slovenčinu
a angličtinu; v každom jazyku možno upraviť aj titulok stránky (title tag) a
meta description. Kontaktný e-mail a odkazy sú v tej istej položke Nastavenia webu.
Nastavenie **Predvolený jazyk** určuje presmerovanie hlavnej adresy webu
(`dtorac.dev/`) na `/sk/` alebo `/en/`. Koreňová stránka používa meta popis
predvoleného jazyka. Priame jazykové odkazy sa nemenia.
Voliteľné pole **Favicon** umožňuje vybrať štvorcové PNG z knižnice médií,
ideálne bez priehľadného pozadia a s rozmermi aspoň 512 × 512 px. Originál
zostáva nezmenený a build z neho vytvorí PNG ikony pre iPhone a Android.
Prázdne pole ikony vypne; bez ikon nemusí byť aplikácia inštalovateľná.
Pole **Obrázok pri zdieľaní** umožňuje vybrať spoločný náhľad pre koreňovú
adresu, obe úvodné stránky a projekty bez vlastného náhľadu. Odporúčaný vstup
je 1200 × 630 px.
Build vytvorí JPEG najviac 1200 × 630 px bez orezania alebo zväčšenia;
originál v knižnici médií zostáva nezmenený. Projekty s vlastným obrázkom
naďalej používajú svoj náhľad. Ak pole zostane prázdne, spoločný obrázok
sa do metadát nepridá.
Úvodné stránky obsahujú aj štruktúrované dáta Schema.org pre osobu a web vo
formáte JSON-LD.

Web možno pridať na plochu ako PWA: na iPhone cez **Zdieľať → Pridať na
plochu**, na Androide cez ponuku prehliadača. Pri prvej návšteve s internetom
sa na pozadí uložia stránky a lokálne súbory na čítanie offline. Aktualizácia
sa stiahne po pripojení; aktivuje sa po zatvorení všetkých otvorených stránok
webu a jeho opätovnom otvorení. Externé služby bez internetu nefungujú a
prehliadač môže uložené súbory pri nedostatku miesta odstrániť. Offline kópia
nezapína Google Analytics bez súhlasu. Údaje webu možno odstrániť v nastaveniach
prehliadača.

Prepínač v hlavičke predvolene používa svetlý alebo tmavý režim podľa
zariadenia. Ručná voľba sa ukladá v localStorage a platí aj na ďalších
stránkach webu.

Nové projekty sa v CMS vytvárajú ako Markdown súbory v `content/projects/`;
obsah pre oba jazyky je v poliach `body_sk` a `body_en`. Aj meteorická stanica
je teraz v rovnakej kolekcii ako jeden súbor
`content/projects/meteor-station.md`.
Pri náhľadovom obrázku možno zadať alternatívny text v slovenčine aj angličtine;
ak sa nevyplní, použije sa názov projektu v danom jazyku.

Kategórie možno spravovať v samostatnej položke **Kategórie** v CMS. Každá má
jedinečný identifikátor a názov v slovenčine aj angličtine. Pri projekte sa
vyberajú z tohto zoznamu; filtre na úvodnej stránke sa vytvoria automaticky
v poradí kategórií v CMS. Identifikátor používanej kategórie nemeň a pred jej
odstránením ju odober zo všetkých projektov. Inak build nahlási neplatnú
kategóriu a web sa nenasadí.

V CMS v **Nastaveniach webu → Zvýraznené projekty** možno vybrať najviac štyri
projekty. Zobrazia sa pred ostatnými podľa poľa Poradie; pôvodné čísla projektov
sa zachovajú. Pri filtrovaní kategórie platí rovnaké pravidlo. Ak výsledkov
presiahne štyri, ostatné sprístupní tlačidlo pod zoznamom. Pred odstránením
alebo premenovaním zvýrazneného projektu ho treba z výberu odstrániť, inak build
nahlási neplatný odkaz. Náhľad prvého projektu sa načíta hneď s vyššou
prioritou, ostatné odložene. Ak prvý projekt nemá náhľad, všetky náhľady
zostanú odložené.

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
V obsahu detailu projektu sa prvý Markdown obrázok načíta hneď s vyššou
prioritou a ďalšie obrázky odložene. Obrázky sa vycentrujú a zmenšia podľa
šírky obsahu bez zmeny pomeru strán. Build vytvára optimalizované WebP a JPEG
verzie z JPG, PNG a WebP obrázkov v `content/uploads/`;
pôvodné súbory ponecháva zachované. Optimalizované obrázky majú maximálnu
šírku 1200 px. Väčšie obrázky majú aj varianty s maximálnou šírkou 600 a
800 px. Detaily projektov používajú responzívne zdroje, náhľady projektov
používajú varianty 600 a 1200 px. Pomer strán sa zachová a menšie obrázky
sa nezväčšujú. Varianty sa ukladajú aj do offline cache.

CSP povoľuje základné meranie Google Analytics bez povoľovania všetkých
vložených skriptov. Reklamné požiadavky na DoubleClick zostávajú blokované.

Vzorce zapisuj ako `\(x^2\)` v texte alebo `\[x^2\]` samostatne.
Pages CMS tieto značky chráni vo vizuálnom editore; samotné vzorce upravuj v
režime Source. Starší zápis s `$` a `$$` build naďalej podporuje, ale CMS ho
pri vizuálnych úpravách nemusí zachovať. Vzorce vykresľuje KaTeX počas buildu.

Google Analytics sa načíta až po súhlase návštevníka; voľba sa uchováva
180 dní v localStorage. Odmietnutie meranie zastaví, odstráni dostupné
analytické cookies a výber možno zmeniť cez pätičku. Znenie oznámenia a zásad
ochrany súkromia treba právne overiť, vrátane informácií o hostingu a
medzinárodných prenosoch. Pri zmene nastavení uchovávania Analytics uprav aj
stránky `/sk/ochrana-sukromia/` a `/en/privacy/`. Tieto stránky sú označené
`noindex` a nie sú uvedené v sitemap.
Po uložení voľby má tlačidlo nastavení v pätičke podobu ikonky; zostáva
označené pre čítačky obrazovky a prístupné klávesnicou.
Google tag má vypnuté reklamné funkcie Google signals aj personalizáciu reklám.
Vlastný prehliadač možno označiť ako internú návštevnosť otvorením
`https://dtorac.dev/en/?dtorac_internal=1`; nastavenie sa uchováva v localStorage
pre daný web a možno ho vypnúť cez `?dtorac_internal=0`. Označenie sa odošle
iba po súhlase s analytikou. V GA4 treba nastaviť dátový filter **Internal
Traffic** na hodnotu `internal`; najprv ho otestuj, pretože aktívny filter
natrvalo vylúči označené udalosti. Nastavenie a správanie filtrov spravuje
Google Analytics, nie tento web.

E-mail na stránke používa HTML entity proti jednoduchému zberu adries. Odkaz
funguje aj bez JavaScriptu, nejde však o spoľahlivú ochranu proti spamu:
adresa je naďalej verejná aj v `content/settings.yml`.

IndexNow používa tajomstvo GitHub Actions `INDEXNOW_KEY`. Pridaj ho v
`Settings > Secrets and variables > Actions` ako repository secret; kľúč nie
je uložený v repozitári, ale pri builde sa z neho vytvorí požadovaný verejný
overovací súbor v koreňovom adresári webu. Po nastavení secretu raz manuálne
spusť workflow **Build and Deploy to GitHub Pages** s voľbou **Submit every
URL in the sitemap to IndexNow**. Ďalšie nasadenia automaticky odošlú iba
zmenené projektové URL alebo sitemapu pri zmene spoločného obsahu. IndexNow
oznámi URL vyhľadávačom, ale nezaručuje ich prehľadanie ani indexovanie.