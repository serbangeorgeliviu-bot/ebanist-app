/* Perete media (D-265, 5.172.0): televizor pe perete și șemineu pe bioetanol într-o nișă, mâner bronz 300, referința panoului de travertin din living.
 *   node --test media.test.js */
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const E = require("./engine.js");
const S = E.appEngine(), MM = E.MM;
const html = fs.readFileSync(path.join(__dirname, "..", "app", "index.html"), "utf8");
const viewer = fs.readFileSync(path.join(__dirname, "..", "app", "viewer3d.js"), "utf8");
const J = o => JSON.parse(JSON.stringify(o));
function gen(cfg) {
  S.handleIsProfile = () => false;
  S.state.settings = { panelL: 2800, panelW: 2070, kerf: 4, matBody: "__b", matFront: "__b", matBack: "__k", matOvr: {}, matAdd: [MM("__b", 18), MM("__k", 3)], hwProd: { guida: "blum_tandem" } };
  return S.buildModule(Object.assign({ type: "standard", name: "M", matBody: "__b", matFront: "__b", matBack: "__k", plinth: 0, support: "sospeso", back: 1 }, cfg));
}
const hash = o => crypto.createHash("sha1").update(JSON.stringify(o)).digest("hex").slice(0, 12);
/* panoul din living: L 1900, H 2070, P 200, trei fronturi în jurul nișei de 1300 × 330 */
const PANEL = { L: 1900, H: 2070, P: 200, fronts: [{ x: 0, y: 0, w: 298, h: 2070, hinge: "left", handle: "none" }, { x: 1602, y: 0, w: 298, h: 2070, hinge: "right", handle: "none" }, { x: 300, y: 332, w: 1300, h: 1738, hinge: "left", handle: "none" }] };
const MED = { tv: 58, tvY: 600, fireplace: 1, fireW: 1300, fireH: 330 };
const rowsOf = b => b.pieces.filter(r => /Televisore|Caminetto|Rivestimento nicchia/.test(r.elemento));

test("fără câmpurile noi distinta și cutiile sunt cele de dinainte (amprentă pe 4 configurații)", () => {
  const cfgs = [{ L: 800, H: 720, P: 500, doors: 2, shelves: 1 }, { L: 1200, H: 450, P: 420, drawers: 2 }, PANEL, { L: 600, H: 2700, P: 360, doors: 1, mirror: 1 }];
  cfgs.forEach(c => {
    const a = gen(c), z = gen({ ...c, tv: 0, fireplace: 0, tvY: 0, fireW: 0, fireH: 0 });
    assert.equal(hash([a.pieces, a.boxes]), hash([z.pieces, z.boxes]));
    assert.equal(rowsOf(a).length, 0);
    assert.ok(!a.boxes.some(x => /^(tv|camino|fiamma)$/.test(x.role)));
  });
});

test("televizor: 58\" = 1284 × 722,3 mm (16:9), centrat, rând-accesoriu cu est, cutii 3D `tv`, în fața fronturilor", () => {
  const a = gen({ ...PANEL, tv: 58, tvY: 600 }), rows = rowsOf(a);
  assert.equal(rows.length, 1);
  const r = rows[0]; assert.equal(r.elemento, "Televisore a muro"); assert.equal(r.role, "accessorio"); assert.equal(r.est, 1); assert.equal(r.pz, 1);
  assert.equal(r.lung, 1284); assert.equal(r.larg, 722.3);
  const bx = a.boxes.filter(x => x.role === "tv"); assert.equal(bx.length, 2);
  const o = bx[0]; assert.equal(o.kind, "m"); assert.equal(Math.round((o.x0 + o.x1) / 2), 950); assert.equal(o.y0, 600);
  const zf = Math.max(...a.boxes.filter(x => x.kind === "f").map(x => x.z1)); assert.ok(o.z0 > zf);
  assert.equal(hash(a.boxes), hash(gen({ ...PANEL, tv: 58, tvY: 600 }).boxes));   /* determinist */
});

test("televizor: diagonală în afara 32–86, ecran prea mare, sub vârf = avertisment, fără rând", () => {
  assert.equal(gen({ ...PANEL, tv: 20 }).warn.mediaUnsupported.tv, "range");
  assert.equal(gen({ ...PANEL, tv: 90 }).warn.mediaUnsupported.tv, "range");
  assert.equal(gen({ ...PANEL, tv: 86, tvY: 1700 }).warn.mediaUnsupported.tv, "range");
  assert.equal(gen({ L: 900, H: 2070, P: 200, tv: 65 }).warn.mediaUnsupported.tv, "range");
  assert.equal(rowsOf(gen({ ...PANEL, tv: 20 })).length, 0);
});

test("șemineu: nișa 1300 × 330 se desenează în gol: 3 plăci de bronz + arzător + flacără; 3 rânduri est; nicio piesă mutată", () => {
  const a = gen({ ...PANEL, fireplace: 1, fireW: 1300, fireH: 330 }), z = gen(PANEL);
  assert.equal(a.warn.mediaUnsupported, undefined);
  const rows = rowsOf(a); assert.equal(rows.length, 3);
  assert.ok(rows.every(r => r.est === 1 && r.role === "accessorio"));
  assert.equal(rows.find(r => /Caminetto/.test(r.elemento)).lung, 1000);
  assert.equal(a.boxes.filter(x => x.role === "camino").length, 4);
  assert.equal(a.boxes.filter(x => x.role === "fiamma").length, 1);
  const flat = c => c.boxes.filter(x => x.kind === "p" || x.kind === "f");
  assert.equal(hash(flat(a)), hash(flat(z)));      /* panourile și fronturile sunt aceleași */
  assert.equal(hash(a.pieces.filter(r => !/Caminetto|Rivestimento/.test(r.elemento))), hash(z.pieces));
  /* căptușeala nu intră în niciun front */
  a.boxes.filter(x => x.role === "camino").forEach(m => a.boxes.filter(x => x.kind === "f").forEach(f => assert.ok(!(m.x0 < f.x1 && m.x1 > f.x0 && m.y0 < f.y1 && m.y1 > f.y0 && m.z0 < f.z1 && m.z1 > f.z0))));
});

test("șemineu: front peste nișă = blocked; corp prea puțin adânc = shallow; fără spate = noback; lățime/înălțime în afara limitelor = range", () => {
  assert.equal(gen({ L: 1900, H: 2070, P: 200, fireplace: 1, doors: 2 }).warn.mediaUnsupported.fireplace, "blocked");
  assert.equal(gen({ ...PANEL, P: 150, fireplace: 1 }).warn.mediaUnsupported.fireplace, "shallow");
  assert.equal(gen({ ...PANEL, back: 0, fireplace: 1 }).warn.mediaUnsupported.fireplace, "noback");
  assert.equal(gen({ ...PANEL, fireplace: 1, fireW: 400 }).warn.mediaUnsupported.fireplace, "range");
  assert.equal(gen({ ...PANEL, fireplace: 1, fireH: 700 }).warn.mediaUnsupported.fireplace, "range");
  assert.equal(rowsOf(gen({ ...PANEL, fireplace: 1, fireW: 400 })).length, 0);
});

test("TV peste nișa șemineului = overlap; deasupra ei trece", () => {
  assert.equal(gen({ ...PANEL, ...MED, tvY: 300 }).warn.mediaUnsupported.tv, "overlap");
  const ok = gen({ ...PANEL, ...MED, tvY: 600 });
  assert.equal(ok.warn.mediaUnsupported, undefined);
  assert.equal(rowsOf(ok).length, 4);
});

test("EBMedia pur: tvDims 16:9 și limite", () => {
  const D = S.EBMedia.tvDims(65); assert.ok(Math.abs(D.w / D.h - 16 / 9) < 0.005); assert.equal(Math.round(D.w), 1439);
  assert.equal(S.EBMedia.D.tv.verificat, false); assert.equal(S.EBMedia.D.fire.verificat, false); assert.equal(S.EBMedia.D.tv.est, true);
  assert.equal(S.EBMedia.tv({}, []), null); assert.equal(S.EBMedia.fireplace({}, []), null);
});

test("interfață: câmpuri în Constructor, 7 limbi pentru toate cheile, nume de rând, materiale accesoriu, 3D", () => {
  for (const id of ["bTv", "bTvY", "bFire", "bFireW", "bFireH"]) assert.match(html, new RegExp('id="' + id + '"'));
  const keys = ["fTv", "fTvY", "fFire", "fireNone", "fireYes", "fFireW", "fFireH", "hMedia", "wMedia_tv_range", "wMedia_tv_overlap", "wMedia_tv_nofront", "wMedia_fireplace_range", "wMedia_fireplace_noback", "wMedia_fireplace_blocked", "wMedia_fireplace_shallow"];
  for (const l of ["it", "ro", "en", "fr", "de", "pl", "es"]) {
    const m = html.match(new RegExp("Object\\.assign\\(I18N\\." + l + ',\\{"fTv":[^\\n]*'));
    assert.ok(m, l);
    for (const k of keys) assert.match(m[0], new RegExp('"' + k + '":"[^"]{2,}'), l + " " + k);
  }
  for (const l of ["ro", "en", "fr", "de", "pl", "es"]) {
    const m = html.match(new RegExp("Object\\.assign\\(EL_I18N\\." + l + ',\\{"Televisore a muro":[^\\n]*'));
    assert.ok(m, l); assert.match(m[0], /"Caminetto a bioetanolo"/); assert.match(m[0], /"Rivestimento nicchia camino"/);
  }
  const acc = html.match(/Object\.assign\(ACC_I18N,\{"Accessorio — televisore a muro[^\n]*/)[0];
  for (const l of ["ro", "en", "fr", "de", "pl", "es"]) assert.equal((acc.match(new RegExp('"' + l + '":', "g")) || []).length, 3, l);
  assert.match(html, /<script src="\.\/ebanist-media\.js"><\/script>/);
  assert.match(html, /"cushionY","ledAt","hooks","hookY","fluteBack","fluteDrawers","mirrorFrame","tv","tvY","fireplace","fireW","fireH","reveal"\]/);
  assert.match(viewer, /rl0 === "tv"\) return "__tv"/); assert.match(viewer, /key === "__flame"/);
  assert.match(fs.readFileSync(path.join(__dirname, "..", "app", "sw.js"), "utf8"), /ebanist-media\.js/);
});

test("catalog: mâner profil îngropat bronz 300 mm, nume în 7 limbi, estimat", () => {
  const i = html.indexOf('{id:"gen_edgerec300_bronze"'); assert.ok(i > 0);
  const row = html.slice(i, html.indexOf("\n", i));
  assert.match(row, /"L": 300/); assert.match(row, /"fin": "__bronzedk"/); assert.match(row, /est:1/);
  for (const l of ["it", "ro", "en", "fr", "de", "pl", "es"]) assert.match(row, new RegExp('"' + l + '":'));
});

test("specificația living: peretele media 5300 din cote adunate, mâner bronz pe dulapurile înalte, blat travertin 45, LED sub bază", () => {
  const spec = require("../social/lux/specs/living-calma.cjs")();
  const by = n => spec.bodies.find(b => b.cfg.name === n);
  const wall = ["D01 Cabinet left", "L01 Bookcase left", "M01 Travertine panel", "L02 Bookcase right", "D03 Cabinet right"].map(by);
  let x = wall[0].at.from; wall.forEach(b => { assert.equal(b.at.from, x); x += b.cfg.L; });
  assert.equal(x - wall[0].at.from, 5300);
  const base = spec.bodies.filter(b => /^B0/.test(b.cfg.name)); assert.equal(base.length, 6);
  assert.equal(base.reduce((s, b) => s + b.cfg.L, 0), 5300); base.forEach(b => assert.deepEqual(b.cfg.ledRuns, [{ on: "under" }]));
  assert.equal(by("D01 Cabinet left").cfg.hwSel.man, "gen_edgerec300_bronze");
  assert.ok(spec.worktops.every(w => w.mat === "blat_travertin_warm_45"));
  const p = by("M01 Travertine panel").cfg; assert.equal(p.tv, 58); assert.equal(p.fireplace, 1);
});

test("reveal: bandă închisă pe fronturile de sus, fără rând; în afara 10–40 = avertisment; fără reveal = ca înainte", () => {
  const a = gen(PANEL), b = gen({ ...PANEL, reveal: 25 });
  assert.equal(b.pieces.length, a.pieces.length);
  const rv = b.boxes.filter(x => x.role === "reveal");
  assert.ok(rv.length >= 1 && rv.every(x => x.y1 - x.y0 > 0));
  assert.equal(a.boxes.filter(x => x.role === "reveal").length, 0);
  assert.ok(gen({ ...PANEL, reveal: 90 }).warn.mediaUnsupported.reveal === "range");
});

test("materiale din clip: noce scuro, sand greige, travertin pannello, blat travertin warm 45 — culori eșantionate, est", () => {
  const leg = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "app", "data", "materials-legacy.json"), "utf8"));
  const arr = Array.isArray(leg) ? leg : (leg.materiali || leg.items || Object.values(leg).find(Array.isArray));
  const by = id => arr.find(m => m.id === id);
  assert.equal(by("gen_noce_scuro_18").colore_hex.toLowerCase(), "#5f4331");
  assert.equal(by("gen_sand_greige_18").colore_hex.toLowerCase(), "#b3a894");
  assert.equal(by("gen_travertino_pannello_18").grana, "stone");
  const wt = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "app", "data", "materials-worktops.json"), "utf8"));
  const wa = Array.isArray(wt) ? wt : (wt.materiali || wt.items || Object.values(wt).find(Array.isArray));
  const w = wa.find(m => m.id === "blat_travertin_warm_45");
  assert.equal(w.spessore, 45); assert.equal(w.colore_hex.toLowerCase(), "#d8cebc");
});
