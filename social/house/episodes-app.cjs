/* Scene din aplicația Ebanist, intercalate între cadrele casei 3D (alternanță: 2 cadre de casă → 1 scenă de aplicație).
 * `after` = indicele detaliului după care se inserează; `show` = ce se captează (Playwright pe aplicația reală); `gap` = ce NU e (sau nu e verificat) în aplicație.
 * Etichetele UI citate între ghilimele există în I18N en / fișierele i18n din app/ (verificat prin grep); restul sunt descrise, nu citate. */
"use strict";
const A = (after, kind, callout, show, vo, gap) => ({ after, kind, callout, show, vo, gap: gap || null });
module.exports = {
  1: [A(1, "builder", "Flutes: one setting", "Furniture builder, module H01: turn the fluted front on, the 3D preview updates live", "In Ebanist, those flutes are one setting.", "Exact label of the flute option to confirm on capture (feature D-227 exists)."),
      A(3, "part3d", "Part sheet · holes mapped", "Ebanist → part → “Part sheet” of a drawer side with its drilling positions", "Every hole is mapped on the part sheet."),
      A(5, "cutlist", "Cut list · generated", "“Cut list” tab of the hall project: piece rows with sizes and edging", "And the cut list writes itself.")],
  2: [A(1, "builder", "6 base modules · drawers", "Furniture builder: base module, “Wall-hung”, drawers 2, flute on, 6 modules side by side", "Six modules, one setting each.", "Provisional set: capture only after Set01_fisa.md refinement or label the clip as a draft."),
      A(3, "cutlist", "Cut list updates itself", "“Cut list” rows changing when a module width changes", "Change a width and every piece follows."),
      A(5, "exploded", "Exploded view · numbered parts", "“Exploded view” of a bookcase module, parts numbered as in the list", "Take it apart on screen before you cut anything.")],
  3: [A(1, "builder", "Table: radius and fluted legs", "Furniture builder, type “Table”: “Corner radius (mm)” and legs “Cylindrical, fluted”", "Radius and legs, set in seconds.", null),
      A(3, "builder", "Glass shelves · wine rack", "Furniture builder, display cabinet: glass shelves; sideboard: bottle rack columns × rows", "Glass shelves and a bottle rack are options too.", "Exact labels of the glass-shelf and bottle-rack options to confirm on capture (D-257, D-258 exist)."),
      A(5, "part3d", "3D part · hardware placed", "3D view of a drawer unit with its hardware", "See the hardware in 3D before buying it.")],
  4: [A(1, "builder", "Waterfall worktop · overhang", "Worktop of the island: waterfall on both ends, overhang 300 mm", "Waterfall ends and overhang are inputs, not drawings.", "Exact label of the waterfall option to confirm on capture (D-259 exists). The app worktop is a 20 mm quartz board; the travertine is not in the catalog."),
      A(4, "cutlist", "Cut list · every piece", "“Cut list” of the kitchen project, then “Layout” (nesting) on the boards", "Then the cut list and the board layout.")],
  5: [A(1, "builder", "Wet zone: sealed edges", "Furniture builder, module B02: sealed-edge option for wet zones", "In wet zones, edges get sealed.", "Exact label of the sealed-edge option to confirm on capture (D-201 exists)."),
      A(3, "assembly", "Assembly sheet · step by step", "“Assembly sheet”: parts list, tools, numbered steps", "And a step-by-step assembly sheet.")],
  6: [A(1, "builder", "Desk: pedestal and cable hole", "Furniture builder, type “Desk”: pedestal with 3 drawers, cable holes Ø60", "The desk pedestal and its cable hole.", "Exact labels of pedestal and cable-hole fields to confirm on capture."),
      A(3, "assembly", "Check cable holes · Ø60", "“Assembly sheet” step: “Check the cable holes (n × Ø60) before placing the top.”", "The assembly sheet even reminds you of the cable hole."),
      A(5, "cutlist", "Cut list · desk and library", "“Cut list” of the office project", "One list for the whole office.")],
  7: [A(1, "builder", "Bottle rack · 7 × 10", "Furniture builder, display cabinet: bottle rack columns 7, rows 10; 3D updates", "Seven columns, ten rows, one setting.", "Exact label of the bottle-rack option to confirm on capture (D-257 exists)."),
      A(3, "cutlist", "Cut list · glass and boards", "“Cut list” of the bar project")],
  8: [A(1, "builder", "Bed · king size", "Furniture builder, type “Bed”: width 1800, length 2200, headboard 1150", "A king bed, entered in millimeters.", null),
      A(3, "builder", "Bench · upholstered cushion", "Furniture builder, bench module: “Upholstered cushion (bench)” on", "A bench cushion is a checkbox.", null),
      A(5, "assembly", "Assembly sheet · wardrobe", "“Assembly sheet” of a wardrobe module", "And the wardrobe comes with its assembly sheet.")],
  9: [A(1, "builder", "Tilted shelf · 15°", "Furniture builder, open module: shelves 9, “Tilted shelf (°)” 15", "Tilt the shelves fifteen degrees: one field.", null),
      A(3, "part3d", "3D part · drawer runners", "3D view of an island drawer unit, hardware visible", "The drawer hardware, placed in 3D."),
      A(5, "exploded", "Exploded view", "“Exploded view” of the island module")],
  10: [A(1, "builder", "Mirror cabinet · LED on door", "Furniture builder, wall cabinet: mirror door, LED switched by the door", "Mirror door, light on the door switch.", "Exact labels of the mirror and LED-switch options to confirm on capture (D-202 exists)."),
       A(3, "cutlist", "Cut list · fluted fronts", "“Cut list” of the bathroom project")],
  11: [A(1, "builder", "Bed: side drawers", "Furniture builder, type “Bed”: “Side drawers”, left side, 2 boxes", "Two side drawers, chosen from a list.", null),
       A(3, "builder", "Desk: drawer under the top", "Furniture builder, type “Desk”: drawer under the top, cable hole", "A drawer under the desk top, one tick.", "Exact label of the desk-drawer option to confirm on capture (D-122 exists)."),
       A(4, "cutlist", "Cut list · guest room")],
  12: [A(1, "builder", "Bench: upholstered cushion", "Furniture builder, bench: “Upholstered cushion (bench)”", "The bench cushion, one checkbox.", null),
       A(3, "builder", "Floating shelf · hidden LED", "Furniture builder, wall-hung shelf with a hidden LED strip", "A floating shelf, with its light.", "Exact label of the LED option to confirm on capture."),
       A(4, "cutlist", "Cut list · outdoor set")]
};
