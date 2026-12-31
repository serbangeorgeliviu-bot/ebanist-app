# EP08 — «Da me siamo in undici» (masa de 6 devine de 12, 18 m²) — SCENARIU, de aprobat

Continuarea EP04, pornită de la un comentariu de pe YouTube («Da me quando faccio pranzi famigliari siamo in 11»). Ideea mecanismului (două panouri cu balama la mijloc) e a lui Liviu. Circa 17 s, 1080×1920, italiană, voce, fără muzică.

| Timp | Imagine | Voce |
|---|---|---|
| 0–2 | Masa din EP04, pusă pentru șase; comentariul apare pe ecran, fără nume | «Da me siamo in undici.» |
| 2–3,5 | Bătăi la ușă; numărul de pe ecran urcă 6 → 11 | Undici?! |
| 3,5–5,5 | Masa de 6, scaunele pleacă de lângă ea. Pauză | Il tavolo da sei non basta. |
| 5,5–8,5 | Foaia de sus se ridică, trece pe sub tavan și coboară; picioarele se deschid; **poc** | Allora si apre. |
| 8,5–10 | Vedere în lungul mesei: 3,6 metri | Tre metri e sessanta. |
| 10–13 | Se deschide al doilea dulap; douăsprezece scaune vin la masă, contor până la 12 | E le sedie? Dodici. |
| 13–15 | Masa pusă; un singur scaun rămâne liber | Undici… e un posto libero. |
| 15–17 | Totul se strânge la loc în perete | Tu chi inviti? |

## Construit și verificat (31.12.2026)
**Real, în Ebanist** (`spec.cjs`, `export.cjs`): peretele de 3400 × 2620, 49 de panouri, și cele două foi de 1800 × 780 × 27 (stejar, din catalog): 51 în total, fără controale roșii și fără probleme de cameră. Față de EP04: nișa are 360 mm adâncime în loc de 400, iar A5 e oglinda lui A1, pentru încă șase scaune.
**Concept, se scrie în postare:** rabatarea, balamaua dintre foi, picioarele, scaunele, decorul.
**Mișcarea** (`fold.py`, la 0,25°): nicio atingere. Foaia trece la 92 mm de tavan (fără lustră deasupra); rămân 1240 mm la capătul mesei; ambele foi ies la același nivel.
**Numai estimat:** o foaie are circa 26 kg (stejar, 700 kg/m³). Balamaua, prinderea în perete și rezistența nu sunt calculate. Nu e plan de execuție.

```
node export.cjs <geo>          # proiectele + controalele
python fold.py                 # mișcarea
python plansa.py <out.svg>     # planșa celor patru pași
```

**Stare:** scenariul așteaptă aprobarea lui Liviu; nimic randat, nimic programat. Răspunsul la comentariu e publicat (31.12.2026) și promite masa de 12.

## Publicat
**YouTube Shorts, 31.12.2026, 21:11 (Europe/Rome):** https://youtube.com/shorts/2Cen7Jqsf7k, public, prin Metricool; numai YouTube. Această secțiune înlocuiește orice stare anterioară din fișier.
**Titlu:** „Da me siamo in 11”: il tavolo da 6 diventa da 12
**Descriere:** Ce l'avete scritto nei commenti: a pranzo siete in 11. Allora il tavolo nascosto nella parete si apre in due: 3,60 m, 12 sedie e un posto libero. Mobile progettato da Claude in Ebanist; il movimento del tavolo è un concept. Voce e suoni creati con l'AI. + `https://ebanist.com/?utm_source=youtube&utm_medium=social&utm_campaign=ep08-table-for-twelve-it`
**Randare:** 540 de cadre, 720×1280, 8 mostre, pe CPU, în două procese (≈70 min); montaj 1080×1920, −15 LUFS. Locul liber: al cincilea pe dreapta. Voce: Marco (vidIQ).
