/* Corp liber (M6, D-232): distinta completă din motorul de panouri = distinta generatorului vechi (`buildModule`), la 0,1 mm, pe rânduri. */
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("fs"), vm = require("vm"), path = require("path");
require("../app/ebanist-pgraph.js"); require("../app/ebanist-pgraph-presets.js"); require("../app/ebanist-pgraph-free.js");
{ const c = vm.createContext({}); vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "app", "ebanist-contour.js"), "utf8"), c); globalThis.EBContour = c.EBContour; }
const F = globalThis.EBFree, E = require("./engine.js");
const S = E.appEngine(), MM = E.MM;
const mat = (tb, tk) => { S.handleIsProfile = () => false; S.state.settings = { panelL: 2800, panelW: 2070, kerf: 4, matBody: "__b", matFront: "__b", matBack: "__k", matOvr: {}, matAdd: [MM("__b", tb), MM("__k", tk)], hwProd: { guida: "blum_tandem" } }; };
const CFG = { name: "M", matBody: "__b", matFront: "__b", matBack: "__k", type: "standard", L: 1000, H: 2200, P: 600, plinth: 80, tram: 0, shelves: 2, drawers: 0, doors: 0, back: 1, hang: 0, support: "zoccolo", shelfType: "mobile" };
/* accesoriile (rânduri fără panou) nu sunt în motorul de panouri: se compară numai piesele tăiate din placă */
const ACC = /^(Piedino|Maniglia|Cerniera|Guida|Supporto|Profilo|Vite|Eccentrico|Perno|Specchio)/i;
const sig = r => [r.elemento, Math.round(r.lung * 10), Math.round(r.larg * 10), r.pz, r.bordo || ""].join("|");
function compare(cfg, t, tk, over) {
  mat(t, tk);
  const full = { ...CFG, ...cfg }, o = S.buildModule(full), Gd = S.deriveCarcass(S.carcassParams(full, {}));
  const params = { W: full.L, H: full.H, D: full.P, t_fianco: t, t_back: tk, h_zoccolo: full.plinth, n_ripiani: full.shelves, setback_ripiano: Gd.in.setback_ripiano, clearance_ripiano: Gd.in.clearance_ripiano,
    setback_zoccolo: Gd.in.setback_zoccolo, nut_d: Gd.in.nut_d, nut_off: Gd.in.nut_off, reveal: Gd.reveal, gap_ante: Gd.in.gap_ante, gap_inf: Gd.in.gap_inf, gap_sup: Gd.in.gap_sup, ...(over || {}) };
  const preset = tk <= 5 ? "in_cava" : "incassato";
  const res = F.build({ preset, params, doors: full.doors, drawers: full.drawers, fix: "" });
  assert.deepEqual(res.errors, [], JSON.stringify(res.errors));
  const mine = F.pieces(res, { name: "M", mat: "x" }).map(sig).sort(), theirs = o.pieces.filter(p => !ACC.test(p.elemento) && p.role !== "accessorio").map(sig).sort();
  assert.equal(JSON.stringify(mine), JSON.stringify(theirs));
  return res;
}
test("distinta completă: corp simplu cu rafturi, spate în cavă — rând cu rând ca generatorul vechi", () => {
  for (const L of [450, 800, 1200]) for (const t of [16, 18, 19]) for (const sh of [0, 2, 4]) compare({ L, shelves: sh, H: 1900 + sh * 50, P: 350 + sh * 60 }, t, 3);
});
test("distinta completă: cu uși (1–3), cu și fără soclu", () => {
  for (const [L, d] of [[450, 1], [800, 2], [1200, 3], [1000, 2]]) for (const pl of [0, 80, 100]) compare({ L, doors: d, plinth: pl, support: pl ? "zoccolo" : "piedini" }, 18, 3, pl ? {} : {});
});
test("distinta completă: cu sertare (cassa din lemn), lungimea glisierei din catalog", () => {
  for (const [L, P, t, d] of [[800, 600, 18, 3], [1000, 500, 19, 2], [600, 450, 16, 4], [900, 350, 18, 3]]) {
    mat(t, 3); const b = S.buildModule({ ...CFG, L, P, drawers: d, doors: 0, shelves: 0 }).boxes, side = b.find(x => x.role === "cassetto_fianco" && Math.abs(x.x1 - x.x0 - t) < 0.1);
    const fr = b.filter(x => x.role === "cassetto_frontale").sort((a, c) => a.y0 - c.y0), fo = b.find(x => x.role === "cassetto_fondo"), bs = b.filter(x => x.role === "cassetto_fianco" && Math.abs(x.x1 - x.x0 - t) < 0.1);
    compare({ L, P, drawers: d, doors: 0, shelves: 0 }, t, 3, { drw_h: Math.round(fr[0].y1 - fr[0].y0), drw_gap: fr[1] ? fr[1].y0 - fr[0].y1 : 3, drw_nl: F.nlFor(P), drw_ded: (L - 2 * t) - (Math.max(...bs.map(x => x.x1)) - Math.min(...bs.map(x => x.x0))), drw_lift: fo.y0 - fr[0].y0, drw_bot: fo.y1 - fo.y0, reveal: fr[0].x0 });
    assert.equal(side.z1 - side.z0, F.nlFor(P), "NL implicit = ce alege motorul vechi pentru D=" + P);
  }
});
test("Jacquin Monaco, Rev. C: corpurile 1000 și 800 (spate încastrat 19, 2 uși, soclu 79) — distinta completă", () => {
  for (const [L, P, sh] of [[1000, 398, 5], [800, 598, 2]]) compare({ L, P, H: 2078, shelves: sh, doors: 2, plinth: 79 }, 19, 19);
});
test("numărul NL: lista de catalog 250…600 și adâncimea; sub 280 mm de adâncime nu există sertar", () => {
  assert.deepEqual([300, 350, 400, 450, 500, 550, 600, 650, 700].map(F.nlFor), [250, 300, 350, 400, 450, 500, 550, 600, 600]);
  assert.equal(F.nlFor(200), 0);
  const r = F.build({ preset: "in_cava", params: { D: 200 }, drawers: 2 }); assert.ok(r.errors.some(e => e.code === "drawer_depth"));
});
test("combinații: uși + sertare în același plan = eroare; preset și feronerie necunoscute", () => {
  assert.ok(F.build({ doors: 2, drawers: 2 }).errors.some(e => e.code === "doors_and_drawers"));
  assert.ok(F.build({ preset: "xyz" }).errors.some(e => e.code === "preset_unknown"));
  assert.ok(F.build({ fix: "colla" }).errors.some(e => e.code === "fix_unknown"));
});
test("piesele ca rânduri manuale: material, cant, id, modulul; baza și tavanul egale se unesc", () => {
  const r = F.build({ preset: "in_cava", params: { W: 800, H: 1800, D: 500, t_fianco: 18, t_back: 3, n_ripiani: 2 }, doors: 2, fix: "confirmat" });
  assert.deepEqual(r.errors, []);
  let n = 0; const rows = F.pieces(r, { name: "Dulap A", mat: "Alb 18", matBack: "HDF 3", matFront: "Alb 18", uid: () => "u" + (++n) });
  const by = e => rows.find(x => x.elemento === e);
  assert.ok(by("Base / Cielo") && by("Base / Cielo").pz === 2 && by("Base / Cielo").bordo === "1L");
  assert.equal(by("Schienale").materiale, "HDF 3"); assert.equal(by("Schienale").bordo, ""); assert.equal(by("Anta").pz, 2); assert.equal(by("Fianco").modulo, "Dulap A");
  assert.ok(rows.every(x => x.id && x.free === "Dulap A" && x.lung > 0 && x.larg > 0));
  const s = F.summary(r); assert.ok(s.drill > 0 && s.groove === 4 && s.hw.confirmat === 8, JSON.stringify(s));
});
test("tavan înclinat prin EBFree: distinta are cotele de tăiat ale tavanului oblic și ale spatelui poligonal", () => {
  const r = F.build({ preset: "slope_x", params: { W: 1000, H0: 1800, H1: 2200, D: 600, t_fianco: 18, t_back: 3, h_zoccolo: 80, n_ripiani: 2 } });
  assert.deepEqual(r.errors, []);
  const top = r.out.rows.find(x => x.id === "top"); assert.ok(top.oblic && Math.abs(top.lung - 1043.7) < 0.1 && top.larg === 600);
  const bk = r.out.rows.find(x => x.id === "back"); assert.ok(bk.contur && bk.arie > 0);
  const rows = F.pieces(r, { name: "M", mat: "x" }); assert.ok(rows.find(x => x.elemento === "Cielo").oblic === 1);
});
test("texte: 7 limbi, aceleași substituenți, nicio cheie goală; cheile folosite de ecran există", () => {
  require("../app/ebanist-pgraph-i18n.js"); const T = globalThis.FREE_I18N_RAW, ph = s => (s.match(/\{[a-z]+\}/g) || []).sort().join();
  for (const k of Object.keys(T)) { assert.equal(T[k].length, 7, k); T[k].forEach((x, i) => { assert.ok(x && x.trim(), k + " " + i); assert.equal(ph(x), ph(T[k][0]), "substituenți " + k + " " + i); }); }
  const ui = fs.readFileSync(path.join(__dirname, "..", "app", "ebanist-pgraph-ui.js"), "utf8");
  const used = new Set([...ui.matchAll(/tx\("(fb[A-Za-z_0-9]+)"/g)].map(m => m[1]));
  ["fbP_", "fbFix_"].forEach(pre => { for (const m of ui.matchAll(new RegExp('"' + pre + '"', "g"))) used.add(pre + "x"); });
  used.forEach(k => { if (/_x$|_$/.test(k)) return; assert.ok(T[k], "lipsește cheia " + k); });
  for (const k of ["in_cava", "incassato", "applicato", "slope_x"]) assert.ok(T["fbP_" + k]); for (const k of ["none", "confirmat", "dowel", "lamello", "minifix"]) assert.ok(T["fbFix_" + k]);
  for (const c of ["doors_and_drawers", "drawer_depth", "overlap", "joint_gap", "fix_span", "generic", "build"]) assert.ok(T["fbE_" + c], c);
});
