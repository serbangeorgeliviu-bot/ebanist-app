/* DXF pe lucrare (M3, D-230): planul de tăiere desenat fără să calculeze nimic. */
const test = require("node:test"), assert = require("node:assert/strict");
require("../app/ebanist-jobdxf.js"); const J = globalThis.EBJobDxf;

const run = { mat: "Rovere Naturale", panels: [
  { L: 2800, W: 2070, stock: false, rects: [{ x: 0, y: 0, w: 800, h: 500, ref: { id: 1 } }, { x: 800, y: 0, w: 600, h: 500, ref: { id: 2 } }],
    free: [{ x: 1400, y: 0, w: 1400, h: 2070 }, { x: 0, y: 500, w: 50, h: 1570 }],
    cuts: [{ dir: "v", at: 800, x: 0, y: 0, w: 1400, h: 500 }, { dir: "h", at: 500, x: 0, y: 0, w: 1400, h: 500 }] },
  { L: 2800, W: 2070, stock: true, rects: [{ x: 10, y: 20, w: 300, h: 200, ref: { id: 3 } }], free: [], cuts: [] }] };

function ents(txt) { // perechi cod/valoare → entități
  const a = txt.split("\n"), out = []; let cur = null, inEnt = false;
  for (let i = 0; i + 1 < a.length; i += 2) {
    const c = a[i], v = a[i + 1];
    if (c === "2" && v === "ENTITIES") { inEnt = true; continue; }
    if (!inEnt) continue;
    if (c === "0") { if (v === "ENDSEC") break; cur = { t: v, g: [] }; out.push(cur); } else if (cur) cur.g.push([c, v]);
  }
  return out;
}
const val = (e, c) => (e.g.find(x => x[0] === String(c)) || [])[1];

test("fără coli nu iese fișier", () => {
  assert.equal(J.build([], {}), null); assert.equal(J.build([{ mat: "x", panels: [] }], {}), null); assert.equal(J.build(null), null);
});

test("fiecare piesă e un dreptunghi în PEZZI, cu Y răsturnat și în interiorul colii", () => {
  const E = ents(J.build([run], { kerf: 4, stockMin: 100 }));
  const pz = E.filter(e => e.t === "POLYLINE" && val(e, 8) === "PEZZI");
  assert.equal(pz.length, 3);
  const first = E.slice(E.indexOf(pz[0]) + 1, E.indexOf(pz[0]) + 5).map(e => [+val(e, 10), +val(e, 20)]);
  assert.deepEqual(first, [[0, 1570], [800, 1570], [800, 2070], [0, 2070]]);   // y plan 0..500 → 2070-500..2070
  const s2 = E.filter(e => e.t === "POLYLINE" && val(e, 8) === "FOGLIO");
  assert.equal(s2.length, 2);
});

test("a doua coală e la dreapta, același material pe același rând; un alt material coboară", () => {
  const T = J.build([run, { mat: "Alb", panels: [run.panels[0]] }], { kerf: 4 });
  const xs = ents(T).filter(e => e.t === "VERTEX").map(e => +val(e, 10));
  assert.ok(Math.max(...xs) >= 2800 + 300 + 2800 - 1);
  const ys = ents(T).filter(e => e.t === "VERTEX").map(e => +val(e, 20));
  assert.ok(Math.min(...ys) >= 0 && Math.max(...ys) > 2070 + 300);
});

test("resturile mici (sub stockMin) nu se desenează; cele peste da", () => {
  const E = ents(J.build([run], { stockMin: 100 }));
  assert.equal(E.filter(e => e.t === "POLYLINE" && val(e, 8) === "RESTI").length, 1);
  assert.equal(ents(J.build([run], { stockMin: 40 })).filter(e => e.t === "POLYLINE" && val(e, 8) === "RESTI").length, 2);
});

test("ordinea tăierilor: o linie per tăietură, pe stratul TAGLI, la marginea tăieturii (kerf/2)", () => {
  const E = ents(J.build([run], { kerf: 4 })).filter(e => e.t === "LINE" && val(e, 8) === "TAGLI");
  assert.equal(E.length, 2);
  assert.equal(+val(E[0], 10), 798);                   // 800 - 4/2
  assert.equal(+val(E[1], 20), 2070 - 498);
});

test("text numai ASCII, fără diacritice; etichetă din aplicație; coala din stoc e marcată", () => {
  const T = J.build([{ mat: "Ștejar ă", panels: run.panels }], { lang: "it", label: () => "Ânta ș 800x500" });
  assert.ok(/^[\x00-\x7e\n]*$/.test(T), "doar ASCII");
  assert.match(T, /Stejar a/); assert.match(T, /da magazzino/); assert.match(T, /Anta s 800x500/);
});

test("determinist; cotele la 0,1; fișierul se încheie corect; straturile sunt declarate", () => {
  const a = J.build([run], { kerf: 4, ver: "1" }), b = J.build([run], { kerf: 4, ver: "1" });
  assert.equal(a, b);
  assert.ok(/EOF\n$/.test(a));
  for (const L of ["FOGLIO", "PEZZI", "RESTI", "TAGLI", "CARTIGLIO"]) assert.match(a, new RegExp("\\n0\\nLAYER\\n2\\n" + L + "\\n"));
  assert.ok(ents(a).filter(e => e.t === "VERTEX").every(e => /^-?\d+\.\d$/.test(val(e, 10))));
});

test("antetul e în limba cerută, în toate cele 7 limbi", () => {
  for (const l of ["ro", "it", "en", "fr", "de", "pl", "es"]) assert.ok(J.TXT[l] && J.build([run], { lang: l }).includes(J.TXT[l].head));
  assert.equal(Object.keys(J.TXT).length, 7);
});
