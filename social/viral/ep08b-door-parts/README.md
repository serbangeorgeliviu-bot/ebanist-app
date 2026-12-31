# EP08b — «Diviso in due, pezzo per pezzo» (15,9 s, 1080×1920, italiană)

Continuarea EP08: proiectul real al celor două module, deschis în aplicație. Text pe ecran, efecte din lemn; fără voce, fără muzică, fără credite.

| Timp | Imagine | Text |
|---|---|---|
| 0–2,4 | EP08: dulapul întreg se lovește de toc | Diviso in due, pezzo per pezzo. |
| 2,4–4,2 | Aplicația: dulapul în cameră | Il progetto: 26 pezzi |
| 4,2–7,1 | M1 Appenderia, vedere explodată + numere | Modulo 1: 10 pezzi |
| 7,1–10 | M2 Ripiani, la fel | Modulo 2: 16 pezzi |
| 10–12,3 | Planul de tăiere | 26 pezzi in 6 pannelli |
| 12,3–15,9 | EP08: modulul trece culcat, apoi dulapul deschis | Così passa dalla porta. |

Cifrele sunt cele din aplicație (4 plăci de stejar + 2 verzi).

```
node social/viral/ep08-five-cm/export.cjs <geo>
node social/viral/ep08b-door-parts/gen.cjs <geo> <sc.json>
node social/house/render/scene-rec.cjs <sc.json> 9x16 a_camera,b_m1,c_m2,d_nest <app>     (câte una, 1–3 minute fiecare)
python social/viral/ep08b-door-parts/cut.py <cadrele EP08> <app> <foley> <out.mp4> [secunde de probă]
```

**Stare:** aprobat de Liviu; programat în Metricool pentru marți, 5.01.2027, 18:30 (Europe/Rome), pe șase rețele.

## Texte pentru postare (IT)
**YouTube Shorts, titlu:** Un armadio diviso in due: 26 pezzi, 6 pannelli 🪚 #shorts
**Instagram / Facebook:** Ecco come passa dalla porta: due moduli, 26 pezzi, 6 pannelli. 🪚 Il progetto è di Claude, aperto in Ebanist. Tu l'avresti diviso così? 👇 (La stanza e il gatto sono un concept. Suoni creati con l'AI.) #armadio #falegnameria #arredamento #falegname
**TikTok:** L'armadio che non passava, pezzo per pezzo: 26 pezzi, 6 pannelli 🪚 Tu l'avresti diviso così? (La stanza e il gatto sono un concept. Progettato da Claude in Ebanist. Suoni creati con l'AI) #armadio #falegname #arredamento #claude
**Threads / LinkedIn:** L'armadio che non passava dalla porta, pezzo per pezzo: due moduli, 26 pezzi, 6 pannelli. Il progetto è di Claude, aperto in Ebanist. Voi l'avreste diviso così? (La stanza e il gatto sono un concept. Suoni creati con l'AI)
**Link:** `https://ebanist.com/?utm_source=<rețea>&utm_medium=social&utm_campaign=ep08b-door-parts-it` (Facebook numai în primul comentariu)
**Primo commento:** Meglio in due moduli o montato sul posto? 👇
