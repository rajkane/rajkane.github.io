---
title_sk: GRAVES – detektor meteorických odrazov
slug_sk: meteor-station
title_en: GRAVES – Meteor Echo Detector
slug_en: meteor-station
preview_image: /images/meteor_radar_dashboard.png
preview_alt_sk: Dashboard meteorickej stanice s počtom meteorov, grafmi a spektrogramom
preview_alt_en: >-
  Meteor station dashboard with meteor counts, charts, and a meteor-shower
  spectrogram
summary_sk: >-
  Nepretržitý 24/7 monitoring odrazov rádiových vĺn od ionizovaných stôp
  meteorov z francúzskeho radaru GRAVES v Hlohovci pomocou Yagi antény,
  prijímača RTL-SDR a vlastných Python skriptov.
summary_en: >-
  Continuous 24/7 monitoring of radio reflections from meteor trails off the
  French GRAVES radar in Hlohovec using a Yagi antenna, RTL-SDR receiver, and
  custom Python scripts.
tags: RPi5 · 143,050 MHz · RTL-SDR · Python
categories:
  - astro
  - hw
  - sw
order: 1
external_url: https://hvezdaren.org/meteor-radar-hlohovec/
body_sk: >-
  # GRAVES – detektor meteorických odrazov


  ![Webový dashboard meteorického radaru](/images/meteor_radar_dashboard.png)


  Projekt je pasívny prijímací systém na detekciu meteorických odrazov
  radarového signálu GRAVES na frekvencii **143,050 MHz**. Prijímač sleduje
  spektrum v okolí signálu, vyhľadáva krátkodobé zvýšenia výkonu a po skončení
  echa uloží namerané parametre do databázy SQLite. Webový dashboard následne
  zobrazuje štatistiky, časové grafy, spektrogram podľa slnečnej dĺžky a
  priebežné záznamy.


  Systém je iba prijímací – **nič nevysiela**. Je určený na prevádzku na
  Raspberry Pi alebo inom Linuxovom počítači s kompatibilným RTL-SDR prijímačom.


  Experimentálna prevádzka


  Meteor Radar Hlohovec je v súčasnosti v testovacej a vývojovej fáze. Systém sa
  priebežne optimalizuje a jeho detekčné parametre sa počas testovania menia.
  Databáza obsahuje historické záznamy získané za rôznych nastavení prijímača a
  detekčného algoritmu. Zobrazené štatistiky a detekcie sú preto predbežné a
  nemožno ich zatiaľ považovať za validované vedecké merania meteorickej
  aktivity.


  ## Prehľad systému


  Projekt tvoria dve hlavné aplikácie:


  - **`collector.py`** – spúšťa `rtl_sdr` na kontinuálne získavanie surových I/Q
  vzoriek a v Pythone z nich počíta spektrálne skeny, odhaduje úroveň šumu,
  sleduje signál v okolí 143,050 MHz a deteguje meteorické echa. Po skončení
  udalosti uloží jej parametre do SQLite.

  - `dashboard.py` – poskytuje webové rozhranie cez Flask. Načíta nové údaje z
  databázy inkrementálne, udržiava časovo obmedzenú pamäťovú cache, aktualizuje
  štatistiky a rekordy a pripravuje spektrogram.


  Oba skripty načítavajú spoločný konfiguračný súbor **`station.toml`** z
  koreňového adresára projektu. Načítanie a validáciu zabezpečuje
  `station_config.py`. Názov databázového súboru je tiež určený v konfigurácii;
  predvolene je to `hlohovec.sqlite3`. Cesta sa skladá vzhľadom na adresár
  projektu, takže nezávisí od aktuálneho pracovného adresára ani od toho, odkiaľ
  je spustená systemd služba.


  Dashboard zobrazuje najmä:


  - počet udalostí v aktuálnej UTC hodine, za dnešný UTC deň a aktuálny UTC
  mesiac,

  - čas a trvanie posledného zaznamenaného echa,

  - hodinový a denný graf udalostí,

  - päťročný spektrogram podľa slnečnej dĺžky,

  - rekord **Longest Echo** – najdlhšiu udalosť, ktorá prešla filtrom,

  - rekord **Strongest Echo** – udalosť s najvyšším skóre vypočítaným z trvania
  a SNR.


  Spektrogram má 360 binov slnečnej dĺžky v rozsahu 0–359°. Hodnota 360°
  predstavuje iba pravý okraj osi. Tooltip pri pohybe kurzora zobrazuje
  intenzitu a počet udalostí v bunke pod kurzorom. Hover aj kliknutie používajú
  rovnaké mapovanie súradníc kurzora na riadok a bin, takže výber nezávisí od
  toho, ktoré susedné bunky obsahujú dáta. Kliknutím na ľubovoľný bin vrátane
  prázdneho sa otvorí tabuľka udalostí pre príslušný solárny rok a slnečnú
  dĺžku; pri prázdnom bine tabuľka zobrazí nulový počet záznamov.


  Vertikálna os používa **solárne roky**, nie kalendárne roky. Jeden solárny rok
  trvá od okamihu jednej marcovej jarnej rovnodennosti po okamih nasledujúcej
  jarnej rovnodennosti. Riadok označený napríklad `2026/27` preto zahŕňa
  udalosti od jarnej rovnodennosti v roku 2026 až po nasledujúcu jarnú
  rovnodennosť v roku 2027. Slnečná dĺžka sa v tomto období mení od 0° po 360°;
  po prekročení 360° sa začne nový solárny rok. Najnovší solárny rok je
  zobrazený v hornom riadku.


  ## Hardvér


  Základná zostava pozostáva z počítača Raspberry Pi, RTL-SDR prijímača a antény
  vhodnej na príjem signálu GRAVES v pásme 143 MHz.


  ![Raspberry Pi 5 a SDR prijímač](/images/rpi5_sdr_meteor_radar.jpeg)


  ![Trojprvková Yagi anténa pre príjem meteorických
  odrazov](/images/yagi_meteor_radar.jpeg)


  Konkrétny model prijímača, anténa, jej polarizácia a smerovanie závisia od
  použitej prijímacej stanice. Dôležité je, aby prijímač a anténna sústava
  spoľahlivo pokrývali frekvenciu **143,050 MHz**.


  ## Požiadavky


  - Raspberry Pi 5 alebo iný Linuxový počítač,

  - Raspberry Pi OS alebo kompatibilná Debian/Ubuntu distribúcia,

  - Python **3.11 alebo novší** (odporúčané; zodpovedá verziám knižníc uvedeným
  v `requirements.txt`),

  - RTL-SDR kompatibilný USB prijímač,

  - nástroj `rtl_sdr` z balíka `rtl-sdr`,

  - anténa a koaxiálny prívod vhodné pre prijímané pásmo,

  - sieťové pripojenie na vzdialený prístup k dashboardu; pre vykreslenie grafov
  potrebuje prehliadač prístup ku knižniciam Chart.js načítavaným z CDN
  jsDelivr.


  ## Inštalácia na Raspberry Pi 5


  Nasledujúci postup predpokladá Raspberry Pi OS založený na Debiane a bežný
  používateľský účet. V príklade sa projekt uloží do adresára
  `~/meteor-collector`.


  ### 1. Aktualizácia systému a systémové balíky


  ```bash

  sudo apt update

  sudo apt upgrade -y

  sudo apt install -y git python3 python3-venv python3-pip rtl-sdr

  ```


  ### 2. Stiahnutie projektu


  ```bash

  git clone https://github.com/rajkane/meteor-collector.git

  cd meteor-collector

  ```


  ### 3. Vytvorenie virtuálneho prostredia a inštalácia Python balíkov


  ```bash

  python3 --version

  python3 -m venv .venv

  .venv/bin/python -m pip install --upgrade pip

  .venv/bin/python -m pip install -r requirements.txt

  ```


  Virtuálne prostredie zabezpečí, že knižnice projektu budú oddelené od
  systémového Pythonu. Závislosti sú uvedené v `requirements.txt`; patria medzi
  ne Flask, APScheduler, NumPy a Astropy.


  ### 4. Kontrola RTL-SDR prijímača


  Pripoj prijímač do USB portu a over, či ho systém rozpozná:


  ```bash

  rtl_test -t

  ```


  Test ukonči kombináciou `Ctrl+C`. Ak sa objaví chyba prístupu k zariadeniu,
  skontroluj pravidlá udev a skupiny oprávnení pre RTL-SDR na svojej
  distribúcii. Ak systémový nástroj hlási, že zariadenie používa iný ovládač
  alebo proces, vyrieš tento konflikt pred spustením collectora.


  ## Konfigurácia stanice a collectora


  Všetky parametre konkrétnej stanice sú v súbore **`station.toml` v koreňovom
  adresári projektu**. Súbor načítavajú `collector.py` aj `dashboard.py` cez
  spoločný modul `station_config.py`. Pri chýbajúcej alebo neplatnej
  konfigurácii sa aplikácia zastaví s vysvetľujúcou chybou namiesto toho, aby
  potichu použila iné hodnoty.


  Konfigurácia obsahuje tieto sekcie:


  | Sekcia TOML | Obsah |

  | --------------- |
  -----------------------------------------------------------------------------------------------
  |

  | `[station]` | ID, zobrazovaný názov, krajina, WGS84 súradnice |

  | `[antenna]` | typ antény, počet prvkov, azimut, elevácia a polarizácia |

  | `[receiver]` | výrobca, model, sériové číslo, zisk tunera a PPM korekcia |

  | `[radar]` | názov radaru a frekvencia v Hz |

  | `[acquisition]` | stredná frekvencia, vzorkovacia frekvencia, veľkosť I/Q
  bloku, front a FFT parametre |

  | `[detector]` | prah SNR, šírka sledovaného a šumového pásma, minimálne a
  maximálne trvanie |

  | `[time]` | časová referencia UTC, systém synchronizácie a interval kontroly
  NTP |

  | `[database]` | názov SQLite databázy |

  | `[processing]` | prah filtrovania, rozsah spektrogramu a difúzny koeficient
  používaný modelovým odhadom |

  | `[dashboard]` | skladanie titulku/podtitulku, viditeľnosť súradníc a plán
  obnovy backendu |

  | `[showers]` | povolenie značiek meteorických rojov a ich názvy, IAU kódy a
  slnečné dĺžky maxím v spektrograme |


  Aktuálne hodnoty stanice sú nastavené nasledovne:


  | Parameter | Hodnota |

  | ---------------------------- | ---------------------------------------: |

  | Stanica | Hlohovec (`hlohovec-01`) |

  | Súradnice WGS84 | `48.429000° N, 17.800000° E` |

  | Anténa | 3-element Yagi |

  | Azimut / elevácia | `260° / 0°` |

  | Polarizácia antény | horizontálna |

  | Prijímač | RTL-SDR Blog V4 |

  | Radar | GRAVES, `143.050 MHz` |

  | Stredná frekvencia prijímača | `143.020 MHz` |

  | Vzorkovacia frekvencia | `1.0 MS/s` |

  | FFT okno | `51200` komplexných vzoriek (`51.2 ms`) |

  | Frekvenčný krok FFT | `19.53125 Hz` |

  | I/Q blok | `102400` bajtov |


  Súradnice sú hodnoty Hlohovca, ktoré boli predtým poskytnuté pre túto stanicu.
  Pre geolokačné výpočty ich treba neskôr potvrdiť meraním presne v mieste
  antény. Potvrdená polarizácia prijímacej Yagi je horizontálna. Výška antény
  nad terénom a jej presný zisk/diagram nie sú v konfigurácii odhadované.


  Dashboard skladá titulok a podtitulok z rovnakého súboru `station.toml`. Pri
  zmene názvu stanice, antény, azimutu, elevácie, prijímača alebo radaru preto
  nie je potrebné upravovať HTML ani Python kód. Súradnice sa ukladajú v
  konfigurácii; ich zobrazenie v podtitulku možno zapnúť cez
  `dashboard.show_coordinates`.


  Po úprave `station.toml` reštartuj služby `meteor-collector` aj
  `meteor-dashboard`, pretože konfigurácia sa načítava pri štarte procesu. Zmena
  konfigurácie za behu sa do už spustených procesov automaticky nepremietne.


  ### Úloha modulu `station_config.py`


  `station_config.py` je spoločná konfiguračná vrstva; nie je to samostatná
  služba. Funkcia `load_station_config()` načíta TOML cez štandardný modul
  `tomllib`, skontroluje povinné sekcie a polia a vráti konfiguráciu ako
  slovník. Pri chýbajúcom súbore, chybe TOML, chýbajúcej sekcii, nesprávnom type
  alebo niektorých neplatných rozsahoch vyhodí `StationConfigError`. Aplikácie
  tak nespustia meranie ani dashboard s ticho dosadenými náhradnými hodnotami.


  Validácia okrem iného kontroluje rozsahy zemepisnej šírky a dĺžky, azimut a
  eleváciu antény, kladné frekvencie a šírky pásiem, kladnú a párnu veľkosť I/Q
  bloku, kompatibilitu veľkosti FFT s počtom komplexných vzoriek v bloku,
  kapacitu frontu, minimálne a maximálne trvanie, hodnoty SNR hysterézie,
  rozmery spektrogramu, retry parametre, zoznam minút aktualizácie v rozsahu
  0–59 a položky meteorických rojov (jedinečný kód, názov a slnečnú dĺžku v
  rozsahu 0–360°). Overuje tiež, či cieľové a šumové pásmo ležia v rámci
  vzorkovaného Nyquistovho intervalu a či stredová DC frekvencia neleží v pásme
  referenčného šumu. Vyžaduje `time.reference = "UTC"` a `fft_hop_samples =
  fft_size`, pretože collector používa neprekrývajúce sa FFT okná.


  Funkcia `build_dashboard_identity()` skladá titulok a podtitulok z názvu
  stanice, antény, smerovania, prijímača a radaru. Jednotlivé skupiny informácií
  možno skryť cez `show_antenna_information`, `show_receiver_information` a
  `show_radar_information`; súradnice sa pridajú iba pri `show_coordinates =
  true`.


  ### Význam parametrov a hranice ich použitia


  | Nastavenie | Čo ovplyvňuje |

  | --------------- |
  -----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
  |

  | `[station]` | Identifikáciu stanice a jej súradnice; súradnice sa môžu
  zobraziť v podtitulku, ale nepoužívajú sa na výpočet slnečnej dĺžky. |

  | `[antenna]` | Textové údaje o anténe a jej nasmerovaní v podtitulku;
  aplikácia anténu elektronicky neriadi. |

  | `[receiver]` | Zisk tunera a PPM korekciu odovzdanú príkazu `rtl_sdr`;
  výrobca/model slúžia aj na zobrazenie informácií. |

  | `[radar]` | Referenčnú frekvenciu GRAVES, voči ktorej sa počíta Dopplerov
  posun, a text v podtitulku. |

  | `[acquisition]` | Ladenie prijímača, vzorkovaciu frekvenciu, veľkosť
  synchronného I/Q bloku, kapacitu frontu a parametre FFT. |

  | `[detector]` | Prah SNR na začatie a pokračovanie udalosti, tolerovaný počet
  slabých skenov, cieľové/šumové pásma a minimálne/maximálne trvanie segmentu
  udalosti. |

  | `[time]` | Požadovanú časovú referenciu a interval obnovovania údajov NTP.
  Nastavenie samo nekonfiguruje službu NTP v Linuxe; názov služby sa používa ako
  konfiguračný údaj a metadátum v záznamoch. |

  | `[database]` | Názov SQLite súboru; relatívna cesta sa vyhodnotí vzhľadom na
  koreň projektu. |

  | `[processing]` | Filter dlhých udalostí, počet rokov a binov spektrogramu a
  difúzny koeficient vo fyzikálnom odhade. |

  | `[dashboard]` | Text dashboardu, viditeľnosť stanícových údajov, UTC minúty
  obnovy a počet/interval opakovaných pokusov. |

  | `[showers]` | Zoznam značiek meteorických rojov zobrazovaných v
  spektrograme. `enabled = false` skryje všetky značky; jednotlivé položky
  obsahujú `code`, `name` a `solar_longitude`. |


  Nie všetky polia v TOML sú príkazmi pre hardvér. Napríklad
  `receiver.serial_number` je v aktuálnom súbore prázdne a collector ho
  nepoužíva na výber konkrétneho USB prijímača. `station.latitude_deg`,
  `station.longitude_deg` a `coordinate_reference` sú uložené metadáta stanice;
  výpočet slnečnej dĺžky v dashboarde je geocentrický a vychádza z UTC času
  udalosti.


  ### Meteorické roje v spektrograme


  Značky meteorických rojov sa definujú v sekcii `[showers]` súboru
  `station.toml`. Dashboard ich načíta pri štarte cez `station_config.py`;
  zoznam už nie je natvrdo zapísaný v `dashboard.py`. Každá položka obsahuje IAU
  kód, zobrazovaný názov a slnečnú dĺžku maxima v stupňoch. Nastavenie `enabled
  = false` vypne všetky značky bez odstránenia ich definícií.


  Aktuálny zoznam obsahuje 16 referenčných značiek: LYR, ETA, ARI, ZPE, BTA,
  SDA, CAP, PER, DRA, ORI, STA, NTA, LEO, GEM, URS a QUA. Slúžia na vizuálne
  porovnanie času výskytu zachytených ech s obdobiami aktivity rojov. **Značka
  maxima neznamená, že konkrétne echo bolo priradené danému roju.** Dashboard v
  tejto časti nevypočítava bistatickú detegovateľnosť rojov ani neurčuje pôvod
  jednotlivých meteorov.


  Príklad jednej položky:


  ```toml

  [showers]

  enabled = true

  items = [
      { code = "PER", name = "Perseids", solar_longitude = 139.7 },
  ]

  ```


  Po zmene zoznamu reštartuj službu `meteor-dashboard`, pretože konfigurácia sa
  načítava pri štarte procesu.


  ### Aktuálne nastavenie Hlohovca


  | Parameter | Aktuálna hodnota |

  | -------------------------------------- |
  --------------------------------------------------------------------------: |

  | Zisk tunera | `40.2 dB` |

  | Frekvenčná korekcia | `0.0 ppm` (príkaz `rtl_sdr` dostáva zaokrúhlenú
  celočíselnú hodnotu) |

  | Stredná frekvencia prijímača | `143.040 MHz` |

  | Odstup GRAVES od stredu prijímača | `+10 kHz` (nad stredom FFT/DC) |

  | Vzorkovacia frekvencia | `1.0 MS/s` |

  | Synchronný I/Q blok | `102400 bajtov` (`51200` komplexných vzoriek; `51.2
  ms`) |

  | Front zachytávania | `32` blokov (približne `1638.4 ms` I/Q dát) |

  | FFT okno / hop | `51200` komplexných vzoriek / `51200` vzoriek |

  | Dĺžka FFT okna | `51.2 ms` |

  | Frekvenčný krok FFT | `19.53125 Hz` |

  | Prah začatia udalosti | `14.0 dB SNR` |

  | Prah pokračovania udalosti | `11.0 dB SNR` |

  | Tolerované slabé skeny za sebou | `1`; udalosť sa ukončí pri druhom po sebe
  idúcom skene pod `11 dB` |

  | Šírka cieľového pásma | celkovo `5000 Hz` (`±2500 Hz` okolo GRAVES) |

  | Vonkajšia hranica pásma odhadu šumu | `7000 Hz` od frekvencie GRAVES;
  referenčné biny ležia mimo cieľového pásma |

  | Minimálne trvanie uloženého segmentu | `100 ms` |

  | Maximálne trvanie segmentu | `50000 ms`; dlhšiu súvislú udalosť collector
  rozdelí |

  | Časová referencia / synchronizácia | `UTC` / `systemd-timesyncd` |

  | NTP monitor | každých `30 s` |

  | Databáza | `hlohovec.sqlite3` (relatívne ku koreňu projektu) |

  | Filter dlhých udalostí | pomer peakov/skanov najmenej `0.20` pri udalostiach
  od `10 s` |

  | Spektrogram | `5` solárnych rokov × `360` binov |

  | Difúzny koeficient modelu | `2.0 m²/s` |

  | Titulok dashboardu | `Meteor Radar Hlohovec` |

  | Zobrazenie antény / prijímača / radaru | zapnuté / zapnuté / zapnuté |

  | Zobrazenie súradníc | vypnuté |

  | Obnova dashboardu | UTC minúty `1, 16, 31, 46`; `3` pokusy, odstup `10 s` |


  Collector používa `rtl_sdr` na kontinuálny tok surových prekladaných
  8-bitových I/Q vzoriek v synchronnom režime (`-S`) a číta ho cez štandardný
  výstup. Pri vzorkovacej frekvencii 1,0 MS/s obsahuje FFT okno 51 200
  komplexných vzoriek, teda 51,2 ms dát. Každé FFT okno tvorí presne jeden blok
  s veľkosťou 102 400 bajtov (51 200 komplexných vzoriek), takže každý výstupný
  blok `rtl_sdr` sa zarovnáva s jedným FFT oknom. Jeden vstupný blok predstavuje
  51,2 ms signálu. Okná sa neprekrývajú. Samostatné vlákno označuje príchod I/Q
  blokov časom ešte pred DSP spracovaním; front má kapacitu 32 blokov, čo
  zodpovedá približne 1 638,4 ms vstupných dát. Samotný I/Q tok predstavuje
  približne 2 MB/s bez započítania réžie aplikácie. Ak sa front zaplní,
  collector zaznamená chybu pretečenia a zastaví akvizíciu, pretože spracovanie
  nestíha prijímať dáta.


  Pre každé FFT okno sa vytvorí Hannovo okno a vypočíta FFT. Pri vzorkovacej
  frekvencii 1,0 MS/s a 51 200 vzorkách je frekvenčný krok FFT 19,53125 Hz,
  rovnako ako v predchádzajúcej konfigurácii 2,4 MS/s a 122 880 vzoriek.
  Zachovávame teda integračný interval 51,2 ms aj neprekrývajúci sa krok, ale
  spracúvame menej I/Q vzoriek. Cieľové pásmo má celkovú šírku 5 000 Hz (±2 500
  Hz okolo 143,050 MHz). Šumová úroveň je medián výkonu v referenčných binoch
  mimo cieľového pásma a najviac 7 000 Hz od frekvencie GRAVES. Pri stredovej
  frekvencii prijímača 143,040 MHz leží GRAVES 10 kHz nad stredom FFT (DC);
  najbližší okraj referenčného šumového pásma je 3 kHz nad DC. SNR je rozdiel
  medzi najsilnejším binom v cieľovom pásme a odhadnutou úrovňou šumu. Dopplerov
  posun dominantného maxima sa spresňuje parabolickou interpoláciou medzi
  susednými FFT binmi; interpolácia nemení základný krok FFT binov. Počet peakov
  je počet lokálnych maxím v cieľovom pásme, ktoré prekročia konfigurovaný prah
  SNR voči odhadnutému šumu.


  ### Časové značky a UTC


  RTL-SDR neposkytuje časové značky UTC priamo pri vzorkách. Collector prijíma
  surový I/Q tok v synchronných blokoch, každému bloku zaznamená monotónny čas
  príchodu a tento čas mapuje na systémové UTC hodiny Raspberry Pi. Samostatne
  uchováva aj počítadlo vzoriek, aby bolo možné rekonštruovať poradie a rozsah
  dát. Všetky uložené časy sú UTC bez ohľadu na lokálne časové pásmo Linuxu.


  `fft_window_ms` zaznamenáva dĺžku FFT okna (51,2 ms). Časová značka každého
  okna sa odhaduje z času príchodu posledného synchronného I/Q bloku, od ktorého
  sa odpočíta polovica FFT intervalu. Čas príchodu zaznamenáva samostatné vlákno
  ešte pred výpočtom FFT, aby čas DSP spracovania neposúval časovú značku.
  Počítadlo vzoriek sa uchováva oddelene na rekonštrukciu rozsahu dát. **51,2 ms
  je dĺžka integračného okna aj trvanie jedného vstupného bloku. Ani jedna z
  týchto hodnôt nie je zárukou absolútnej UTC presnosti.** RTL-SDR Blog V4
  neposkytuje hardvérové UTC časové značky I/Q vzoriek. NTP synchronizuje
  systémové hodiny Raspberry Pi, ale neodstráni premenlivé oneskorenie USB ani
  neoznačí jednotlivé vzorky časom priamo v prijímači.


  #### Existujúca synchronizácia NTP na Raspberry Pi 5


  Stanica používa systémovú synchronizáciu času cez `systemd-timesyncd` a NTP.
  GNSS modul ani fyzický PPS vstup nie sú potrebné na bežnú prevádzku
  collectora. Všetky časové značky sa ukladajú v UTC; lokálne časové pásmo
  nastavené v Linuxe sa pri ukladaní nepoužíva.


  Stav synchronizácie overíš príkazmi:


  ```bash

  timedatectl status

  timedatectl timesync-status

  ```


  V prvom výstupe očakávaj `System clock synchronized: yes` a `NTP service:
  active`. Druhý príkaz zobrazuje použitý NTP server, offset, root distance,
  delay a jitter. Collector tieto údaje načítava mimo DSP vlákna každých 30
  sekúnd a pri začiatku meteorickej udalosti uloží posledný dostupný stav do
  `automatic_data`:


  - `time_sync_status` – `NTP_SYNCED`, `UNSYNCED` alebo `UNKNOWN`,

  - `time_sync_reference` a `ntp_server` – časová referencia a server oznámený
  systémom,

  - `ntp_offset_ns` – hlásený offset systémových hodín v nanosekundách,

  - `ntp_root_distance_ns`, `ntp_delay_ns`, `ntp_jitter_ns` – ďalšie metriky
  synchronizácie,

  - `time_sync_service` – použitá systémová služba (`systemd-timesyncd`).


  Ide o stav NTP v čase začiatku udalosti, nie o meranie oneskorenia USB
  prijímacej cesty. Hodnoty `Offset`, `Root distance` a `Jitter` sú priebežné
  odhady NTP, nie záruka absolútnej presnosti časovej značky. Napríklad offset
  pod 1 ms sám osebe neznamená, že každá zachytená vzorka má UTC chybu pod 1 ms.


  Na rýchlu kontrolu stanice možno použiť aj pomocný skript `check_ntp_sync.sh`:


  ```bash

  chmod +x check_ntp_sync.sh

  ./check_ntp_sync.sh

  ```


  Skript iba číta stav systému; nemení konfiguráciu NTP ani neinštaluje ďalšie
  služby.


  **Dôležité obmedzenie merania:** RTL-SDR Blog V4 neposkytuje hardvérový časový
  štítok priradený ku konkrétnej I/Q vzorke. Collector preto odhaduje čas FFT
  okna z príchodu I/Q bloku do hostiteľa a z UTC hodín Raspberry Pi. USB a
  softvérové oneskorenie treba samostatne zmerať a kalibrovať pred tvrdením, že
  dve stanice majú presne zosúladené časy zachytenia signálu. 1 ppm TCXO v
  RTL-SDR Blog V4 stabilizuje frekvenciu, nie UTC čas.


  Po skončení udalosti sa uloží záznam do `automatic_data`; jednotlivé FFT skeny
  udalosti sa ukladajú samostatne do `event_scans`. Táto tabuľka uchováva čas
  skenu v UTC, počítadlo vzoriek, Dopplerov posun v Hz, SNR, úroveň šumu a počet
  spektrálnych peakov. `peaks_count` v `automatic_data` je súčet lokálnych
  spektrálnych vrcholov naprieč skenmi udalosti; neznamená počet meteorov ani
  fragmentov.


  #### Životný cyklus detegovanej udalosti


  Collector vytvorí novú udalosť, keď FFT sken dosiahne alebo prekročí
  `detector.threshold_db` (aktuálne 14 dB SNR). Počas aktívnej udalosti sa do
  nej pridávajú aj skeny s hodnotou aspoň `detector.continue_threshold_db`
  (aktuálne 11 dB), hoci nedosahujú počiatočný prah 14 dB. Sken pod prahom
  pokračovania sa do `event_scans` nepridá; prvý po sebe idúci slabý sken sa
  toleruje, ale po dosiahnutí nakonfigurovaného počtu po sebe idúcich slabých
  skenov (aktuálne dva) sa udalosť ukončí a uloží. Ak sa signál pred dosiahnutím
  tohto limitu vráti aspoň na 11 dB, počítadlo slabých skenov sa vynuluje a
  udalosť pokračuje. Signál v rozsahu 11–14 dB teda môže pokračovať v už
  aktívnej udalosti, ale nemôže založiť novú. Súhrn udalosti a zachované riadky
  skenov sa zapíšu do SQLite v jednej transakcii. Segment kratší než
  `minimum_duration_ms` sa neuloží. Pri korektnom vypnutí sa uloží aj práve
  rozpracovaný segment.


  `maximum_duration_ms` collector vynucuje ako maximálne trvanie jedného
  uloženého segmentu udalosti. Ak súvislé echo pokračuje dlhšie než
  nakonfigurovaný limit (aktuálne 50 000 ms), collector uloží dovtedajší segment
  a aktuálny vyhovujúci sken použije ako začiatok ďalšieho segmentu. Samotná
  akvizícia sa nezastaví a pokračovanie signálu sa pri rozdelení zámerne
  nestráca. Dashboard si zároveň ponecháva hranicu 50 sekúnd ako dodatočný
  ochranný filter záznamov s trvaním rovnakým alebo väčším než táto hodnota.


  Pre udalosti s trvaním aspoň 10 sekúnd sa navyše kontroluje pomer `peaks_count
  / lasting_scans`. Udalosť sa vyradí, ak nemá žiadny peak alebo ak je tento
  pomer menší než `processing.non_meteor_low_peak_ratio`. Kratšie udalosti týmto
  dodatočným pomerovým filtrom neprechádzajú. Dashboard spracúva len záznamy so
  stavom `Fall`. V tabuľke `blocked_events` je okrem toho evidované explicitné
  vylúčenie známeho historického záznamu ID `534`.


  Nové udalosti už nevypočítavajú `LOS_speed` ani `radial_wind_ms`. Rovnomenné
  stĺpce zostávajú v databáze iba na zachovanie historických hodnôt. Pri nových
  udalostiach sú prázdne.


  ## Manuálne spustenie


  Na prvé overenie odporúčam spustiť aplikácie v dvoch samostatných termináloch.
  Najskôr spusti collector:


  ```bash

  cd ~/meteor-collector

  .venv/bin/python collector.py

  ```


  V druhom termináli spusti dashboard:


  ```bash

  cd ~/meteor-collector

  .venv/bin/python dashboard.py

  ```


  Dashboard počúva na `0.0.0.0:5000`, takže je dostupný lokálne aj z iných
  zariadení v rovnakej sieti:


  ```text

  http://localhost:5000

  http://IP_ADRESA_RASPBERRY_PI:5000

  ```


  IP adresu Raspberry Pi zistíš napríklad príkazom:


  ```bash

  hostname -I

  ```


  Backend vykoná prvé načítanie pri štarte dashboardu a potom aktualizuje stav
  každých 15 minút v UTC, vždy jednu minútu po hranici štvrťhodiny (`00:01`,
  `00:16`, `00:31`, `00:46`). Ide o minúty UTC; miestny čas na Slovensku má
  podľa zimného/letného času posun celej hodiny, nie zmenu minút. Jednominútová
  rezerva umožní collectoru dokončiť a uložiť aj echo, ktoré sa začalo tesne
  pred hranicou štvrťhodiny. Po úspešnom dokončení backend odošle notifikáciu
  cez Server-Sent Events (`/api/updates`). Prehliadač následne jedným volaním
  `/api/data` obnoví štatistiky, grafy, rekordy aj spektrogram. Nevykonáva
  periodické 60-sekundové načítavanie dát. SSE keep-alive komentár sa posiela po
  20 sekundách nečinnosti; nejde o obnovu dát. Pri chybe backend vykoná ďalšie
  pokusy podľa `refresh_retry_count` a `refresh_retry_delay_seconds` (aktuálne
  spolu tri pokusy s odstupom 10 sekúnd). Ak všetky zlyhajú, nová revízia sa
  nepublikuje a klienti ponechajú posledný platný snapshot. Pri otvorení stránky
  sa dáta načítajú okamžite a po návrate na viditeľnú kartu sa načítanie
  zopakuje. Backend prepočíta spektrogram pri nových platných udalostiach, zmene
  retenčného rozsahu alebo pri prvotnej inicializácii.


  ## Spustenie ako systemd služby


  Na trvalú prevádzku Raspberry Pi je vhodné spúšťať collector a dashboard ako
  samostatné systemd služby. Nasledujúce jednotky predpokladajú, že projekt je v
  `~/meteor-collector` a služba beží pod bežným používateľským účtom.


  V ukážkach nahraď `pi` skutočným používateľským menom Raspberry Pi. Systémový
  špecifikátor `%h` v systemd predstavuje domovský adresár používateľa uvedeného
  v položke `User=`.


  ### 1. Služba collectora


  Vytvor súbor:


  ```bash

  sudo nano /etc/systemd/system/meteor-collector.service

  ```


  Vlož:


  ```ini

  [Unit]

  Description=GRAVES Meteor Echo Collector

  After=network.target


  [Service]

  Type=simple

  User=pi

  WorkingDirectory=%h/meteor-collector

  Environment=PYTHONUNBUFFERED=1

  ExecStart=%h/meteor-collector/.venv/bin/python
  %h/meteor-collector/collector.py

  Restart=always

  RestartSec=5

  KillSignal=SIGINT

  TimeoutStopSec=15


  [Install]

  WantedBy=multi-user.target

  ```


  Collector pri ukončení zachytáva prerušenie a ukončuje aj podproces `rtl_sdr`;
  preto má jednotka nastavený signál `SIGINT`.


  ### 2. Služba dashboardu


  Vytvor druhý súbor:


  ```bash

  sudo nano /etc/systemd/system/meteor-dashboard.service

  ```


  Vlož:


  ```ini

  [Unit]

  Description=GRAVES Meteor Radar Dashboard

  After=network.target meteor-collector.service


  [Service]

  Type=simple

  User=pi

  WorkingDirectory=%h/meteor-collector

  Environment=PYTHONUNBUFFERED=1

  ExecStart=%h/meteor-collector/.venv/bin/python
  %h/meteor-collector/dashboard.py

  Restart=always

  RestartSec=5


  [Install]

  WantedBy=multi-user.target

  ```


  Aj v tomto súbore nahraď `pi` používateľským menom, pod ktorým je projekt
  nainštalovaný. Tento účet musí mať právo čítať a zapisovať do adresára
  projektu, pretože oba skripty používajú spoločnú SQLite databázu.


  ### 3. Aktivácia služieb


  ```bash

  sudo systemctl daemon-reload

  sudo systemctl enable --now meteor-collector.service

  sudo systemctl enable --now meteor-dashboard.service

  ```


  Kontrola stavu:


  ```bash

  sudo systemctl status meteor-collector

  sudo systemctl status meteor-dashboard

  ```


  Sledovanie logov:


  ```bash

  journalctl -u meteor-collector -f

  journalctl -u meteor-dashboard -f

  ```


  Reštart alebo zastavenie:


  ```bash

  sudo systemctl restart meteor-collector

  sudo systemctl restart meteor-dashboard

  sudo systemctl stop meteor-collector

  sudo systemctl stop meteor-dashboard

  ```


  Logy sa zapisujú do systemd journalu. Projekt nevytvára samostatné aplikačné
  log súbory v adresári `logs/`.


  ## Dashboard a API


  Dashboard je implementovaný pomocou Flask. Dostupné HTTP endpointy:


  ```text

  GET /

  GET /api/data

  GET /api/updates

  GET /api/bin?r=<riadok>&c=<bin>

  ```


  - `/` – webové rozhranie dashboardu.

  - `/api/data` – štatistiky, rekordy, údaje grafov, spektrogram a číslo verzie
  aktualizácie.

  - `/api/updates` – Server-Sent Events notifikácia odoslaná po úspešnom
  dokončení backendovej aktualizácie.

  - `/api/bin` – podrobnosti udalostí patriacich do vybraného binu spektrogramu.
  Parametre `r` a `c` označujú index riadka a binu; neplatné hodnoty vracajú
  HTTP `400`. Odpoveď obsahuje Dopplerov posun, SNR a počet peakov.


  Dashboard obsahuje štyri súhrnné karty: počet udalostí v aktuálnej UTC hodine,
  dnes, v aktuálnom UTC mesiaci a posledné echo. Ďalej zobrazuje rekordné karty
  **Longest Echo** a **Strongest Echo**, hodinový graf za aktuálny UTC deň a
  denný graf za aktuálny UTC mesiac. Rozloženie je responzívne a rozhranie
  obsahuje ovládanie celej obrazovky; pri vložení do iframe musí nadradená
  stránka povoliť fullscreen, inak sa použije rozšírené zobrazenie v rámci
  stránky.


  Spektrogram zobrazuje päť najnovších solárnych rokov a 360 binov slnečnej
  dĺžky. Intenzita je normalizovaná odmocninou počtu udalostí na rozsah 0–100;
  samostatná matica zachováva skutočné počty. Zvislé značky a legenda označujú
  polohy vybraných severných meteorických rojov. Tooltip zobrazuje intenzitu aj
  skutočný počet udalostí v bunke. Používa okamžitú aktualizáciu bez animácie,
  aby pri pohybe myši nezobrazoval predchádzajúcu bunku. Kliknutie na ľubovoľný
  bin vrátane prázdneho otvorí detail vybraného solárneho roka a slnečnej dĺžky;
  pri prázdnom bine sa zobrazí nulový počet záznamov. Výpočet slnečnej dĺžky
  používa Astropy a geocentrickú pravú ekliptikálnu sústavu; pri chybe Astropy
  sa použije približná záložná metóda a zapíše sa upozornenie do logu.


  Dashboard používa Flask vstavaný webový server (`app.run`) na porte `5000`.
  Nemá vlastnú autentifikáciu. Je určený na použitie v dôveryhodnej lokálnej
  sieti; **nevystavuj port 5000 priamo do verejného internetu**. Na verejné
  sprístupnenie je potrebné samostatne nakonfigurovať vhodný produkčný WSGI
  server, HTTPS, reverznú proxy a prístupové pravidlá. Tieto prvky nie sú
  súčasťou aktuálneho projektu.


  Grafy v prehliadači využívajú JavaScript knižnice načítavané z CDN jsDelivr,
  preto musí mať klientsky prehliadač pri načítaní dashboardu prístup k týmto
  zdrojom.


  ## Databáza a spracovanie udalostí


  SQLite databáza určená v položke `[database].filename` v súbore `station.toml`
  sa nachádza vzhľadom na koreňový adresár projektu. Predvolený názov je
  `hlohovec.sqlite3`. Collector vytvára a zapisuje tabuľku `automatic_data`;
  dashboard v nej číta namerané udalosti a spravuje odvodené tabuľky rekordov a
  metadát.


  Medzi hlavné tabuľky patria:


  - `automatic_data` – namerané udalosti vrátane UTC dátumu a času, trvania,
  počtu peakov a skenov, Dopplerovho posunu, maximálneho SNR a metadát
  synchronizácie NTP; historické stĺpce `radial_wind_ms` a `LOS_speed` zostávajú
  zachované, ale nové hodnoty sa do nich nevypočítavajú,

  - `event_scans` – jednotlivé 51,2 ms FFT skeny udalosti s počítadlom vzoriek,
  UTC časovou značkou, Dopplerovým posunom, SNR a počtom peakov,

  - `top_meteor_records` – postupnosť rekordov **Longest Echo**,

  - `strongest_echo_records` – postupnosť rekordov **Strongest Echo**,

  - `blocked_events` – udalosti vylúčené z vyhodnocovania spolu s dôvodom,

  - `dashboard_metadata` – metadáta, okrem iného verzia modelu rekordov.


  Collector používa SQLite režim WAL, aby dashboard mohol databázu čítať aj
  počas zápisu nových udalostí. Pri štarte dashboard kontroluje schému a podľa
  potreby doplní chýbajúce stĺpce a odvodené tabuľky; surové udalosti nemaže.
  Histórie rekordov sú odvodené tabuľky: uchovávajú postupné prekonania
  doterajšieho rekordu, nie každý meteor. Pri zmene verzie výpočtového modelu
  (aktuálne `7`) dashboard histórie rekordov automaticky prebuduje z dostupných
  udalostí. Rekordy sa vyhodnocujú naprieč databázou; časovo obmedzená pamäťová
  cache pre štatistiky a spektrogram je samostatná a databázu nemaže.


  ### Filtrovanie udalostí


  Dashboard vyhodnocuje udalosti so stavom `Fall`. Vylučuje neplatné alebo
  podozrivé záznamy vrátane udalostí s nulovým alebo záporným trvaním, udalostí
  s trvaním **50 sekúnd a viac** a niektorých dlhých udalostí s nedostatočným
  počtom spektrálnych peakov vzhľadom na počet skenov. Historické stĺpce
  `LOS_speed` a `radial_wind_ms` sa nepoužívajú na filtrovanie ani na nové
  fyzikálne výpočty.


  ### Význam meraných a odvodených hodnôt


  - **Duration** – trvanie detegovaného echa.

  - **SNR** – maximálny pomer signálu k odhadovanej úrovni šumu počas udalosti.

  - **Doppler** – frekvenčný posun dominantného spektrálneho peaku voči 143,050
  MHz.

  - **`freq_shift_hz`** – odhad Dopplerovho posunu dominantného spektrálneho
  vrcholu v Hz; pre každé FFT okno sa uchováva aj samostatný záznam v
  `event_scans`.

  - **`peaks_count`** – súčet lokálnych spektrálnych vrcholov nad detekčným
  prahom naprieč všetkými skenmi jednej udalosti. Nie je to počet meteorov,
  fragmentov ani meteorických stôp.

  - **Metadáta NTP** – stav synchronizácie, server a odhady offsetu, root
  distance, delay a jitter zachytené pri začiatku udalosti. Nevyjadrujú
  oneskorenie I/Q toku cez USB.

  - **Historické `radial_wind_ms` a `LOS_speed`** – staré odvodené hodnoty
  založené na monostatickom priblížení. Nie sú nezávislým meraním atmosférického
  vetra ani celkovej rýchlosti meteoroidu. Existujúce hodnoty zostávajú
  zachované, ale nové udalosti tieto stĺpce nevyplňujú a dashboard ich
  nezobrazuje.

  - Hodnoty veľkosti, hmotnosti a elektrónovej čiarovej hustoty označené `~` sú
  modelové odhady, nie priame merania meteoroidu.

  - `receiver.frequency_correction_ppm` je konfigurovateľná korekcia. Collector
  ju pri zostavení príkazu `rtl_sdr -p` zaokrúhli na celé ppm; desatinná časť sa
  preto do príkazu neprenesie. Hodnota `0` neznamená, že je konkrétny prijímač
  dokonale naladený. Chyba 1 ppm pri 143,05 MHz zodpovedá približne 143 Hz; pred
  porovnávaním Dopplerových meraní medzi stanicami treba frekvenčnú chybu každej
  stanice samostatne kalibrovať.


  Skóre pre rekord **Strongest Echo** je:


  \[

  S_{event} = T \times 10^{SNR/10}

  \]


  kde `T` je trvanie udalosti v sekundách. Odhad elektrónovej čiarovej hustoty
  používa vzťah:


  \[

  q = \frac{4\pi^2DT}{\lambda^2r_e}

  \]


  V implementácii sa používa difúzny koeficient `D = 2.0 m²/s` a vlnová dĺžka
  odvodená od frekvencie GRAVES. Odhady hmotnosti a priemeru používajú empirické
  vzťahy `15 mg/s` a `2.5 × T^(1/3) mm`. Tieto veličiny treba interpretovať ako
  orientačné modelové odhady.


  ## Údržba


  ### Prebudovanie histórie rekordov


  Ak sa zmenia vzorce alebo pravidlá hodnotenia, môžeš znovu vytvoriť odvodené
  histórie rekordov. Najskôr zastav dashboard, aby počas operácie nečítal
  databázu:


  ```bash

  sudo systemctl stop meteor-dashboard

  cd ~/meteor-collector

  .venv/bin/python dashboard.py --rebuild-top-records

  sudo systemctl start meteor-dashboard

  ```


  Operácia obnoví tabuľky rekordov. Nemaže surové udalosti v `automatic_data`.


  ### Testy


  Ak je v pracovnej kópii repozitára prítomný modul `test_dashboard.py`,
  jednotkové testy dashboardu spustíš príkazom:


  ```bash

  cd ~/meteor-collector

  .venv/bin/python -m unittest -v test_dashboard

  ```


  Testy overujú výpočet vybraných odvodených hodnôt, filtrovanie podozrivých
  udalostí, aproximáciu slnečnej dĺžky a nezávislé radenie dvoch kategórií
  rekordov.


  ## Poznámky a obmedzenia


  - Spektrogram zobrazuje päť najnovších solárnych rokov; aktuálny solárny rok
  sa zobrazuje aj vtedy, keď zatiaľ neobsahuje žiadne udalosti. Dashboard si na
  jeho výpočet drží v pamäti približne šesť rokov udalostí. Cache sa pri
  pravidelných aktualizáciách orezáva podľa `MEMORY_RETENTION_DAYS`. Databáza sa
  týmto limitom nemaže ani neskracuje.

  - Slnečná dĺžka sa počíta pomocou Astropy. Výsledok sa v rámci procesu cachuje
  podľa unikátneho UTC dátumu, preto sa pre viac udalostí z rovnakého dňa
  nevykonáva rovnaká transformácia opakovane. Pri chybe výpočtu sa použije
  záložná aproximácia a do logu sa zapíše upozornenie.

  - Historické hodnoty `LOS_speed` a `radial_wind_ms` zostávajú v databáze
  nezmenené. Dashboard ich už neprepočítava ani spätne nedopĺňa; surové udalosti
  sa nemažú.

  - Collector používa jedno dlhodobo otvorené SQLite spojenie na zápis udalostí
  a potvrdzuje každú dokončenú udalosť samostatným commitom. WAL umožňuje
  súbežné čítanie dashboardom.

  - Dashboard nemá autentifikáciu a používa vstavaný Flask server. Bez ďalšej
  konfigurácie ho nevystavuj priamo na internet.

  - SQLite databáza, virtuálne prostredie a logy sú v `.gitignore`; pri
  zálohovaní alebo prenose databázy s tým počítaj.


  ## Licencia


  Projekt je licencovaný pod **GNU Affero General Public License v3.0 alebo
  novšou** (`AGPL-3.0-or-later`). Úplné znenie licencie je v súbore `LICENSE` v
  zdrojovom repozitári.


  Kód môžeš používať, upravovať a šíriť v súlade s podmienkami AGPL. Ak upravenú
  verziu dashboardu sprístupníš používateľom cez sieť, licencia vyžaduje
  sprístupniť im aj zodpovedajúci zdrojový kód tejto verzie.


  ## Zdrojový kód


  [GitHub –
  rajkane/meteor-collector](https://github.com/rajkane/meteor-collector)
body_en: >-
  # GRAVES – Meteor Echo Detector


  ![Meteor radar web dashboard](/images/meteor_radar_dashboard.png)


  This project is a passive receiving system for detecting meteor echoes from
  the GRAVES radar signal at **143.050 MHz**. The receiver monitors the spectrum
  around the signal, looks for short-term increases in signal power, and stores
  the measured parameters in an SQLite database when an echo ends. The web
  dashboard then displays statistics, time-series charts, a solar-longitude
  spectrogram, and event records.


  The system is receive-only – **it does not transmit**. It is designed to run
  on a Raspberry Pi or another Linux computer with a compatible RTL-SDR
  receiver.


  Experimental operation


  Meteor Radar Hlohovec is currently in the testing and development phase. The
  system is continuously being refined, and its detection parameters have
  changed during testing. The database contains historical records collected
  under different receiver and detection algorithm configurations. The displayed
  statistics and detections are therefore preliminary and should not yet be
  considered validated scientific measurements of meteor activity.


  ## System overview


  The project consists of two main applications:


  - **`collector.py`** – runs `rtl_sdr` for continuous raw I/Q acquisition and
  computes spectrum scans in Python, estimates the noise level, monitors the
  signal around 143.050 MHz, and detects meteor echoes. When an event ends, it
  stores its parameters in SQLite.

  - `dashboard.py` – provides the web interface through Flask. It incrementally
  loads new database records, maintains a time-limited in-memory cache, updates
  statistics and records, and builds the spectrogram.


  Both scripts load the shared **`station.toml`** configuration file from the
  project root. Loading and validation are handled by `station_config.py`. The
  SQLite database filename is also configured there; the default is
  `hlohovec.sqlite3`. Its path is resolved relative to the project directory, so
  it does not depend on the current working directory or on the directory from
  which a systemd service is launched.


  The dashboard displays, among other things:


  - event counts for the current UTC hour, the current UTC day, and the current
  UTC month,

  - the time and duration of the latest recorded echo,

  - hourly and daily event charts,

  - a five-year solar-longitude spectrogram,

  - the **Longest Echo** record – the longest event that passed the filter,

  - the **Strongest Echo** record – the event with the highest score calculated
  from duration and SNR.


  The spectrogram has 360 solar-longitude bins covering 0–359°. The 360° value
  is only the right-hand edge of the axis. As the pointer moves, the tooltip
  displays the intensity and event count for the cell directly under the
  pointer. Hover and click use the same pointer-to-row/bin coordinate mapping,
  so selection does not depend on which neighbouring cells contain data.
  Clicking any bin, including an empty one, opens the event table for that solar
  year and solar longitude; an empty bin displays zero records.


  The vertical axis uses **solar years**, not calendar years. A solar year runs
  from one March vernal equinox to the next. A row labelled, for example,
  `2026/27`, therefore covers events from the vernal equinox in 2026 up to the
  following vernal equinox in 2027. Solar longitude progresses from 0° to 360°
  during this period; crossing 360° begins a new solar year. The most recent
  solar year is shown at the top.


  ## Hardware


  The basic setup consists of a Raspberry Pi or another computer, an RTL-SDR
  receiver, and an antenna suitable for receiving the GRAVES signal in the 143
  MHz band.


  ![Raspberry Pi 5 and SDR receiver](/images/rpi5_sdr_meteor_radar.jpeg)


  ![Three-element Yagi antenna for meteor echo
  reception](/images/yagi_meteor_radar.jpeg)


  The specific receiver model, antenna, polarization, and pointing direction
  depend on the receiving station. The important requirement is that the
  receiver and antenna system reliably cover **143.050 MHz**.


  ## Requirements


  - Raspberry Pi 5 or another Linux computer,

  - Raspberry Pi OS or a compatible Debian/Ubuntu distribution,

  - Python **3.11 or newer** (recommended; consistent with the library versions
  listed in `requirements.txt`),

  - a USB RTL-SDR-compatible receiver,

  - the `rtl_sdr` utility from the `rtl-sdr` package,

  - an antenna and coaxial feed suitable for the received band,

  - network connectivity for remote dashboard access; the browser also needs
  access to the Chart.js libraries loaded from the jsDelivr CDN to render the
  charts.


  ## Installation on Raspberry Pi 5


  The following instructions assume a Debian-based Raspberry Pi OS installation
  and a regular user account. The example places the project in
  `~/meteor-collector`.


  ### 1. Update the system and install system packages


  ```bash

  sudo apt update

  sudo apt upgrade -y

  sudo apt install -y git python3 python3-venv python3-pip rtl-sdr

  ```


  ### 2. Clone the project


  ```bash

  git clone https://github.com/rajkane/meteor-collector.git

  cd meteor-collector

  ```


  ### 3. Create a virtual environment and install Python packages


  ```bash

  python3 --version

  python3 -m venv .venv

  .venv/bin/python -m pip install --upgrade pip

  .venv/bin/python -m pip install -r requirements.txt

  ```


  The virtual environment keeps the project's libraries separate from the system
  Python installation. Dependencies are listed in `requirements.txt` and include
  Flask, APScheduler, NumPy, and Astropy.


  ### 4. Check the RTL-SDR receiver


  Connect the receiver to a USB port and check whether the system detects it:


  ```bash

  rtl_test -t

  ```


  Stop the test with `Ctrl+C`. If an access error occurs, check the udev rules
  and RTL-SDR permissions/groups for your distribution. If the system utility
  reports that another driver or process is using the device, resolve that
  conflict before starting the collector.


  ## Station and collector configuration


  All parameters specific to this station are stored in **`station.toml` in the
  project root**. Both `collector.py` and `dashboard.py` load it through the
  shared `station_config.py` module. If the file is missing or invalid, the
  application stops with an explanatory error instead of silently using
  different values.


  The TOML file contains these sections:


  | TOML section | Contents |

  | --------------- |
  --------------------------------------------------------------------------------------------------------
  |

  | `[station]` | station ID, display name, country, WGS84 coordinates |

  | `[antenna]` | antenna type, element count, azimuth, elevation, and
  polarization |

  | `[receiver]` | manufacturer, model, serial number, tuner gain and PPM
  correction |

  | `[radar]` | radar name and frequency in Hz |

  | `[acquisition]` | tuning centre, sample rate, I/Q block size, capture queue
  and FFT parameters |

  | `[detector]` | SNR threshold, monitored/noise bandwidths, minimum and
  maximum event duration |

  | `[time]` | UTC reference, synchronization service and NTP monitoring
  interval |

  | `[database]` | SQLite database filename |

  | `[processing]` | event-filter threshold, spectrogram range and diffusion
  coefficient used by a model estimate |

  | `[dashboard]` | title/subtitle composition, coordinate visibility and
  backend refresh schedule |

  | `[showers]` | enables spectrogram meteor-shower markers and defines their
  names, IAU codes, and solar-longitude maxima |


  The station is currently configured as follows:


  | Parameter | Value |

  | ------------------------- | -----------------------------------: |

  | Station | Hlohovec (`hlohovec-01`) |

  | WGS84 coordinates | `48.429000° N, 17.800000° E` |

  | Antenna | 3-element Yagi |

  | Azimuth / elevation | `260° / 0°` |

  | Antenna polarization | horizontal |

  | Receiver | RTL-SDR Blog V4 |

  | Radar | GRAVES, `143.050 MHz` |

  | Receiver centre frequency | `143.020 MHz` |

  | Sample rate | `1.0 MS/s` |

  | FFT window | `51200` complex samples (`51.2 ms`) |

  | FFT bin spacing | `19.53125 Hz` |

  | I/Q block | `102400` bytes |


  These are the Hlohovec coordinates previously supplied for this station. For
  geolocation calculations, they should later be verified at the antenna's exact
  physical location. The receiving Yagi polarization is confirmed as horizontal.
  Antenna height above ground and its exact gain/pattern are not guessed in the
  configuration.


  The dashboard builds its title and subtitle from the same `station.toml` file.
  Changing the station name, antenna, azimuth, elevation, receiver or radar
  therefore requires no HTML or Python-code edits. Coordinates are stored in the
  configuration; their display in the subtitle can be enabled with
  `dashboard.show_coordinates`.


  After editing `station.toml`, restart both the `meteor-collector` and
  `meteor-dashboard` services because the configuration is loaded at process
  startup. Changes are not applied automatically to already running processes.


  ### Role of `station_config.py`


  `station_config.py` is the shared configuration layer, not a separate service.
  `load_station_config()` reads the TOML file with Python's standard `tomllib`
  module, checks required sections and fields, and returns the configuration as
  a dictionary. It raises `StationConfigError` if the file is missing, TOML
  parsing fails, a required section or field is missing, a value has the wrong
  type, or selected values fall outside supported ranges. The applications
  therefore do not silently substitute unrelated defaults when the station
  configuration is invalid.


  Validation includes, among other checks, latitude/longitude ranges, antenna
  azimuth/elevation, positive frequencies and bandwidths, a positive even I/Q
  block size, FFT compatibility with the number of complex samples in a block,
  queue capacity, minimum/maximum event duration, SNR hysteresis values,
  spectrogram dimensions, retry settings, refresh-minute values from 0 to 59,
  and meteor-shower entries (unique code, name, and solar longitude in the range
  0–360°). It also verifies that the target and noise-reference bands fit inside
  the sampled Nyquist interval, that the DC centre is outside the
  noise-reference band, and that `time.reference = "UTC"` and `fft_hop_samples =
  fft_size` (the collector currently uses non-overlapping FFT windows).


  `build_dashboard_identity()` builds the dashboard title and subtitle from the
  station name, antenna, pointing, receiver, and radar. These groups can be
  hidden with `show_antenna_information`, `show_receiver_information`, and
  `show_radar_information`; coordinates are included only when `show_coordinates
  = true`.


  ### Meaning of settings and limits of their use


  | Setting | What it controls |

  | --------------- |
  -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
  |

  | `[station]` | Station identity and coordinates; coordinates may appear in
  the subtitle but are not used to calculate solar longitude. |

  | `[antenna]` | Antenna description and pointing shown in the subtitle; the
  application does not electronically control the antenna. |

  | `[receiver]` | Tuner gain and PPM correction passed to `rtl_sdr`;
  manufacturer/model are also used for display. |

  | `[radar]` | GRAVES reference frequency used for Doppler calculations and
  displayed in the subtitle. |

  | `[acquisition]` | Receiver tuning, sample rate, synchronous I/Q block size,
  capture queue capacity, and FFT parameters. |

  | `[detector]` | Start and continuation SNR thresholds, consecutive weak-frame
  limit, target/noise bandwidths, and minimum/maximum event-segment duration. |

  | `[time]` | Requested time reference and NTP status polling interval. This
  setting does not configure Linux's NTP service itself; the service name is
  used as configuration metadata and stored with event records. |

  | `[database]` | SQLite filename; relative paths are resolved from the project
  root. |

  | `[processing]` | Long-event filter, spectrogram years/bins, and diffusion
  coefficient used in a physical estimate. |

  | `[dashboard]` | Dashboard text, visibility of station information, UTC
  refresh minutes, and retry count/interval. |

  | `[showers]` | List of meteor-shower markers shown in the spectrogram.
  `enabled = false` hides all markers; each item contains `code`, `name`, and
  `solar_longitude`. |


  Not every TOML field is a hardware command. For example,
  `receiver.serial_number` is empty in the current file and the collector does
  not use it to select a particular USB receiver. `station.latitude_deg`,
  `station.longitude_deg`, and `coordinate_reference` are stored station
  metadata; the dashboard's solar-longitude calculation is geocentric and uses
  the event's UTC time.


  ### Meteor-shower markers in the spectrogram


  Meteor-shower markers are configured in the `[showers]` section of
  `station.toml`. The dashboard loads them at startup through
  `station_config.py`; the list is no longer hard-coded in `dashboard.py`. Each
  item contains an IAU code, display name, and solar longitude of maximum
  activity in degrees. Setting `enabled = false` hides all markers without
  deleting their definitions.


  The current list contains 16 reference markers: LYR, ETA, ARI, ZPE, BTA, SDA,
  CAP, PER, DRA, ORI, STA, NTA, LEO, GEM, URS, and QUA. They provide a visual
  comparison between detected-echo timing and shower activity periods. **A
  maximum marker does not mean that an individual echo has been attributed to
  that shower.** This dashboard feature does not calculate bistatic shower
  detectability or determine the origin of individual meteors.


  Example entry:


  ```toml

  [showers]

  enabled = true

  items = [
      { code = "PER", name = "Perseids", solar_longitude = 139.7 },
  ]

  ```


  After changing the list, restart the `meteor-dashboard` service because
  configuration is loaded when the process starts.


  ### Current Hlohovec settings


  | Parameter | Current value |

  | -------------------------------------- |
  -----------------------------------------------------------------: |

  | Tuner gain | `40.2 dB` |

  | Frequency correction | `0.0 ppm` (`rtl_sdr` receives a rounded integer
  value) |

  | Receiver centre frequency | `143.040 MHz` |

  | GRAVES offset from receiver centre | `+10 kHz` (above the FFT DC centre) |

  | Sample rate | `1.0 MS/s` |

  | Synchronous I/Q block | `102400 bytes` (`51200` complex samples; `51.2 ms`)
  |

  | Capture queue | `32` blocks (about `1638.4 ms` of I/Q data) |

  | FFT window / hop | `51200` complex samples / `51200` samples |

  | FFT window duration | `51.2 ms` |

  | FFT frequency-bin spacing | `19.53125 Hz` |

  | Event start threshold | `14.0 dB SNR` |

  | Event continuation threshold | `11.0 dB SNR` |

  | Consecutive weak frames tolerated | `1`; the event ends on the second
  consecutive frame below `11 dB` |

  | Target-band width | `5000 Hz` total (`±2500 Hz` around GRAVES) |

  | Noise-reference outer limit | `7000 Hz` from GRAVES; reference bins lie
  outside the target band |

  | Minimum stored event-segment duration | `100 ms` |

  | Maximum event-segment duration | `50000 ms`; a longer continuous echo is
  split by the collector |

  | Time reference / synchronisation | `UTC` / `systemd-timesyncd` |

  | NTP monitor | every `30 s` |

  | Database | `hlohovec.sqlite3` (relative to the project root) |

  | Long-event filter | peak/scan ratio at least `0.20` for events of `10 s` or
  longer |

  | Spectrogram | `5` solar years × `360` bins |

  | Model diffusion coefficient | `2.0 m²/s` |

  | Dashboard title | `Meteor Radar Hlohovec` |

  | Antenna / receiver / radar information | enabled / enabled / enabled |

  | Coordinate display | disabled |

  | Dashboard refresh | UTC minutes `1, 16, 31, 46`; `3` attempts, `10 s` apart
  |


  The collector uses `rtl_sdr` for a continuous stream of raw unsigned 8-bit
  interleaved I/Q samples in synchronous mode (`-S`), reading the stream from
  standard output. At 1.0 MS/s, each FFT window contains 51,200 complex samples,
  representing 51.2 ms of data. Each FFT window consists of exactly one
  102,400-byte block (51,200 complex samples), so every `rtl_sdr` output block
  aligns with one FFT window. Each input block represents 51.2 ms of signal.
  Windows do not overlap. A separate reader thread timestamps I/Q block arrivals
  before DSP processing; the queue holds 32 blocks, equivalent to about 1,638.4
  ms of input. The raw I/Q stream is approximately 2 MB/s before application
  overhead. If the queue fills, the collector reports an overflow and stops
  acquisition because processing cannot keep up with incoming data.


  For each FFT window, the collector applies a Hann window and computes an FFT.
  With a 1.0 MS/s sample rate and 51,200 samples, the FFT-bin spacing is
  19.53125 Hz, the same as in the previous 2.4 MS/s / 122,880-sample
  configuration. The 51.2 ms integration interval and the non-overlapping hop
  are therefore retained while fewer I/Q samples are processed per window. The
  configured target band is 5,000 Hz wide in total (±2,500 Hz around 143.050
  MHz). The noise floor is the median power in the reference bins outside that
  target band and no farther than 7,000 Hz from the GRAVES frequency. With the
  receiver centre at 143.040 MHz, GRAVES is 10 kHz above the FFT DC centre; the
  closest edge of the noise-reference band is 3 kHz above DC. SNR is the
  difference between the strongest bin in the target band and the estimated
  noise floor. The dominant Doppler peak is refined using parabolic
  interpolation between adjacent FFT bins; this interpolation does not change
  the underlying FFT-bin spacing. The peak count is the number of local maxima
  in the target band that exceed the configured SNR threshold relative to the
  estimated noise floor.


  ### UTC timestamps and timing accuracy


  The RTL-SDR does not attach UTC timestamps to individual samples. The
  collector receives raw I/Q data in synchronous blocks, records a monotonic
  arrival time for each block, and maps that time to the Raspberry Pi system UTC
  clock. It separately stores the sample counter so the order and extent of the
  data can be reconstructed. All stored timestamps are UTC, regardless of the
  Linux local timezone.


  `fft_window_ms` records the 51.2 ms FFT-window duration. Each scan timestamp
  is estimated from the arrival time of the final synchronous I/Q block in the
  window, minus half the FFT interval. A separate reader thread records
  block-arrival time before FFT processing, so DSP processing time does not
  shift the timestamp. The sample counter is stored separately so the data order
  and range can be reconstructed. **51.2 ms is both the integration-window
  duration and the duration represented by one input block; neither value
  guarantees absolute UTC accuracy.** The RTL-SDR Blog V4 does not provide
  hardware UTC timestamps for I/Q samples. NTP synchronises the Raspberry Pi
  system clock, but it does not remove variable USB latency or timestamp
  individual samples inside the RTL-SDR.


  #### Existing NTP time synchronisation on Raspberry Pi 5


  The station uses the existing `systemd-timesyncd` service and network time
  protocol (NTP). A GNSS receiver or physical PPS input is not required for
  normal collector operation. All stored timestamps use UTC, regardless of the
  Linux local timezone.


  Check synchronisation with:


  ```bash

  timedatectl status

  timedatectl timesync-status

  ```


  The first command should report `System clock synchronized: yes` and `NTP
  service: active`. The second shows the selected NTP server, offset, root
  distance, delay, and jitter. The collector reads this information outside the
  DSP thread every 30 seconds and stores the most recent status in
  `automatic_data` when a meteor event begins:


  - `time_sync_status` – `NTP_SYNCED`, `UNSYNCED`, or `UNKNOWN`,

  - `time_sync_reference` and `ntp_server` – time reference and server reported
  by the system,

  - `ntp_offset_ns` – reported system-clock offset in nanoseconds,

  - `ntp_root_distance_ns`, `ntp_delay_ns`, and `ntp_jitter_ns` – additional NTP
  metrics,

  - `time_sync_service` – system time service (`systemd-timesyncd`).


  These fields describe the NTP state at the beginning of an event; they do not
  measure USB receiver-path latency. `Offset`, `Root distance`, and `Jitter` are
  live NTP estimates, not a guarantee of absolute timestamp accuracy. For
  example, an offset below 1 ms does not by itself prove that every captured
  sample has less than 1 ms UTC error.


  A quick station check is also available through `check_ntp_sync.sh`:


  ```bash

  chmod +x check_ntp_sync.sh

  ./check_ntp_sync.sh

  ```


  The script only reads and reports the system status; it does not change NTP
  configuration or install services.


  **Measurement limitation:** The RTL-SDR Blog V4 does not provide a hardware
  timestamp attached to each I/Q sample. The collector therefore estimates each
  FFT-window time from the arrival of I/Q blocks at the host and the Raspberry
  Pi UTC clock. USB and software latency must be measured and calibrated
  separately before claiming that two stations have precisely aligned
  signal-capture times. The 1 ppm TCXO in the RTL-SDR Blog V4 stabilises
  frequency, not UTC time.


  When an event ends, its summary is stored in `automatic_data`; each FFT scan
  belonging to that event is stored separately in `event_scans`. This table
  retains each scan's UTC timestamp, sample counter, Doppler shift in Hz, SNR,
  noise level, and spectral peak count. `peaks_count` in `automatic_data` is the
  sum of local spectral peaks across the event's scans; it is not the number of
  meteors or fragments.


  #### Lifecycle of a detected event


  The collector starts a new event when an FFT scan reaches
  `detector.threshold_db` or higher (currently 14 dB SNR). Once an event is
  active, scans at or above `detector.continue_threshold_db` (currently 11 dB)
  are added to it, even when they are below the 14 dB start threshold. A scan
  below the continuation threshold is not added to `event_scans`; the first
  consecutive weak scan is tolerated, while the event is ended and persisted
  when the configured number of consecutive weak scans is reached (currently
  two). If the signal recovers to the continuation threshold before that limit,
  the weak-frame counter is reset and the event continues. A signal in the 11–14
  dB range can therefore continue an existing event but cannot start a new one.
  The event summary and its retained scan rows are written to SQLite in one
  transaction. An event segment shorter than `minimum_duration_ms` is not
  stored. On a normal shutdown, the currently active partial segment is also
  persisted.


  `maximum_duration_ms` is enforced by the collector as a maximum duration for
  one stored event segment. If a continuous echo continues beyond the configured
  limit (currently 50,000 ms), the collector persists the current segment and
  starts a new segment with the current qualifying scan. Acquisition itself is
  not stopped, and continuation data is not intentionally discarded at the
  split. The dashboard also retains its 50-second exclusion as a defensive
  filter for records at or above that duration.


  For events lasting at least 10 seconds, an additional `peaks_count /
  lasting_scans` ratio is checked. An event is rejected if it has no peaks or if
  this ratio is below `processing.non_meteor_low_peak_ratio`. Shorter events do
  not go through this additional ratio filter. The dashboard processes only
  records with status `Fall`. The `blocked_events` table also records an
  explicit exclusion for the known historical record with ID `534`.


  New events no longer calculate `LOS_speed` or `radial_wind_ms`. The
  identically named database columns remain only to preserve historical values.
  They are left empty for new events.


  ## Running manually


  For an initial check, run the applications in two separate terminals. Start
  the collector first:


  ```bash

  cd ~/meteor-collector

  .venv/bin/python collector.py

  ```


  In a second terminal, start the dashboard:


  ```bash

  cd ~/meteor-collector

  .venv/bin/python dashboard.py

  ```


  The dashboard listens on `0.0.0.0:5000`, so it is available locally and from
  other devices on the same network:


  ```text

  http://localhost:5000

  http://RASPBERRY_PI_IP_ADDRESS:5000

  ```


  You can find the Raspberry Pi IP address with:


  ```bash

  hostname -I

  ```


  The backend performs its first data load when the dashboard starts, then
  refreshes its state every 15 minutes in UTC, one minute after each
  quarter-hour boundary (`00:01`, `00:16`, `00:31`, and `00:46`). These are UTC
  minutes; local Slovak time differs by a whole-hour offset depending on
  standard/daylight saving time, not by a change in the minute values. The
  one-minute grace period lets the collector finish and store an echo that began
  just before a quarter-hour boundary. After a successful refresh, the backend
  sends a Server-Sent Events notification (`/api/updates`) to connected
  dashboards. The browser then makes one `/api/data` request to refresh
  statistics, charts, records, and the spectrogram together. It does not poll
  the full data endpoint every 60 seconds. An SSE keep-alive comment is sent
  after 20 seconds of inactivity; this is not a data refresh. If a refresh
  fails, the backend retries according to `refresh_retry_count` and
  `refresh_retry_delay_seconds` (currently three attempts in total, 10 seconds
  apart). If all attempts fail, no new revision is published and clients retain
  the last valid snapshot. When a page is first opened, data is loaded
  immediately; loading is repeated when the tab becomes visible again. The
  backend recalculates the spectrogram when new valid events arrive, the
  retention range changes, or on initialisation.


  ## Running as systemd services


  For continuous Raspberry Pi operation, it is recommended to run the collector
  and dashboard as separate systemd services. The following units assume that
  the project is located in `~/meteor-collector` and that the services run under
  a regular user account.


  In the examples, replace `pi` with the actual Raspberry Pi username. The
  systemd `%h` specifier represents the home directory of the user specified by
  `User=`.


  ### 1. Collector service


  Create the service file:


  ```bash

  sudo nano /etc/systemd/system/meteor-collector.service

  ```


  Add:


  ```ini

  [Unit]

  Description=GRAVES Meteor Echo Collector

  After=network.target


  [Service]

  Type=simple

  User=pi

  WorkingDirectory=%h/meteor-collector

  Environment=PYTHONUNBUFFERED=1

  ExecStart=%h/meteor-collector/.venv/bin/python
  %h/meteor-collector/collector.py

  Restart=always

  RestartSec=5

  KillSignal=SIGINT

  TimeoutStopSec=15


  [Install]

  WantedBy=multi-user.target

  ```


  When stopped, the collector handles the interrupt signal and terminates the
  `rtl_sdr` subprocess as well; this is why the unit uses `SIGINT`.


  ### 2. Dashboard service


  Create the second service file:


  ```bash

  sudo nano /etc/systemd/system/meteor-dashboard.service

  ```


  Add:


  ```ini

  [Unit]

  Description=GRAVES Meteor Radar Dashboard

  After=network.target meteor-collector.service


  [Service]

  Type=simple

  User=pi

  WorkingDirectory=%h/meteor-collector

  Environment=PYTHONUNBUFFERED=1

  ExecStart=%h/meteor-collector/.venv/bin/python
  %h/meteor-collector/dashboard.py

  Restart=always

  RestartSec=5


  [Install]

  WantedBy=multi-user.target

  ```


  Replace `pi` here as well with the username under which the project is
  installed. This account must have read and write permissions for the project
  directory because both scripts use the same SQLite database.


  ### 3. Enable the services


  ```bash

  sudo systemctl daemon-reload

  sudo systemctl enable --now meteor-collector.service

  sudo systemctl enable --now meteor-dashboard.service

  ```


  Check their status:


  ```bash

  sudo systemctl status meteor-collector

  sudo systemctl status meteor-dashboard

  ```


  Follow the logs:


  ```bash

  journalctl -u meteor-collector -f

  journalctl -u meteor-dashboard -f

  ```


  Restart or stop the services:


  ```bash

  sudo systemctl restart meteor-collector

  sudo systemctl restart meteor-dashboard

  sudo systemctl stop meteor-collector

  sudo systemctl stop meteor-dashboard

  ```


  Logs are written to the systemd journal. The project does not create separate
  application log files in the `logs/` directory.


  ## Dashboard and API


  The dashboard is implemented with Flask. Available HTTP endpoints:


  ```text

  GET /

  GET /api/data

  GET /api/updates

  GET /api/bin?r=<row>&c=<bin>

  ```


  - `/` – the dashboard web interface.

  - `/api/data` – statistics, records, chart data, spectrogram data, and the
  published update revision.

  - `/api/updates` – Server-Sent Events notification sent after a successful
  backend refresh.

  - `/api/bin` – details of events in the selected spectrogram bin. The `r` and
  `c` parameters specify the row and bin indices; invalid values return HTTP
  `400`. The response includes the Doppler shift, SNR, and peak count.


  The spectrogram tooltip displays both the intensity and the actual number of
  events in a bin. It updates immediately, without animation, to avoid showing
  the previous bin while the pointer moves. Clicking a bin opens the event
  details for the selected solar year and solar longitude.


  The dashboard uses Flask's built-in development server (`app.run`) on port
  `5000`. It has no built-in authentication. It is intended for use on a trusted
  local network; **do not expose port 5000 directly to the public internet**.
  Public access requires a separately configured production WSGI server, HTTPS,
  a reverse proxy, and access controls. These components are not included in the
  current project.


  The browser uses JavaScript chart libraries loaded from the jsDelivr CDN, so
  it must be able to access those resources when loading the dashboard.


  ## Database and event processing


  The SQLite database file configured in `[database].filename` in `station.toml`
  is located relative to the project directory. Its default name is
  `hlohovec.sqlite3`. The collector creates and writes to the `automatic_data`
  table; the dashboard reads measured events and maintains derived record and
  metadata tables.


  The main tables include:


  - `automatic_data` – measured events, including UTC date and time, duration,
  peak and scan counts, Doppler shift, maximum SNR, and NTP synchronisation
  metadata; the historical `radial_wind_ms` and `LOS_speed` columns are retained
  but are no longer calculated for new events,

  - `event_scans` – individual 51.2 ms FFT scans for each event, including
  sample counter, UTC timestamp, Doppler shift, SNR, and peak count,

  - `top_meteor_records` – the sequence of **Longest Echo** records,

  - `strongest_echo_records` – the sequence of **Strongest Echo** records,

  - `blocked_events` – events excluded from evaluation, together with the
  reason,

  - `dashboard_metadata` – metadata, including the record-model version.


  The collector uses SQLite write-ahead logging (WAL), allowing the dashboard to
  read the database while the collector writes new events. At startup, the
  dashboard checks the schema and adds missing columns and derived tables when
  needed; it does not delete raw events. Record histories are derived tables:
  they retain successive all-time record-breakers, not every meteor. When the
  calculation-model version changes (currently `7`), the dashboard rebuilds
  these histories from available events. Records are evaluated across the
  database; the time-limited in-memory cache used for statistics and the
  spectrogram is separate and does not delete database rows.


  ### Event filtering


  The dashboard evaluates events with the `Fall` status. It excludes invalid or
  suspicious records, including events with zero or negative duration, events
  lasting **50 seconds or longer**, and certain long events with too few
  spectral peaks relative to the number of scans. The historical `LOS_speed` and
  `radial_wind_ms` columns are not used for filtering or new physical
  calculations.


  ### Meaning of measured and derived values


  - **Duration** – duration of the detected echo.

  - **SNR** – maximum signal-to-noise ratio relative to the estimated noise
  level during the event.

  - **Doppler** – frequency shift of the dominant spectral peak relative to
  143.050 MHz.

  - **`freq_shift_hz`** – estimated dominant-peak Doppler shift in Hz; a
  separate value is stored for every FFT scan in `event_scans`.

  - **`peaks_count`** – sum of local spectral peaks above the detection
  threshold across all scans in one event. It is not a count of meteors,
  fragments, or meteor trails.

  - **NTP metadata** – synchronisation state, server, and
  offset/root-distance/delay/jitter estimates captured at the beginning of the
  event. These do not measure USB I/Q path latency.

  - **Legacy `radial_wind_ms` and `LOS_speed`** – historical Doppler-derived
  values based on a monostatic approximation. They are not independent
  measurements of atmospheric wind or the meteoroid's total velocity. Existing
  values are preserved, but new events leave these columns empty and the
  dashboard does not display them.

  - Values for size, mass, and electron line density marked with `~` are model
  estimates, not direct measurements of a meteoroid.

  - `receiver.frequency_correction_ppm` is configurable. When building the
  `rtl_sdr -p` command, the collector rounds it to a whole ppm; fractional ppm
  is therefore not passed to the command. A value of `0` does not mean that a
  particular receiver is perfectly tuned. A 1 ppm error at 143.05 MHz
  corresponds to approximately 143 Hz; each station's frequency error must be
  calibrated separately before comparing Doppler measurements across stations.


  The score used for the **Strongest Echo** record is:


  \[

  S_{event} = T \times 10^{SNR/10}

  \]


  where `T` is the event duration in seconds. The electron line density estimate
  uses:


  \[

  q = \frac{4\pi^2DT}{\lambda^2r_e}

  \]


  The implementation uses a diffusion coefficient of `D = 2.0 m²/s` and a
  wavelength derived from the GRAVES frequency. The mass and diameter estimates
  use the empirical relationships `15 mg/s` and `2.5 × T^(1/3) mm`. These
  quantities should be interpreted as approximate model estimates.


  ## Maintenance


  ### Rebuilding the record history


  If the formulas or evaluation rules change, you can rebuild the derived record
  histories. First stop the dashboard so it does not access the database during
  the operation:


  ```bash

  sudo systemctl stop meteor-dashboard

  cd ~/meteor-collector

  .venv/bin/python dashboard.py --rebuild-top-records

  sudo systemctl start meteor-dashboard

  ```


  This operation rebuilds the record tables. It does not delete raw events from
  `automatic_data`.


  ### Tests


  If `test_dashboard.py` is present in the checked-out repository, run the
  dashboard unit tests with:


  ```bash

  cd ~/meteor-collector

  .venv/bin/python -m unittest -v test_dashboard

  ```


  The tests cover selected derived-value calculations, suspicious-event
  filtering, the solar-longitude approximation, and the independent ranking of
  the two record categories.


  ## Notes and limitations


  - The spectrogram displays the five most recent solar years; the current solar
  year is shown even when it does not contain any events yet. The dashboard
  keeps approximately six years of events in memory for its calculation. The
  cache is trimmed during regular updates according to `MEMORY_RETENTION_DAYS`.
  The database itself is not deleted or shortened by this limit.

  - Solar longitude is calculated with Astropy. Within a process, results are
  cached by unique UTC date, so the same transformation is not repeated for
  multiple events on the same day. If the calculation fails, a fallback
  approximation is used and a warning is written to the log.

  - Historical `LOS_speed` and `radial_wind_ms` values are preserved exactly as
  stored. The dashboard no longer recalculates or backfills these legacy values;
  raw events are not deleted.

  - The collector keeps one long-lived SQLite connection for writing events and
  commits each completed event separately. WAL allows the dashboard to read
  concurrently.

  - The dashboard has no authentication and uses Flask's built-in server. Do not
  expose it directly to the internet without additional configuration.

  - The SQLite database, virtual environment, and logs are listed in
  `.gitignore`; keep this in mind when backing up or transferring the project.


  ## License


  The project is licensed under the **GNU Affero General Public License v3.0 or
  later** (`AGPL-3.0-or-later`). The full license text is available in the
  `LICENSE` file in the source repository.


  You may use, modify, and distribute the code in accordance with the AGPL. If
  you make a modified version available to users over a network, the license
  requires you to make the corresponding source code available to those users as
  well.


  ## Source code


  [GitHub –
  rajkane/meteor-collector](https://github.com/rajkane/meteor-collector)
---
