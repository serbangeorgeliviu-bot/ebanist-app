# EP05 — «Sotto la scala» (16,5 s, 1080×1920, italiană, voce, fără muzică)

| Timp | Imagine | Voce / text |
|---|---|---|
| 0–0,6 | Spațiul de sub scară, plin de lucruri adunate; pleacă din cadru | Ho chiesto a Claude di usare lo spazio sotto la scala. |
| 0,6–5 | Cinci module se montează, contor real `n / 35` | |
| 5–6,2 | Peretele închis | |
| 6,3–10,9 | Modulele ies pe rând | Cappotti. Dispensa. Scarpe. Attrezzi. |
| 11–12,2 | Modulul cel mai mic, încă închis; laterala lui coboară ca o rampă | E l'ultimo? |
| 12,4–14 | Iese robotul de aspirat | È casa sua! |
| 14,2–16,5 | Robotul se întoarce, totul e închis | Tu cosa ci metteresti? |

**Real:** cele 35 de panouri vin 1:1 din proiectul Ebanist (`spec.cjs`): 5 corpuri cu tavanul pe pantă (D-86, axa z), rotite la 90°, 0 controale roșii, 300 de operații. Pentru fiecare corp, aplicația avertizează că găurirea îmbinărilor de pe pantă nu se generează (`opsSlope`).
**Desen (se spune în postare):** ieșirea modulelor pe role, rampa, robotul, scara, obiectele. Greutatea și ghidajele modulelor nu sunt proiectate; nu e plan de execuție.
**De știut:** înălțimile trebuie date în milimetri întregi; cu zecimale, controalele C-H și A2 ies roșii.

```
node export.cjs <geo>
python scene.py <geo> <assets> <cadre> range 0 495 1 720 1280 8
python audio.py <cadre>/events.json <foley> <voce> it <out.wav>
python cut.py <cadre> <out.wav> <fonturi Inter> <out.mp4>
```
Decor: Poly Haven (CC0). Voce: vidIQ, „Marco”. Efecte: Creative Claw (cele vechi + `roll`, `robot`).

**Stare:** aprobat de Liviu; programat în Metricool pentru 29.12.2026, 18:55 (Europe/Rome), pe Instagram, Facebook, YouTube, TikTok, Threads, LinkedIn.

## Texte pentru postare (IT)
**YouTube Shorts, titlu:** Ho chiesto a Claude di usare lo spazio sotto la scala 👀 #shorts
**Instagram / Facebook:**
Cappotti, dispensa, scarpe, attrezzi… e l'ultimo modulo ha già un inquilino 🤖
35 pannelli, tutti progettati da Claude in Ebanist. Tu cosa ci metteresti? 👇
Il movimento dei moduli, la scala e gli oggetti sono un concept. (voce e suoni creati con l'AI)
#sottoscala #arredamento #falegnameria #casapiccola
**TikTok:** Sotto la scala c'è posto per tutti. Anche per lui 🤖 Tu cosa ci metteresti? (Il movimento dei moduli è un concept. Voce e suoni creati con l'AI) #sottoscala #arredamento #falegnameria #claude
**Threads:** Ho chiesto a Claude di usare lo spazio sotto la scala. L'ultimo modulo ha già un inquilino 🤖 Tu cosa ci metteresti? (Il movimento dei moduli è un concept. Voce e suoni creati con l'AI)
**LinkedIn:** Un sottoscala, cinque moduli estraibili con il cielo inclinato, 35 pannelli: progettato da Claude in Ebanist. Il movimento dei moduli, la scala e gli oggetti sono un concept. Per chi progetta: cosa vi chiedono più spesso sotto la scala? (voce e suoni creati con l'AI)
**Link (YouTube, Facebook, LinkedIn):** `https://ebanist.com/?utm_source=<rețea>&utm_medium=social&utm_campaign=ep05-under-stairs-it`
**Primul comentariu:** Il robot ha già scelto il suo. E tu, cosa ci metteresti sotto la scala? 😄
