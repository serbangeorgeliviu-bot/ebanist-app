# Metaprompt — Seturi de mobilier de lux în Ebanist (v1, 20.12.2026)

Pentru o sesiune Claude Code deschisă pe `ebanist-app` + `ebanist-hq`. Răspunde în română, concis, livrabile complete. Citește întâi `ebanist-hq/CLAUDE.md`, `app/demo/README.md` (ce face și ce NU face aplicația) și `social/Metaprompt-Clipuri-Virale-v1.md`.

## 0. Scop
Seturi de mobilier **foarte elaborate, de lux**, construite **numai prin căile aplicației**, ca materie primă pentru clipuri virale (public larg, nu meseriași). Un set = o cameră întreagă, coerentă, cu tot ce trebuie: corpuri, materiale Egger din catalog, LED, feronerie, lambriu, oglinzi, sertare soft-close. Fiecare set trece de auditul aplicației și are distincă, deviz și fișe reale, deci ce se vede în clip se poate și produce.

## 1. Regula de aur
Nicio piesă scrisă de mână, nicio cotă inventată, niciun cod de decor din memorie. Setul e **dată** (`social/lux/specs/<set>.cjs`), construit de `SC.build` (`tools/showcase/inpage.js`) prin `generateInto` / `layout()` / `wtApply`. Dacă ceva nu iese, se schimbă specificația sau se spune sincer că aplicația nu poate încă; nu se falsifică.

## 2. Procedură (în ordine)
1. **Concept** (1 paragraf): camera, dimensiunile, povestea („dressing de designer", „baie de hotel"), 3 materiale maximum + un accent metalic sau de piatră, ce emoție dă.
2. **Materiale numai din catalog:** `app/data/materials-egger.json` (109 decoruri; familii: `legno`, `pietra`, `metallo`, `tessuto`, `cemento`, `tinta_unita`). Folosești `id`-ul exact (ex. `egger_f812_st9_18` = White Levanto Marble, `egger_f527_st20_18` = Golden Brushed Metal, `egger_h1714_st19_18` = Lincoln Walnut, `egger_f037_st76_18` = Taormina Travertine, `egger_f206_st9_18` = Black Pietra Grigia). Grosimea vine din material (D-41); nu scrii niciun `18`.
3. **Specificația:** model = `social/lux/specs/bagno-lux.cjs` (o fabrică cu 5 palete) și `dressing-lux.cjs`. Câmpuri care contează: `survey` (pereți + înălțimi), `defaults`, `bodies[{cfg, at:{wall, from, off, lift}}]`. `off` = distanța față de perete (lambriul stă la 0; tot ce e în fața lui, `off: 40`).
4. **Construcție + audit:** `node social/lux/lux-build.cjs <set> [paleta]`. Ținta: `auditBlocking: 0`, `bad: []`, `roomIssues: []`, `buildRanges: []`. Rezultatul e în `vid-lux/<set>.proj.json` (ignorat de git).
5. **Cadre gratuite din aplicație:** `W=1080 H=1920 node social/lux/lux-still.cjs <set> '[{"n":"hero","yaw":-.3,"pitch":.1,"zoom":1.45,"led":true}]'`. **Scriptul face încălzirea texturilor** (3 capturi + așteptare): fără ea, decorurile ies negre. Verifici cadrul cu ochii (Read pe JPG), nu doar pe cifre.
6. **Verificare vizuală înainte de orice altceva:** paletele se deosebesc la prima vedere? nimic nu acoperă mobila (insula, camera)? LED-ul se vede? textura nu iese neagră? Notezi cotele și culorile verificate într-un fișier de audit.
7. **Abia apoi** clipul (vezi metapromptul de clipuri): animatic gratuit, test AI ieftin din cadrul de referință, verificare pe cadre, montaj.

## 3. Ce poate aplicația (verificat 20.12.2026) și ce nu
**Poate:** corpuri `standard` cu uși, sertare Legrabox + TIP-ON, front `vetro` (ramă + sticlă), `mirror`, LED `top` (`ledSw`: hidden / door), lambriu canelat (`type:"lambriu"`), rafturi, coloane, birou, pat, uși glisante și pliante, clape AVENTOS, `edgeSeal:"wet"` pentru baie.
**Nu poate (nu se promite în clip):** LED în plintă, sub corp sau în sertar; oglindă ovală; uși pe balamale deschise în camera 3D (doar corp singur); ușa Shaker pe corpuri cu cote absolute; piesă mai lungă decât placa (2800 mm) — blochează auditul (`A10`/`I8`), se împarte în două corpuri.
**Limite de format care au apărut:** TIP-ON Legrabox cere adâncime ≥ 520 mm (sub 450 mm lungime nominală apare avertismentul `openWarn:range`).

## 4. Calitatea „de lux” (ce înseamnă aici)
- Aceeași cameră, **5 palete** care se disting la prima vedere (alb-marmură + auriu, negru + bronz, nuc + travertin, antracit + inox, in alb + stejar).
- Un **accent** care prinde lumina: lambriu canelat în metal sau piatră, raft luminos cu LED.
- Proporții de designer: console suspendate la 150 mm de pardoseală, coloane de 2200+ mm, oglinzi cu LED pe ușă.
- Randarea din aplicație e **schematică** (fără reflexii reale, oglinda e un panou plat). Aspectul cinematic vine din pasul AI, pornit din cadrul de referință, niciodată din text (vezi metapromptul de clipuri, §5).

## 5. Livrabile pe set
1. `social/lux/specs/<set>.cjs` (comis); 2. raportul de audit (cifrele din §2.4); 3. cadre hero + contact sheet verificate vizual; 4. lista de cote și culori pentru verificarea ulterioară a clipului AI; 5. o linie în memorie dacă s-a aflat o limită nouă.

## 6. Costuri și onestitate
Construcția și cadrele costă 0 credite. Orice generare AI: întâi `quoteOnly`, preț anunțat, max. 2 încercări pe scenă fără aprobare. Postarea menționează AI unde a fost folosit. Se spune sincer ce arată randarea și ce nu.
