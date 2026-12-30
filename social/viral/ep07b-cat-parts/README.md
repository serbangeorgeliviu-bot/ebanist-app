# EP07b — «La casa del gatto, pezzo per pezzo» (15,9 s, 1080×1920, italiană)

Continuarea EP07: proiectul real, deschis în aplicație. Text pe ecran, efecte din lemn, cutia și torsul pisicii; fără voce, fără muzică, fără credite.

| Timp | Imagine | Text |
|---|---|---|
| 0–2 | EP07: piesele se montează | La casa del gatto, pezzo per pezzo. |
| 2–3,7 | Aplicația: toată mobila în cameră | Il progetto: 32 pezzi |
| 3,7–6,4 | M1, vedere explodată + numere | La lettiera: 6 pezzi |
| 6,4–9,1 | M4, la fel | Il gradino alto: 8 pezzi |
| 9,1–11 | M5, la fel | La cuccia: 5 pezzi |
| 11–13,2 | Planul de tăiere | 32 pezzi in 3 pannelli |
| 13,2–15,9 | EP07: pisica sare în cutie | Lui preferisce la scatola. |

Cifrele sunt cele din aplicație (2 plăci de stejar + 1 verde). **Aplicația afișează 4:** rândul «Lavorazione — rigatura anta» (frezare pe ușa deja tăiată) e pus de planul de tăiere pe o placă a lui; de aceea scena pornește de sub contor. `module` din `gen.cjs` cere numele ÎNTREG al corpului; un nume necunoscut arată, fără eroare, primul corp.

```
node social/viral/ep07-cat-house/export.cjs <geo>
node social/viral/ep07b-cat-parts/gen.cjs <geo> <sc.json>
node social/house/render/scene-rec.cjs <sc.json> 9x16 a_casa,b_m1,c_m4,e_m5,d_nest <app>
python social/viral/ep07b-cat-parts/cut.py <cadrele EP07> <app> <foley> <out.mp4> [secunde de probă]
```

**Stare:** montat; trimis lui Liviu, de aprobat. Propunere: duminică, 3.01.2027, 18:30 (Europe/Rome).

## Texte pentru postare
**YouTube, titlu:** La casa del gatto, pezzo per pezzo 🐈‍⬛ #shorts
**Instagram / Facebook / TikTok:** Ecco com'è fatta la casa del gatto: 32 pezzi in 3 pannelli, tutti progettati da Claude in Ebanist. Scala, cuccia o lettiera nascosta: cosa ti serve di più? 👇 (Il gatto, la scatola e il movimento sono un concept. Suoni creati con l'AI.) #gatto #arredamento #falegnameria #casapiccola
**Link (YouTube, Threads, LinkedIn în text; Facebook numai în primul comentariu):** `https://ebanist.com/?utm_source=<rețea>&utm_medium=social&utm_campaign=ep07b-cat-parts-it`
**Primul comentariu:** Quanti gatti hai in casa? 🐾
