/* Conținutul seriei „Calma Materica — The Villa Tour” : o singură sursă pentru tour-path.json și episodes/EPxx.md (build-tour.cjs).
 * Tot ce e afirmat vine din social/lux/specs/<spec>.cjs (cfg-urile corpurilor și comentariile lor); ce nu e în model e listat la `notModelled` și nu se afirmă.
 * Callout-urile de pe ecran: max 6 cuvinte, engleză. Narațiunea (`vo`) e un strat OPTIONAL, sincronizat cu aceleași cadre.
 * Corpuri țintă: numele exact din spec (`body`); `fx` = poziția pe lățimea corpului (0..1), `y` = înălțimea țintei (mm de la podea), `dist` = distanța dorită a camerei (mm), `fov` în grade. */
"use strict";
const D = (body, callout, vo, sfx, fact, o) => Object.assign({ body, callout, vo, sfx, fact }, o || {});
module.exports = [
{ ep: 1, room: "hall", title: "The Entrance Hall", set: 8, spec: "hol-calma",
  hook: { callout: "Your front door. Every inch built.", vo: "Home starts at this door.", target: { lx: 2400, lz: 0, y: 1300 } },
  enter: { callout: "Welcome to Calma Materica", vo: "Welcome to Calma Materica: every room built to measure." },
  pan: [{ lx: 600, lz: 0, y: 1300, callout: "Entrance hall · 4.2 × 3.0 m", vo: "One wall does all the work." }, { lx: 2400, lz: 0, y: 1300 }, { lx: 3600, lz: 0, y: 1300, callout: "One wall. Five modules." }],
  details: [
    D("H01b Bench + cabinet", "Milled flutes · smoked oak", "Smoked oak fronts with milled flutes, catching the light at every angle.", "soft wood-grain brush, light click", "H01 1200×2700×520, front Rovere Halifax tabacco (egger_h1181_st37_18), flute:1 (D-227), carcass Noce Lincoln 18 mm", { y: 1500, dist: 2200, fov: 42 }),
    D("H01b Bench + cabinet", "Push-to-open drawers. No handles.", "Two drawers with push-to-open. Press once, and they glide out.", "soft push, Legrabox glide, felt close", "H01 drawers:2 drawerSys legrabox, hwSel pushd blum_tipon_lbx_70 (Blum TIP-ON), handles push", { y: 600, dist: 1800, fov: 40, fx: 0.5 }),
    D("H03 Console", "Floating console · 800 mm up", "A console that floats eighty centimeters above the floor.", "airy whoosh, key set down", "H03 1200×450×520, support sospeso, lift 800, drawers:2 legrabox, flute:1 front oak, top plin", { y: 700, dist: 1900, fov: 40 }),
    D("H03a Travertine panel", "Key niche · hidden LED", "Above it, a niche for keys with a light you never see.", "LED switch-on shimmer", "H03b 1200×1100×360 upperpended at +1400, shelves:1, led:top ledSw:hidden", { y: 1900, dist: 2300, fov: 42 }),
    D("H02 Mirror panel", "Full-height mirror panel", "A mirror panel, floor to ceiling, doubling the space.", "glass tick, room tone opens up", "H02 600×2700×360, mirror:1 (mirror door), doors:1", { y: 1500, dist: 2200, fov: 45 }),
    D("H04 Coat cabinet", "Rail · 3 shelves · 2 drawers", "The coat cabinet: a hanging rail, three shelves and two drawers.", "hanger slide, door soft-close", "H04 1200×2700×600, doors:2, shelves:3, hang:1, drawers:2 legrabox, front Beige sabbia flat (flute:0)", { y: 1400, dist: 2400, fov: 45 })
  ],
  outro: { callout: "Next: the living room →", cta: "Design your own in Ebanist", vo: "Next, the living room." },
  music: "Warm minimal piano over a soft pad, ~70 BPM; one low note on the first cut; fades under the end card.",
  ambience: "quiet interior room tone, distant garden birds through the front door, soft stone-floor footsteps",
  notModelled: ["mitre drawn in 3D (data only)", "shoe cabinet tilt-out flaps (pull-out drawers instead)", "bench cushion 1200 mm (884 mm)"] },

{ ep: 2, room: "living", title: "The Living Room", set: 1, spec: "living-calma",
  hook: { callout: "A 6-metre wall. One continuous base.", vo: "Six meters, no gaps.", target: { lx: 3100, lz: 0, y: 900 } },
  enter: { callout: "Living room · 6.2 × 5.0 m", vo: "The living room is the heart of the house." },
  pan: [{ lx: 1000, lz: 0, y: 1300, callout: "Provisional set · refined soon", vo: "A first draft, refined soon." }, { lx: 3100, lz: 0, y: 1300 }, { lx: 5200, lz: 0, y: 1300, callout: "1000 + 700 + 2800 + 700 + 1000" }],
  details: [
    D("B03 Base 3", "Wall-hung base · full length", "Six wall-hung modules run the full length of the wall, as one long line.", "low sub-bass swell, soft slide", "B01–B06 1033/1033/1034 ×2, H500 P520, support sospeso lift 100, drawers:2 legrabox, flute:1 walnut front", { y: 450, dist: 2400, fov: 45 }),
    D("B02 Base 2", "Fluted walnut fronts", "Fluted walnut fronts, milled into the board.", "wood tap, brush across grooves", "base fronts matFront Noce Lincoln with flute:1 (D-227)", { y: 450, dist: 1800, fov: 38 }),
    D("L01 Bookcase left", "Open shelves · hidden LED", "Open bookcases, seven hundred wide, four shelves each, lit from above.", "LED shimmer on", "L01/L02 700×2070×360, shelves:4, led:top ledSw:hidden, front Noce Lincoln", { y: 1500, dist: 2800, fov: 50 }),
    D("D01 Cabinet left", "Tall cabinet · flat sand-greige", "At each end, a tall cabinet in flat sand-greige.", "door soft-close", "D01/D03 1000×1650×360 doors:2 shelves:3 front Beige sabbia; D02/D04 1000×420×360 doors:2", { y: 1200, dist: 2600, fov: 48 }),
    D("D04 Right upper cabinet", "Upper doors · 420 mm tall", "Above them, a second pair of doors, only forty-two centimeters tall.", "two soft clicks", "D02/D04 H420 P360 suspended at TOP+1650 doors:2", { y: 2400, dist: 2800, fov: 45 }),
    D("L02 Bookcase right", "Mirrored by the right side", "And everything repeats, mirrored, on the right.", "mirror-swipe whoosh", "L02 at 4500, same cfg as L01; wall 6200 = 1000+700+2800+700+1000", { y: 1500, dist: 2800, fov: 50 })
  ],
  outro: { callout: "Next: the dining room →", cta: "Design your own in Ebanist", vo: "Next, the dining room." },
  music: "Warm piano and low strings, slightly fuller than EP01, ~72 BPM.",
  ambience: "soft room tone, faint fabric and wood textures",
  notModelled: ["LED under each bookcase shelf (one strip under the ceiling)", "light halo behind the travertine panel", "travertine veining as a 3D texture", "herringbone parquet and room walls in the app view", "TV frame detail"] },

{ ep: 3, room: "dining", title: "The Dining Room", set: 5, spec: "sufragerie-previz",
  hook: { callout: "A table 2.6 metres long.", vo: "A table for long dinners.", target: { lx: 2400, lz: 2350, y: 750 } },
  enter: { callout: "Dining room · 4.8 × 4.2 m", vo: "Welcome to the dining room." },
  pan: [{ lx: 400, lz: 0, y: 1500, callout: "Glass cabinets, bronze frames" }, { lx: 2400, lz: 0, y: 1000, callout: "4 floating sideboards" }, { lx: 4400, lz: 0, y: 1500 }],
  details: [
    D("M1 Dining table", "Rounded corners · R150", "The table has softly rounded corners, a hundred and fifty millimeter radius.", "wood tap, low pad swell", "M1 tavolo 2600×1100×750, tableR 150, matBody Rovere Halifax tabacco (D-260)", { y: 750, dist: 2600, fov: 40, fx: 0.9 }),
    D("M1 Dining table", "Fluted legs · Ø90 mm", "Its legs are fluted cylinders, ninety millimeters across.", "knuckle knock on wood", "M1 legShape fluted, legD 90 (D-260)", { y: 400, dist: 2000, fov: 40, fx: 0.1 }),
    D("V01 Vitrine left", "Glass shelves · 8 mm", "In the glass cabinet, eight millimeter glass shelves.", "glass ting, LED on", "V01/V02 800×2700×420 front vetro, shelves:4 shelfMat vetro_chiaro_8 (D-258), led:top ledSw:hidden, frame Metallo bronzo (F528)", { y: 1500, dist: 2600, fov: 46 }),
    D("B02 Sideboard 2", "Floating sideboard · +150 mm", "The sideboards float, with fluted fronts and push-to-open drawers.", "drawer glide", "B01–B03 800×650×520 sospeso lift 150, flute:1, drawers:2 legrabox, TIP-ON, top plin", { y: 500, dist: 2300, fov: 42 }),
    D("B04 Wine sideboard", "Wine rack · 5 × 3 bottles", "One of them is a wine cabinet: five columns, three rows.", "cork pop, bottle clink", "B04 800×650×520 doors:1, wineCols 5, wineRows 3 (D-257 bottle holder)", { y: 500, dist: 1900, fov: 38 }),
    D("V02 Vitrine right", "Hidden LED on top edge", "And a light, tucked into the top edge, to finish the evening.", "LED shimmer on, room tone warms", "V02 led top ledSw hidden", { y: 2100, dist: 2600, fov: 46 })
  ],
  outro: { callout: "Next: the kitchen →", cta: "Design your own in Ebanist", vo: "Next, the kitchen." },
  music: "Piano with soft cello, a touch warmer than EP02, ~74 BPM.",
  ambience: "glass and cutlery foley very low, room tone",
  notModelled: ["travertine table top 45 mm", "the 8 chairs"] },

{ ep: 4, room: "kitchen", title: "The Kitchen", set: 4, spec: "bucatarie-calma",
  hook: { callout: "A waterfall island. 3.2 metres.", vo: "A 3.2-meter island, waterfall edge.", target: { lx: 2600, lz: 1800, y: 900 } },
  enter: { callout: "Kitchen · 4.8 × 4.2 m", vo: "The kitchen: tall units and one big island." },
  pan: [{ lx: 400, lz: 0, y: 1300, callout: "6 tall modules · 800 mm each" }, { lx: 2400, lz: 0, y: 1300 }, { lx: 4400, lz: 0, y: 1300 }],
  details: [
    D("I02 Centre island", "Waterfall edge · both ends", "The worktop folds down both ends of the island, in a waterfall.", "stone knock, low swell", "worktop 'Blat insulă' waterfall:both overhang:300 (D-259), 20 mm quartz stand-in for the 50 mm travertine", { y: 850, dist: 2400, fov: 40, fx: 0.9 }),
    D("I02 Centre island", "300 mm seating overhang", "Three hundred millimeters of overhang, enough to sit at.", "chair slide (soft), cup set down", "worktop overhang:300 (D-259)", { y: 800, dist: 2000, fov: 40 }),
    D("I01 Sink island", "Push-to-open drawers", "Drawers on every island module, push-to-open.", "soft push, Legrabox glide", "I01–I03 1066/1067/1067 ×850×600, plinth 120, drawers:2 legrabox, TIP-ON, front Rovere Halifax tabacco", { y: 500, dist: 1900, fov: 40 }),
    D("K02 Pantry 1", "Pantry: 5 deep drawers", "The pantry units hold five drawers each.", "five quick drawer glides", "K02/K06 800×2600×600 doors:2 drawers:5 shelves:2 legrabox", { y: 1000, dist: 2400, fov: 44 }),
    D("K03 Hood niche", "Hidden LED over hob zone", "A hidden light on top of the hood niche.", "LED shimmer on", "K03 doors:2 drawers:2 shelves:2 led:top ledSw:hidden", { y: 2200, dist: 2500, fov: 42 }),
    D("K01 Integrated fridge", "Integrated fridge column", "At the left end, a column that hides the fridge.", "fridge hum, soft door", "K01 800×2600×600 doors:2 shelves:2 front Beige sabbia", { y: 1300, dist: 2500, fov: 45 }),
    D("K05 Oven and espresso", "Sealed edges · wet-zone ready", "Edges are sealed against moisture, where the kitchen works hardest.", "water drip, glass tick", "D defaults edgeSeal 'wet' (D-201): 2L+2C sealed on exposed roles", { y: 1100, dist: 2300, fov: 42 })
  ],
  outro: { callout: "Next: the laundry →", cta: "Design your own in Ebanist", vo: "Next, the laundry room." },
  music: "Same piano motif, lighter percussion (brushes), ~78 BPM.",
  ambience: "kitchen room tone, faint stone-on-wood taps",
  notModelled: ["50 mm travertine top", "appliances (fridge, oven, espresso machine, hob, hood)", "sink", "stools"] },

{ ep: 5, room: "laundry", title: "The Laundry Room", set: 11, spec: "spalatorie-calma",
  hook: { callout: "A laundry room worth showing.", vo: "Even the laundry is design.", target: { lx: 2100, lz: 0, y: 1300 } },
  enter: { callout: "Laundry · 4.2 × 3.2 m", vo: "A small room, planned to the millimeter." },
  pan: [{ lx: 400, lz: 0, y: 1300, callout: "Wall: 800+800+800+900+900" }, { lx: 2100, lz: 0, y: 1300 }, { lx: 3600, lz: 0, y: 1300 }],
  details: [
    D("B01 Basket folding", "Folding counter · fluted oak", "A folding counter with fluted oak drawer fronts.", "drawer glide, fabric fold", "B01 900×750×600, drawers:2, flute:1, front Rovere Halifax tabacco; worktop 'Folding worktop' 20 mm quartz stand-in", { y: 800, dist: 2000, fov: 40 }),
    D("L03 Laundry baskets", "Laundry baskets · 2 drawers", "Two deep drawers for baskets, a hanging rail above.", "deep drawer glide, hanger click", "L03 800×2600×600 doors:2 shelves:2 hang:1 drawers:2 legrabox", { y: 900, dist: 2300, fov: 44 }),
    D("U01 Upper", "4 doors · hidden LED", "Four doors up high, and a light you never see.", "LED shimmer on, door clicks", "U01 1800×700×360 upperpended lift 1500, doors:4 shelves:2 led:top ledSw:hidden", { y: 1850, dist: 2400, fov: 42 }),
    D("B02 Under sink", "Under-sink cabinet · sealed edges", "Under the sink, edges are sealed against water.", "water drip, soft door", "B02 900×750×600 doors:2 shelves:1 flute:1; edgeSeal 'wet' (D-201)", { y: 450, dist: 1900, fov: 40 }),
    D("L01 Broom cabinet", "Tall broom cabinet · 3 shelves", "At the end, a tall cabinet for brooms and supplies.", "door soft-close", "L01 800×2600×600 doors:2 shelves:3 front Beige sabbia", { y: 1300, dist: 2500, fov: 46 })
  ],
  outro: { callout: "Next: the home office →", cta: "Design your own in Ebanist", vo: "Next, the home office." },
  music: "Light, rhythmic piano figure, ~80 BPM; slightly brighter.",
  ambience: "soft machine-free room tone (appliances are not modelled), fabric foley",
  notModelled: ["washer and dryer", "sink", "travertine top", "drying bar", "plinth LED"] },

{ ep: 6, room: "office", title: "The Home Office", set: 6, spec: "birou-calma",
  hook: { callout: "Desk with built-in drawers.", vo: "Desk with built-in drawers.", target: { lx: 1600, lz: 400, y: 800 } },
  enter: { callout: "Home office · 4.8 × 4.0 m", vo: "The home office: a library with a desk built into it." },
  pan: [{ lx: 450, lz: 0, y: 1400, callout: "Library wall · 5 modules" }, { lx: 1600, lz: 0, y: 1400 }, { lx: 4400, lz: 0, y: 1400 }],
  details: [
    D("O02 Desk", "Pedestal · 3 drawers", "The desk stands on a pedestal with three drawers.", "drawer glide ×3", "O02 scrivania 1400×800×750, deskPed dx, deskPedW 520, deskPedDr 3, front oak", { y: 650, dist: 2300, fov: 40, fx: 0.85 }),
    D("O02 Desk", "Cable pass-through · Ø60", "A sixty-millimeter hole keeps the cables out of sight.", "rubber grommet tick", "O02 deskCable:1 (Ø60 pass-through)", { y: 760, dist: 1700, fov: 38 }),
    D("O02 Desk upper unit", "Upper units · hidden LED", "Above the desk, three doors and a hidden light.", "LED shimmer on", "O02 Corp upper 1400×700×360 sospeso lift 2000 doors:3 shelves:1 led:top", { y: 2300, dist: 2500, fov: 42 }),
    D("O01 Bookcase 1", "Bookcase · doors, drawers, LED", "On the left, a bookcase with doors, drawers and a light.", "door click, soft glide", "O01 900×2700×520 doors:2 drawers:2 shelves:4 led:top", { y: 1500, dist: 2700, fov: 48 }),
    D("O03 Bookcase 2", "Mirrored on the right", "The same on the right, to frame the desk.", "mirror-swipe whoosh", "O03 900×2700×520 same cfg as O01", { y: 1500, dist: 2700, fov: 48 }),
    D("O05 Reading bench", "Reading bench · smoked oak", "Finally, a reading bench in smoked oak.", "wood tap, page turn", "O05 800×2700×520 doors:2 drawers:1 shelves:2 front Rovere Halifax tabacco", { y: 1300, dist: 2600, fov: 46 })
  ],
  outro: { callout: "Next: the bar →", cta: "Design your own in Ebanist", vo: "Next, the home bar." },
  music: "Piano and soft analog pulse, focused and calm, ~76 BPM.",
  ambience: "paper rustle, keyboard-free quiet, room tone",
  notModelled: ["travertine and walnut desk top, as one piece (desk top is the standard desk board)", "cable rosette beyond the Ø60 pass-through", "reading-bench cushion", "the 2200 mm desk of the datasheet: the model uses 1400 mm"] },

{ ep: 7, room: "bar", title: "The Bar & Wine Room", set: 10, spec: "bar-calma",
  hook: { callout: "70 bottles per glass cabinet.", vo: "Seventy bottles per cabinet.", target: { lx: 400, lz: 0, y: 1400 } },
  enter: { callout: "Bar & wine room · 4.2 × 4.2 m", vo: "The bar and wine room." },
  pan: [{ lx: 400, lz: 0, y: 1500, callout: "Wall: 800+866+867+867+800" }, { lx: 2100, lz: 0, y: 1300 }, { lx: 3800, lz: 0, y: 1500 }],
  details: [
    D("W01 Wine vitrine 1", "Bottle rack · 7 × 10", "Seven columns by ten rows: seventy bottles in each cabinet.", "bottle clink, cork pop", "W01/W02 800×2700×600 wineCols:7 wineRows:10 (D-257), front vetro, bronze frame F528, led top hidden", { y: 1400, dist: 2600, fov: 46 }),
    D("W02 Wine vitrine 2", "Glass door · bronze frame", "Behind a glass door with a bronze frame.", "glass tick, LED on", "W02 front vetro, matFront Metallo bronzo (F528)", { y: 1800, dist: 2600, fov: 44 }),
    D("I01 Bar counter", "Bar island · waterfall edge", "In the center, a bar island with a waterfall edge.", "stone knock, ice clink", "I01 2600×1050×700 + worktop 'Counter worktop' waterfall:both overhang:300 (D-259)", { y: 1000, dist: 2400, fov: 40, fx: 0.9 }),
    D("I01 Bar counter", "3 push-to-open drawers", "Three drawers, push-to-open, on the service side.", "drawer glide ×3", "I01 drawers:3 legrabox, hwSel pushd blum_tipon_lbx_70, front oak", { y: 600, dist: 1900, fov: 40 }),
    D("B03 Bar accessories", "Accessories · smoked oak front", "The accessories unit, in smoked oak.", "soft door, glass set down", "B03 867×2700×600 doors:2 shelves:2 drawers:2 front oak", { y: 1200, dist: 2400, fov: 44 })
  ],
  outro: { callout: "Next: upstairs →", cta: "Design your own in Ebanist", vo: "Next, we go upstairs." },
  music: "Deeper pad, slow bass note, ~66 BPM; a little jazz-like piano.",
  ambience: "low room tone, distant glass clinks",
  notModelled: ["wine coolers and fridge (appliances)", "smoked fluted door glass", "travertine 50 mm (20 mm quartz stand-in)", "stools", "plinth LED"] },

{ ep: 8, room: "bedroom", title: "The Master Bedroom", set: 2, spec: "dormitor-calma",
  hook: { callout: "A bed with a tall headboard.", vo: "A king bed, tall headboard.", target: { lx: 1800, lz: 3600, y: 800 } },
  enter: { callout: "Master bedroom · 3.6 × 4.6 m", vo: "The master bedroom, upstairs." },
  pan: [{ lx: 450, lz: 0, y: 1300, callout: "4 wardrobes · 900 mm each" }, { lx: 1800, lz: 0, y: 1300 }, { lx: 1800, lz: 4600, y: 1000, callout: "King bed · 1800 × 2200" }],
  details: [
    D("B01 King bed", "King bed · 1800 × 2200", "A king-size bed, one point eight by two point two meters.", "linen rustle, pad swell", "B01 letto L1800 P2200 H1150 headboard, matBody Noce Lincoln, front Rovere Halifax tabacco", { y: 900, dist: 2600, fov: 46 }),
    D("N01 Nightstand left", "Floating nightstands · Gola", "Nightstands float, with a Gola handle profile.", "soft drawer glide", "N01/N02 600×240×480 sospeso lift 280, handles gola, drawers:1", { y: 400, dist: 1700, fov: 38 }),
    D("Z01 Dressing bench", "Upholstered bench cushion", "A bench at the foot of the room, with a cushion.", "fabric press", "Z01 1500×420×440 cushion:1 (D-261), doors:2, front Beige sabbia", { y: 450, dist: 2000, fov: 40 }),
    D("W01 Cabinet 1", "Wardrobe · rail, 2 drawers, LED", "Wardrobes with a hanging rail, two drawers and a light.", "door soft-close, LED on", "W01 900×2600×600 shelves:3 hang:1 drawers:2 legrabox led:top", { y: 1300, dist: 2400, fov: 46 }),
    D("W02 Cabinet 2", "Three drawers · three shelves", "The next one is all drawers and shelves.", "drawer glides ×3", "W02 shelves:3 drawers:3 legrabox", { y: 1300, dist: 2400, fov: 46 }),
    D("W03 Cabinet 3", "Flat sand-greige · 4 shelves", "And one flat sand-greige wardrobe, for contrast.", "door click", "W03 shelves:4 front Beige sabbia", { y: 1300, dist: 2400, fov: 46 })
  ],
  outro: { callout: "Next: the walk-in closet →", cta: "Design your own in Ebanist", vo: "Next, the walk-in closet." },
  music: "Intimate piano, soft strings, slowest of the series, ~60 BPM.",
  ambience: "night-quiet room tone, curtain air, soft linen foley",
  notModelled: ["curved upholstered headboard (boucle)", "mattress", "travertine nightstand tops 40 mm", "plinth LED and headboard halo"] },

{ ep: 9, room: "closet", title: "The Walk-in Closet", set: 3, spec: "dressing-calma",
  hook: { callout: "Shoe shelves tilted at 15°.", vo: "Tilted shelves show every pair.", target: { lx: 4200, lz: 3600, y: 1300 } },
  enter: { callout: "Walk-in closet · 4.8 × 3.8 m", vo: "The walk-in closet." },
  pan: [{ lx: 400, lz: 0, y: 1300, callout: "6 modules · 800 mm each" }, { lx: 2400, lz: 0, y: 1300 }, { lx: 4200, lz: 0, y: 1300 }],
  details: [
    D("S1 Shoes 1", "Tilted shelves · 15° · 9 levels", "Nine tilted shelves per tower, fifteen degrees each.", "shoe set down ×3", "S1/S2 600×2600×380, shelves:9, shelfTilt:15 (D-256)", { y: 1300, dist: 2200, fov: 46 }),
    D("I02 Jewelry island", "Island: 3 push-to-open drawers", "The island: three drawers on each side, push-to-open.", "drawer glide ×3, jewelry tick", "I01/I02 900×855×650 plinth 120 drawers:3 legrabox TIP-ON, top plin", { y: 800, dist: 2000, fov: 40 }),
    D("C03 Vitrine", "Glass vitrine · bronze frame · LED", "A glass vitrine with a bronze frame and a hidden light.", "glass tick, LED on", "C03 front vetro, matFront Metallo bronzo F528, shelves:3, led:top ledSw:hidden", { y: 1400, dist: 2500, fov: 44 }),
    D("C04 Jewelry", "Jewelry drawers · 3 + 3 shelves", "Next to it, drawers for jewelry, and shelves behind the doors.", "soft glide ×3", "C04 doors:2 shelves:3 drawers:3 legrabox, front oak", { y: 1000, dist: 2400, fov: 44 }),
    D("C05 Hangers", "Hanging rail · 2 shelves", "A full hanging module for dresses and coats.", "hanger slide", "C05 doors:2 hang:1 shelves:2 front oak", { y: 1300, dist: 2500, fov: 46 }),
    D("C06 Trousers", "Trouser module · 4 shelves · 2 drawers", "And a module for trousers, with two drawers underneath.", "drawer glide", "C06 shelves:4 drawers:2 legrabox", { y: 1000, dist: 2500, fov: 46 })
  ],
  outro: { callout: "Next: the master bathroom →", cta: "Design your own in Ebanist", vo: "Next, the master bathroom." },
  music: "Soft, airy piano with a light shimmer, ~68 BPM.",
  ambience: "fabric foley, soft hangers, room tone",
  notModelled: ["45 mm travertine top of the island", "mirror panel 900×2400", "glass details beyond the vitrine front", "plinth LED"] },

{ ep: 10, room: "bath", title: "The Master Bathroom", set: 7, spec: "baie-calma",
  hook: { callout: "A vanity that floats.", vo: "A vanity that floats.", target: { lx: 1200, lz: 400, y: 600 } },
  enter: { callout: "Master bathroom · 3.4 × 3.0 m", vo: "The master bathroom." },
  pan: [{ lx: 400, lz: 0, y: 700, callout: "3 vanity modules · 800 mm" }, { lx: 1200, lz: 0, y: 1500 }, { lx: 3000, lz: 0, y: 1200 }],
  details: [
    D("B02 Centre vanity", "Floating vanity · +280 mm", "A vanity hung two hundred eighty millimeters above the floor.", "airy whoosh, drawer glide", "B01–B03 800×540×540 sospeso lift 280, drawers:2 legrabox TIP-ON, flute:1 front oak", { y: 500, dist: 2000, fov: 40 }),
    D("B02 Centre vanity", "Fluted oak · sealed edges", "Fluted oak fronts with edges sealed against water.", "water drip, wood tap", "flute:1 (D-227), edgeSeal 'wet' (D-201)", { y: 500, dist: 1600, fov: 36 }),
    D("M02 Mirror 2", "Mirror cabinets · LED on opening", "Mirror cabinets whose light turns on as the door opens.", "door open, LED switch-on", "M01–M03 800×850×180 mirror:1 (D-202), led:top ledSw:door", { y: 1650, dist: 2000, fov: 42 }),
    D("M01 Mirror 1", "Three cabinets · 800 mm each", "Three of them, side by side, two shelves inside each.", "door soft-close", "M01–M03 doors:1 shelves:2 each", { y: 1650, dist: 2200, fov: 46 }),
    D("L01 Linen column", "Linen column · 2400 mm tall", "And a tall linen column in flat sand-greige.", "door soft-close", "L01 600×2400×400 plinth 100 doors:2 shelves:4 front Beige sabbia", { y: 1300, dist: 2200, fov: 46 })
  ],
  outro: { callout: "Next: the guest room →", cta: "Design your own in Ebanist", vo: "Next, the guest room." },
  music: "Calm piano with a long reverb tail, ~62 BPM.",
  ambience: "soft water, quiet tile room tone",
  notModelled: ["45 mm mitred travertine top", "basins and taps", "wall cladding", "niche"] },

{ ep: 11, room: "guest", title: "The Guest Room", set: 9, spec: "oaspeti-calma",
  hook: { callout: "A bed with 2 hidden drawers.", vo: "Two drawers hidden inside.", target: { lx: 2700, lz: 2600, y: 400 } },
  enter: { callout: "Guest room · 4.0 × 3.5 m", vo: "The guest room: sleep, work, store." },
  pan: [{ lx: 400, lz: 0, y: 1300, callout: "3 wardrobes · 800 mm each" }, { lx: 1600, lz: 0, y: 1300 }, { lx: 4000, lz: 1400, y: 900 }],
  details: [
    D("B01 Bed", "Bed with 2 side drawers", "A single bed with two drawers on the side.", "drawer glide ×2", "B01 letto 1350×2100 H450, bedStor drawers, bedBox sx, bedBoxN 2 (D-121)", { y: 400, dist: 2200, fov: 42 }),
    D("D01 Desk", "Desk with drawer under top", "A desk with a drawer under the top.", "drawer glide, pen set down", "D01 scrivania 1600×800×550 deskDrw:1", { y: 700, dist: 2000, fov: 40 }),
    D("D01 Desk", "Cable pass-through · Ø60", "And a pass-through for the cables.", "rubber grommet tick", "D01 deskCable:1", { y: 750, dist: 1700, fov: 38 }),
    D("G02 Cabinet 2", "Rail · 2 shelves · 2 drawers", "Wardrobe: a hanging rail, two shelves and two drawers.", "hanger slide", "G02 800×2600×600 shelves:2 hang:1 drawers:2 legrabox", { y: 1300, dist: 2300, fov: 46 }),
    D("G01 Cabinet 1", "Flat sand-greige · 4 shelves", "Next to it, plain shelves, four of them.", "door click", "G01 shelves:4 front Beige sabbia", { y: 1300, dist: 2300, fov: 46 })
  ],
  outro: { callout: "Last stop: the terrace →", cta: "Design your own in Ebanist", vo: "And finally, the terrace." },
  music: "Brighter piano and light plucks, ~82 BPM.",
  ambience: "morning light room tone, distant birds through window",
  notModelled: ["boucle headboard", "mattress", "chair", "floating shelves and top niche", "plinth LED"] },

{ ep: 12, room: "terrace", title: "The Terrace", set: 12, spec: "terasa-calma",
  hook: { callout: "Outdoor, but built like a kitchen.", vo: "Outdoors, built like indoors.", target: { lx: 2400, lz: 0, y: 900 } },
  enter: { callout: "Terrace lounge · 4.8 × 3.5 m", vo: "The terrace, the last stop." },
  pan: [{ lx: 550, lz: 0, y: 900, callout: "Buffet · 2 × 1100 mm" }, { lx: 2700, lz: 0, y: 900 }, { lx: 4500, lz: 0, y: 1000, callout: "Open to the garden" }],
  details: [
    D("T01 Sideboard 1", "Buffet · drawers · hidden LED", "A buffet with two doors, drawers and a hidden light.", "drawer glide, LED on", "T01 1100×650×600 doors:2 drawers:2 legrabox led:top; worktop 'Sideboard worktop' 20 mm quartz stand-in", { y: 650, dist: 2200, fov: 42 }),
    D("S01 Bench 1", "Benches with cushions", "Two benches, topped with cushions.", "fabric press", "S01/S02 1000×450×650 cushion:1 (D-261), doors:1", { y: 450, dist: 2300, fov: 42 }),
    D("R01 Floating shelf", "Floating shelf · 2200 mm · LED", "A floating shelf, two point two meters long, with a light.", "LED shimmer on", "R01 2200×60×320 sospeso lift 1500 led:top", { y: 1500, dist: 2800, fov: 44 }),
    D("P01 Planter", "Planter module · sand-greige", "At the end, a planter module in sand-greige.", "leaf rustle", "P01 600×900×600 shelves:0 front Beige sabbia", { y: 700, dist: 2000, fov: 40 }),
    D("T02 Sideboard 2", "Sealed edges for outdoors", "Edges are sealed against moisture, which matters outdoors.", "light wind, wood tap", "D defaults edgeSeal 'wet' (D-201)", { y: 650, dist: 1800, fov: 38 })
  ],
  outro: { callout: "Calma Materica · The Villa Tour", cta: "Design your own in Ebanist", vo: "That is the whole villa. Every piece made in Ebanist." },
  music: "The EP01 motif returns in full, slowly resolving, ~70 BPM; ends on a held chord.",
  ambience: "outdoor air, garden birds, distant sea (ambience only), wind chimes optional",
  notModelled: ["sliding glass doors (architecture)", "upholstery", "travertine and drainage of the planter", "plinth LED", "the folding flaps of the benches (modelled as solid doors)"] }
];
