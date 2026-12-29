/* Numerele pieselor în vederea 3D (D-273, 5.179.0): butonul din bara vizorului, starea `nums`, filtrul pieselor numerotate, documentele neutre.
 *   node --test nums3d.test.js */
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");
const V = read("app/viewer3d.js"), HTML = read("app/index.html");
const L7 = ["it", "ro", "en", "fr", "de", "pl", "es"];

test("starea implicită: numerele sunt oprite", () => {
  assert.match(V, /render: false, nums: false \}/);
});

test("capture() lasă documentele neutre: numerele numai cu o.nums", () => {
  assert.match(V, /nums: !!o\.nums/);
});

test("filtrul pieselor numerotate: cutiile sertarelor nu primesc număr, frontalul da", () => {
  const m = V.match(/function numPieces\(model\) \{[\s\S]*?\n\}/);
  assert.ok(m, "numPieces lipsește");
  const numPieces = new Function(m[0] + "\nreturn numPieces;")();
  const model = { ops: { pieces: [
    { pk: "1", n: 1, role: "fianco" }, { pk: "2", n: 2, role: "cassetto_frontale" },
    { pk: "3", n: 3, role: "cassetto_fianco" }, { pk: "4", n: 4, role: "cassetto_fondo" }, { pk: "5", n: null, role: "ripiano" } ] } };
  assert.deepStrictEqual(numPieces(model).map(p => p.n), [1, 2]);
  assert.deepStrictEqual(numPieces(null), []);
  assert.deepStrictEqual(numPieces({}), []);
});

test("numerele sunt copiii grupului piesei și se sincronizează în applyState", () => {
  assert.match(V, /P\.g\.add\(sp\)/);
  assert.match(V, /sp\.visible = sp\.userData\.P\.g\.visible/);
  const a = V.match(/function applyState\(\) \{[\s\S]*?\n\}/)[0];
  assert.ok(a.includes("syncNums();"), "applyState nu apelează syncNums");
});

test("API pentru clipuri și teste: numsInfo", () => {
  assert.match(V, /numsInfo\(\)/);
});

test("butonul din bara 3D: există, e legat și se dezactivează fără WebGL", () => {
  assert.match(HTML, /id="btnNums3d"[^>]*data-ti="vtNums"/);
  assert.match(HTML, /\$\("btnNums3d"\)\.addEventListener\("click",.*GL3D\.set\(\{nums:/);
  assert.match(HTML, /\$\("btnNums3d"\)\.classList\.toggle\("on",!!st\.nums\)/);
  assert.match(HTML, /"btnDims3d","btnNums3d","btnWarm3d"/);
});

test("vtNums tradus în toate cele 7 limbi", () => {
  for (const l of L7) assert.match(HTML, new RegExp(`Object\\.assign\\(I18N\\.${l},\\{vtNums:"[^"]+"\\}\\)`), "lipsește " + l);
});

test("nucleul: revizia cerută de index.html e cea din ebanist-core.js (altfel se descarcă de două ori, iar unul vechi din cache trece drept bun)", () => {
  const core = require("fs").readFileSync(require("path").join(__dirname, "../app/ebanist-core.js"), "utf8").match(/CORE_REV = "([^"]+)"/)[1];
  assert.equal(HTML.match(/window\.CORE_REV!=="([^"]+)"/)[1], core); assert.equal(HTML.match(/ebanist-core\.js\?rev=([\d.]+)/)[1], core);
  /* revizia se schimbă numai când se schimbă nucleul, deci poate fi mai veche decât aplicația, niciodată mai nouă */
  const n = v => v.split(".").reduce((q, k) => q * 1000 + +k, 0); assert.ok(n(core) <= n(HTML.match(/const APP_VER="([^"]+)"/)[1]), core);
});
test("versiunea: APP_VER, SW_CACHE și sw.js merg împreună", () => {
  assert.match(HTML, /const APP_VER="5\.\d+\.\d+"/);
  const c = HTML.match(/const SW_CACHE="([^"]+)"/)[1];
  assert.ok(read("app/sw.js").includes(`const CACHE = "${c}"`), "sw.js are alt nume de cache");
  assert.ok(read("CHANGELOG.md").includes("## 5.179.0"));
  assert.ok(read("app/ebanist-whatsnew.js").includes('v: "5.179.0"'));
});
