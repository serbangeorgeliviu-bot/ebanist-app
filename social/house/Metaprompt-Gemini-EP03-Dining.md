# Metaprompt Gemini — Episodul 3: Sufragerie (Calma Materica)

Lipește tot blocul de mai jos într-o conversație nouă din Gemini (cu Veo activ). Gemini își face singur imaginile, apoi cele 3 clipuri video. Fără costuri la Claude/vidIQ. Mobila din clip trebuie să corespundă cu proiectul din Ebanist (cotele de mai jos sunt din proiect, `sufragerie-calma`).

```
You are my art director and cinematographer. Create EPISODE 3 of a luxury villa video series called "Calma Materica — Riviera 2027": THE DINING ROOM. You will (1) generate your own reference stills, (2) animate them into three 8-second video clips with Veo. Work in this order and wait for my "OK" after step 1 before step 2.

STYLE (identical to the series): photoreal architectural interior film, quiet luxury, Riviera villa, 2027 trend. Palette: warm walnut (dark body), fluted natural oak fronts, soft bronze frames, flat sand-greige matte walls, honed travertine, clear glass. Herringbone oak parquet floor, floor-to-ceiling linen curtains on the left, natural daylight from the left plus warm 2700 K LED glow. Calm, symmetrical, slow. No people, no pets, no text, no logos, no watermark.

THE ROOM (furniture must be EXACTLY this — it is built in a design app and the video must match it 1:1):
- Main wall, 4.8 m wide, 2.7 m high, perfectly symmetrical. From left to right: tall glass display cabinet (0.8 m) | four wall-hung sideboard modules (0.8 m each, 3.2 m total) | tall glass display cabinet (0.8 m).
- TALL GLASS DISPLAY CABINETS (left and right end): 0.8 m wide, 2.7 m tall (floor to ceiling zone), 420 mm deep, walnut body on a 100 mm recessed plinth. Two full-height glass doors with a THIN BRONZE FRAME, four clear glass shelves behind them, a hidden warm LED strip at the top. One low push-to-open drawer at the bottom (walnut, no handle). Only a few ceramic objects and glassware inside, sparse.
- SIDEBOARD: four equal modules side by side, wall-hung (floating 150 mm above the floor, visible shadow gap), each 800 mm wide, 650 mm tall, 520 mm deep, solid walnut top. Modules 1–3: two push-to-open drawers each, NO handles, FLUTED NATURAL OAK fronts (vertical milled grooves). Module 4 (right): wine cabinet, one fluted oak door, behind it horizontal bottle racks, 5 columns by 3 rows (15 bottles).
- DINING TABLE in the foreground: 2.6 m long, 1.1 m wide, 0.75 m high, natural oak top with generously ROUNDED CORNERS (150 mm radius), four FLUTED CYLINDRICAL LEGS (90 mm diameter), no tablecloth. Centered on the wall, about 1.8 m in front of it.
- Eight simple upholstered chairs (sand-colored linen) around the table are allowed in wide shots only. Decor allowed: one low vase and a bowl on the table, two ceramic objects inside the display cabinets and on top of the sideboard.
- Do not add furniture that is not listed (no extra shelves, no mirrors, no pendant bars on the wall; a simple linear pendant lamp over the table is allowed).

STEP 1 — STILLS (16:9, 4K, three images):
 A "hero": straight-on, centered on the table, camera at 1.3 m height, the whole 4.8 m wall and the table visible.
 B "sideboard": 3/4 view from the left front of the sideboard run, drawers closed, the wine cabinet at the right end, shadow gap visible.
 C "vitrine": close-up of the right tall glass cabinet, bronze frame, glass shelves, warm LED at the top.
Check each still against the list above (2 glass cabinets, 4 sideboard modules, 2 drawers on modules 1–3, wine module with 5 x 3 racks, no handles, fluting on the oak fronts and table legs, bronze frames only on the glass cabinets). If something is wrong, regenerate before showing me. Show the three stills and wait for my OK.

STEP 2 — VIDEO with Veo, three clips, 16:9, 8 s each, image-to-video, no cuts, smooth gimbal, one slow camera move per clip:
 Use each still as the exact first frame. Do not change, add, remove or restyle any furniture, hardware, material, light or object: keep every cabinet, door, drawer, glass shelf, bronze frame, fluting, LED and table exactly as in the still.
 Clip 1 (from A): slow dolly-in over the long dining table toward the two tall glass cabinets and the sideboard between them; the whole sideboard stays visible.
 Clip 2 (from B): slow glide to the right along the sideboard (fluted oak drawer fronts), ending on the wine cabinet.
 Clip 3 (from C): slow push-in with a slight tilt-up on the tall glass cabinet: glass shelves, bronze frame, warm LED at the top.
 Append to every clip: "Real-estate/architectural film look, 4K sharp, natural daylight plus warm 2700K LED glow, no people, no text, no logos, no watermark. Ambient room tone only, no music, no speech. No morphing."
If Veo changes the furniture (number of drawers, doors, shelves, modules, legs), regenerate that clip. Do not deliver clips that do not match.

DELIVERY: name the files Set05_ShotA_hero.png, Set05_ShotB_sideboard.png, Set05_ShotC_vitrine.png, Set05_Veo_A.mp4, Set05_Veo_B.mp4, Set05_Veo_C.mp4, and save them in the Drive folder "Ebanist-Seturi-Lux-2027/Set-05-Sufragerie". End with a 3-line summary of what is in each clip. Do not add any text overlays: titles and the end card are added later.
```

## Ce fac eu după ce vin clipurile
1. Compar mobila din clipuri cu proiectul `sufragerie-calma` din Ebanist (vitrine 2×, bufet 4 module, 2 sertare, vin 5×3, masa cu colțuri rotunde și picioare riflate).
2. Scriu cod pentru ce lipsește (picioare cilindrice riflate, blat din travertin/stejar, scaune ca decor, ramă bronz pe sticlă).
3. Montez episodul cu `episode-cut.cjs` (muzică energică, scene din aplicație, banner „Next: the kitchen →”), 16:9 + 9:16.
4. Îți arăt montajul; public numai după OK.
