/* ebanist-partrev.js — eticheta scanată față de proiectul de acum (D-278) */
const test = require("node:test"), assert = require("node:assert"), fs = require("fs"), path = require("path");
const read = f => fs.readFileSync(path.join(__dirname, "../app", f), "utf8");
const R = new Function(read("ebanist-partrev.js") + "\nreturn globalThis.EBPartRev;")(), I = globalThis.PARTREV_I18N;
const C = new Function(read("ebanist-piececode.js") + "\nreturn globalThis.EBPieceCode;")();
const cl = x => JSON.parse(JSON.stringify(x));
const hole = (x, y, d = 5, note = "maniglia") => ({ id: "op_1", type: "drill", face: 5, x, y, dia: d, depth: 19, through: true, note });
const row = { modulo: "Cass", elemento: "Frontale cassetto", materiale: "Noce 19", bordo: "2L+2C", pz: 3, lung: 197, larg: 446 };
const pc = ops => ({ pk: 4, role: "f", length: 197, width: 446, thickness: 19, outline: [{ x0: 0, x1: 197, y0: 0, y1: 446 }], operations: ops });
const base = pc([hole(98.5, 159), hole(98.5, 287)]);
const label = (p, r, extra) => { const e = C.encode(r, p, { project: "Proj", rev: R.tail({ id: "p1", sig: R.sigPart(p, r), now: 1798000000000, ri: 2 }), ...extra }); const m = C.parse(e.url), t = R.parseTail(m.tail); return { m, t, lab: { pc: m.pc, row: { ...m.M.meta.qr.row, lung: null, larg: null }, omitted: m.omitted, sig: t && t.sig, ri: t ? t.ri : -1 } }; };

test("coada codului: dus-întors, iar un cititor vechi o citește ca numărul de operații omise", () => {
  const { m, t } = label(base, row);
  assert.equal(m.omitted, 0); assert.equal(m.pc.operations.length, 2);
  assert.equal(t.pid, R.pid("p1")); assert.equal(t.ri, 2); assert.equal(t.at, Math.floor(1798000000000 / 60000) * 60000);
  assert.equal(parseInt("7.abc.def.x.1", 10), 7);
  assert.equal(R.parseTail("0"), null); assert.equal(R.parseTail("0.<b>.a.b.c"), null); assert.equal(R.parseTail(undefined), null);
});
test("coada nu scoate găurile din cod: plafonul se aplică fără ea", () => {
  const a = C.encode(row, base, { project: "P" }), b = C.encode(row, base, { project: "P", rev: "aaaaaa.bbbbbbbb.ccccc.1" });
  assert.equal(b.url, a.url + ".aaaaaa.bbbbbbbb.ccccc.1"); assert.equal(a.mode, b.mode);
});
test("piesă neschimbată → la fel; bucățile, notele, id-urile și ordinea operațiilor nu contează", () => {
  const { lab } = label(base, row), p2 = cl(base); p2.operations.reverse(); p2.operations.forEach((o, i) => { o.id = "op_9" + i; o.note = "alt"; });
  assert.equal(R.check(lab, [{ row: { ...row, pz: 5 }, pc: p2, ri: 2 }]).state, "same");
});
test("testul lui Ivan: mânerul mutat cu 10 mm → se spune care gaură, de unde și unde", () => {
  const { lab } = label(base, row), r = R.check(lab, [{ row, pc: pc([hole(108.5, 159), hole(98.5, 287)]), ri: 2 }]);
  assert.equal(r.state, "changed");
  assert.deepEqual(r.changes, [{ k: "moved", face: 5, dia: 5, a: [98.5, 159], b: [108.5, 159] }]);
});
test("gaură nouă, gaură scoasă, cote, material, cant", () => {
  const { lab } = label(base, row), p2 = pc([hole(98.5, 159), hole(20, 20, 8)]); p2.length = 200;
  const r = R.check(lab, [{ row: { ...row, materiale: "Rovere 19", bordo: "2L" }, pc: p2, ri: 2 }]);
  assert.deepEqual(r.changes.map(c => c.k).sort(), ["added", "edge", "gone", "mat", "size"]);
});
test("o operație care nu încape în cod (contur) schimbată → semnătura o prinde, fără listă inventată", () => {
  const cont = x => ({ type: "contour", face: 5, pts: [[0, 0], [x, 5]] }), a = pc([hole(1, 2), cont(5)]);
  const { lab } = label(a, row); assert.equal(lab.omitted, 1);
  assert.equal(R.check(lab, [{ row, pc: cl(a), ri: 2 }]).state, "same");
  assert.deepEqual(R.check(lab, [{ row, pc: pc([hole(1, 2), cont(9)]), ri: 2 }]), { state: "changed", changes: [] });
});
test("eticheta veche (fără coadă): se compară găurile din cod; ce nu e în cod nu se declară „la fel”", () => {
  const old = p => { const m = C.parse(C.encode(row, p, { project: "Proj" }).url); return { pc: m.pc, row: { ...m.M.meta.qr.row, lung: null, larg: null }, omitted: m.omitted, sig: null, ri: -1 }; };
  assert.equal(R.check(old(base), [{ row, pc: base, ri: 0 }]).state, "same");
  assert.equal(R.check(old(base), [{ row, pc: pc([hole(108.5, 159), hole(98.5, 287)]), ri: 0 }]).state, "changed");
  const many = pc(Array.from({ length: 90 }, (_, i) => hole(5 + i * 2.1, 30 + i * 3.3))), l = old(many);
  assert.equal(l.pc.operations.length, 0); assert.equal(R.check(l, [{ row, pc: many, ri: 0 }]).state, "partial");
});
test("piesa scoasă, rând introdus de mână, piese cu același nume", () => {
  const { lab } = label(base, row);
  assert.equal(R.check(lab, [{ row: { ...row, elemento: "Fianco" }, pc: base, ri: 2 }]).state, "gone");
  assert.equal(R.check(lab, [{ row, pc: null, ri: 2 }]).state, "partial");
  assert.equal(R.check(lab, [{ row: { ...row, lung: 210 }, pc: null, ri: 2 }]).state, "changed");
  const B = pc([hole(1, 1)]), D = pc([hole(3, 3)]);
  assert.equal(R.check(lab, [{ row, pc: B, ri: 0 }, { row, pc: base, ri: 5 }]).state, "same");
  assert.deepEqual(R.check(lab, [{ row, pc: B, ri: 0 }, { row, pc: D, ri: 5 }]), { state: "changed", changes: [] });
  assert.ok(R.check(lab, [{ row, pc: B, ri: 0 }, { row, pc: D, ri: 2 }]).changes.length > 0);
});
test("ușa stângă și cea dreaptă: fiecare etichetă se compară cu piesa ei; twins le numără", () => {
  const sx = pc([hole(100, 22.5, 35)]), dx = pc([hole(100, 472.5, 35)]), rows = [{ row, pc: sx, ri: 2 }, { row, pc: dx, ri: 2 }];
  assert.equal(R.check(label(dx, row).lab, rows).state, "same"); assert.equal(R.twins({ ri: 2, row }, rows), 2);
  assert.equal(R.twins({ ri: 2, row }, [rows[0], rows[0]]), 1);
  const r = R.check(label(dx, row).lab, [rows[0], { row, pc: pc([hole(100, 462.5, 35)]), ri: 2 }]);
  assert.deepEqual(r.changes[0].b, [100, 462.5]);
});
test("proiectul etichetei: după id; după nume numai dacă e unul singur", () => {
  const L = [{ id: "a", name: "X" }, { id: "b", name: "X" }, { id: "c", name: "Y" }];
  assert.equal(R.findProject(L, { pid: R.pid("b") }).id, "b"); assert.equal(R.findProject(L, { name: "Y" }).id, "c");
  assert.equal(R.findProject(L, { name: "X" }), null); assert.equal(R.findProject(L, { name: "" }), null); assert.equal(R.findProject(L, { id: "zz" }), null);
});
test("snapSig: prinde gaura, materialul și cantul; nu depinde de ordinea cheilor de pe server", () => {
  const s = [{ pk: "r1", modulo: "M", elemento: "E", lung: 1, larg: 2, pz: 1, material: "A", bordo: "2L", part: base }], k = R.snapSig(s);
  const rev = o => Array.isArray(o) ? o.map(rev) : o && typeof o === "object" ? Object.fromEntries(Object.entries(o).reverse().map(([a, b]) => [a, rev(b)])) : o;
  assert.equal(R.snapSig(rev(s)), k);
  const c = f => { const z = cl(s); f(z[0]); return R.snapSig(z); };
  assert.notEqual(c(x => x.part.operations[0].x += 10), k); assert.notEqual(c(x => x.material = "B"), k); assert.notEqual(c(x => x.bordo = "2C"), k); assert.notEqual(c(x => x.pz = 2), k);
});
test("textele există în toate cele 7 limbi, cu aceleași chei", () => {
  const K = Object.keys(I.ro).sort(); assert.equal(Object.keys(I).length, 7);
  for (const l of Object.keys(I)) { assert.deepEqual(Object.keys(I[l]).sort(), K, l); assert.ok(I[l].pvTwin.includes("{n}") && I[l].pvAt.includes("{d}"), l); }
});
