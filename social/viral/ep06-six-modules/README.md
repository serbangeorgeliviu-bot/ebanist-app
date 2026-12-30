# EP06 — «Un mobile che trasloca con te» (17,2 s, 1080×1920, italiană, voce, fără muzică, buclă)

| Timp | Imagine | Voce / text |
|---|---|---|
| 0–3,3 | Camera goală cu o pisică; șase module se montează, contor `n / 44` | Ho chiesto a Claude un mobile che trasloca con te. |
| 3,4–5 | Casa 1 | Milano: libreria. |
| 5–7,7 | Modulele se mută, o linie schimbă pereții și podeaua; casa 2 | Torino: parete TV. |
| 7,7–10,5 | Casa 3, cu blatul în plus | Roma: scrivania. |
| 10,5–13,2 | Casa 4 | Napoli: ingresso. |
| 13,2–15,5 | Modulele se desfac în cele 44 de piese | E sono sempre gli stessi sei moduli. |
| 15,6–17,2 | Totul pleacă, rămâne camera goală cu pisica | Tu, quale faresti? |

**Real:** patru proiecte Ebanist (`spec.cjs`), 0 controale roșii, 0 probleme de cameră; `export.cjs` verifică la 0,1 mm că cele 44 de piese ale modulelor sunt identice în toate patru. Niciun modul nu e rotit sau modificat. La Roma se adaugă o piesă: blatul de 2340 × 600.
**Desen (se spune în postare):** mutarea modulelor (`moves.py`: zero atingeri între module, la 0,1 cadre), camerele, obiectele. Prinderea dintre module și de perete nu e proiectată; nu e plan de execuție.
**Detaliu pentru comentarii:** pisica e ascunsă în fiecare casă, iar planta crește de la o casă la alta.

```
node export.cjs <geo>            # + quadro.png din EP04 (imaginea de pe televizor)
python moves.py                  # moves.json
python scene.py <geo> <assets> <cadre> range 0 516 1 720 1280 8
python audio.py <cadre>/events.json <foley> <voce> it <out.wav>
GAIN=1.05 python cut.py <cadre> <out.wav> <fonturi Inter> <out.mp4>
ffmpeg -i <out.mp4> -c:v copy -af volume=-1dB -c:a aac -b:a 192k -movflags +faststart <final.mp4>   # −14 LUFS
```
Decor: Poly Haven (CC0). Voce: vidIQ, „Marco” (14 credite). Efecte: cele de la EP04, niciunul nou.

**Stare:** aprobat de Liviu (30.12.2026); programat în Metricool pe șase rețele: vineri, 1.01.2027, 18:30 (Europe/Rome).

## Texte pentru postare (IT)
**YouTube Shorts, titlu:** Ho chiesto a Claude un mobile che trasloca con te 📦 #shorts
**Instagram / Facebook:**
Cambi casa? Lui viene con te 📦
Sei moduli, 44 pezzi, quattro case: libreria, parete TV, scrivania, ingresso. Tutto progettato da Claude in Ebanist. Tu quale faresti? 👇
(Per la scrivania si aggiunge un piano. Il trasloco, le case e gli oggetti sono un concept. Voce e suoni creati con l'AI.)
#trasloco #arredamento #falegnameria #casapiccola
**TikTok:** Cambi casa? Lui viene con te 📦 Tu quale faresti? (Il trasloco e gli oggetti sono un concept. Progettato da Claude in Ebanist. Voce e suoni creati con l'AI) #trasloco #arredamento #falegnameria #claude
**Threads:** Ho chiesto a Claude un mobile che trasloca con te. Sei moduli, quattro case 📦 Tu quale faresti? (Il trasloco e gli oggetti sono un concept. Voce e suoni creati con l'AI)
**LinkedIn:** Sei moduli, 44 pezzi, quattro configurazioni: libreria, parete TV, scrivania e ingresso, con la stessa lista di taglio. Progettato da Claude in Ebanist. Per la scrivania si aggiunge un piano; il trasloco e gli oggetti sono un concept. Per chi progetta: i clienti vi chiedono mobili che possano cambiare casa? (voce e suoni creati con l'AI)
**Link (YouTube, Threads, LinkedIn în text; Facebook numai în primul comentariu):** `https://ebanist.com/?utm_source=<rețea>&utm_medium=social&utm_campaign=ep06-six-modules-it`
**Primul comentariu:** Il gatto è in tutte e quattro le case. L'hai trovato? 🐈‍⬛
