# EP02 — «Will it spill?» (patul care iese din perete, 18 m²)

16 s, 1080×1920, buclă (lumina se stinge → cadrul 0). EN și IT, voce, fără muzică.

| Timp | Imagine | Voce EN |
|---|---|---|
| 0–1,5 | Garsoniera goală, 3,4 × 5,3 m; patul se ridică | I asked Claude to fit a bedroom into eighteen square metres. |
| 1,2–7,4 | Peretele se montează, contor 6 → 83 | A wardrobe, a library, a desk. |
| 7,9 | Cana ajunge pe birou | But I left my coffee on the desk. |
| 8,6–10,6 | Radiografie, «0 collisions» | |
| 11,3–14 | Patul coboară peste birou | Will it spill? |
| 14–15,8 | Patul e jos, cana e sub el, neatinsă | Not a drop. / Good night. |

**Ce e real:** toate cele 83 de panouri vin 1:1 din două proiecte Ebanist (`spec.cjs`: peretele, 76; cutia patului + blatul, 7), exportate fără abateri și fără controale roșii.
**Ce e desen:** rabatarea (ax, brațe, suporți, picioare), salteaua, decorul. Ebanist nu are pat rabatabil ca funcție; cotele mecanismului sunt ale clipului, neverificate de un producător. `fold.py` arată numai că piesele nu se ating pe toată cursa (0–90°, la 0,25°; lateral, 2 mm joc) și că blatul rămâne orizontal. Nu se prezintă ca produs de cumpărat sau ca plan de execuție.

```
node export.cjs <geo>                       # proiectele + controalele
python fold.py                              # cursa patului
python scene.py <geo> <assets> <geo> still 216 <geo>/ecran.png 800 520 24   # imaginea de pe laptop
python scene.py <geo> <assets> <cadre> range 0 480 1 720 1280 8
python audio.py <cadre>/events.json <foley> <voce> en|it <out.wav>
LANG_CLIP=en|it python cut.py <cadre> <out.wav> <fonturi Inter> <out.mp4>
```

Decor: Poly Haven (CC0). Voci: vidIQ. Efecte: Creative Claw. Cadrele, vocile și mp4-urile nu se comit.

**Publicat:** 27.12.2026, IT 16:34 și EN 16:37 (ora Italiei), pe Instagram, TikTok, Facebook, Threads, LinkedIn, YouTube Shorts + Story IG/FB; `utm_campaign=ep02-hidden-bed-it|en`.
**De reținut:** un obiect care intră în scenă pornește din afara cadrului; un salt mare între două cadre se caută automat înainte de trimitere.
