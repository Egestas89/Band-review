# Band Review / X32 Cut

Band Review je sada nastroju pro zpracovani multitrack zaznamu z Behringer X-Live a pro sdileni vysledku s kapelou.

Repository obsahuje kompletni pripraveny balik:

Aktualni kompletni release pro uzivatele: `BandReview_X32Cut_Complete_2026-07-03.zip`.

- `Program_portable/` - portable Windows aplikace X32 Cut.
- `X32_Cut_Portable_2026-06-28_v2.zip` - predchozi samostatny ZIP portable aplikace.
- `X32_Cut_Portable_2026-06-28.zip` - starsi ZIP balicek.
- `Web_rozcestnik/` - webovy rozcestnik pro Band Review projekty.
- `Dokumentace/` - navod k instalaci, pouziti a FTP nasazeni.
- `README_START_ZDE.txt` - hlavni rychly navod.
- `Spustit_X32_Cut.bat` - spusteni portable programu z root slozky.
- `Spustit_rozcestnik_lokalne.bat` - lokalni spusteni weboveho rozcestniku.
## Rychly start

### Windows aplikace

1. Stahnete nebo naklonujte repository vcetne Git LFS souboru.
2. Spustte `Spustit_X32_Cut.bat`.
3. Neni potreba instalovat Python.

### Webovy rozcestnik

1. Obsah slozky `Web_rozcestnik/` nahrajte na webhosting do `/review/`.
2. Jednotlive Web Band Review exporty vkladejte do `/review/Akce/Nazev-akce/`.
3. Otevrete `https://vase-domena.cz/review/`.

### Lokalni test rozcestniku

Spustte:

```bat
Spustit_rozcestnik_lokalne.bat
```

Web neotvirejte primo pres `file://`, audio/cache funkce potrebuji HTTP/HTTPS server.

## Hlavni funkce programu

- import a analyza WAV souboru z X-Live,
- Concert Session nad vice WAV soubory jako jedna virtualni casova osa,
- waveform preview referencnich kanalu,
- automaticka detekce skladeb podle ticha/RMS,
- rucni editace markeru Song Start / Song End,
- prehravani referencnich kanalu,
- export MP3, PolyWAV a PolyFLAC,
- Advanced MP3 Export Mixer s Gain, Mute, Solo, Pan, Master a Limiter,
- export Web Band Review balicku pro kapelu,
- webovy prehravac/mixer s offline cache a MP3 downloadem.

## Git LFS

Portable aplikace obsahuje velke binarni soubory, hlavne `ffmpeg.exe` a `ffprobe.exe`. Repository proto pouziva Git LFS.

Po klonovani overte:

```bat
git lfs install
git lfs pull
```

Bez Git LFS se misto velkych binarek stahnou jen male pointer soubory a portable aplikace nebude kompletni.

## Dokumentace

Podrobny navod je v:

```text
README_START_ZDE.txt
Dokumentace/README_START_ZDE.txt
Dokumentace/RYCHLY_START.txt
```

## English Summary

Band Review / X32 Cut is a portable Windows and web toolkit for processing Behringer X-Live multitrack recordings, detecting songs, exporting mixes, and creating web review packages for bands.

The repository includes:

- portable Windows app,
- web launcher,
- documentation,
- batch launchers,
- Git LFS tracked runtime binaries.
