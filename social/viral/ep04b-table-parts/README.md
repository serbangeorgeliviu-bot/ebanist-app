# EP04b — «Il tavolo nascosto, pezzo per pezzo» (15,5 s, 1080×1920, italiană)

Continuarea EP04: peretele din același proiect, desfăcut în aplicația reală. Text pe ecran și efecte din lemn; fără voce, fără muzică.

| Timp | Imagine | Text |
|---|---|---|
| 0–1,8 | EP04: tabloul coboară și devine masă (încetinit) | Il tavolo nascosto, pezzo per pezzo. |
| 1,8–4,5 | Aplicația: cele cinci module în cameră | 5 moduli, 51 pezzi + il tavolo |
| 4,5–7,5 | A3 Nicchia tavolo, vedere explodată + numere | Dietro il quadro: 11 pezzi |
| 7,5–10,5 | A1 Sedie, la fel | L'armadio delle sedie: 8 pezzi |
| 10,5–13 | Planul de tăiere | 51 pezzi in 7 pannelli |
| 13–15,5 | EP04: scaunele vin la masă | Tu cosa nasconderesti? |

Cifrele sunt cele din aplicație, pentru proiectul peretelui; blatul mesei (o piesă) e al doilea proiect și nu apare în scenele din aplicație. Masa rabatabilă, piciorul, scaunele, tabloul și decorul rămân concept.

```
node social/viral/ep04-hidden-table/export.cjs <geo>
node social/viral/ep04b-table-parts/gen.cjs <geo> <sc.json>
node social/house/render/scene-rec.cjs <sc.json> 9x16 a_room,b_nicchia,c_sedie,d_nest <app>     # câte un proces pe scenă
python social/viral/ep04b-table-parts/cut.py <cadrele EP04> <app> <foley> <out.mp4> [secunde de probă]
```

**Stare:** programat în Metricool pentru vineri, 1.01.2027, 12:30 (Europe/Rome), pe șase rețele (mutat din 4.01). Clip înlocuit pe 30.12 cu varianta corectă, 7 pannelli (D-328).

## Texte pentru postare
**YouTube, titlu:** Il tavolo nascosto, pezzo per pezzo 👀 #shorts
**Instagram / Facebook / TikTok:** Ecco cosa c'è dietro il quadro: 5 moduli, 51 pezzi più il tavolo, tutti progettati da Claude in Ebanist. Tu cosa nasconderesti? 👇 (Il tavolo ribaltabile, le sedie e gli oggetti sono un concept. Suoni creati con l'AI.) #monolocale #arredamento #falegnameria #casapiccola
**Link (YouTube, Threads, LinkedIn în text; Facebook numai în primul comentariu):** `https://ebanist.com/?utm_source=<rețea>&utm_medium=social&utm_campaign=ep04b-table-parts-it`
