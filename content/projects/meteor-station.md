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


  ## Prehľad systému


  Projekt tvoria dve hlavné aplikácie:


  - **`collector.py`** – spúšťa systémový nástroj `rtl_power`, spracúva jeho
  spektrálne skeny, odhaduje úroveň šumu, sleduje signál v okolí 143,050 MHz a
  deteguje meteorické echa. Po skončení udalosti uloží jej parametre do SQLite.

  - `dashboard.py` – poskytuje webové rozhranie cez Flask. Načíta údaje z
  databázy, priebežne aktualizuje štatistiky a pripravuje spektrogram a záznamy.


  Oba skripty používajú databázu **`hlohovec.sqlite3`**, ktorú vytvárajú alebo
  aktualizujú v rovnakom adresári, v akom sa nachádzajú zdrojové súbory. Cesta
  teda nezávisí od aktuálneho pracovného adresára ani od toho, odkiaľ je
  spustená systemd služba.


  Dashboard zobrazuje najmä:


  - počet udalostí za aktuálnu hodinu, deň a mesiac,

  - čas a trvanie posledného zaznamenaného echa,

  - hodinový a denný graf udalostí,

  - päťročný spektrogram podľa slnečnej dĺžky,

  - rekord **Longest Echo** – najdlhšiu udalosť, ktorá prešla filtrom,

  - rekord **Strongest Echo** – udalosť s najvyšším skóre vypočítaným z trvania
  a SNR.


  Spektrogram má 360 binov slnečnej dĺžky v rozsahu 0–359°. Hodnota 360°
  predstavuje iba pravý okraj osi. Kliknutím na bin sa zobrazia udalosti
  priradené k danému roku a slnečnej dĺžke.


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

  - systémový nástroj `rtl_power` z balíka `rtl-sdr`,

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


  ## Konfigurácia collectora


  Hlavné parametre príjmu a detekcie sú definované ako konštanty na začiatku
  súboru `collector.py`:


  | Konštanta | Predvolená hodnota | Význam |

  | ----------------- | ----------------------: |
  ------------------------------------------------------ |

  | `TUNER_GAIN` | `40.2` | zosilnenie tunera v dB |

  | `THRESHOLD_DB` | `12.0` | detekčný prah SNR nad odhadovanou úrovňou šumu |

  | `TARGET_FREQ_HZ` | `143050000` | cieľová frekvencia 143,050 MHz |

  | `SWEEP_RANGE` | `143.025M:143.075M:20` | rozsah skenovania a frekvenčný krok
  20 Hz |

  | `WINDOW_BW_HZ` | `3000` | sledované pásmo široké 3 kHz okolo cieľovej
  frekvencie |

  | `GUARD_BAND_HZ` | `5000` | pásmo použité na odhad úrovne šumu |

  | `MIN_DURATION_MS` | `100` | minimálne trvanie udalosti uloženej do databázy
  |


  Collector spúšťa `rtl_power` s intervalom `0.2 s`. Detekcia sa začne, keď
  rozdiel medzi maximom v sledovanom pásme a odhadnutou úrovňou šumu dosiahne
  aspoň `12 dB`. Udalosť sa uloží až po jej skončení a iba vtedy, ak dosiahne
  minimálne trvanie `100 ms`.


  Po skončení udalosti sa ukladajú najmä dátum a čas UTC s presnosťou na
  milisekundy, trvanie, počet spracovaných skenov, počet lokálnych spektrálnych
  peakov, Dopplerov frekvenčný posun a maximálne SNR.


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


  Backend načíta nové záznamy pri štarte a potom ich kontroluje každých 15 minút
  – v minútach `00`, `15`, `30` a `45`. Webová stránka obnovuje štatistiky a
  grafy každých 60 sekúnd; spektrogram obnovuje každých 15 minút.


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


  Collector pri ukončení zachytáva prerušenie a ukončuje aj podproces
  `rtl_power`; preto má jednotka nastavený signál `SIGINT`.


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

  GET /api/bin?r=<riadok>&c=<bin>

  ```


  - `/` – webové rozhranie dashboardu.

  - `/api/data` – štatistiky, rekordy, údaje grafov a spektrogram.

  - `/api/bin` – podrobnosti udalostí patriacich do vybraného binu spektrogramu.
  Parametre `r` a `c` označujú index riadka a binu; neplatné hodnoty vracajú
  HTTP `400`.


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


  Databáza `hlohovec.sqlite3` sa nachádza vedľa skriptov. Collector vytvára a
  zapisuje tabuľku `automatic_data`; dashboard v nej číta namerané udalosti a
  spravuje odvodené tabuľky rekordov a metadát.


  Medzi hlavné tabuľky patria:


  - `automatic_data` – namerané udalosti vrátane UTC dátumu a času, trvania,
  počtu peakov a skenov, Dopplerovho posunu, maximálneho SNR a odvodeného LOS
  údaja,

  - `top_meteor_records` – postupnosť rekordov **Longest Echo**,

  - `strongest_echo_records` – postupnosť rekordov **Strongest Echo**,

  - `blocked_events` – udalosti vylúčené z vyhodnocovania spolu s dôvodom,

  - `dashboard_metadata` – metadáta, okrem iného verzia modelu rekordov.


  Collector používa SQLite režim WAL, aby dashboard mohol databázu čítať aj
  počas zápisu nových udalostí.


  ### Filtrovanie udalostí


  Dashboard vyhodnocuje udalosti so stavom `Fall`. Vylučuje neplatné alebo
  podozrivé záznamy vrátane udalostí s nulovým alebo záporným trvaním, udalostí
  s trvaním **50 sekúnd a viac** a niektorých dlhých udalostí s nedostatočným
  počtom spektrálnych peakov vzhľadom na počet skenov. Dopplerom odvodená
  hodnota `LOS_speed` sa nepoužíva ako pevný limit na rozhodovanie, či ide o
  meteor.


  ### Význam meraných a odvodených hodnôt


  - **Duration** – trvanie detegovaného echa.

  - **SNR** – maximálny pomer signálu k odhadovanej úrovni šumu počas udalosti.

  - **Doppler** – frekvenčný posun dominantného spektrálneho peaku voči 143,050
  MHz.

  - **LOS speed** – hodnota vypočítaná z Dopplerovho posunu; nejde o priame
  meranie rýchlosti meteoroidu ani o meranie atmosférického vetra.

  - Hodnoty veľkosti, hmotnosti a elektrónovej čiarovej hustoty označené `~` sú
  modelové odhady, nie priame merania meteoroidu.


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


  ### Migrácia staršej databázy


  Skript `migration_old_data.py` vytvorí novú databázu obsahujúcu iba záznamy so
  stavom `Fall`:


  ```bash

  cd ~/meteor-collector

  .venv/bin/python migration_old_data.py input.sqlite3 hlohovec_clean.sqlite3

  ```


  Ak cieľový súbor už existuje a zámerne ho chceš nahradiť, pridaj
  `--overwrite`:


  ```bash

  .venv/bin/python migration_old_data.py input.sqlite3 hlohovec_clean.sqlite3
  --overwrite

  ```


  ### Testy


  Jednotkové testy dashboardu spustíš príkazom:


  ```bash

  cd ~/meteor-collector

  .venv/bin/python -m unittest -v test_dashboard

  ```


  Testy overujú výpočet vybraných odvodených hodnôt, filtrovanie podozrivých
  udalostí, aproximáciu slnečnej dĺžky a nezávislé radenie dvoch kategórií
  rekordov.


  ## Poznámky a obmedzenia


  - Spektrogram zobrazuje päť posledných rokov s dátami; dashboard si na jeho
  výpočet drží v pamäti približne šesť rokov udalostí. Databáza sa týmto limitom
  nemaže ani neskracuje.

  - Slnečná dĺžka sa počíta pomocou Astropy. Pri chybe výpočtu sa použije
  záložná aproximácia a do logu sa zapíše upozornenie.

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


  This project is a passive receiving system for detecting meteor echoes of the
  GRAVES radar signal at **143.050 MHz**. The receiver monitors the spectrum
  around the signal, looks for short-lived increases in signal power, and stores
  the measured parameters of each completed echo in an SQLite database. A web
  dashboard presents statistics, time-series charts, a solar-longitude
  spectrogram, and continuously updated records.


  The system is receive-only – **it does not transmit**. It is designed to run
  on a Raspberry Pi or another Linux computer with a compatible RTL-SDR
  receiver.


  ## System overview


  The project consists of two main applications:


  - **`collector.py`** – starts the system `rtl_power` utility, processes its
  spectrum scans, estimates the noise level, monitors the signal around 143.050
  MHz, and detects meteor echoes. When an event ends, its parameters are written
  to SQLite.

  - **`dashboard.py`** – serves the web interface using Flask. It reads the
  database, updates statistics, and builds the spectrogram and record histories.


  Both scripts use the **`hlohovec.sqlite3`** database located in the same
  directory as the source files. The database path is independent of the current
  working directory and of the directory from which a systemd service is
  started.


  The dashboard includes:


  - event counts for the current hour, day, and month,

  - the time and duration of the latest recorded echo,

  - hourly and daily event charts,

  - a five-year solar-longitude spectrogram,

  - the **Longest Echo** record – the longest event that passes the filters,

  - the **Strongest Echo** record – the event with the highest score calculated
  from duration and SNR.


  The spectrogram has 360 solar-longitude bins covering 0–359°. The 360° value
  is only the right edge of the axis. Clicking a bin displays the events
  assigned to that year and solar-longitude bin.


  ## Hardware


  A basic setup consists of a Raspberry Pi, an RTL-SDR receiver, and an antenna
  suitable for receiving the GRAVES signal in the 143 MHz band.


  ![Raspberry Pi 5 and SDR receiver](/images/rpi5_sdr_meteor_radar.jpeg)


  ![Three-element Yagi antenna for meteor echo
  reception](/images/yagi_meteor_radar.jpeg)


  The exact receiver model, antenna, polarization, and pointing direction depend
  on the receiving station. The important requirement is that the receiver and
  antenna system cover **143.050 MHz** reliably.


  ## Requirements


  - Raspberry Pi 5 or another Linux computer,

  - Raspberry Pi OS or a compatible Debian/Ubuntu distribution,

  - Python **3.11 or newer** (recommended; compatible with the package versions
  listed in `requirements.txt`),

  - an RTL-SDR-compatible USB receiver,

  - the `rtl_power` system utility from the `rtl-sdr` package,

  - an antenna and coaxial feed suitable for the received band,

  - network access for remote dashboard viewing; the browser also needs access
  to the Chart.js libraries loaded from the jsDelivr CDN to render the charts.


  ## Installation on Raspberry Pi 5


  The following instructions assume Raspberry Pi OS based on Debian and a
  regular user account. The example installs the project in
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


  ### 3. Create a virtual environment and install Python dependencies


  ```bash

  python3 --version

  python3 -m venv .venv

  .venv/bin/python -m pip install --upgrade pip

  .venv/bin/python -m pip install -r requirements.txt

  ```


  The virtual environment keeps the project's Python packages separate from the
  system Python installation. Dependencies are listed in `requirements.txt` and
  include Flask, APScheduler, NumPy, and Astropy.


  ### 4. Check the RTL-SDR receiver


  Connect the receiver to a USB port and check whether the system can detect it:


  ```bash

  rtl_test -t

  ```


  Stop the test with `Ctrl+C`. If you receive a device-permission error, check
  the udev rules and RTL-SDR access groups for your distribution. If the system
  reports that another driver or process is using the device, resolve that
  conflict before starting the collector.


  ## Collector configuration


  The main reception and detection parameters are defined as constants near the
  beginning of `collector.py`:


  | Constant | Default value | Description |

  |---|---:|---|

  | `TUNER_GAIN` | `40.2` | tuner gain in dB |

  | `THRESHOLD_DB` | `12.0` | SNR detection threshold above the estimated noise
  level |

  | `TARGET_FREQ_HZ` | `143050000` | target frequency, 143.050 MHz |

  | `SWEEP_RANGE` | `143.025M:143.075M:20` | sweep range and 20 Hz frequency
  step |

  | `WINDOW_BW_HZ` | `3000` | 3 kHz monitored window around the target frequency
  |

  | `GUARD_BAND_HZ` | `5000` | band used to estimate the noise level |

  | `MIN_DURATION_MS` | `100` | minimum event duration stored in the database |


  The collector runs `rtl_power` with a `0.2 s` interval. Detection starts when
  the difference between the maximum power in the monitored window and the
  estimated noise level reaches at least `12 dB`. An event is stored after it
  ends and only if it lasts at least `100 ms`.


  For each completed event, the collector stores the UTC date and time to
  millisecond precision, duration, number of processed scans, number of local
  spectral peaks, Doppler frequency shift, and maximum SNR.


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


  You can find the Raspberry Pi's IP address with:


  ```bash

  hostname -I

  ```


  The backend loads records at startup and then checks for new data every 15
  minutes, at minutes `00`, `15`, `30`, and `45`. The web page refreshes
  statistics and charts every 60 seconds; the spectrogram is refreshed every 15
  minutes.


  ## Running as systemd services


  For continuous operation on a Raspberry Pi, run the collector and dashboard as
  separate systemd services. The following unit files assume that the project is
  installed in `~/meteor-collector` and that the services run under a regular
  user account.


  Replace `pi` in the examples with the actual Raspberry Pi username. The
  systemd `%h` specifier represents the home directory of the user specified by
  `User=`.


  ### 1. Collector service


  Create the unit file:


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


  On shutdown, the collector handles the interrupt and terminates its
  `rtl_power` subprocess. This is why the unit uses `SIGINT` as its stop signal.


  ### 2. Dashboard service


  Create the second unit file:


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


  Replace `pi` here as well. This account must be able to read and write in the
  project directory because both scripts use the same SQLite database.


  ### 3. Enable and start the services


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


  Service output is written to the systemd journal. The project does not create
  separate application log files in a `logs/` directory.


  ## Dashboard and API


  The dashboard is implemented with Flask. Available HTTP endpoints:


  ```text

  GET /

  GET /api/data

  GET /api/bin?r=<row>&c=<bin>

  ```


  - `/` – the dashboard web interface.

  - `/api/data` – statistics, records, chart data, and spectrogram data.

  - `/api/bin` – details of events belonging to a selected spectrogram bin.
  Parameters `r` and `c` specify the row and bin indices; invalid values return
  HTTP `400`.


  The dashboard uses Flask's built-in web server (`app.run`) on port `5000`. It
  does not provide authentication. It is intended for use on a trusted local
  network; **do not expose port 5000 directly to the public Internet**. Public
  deployment requires a separately configured production WSGI server, HTTPS, a
  reverse proxy, and access controls. These components are not included in the
  current project.


  The browser dashboard loads JavaScript chart libraries from the jsDelivr CDN,
  so the browser needs network access to those resources when loading the page.


  ## Database and event processing


  The `hlohovec.sqlite3` database is stored next to the scripts. The collector
  creates and writes the `automatic_data` table; the dashboard reads the
  measured events and maintains derived record and metadata tables.


  The main tables include:


  - `automatic_data` – measured events, including UTC date and time, duration,
  peak and scan counts, Doppler shift, maximum SNR, and a derived LOS value,

  - `top_meteor_records` – the **Longest Echo** record history,

  - `strongest_echo_records` – the **Strongest Echo** record history,

  - `blocked_events` – events excluded from evaluation, together with their
  reasons,

  - `dashboard_metadata` – metadata including the record-model version.


  The collector uses SQLite WAL mode so the dashboard can read the database
  while new events are being written.


  ### Event filtering


  The dashboard evaluates events with status `Fall`. It excludes invalid or
  suspicious records, including events with zero or negative duration, events
  lasting **50 seconds or longer**, and some long events with too few spectral
  peaks relative to the number of scans. The Doppler-derived `LOS_speed` value
  is not used as a hard cutoff when deciding whether an event is a meteor.


  ### Measured and derived values


  - **Duration** – duration of the detected echo.

  - **SNR** – maximum signal-to-noise ratio during the event, relative to the
  estimated noise level.

  - **Doppler** – frequency shift of the dominant spectral peak relative to
  143.050 MHz.

  - **LOS speed** – a value calculated from the Doppler shift; it is not a
  direct measurement of meteoroid velocity or atmospheric wind.

  - Values for size, mass, and electron line density marked with `~` are
  model-based estimates, not direct meteoroid measurements.


  The score used for the **Strongest Echo** record is:


  \[

  S_{event} = T \times 10^{SNR/10}

  \]


  where `T` is the event duration in seconds. The estimated electron line
  density uses:


  \[

  q = \frac{4\pi^2DT}{\lambda^2r_e}

  \]


  The implementation uses a diffusion coefficient of `D = 2.0 m²/s` and a
  wavelength derived from the GRAVES frequency. Mass and diameter estimates use
  the empirical relations `15 mg/s` and `2.5 × T^(1/3) mm`. These values should
  be interpreted as approximate model estimates.


  ## Maintenance


  ### Rebuild the record histories


  If calculation formulae or ranking rules change, the derived record histories
  can be rebuilt. Stop the dashboard first so it does not access the database
  during the operation:


  ```bash

  sudo systemctl stop meteor-dashboard

  cd ~/meteor-collector

  .venv/bin/python dashboard.py --rebuild-top-records

  sudo systemctl start meteor-dashboard

  ```


  This operation rebuilds the record tables. It does not delete the raw events
  in `automatic_data`.


  ### Migrate an older database


  The `migration_old_data.py` script creates a new database containing only
  records with status `Fall`:


  ```bash

  cd ~/meteor-collector

  .venv/bin/python migration_old_data.py input.sqlite3 hlohovec_clean.sqlite3

  ```


  If the destination file already exists and you intentionally want to replace
  it, add `--overwrite`:


  ```bash

  .venv/bin/python migration_old_data.py input.sqlite3 hlohovec_clean.sqlite3
  --overwrite

  ```


  ### Tests


  Run the dashboard unit tests with:


  ```bash

  cd ~/meteor-collector

  .venv/bin/python -m unittest -v test_dashboard

  ```


  The tests cover selected derived-value calculations, suspicious-event
  filtering, the solar-longitude approximation, and the independent ranking of
  the two record categories.


  ## Notes and limitations


  - The spectrogram displays the latest five years with data; the dashboard
  keeps approximately six years of events in memory for its calculations. This
  does not delete or shorten the database.

  - Solar longitude is calculated with Astropy. If that calculation fails, a
  fallback approximation is used and a warning is written to the log.

  - The dashboard has no authentication and uses Flask's built-in server. Do not
  expose it directly to the Internet without additional configuration.

  - The SQLite database, virtual environment, and logs are ignored by Git; keep
  this in mind when backing up or transferring the database.


  ## License


  This project is licensed under the **GNU Affero General Public License v3.0 or
  later** (`AGPL-3.0-or-later`). The full license text is available in the
  `LICENSE` file in the source repository.


  You may use, modify, and distribute the code under the AGPL terms. If you make
  a modified version of the dashboard available to users over a network, the
  license requires you to make the corresponding source code for that version
  available to those users as well.


  ## Source code


  [GitHub –
  rajkane/meteor-collector](https://github.com/rajkane/meteor-collector)
---
