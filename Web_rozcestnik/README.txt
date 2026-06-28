BAND REVIEW ROZCESTNÍK

STRUKTURA
review/
  index.html
  projects.php
  akce/
    Název akce 1/
      index.html
      data.json
      audio/
      ...

PŘIDÁNÍ NOVÉ AKCE
1. Nahrajte kompletní Web Band Review export do nové podsložky ve složce akce.
2. Název podsložky se zobrazí jako název tlačítka v rozcestníku.
3. Podsložka musí obsahovat index.html nebo index.php.
4. Pokud obsahuje data.json, rozcestník zobrazí také počet skladeb.

LOKÁLNÍ TEST VE WINDOWS
Spusťte dvojklikem Start_Rozcestnik_Local.bat.
Skript obnoví projects.json, spustí lokální server a otevře prohlížeč.
Index.html neotvírejte přímo přes file://.

NAHRÁNÍ PŘES FTP
Nahrajte celý obsah složky review do webové složky /review/.
Hosting musí podporovat PHP, aby se nové složky zobrazovaly automaticky.
Potom otevřete adresu https://vas-web.cz/review/.
Zachovejte celou strukturu a relativní cesty uvnitř jednotlivých exportů.

BEZ PHP
Před nahráním spusťte Refresh_Projects.ps1 nebo Start_Rozcestnik_Local.bat.
Na hosting nahrajte i vytvořený projects.json. Po přidání další akce je nutné JSON znovu vygenerovat a nahrát.
