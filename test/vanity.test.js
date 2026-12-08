/* Ebanist — Bază sub lavoar (D-200).
 *
 *   node --test test/vanity.test.js
 *
 * Nu se verifică ce sifon e „bun”: cotele din `ebanist-vanity-data.js` sunt estimări.
 * Se verifică că tot ce iese din modul trece prin motorul EXISTENT fără să-l ocolească:
 * corpul se închide la 0 mm, invarianții trec, decupajul din spate cade în spate,
 * sertarul rămâne sub sifon, fronturile se leagă la rost de 3 mm, aceeași intrare dă aceeași
 * ieșire, și textele au toate cele 7 limbi cu aceleași {substituții}.
 */
const { test, describe } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs"), vm = require("vm"), path = require("path");
const E = require("./engine.js");
const S = E.appEngine(), MM = E.MM;
const APP = path.join(__dirname, "..", "app");
for (const f of ["ebanist-ops.js", "ebanist-vanity-data.js", "ebanist-vanity.js", "ebanist-vanity-i18n.js"])
  vm.runInContext(fs.readFileSync(path.join(APP, f), "utf8"), S, { filename: f });
const V = vm.runInContext("EBVanity", S);
const I18N = vm.runInContext("VANITY_I18N_RAW", S);

const J = x => JSON.parse(JSON.stringify(x));
const arr = x => Array.from(x || []);
function settings() {
  S.state.settings = { panelL: 2800, panelW: 2070, kerf: 4, matBody: "__b", matFront: "__f", matBack: "__k",
    matOvr: {}, matAdd: [MM("__b", 19), MM("__f", 19), MM("__k", 3)], hwProd: { guida: "blum_tandem" } };
}
const T = 19;
const mk = o => J(V.build(Object.assign({ t: T }, o)));
function engine(cfg) {
  settings();
  const full = Object.assign({ name: "Vanity", matBody: "__b", matFront: "__f", matBack: "__k" }, J(cfg));
  const b = S.buildModule(full);
  const G = S.deriveCarcass(S.carcassParams(full, {}));
  return { b, G, full, pieces: b.pieces,
    close: arr(S.validateCarcassClosure(full, b.pieces, G)), inv: arr(S.failedInvariants(full, b.pieces, G, {})) };
}
const row = (r, role) => r.pieces.filter(p => p.role === role);

describe("Bază sub lavoar — soluțiile trec prin motor", () => {
  const CASES = {
    "doors": { basin: "incastrat", layout: "doors", W: 800 },
    "doors 1 ușă": { basin: "incastrat", layout: "doors", W: 450 },
    "drawer": { basin: "incastrat", layout: "drawer", W: 800 },
    "drawer + uși sus": { basin: "incastrat", layout: "drawer", upper: "door", W: 800 },
    "drawer pe picioare/soclu": { basin: "incastrat", layout: "drawer", W: 800, support: "zoccolo", plinth: 100, H: 800 },
    "bol, capac plin": { basin: "bol", layout: "drawer", W: 600 },
    "side stânga": { basin: "incastrat", layout: "side", W: 900, waste: { x: 250 } },
    "side dreapta": { basin: "integrat", layout: "side", side: "right", W: 1000, waste: { x: 800 }, n: 3 }
  };
  for (const [name, o] of Object.entries(CASES)) {
    test(name + ": fără erori, corpul se închide la 0 mm, invarianții trec", () => {
      const r = mk(o);
      assert.deepEqual(r.errors, [], JSON.stringify(r.errors));
      const e = engine(r.cfg);
      assert.deepEqual(e.close, [], "închidere: " + JSON.stringify(e.close));
      assert.deepEqual(e.inv, [], "invarianți: " + JSON.stringify(e.inv));
      const L = S.validateLayout(Object.assign({ matBody: "__b" }, J(r.cfg)), e.G);
      assert.deepEqual(arr(L.errors), [], JSON.stringify(arr(L.errors)));
    });
  }

  test("decupajul din spate e în spate: spatele rămâne o piesă, cotele din intrare", () => {
    const r = mk({ basin: "incastrat", layout: "doors", W: 800, waste: { x: 400, y: 300, w: 160, h: 180, measured: true } });
    assert.deepEqual(r.cfg.backCutouts, [{ x: 320, y: 300, w: 160, h: 180 }]);
    assert.deepEqual(r.warnings, [], "cotele măsurate nu mai poartă avertisment de estimare");
    assert.equal(row(engine(r.cfg), "schienale").length, 1);
  });

  test("sertarul stă sub sifon: partea de sus a zonei = jos de sifon − aer", () => {
    /* H 700, t 19 → yIn1 681; sifon 250 → 431; aer 20 → 411; baza interioară 19 */
    const r = mk({ basin: "incastrat", layout: "drawer", W: 800 });
    assert.deepEqual(r.cfg.drawerBlocks, [{ col: 1, yStart: 19, yEnd: 411, n: 1 }]);
    assert.equal(r.info.trapBottom, 431);
    assert.ok(r.cfg.backCutouts[0].y >= 411, "țeava iese deasupra sertarului");
  });

  test("blatul urmează lavoarul: castronul = capac plin, restul = traverse (D-72)", () => {
    assert.equal(mk({ basin: "bol", layout: "doors" }).cfg.top, "plin");
    assert.equal(mk({ basin: "incastrat", layout: "doors" }).cfg.top, "traverse");
    assert.equal(mk({ basin: "integrat", layout: "doors" }).cfg.top, "traverse");
    assert.ok(row(engine(mk({ basin: "incastrat", layout: "doors" }).cfg), "traversa_cielo").length > 0);
  });

  test("side: fără cotă măsurată, evacuarea stă în mijlocul coloanei sifonului (nu al corpului)", () => {
    const l = mk({ basin: "incastrat", layout: "side", W: 800 }), r = mk({ basin: "incastrat", layout: "side", side: "right", W: 800 });
    assert.deepEqual(l.errors, []); assert.deepEqual(r.errors, []);
    /* stânga: coloana 19–419, mijloc 219 → deschidere 200 lățime de la 119; dreapta: 381–781, mijloc 581 → de la 481 */
    assert.equal(l.cfg.backCutouts[0].x, 119);
    assert.equal(r.cfg.backCutouts[0].x, 481);
  });

  test("side: fronturile se leagă la 3 mm între ușă și sertare", () => {
    const r = mk({ basin: "incastrat", layout: "side", W: 900, waste: { x: 250 } });
    const e = engine(r.cfg);
    const door = r.cfg.fronts[0], dr = row(e, "cassetto_frontale")[0];
    /* sertarul: de la mijlocul setto-ului + 1,5 până la W − 3 (motorul: DRAW_GAP / reveal) */
    const drawX0 = 900 - 3 - +dr.larg;
    assert.ok(Math.abs((drawX0 - (door.x + door.w)) - 3) <= 1, "rost ușă–sertar ≈ 3 mm: " + (drawX0 - (door.x + door.w)));
    assert.equal(door.x, 3, "ușa pornește la `reveal` = 3");
  });
});

describe("Bază sub lavoar — ce nu are loc e eroare, nu piesă mutată", () => {
  test("sertar sub sifon prea jos", () => {
    const r = mk({ basin: "incastrat", layout: "drawer", H: 380 });
    assert.equal(r.errors[0].k, "kvNoRoom");
    assert.equal(r.cfg, undefined);
  });
  test("țeava ar lovi sertarul", () => {
    const r = mk({ basin: "incastrat", layout: "drawer", waste: { y: 200 } });
    assert.ok(r.errors.some(e => e.k === "kvPipeDrawer"));
  });
  test("evacuarea în afara coloanei sifonului", () => {
    const r = mk({ basin: "incastrat", layout: "side", W: 900, waste: { x: 700 } });
    assert.ok(r.errors.some(e => e.k === "kvWasteCol"));
  });
  test("deschiderea iese din corp", () => {
    const r = mk({ basin: "incastrat", layout: "doors", W: 800, waste: { x: 20 } });
    assert.ok(r.errors.some(e => e.k === "kvWasteOut"));
  });
  test("coloane prea înguste, lățime și lavoar necunoscut", () => {
    assert.equal(mk({ layout: "side", W: 900, sinkCol: 200 }).errors[0].k, "kvSinkCol");
    assert.equal(mk({ layout: "side", W: 500, sinkCol: 400 }).errors[0].k, "kvDrawerCol");
    assert.equal(mk({ W: 200 }).errors[0].k, "kvWidth");
    assert.equal(mk({ basin: "nimic" }).errors[0].k, "kvBasin");
  });
  test("fără grosime nu există valoare ascunsă (D-41)", () => {
    assert.equal(J(V.build({ basin: "incastrat" })).errors[0].k, "kvNoT");
  });
  test("o ieșire cu eroare de motor e prinsă de motor, nu ascunsă", () => {
    /* decupaj care n-ar încăpea în spate: motorul îl respinge */
    const r = mk({ basin: "incastrat", layout: "doors", W: 800, waste: { x: 400, y: 5000, w: 200, h: 200 } });
    settings();
    assert.throws(() => S.buildModule(Object.assign({ name: "V", matBody: "__b", matFront: "__f", matBack: "__k" }, J(r.cfg))));
  });
});

describe("Bază sub lavoar — determinism și estimări", () => {
  test("aceeași intrare → aceeași ieșire", () => {
    const o = { basin: "incastrat", layout: "side", W: 900, waste: { x: 250 } };
    assert.deepEqual(mk(o), mk(o));
  });
  test("cotele implicite sunt estimări și avertismentul o spune", () => {
    const r = mk({ basin: "incastrat", layout: "doors" });
    assert.ok(r.warnings.some(w => w.k === "kvEstWaste"));
    assert.equal(S.VANITY_DATA.waste.est, true);
    assert.equal(S.VANITY_DATA.trapDrop.est, true);
  });
  test("valorile de pornire", () => {
    assert.deepEqual(J(V.defaults("bol")), { basin: "bol", W: 600, H: 550, P: 460, top: "plin", trapDrop: 230, est: true });
  });
  test("un proiect fără bază sub lavoar nu e atins: corpul `bagno` din PRESETS rămâne ce era", () => {
    const base = { type: "standard", L: 900, L2: 900, H: 550, P: 460, plinth: 0, tram: 0, shelves: 0, drawers: 2, doors: 0, back: 1, hang: 0, support: "sospeso", handles: "push" };
    const e = engine(base);
    assert.deepEqual(e.close, []);
    assert.equal(row(e, "cassetto_frontale").reduce((n, p) => n + p.pz, 0), 2);
  });
});

describe("Bază sub lavoar — texte", () => {
  const subs = s => (s.match(/\{[a-zA-Z0-9]+\}/g) || []).sort().join(",");
  test("fiecare cheie are 7 limbi nevide și aceleași {substituții}", () => {
    for (const [k, v] of Object.entries(J(I18N))) {
      assert.equal(v.length, 7, k);
      v.forEach((s, i) => assert.ok(typeof s === "string" && s.trim().length, k + "[" + i + "]"));
      v.forEach((s, i) => assert.equal(subs(s), subs(v[0]), k + "[" + i + "] substituții"));
    }
  });
  test("fiecare cheie de eroare / avertisment / notă din modul are text", () => {
    const src = fs.readFileSync(path.join(APP, "ebanist-vanity.js"), "utf8");
    const keys = new Set([...src.matchAll(/k: "(kv[A-Za-z]+)"/g)].map(m => m[1]));
    assert.ok(keys.size >= 12, "chei găsite: " + keys.size);
    for (const k of keys) assert.ok(J(I18N)[k], "lipsește textul pentru " + k);
  });
  test("cheile de interfață: lavoare, soluții, câmpuri", () => {
    const I = J(I18N);
    for (const b of V.basins()) assert.ok(I["vnBasin_" + b], b);
    for (const l of V.layouts()) assert.ok(I["vnLay_" + l], l);
  });
});

describe("Cant sigilat (D-201)", () => {
  const bordoOf = (e, role) => e.pieces.filter(p => p.role === role).map(p => p.bordo);
  const SEALED = ["fianco", "base", "traversa_cielo"];
  test("baza sub lavoar are edgeSeal: toate muchiile structurii cantuite, spatele neatins", () => {
    const r = mk({ basin: "incastrat", layout: "drawer", W: 800 });
    assert.equal(r.cfg.edgeSeal, "wet");
    const e = engine(r.cfg);
    SEALED.forEach(role => { assert.ok(bordoOf(e, role).length, role); assert.ok(bordoOf(e, role).every(b => b === "2L+2C"), role + " " + bordoOf(e, role)); });
    assert.deepEqual(J(bordoOf(e, "schienale")), [""]);
    assert.deepEqual(e.close, []); assert.deepEqual(e.inv, []);
  });
  test("side: și setto-ul e cantuit pe tot conturul", () => {
    const e = engine(mk({ basin: "incastrat", layout: "side", W: 900 }).cfg);
    assert.ok(bordoOf(e, "divisorio").every(b => b === "2L+2C"));
  });
  test("seal:false sau un corp fără edgeSeal = distinta de dinainte (doar muchia din față)", () => {
    const r = mk({ basin: "incastrat", layout: "doors", W: 800, seal: false });
    assert.equal(r.cfg.edgeSeal, undefined);
    const e = engine(r.cfg);
    /* fiancurile au deja 4 muchii; baza și traversa doar fața */
    assert.ok(bordoOf(e, "base").every(b => b === "1L") && bordoOf(e, "traversa_cielo").every(b => b === "1L"));
    const base = { type: "standard", L: 900, L2: 900, H: 550, P: 460, plinth: 0, tram: 0, shelves: 0, drawers: 2, doors: 0, back: 1, hang: 0, support: "sospeso", handles: "push" };
    assert.ok(bordoOf(engine(base), "base_cielo").every(b => b === "1L"));
  });
  test("cantul sigilat se vede în metri: mai mulți decât cu muchia din față", () => {
    const off = engine(mk({ basin: "incastrat", layout: "doors", W: 800, seal: false }).cfg);
    const on = engine(mk({ basin: "incastrat", layout: "doors", W: 800 }).cfg);
    const mm = e => e.pieces.reduce((n, p) => n + S.bandingMm(p.bordo, p.lung, p.larg, p.angL, p.angR, p.shape, p.perim) * p.pz, 0);
    assert.ok(mm(on) > mm(off) + 1000, mm(off) + " → " + mm(on));   // baza (762) și 2 traverse (762) primesc și muchiile lungi din spate și cele scurte
  });
});

describe("Dulap cu oglindă și LED (D-202)", () => {
  const mm = o => J(V.buildMirror(Object.assign({ t: T }, o)));
  const CASES = { "implicit": {}, "o ușă": { W: 400 }, "lat, 3 rafturi": { W: 1000, shelves: 3 }, "fără rafturi": { shelves: 0 }, "fără LED": { led: false },
                  "fără oglindă": { mirror: false }, "senzor vizibil": { ledSw: "visible" }, "adânc": { P: 250 } };
  for (const [name, o] of Object.entries(CASES)) test("trece prin motor: " + name, () => {
    const r = mm(o);
    assert.deepEqual(r.errors, [], JSON.stringify(r.errors));
    const e = engine(r.cfg);
    assert.deepEqual(e.close, [], "închidere"); assert.deepEqual(e.inv, [], "invarianți");
    assert.equal(r.cfg.support, "sospeso"); assert.equal(e.pieces.filter(p => p.role === "fianco").length > 0, true);
  });
  test("oglinda: un rând-accesoriu pe fiecare ușă, de mărimea ușii, din materialul oglinzii", () => {
    const e = engine(mm({ W: 800 }).cfg);
    const doors = e.pieces.filter(p => p.role === "frontale" && /^Anta/.test(p.elemento));
    const mir = e.pieces.filter(p => p.elemento === "Specchio anta");
    assert.equal(mir.length, doors.length); assert.ok(mir.length >= 1);
    mir.forEach((m, i) => { assert.equal(m.lung, doors[i].lung); assert.equal(m.larg, doors[i].larg); assert.equal(m.pz, doors[i].pz); assert.equal(m.role, "accessorio"); assert.match(m.mat, /specchio/); assert.equal(m.bordo, ""); });
    assert.equal(mm({ W: 800 }).info.mirrorDoors, 2);
  });
  test("fără oglindă = fără rânduri de oglindă; un corp obișnuit nu primește niciodată", () => {
    assert.equal(engine(mm({ mirror: false }).cfg).pieces.filter(p => p.elemento === "Specchio anta").length, 0);
    const plain = { type: "standard", L: 600, H: 700, P: 150, plinth: 0, tram: 0, shelves: 1, drawers: 0, doors: 2, back: 1, hang: 0, support: "sospeso", handles: "push" };
    assert.equal(engine(plain).pieces.filter(p => p.elemento === "Specchio anta").length, 0);
  });
  test("LED: lungimea benzii = lumina interioară; fără LED nu există rând de bandă", () => {
    const r = mm({ W: 600 }), e = engine(r.cfg);
    assert.equal(r.info.ledLen, 600 - 2 * T);
    const led = e.pieces.filter(p => /LED/.test(p.mat || ""));
    assert.equal(led.length, 1); assert.equal(led[0].lung, 600 - 2 * T);
    assert.equal(engine(mm({ led: false }).cfg).pieces.filter(p => /LED/.test(p.mat || "")).length, 0);
  });
  test("cantul sigilat e implicit și se poate scoate", () => {
    assert.equal(mm({}).cfg.edgeSeal, "wet"); assert.equal(mm({ seal: false }).cfg.edgeSeal, undefined);
  });
  test("ce nu are loc e eroare, nu piesă mutată", () => {
    assert.equal(mm({ W: 200 }).errors[0].k, "kvmWidth");
    assert.equal(mm({ H: 1200 }).errors[0].k, "kvmHeight");
    assert.equal(mm({ P: 50 }).errors[0].k, "kvmDepth");
    assert.equal(mm({ H: 400, shelves: 4 }).errors[0].k, "kvmShelves");
    assert.equal(mm({ W: 900, doors: 1 }).errors[0].k, "kvmDoor1");
    assert.equal(J(V.buildMirror({ W: 600 })).errors[0].k, "kvNoT");
  });
  test("numărul de uși automat și rafturile egale", () => {
    assert.equal(mm({ W: 450 }).info.doors, 1); assert.equal(mm({ W: 451 }).info.doors, 2);
    const r = mm({ shelves: 2, H: 700 }); assert.equal(r.info.secH, Math.round((700 - 2 * T) / 3 * 10) / 10);
  });
  test("adâncimea e estimare până bifezi măsurat; determinism", () => {
    assert.ok(mm({}).warnings.some(w => w.k === "kvmEstDepth"));
    assert.ok(!mm({ measured: true }).warnings.some(w => w.k === "kvmEstDepth"));
    assert.deepEqual(mm({ W: 700 }), mm({ W: 700 }));
  });
  test("baza sub lavoar de dinainte rămâne neschimbată (fără oglindă, fără LED)", () => {
    const c = mk({ basin: "incastrat", layout: "doors", W: 800 }).cfg;
    assert.equal(c.mirror, undefined); assert.equal(c.led, undefined);
  });
});

describe("Coloană de baie (D-203)", () => {
  const mc = o => J(V.buildColumn(Object.assign({ t: T }, o)));
  const CASES = { "implicit (două uși)": {}, "ușă jos, rafturi sus": { layout: "open" }, "sertare jos, ușă sus": { layout: "drawers", drawersN: 3 },
                  "suspendată": { support: "sospeso" }, "balamale pe dreapta": { side: "right" }, "o ușă (coloană scurtă)": { layout: "door", H: 1400, shelves: 2 },
                  "fără rafturi": { shelves: 0 }, "îngustă 250": { W: 250 }, "lată 600": { W: 600 } };
  for (const [name, o] of Object.entries(CASES)) test("trece prin motor: " + name, () => {
    const r = mc(o);
    assert.deepEqual(r.errors, [], JSON.stringify(r.errors));
    const e = engine(r.cfg);
    assert.deepEqual(e.close, [], "închidere"); assert.deepEqual(e.inv, [], "invarianți");
    const lay = S.validateLayout(Object.assign({ name: "C", matBody: "__b", matFront: "__f", matBack: "__k" }, J(r.cfg)), e.G);
    assert.deepEqual(arr(lay.errors), [], "validateLayout");
  });
  test("raftul fix stă la cota de despărțire, rafturile de sus sunt egale", () => {
    const r = mc({ shelves: 3 }), e = engine(r.cfg);
    const ys = r.cfg.partitions.map(p => p.y).sort((a, b) => a - b);
    assert.equal(ys.length, 4);
    assert.ok(Math.abs(ys[0] + T / 2 - r.info.yMid) < 0.2, "raft fix la yMid");
    const gaps = ys.slice(1).map((y, i) => y - ys[i]);
    gaps.slice(1).forEach(g => assert.ok(Math.abs(g - gaps[1]) < 0.3, "egale " + gaps));
    assert.equal(row(e, "ripiano").reduce((n, p) => n + p.pz, 0), 4);
  });
  test("sertare jos: blocul de sertare se oprește sub raftul fix", () => {
    const r = mc({ layout: "drawers", drawersN: 2 });
    assert.equal(r.cfg.drawerBlocks[0].n, 2);
    assert.ok(r.cfg.drawerBlocks[0].yEnd <= r.info.yMid - T / 2 + 0.01);
    assert.equal(r.cfg.fronts.length, 1);   // numai ușa de sus
  });
  test("ce nu are loc e eroare, nu piesă mutată", () => {
    assert.equal(mc({ W: 200 }).errors[0].k, "kvcWidth");
    assert.equal(mc({ H: 3000 }).errors[0].k, "kvcHeight");
    assert.equal(mc({ P: 100 }).errors[0].k, "kvcDepth");
    assert.equal(mc({ layout: "door" }).errors[0].k, "kvcDoorTall");        // 1800 mm nu stă într-o singură ușă
    assert.equal(mc({ lowH: 200 }).errors[0].k, "kvcLow");
    assert.equal(mc({ lowH: 1500 }).errors[0].k, "kvcLow");
    assert.equal(mc({ shelves: 6, H: 1300 }).errors[0].k, "kvcShelves");
    assert.equal(mc({ layout: "drawers", drawersN: 4, lowH: 330 }).errors[0].k, "kvcDrawer");
    assert.equal(J(V.buildColumn({ W: 350 })).errors[0].k, "kvNoT");
  });
  test("estimare de adâncime până la „măsurat”, notă de fixare la perete, determinism", () => {
    assert.ok(mc({}).warnings.some(w => w.k === "kvcEstDepth"));
    assert.ok(!mc({ measured: true }).warnings.some(w => w.k === "kvcEstDepth"));
    assert.ok(mc({}).notes.some(n => n.k === "kvcNoteAnchor"));
    assert.deepEqual(mc({ W: 400 }), mc({ W: 400 }));
    assert.equal(mc({ seal: false }).cfg.edgeSeal, undefined);
  });
});
