---
title_sk: Interaktívny atlas oblohy
title_en: Interactive Sky Atlas
preview_image: /images/interactive_sky_atlas.png
preview_alt_sk: Interaktívny atlas oblohy s mapou hviezd a astronomickými údajmi
preview_alt_en: Interactive sky atlas showing a star map and astronomy data
summary_sk: >-
  Interaktívny atlas oblohy je webová aplikácia vyvinutá v rámci môjho
  zamestnania vo Hvezdárni a planetáriu M. R. Štefánika v Hlohovci a nasadená
  ako verejná podstránka webu. Zobrazuje aktuálne polohy Slnka, Mesiaca, planét
  a hviezd pre ľubovoľné miesto na Zemi, vrátane tabuliek východov a západov,
  mesačných astronomických udalostí, časového ovládania a podpory inštalácie ako
  offline aplikácie (PWA).
summary_en: >-
  Interactive Sky Atlas is a web application developed as part of my employment
  at the M. R. Štefánik Observatory and Planetarium in Hlohovec and deployed as
  a public subpage of the website. It displays the real-time positions of the
  Sun, Moon, planets, and stars for any location on Earth, including rise and
  set tables, monthly astronomical events, time controls, and offline app
  installation support (PWA).
tags: Astronomy Engine · PWA · Sky Map · Web App
categories:
  - astro
  - sw
order: 2
external_url: https://hvezdaren.org/atlas/
body_sk: >-
  # Interaktívny atlas oblohy


  ![Interactive Sky Atlas](/images/interactive_sky_atlas.png)


  <a href="https://hvezdaren.org/atlas/" target="_blank" rel="noopener
  noreferrer">Interaktívny atlas oblohy</a> vám ukáže, kde sa práve nachádzajú
  Slnko, Mesiac, planéty a jasné hviezdy, kedy vychádzajú a zapadajú a aké
  zaujímavé udalosti nastanú v danom mesiaci. Funguje pre **ľubovoľné miesto na
  Zemi**.


  > **Poznámka:** Samotná aplikácia je dostupná iba v slovenskom jazyku.


  ## 1. Čo uvidíte na obrazovke


  Na počítači a tablete je obrazovka rozdelená na tri stĺpce a spodný ovládací
  pás:


  | Časť | Šírka | Obsah |

  |---|---|---|

  | **Mapa oblohy** | 50 % | kruhová mapa celej oblohy nad vami |

  | **Východ a západ** | 25 % | časy východu a západu objektov |

  | **Udalosti v mesiaci** | 25 % | zatmenia, fázy Mesiaca, konjunkcie… |

  | **Spodný pás** | – | miesto pozorovania, informácie o objekte, čas |


  Na telefóne sú tabuľky pod mapou a prepínate ich záložkami **Východ a západ**
  / **Udalosti**.


  ## 2. Ako čítať mapu


  - **Stred mapy** je bod priamo nad vami (zenit), **okraj kruhu** je obzor.

  - Svetové strany sú popísané na okraji: **S** sever, **J** juh, **V** východ,
  **Z** západ (SV, SZ, JV, JZ sú medzistrany). Ide o pohľad nahor, so severom
  hore, preto je východ naľavo a západ napravo (ako na hviezdnych atlasoch).

  - **Kruhy vo vnútri** označujú výšku nad obzorom (30° a 60°).

  - **Prerušovaná čiara cez stred** je poludník (meridián) – najvyšší bod,
  ktorého objekt na oblohe dosiahne.

  - **Bodkovaná čiara** je ekliptika, po ktorej sa pohybujú Slnko, Mesiac a
  planéty.

  - **Prerušovaná modrá čiara** je nebeský rovník. Môžete ju skryť políčkom
  **Rovník** v hornej časti mapy (nastavenie sa zapamätá).

  - **Hviezdy** sú zobrazené do 6. magnitúdy (približne to, čo vidíte voľným
  okom pod tmavou oblohou). Väčšie a jasnejšie bodky sú jasnejšie hviezdy. Na
  každú hviezdu sa dá kliknúť. Hviezdy do 4,5 mag majú, ak existuje, oficiálne
  meno IAU (napr. Vega), ostatné majú označenie (Bayerovo ako „γ Cas“,
  Flamsteedovo ako „61 Cyg“, prípadne HD alebo HIP). Vlastný pohyb hviezd sa
  nezohľadňuje.

  - **Slnko** je veľké žlté, **Mesiac** sa kreslí s aktuálnou fázou. **Merkúr**
  a **Venuša** majú tiež fázy. **Mars, Jupiter, Saturn, Urán, Neptún** a
  **Pluto** sú farebné body (Saturn s prstencom, Pluto je najmenšie).

  - Pomenované sú Slnko, Mesiac, planéty a vybrané objekty hlbokého vesmíru
  (galaxia v Andromede M31, hmlovina v Orióne M42, Jasle M44).

  - Pri horizonte a pod ním je objekt skrytý – na mape vidíte len to, čo je
  práve nad obzorom.


  Označenie **Deň / Súmrak / Noc** v pravom hornom rohu hlavičky ukazuje, aká je
  obloha pre zvolený čas a miesto.


  ## 3. Informácie o objekte


  Kliknite (alebo ťuknite) na objekt na mape. V strede spodného pásu sa zobrazí
  jeden riadok s informáciami:


  - **názov** a **typ** (napr. „Planéta · Býk“, „Trpasličia planéta“, „Prvá
  štvrť · 51 %“),

  - súhvezdie, v ktorom sa objekt nachádza,

  - **Az** – azimut (smer od severu v stupňoch, rastie v smere hodinových
  ručičiek),

  - **Elev** – výška nad obzorom (záporná znamená pod obzorom),

  - **RA** – rektascenzia a **Dec** – deklinácia (súradnice na nebeskej sfére).

  - **Mag** – jasnosť v magnitúdach (menšie číslo = jasnejší objekt; Slnko,
  Mesiac a planéty sa počítajú pre zvolený čas),

  - **Vzdialenosť** – pri Mesiaci v km, pri Slnku a planétach v AU a svetelných
  minútach či hodinách, pri hviezdach a objektoch hlbokého neba v svetelných
  rokoch,

  - krátky **popis** (u hlavných objektov; u pomenovaných hviezd farba a
  označenie).


  Vzdialenosti hviezd pochádzajú z paralax katalógu Hipparcos a zobrazujú sa len
  tam, kde je meranie dostatočne presné (relatívna chyba do 10 %). Pri
  niektorých jasných, ale veľmi vzdialených hviezdach (napr. Betelgeuze,
  Antares, Deneb) sa preto vzdialenosť neuvádza. Pri úzkych displejoch vo výške
  sa popis skrýva.


  Pri Mesiaci, Merkúre a Venuši sa uvádza aj osvetlená časť disku v percentách.


  ## 4. Miesto pozorovania


  Vľavo dole nájdete formulár miesta:


  1. Zadajte alebo vyberte mesto v poli **Miesto**; známe mestá doplnia
  súradnice a približnú nadmorskú výšku automaticky.

  2. Pri inom mieste zadajte **Šírku** (−90 až +90, sever je kladný), **Dĺžku**
  (−180 až +180, východ je kladný) a **Nadmorskú výšku** v metroch. Zmena polí
  aktualizuje mapu automaticky. Napríklad Bratislava: 48,148160; 17,106740;
  približne 157 m.

  3. Tlačidlo **⌖ Moja GPS poloha** použije polohu zariadenia. Ak ju zariadenie
  poskytne, prevezme aj jeho nadmorskú výšku; inak sa použije 0 m. Na webe
  vyžaduje povolenie prehliadača a HTTPS.


  Výška miesta sa používa pri výpočte polôh a časov východu a západu;
  nezohľadňuje miestne prekážky ani sklon horizontu podľa terénu. Výšky miest v
  zozname sú reprezentatívne odhady. Posledné miesto sa uloží v prehliadači,
  takže nabudúce ho nemusíte zadávať znova. Predvolené miesto je Hlohovec.


  ## 5. Čas a ovládanie


  Pravý spodný panel obsahuje:


  - **Hodiny** s aktuálnym časom a dátumom,

  - **posuvník** – ťahaním posúvate čas v rámci dňa,

  - **Teraz** – vráti čas na reálny a spustí jeho plynutie,

  - **Ⅱ / ▶** – pozastaví alebo spustí plynutie času,

  - **výber zrýchlenia**,

  - **pole dátumu a času** – zadajte ľubovoľný dátum (minulosť aj budúcnosť).


  Po spustení aplikácie čas plynie v **reálnom čase**. Akonáhle posuniete
  posuvník, zmeníte dátum alebo kliknete na riadok v tabuľke, čas sa
  **pozastaví** – pokračujete tlačidlom ▶ alebo **Teraz**. Čas sa zobrazuje v
  miestnom časovom pásme vášho zariadenia.


  ### Zrýchlenie


  | Voľba | Čo uvidíte |

  |---|---|

  | **1× reálny** | čas plynie normálne |

  | **3 600×** | jedna hodina za sekundu – dobre vidno otáčanie oblohy počas
  noci |

  | **5 dní/s** | päť dní za sekundu – planéty, Mesiac a Slnko sa **plynule
  posúvajú voči hviezdam** |

  | **20 dní/s** | dvadsať dní za sekundu – rýchly pohľad na vlastný pohyb
  planét počas mesiacov |


  V režimoch „dní/s“ sa otáčanie oblohy (východ a západ) úmyselne „zastaví“, aby
  bol vidieť len pohyb telies voči hviezdnemu pozadiu. Po pozastavení sa obloha
  vráti do skutočnej polohy pre daný čas.


  ## 6. Tabuľka Východ a západ


  Zobrazuje pre zvolené miesto a deň Slnko, Mesiac a planéty (Merkúr až Pluto):


  - čas **východu** a **západu**,

  - stĺpec **Pozorovanie**: *Denný objekt*, *Súmrak*, *Astronomická noc* (objekt
  je nad obzorom, keď je úplná tma), *Nie počas noci* alebo *Bez astronomickej
  noci* (v lete na severe).

  - poznámka **ďalekohľad** pri Uráne a Neptúne a **veľký ďalekohľad** pri Plute
  – voľným okom ich neuvidíte.


  Kliknutím na názov objektu sa čas presunie na jeho najbližší východ a mapa
  ukáže, kde objekt vychádza.


  Časy zahŕňajú **refrakciu atmosféry**, takže zodpovedajú tomu, čo vidíte pri
  obzore. Skutočnú viditeľnosť ovplyvňuje počasie a svetelné znečistenie.


  ## 7. Tabuľka Udalosti v mesiaci


  Ukazuje udalosti mesiaca vybraného dátumu, v miestnom čase:


  - **fázy Mesiaca** (nov, prvá štvrť, spln, posledná štvrť),

  - **Mesiac v perigeu / apogeu** (najbližšie / najďalej od Zeme, s
  vzdialenosťou),

  - **zatmenia Slnka a Mesiaca** – s informáciou, či sú z vášho miesta viditeľné
  (pri Slnku aj so zakrytím v %),

  - **opozície a konjunkcie** planét so Slnkom,

  - **najväčšie elongácie** Merkúra a Venuše (najlepší čas na ich pozorovanie),

  - **konjunkcie** – zblíženia Mesiaca a planét, alebo planét navzájom,

  - **rovnodennosti a slnovraty**.

  - Pri každej udalosti je uvedené, ktoré zúčastnené telesá sú v danom čase
  **nad obzorom** a ktoré **pod obzorom** z vybraného miesta. Udalosti zostávajú
  v zozname bez ohľadu na viditeľnosť.


  Kliknutím na čas udalosti sa mapa presunie na daný okamih. Mesiac sa zmení,
  keď zmeníte dátum.


  Nezahŕňa meteorické roje ani zákryty hviezd Mesiacom.


  ## 8. Použitie na mobile a tablete


  - **Na výšku** sa stránka posúva: mapa, záložky s tabuľkami, potom ovládanie.

  - **Na šírku** sa všetko zmestí na jednu obrazovku: mapa vľavo, záložky s
  tabuľkou vpravo, ovládanie dole.

  - **Tabuľky sa nezalamujú**: ak sa obsah nezmestí, objaví sa **vodorovný
  posuvník** a tabuľku posuniete prstom do strán.


  ## 9. Inštalácia ako aplikácia


  Interaktívny atlas oblohy sa dá pridať na plochu a spustiť na celú obrazovku
  bez lišty prehliadača. Po inštalácii funguje aj bez internetu. Inštalácia
  vyžaduje, aby bola stránka otvorená cez **HTTPS** (alebo `localhost`); zo
  súboru otvoreného priamo z disku sa inštalovať nedá.


  - **Android (Chrome):** menu ⋮ → *Inštalovať aplikáciu* alebo *Pridať na
  plochu*.

  - **iPhone / iPad (Safari):** tlačidlo Zdieľať → *Pridať na plochu*.

  - **Počítač (Chrome / Edge):** ikona inštalácie v adresnom riadku.

  - **Celá obrazovka v prehliadači:** tlačidlo **⛶** v hlavičke (rovnako ako
  klávesa F11). Tlačidlo sa zobrazuje len tam, kde to prehliadač podporuje (nie
  na iPhone).


  Zdroje údajov: polohy planét, Mesiaca a Slnka, východy a západy a udalosti
  počíta Astronomy Engine (licencia MIT v
  `assets/vendor/ASTRONOMY-ENGINE-LICENSE.txt`). Hviezdy pochádzajú z
  d3-celestial (BSD-3-Clause) v `assets/js/star-data.js`.
body_en: >-
  # Interactive Sky Atlas


  ![Interactive Sky Atlas](/images/interactive_sky_atlas.png)


  <a href="https://hvezdaren.org/atlas/" target="_blank" rel="noopener
  noreferrer">The Interactive Sky Atlas</a> shows you where the Sun, Moon,
  planets, and bright stars are currently located, when they rise and set, and
  what interesting events occur in a given month. It works for **any location on
  Earth**.


  > **Note:** The application itself is available in Slovak only.


  ## 1. What You Will See on Screen


  On a computer and tablet, the screen is divided into three columns and a
  bottom control bar:


  | Section | Width | Content |

  |---|---|---|

  | **Sky map** | 50 % | circular map of the entire sky above you |

  | **Rise and set** | 25 % | rise and set times of objects |

  | **Events of the month** | 25 % | eclipses, lunar phases, conjunctions… |

  | **Bottom bar** | – | observation location, object info, time |


  On a phone, the tables appear below the map and you switch between them using
  the **Rise and set** / **Events** tabs.


  ## 2. How to Read the Map


  - **The center of the map** is the point directly above you (the zenith);
  **the outer edge of the circle** is the horizon.

  - Cardinal directions are labeled around the edge: **S** (sever / north),
  **J** (juh / south), **V** (východ / east), **Z** (západ / west), with
  intermediate directions (**SV**, **SZ**, **JV**, **JZ**). Because it is an
  upward view with north at the top, east is on the left and west is on the
  right (as on star atlases).

  - **Inner circles** indicate altitude above the horizon (30° and 60°).

  - **The dashed line through the center** is the meridian – the highest point
  an object reaches in the sky.

  - **The dotted line** is the ecliptic, along which the Sun, Moon, and planets
  move.

  - **The dashed blue line** is the celestial equator. You can hide it with the
  **Rovník** (Equator) checkbox at the top of the map (the setting is
  remembered).

  - **Stars** are displayed down to magnitude 6 (roughly what you can see with
  the naked eye under a dark sky). Larger, brighter dots represent brighter
  stars. Every star is clickable. Stars brighter than or equal to magnitude 4.5
  show their official IAU name when available (e.g., Vega); others show a
  designation (Bayer such as "γ Cas", Flamsteed such as "61 Cyg", or HD / HIP).
  Proper motion of stars is not accounted for.

  - **The Sun** is drawn as a large yellow circle; **the Moon** is drawn with
  its current phase. **Mercury** and **Venus** also show phases. **Mars,
  Jupiter, Saturn, Uranus, Neptune**, and **Pluto** are colored dots (Saturn
  with rings, Pluto as the smallest).

  - Named objects include the Sun, Moon, planets, and selected deep-sky objects
  (Andromeda Galaxy M31, Orion Nebula M42, Beehive Cluster M44).

  - At and below the horizon an object is hidden – the map shows only what is
  currently above the horizon.


  The **Deň / Súmrak / Noc** (Day / Twilight / Night) indicator in the top-right
  corner of the header shows the sky condition for the selected time and
  location.


  ## 3. Object Information


  Click (or tap) an object on the map. A single line of details appears in the
  center of the bottom bar:


  - **name** and **type** (e.g., "Planéta · Býk", "Trpasličia planéta", "Prvá
  štvrť · 51 %"),

  - the constellation the object is located in,

  - **Az** – azimuth (direction from north in degrees, increasing clockwise),

  - **Elev** – elevation / altitude above the horizon (negative means below the
  horizon),

  - **RA** – right ascension and **Dec** – declination (celestial sphere
  coordinates),

  - **Mag** – magnitude / brightness (smaller number = brighter object; the Sun,
  Moon, and planets are calculated for the selected time),

  - **Vzdialenosť** (Distance) – in km for the Moon, in AU and light-minutes or
  light-hours for the Sun and planets, and in light-years for stars and deep-sky
  objects,

  - a short **description** (for major objects; color and designation for named
  stars).


  Star distances come from Hipparcos catalog parallaxes and are shown only where
  the measurement is accurate enough (relative error up to 10 %). For some
  bright yet very distant stars (such as Betelgeuse, Antares, Deneb), distance
  is therefore omitted. On narrow landscape/short screens, the description is
  hidden.


  For the Moon, Mercury, and Venus, the illuminated fraction of the disk is also
  shown as a percentage.


  ## 4. Observation Location


  In the bottom-left corner you will find the location form:


  1. Enter or select a city in the **Miesto** (Location) field; known cities
  fill in coordinates and approximate elevation automatically.

  2. For another location, enter **Šírku** (Latitude: −90 to +90, north
  positive), **Dĺžku** (Longitude: −180 to +180, east positive), and **Nadmorskú
  výšku** (Elevation) in meters. Changing the fields updates the map
  automatically. For example, Bratislava: 48.148160; 17.106740; approximately
  157 m.

  3. The **⌖ Moja GPS poloha** (My GPS location) button uses the device's
  location. If provided by the device, it also takes its elevation; otherwise 0
  m is used. On the web, this requires browser permission and HTTPS.


  Location elevation is used when calculating positions and rise/set times; it
  does not account for local obstacles or terrain horizon slope. Elevations for
  cities in the list are representative estimates. The last location is saved in
  the browser so you do not have to re-enter it next time. The default location
  is Hlohovec.


  ## 5. Time and Controls


  The bottom-right panel contains:


  - **Clock** showing the current time and date,

  - **Slider** – drag to scrub time within the day,

  - **Teraz** (Now) – returns time to real time and starts it running,

  - **Ⅱ / ▶** – pauses or resumes time progression,

  - **Speed selector**,

  - **Date and time field** – enter any date (past or future).


  When the app starts, time runs in **real time**. As soon as you move the
  slider, change the date, or click a row in a table, time **pauses** – resume
  with the ▶ button or **Teraz**. Time is displayed in your device's local time
  zone.


  ### Speed


  | Option | What You Will See |

  |---|---|

  | **1× reálny** | time runs at normal speed |

  | **3 600×** | one hour per second – sky rotation during the night is clearly
  visible |

  | **5 dní/s** | five days per second – planets, the Moon, and the Sun **move
  smoothly against the stars** |

  | **20 dní/s** | twenty days per second – a fast view of planetary motion over
  months |


  In "days/s" modes, sky rotation (rising and setting) is intentionally
  "stopped" so only the motion of bodies against the star background is visible.
  Once paused, the sky returns to the true position for that time.


  ## 6. Rise and Set Table


  For the selected location and day, it displays the Sun, Moon, and planets
  (Mercury through Pluto):


  - **rise** and **set** times,

  - **Pozorovanie** (Observation) column: *Denný objekt* (Day object), *Súmrak*
  (Twilight), *Astronomická noc* (Astronomical night – object is above the
  horizon during full darkness), *Nie počas noci* (Not during night), or *Bez
  astronomickej noci* (No astronomical night – in summer at northern latitudes),

  - **ďalekohľad** (telescope) note for Uranus and Neptune, and **veľký
  ďalekohľad** (large telescope) for Pluto – they are not visible to the naked
  eye.


  Clicking an object's name moves the time to its next rise and shows on the map
  where the object rises.


  Times include **atmospheric refraction**, so they match what you see near the
  horizon. Actual visibility depends on weather and light pollution.


  ## 7. Events of the Month Table


  Shows events for the month of the selected date, in local time:


  - **Moon phases** (new moon, first quarter, full moon, last quarter),

  - **Moon at perigee / apogee** (closest / farthest from Earth, with distance),

  - **Solar and lunar eclipses** – with information on whether they are visible
  from your location (and percentage obscuration for solar eclipses),

  - **oppositions and conjunctions** of planets with the Sun,

  - **greatest elongations** of Mercury and Venus (best time to observe them),

  - **conjunctions** – close approaches of the Moon and planets, or planets with
  one another,

  - **equinoxes and solstices**.

  - For each event, it indicates which participating bodies are **above the
  horizon** and which are **below the horizon** at that moment from the selected
  location. Events remain listed regardless of visibility.


  Clicking an event's time moves the map to that moment. The month updates when
  you change the date.


  It does not include meteor showers or lunar occultations of stars.


  ## 8. Using on Mobile and Tablet


  - **In portrait orientation**, the page scrolls vertically: map, table tabs,
  then controls.

  - **In landscape orientation**, everything fits on one screen: map on the
  left, tabs with table on the right, controls below.

  - **Tables do not wrap**: if content does not fit, a **horizontal scrollbar**
  appears and you can swipe the table sideways.


  ## 9. Installing as an App


  The Interactive Sky Atlas can be added to your home screen and launched in
  full screen without a browser bar. Once installed, it also works offline.
  Installation requires the page to be opened over **HTTPS** (or `localhost`);
  it cannot be installed from a file opened directly from disk.


  - **Android (Chrome):** menu ⋮ → *Inštalovať aplikáciu* or *Pridať na plochu*.

  - **iPhone / iPad (Safari):** Share button → *Pridať na plochu*.

  - **Desktop (Chrome / Edge):** install icon in the address bar.

  - **Full screen in browser:** **⛶** button in the header (same as the F11
  key). The button appears only where supported by the browser (not on iPhone).


  Zdroje údajov: polohy planét, Mesiaca a Slnka, východy a západy a udalosti
  počíta Astronomy Engine (licencia MIT v
  `assets/vendor/ASTRONOMY-ENGINE-LICENSE.txt`). Hviezdy pochádzajú z
  d3-celestial (BSD-3-Clause) v `assets/js/star-data.js`.
---
