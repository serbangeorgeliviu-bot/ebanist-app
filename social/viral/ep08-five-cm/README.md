# EP08 — «5 cm» (16,7 s, 1080×1920, italiană, voce, fără muzică)

| Timp | Imagine | Voce / text |
|---|---|---|
| 0–2,3 | Dulapul gata făcut e împins spre ușă și se lovește de două ori de tocul de sus; cade tencuială, pisica tresare | L'armadio è finito. Ma non passa dalla porta! |
| 2,4–3,7 | Aproape de toc: banda roșie dintre gol și marginea dulapului | Per cinque centimetri. |
| 4,8–7,2 | Dulapul se retrage, o linie îl taie la mijloc, rămân două module | Ho chiesto a Claude: lo divide in due. |
| 7,5–9,3 | Modulele trec culcate prin ușă | I moduli passano sdraiati, |
| 9,4–11 | Se ridică în cameră și se lipesc | e dentro si rialzano. |
| 11,1–13,5 | Se deschid ușile: haine, rafturi și pisica | Un armadio solo. Occupato. |
| 13,7–16,7 | Dulapul întreg | E tu, la porta, l'hai misurata? |

**Real:** două proiecte Ebanist ale aceluiași dulap de 2400 × 2150 × 600 (`spec.cjs`): dintr-un corp (17 panouri) și din două module (26), 0 controale roșii. Ușa camerei are lumina de 800 × 2100. Asamblat, dulapul întreg are cea mai mică secțiune de 600 × 2150, deci 50 mm prea mult; un modul de 1200 trece culcat (600 × 1200), iar la ridicare urcă la 2462 mm sub un tavan de 2640 (`moves.py` verifică drumul, zero atingeri). În plus, spatele dintr-o bucată (2364 × 2150) nu ar încăpea pe o placă de 2800 × 2070.
**Desen (se spune în postare):** ușa, hainele, obiectele, pisica, mișcarea. Prinderea dintre module și de perete **nu** e proiectată. Un dulap demontat și montat în cameră ar trece și dintr-un corp: clipul vorbește de cel deja asamblat.

```
node export.cjs <geo>
python moves.py <geo>
python scene.py <geo> <assets> <cadre> range 0 500 1 720 1280 8
python audio.py <cadre>/events.json <foley> <voce> it <out.wav>
python cut.py <cadre> <out.wav> <fonturi Inter> <out.mp4>
```
Decor: Poly Haven (CC0). Voce: vidIQ, „Marco” (14 credite). Efecte: cele de la EP07.

**Stare:** aprobat de Liviu; programat în Metricool pentru luni, 4.01.2027, 18:30 (Europe/Rome), pe șase rețele.

## Texte pentru postare (IT)
**YouTube Shorts, titlu:** L'armadio è finito, ma non passa dalla porta 🚪 #shorts
**Instagram / Facebook:**
L'armadio è finito. Ma non passa dalla porta, per 5 cm. 🚪
Claude lo ha diviso in due moduli in Ebanist: passano sdraiati e dentro si rialzano. Ti è mai successo? 👇
(La stanza, il gatto e il movimento sono un concept. Voce e suoni creati con l'AI.)
#armadio #falegnameria #arredamento #falegname
**TikTok:** 5 cm. L'armadio è finito e non passa dalla porta 🚪 Ti è mai successo? (La stanza, il gatto e il movimento sono un concept. Progettato da Claude in Ebanist. Voce e suoni creati con l'AI) #armadio #falegname #arredamento #claude
**Threads:** L'armadio è finito, ma non passa dalla porta. Per 5 cm. Claude lo ha diviso in due moduli: passano sdraiati e dentro si rialzano. Ti è mai successo? (La stanza e il movimento sono un concept. Voce e suoni creati con l'AI)
**LinkedIn:** Armadio alto 215 cm, porta alta 210. Assemblato in laboratorio non passa, per 5 cm. Diviso in due moduli da 120 passa sdraiato e in camera si rialza sotto il soffitto. Il progetto è di Claude, in Ebanist. Falegnami e montatori: qual è stata la vostra consegna più stretta? (La stanza e il movimento sono un concept; voce e suoni creati con l'AI)
**Link (YouTube, Threads, LinkedIn în text; Facebook numai în primul comentariu):** `https://ebanist.com/?utm_source=<rețea>&utm_medium=social&utm_campaign=ep08-five-cm-it`
**Primul comentariu:** Qual è la cosa più grossa rimasta fuori dalla porta? 😅
