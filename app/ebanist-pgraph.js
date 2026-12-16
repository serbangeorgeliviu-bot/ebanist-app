/* Ebanist — Constructor liber, motorul de panouri prin referințe (M6, D-232). Specificația: ebanist-hq/01-arhitectura/
   Ebanist-Motor-Parametric-v1.md. Pur, determinist, FĂRĂ eval(): un parser restrâns de expresii.
   Etapa 1 (spec §10, pașii 1–5): panou axial (cutie în spațiul corpului), referințe între panouri (`<id>.x0…z1`),
   parametri cu min/max și expresii, `distribute` (goluri egale / pas egal), oglindire, validarea îmbinărilor `butt`
   (contact, fără intersecții). NU face încă: contur poligonal, cadru 3D arbitrar, dado/dowel/miter/lamello, feronerie.
   Nicio cotă nu se scrie de mână: scăderea grosimilor e dată de referințe („între fața interioară a laturilor”).
   Precizie completă intern; rotunjire la 0,1 mm numai la emitere. Axele corpului: x stânga→dreapta, y jos→sus, z spate→față. */
(function (root) {
"use strict";

/* ---- expresii ----------------------------------------------------------- */
var FUNCS = { min: Math.min, max: Math.max, floor: Math.floor, ceil: Math.ceil, abs: Math.abs,
  round: function (x, step) { step = step == null ? 1 : step; return Math.round(x / step) * step; } };
function tokenize(src) {
  var t = [], i = 0, s = String(src);
  while (i < s.length) {
    var c = s[i];
    if (/\s/.test(c)) { i++; continue; }
    var m;
    if ((m = /^(\d+\.?\d*|\.\d+)/.exec(s.slice(i)))) { t.push({ k: "n", v: +m[1] }); i += m[1].length; continue; }
    if ((m = /^[A-Za-z_][A-Za-z_0-9]*(\.[A-Za-z_][A-Za-z_0-9]*)*/.exec(s.slice(i)))) { t.push({ k: "id", v: m[0] }); i += m[0].length; continue; }
    if ((m = /^(<=|>=|==|!=|[-+*\/(),<>])/.exec(s.slice(i)))) { t.push({ k: "op", v: m[1] }); i += m[1].length; continue; }
    throw new Error("expresie: caracter neașteptat «" + c + "» în «" + s + "»");
  }
  return t;
}
/* gramatică: cmp → add (op add)?; add → mul ((+|-) mul)*; mul → un ((*|/) un)*; un → -un | prim; prim → n | id | f(args) | (cmp) */
function parse(src) {
  var t = tokenize(src), i = 0, deps = [];
  var peek = function () { return t[i]; }, eat = function (v) { var x = t[i]; if (!x || x.v !== v) throw new Error("expresie: așteptam «" + v + "» în «" + src + "»"); i++; };
  function prim() {
    var x = t[i++]; if (!x) throw new Error("expresie incompletă: «" + src + "»");
    if (x.k === "n") return function () { return x.v; };
    if (x.k === "id") {
      if (t[i] && t[i].v === "(") {
        var f = x.v === "if" ? "if" : FUNCS[x.v]; if (!f) throw new Error("expresie: funcție necunoscută «" + x.v + "»");
        i++; var args = []; if (t[i] && t[i].v !== ")") { args.push(cmp()); while (t[i] && t[i].v === ",") { i++; args.push(cmp()); } } eat(")");
        if (f === "if") { if (args.length !== 3) throw new Error("if cere 3 argumente"); return function (e) { return args[0](e) ? args[1](e) : args[2](e); }; }
        return function (e) { return f.apply(null, args.map(function (a) { return a(e); })); };
      }
      deps.push(x.v); var name = x.v;
      return function (e) { if (!(name in e)) throw new Error("necunoscut: «" + name + "»"); return e[name]; };
    }
    if (x.v === "(") { var r = cmp(); eat(")"); return r; }
    throw new Error("expresie: neașteptat «" + x.v + "» în «" + src + "»");
  }
  function un() { if (t[i] && t[i].v === "-") { i++; var a = un(); return function (e) { return -a(e); }; } return prim(); }
  function mul() { var a = un(); while (t[i] && (t[i].v === "*" || t[i].v === "/")) { var o = t[i++].v, b = un(), l = a; a = o === "*" ? (function (l, b) { return function (e) { return l(e) * b(e); }; })(l, b) : (function (l, b) { return function (e) { var d = b(e); if (d === 0) throw new Error("împărțire la zero în «" + src + "»"); return l(e) / d; }; })(l, b); } return a; }
  function add() { var a = mul(); while (t[i] && (t[i].v === "+" || t[i].v === "-")) { var o = t[i++].v, b = mul(), l = a; a = o === "+" ? (function (l, b) { return function (e) { return l(e) + b(e); }; })(l, b) : (function (l, b) { return function (e) { return l(e) - b(e); }; })(l, b); } return a; }
  function cmp() { var a = add(); if (t[i] && /^(<=|>=|==|!=|<|>)$/.test(t[i].v)) { var o = t[i++].v, b = add(), l = a; var F = { "<": function (x, y) { return x < y; }, ">": function (x, y) { return x > y; }, "<=": function (x, y) { return x <= y; }, ">=": function (x, y) { return x >= y; }, "==": function (x, y) { return x === y; }, "!=": function (x, y) { return x !== y; } }[o]; a = function (e) { return F(l(e), b(e)) ? 1 : 0; }; } return a; }
  var f = cmp(); if (i < t.length) throw new Error("expresie: rest neașteptat «" + t[i].v + "» în «" + src + "»");
  return { run: f, deps: deps.filter(function (d, k) { return deps.indexOf(d) === k; }) };
}
function ex(v) { return typeof v === "number" ? parse(String(v)) : parse(String(v)); }

/* ---- parametri ---------------------------------------------------------- */
function resolveParams(defs, over) {
  defs = defs || {}; over = over || {};
  var names = Object.keys(defs), nodes = {}, env = {}, state = {};
  names.forEach(function (n) {
    var d = defs[n], v = (n in over) ? over[n] : d.value;
    nodes[n] = (v != null) ? { lit: +v } : { e: parse(d.expr) };
    if (v != null && !isFinite(+v)) throw new Error("parametrul «" + n + "» nu e număr");
  });
  function get(n, path) {
    if (state[n] === 2) return env[n];
    if (state[n] === 1) throw new Error("ciclu între parametri: " + path.concat(n).join(" → "));
    state[n] = 1;
    var nd = nodes[n], val;
    if ("lit" in nd) val = nd.lit; else { nd.e.deps.forEach(function (d) { if (d in nodes) get(d, path.concat(n)); }); val = nd.e.run(env); }
    var d = defs[n];
    if (d.integer && Math.round(val) !== val) throw new Error("parametrul «" + n + "» trebuie să fie întreg, primit " + val);
    if (d.min != null && val < d.min) throw new Error("parametrul «" + n + "» = " + val + " e sub minimul " + d.min);
    if (d.max != null && val > d.max) throw new Error("parametrul «" + n + "» = " + val + " e peste maximul " + d.max);
    env[n] = val; state[n] = 2; return val;
  }
  names.forEach(function (n) { get(n, []); });
  return env;
}

/* ---- panouri ------------------------------------------------------------ */
var AX = ["x", "y", "z"];
/* un panou = o cutie axială; pe fiecare axă: {lo, hi} | {lo, len} | {hi, len} (expresii). Grosimea = lungimea pe axa `normal`. */
function axisExprs(p, a) {
  var s = p[a]; if (!s) throw new Error("panoul «" + p.id + "»: lipsește axa " + a);
  var lo = s.lo != null ? parse(s.lo) : null, hi = s.hi != null ? parse(s.hi) : null, len = s.len != null ? parse(s.len) : null;
  if ([lo, hi, len].filter(Boolean).length !== 2) throw new Error("panoul «" + p.id + "», axa " + a + ": cere exact două dintre lo/hi/len");
  return { lo: lo, hi: hi, len: len };
}
function distIds(spec, env) { var n = Math.round(parse(spec.count).run(env)), o = []; for (var i = 1; i <= n; i++) o.push(spec.id + "_" + i); return o; }
function expandDistribute(spec, env) {
  /* panouri cu id determinist `<id>_1…n`; poziția pe axa `axis` din golurile egale / pasul egal. `between` poate cita fețe de panouri deja plasate. */
  var n = Math.round(parse(spec.count).run(env)), lo = parse(spec.between[0]).run(env), hi = parse(spec.between[1]).run(env), t = parse(spec.thickness).run(env), out = [];
  for (var i = 1; i <= n; i++) {
    var start = spec.mode === "equal_pitch" ? lo + (hi - lo) * (i / (n + 1)) - t / 2 : lo + ((hi - lo - n * t) / (n + 1)) * i + t * (i - 1);   /* equal_pitch = pas egal între AXE (centre), ca în motorul vechi */
    var pn = JSON.parse(JSON.stringify(spec.template)); pn.id = spec.id + "_" + i; pn.role = spec.role || pn.role;
    pn[spec.axis] = { lo: String(start), len: String(t) };
    out.push(pn);
  }
  return out;
}
function exprDeps(list) { var ds = []; list.forEach(function (q) { if (q != null) parse(String(q)).deps.forEach(function (d) { var m = /^([A-Za-z_][A-Za-z_0-9]*)\.(x|y|z)([01])$/.exec(d); if (m) ds.push(m[1]); }); }); return ds; }
function build(model, overrides) {
  var env0 = resolveParams(model.parameters, overrides), body = model.body || {}, W = env0[body.x || "W"], H = env0[body.y || "H"], D = env0[body.z || "D"];
  var specs = [], byId = {}, groups = {};
  (model.features || []).forEach(function (f) {
    if (f.when != null && !parse(String(f.when)).run(env0)) return;      /* `when`: panou opțional, decis numai de parametri */
    if (f.type === "distribute") {
      var g = { id: f.id, group: true, spec: f, ids: distIds(f, env0) }; groups[f.id] = g;
      g.ids.forEach(function (id) { if (byId[id]) throw new Error("id dublat: «" + id + "»"); byId[id] = g; });
      specs.push(g); return;
    }
    var p = f.mirror_of ? { id: f.id, mirror_of: f.mirror_of, axis: f.axis || "x", role: f.role } : f;
    if (byId[p.id]) throw new Error("id dublat: «" + p.id + "»"); byId[p.id] = p; specs.push(p);
  });
  var done = {}, mark = {}, env = Object.assign({}, env0), dims = { x: W, y: H, z: D }, geo = {}, panelSpec = {};
  function faceDeps(p) {
    if (p.group) { var t = p.spec.template, ex = [p.spec.between[0], p.spec.between[1], p.spec.thickness]; AX.forEach(function (a) { var s = t[a]; if (s) ex.push(s.lo, s.hi, s.len); }); return exprDeps(ex); }
    if (p.mirror_of) return [p.mirror_of];
    var ds = []; AX.forEach(function (a) { var e = axisExprs(p, a); [e.lo, e.hi, e.len].forEach(function (q) { if (q) q.deps.forEach(function (d) { var m = /^([A-Za-z_][A-Za-z_0-9]*)\.(x|y|z)([01])$/.exec(d); if (m) ds.push(m[1]); }); }); });
    return ds;
  }
  function visit(id, path) {
    var p = byId[id]; if (!p) throw new Error("panou necunoscut: «" + id + "»");
    var key = p.group ? p.id : id;
    if (done[key]) return; if (mark[key]) throw new Error("ciclu între panouri: " + path.concat(id).join(" → "));
    mark[key] = 1; faceDeps(p).forEach(function (d) { visit(d, path.concat(id)); });
    if (p.group) expandDistribute(p.spec, env).forEach(function (q) { panelSpec[q.id] = q; place(q); }); else { panelSpec[p.id] = p; place(p); }
    mark[key] = 0; done[key] = 1;
  }
  function setFaces(id, box) { AX.forEach(function (a) { env[id + "." + a + "0"] = box[a][0]; env[id + "." + a + "1"] = box[a][1]; }); }
  function place(p) {
    var box = {};
    if (p.mirror_of) {
      var src = geo[p.mirror_of], a = p.axis;
      AX.forEach(function (b) { box[b] = b === a ? [dims[b] - src.box[b][1], dims[b] - src.box[b][0]] : src.box[b].slice(); });
      geo[p.id] = { id: p.id, role: p.role || src.role, normal: src.normal, u: src.u, v: src.v, grain: src.grain, box: box, mirror: p.mirror_of };
    } else {
      AX.forEach(function (a) {
        var e = axisExprs(p, a), lo, hi;
        if (e.lo && e.hi) { lo = e.lo.run(env); hi = e.hi.run(env); } else if (e.lo) { lo = e.lo.run(env); hi = lo + e.len.run(env); } else { hi = e.hi.run(env); lo = hi - e.len.run(env); }
        if (!(hi - lo > 1e-9)) throw new Error("panoul «" + p.id + "»: pe axa " + a + " rămâne " + (hi - lo) + " mm (lo=" + lo + ", hi=" + hi + ")");
        box[a] = [lo, hi];
      });
      if (AX.indexOf(p.normal) < 0 || AX.indexOf(p.u) < 0 || AX.indexOf(p.v) < 0 || new Set([p.normal, p.u, p.v]).size !== 3)
        throw new Error("panoul «" + p.id + "»: normal/u/v trebuie să fie cele trei axe distincte");
      geo[p.id] = { id: p.id, role: p.role || "", normal: p.normal, u: p.u, v: p.v, grain: p.grain || null, box: box };
    }
    setFaces(p.id, geo[p.id].box);
  }
  var ids = []; specs.forEach(function (p) { if (p.group) p.ids.forEach(function (i) { ids.push(i); }); else ids.push(p.id); });
  ids.forEach(function (id) { visit(id, []); });
  return { params: env0, body: { W: W, H: H, D: D }, panels: ids.map(function (id) { return geo[id]; }) };
}

/* distinta: rotunjire la 0,1 mm numai aici */
function r1(v) { return Math.round(v * 10) / 10; }
function rows(res) {
  return res.panels.map(function (g) {
    var d = function (a) { return g.box[a][1] - g.box[a][0]; };
    return { id: g.id, role: g.role, lung: r1(d(g.u)), larg: r1(d(g.v)), spessore: r1(d(g.normal)), pz: 1, grain: g.grain };
  });
}
/* intersecția a două panouri (cutie) sau null */
function inter(p, q) {
  var lo = [], hi = [];
  for (var i = 0; i < 3; i++) { var a = AX[i], l = Math.max(p.box[a][0], q.box[a][0]), h = Math.min(p.box[a][1], q.box[a][1]); if (h - l <= 0.05) return null; lo.push(l); hi.push(h); }
  return { lo: lo, hi: hi };
}
/* `dado` (spec § 3.1): panoul `stopped` intră cu `depth` mm în panoul `through`; intersecția celor două cutii E canalul.
   Operația nu se scrie: se derivă din geometrie, deci retezarea și canalul nu pot ieși desincronizate. */
function dadoOps(res, joints) {
  var by = {}, out = [], errs = []; res.panels.forEach(function (g) { by[g.id] = g; });
  (joints || []).forEach(function (j, n) {
    if (j.type !== "dado") return;
    var t = by[j.through], s = by[j.stopped]; if (!t || !s) { errs.push({ code: "joint_unknown", joint: j }); return; }
    var O = inter(t, s); if (!O) { errs.push({ code: "dado_miss", through: j.through, stopped: j.stopped }); return; }
    var tn = AX.indexOf(t.normal), sn = AX.indexOf(s.normal);
    var depth = O.hi[tn] - O.lo[tn], width = O.hi[sn] - O.lo[sn], sThick = s.box[s.normal][1] - s.box[s.normal][0];
    if (j.depth != null) { var want = parse(String(j.depth)).run(res.params); if (Math.abs(depth - want) > 0.05) errs.push({ code: "dado_depth", through: j.through, stopped: j.stopped, got: depth, want: want }); }
    if (Math.abs(width - sThick) > 0.05) errs.push({ code: "dado_width", through: j.through, stopped: j.stopped, got: width, want: sThick });
    /* canalul nu poate trece prin panoul străbătut: rămâne cel puțin 1 mm de material pe fața opusă */
    var tThick = t.box[t.normal][1] - t.box[t.normal][0]; if (depth > tThick - 1) errs.push({ code: "dado_through", through: j.through, stopped: j.stopped, depth: depth, thickness: tThick });
    out.push({ n: n, piece: j.through, stopped: j.stopped, type: "groove", lo: O.lo.slice(), hi: O.hi.slice(), depth: depth, width: width, note: "dado " + j.stopped });
  });
  return { ops: out, errors: errs };
}
/* validare: îmbinările declarate se ating (la `tol` mm) pe fața cerută; un `dado` e verificat de `dadoOps`; nicio pereche de panouri nu se intersectează în volum, în afară de cele legate printr-un `dado` */
function validate(res, joints, tol) {
  tol = tol == null ? 0.05 : tol; var errs = [], by = {}, dadoPair = {}; res.panels.forEach(function (g) { by[g.id] = g; });
  (joints || []).forEach(function (j) {
    if (j.type === "dado") { dadoPair[j.through + "|" + j.stopped] = dadoPair[j.stopped + "|" + j.through] = 1; return; }
    var a = by[j.through], b = by[j.stopped]; if (!a || !b) { errs.push({ code: "joint_unknown", joint: j }); return; }
    var touch = false;
    AX.forEach(function (ax) { [[0, 1], [1, 0]].forEach(function (pr) {
      if (Math.abs(a.box[ax][pr[0]] - b.box[ax][pr[1]]) <= tol + (j.gap || 0)) {
        var ok = AX.every(function (o) { return o === ax || (Math.min(a.box[o][1], b.box[o][1]) - Math.max(a.box[o][0], b.box[o][0]) > tol); });
        if (ok) touch = true; } }); });
    if (!touch) errs.push({ code: "joint_gap", through: j.through, stopped: j.stopped });
  });
  for (var i = 0; i < res.panels.length; i++) for (var k = i + 1; k < res.panels.length; k++) {
    var p = res.panels[i], q = res.panels[k];
    if (dadoPair[p.id + "|" + q.id]) continue;
    if (AX.every(function (a) { return Math.min(p.box[a][1], q.box[a][1]) - Math.max(p.box[a][0], q.box[a][0]) > tol; })) errs.push({ code: "overlap", a: p.id, b: q.id });
  }
  return errs;
}
function activeJoints(model, res) { return (model.joints || []).filter(function (j) { return j.when == null || parse(String(j.when)).run(res.params); }); }
function evaluate(model, overrides) {
  var res = build(model, overrides), J = activeJoints(model, res), d = dadoOps(res, J);
  return { result: res, rows: rows(res), ops: d.ops, errors: validate(res, J).concat(d.errors) };
}

var API = { EBPGraph: { parse: parse, resolveParams: resolveParams, build: build, rows: rows, validate: validate, dadoOps: dadoOps, evaluate: evaluate } };
for (var k in API) root[k] = API[k];
})(typeof globalThis !== "undefined" ? globalThis : this);
