/* Generează social/house/house-plan.json (+ house-plan.svg) din tabelul de amplasare de mai jos.
 *   node social/house/build-plan.cjs
 * Dimensiunile camerelor și înălțimile se CITESC din survey-ul specurilor (social/lux/specs/*.cjs); aici sunt doar originea, rotația, ușile, ferestrele, scara. */
"use strict";
const fs = require("fs"), path = require("path");
const HP = require("./house-plan.cjs");
const { renderSvg } = require("./house-svg.cjs");
const R = (id, name, set, spec, floor, x, z, rot, extra) => Object.assign({ id, name, set, spec, floor, x, z, rot }, extra || {});
const layout = [
  R("hall", "Entrance hall", 8, "hol-calma", 0, 1600, 0, 180),
  R("living", "Living room", 1, "living-calma", 0, 5900, 0, 0, { provisional: true }),
  R("dining", "Dining room", 5, "sufragerie-calma", 0, 12200, 0, 0),
  R("kitchen", "Kitchen", 4, "bucatarie-calma", 0, 17100, 0, 0),
  R("laundry", "Laundry room", 11, "spalatorie-calma", 0, 17200, 4300, 180),
  R("office", "Home office", 6, "birou-calma", 0, 12300, 4300, 0),
  R("bar", "Home bar & wine room", 10, "bar-calma", 0, 8000, 5100, 180),
  R("terrace", "Terrace lounge", 12, "terasa-calma", 0, 200, 5100, 0, { open: ["S", "W"] }),
  R("stair_g", "Stair hall", null, null, 0, 5100, 5100, 0, { w: 2800, d: 5800, h: 2800 }),
  R("bedroom", "Master bedroom", 2, "dormitor-calma", 1, 8000, 4700, 180),
  R("closet", "Walk-in closet", 3, "dressing-calma", 1, 11700, 4300, 0),
  R("bath", "Master bathroom", 7, "baie-calma", 1, 16600, 4300, 0),
  R("guest", "Guest room", 9, "oaspeti-calma", 1, 1000, 5100, 0),
  R("stair_u", "Upper landing", null, null, 1, 5100, 5100, 0, { w: 2800, d: 5800, h: 2800 })
];
layout.forEach(r => { if (r.spec) { const D = HP.specDims(HP.loadSpec(r.spec)); r.w = D.w; r.d = D.d; r.h = D.h; } r.furnitureSide = r.spec ? HP.furnitureSide(r.rot) : null; });
const door = (id, a, wall, c, b, extra) => Object.assign({ id, a, wall, c, b: b || null, w: 900, h: 2100 }, extra || {});
const doors = [
  door("D01", "hall", "N", 3700, null, { w: 1200, h: 2400, entrance: true, name: "Front door" }),
  door("D02", "hall", "E", 1500, "living"),
  door("D03", "living", "E", 3500, "dining"),
  door("D04", "dining", "E", 3500, "kitchen"),
  door("D05", "kitchen", "S", 18000, "laundry"),
  door("D06", "laundry", "W", 6000, "office"),
  door("D07", "office", "W", 6000, "bar"),
  door("D08", "bar", "W", 5900, "stair_g"),
  door("D09", "living", "S", 6900, "stair_g"),
  door("D10", "stair_g", "W", 6800, "terrace"),
  door("D11", "stair_u", "E", 5800, "bedroom"),
  door("D12", "bedroom", "E", 6300, "closet"),
  door("D13", "closet", "E", 6000, "bath"),
  door("D14", "stair_u", "W", 7950, "guest")
];
const win = (id, room, wall, c, w, sill, h) => ({ id, room, wall, c, w, sill, h });
const windows = [
  win("W01", "hall", "W", 1500, 1200, 900, 1200),
  win("W02", "living", "W", 4100, 1200, 900, 1200),
  win("W03", "dining", "N", 14600, 2000, 1000, 1200),
  win("W04", "kitchen", "E", 2100, 1800, 900, 1300),
  win("W05", "laundry", "E", 5900, 1000, 1000, 1000),
  win("W06", "office", "S", 14700, 2000, 900, 1400),
  win("W07", "stair_g", "W", 9600, 1200, 600, 1800),
  win("W08", "stair_g", "S", 6500, 1400, 600, 1800),
  win("W09", "bedroom", "N", 9800, 1400, 1300, 900),
  win("W11", "closet", "S", 13500, 1800, 900, 1200),
  win("W12", "bath", "E", 5800, 1200, 900, 1200),
  win("W13", "guest", "N", 4200, 1200, 900, 1200),
  win("W14", "guest", "W", 6850, 1400, 900, 1200),
  win("W15", "guest", "S", 2000, 1000, 900, 1200),
  win("W16", "stair_u", "W", 9600, 1200, 600, 1800),
  win("W17", "stair_u", "S", 6500, 1400, 600, 1800)
];
const plan = {
  name: "Villa Calma Materica", units: "mm", axes: "X east, Y up, Z south (plan y down); room origin = NW corner of footprint",
  floorHeight: HP.FLOOR_H, wallThickness: { exterior: HP.EXT, interior: HP.INT },
  floors: [{ id: 0, name: "Ground floor", y: 0 }, { id: 1, name: "First floor", y: HP.FLOOR_H }],
  rooms: layout, doors, windows,
  stairs: [{ id: "S1", name: "Main stair", fromRoom: "stair_g", toRoom: "stair_u", x0: 6900, z0: 6900, x1: 7900, z1: 10900, dir: "S", width: 1000,
    risers: 16, riser: 200, treads: 15, tread: 260, bottom: { floor: 0, x: 7400, z: 6800 }, top: { floor: 1, x: 7400, z: 10900 }, arrival: { floor: 1, x: 6300, z: 10600 },
    note: "Straight flight rising towards the south along the east side of the stair hall; the first-floor slab is open over it (void)." }],
  voids: [{ floor: 1, x0: 6900, z0: 6900, x1: 7900, z1: 10900, for: "S1" }],
  episodes: [8, 1, 5, 4, 11, 6, 10, 2, 3, 7, 9, 12].map((set, i) => ({ ep: i + 1, set, room: layout.find(r => r.set === set).id })),
  notes: [
    "Set 1 (living) is provisional: Set01_fisa.md is missing, the set was rebuilt from three hero images.",
    "Stair hall and landing have no furniture set (circulation); their 2800 x 5800 mm size and the stair geometry are layout decisions, not taken from a spec.",
    "The guest room sits above the ground-floor terrace footprint; the terrace is open to the south and west (railing).",
    "Window and door positions are layout decisions, validated against the furniture footprints of each spec."
  ]
};
plan.walls = HP.deriveWalls(plan);
const errs = HP.validate(plan);
if (errs.length) { console.error(errs.join("\n")); process.exit(1); }
fs.writeFileSync(path.join(__dirname, "house-plan.json"), JSON.stringify(plan, null, 1) + "\n");
fs.writeFileSync(path.join(__dirname, "house-plan.svg"), renderSvg(plan, fs.existsSync(path.join(__dirname, "tour-path.json")) ? JSON.parse(fs.readFileSync(path.join(__dirname, "tour-path.json"), "utf8")) : null));
console.log("ok: %d rooms, %d doors, %d windows, %d walls", plan.rooms.length, plan.doors.length, plan.windows.length, plan.walls.length);
