/* Fronturi clasice (D-294): câmp bombat pe ușa cu ramă (`panelRaise`), ramă frezată pe sertare (`drwFrame`), pardoseală în șah, decor clasic, banda LED scoasă din A9.
 *   node --test classic.test.js */
const { test } = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("crypto"), fs = require("fs"), path = require("path"), vm = require("vm");
const SRC = f => fs.readFileSync(path.join(__dirname, "..", "app", f), "utf8");
const E = require("./engine.js");
const S = E.appEngine(), MM = E.MM;
const J = o => JSON.parse(JSON.stringify(o));
const hash = o => crypto.createHash("sha1").update(JSON.stringify(o)).digest("hex");
function gen(cfg) {
  S.state.settings = { panelL: 2800, panelW: 2070, kerf: 4, matBody: "__b", matFront: "__b", matBack: "__t", matOvr: {},
    matAdd: [MM("__b", 19), MM("__t", 8)], hwProd: { guida: "blum_tandem" } };
  const full = Object.assign({ name: "B", type: "standard", L: 900, H: 870, P: 450, plinth: 100, tram: 0, shelves: 1, drawers: 0, doors: 0, back: 1, hang: 0,
    support: "zoccolo", matBody: "__b", matFront: "__b", matBack: "__t", drawerSys: "legno" }, cfg);
  return J(S.buildModule(full));
}
const DOOR = { doors: 2, front: "shaker", frameW: 65 }, DRW = { L: 580, drawers: 3, drawerDist: "uguali" };

test("fără câmpuri (sau cu 0) corpul e cel de dinainte", () => {
  for (const c of [DOOR, DRW, { doors: 2 }, { ...DRW, L: 900, doors: 2 }]) {
    const a = gen(c), z = gen({ ...c, panelRaise: 0, drwFrame: 0 });
    assert.equal(hash([a.pieces, a.boxes]), hash([z.pieces, z.boxes]));
    assert.ok(!a.pieces.some(r => /Bugna|Fresatura/.test(r.elemento)) && !a.boxes.some(b => b.fr || b.role === "bugna"));
  }
});

test("câmpul bombat: un rând cu 2 bucăți, piesele tăiate neschimbate, desenul stă în grosimea ușii și peste panou", () => {
  const a = gen(DOOR), b = gen({ ...DOOR, panelRaise: 1 });
  const row = b.pieces.filter(r => r.elemento === "Bugna riportata anta");
  assert.equal(row.length, 1); assert.equal(row[0].pz, 2); assert.equal(row[0].role, "accessorio"); assert.equal(row[0].est, 1);
  assert.equal(hash(a.pieces), hash(b.pieces.filter(r => r !== row[0])));
  assert.equal(hash(a.boxes), hash(b.boxes.filter(x => x.role !== "bugna")));
  const bg = b.boxes.filter(x => x.role === "bugna"), pan = b.boxes.filter(x => x.role === "pannello_anta"), dr = b.boxes.filter(x => x.kind === "f");
  assert.equal(bg.length, 6);
  bg.forEach(x => { const p = pan.find(q => x.x0 > q.x0 && x.x1 < q.x1), d = dr.find(q => x.x0 > q.x0 && x.x1 < q.x1); assert.ok(p && d); assert.ok(x.z0 >= p.z1 - 1e-6 && x.z1 <= d.z1 + 1e-6); assert.ok(x.y0 > p.y0 && x.y1 < p.y1); });
  const p = pan[0]; assert.equal(row[0].larg, Math.round((p.x1 - p.x0 - 28) * 10) / 10); assert.equal(row[0].lung, Math.round((p.y1 - p.y0 - 28) * 10) / 10);
});

test("câmpul bombat fără ușă cu ramă sau pe ușă prea mică: avertisment, nicio piesă", () => {
  const n = gen({ doors: 2, panelRaise: 1 });
  assert.equal(n.warn.classicUnsupported.panelRaise, "noframe"); assert.ok(!n.pieces.some(r => /Bugna/.test(r.elemento)));
  const s = gen({ ...DOOR, L: 580, frameW: 95, panelRaise: 1 });
  assert.equal(s.warn.classicUnsupported.panelRaise, "small"); assert.ok(!s.pieces.some(r => /Bugna/.test(r.elemento)));
});

test("rama frezată: rând de lucrare la mărimea frontului, frontul și casa sertarului neschimbate", () => {
  const a = gen(DRW), b = gen({ ...DRW, drwFrame: 42 });
  const rows = b.pieces.filter(r => /^Fresatura telaio cassetto \(42\/6\)$/.test(r.elemento)), fr = b.pieces.filter(r => r.role === "cassetto_frontale");
  assert.equal(rows.reduce((n, r) => n + r.pz, 0), 3);
  assert.deepEqual(rows.map(r => [r.lung, r.larg, r.pz]), fr.map(r => [r.lung, r.larg, r.pz]));
  assert.equal(hash(a.pieces), hash(b.pieces.filter(r => !/^Fresatura/.test(r.elemento))));
  const mk = b.boxes.filter(x => x.fr); assert.equal(mk.length, 3); assert.deepEqual(mk[0].fr, { w: 42, g: 14, d: 6 });
  assert.equal(hash(a.boxes), hash(b.boxes.map(x => { const o = { ...x }; delete o.fr; return o; })));
});

test("rama frezată: limite, front prea scund, fără sertare", () => {
  assert.equal(gen({ ...DRW, drwFrame: 200 }).warn.classicUnsupported.drwFrame, "range");
  assert.equal(gen({ doors: 2, drwFrame: 42 }).warn.classicUnsupported.drwFrame, "nodrawer");
  const low = gen({ ...DRW, drawers: 5, drwFrame: 60 });
  assert.equal(low.warn.classicUnsupported.drwFrame, "small"); assert.ok(!low.boxes.some(x => x.fr));
});

test("LED sub rafturile unui corp lat: rândul la metru nu mai cade la A9; o placă prea mare cade în continuare", () => {
  const cfg = { name: "L", type: "standard", L: 1000, H: 1500, P: 320, plinth: 0, shelves: 3, doors: 0, drawers: 0, back: 1, hang: 0, matBody: "__b", matFront: "__b", matBack: "__t", ledShelves: 1 };
  const b = gen(cfg), led = b.pieces.find(r => r.elemento === "Striscia LED");
  assert.ok(led && led.lung > 1500);
  const html = SRC("index.html"), i = html.indexOf("function auditCtx("), f = html.slice(i, html.indexOf("\n}\n", i) + 2);
  const max = ps => vm.runInContext("(function(){let state={settings:{}};const panelFor=()=>({L:2800,W:2070});" + f + ";return auditCtx})()", vm.createContext({}))(cfg, ps).piesa_max;
  assert.ok(max(b.pieces) <= 1500);
  assert.equal(max(b.pieces.concat([{ elemento: "Ripiano", role: "ripiano", lung: 2100, larg: 300 }])), 2100);
});

test("pardoseala în șah: patru dale, două tonuri, periodică și deterministă", () => {
  const cx = vm.createContext({}); vm.runInContext(SRC("ebanist-render.js").replace(/^/, "var window=this,self=this;"), cx); const R = cx.EBRender, T = R.floorChecker(64), at = (x, y) => T.data[(y * 64 + x) * 4];
  assert.ok(at(16, 16) > 180 && at(48, 48) > 180 && at(48, 16) < 80 && at(16, 48) < 80);
  assert.equal(hash([...T.data]), hash([...R.floorChecker(64).data]));
});
