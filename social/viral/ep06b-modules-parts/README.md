# EP06b — «Un mobile, quattro case, pezzo per pezzo» (15 s, 1080×1920, italiană)

Continuarea EP06: cele patru proiecte reale, deschise în aplicație. Text pe ecran și efecte din lemn; fără voce, fără muzică, fără credite.

| Timp | Imagine | Text |
|---|---|---|
| 0–1,8 | EP06: modulele se mută din Milano în Torino | Un mobile, quattro case. Pezzo per pezzo. |
| 1,8–5,4 | Aplicația: cele patru camere, pe rând | Milano 44 pezzi / Torino gli stessi 44 / Roma gli stessi + il piano / Napoli gli stessi 44 |
| 5,4–8,1 | M5, vedere explodată + numere | Modulo basso: 8 pezzi |
| 8,1–10,8 | M1, la fel | Modulo alto: 8 pezzi |
| 10,8–13 | Planul de tăiere | 44 pezzi in 3 pannelli |
| 13–15,4 | EP06: modulele se desfac | Milano, Torino, Roma o Napoli? |

Cifrele sunt cele din aplicație (2 plăci de stejar + 1 verde, fără blatul de la Roma).

```
node social/viral/ep06-six-modules/export.cjs <geo>
node social/viral/ep06b-modules-parts/gen.cjs <geo> <sc.json>
node social/house/render/scene-rec.cjs <sc.json> 9x16 a_libreria,a_tv,a_scrivania,a_ingresso,b_m5,c_m1,d_nest <app>
python social/viral/ep06b-modules-parts/cut.py <cadrele EP06> <app> <foley> <out.mp4> [secunde de probă]
```

**Stare:** aprobat de Liviu (30.12.2026); programat în Metricool pe șase rețele: sâmbătă, 9.01.2027, 12:30 (Europe/Rome). Primul comentariu: «Quanti traslochi hai fatto finora? 📦».

## Texte pentru postare
**YouTube, titlu:** Un mobile, quattro case, pezzo per pezzo 👀 #shorts
**Instagram / Facebook / TikTok:** Stessi 6 moduli, stessi 44 pezzi, quattro case diverse: tutto progettato da Claude in Ebanist. Tu quale scegli: Milano, Torino, Roma o Napoli? 👇 (Per la scrivania si aggiunge un piano. Il trasloco e gli oggetti sono un concept. Suoni creati con l'AI.) #trasloco #arredamento #falegnameria #casapiccola
**Link (YouTube, Threads, LinkedIn în text; Facebook numai în primul comentariu):** `https://ebanist.com/?utm_source=<rețea>&utm_medium=social&utm_campaign=ep06b-modules-parts-it`
