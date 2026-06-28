BAND REVIEW WEB

1. Nahrajte celou slozku BandReview_NazevAkce na webhosting pres FTP.
2. Kapele poslete odkaz na index.html.
3. Prvni otevreni vyzaduje internet.
4. Pro offline pouziti kliknete na "Stahnout do telefonu".
5. Pro odstraneni ulozenych dat kliknete na "Smazat data z telefonu".
6. Web musi byt spusteny pres HTTP/HTTPS server, nikoli lokalne jako file://.

OVLADANI A MP3 MIX
- Play, Pause a Stop ovladaji aktualni skladbu.
- Prepinac Automaticky prehrat dalsi skladbu je ve vychozim stavu zapnuty.
- Stahnout mix jako MP3 exportuje aktualni skladbu.
- Stahnout vse jako MP3 exportuje vsechny skladby s aktualnim nastavenim mixu.
- MP3 export pouzije Gain, Mute, Solo, Pan, Master a Limiter.
- MP3 enkoder lamejs je pribalen lokalne a funguje take offline.
- MP3 export muze na telefonu u dlouhe 32stope skladby vyzadovat vice pameti a casu.
- Pri stahovani vsech skladeb muze prohlizec pozadat o povoleni vice souboru.

Lokalni test:
Nejjednodussi je spustit Start_Web_Review_Local.bat dvojklikem.
Pouzije pribalenou aplikaci nebo PowerShell server a nevyzaduje instalaci Pythonu.

Rucne lze ve slozce exportu spustit:
    python -m http.server 8000

Potom otevrette:
    http://localhost:8000/

Android/Chrome je prioritni platforma. Safari na iPhone muze mit prisnejsi limity uloziste a muze offline audio z cache odstranit podle volneho mista.
