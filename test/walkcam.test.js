/* Cameră de plimbare pentru vizita ghidată (D-262, 5.169.0): ebanist-walkcam.js (pur) + cârligul din viewer3d.js.
 *   node --test walkcam.test.js */
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs"), vm = require("vm"), path = require("path");
const ctx = {}; ctx.self = ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "app", "ebanist-walkcam.js"), "utf8"), ctx, { filename: "ebanist-walkcam.js" });
const W = ctx.EBWalkCam;
const close = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) <= e, a + " ≈ " + b);
const close3 = (a, b, e = 1e-9) => a.forEach((x, i) => close(x, b[i], e));

const K = () => [
  { t: 0, eye: [0, 1600, 0], target: [0, 1500, 3000], fov: 50 },
  { t: 2, eye: [1000, 1600, 2000], target: [1000, 1500, 5000], fov: 70 },
  { t: 5, eye: [3000, 1600, 2500], target: [4000, 1200, 2500], fov: 40 }
];

test("capete: t ≤ t0 și t ≥ tn dau exact prima / ultima tastă; t pe o tastă o dă exact", () => {
  const k = K();
  for (const mode of ["catmull", "smoothstep", "linear"]) {
    for (const [t, i] of [[-3, 0], [0, 0], [2, 1], [5, 2], [99, 2]]) {
      const s = W.sample(k, t, { ease: mode });
      close3(s.eye, k[i].eye); close3(s.target, k[i].target); close(s.fov, k[i].fov);
    }
  }
});

test("mijloc: linear = media; smoothstep și catmull trec prin același punct la u = 0,5 între două taste simetrice", () => {
  const k = [{ t: 0, eye: [0, 0, 0], target: [0, 0, 1000], fov: 40 }, { t: 4, eye: [1000, 200, 400], target: [0, 0, 3000], fov: 80 }];
  const lin = W.sample(k, 2, { ease: "linear" });
  close3(lin.eye, [500, 100, 200]); close3(lin.target, [0, 0, 2000]); close(lin.fov, 60);
  const sm = W.sample(k, 2, { ease: "smoothstep" });
  close3(sm.eye, [500, 100, 200]); close(sm.fov, 60);                  /* smoothstep(0,5) = 0,5 */
  const ca = W.sample(k, 2);                                           /* două taste: tangentele sunt secanta → aceeași dreaptă, tot la mijloc */
  close3(ca.eye, [500, 100, 200], 1e-6);
  const q = W.sample(k, 1, { ease: "smoothstep" });                    /* u = 0,25 → 3u²−2u³ = 0,15625 */
  close(q.eye[0], 156.25); close(q.fov, 40 + 40 * 0.15625);
});

test("catmull: traseul e continuu în viteză la taste (fără oprire), smoothstep se oprește", () => {
  const k = K(), h = 1e-4;
  const vel = (t, mode) => { const a = W.sample(k, t - h, { ease: mode }), b = W.sample(k, t + h, { ease: mode }); return (b.eye[0] - a.eye[0]) / (2 * h); };
  assert.ok(vel(2, "catmull") > 100);                                  /* mm/s la tasta din mijloc */
  assert.ok(Math.abs(vel(2, "smoothstep")) < 1);                        /* oprire la tastă */
  const l = W.sample(k, 2 - 1e-9), r = W.sample(k, 2 + 1e-9); close3(l.eye, r.eye, 1e-4);   /* continuitate de poziție */
});

test("easing pe segment: ease pe tasta de start înlocuiește opțiunea globală", () => {
  const k = K(); k[0].ease = "linear";
  const a = W.sample(k, 1, { ease: "smoothstep" }), lin = W.sample(K(), 1, { ease: "linear" });
  close3(a.eye, lin.eye);
});

test("determinism: aceleași taste → aceleași cadre, bit cu bit; intrarea nu se modifică", () => {
  const k = K(), snap = JSON.stringify(k);
  const a = JSON.stringify(W.frames(k, 24)), b = JSON.stringify(W.frames(K(), 24));
  assert.equal(a, b); assert.equal(JSON.stringify(k), snap);
  const fr = W.frames(k, 24);
  assert.equal(fr.length, 5 * 24 + 1); assert.equal(fr[fr.length - 1].t, 5);
  close3(fr[fr.length - 1].eye, k[2].eye);
  for (const f of fr) { assert.ok(f.fov >= 40 - 1e-9 && f.fov <= 70 + 1e-9); [...f.eye, ...f.target].forEach(x => assert.ok(Number.isFinite(x))); }
});

test("validare: taste sortate, fov 20–110, eye ≠ target, fără NaN", () => {
  assert.ok(W.validate(K()).ok);
  const bad = (mut, code) => { const k = K(); mut(k); const v = W.validate(k); assert.ok(!v.ok, code); assert.ok(v.errors.some(e => e.code === code), code + " în " + JSON.stringify(v.errors)); };
  bad(k => { k[1].t = 0; }, "order");
  bad(k => { k[1].t = -1; }, "order");
  bad(k => { k[2].t = 1; }, "order");
  bad(k => { k[0].fov = 19.9; }, "fov");
  bad(k => { k[0].fov = 110.1; }, "fov");
  bad(k => { k[0].fov = NaN; }, "fov");
  bad(k => { k[0].fov = undefined; }, "fov");
  bad(k => { k[1].eye = [1, 2, NaN]; }, "eye");
  bad(k => { k[1].eye = [1, 2]; }, "eye");
  bad(k => { k[1].target = [Infinity, 0, 0]; }, "target");
  bad(k => { k[1].target = k[1].eye.slice(); }, "same");
  bad(k => { k[1].t = "2"; }, "t");
  assert.ok(W.validate([{ t: 0, eye: [0, 0, 0], target: [0, 0, 1], fov: 20 }, { t: 1, eye: [0, 0, 0], target: [0, 0, 1], fov: 110 }]).ok);   /* limitele incluse; 1 mm trece */
  assert.ok(!W.validate([]).ok); assert.ok(!W.validate(null).ok);
  assert.throws(() => W.sample([], 0), /taste invalide/);
  assert.throws(() => W.sample(K().map(k => ({ ...k, fov: 5 })), 0), /taste invalide/);
  assert.throws(() => W.frames(K(), 0), /fps/);
});

test("toViewer: fără cam → null (orbita neschimbată); cu cam → mm, fov implicit 60, near/far; invalid → eroare", () => {
  assert.equal(W.toViewer(undefined), null); assert.equal(W.toViewer(null), null);
  const v = W.toViewer({ eye: [1, 2, 3], target: [4, 5, 6] });
  assert.deepEqual(v.eye, [1, 2, 3]); assert.deepEqual(v.target, [4, 5, 6]);
  assert.equal(v.fov, 60); assert.equal(v.near, W.NEAR_MM); assert.equal(v.far, W.FAR_MM);
  const src = { eye: [1, 2, 3], target: [4, 5, 6], fov: 35, near: 10 }, w = W.toViewer(src);
  w.eye[0] = 99; assert.equal(src.eye[0], 1);                           /* copie, nu referință */
  assert.equal(w.fov, 35); assert.equal(w.near, 10);
  assert.throws(() => W.toViewer({ eye: [0, 0, 0], target: [0, 0, 0] }), /invalid/);
  assert.throws(() => W.toViewer({ eye: [0, 0, 0], target: [0, 0, 1], fov: 150 }), /invalid/);
  assert.throws(() => W.toViewer({ eye: [NaN, 0, 0], target: [0, 0, 1] }), /invalid/);
  assert.throws(() => W.toViewer({}), /invalid/);
});

test("matrice: ținta proiectează în centru, în fața camerei; punct în spate = null; sus rămâne sus", () => {
  const eye = [1000, 1600, 500], target = [3000, 1300, 4000], fov = 55, asp = 16 / 9;
  const V = W.matView(eye, target), P = W.matProj(fov, asp, 30, 200000);
  const c = W.project(target, V, P);
  close(c[0], 0, 1e-9); close(c[1], 0, 1e-9); assert.ok(c[2] > -1 && c[2] < 1);
  /* un punct deasupra țintei apare mai sus (y NDC > 0) */
  const up = W.project([3000, 1800, 4000], V, P); assert.ok(up[1] > 0);
  /* un punct în spatele camerei */
  assert.equal(W.project([eye[0] - (target[0] - eye[0]), eye[1], eye[2] - (target[2] - eye[2])], V, P), null);
  /* fov vertical: un punct la tan(fov/2) deasupra axei, la distanța d, cade la marginea de sus */
  const e2 = [0, 0, 0], t2 = [0, 0, -1000], d = 1000, h = d * Math.tan(fov * Math.PI / 360);
  const edge = W.project([0, h, -d], W.matView(e2, t2), P); close(edge[1], 1, 1e-9);
  /* privire verticală: nu degenerează */
  const vv = W.matView([0, 3000, 0], [0, 0, 0]); vv.forEach(x => assert.ok(Number.isFinite(x)));
  const n = W.project([0, 0, 0], vv, P); close(n[0], 0, 1e-9); close(n[1], 0, 1e-9);
  /* aspectul: pe orizontală marginea e la fov orizontal */
  const hx = d * Math.tan(fov * Math.PI / 360) * asp, ex = W.project([hx, 0, -d], W.matView(e2, t2), P); close(ex[0], 1, 1e-9);
});

test("regresie orbită: viewerul rămâne pe orbită fără cam (sursa), cu cârligul numai pe R.walk", () => {
  const src = fs.readFileSync(path.join(__dirname, "..", "app", "viewer3d.js"), "utf8");
  /* formula orbitei din 5.168.0, neschimbată */
  assert.ok(src.includes("R.camera.position.set(\n    c.cx + d * Math.sin(c.yaw) * Math.cos(c.pitch),\n    c.cy + d * Math.sin(c.pitch),\n    c.cz + d * Math.cos(c.yaw) * Math.cos(c.pitch));\n  R.camera.lookAt(c.cx, c.cy, c.cz);"));
  assert.ok(src.includes("const d = c.rad / Math.sin(Math.min(vf, hf) / 2) * 1.04 / c.zoom * (pad > 0 ? cvH / (cvH - pad) : 1);"));
  /* singura abatere: la începutul stepCamera, doar dacă R.walk e setat */
  assert.ok(/function stepCamera\(live\) \{\n  if \(R\.walk\) return stepWalk\(\);\n  const V = /.test(src));
  assert.equal((src.match(/R\.walk = /g) || []).length >= 3, true);
  /* capture(): cam numai din o.cam; fără el R.walk = null în timpul capturii, apoi se reface */
  assert.ok(src.includes("const walk = walkNorm(o.cam);"));
  assert.ok(src.includes("R.walk = walk0;"));
  /* fov-ul de bază al orbitei e cel din constructor */
  assert.ok(src.includes("new THREE.PerspectiveCamera(34, 1, 0.01, 100)") && src.includes("const BASE_FOV = 34;"));
});
