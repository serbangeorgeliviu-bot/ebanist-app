# EP03 — «Si chiude?» (bucătăria care dispare în perete)

17,5 s, 1080×1920, buclă (peretele închis = cadrul 0). Numai italiană, voce, fără muzică.

| Timp | Imagine | Voce |
|---|---|---|
| 0–1,5 | Perete de stejar riflat; ușile pliante se deschid pe o nișă goală | Ho chiesto a Claude di nascondere una cucina intera. |
| 1,5–6,5 | Bucătăria se montează, contor 49 → 108 | Cassetti, fornelli, lavello. |
| 7,4–8,9 | Radiografie, «0 collisioni» | |
| 8,9–10,8 | Bate cineva; plita se stinge | Arrivano gli ospiti! |
| 10,6–13 | Ușile se închid peste coada tigăii | Si chiude? |
| 13–17,5 | Perete gol | Cucina? Quale cucina? / Tu la vorresti a vista, o nascosta? |

**Ce e real:** toate cele 108 panouri vin 1:1 din două proiecte Ebanist (`spec.cjs`: peretele, 49; bucătăria, 59), exportate fără abateri și fără controale roșii. Ușile pliante sunt o funcție a aplicației (D-87).
**Ce e desen:** mișcarea ușilor, plita, chiuveta cu decupajul ei, bateria, decorul. Coada tigăii rămâne la 25 mm în spatele ușilor închise (`scene.py … masoara`).
**De știut dacă întreabă cineva:** deschise, foile ies circa 600 mm în cameră (aplicația o spune: `foldReach`); ventilația, hota și instalațiile nu sunt proiectate aici. Nu se prezintă ca plan de execuție.

```
node export.cjs <geo>
python scene.py <geo> <assets> <cadre> range 0 480 1 720 1280 8
python audio.py <cadre>/events.json <foley> <voce> it <out.wav>
python cut.py <cadre> <out.wav> <fonturi Inter> <out.mp4>
```

Decor: Poly Haven (CC0). Voce: vidIQ. Efecte: Creative Claw (aceleași înregistrări ca la EP01 și EP02). Cadrele, vocea și mp4-ul nu se comit.
**Publicat:** 28.12.2026, 21:11 (ora Italiei), IT, pe YouTube Shorts (QblF1TsIJEE), Instagram, Facebook, TikTok, Threads, LinkedIn; Story pe Instagram și Facebook la 21:25; `utm_campaign=ep03-hidden-kitchen-it`.

## Texte pentru postare (IT, aprobate și publicate)

**YouTube Shorts, titlu:** Ho chiesto a Claude di nascondere una cucina intera 👀 #shorts
**YouTube, descriere:**
108 pannelli, 0 collisioni: una cucina intera dietro quattro ante a libro.
A vista o nascosta? Scrivilo nei commenti 👇
Progettata da Claude in Ebanist: https://ebanist.com/?utm_source=youtube&utm_medium=social&utm_campaign=ep03-hidden-kitchen-it
Il movimento delle ante, gli elettrodomestici e gli oggetti sono un concept.
(voce e suoni creati con l'AI)
#cucina #arredamento #falegnameria #casapiccola #ebanist

**Instagram / Facebook:**
Arrivano gli ospiti. La cucina? Quale cucina? 👀
108 pannelli, 0 collisioni, tutto dietro quattro ante a libro. Progettata da Claude in Ebanist.
Tu la vorresti a vista o nascosta? Scrivilo qui sotto 👇
Il movimento delle ante, gli elettrodomestici e gli oggetti sono un concept.
(voce e suoni creati con l'AI)
#cucina #cucinanascosta #arredamento #interiordesign #falegnameria #casapiccola

**TikTok:** Arrivano gli ospiti… quale cucina? 👀 A vista o nascosta? (voce e suoni creati con l'AI) #cucina #arredamento #casapiccola #falegnameria #claude
**Threads:** Ho chiesto a Claude di nascondere una cucina intera. Poi sono arrivati gli ospiti. A vista o nascosta? (voce e suoni creati con l'AI)
**LinkedIn:**
Una cucina intera che sparisce dietro quattro ante a libro.
108 pannelli progettati da Claude in Ebanist, 0 collisioni nei controlli dell'app. Il movimento delle ante, gli elettrodomestici e gli oggetti sono un concept.
Per chi progetta: i vostri clienti la chiedono a vista o nascosta?
https://ebanist.com/?utm_source=linkedin&utm_medium=social&utm_campaign=ep03-hidden-kitchen-it
(voce e suoni creati con l'AI)

**Primul comentariu:** A vista o nascosta? Io la nasconderei solo quando arrivano gli ospiti 😄 E la prossima volta, cosa facciamo sparire?
