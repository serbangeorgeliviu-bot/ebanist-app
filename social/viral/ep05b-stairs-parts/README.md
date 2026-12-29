# EP05b — «Sotto la scala, pezzo per pezzo» (15,5 s, 1080×1920, italiană)

Continuarea EP05: același proiect, desfăcut în aplicația reală. Text pe ecran și efecte din lemn; fără voce, fără muzică.

| Timp | Imagine | Text |
|---|---|---|
| 0–1,8 | EP05: iese dispensa (încetinit) | Sotto la scala, pezzo per pezzo. |
| 1,8–4,5 | Aplicația: cele cinci module în cameră | 5 moduli, 35 pezzi |
| 4,5–7,5 | M4 Dispensa, vedere explodată + numere | La dispensa: 9 pezzi |
| 7,5–10,5 | M1 Robot, la fel | La casa del robot: 5 pezzi |
| 10,5–13 | Planul de tăiere | 35 pezzi in 6 pannelli |
| 13–15,5 | EP05: robotul intră, clapeta se închide | Quale modulo vorresti a casa tua? |

Cifrele sunt cele din aplicație. Ieșirea modulelor, rampa, robotul, scara și obiectele rămân concept; găurile îmbinărilor de pe pantă nu se generează (vezi EP05).

```
node social/viral/ep05-under-stairs/export.cjs <geo>
node social/viral/ep05b-stairs-parts/gen.cjs <geo> <sc.json>
node social/house/render/scene-rec.cjs <sc.json> 9x16 a_room,b_disp,c_robot,d_nest <app>     # câte un proces pe scenă
python social/viral/ep05b-stairs-parts/cut.py <cadrele EP05> <app> <foley> <out.mp4> [secunde de probă]
```

**Stare:** aprobat de Liviu; programat în Metricool pentru 31.12.2026, 12:30 (Europe/Rome), pe șase rețele.

## Texte pentru postare
**YouTube, titlu:** Sotto la scala, pezzo per pezzo 👀 #shorts
**Instagram / Facebook / TikTok:** Ecco cosa c'è dentro il sottoscala: 5 moduli, 35 pezzi, tutti progettati da Claude in Ebanist. Quale modulo vorresti a casa tua? 👇 (Il movimento dei moduli, la scala e gli oggetti sono un concept. Suoni creati con l'AI.) #sottoscala #arredamento #falegnameria #casapiccola
**Link (Facebook, YouTube, Threads, LinkedIn):** `https://ebanist.com/?utm_source=<rețea>&utm_medium=social&utm_campaign=ep05b-stairs-parts-it`
