# EP04 — «E le sedie?» (masa pentru 6 ascunsă în perete, 18 m²) — SCENARIU, de aprobat

16 s, 1080×1920, buclă (peretele închis = cadrul 0). Italiană, voce, fără muzică.

| Timp | Imagine | Voce / text |
|---|---|---|
| 0–1,5 | Garsoniera de 18 m², goală; prima laterală intră deja. Titlu pe ecran | Ho chiesto a Claude un tavolo per sei, in diciotto metri quadri. |
| 1,5–6,5 | Peretele se montează, contor real `n / total` | Una libreria, una dispensa, un quadro. |
| 6,5–7,5 | Totul închis. Liniște | Il tavolo? Quale tavolo? |
| 7,5–8,8 | Radiografie: masa stă în picioare în spatele panoului; «0 collisioni» | |
| 8,8–9,8 | Bate cineva la ușă | Siamo in sei! |
| 9,8–12 | Panoul coboară: masă de 1800 × 800, piciorul se deschide | Il tavolo c'è. |
| 12–13 | Masa e pusă, dar nu e niciun scaun. Pauză | E le sedie? |
| 13–14,8 | Ușa înaltă se deschide: șase scaune pliate; ajung la masă | Eccole. |
| 14,8–16 | Totul se strânge la loc → cadrul 0 | Tu quanti ne inviti? |

**De ce asta:** același spațiu mic ca la EP02 (cel mai văzut), o problemă pe care o are oricine și o a doua întrebare târzie, «E le sedie?», care ține omul până la capăt.

**Ce se construiește în Ebanist (real):** peretele de 3400 mm cu biblioteci, corp înalt pentru scaune, nișa mesei și blatul. Clipul se face numai dacă toate controalele ies verzi.
**Ce rămâne concept (se scrie în postare):** rabatarea mesei, piciorul, scaunele pliante, decorul.
**Cote de pornire, de verificat la construcție:** masa e prinsă de latura scurtă, la 740 mm; ridicată ajunge la 2540 mm (tavanul e la 2640). La 1800 mm revin 600 mm de om, trei pe fiecare parte. Corpul scaunelor: circa 600 × 450 mm, grosimea unui scaun pliat e o estimare.

**Cost estimat:** voce circa 14 credite vidIQ; două efecte noi (scaune, farfurii) circa 4 credite Creative Claw. Restul efectelor există. Randarea se face local, fără credite.
**Postare propusă:** sâmbătă, 2.01.2027.

## Construit (29.12.2026)

17,6 s (528 de cadre), buclă: la sfârșit totul se strânge, peretele se desface în lateral și rămâne camera goală din cadrul 0.

| Timp | Imagine | Voce |
|---|---|---|
| 0–6,6 | Camera goală, peretele se montează, contor până la 52 | Ho chiesto a Claude un tavolo per sei, in diciotto metri quadri. / Una libreria, una dispensa, un quadro. |
| 6,9–8,9 | Peretele închis, apoi radiografie, «0 collisioni» | Il tavolo? Quale tavolo? |
| 9–10,6 | Bătăi la ușă | Siamo in sei! |
| 10–12,4 | „Tabloul” coboară: e masa, iar rama lui e piciorul; farfuriile vin din nișă | Il tavolo c'è. |
| 12,5–13,7 | Masa pusă, niciun scaun | E le sedie? |
| 13,1–14,9 | Dulapul se deschide, șase scaune pliante vin la masă | Eccole! |
| 15–17,6 | Masa cu șase locuri, apoi totul înapoi | Tu, quanti ne inviti? |

**Real:** 52 de panouri din două proiecte Ebanist (`spec.cjs`: peretele de 3400 × 2620, 51; blatul 1800 × 800 × 40, 1), fără controale roșii și fără probleme de cameră.
**Desen:** balamaua mesei, piciorul, tabloul, scaunele pliante, deschiderea ușii, decorul. `fold.py` arată numai că piesele mecanismului nu se ating (0–90°, la 0,25°); prinderea și greutatea mesei nu sunt calculate. Nu e plan de execuție.

```
node export.cjs <geo>                       # proiectele + controalele; python quadro.py <geo>/quadro.png = tabloul
python fold.py                              # cursa mesei, piciorul, scaunele
python scene.py <geo> <assets> <cadre> range 0 528 1 720 1280 8
python audio.py <cadre>/events.json <foley> <voce> it <out.wav>
python cut.py <cadre> <out.wav> <fonturi Inter> <out.mp4>
```

**Stare:** programat în Metricool pentru sâmbătă, 2.01.2027, 18:30 (Europe/Rome), pe șase rețele (id 492856891–492857800).

## Texte pentru postare (IT)
**YouTube Shorts, titlu:** Ho chiesto a Claude un tavolo per sei in 18 m² 👀 #shorts
**Instagram / Facebook:**
Quel quadro non è un quadro. È il tavolo per sei 🍽️
18 m², 52 pannelli, tutti progettati da Claude in Ebanist. Tu quanti ne inviti? 👇
Il tavolo ribaltabile, le sedie e gli oggetti sono un concept. (voce e suoni creati con l'AI)
#monolocale #arredamento #falegnameria #casapiccola
**TikTok:** Quel quadro non è un quadro 👀 Tu quanti ne inviti? (Il tavolo ribaltabile e le sedie sono un concept. Progettato da Claude in Ebanist. Voce e suoni creati con l'AI) #monolocale #arredamento #falegnameria #claude
**Threads:** Ho chiesto a Claude un tavolo per sei in 18 m². L'ha nascosto dietro un quadro 👀 Tu quanti ne inviti? (Il tavolo ribaltabile e le sedie sono un concept. Voce e suoni creati con l'AI)
**LinkedIn:** Un monolocale di 18 m², una parete di 3,4 metri, un tavolo per sei che sparisce: 52 pannelli progettati da Claude in Ebanist. Il ribaltamento del tavolo, le sedie e gli oggetti sono un concept. Per chi progetta: come risolvete il tavolo nei monolocali? (voce e suoni creati con l'AI)
**Link (YouTube, Threads, LinkedIn în text; Facebook numai în primul comentariu, recomandarea Facebook din 29.12.2026):** `https://ebanist.com/?utm_source=<rețea>&utm_medium=social&utm_campaign=ep04-hidden-table-it`
**Primul comentariu:** Noi siamo in sei. E da te, quanti ci stanno a tavola? 😄
