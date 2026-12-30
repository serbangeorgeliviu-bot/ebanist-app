# EP07 — «La casa del gatto» (16,7 s, 1080×1920, italiană, voce, fără muzică, buclă)

| Timp | Imagine | Voce / text |
|---|---|---|
| 0–3,3 | Piesele ies dintr-o cutie de carton și se montează singure; pisica se uită; contor `n / 32` | Ho chiesto a Claude un mobile per il gatto. |
| 3,4–5,4 | Pisica urcă treptele | Una scala. |
| 5,5–7 | Se așază în culcușul de pe perete | Una cuccia con vista. |
| 7–9,4 | Se deschide ușa litierei | E la lettiera, nascosta. |
| 9,7–12,6 | Pisica coboară, se uită la mobilă, apoi la cutie, și sare | E lui, dove dorme? |
| 12,7–14 | Adoarme în cutie | Nella scatola. |
| 14,1–16,7 | Toarce; mobila pleacă, rămâne pisica lângă cutie | E il tuo? |

**Real:** cele 32 de panouri vin 1:1 din proiectul Ebanist (`spec.cjs`): patru corpuri în trepte și unul suspendat, 0 controale roșii, 0 avertismente. Intrarea la litieră e golul de 300 mm de lângă ușă, nu o gaură în panou.
**Desen (se spune în postare):** pisica, cutia, obiectele, mișcarea. Săriturile sunt verificate (`hops.py`: zero atingeri cu piesele), dar fixarea culcușului de perete și sarcina la săritură **nu** sunt calculate; nu e plan de execuție.

```
node export.cjs <geo>
python hops.py <geo>/gatto.json
python scene.py <geo> <assets> <cadre> range 0 500 1 720 1280 8
python audio.py <cadre>/events.json <foley> <voce> it <out.wav>
python cut.py <cadre> <out.wav> <fonturi Inter> <out.mp4>
```
Decor: Poly Haven (CC0), pisica e `concrete_cat_statue` revopsită, cu ochi desenați. Voce: vidIQ, „Marco” (14 credite). Efecte: cele vechi + biblioteca gratuită vidIQ (`nature-cat-meow-0761`, `nature-cat-meow-7028`, `nature-cat-purr-0762`, `boom-cardboard-box-slam-impact-soft-14139/14140`, `foley-cardboard-box-opening-11685`).

**Stare:** aprobat de Liviu (30.12.2026); programat în Metricool pe șase rețele: sâmbătă, 2.01.2027, 18:30 (Europe/Rome). 500 de cadre, −14,1 LUFS, vârf −3,0 dBFS.

## Texte pentru postare (IT)
**YouTube Shorts, titlu:** Ho chiesto a Claude un mobile per il gatto 🐈‍⬛ #shorts
**Instagram / Facebook:**
Una scala, una cuccia con vista, la lettiera nascosta. E lui? 📦
32 pannelli, tutti progettati da Claude in Ebanist. E il tuo, dove dorme? 👇
(Il gatto, la scatola e il movimento sono un concept. Voce e suoni creati con l'AI.)
#gatto #arredamento #falegnameria #casapiccola
**TikTok:** 32 pannelli progettati per lui. E lui? 📦 Il tuo dove dorme? (Il gatto e il movimento sono un concept. Progettato da Claude in Ebanist. Voce e suoni creati con l'AI) #gatto #gattinero #arredamento #claude
**Threads:** Ho chiesto a Claude un mobile per il gatto: scala, cuccia con vista, lettiera nascosta. Lui ha scelto la scatola 📦 E il tuo? (Il gatto e il movimento sono un concept. Voce e suoni creati con l'AI)
**LinkedIn:** Una libreria a gradini, una cuccia sospesa e la lettiera nascosta: 32 pannelli, progettati da Claude in Ebanist. L'utente finale ha preferito l'imballaggio. Per chi progetta: vi chiedono mobili pensati anche per gli animali? (Il gatto e il movimento sono un concept; voce e suoni creati con l'AI)
**Link (YouTube, Threads, LinkedIn în text; Facebook numai în primul comentariu):** `https://ebanist.com/?utm_source=<rețea>&utm_medium=social&utm_campaign=ep07-cat-house-it`
**Primul comentariu:** Come si chiama il tuo gatto? 🐈‍⬛
