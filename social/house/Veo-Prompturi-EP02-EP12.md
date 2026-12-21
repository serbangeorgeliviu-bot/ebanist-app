# Prompturi Veo (Gemini) — Episoadele 2–12 · Calma Materica

**Flux (decis de Liviu, 21.12.2026):** Holul (EP01) se încheie cu vidIQ. Restul se generează în Gemini cu Veo, câte 3 clipuri de 8 s pe episod, pornind **de la imaginile Gemini deja făcute** (`SetXX_ShotA_hero` ca prim cadru; `ShotC` doar ca referință de detaliu). După ce Liviu pune clipurile în Drive (`Set-XX-…/Veo/`) sau le trimite aici, eu: (1) compar mobila din clip cu proiectul Ebanist al camerei, (2) scriu cod nou pentru tot ce lipsește din aplicație, cu test, (3) montez episodul (clipuri Veo + scene reale din aplicație + text scurt + end card).

## Reguli comune (lipește-le în fiecare prompt)
Începe fiecare prompt cu: `Image-to-video. Use the attached image as the exact first frame. Do not change, add, remove or restyle any furniture, hardware, material, light or object: keep every cabinet, door, drawer, handle, shelf, fluting, hook, cushion, mirror, stone top and LED exactly as in the image.`
Termină fiecare prompt cu: `Real-estate/architectural-film look, 4K sharp, natural daylight plus warm 2700K LED glow, no people, no pets, no text, no logos, no watermark. Ambient room tone only, no music, no speech. Smooth gimbal motion, no shake, no cuts, no morphing.`
Setări: 16:9, 8 s, o singură mișcare lentă de cameră per clip. Dacă Veo schimbă mobila (mai multe/mai puține uși, sertare, rafturi), regenerează: nu folosim clipuri care nu corespund proiectului.
Pentru varianta verticală (9:16) generează separat doar dacă Liviu cere; altfel o croiesc din 16:9.

## EP02 — Living (Set 1, provizoriu)
Fotografia: perete media cu nișă de travertin, TV, șemineu, bază nuc riflat suspendată, dulapuri înalte Sand-Greige, biblioteci deschise din nuc cu LED.
- **A (dolly-in):** `Slow dolly-in straight toward the media wall: the suspended fluted walnut base units run the full width, travertin niche with TV and fireplace, tall sand-greige wardrobes on both sides, walnut open bookshelves with warm LED.`
- **B (glide stânga):** `Slow lateral glide to the left along the open walnut bookshelves, LED strips glowing, shelves with a few ceramic objects, ending on the corner of the tall wardrobe.`
- **C (detaliu):** `Slow push-in and slight tilt-down on the suspended fluted walnut base: soft-radius edges, the 100 mm floating shadow gap, honed stone top.`

## EP03 — Sufragerie (Set 5)
Masă 2600×1100 cu colțuri rotunjite și picioare cilindrice riflate, vitrine cu sticlă și cadru bronz, bufet suspendat, bufet cu portsticle.
- **A:** `Slow dolly-in over the long dining table (rounded corners, fluted cylindrical legs) toward the two tall glass display cabinets with bronze frames and the wall-hung fluted sideboard between them.`
- **B:** `Slow glide to the right along the sideboard: two push-to-open drawers, fluted oak fronts, then the wine cabinet with horizontal bottle holders.`
- **C:** `Slow push-in on a tall glass cabinet: glass shelves, warm LED from the top, thin bronze frame.`

## EP04 — Bucătărie (Set 4)
Insulă cu blat de piatră cu cascadă pe ambele laturi și surplus de 300 mm, coloane înalte, nișă hotă, frigider integrat, sertare Legrabox.
- **A:** `Slow dolly-in along the kitchen island: stone worktop with waterfall edges on both ends and a 300 mm overhang, fluted oak drawer fronts below.`
- **B:** `Slow glide left across the tall pantry columns: sand-greige matte doors, drawer stacks, integrated fridge, the hood niche with hidden LED.`
- **C:** `Slow push-in and tilt-down on the island drawers opening softly (push-to-open), anthracite metal drawer boxes visible.`

## EP05 — Spălătorie (Set 11)
- **A:** `Slow dolly-in toward the folding counter with fluted oak drawers, a wall-hung upper cabinet with four doors and warm LED above.`
- **B:** `Slow glide to the right along the tall laundry-basket column and the broom cupboard in sand-greige.`
- **C:** `Slow push-in on the sink base cabinet with fluted doors and sealed (moisture-proof) edges.`

## EP06 — Birou (Set 6)
- **A:** `Slow dolly-in toward the desk (1.4 m, drawer pedestal on the right, cable pass-through) and the wall-hung upper cabinet with three doors.`
- **B:** `Slow lateral glide along the two tall bookcases with doors, drawers and warm LED, ending at the reading bench.`
- **C:** `Slow push-in on the desk drawers opening softly, walnut interior.`

## EP07 — Bar & vinuri (Set 10)
- **A:** `Slow dolly-in toward the bar counter with stone waterfall top and 300 mm overhang, three drawers with fluted oak fronts, behind it the two tall wine vitrines.`
- **B:** `Slow glide along the wine vitrines: glass fronts in bronze frames, bottle racks (7 columns × 10 rows), warm top LED.`
- **C:** `Slow push-in on bottles in the rack with soft LED reflections.`

## EP08 — Dormitor (Set 2)
- **A:** `Slow dolly-in toward the king bed with the tall headboard and the two floating nightstands with handle-less grooved gola profile.`
- **B:** `Slow glide to the right across the wardrobe wall: three wardrobes, drawers, internal LED, then the upholstered dressing bench.`
- **C:** `Slow push-in on a floating nightstand drawer opening.`

## EP09 — Walk-in closet (Set 3)
- **A:** `Slow dolly-in down the centre of the walk-in closet toward the island with three drawers and the glass display for accessories.`
- **B:** `Slow glide left along the shoe wall: tilted shelves, nine levels, warm LED.`
- **C:** `Slow push-in on the jewelry drawers opening softly, velvet inserts if present in the image.`

## EP10 — Baie (Set 7)
- **A:** `Slow dolly-in toward the three floating vanities with fluted oak drawers and the three mirror cabinets with soft LED above.`
- **B:** `Slow glide to the right to the tall linen column in sand-greige.`
- **C:** `Slow push-in on a vanity drawer opening, sealed edges, matte stone top.`

## EP11 — Camera de oaspeți (Set 9)
- **A:** `Slow dolly-in toward the low guest bed with storage drawers on the side and the desk with cable pass-through.`
- **B:** `Slow glide along the wardrobes: hanging rail, drawers, four shelves in sand-greige.`
- **C:** `Slow push-in on the side drawers of the bed pulling out softly.`

## EP12 — Terasa (Set 12) — finalul
- **A:** `Slow dolly-in across the terrace toward the outdoor sideboard with drawers and the bench with cushion, golden hour light.`
- **B:** `Slow glide along the floating shelf with warm LED and the planter, ending on the view.`
- **C:** `Slow pull-back revealing the whole terrace at dusk with the LED lights on — a closing shot.`

## Ce urmează după clipuri
Pune clipurile în Drive, în folderul setului. Fiecare diferență vizibilă între clip și proiectul Ebanist devine cod nou sau modificare de spec (cu test), apoi randăm din aplicație cadrele de comparație (side-by-side) și montez episodul.
