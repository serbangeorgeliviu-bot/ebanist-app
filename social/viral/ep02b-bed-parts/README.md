# EP02b — «Il letto nascosto, pezzo per pezzo» (15,5 s, 1080×1920, italiană)

Continuarea EP02: același proiect, desfăcut în aplicația reală. Numai text pe ecran și efecte din lemn; fără voce, fără muzică.

| Timp | Imagine | Text |
|---|---|---|
| 0–1,75 | EP02: patul coboară (încetinit) | Il letto nascosto, pezzo per pezzo. |
| 1,75–4,5 | Aplicația: camera, ușile se deschid | La parete: 76 pezzi |
| 4,5–7,5 | A2 Libreria, vedere explodată + numere | Una libreria: 11 pezzi |
| 7,5–10,5 | C1 Cassone letto, la fel | Il letto: 6 pezzi |
| 10,5–13 | Planul de tăiere | 76 pezzi in 7 pannelli |
| 13–15,5 | EP02: patul jos, lumina se stinge | Cosa nascondiamo la prossima volta? |

Cifrele sunt cele din aplicație: peretele 76 + patul 6 + blatul 1 = 83. Cei 7 pannelli sunt numai pentru perete. Mecanismul de rabatare rămâne un concept (vezi EP02).

```
node social/viral/ep02-hidden-bed/export.cjs <geo>
node social/viral/ep02b-bed-parts/prep.cjs <geo>
node social/viral/ep02b-bed-parts/gen.cjs <sc.json>
node social/house/render/scene-rec.cjs <sc.json> 9x16 a_room,b_book,c_bed,d_nest <app>     # câte un proces pe scenă
python social/viral/ep02b-bed-parts/cut.py <ep02it.mp4> <app> <foley> <out.mp4> [secunde de probă]
```

**Stare:** aprobat de Liviu; programat în Metricool pentru 30.12.2026, 18:30 (Europe/Rome), pe șase rețele. Clip înlocuit pe 30.12 cu varianta corectă, 7 pannelli (D-328).

## Texte pentru postare (propuse)
**YouTube, titlu:** Il letto nascosto, pezzo per pezzo 🛏️ #shorts
**Instagram / Facebook / TikTok:** Ecco cosa c'è dentro la parete del letto nascosto: 83 pezzi, tutti progettati da Claude in Ebanist. Cosa nascondiamo la prossima volta? 👇 (Il meccanismo del letto è un concept. Suoni creati con l'AI.) #lettoascomparsa #monolocale #falegnameria #arredamento
**Link (Facebook, YouTube, Threads, LinkedIn):** `https://ebanist.com/?utm_source=<rețea>&utm_medium=social&utm_campaign=ep02b-bed-parts-it`
