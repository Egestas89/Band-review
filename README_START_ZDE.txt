X32 CUT / BAND REVIEW - KOMPLETNI BALIK
Vytvoreno: 25.06.2026 12:48

STRUKTURA SLOZKY

Program_portable/
  Portable Windows aplikace X32 Cut.
  Spusteni: Program_portable/Start_X32_Cut.bat

Web_rozcestnik/
  Webovy rozcestnik pro Band Review projekty.
  Obsah slozky lze nahrat na webhosting do /review/.

Dokumentace/
  Tento navod a kratky popis ovladani.

------------------------------------------------------------
1. SPOUSTENI PROGRAMU
------------------------------------------------------------

1. Otevrete slozku Program_portable.
2. Spustte Start_X32_Cut.bat.
3. Neni potreba instalovat Python.
4. Slozku Program_portable drzte pohromade. Nepresouvejte samotny EXE bez slozky app/.

------------------------------------------------------------
2. ZAKLADNI POSTUP V PROGRAMU
------------------------------------------------------------

1. Vyberte slozku s WAV soubory z X-Live.
2. Program najde WAV soubory a zobrazi metadata.
3. Oznacte WAV soubory pro koncertni session.
4. Otevrete Concert Session / Waveform Viewer.
5. Zkontrolujte poradi segmentu. V pripade potreby je presunte.
6. Pouzijte Reanalyze pro detekci skladeb.
7. Rucne doladte markery Song Start / Song End.
8. Ulozte projekt jako .x32cut.

Dulezite:
- Program nevytvari jeden obri WAV soubor.
- Concert Session je virtualni casova osa nad puvodnimi WAV soubory.
- Pokud presunete nebo prejmenujete puvodni WAV, projekt je bude muset znovu najit.

------------------------------------------------------------
3. OVLADANI WAVEFORM VIEWERU
------------------------------------------------------------

- Play / Pause / Stop: prehravani referencnich kanalu.
- Klik do waveformu: nastavi pozici prehravani.
- Space: Play / Pause.
- Sipka vlevo/vpravo: posun o 5 sekund.
- Ctrl + sipka vlevo/vpravo: posun o 30 sekund.
- Pravym tlacitkem ve waveformu lze pridat Song Start nebo Song End.
- Marker lze pretahnout mysi.
- Pravym tlacitkem na marker lze marker smazat.
- Tabulka Detected Songs ukazuje navrzene skladby a jejich delky.

Referencni kanaly:
- Reference Left / Right slouzi pro waveform, preview, prehravani a analyzu.
- Exportni kanaly se nastavuji zvlast v exportnim dialogu.

------------------------------------------------------------
4. EXPORTY V PROGRAMU
------------------------------------------------------------

Bezny export:
- MP3 stereo z vybranych exportnich kanalu.
- PolyWAV multitrack.
- PolyFLAC multitrack.

Advanced MP3 Export Mixer:
- 32kanalovy jednoduchy mixer.
- Gain, Mute, Solo, Pan pro kazdy kanal.
- Master gain a limiter.
- Export mixed MP3.
- Export multitrack WAV/FLAC podle nastaveni.

Review Package / Web Band Review:
- Exportuje balicek pro kapelu.
- Webova verze se da nahrat na hosting.
- Kapela muze prehravat skladby, michat si kanaly a stahovat mix jako MP3.

------------------------------------------------------------
5. WEB ROZCESTNIK
------------------------------------------------------------

Slozka Web_rozcestnik je pripravena pro webhosting.

Doporucena struktura na FTP:

/review/
  index.html
  app.js
  style.css
  projects.php
  projects.json
  .htaccess
  Akce/
    Nazev-akce-1/
      index.html
      data.json
      audio/
      ...
    Nazev-akce-2/
      index.html
      data.json
      audio/
      ...

Postup:
1. Obsah Web_rozcestnik nahrajte na FTP do /review/.
2. Jednotlive Web Band Review exporty vkladejte do /review/Akce/Nazev-akce/.
3. Rozcestnik automaticky zobrazi tlacitka podle slozek v Akce/.
4. Pokud PHP na hostingu nefunguje, upravte rucne projects.json.

HTTPS:
- Soubor .htaccess presmeruje HTTP na HTTPS.
- Certifikat se nastavuje v administraci hostingu.

------------------------------------------------------------
6. LOKALNI TEST WEBU
------------------------------------------------------------

V lokalni slozce Web_rozcestnik lze spustit:

Start_Rozcestnik_Local.bat

Web neotvirejte primo pres file://, protoze audio/cache funkce potrebuji HTTP/HTTPS server.

------------------------------------------------------------
7. MOBILNI BAND REVIEW OVLADANI
------------------------------------------------------------

V samotnem Web Band Review prehravaci:

- Stahnout do telefonu: ulozi audio do offline cache.
- Smazat data z telefonu: smaze offline cache.
- Play / Pause / Stop: prehravani aktualni skladby.
- Stahnout mix jako MP3: stahne aktualni skladbu jako stereo MP3 podle mixeru.
- Stahnout vse jako MP3: stahne vsechny skladby jako MP3 podle aktualniho mixeru.
- Automaticky prehrat dalsi skladbu: po skonceni spusti dalsi skladbu.
- Mix: Gain, Mute, Solo, Pan, Master a Limiter.

Poznamka:
Pri hromadnem stazeni MP3 muze prohlizec pozadat o povoleni stahovani vice souboru.

------------------------------------------------------------
8. DOPORUCENI PRO ZALOHY
------------------------------------------------------------

Zalohujte:
- .x32cut projekty
- puvodni WAV soubory
- exportovane Band Review slozky
- slozku Web_rozcestnik, pokud ji rucne upravujete

Nejdulezitejsi jsou puvodni WAV soubory a .x32cut projekt.
