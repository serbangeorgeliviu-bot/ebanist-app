/* D-312: etichete pe rolă termică 100 × 50 — partea pură.   node --test test/labelroll.test.js */
const { test } = require("node:test"), assert = require("node:assert/strict"), fs = require("fs"), path = require("path");
const rd = f => fs.readFileSync(path.join(__dirname, "../app", f), "utf8");
const R = new Function(rd("ebanist-labelroll.js") + "\nreturn globalThis.EBLabelRoll;")(), ctx = {};
require("vm").createContext(ctx); require("vm").runInContext(rd("ebanist-qr.js"), ctx); const Q = ctx.EBQR;
test("fiecare cod până la 450 de caractere (plafonul codului piesei) are ≥ 4 puncte întregi pe modul și încape pe etichetă", () => {
  for (let n = 20; n <= 450; n += 10) { const m = R.modulesOf(Q.svg("https://ebanist.com/app/#p=".padEnd(n, "aB3~"), { border: 1, level: "L" })), b = R.qrBox(m);
    assert.ok(m > 20 && b.dots >= 4 && b.ok, n + " " + JSON.stringify(b)); assert.equal(b.mm / R.DOT % m, 0); assert.ok(b.mm <= R.H - 8 && R.textW(b.mm) >= 50, n + ""); }
});
test("litera scade cu lungimea textului, între limite", () => { assert.equal(R.fitPt(5, 52, 28, 14, .46), 28); assert.ok(R.fitPt(15, 52, 28, 14, .46) < 28); assert.equal(R.fitPt(500, 52, 28, 14, .46), 14); });
test("textele în 7 limbi, cu mărimea; modulul e în pagină și în SHELL", () => {
  assert.equal(Object.keys(R.T).length, 7); for (const l in R.T) { assert.match(R.T[l].btn, /100 × 50/); assert.match(R.T[l].hint, /100 × 50/); assert.ok(R.T[l].pc.split(" ").some(w => w === "ebanist.com/app"), l); }
  assert.ok(rd("sw.js").includes('"./ebanist-labelroll.js"') && rd("index.html").includes('src="./ebanist-labelroll.js"'));
});
