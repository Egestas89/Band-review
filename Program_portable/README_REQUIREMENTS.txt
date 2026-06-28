X32 CUT PORTABLE - POŽADAVKY A SPUŠTĚNÍ
========================================

SPUŠTĚNÍ
--------
1. Ponechte celou složku X32_Cut_Portable pohromadě.
2. Spusťte soubor Start_X32_Cut.bat dvojklikem.
3. Aplikace je ve složce app a nevyžaduje instalaci Pythonu.

DOPORUČENÝ SYSTÉM
-----------------
- Windows 10 nebo Windows 11, 64-bit
- Dostatek volného místa pro exportované audio soubory
- Zvukový výstup pro přehrávání náhledu

VSTUPNÍ SOUBORY
---------------
Aplikace je určena pro vícekanálové WAV záznamy z Behringer X32 / X-Live.
Původní WAV soubory zůstávají na svém místě a Concert Session je spojuje virtuálně.

FFMPEG A FFPROBE
----------------
Pro export MP3, FLAC a OGG je potřeba ffmpeg. V portable balíčku je přibalen
jako app\ffmpeg.exe, takže jej není nutné instalovat ani přidávat do PATH.
ffprobe je rovněž přibalen, pokud byl při sestavení dostupný.

REVIEW BALÍČKY
--------------
Exportovaný Review Package lze spustit souborem open_review.bat uvnitř balíčku.

KDYŽ APLIKACE NEJDE SPUSTIT
---------------------------
- Ověřte, že existuje app\x32_wav_importer.exe.
- Nekopírujte jen EXE; musí zůstat i celá složka app\_internal.
- Zkuste balíček zkopírovat z flash disku na lokální disk.
- Zkontrolujte, zda antivirus soubory nepřesunul do karantény.
- Pro export zkontrolujte existenci app\ffmpeg.exe.
- Ujistěte se, že používáte 64-bit Windows 10 nebo Windows 11.