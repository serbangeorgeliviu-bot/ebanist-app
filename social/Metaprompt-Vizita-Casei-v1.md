# Metaprompt — Vizita 3D a vilei „Calma Materica” + seria de episoade (schelet v1)

> Scris 20.12.2026. Se dă lui Claude (sesiune nouă în `ebanist-app`, branch de lucru `claude/great-knuth-tksc98`). Liviu a autorizat execuția fără aprobări pe pași; creditele plătite (vidIQ/ElevenLabs/Creative Claw) se cheltuiesc doar după regula de mai jos.

## 1. Misiune
Din cele 12 seturi de mobilier construite în Ebanist (`social/lux/specs/*.cjs`) să ieșă: (A) planul 3D complet al vilei (etaje, pereți, uși, ferestre, scară), (B) o **vizită ghidată** cu camera care înaintează prin casă, (C) o **serie de 12 episoade**, câte unul pe cameră, în care se prezintă încăperea și mobilierul făcut în Ebanist până la cel mai mic detaliu.

## 2. Decizii fixe (Liviu, 20.12.2026)
- **Limba:** totul în **engleză** (narațiune, titluri, subtitrări). **Voce nativă engleză** (ElevenLabs, voce din `creative_list_voices`, aleasă fără a întreba; spune care).
- **Un episod = o cameră.** Ordinea = intri în casă de la ușă până la ultima cameră: **terasa e finalul**.
  Ordinea: 1 Hol (Set 8) → 2 Living (Set 1) → 3 Sufragerie (Set 5) → 4 Bucătărie (Set 4) → 5 Spălătorie (Set 11) → 6 Birou (Set 6) → 7 Bar/Vinuri (Set 10) → 8 Dormitor (Set 2) → 9 Walk-in closet (Set 3) → 10 Baie (Set 7) → 11 Camera oaspeți (Set 9) → 12 Terasa (Set 12).
- **Planul casei îl generează Claude** (nu Gemini): etaje, pereți, uși dintre camere, ferestre, scară, terasă. Camerele păstrează dimensiunile din `survey` din specuri (living 6200×5000, hol 4200×3000, sufragerie 4800×4200, bucătărie 4800×4200, spălătorie 4200×3200, bar 4200×4200, terasă 4800×3500, dormitor 3600×4600, dressing 4800×3800, baie 3400×3000, oaspeți 4000×3500; biroul din Set 6). Împărțire propusă: parter = hol, living, sufragerie, bucătărie, spălătorie, birou, bar, terasă; etaj = dormitor, dressing, baie, oaspeți.
- **Vizualizatorul se extinde** (cod nou + test) cu o cameră de „plimbare” (poziție + țintă + FOV, nu doar orbită). Regulile din `ebanist-hq/CLAUDE.md` rămân ferme (mm, determinism, fără eval, versiune + SW cache + CHANGELOG + Noutăți în 7 limbi + decizie D-nn în `ebanist-hq/02-decizii/DECIZII.md`).
- **Randarea din aplicație e schematică.** „Luxul” cinematic vine dintr-un pas AI pornit din cadrele reale (vezi §6).

## 3. Materiale de intrare (nu le reinventa)
- `social/lux/specs/*.cjs` (12 seturi, 0 abateri blocante), `lux-build.cjs` → `vid-lux/<set>.proj.json`, `lux-still.cjs` (cadre gratuite din `GL3D.capture`).
- Imaginile Gemini (Drive `Ebanist-Seturi-Lux-2027`, ShotA hero / ShotB elevație / ShotC detalii) și fișele `SetXX_fisa.md` — ca referință de stil și de detalii.
- Paleta „Calma Materica”: Warm Off-White #EAE4DA, Sand-Greige #C4B9A8, Smoked Oak #7A634E, Deep Walnut #4B382A, Muted Olive #5E6452, Warm Black Bronze #2B2520.
- Funcții noi din aplicație folosite în episoade: raft înclinat (D-256), portsticlă (D-257), rafturi de sticlă (D-258), blat cu cascadă și surplus (D-259), masă rotunjită cu picioare riflate (D-260), pernă tapițată (D-261), canelură frezată (D-227).
- **Setul 1 (living) e provizoriu** (`Set01_fisa.md` lipsește din Drive); marchează-l ca atare și refă-l când apare fișa.

## 4. Faze (fiecare se încheie cu commit + push, fără PR)
1. **Plan casă** → `social/house/house-plan.json` (etaje, camere cu origine și dimensiuni, pereți, uși și ferestre cu poziții, scară, terasă) + plan 2D (SVG/PNG) generat din el. Validare: camerele nu se suprapun, fiecare cameră are cel puțin o ușă, drumul de la intrare la terasă există.
2. **Scena 3D a casei** → asamblează cele 12 proiecte la offseturile din plan (corpuri din `roomBoxes`, pereți și podele din plan, ferestre/uși ca goluri). Cadre gratuite de ansamblu (exterior, secțiune pe etaje).
3. **Camera de vizită în vizualizator** (`app/viewer3d.js`): opțiune `cam:{eye,target,fov}` în `GL3D.capture` (mm, coordonate de cameră), interpolare între taste, fără a schimba orbita existentă; test unitar + audit3d + e2e; versiune nouă.
4. **Traseul vizitei**: taste de cameră per episod (intrare în cameră, panoramare, 5–8 detalii: caneluri, LED, balamale, sertare, blat, nișe), tranziții ușă→ușă între episoade.
5. **Scenariul seriei** → `social/house/episodes/EP01…EP12.md`: hook în primele 2 secunde, narațiune în engleză (cald, cinematic, fără jargon; detaliile sunt de meșteșug: material, finisaj, mecanism, lumină — cotele doar ca „cifre care impresionează”), lista de cadre cu tasta de cameră, text pe ecran, CTA.
6. **Randare** → cadre PNG din aplicație, voce ElevenLabs, muzică, montaj ffmpeg (9:16 pentru social, 16:9 pentru YouTube), subtitrări. Probă: **un singur episod** complet (Hol) înainte de restul.

## 5. Livrabile
`social/house/` (plan, scenă, traseu, scenarii), cod nou în `app/` cu teste, decizii noi în `ebanist-hq`, clipuri în `vid-house/` (gitignored), raport scurt în română: ce s-a făcut, ce a costat, cum se anulează.

## 6. Reguli pentru credite și AI (din notele lui Liviu)
- Întâi tot ce e gratuit: cadre din aplicație. Pasul AI (stil cinematic) pornește **doar** din cadre reale aprobate, o singură încercare per episod, cu preț anunțat înainte; vidIQ pentru generare video, Creative Claw doar pentru găzduire.
- Public larg (nu doar tâmplari): hook, „satisfăcător”, share-abil; fără minciuni. Se menționează AI dacă postarea conține ceva generat.
- Nu posta nimic fără OK-ul lui Liviu pe clipul final.

## 7. Întrebări deschise (Claude le decide singur și le notează, dacă Liviu nu răspunde)
Durata episodului (implicit 60–90 s), muzica, titlul seriei (propunere: „Calma Materica — The Villa Tour”), numărul de etaje (implicit 2), dacă exteriorul vilei apare în episodul 1.

## Anexă — prompt opțional pentru Gemini (plan de casă)
„Create a clean architectural floor plan (two floors, top-down, orthographic, 4K, no people, no text except room labels in English) of a Riviera villa, ‘Calma Materica’. Ground floor: entrance hall 4.2×3.0 m, living 6.2×5.0 m, dining 4.8×4.2 m, kitchen 4.8×4.2 m, laundry 4.2×3.2 m, home office, home bar/wine room 4.2×4.2 m, terrace 4.8×3.5 m. First floor: master bedroom 3.6×4.6 m, walk-in closet 4.8×3.8 m, master bathroom 3.4×3.0 m, guest room 4.0×3.5 m. Show walls, doors, windows, stairs and the walking route from the front door to the terrace. Output two images: ground floor, first floor.”
