BAND REVIEW ROZCESTNIK - FTP AKTUALIZACE

Nahrajte tyto soubory primo do /www/subdom/review/:

.htaccess
index.html
app.js
projects.php
projects.json

Slozku s koncertem ponechte zde:
/review/Akce/Oburka-2026/

projects.php automaticky hleda koncerty ve slozce Akce.
projects.json je zalozni seznam pro pripad, ze PHP nebude dostupne.

HTTPS:
.htaccess presmeruje http na https a zapne upgrade-insecure-requests.
Pokud prohlizec dal pise Nezabezpeceno i na adrese https://review.egestas.cz/,
kliknete na cervene upozorneni v adresnim radku a zkontrolujte detail certifikatu.
To uz vetsinou neni chyba souboru webu, ale certifikatu, mezicertifikatu nebo cache prohlizece.
