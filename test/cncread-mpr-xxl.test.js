/* ebanist-cncread.js — cititoarele .mpr (Homag woodWOP) și .xxl (SCM Xilog), D-219.
   Fixturile sunt scrise de noi după structura observată în fișierele publice PolyBoard (nu sunt copiate). Corpusul real (opțional): PB_CORPUS=<dosar cu «5 CNC files»>. */
const test = require("node:test"), assert = require("node:assert"), fs = require("fs"), path = require("path");
const R = new Function(fs.readFileSync(path.join(__dirname, "../app/ebanist-cncread.js"), "utf8") + "\nreturn globalThis.EBCncRead;")();

const MPR = `[H
VERSION="4.0"
_BSX=564
_BSY=539.5
_BSZ=18

[001
l="564"
KM="Width"
b="539.5"
KM="Height"
d="18"

]1
$E0
KP
X=0
Y=0
Z=0
KO=00
.X=0
.Y=0

$E1
KL
X=564
Y=0
.X=564
.Y=0
.Z=0

$E2
KL
X=564
Y=539.5
.X=564
.Y=539.5
.Z=0

$E3
KL
X=0
Y=539.5
.X=0
.Y=539.5
.Z=0

$E4
KL
X=0
Y=0
.X=0
.Y=0
.Z=0

]2
$E0
KP
X=100
Y=100
Z=0
KO=00

$E1
KL
X=140
Y=100
.X=140
.Y=100
.Z=0

$E2
KL
X=140
Y=120
.X=140
.Y=120
.Z=0

$E3
KA
X=100
Y=120
DS=1
R=10
.X=100
.Y=120
.Z=0
.I=120
.J=120
.DS=1

$E4
KL
X=100
Y=100
.X=100
.Y=100
.Z=0

<100 \\WerkStck\\
LA="564"
BR="539.5"
DI="18"

<102 \\BohrVert\\
XA="47.5"
YA="36"
BM="LS"
TI="15"
DU="5"
KO="00"

<105 \\Konturfraesen\\
EA="1:0"
EE="1:4"
ZA="-3"

<105 \\Konturfraesen\\
EA="2:0"
EE="2:4"
ZA="15.95"

<109 \\Nuten\\
XA="0"
YA="539.5"
XE="564"
YE="539.5"
NB="8.5"
TI="10.5"

<999 \\Necunoscut\\
A="1"
!
`;
const XXL = `H DX=564 DY=539.5 DZ=18 -A C=0 T=0 V=0 R=1 *MM /"def.tlg"
XBO X=47.5 Y=36 Z=15 D=5 N="P" R=1# F=1

N X=764 Y=0 Q=1
SET STANDBY=2
XO X=-BX Y=-BY
F=1
C =1
GIN G=1 Q=0
G0 X=100 Y=100 Z=2.05 T=101
XL2P X=140 Y=100
XL2P X=140 Y=120
XA2P X=100 Y=120 I=120 J=120 G=2#
XL2P X=100 Y=100
GOUT G=1 Q=0 L=0
G0 X=564 Y=539.5 Z=10.5 T=81
XL2P X=0 Y=539.5
XBO X=538 Y=80 Z=13 D=15 N="P" R=1#

N X=764 Y=0 Q=1
`;

test("mpr: piesă, găuri, contururi (linie + arc), canal; macro necunoscută în unknown", () => {
  const m = R.parseMpr(MPR);
  assert.strictEqual(m.ok, true, JSON.stringify(m.errors)); assert.strictEqual(m.format, "mpr");
  assert.deepStrictEqual([m.piece.L, m.piece.W, m.piece.T], [564, 539.5, 18]);
  assert.deepStrictEqual(m.ops.filter(o => o.kind === "bore").map(o => [o.x, o.y, o.depth, o.dia]), [[47.5, 36, 15, 5]]);
  const rt = m.ops.filter(o => o.kind === "route"); assert.strictEqual(rt.length, 3);
  assert.deepStrictEqual(rt[0].start, { x: 0, y: 0, z: 0 }); assert.strictEqual(rt[0].segs.length, 4); assert.strictEqual(rt[0].closed, true); assert.strictEqual(rt[0].raw.ZA, "-3");
  const arc = rt[1].segs.find(s => s.t === "arc"); assert.deepStrictEqual([arc.x, arc.y, arc.cx, arc.cy, arc.dir], [100, 120, 120, 120, "dirCCW"]);
  assert.strictEqual(rt[2].groove.width, 8.5); assert.strictEqual(rt[2].depth, 10.5); assert.strictEqual(rt[2].closed, false);
  assert.strictEqual(m.unknown.length, 1); assert.ok(m.warnings.length >= 1);
});
test("xxl: antet, găuri pe părți, G0 + XL2P/XA2P cu și fără GIN/GOUT", () => {
  const x = R.parseXxl(XXL);
  assert.strictEqual(x.ok, true, JSON.stringify(x.errors)); assert.strictEqual(x.format, "xxl"); assert.strictEqual(x.parts, 2);
  assert.deepStrictEqual([x.piece.L, x.piece.W, x.piece.T], [564, 539.5, 18]);
  const b = x.ops.filter(o => o.kind === "bore"); assert.deepStrictEqual(b.map(o => [o.x, o.y, o.depth, o.dia, o.part]), [[47.5, 36, 15, 5, 0], [538, 80, 13, 15, 1]]);
  const rt = x.ops.filter(o => o.kind === "route"); assert.strictEqual(rt.length, 2);
  assert.strictEqual(rt[0].closed, true); assert.strictEqual(rt[0].segs[2].dir, "dirCCW"); assert.strictEqual(rt[1].segs.length, 1); assert.strictEqual(rt[1].closed, false);
});
test("același conținut în .mpr și .xxl: găuri și traseul cu arc identice", () => {
  const m = R.parseMpr(MPR), x = R.parseXxl(XXL);
  const pocketM = m.ops.filter(o => o.kind === "route")[1], pocketX = x.ops.filter(o => o.kind === "route")[0];
  assert.deepStrictEqual(pocketM.start, { x: pocketX.start.x, y: pocketX.start.y, z: 0 });
  assert.deepStrictEqual(pocketM.segs.map(s => [s.t, s.x, s.y, s.cx, s.cy, s.dir]), pocketX.segs.map(s => [s.t, s.x, s.y, s.cx, s.cy, s.dir]));
  assert.deepStrictEqual(m.ops.filter(o => o.kind === "bore").map(o => [o.x, o.y, o.depth, o.dia]), x.ops.filter(o => o.kind === "bore" && o.part === 0).map(o => [o.x, o.y, o.depth, o.dia]));
});
test("parseAuto recunoaște .mpr și .xxl; text străin = eroare, nu excepție", () => {
  assert.strictEqual(R.parseAuto(MPR).format, "mpr"); assert.strictEqual(R.parseAuto(XXL).format, "xxl");
  assert.strictEqual(R.parseMpr("nimic").ok, false); assert.strictEqual(R.parseXxl("nimic").ok, false); assert.strictEqual(R.parseMpr(null).ok, false);
  assert.strictEqual(R.parseAuto("BEGIN ID CID3\n").format, "cix");
});

/* corpus real (opțional): .mpr și .xxl ale aceleiași piese dau aceleași găuri, până la o oglindire (convenția feței a doua diferă) */
const CORPUS = process.env.PB_CORPUS;
test("corpus: toate fișierele se citesc fără erori; găurile .mpr = o parte din .xxl, până la oglindire", { skip: !CORPUS }, () => {
  const walk = (d, o = []) => { fs.readdirSync(d, { withFileTypes: true }).forEach(e => { const p = path.join(d, e.name); e.isDirectory() ? walk(p, o) : o.push(p); }); return o; };
  const files = walk(CORPUS), SYM = { id: (x, y, L, W) => [x, y], mx: (x, y, L, W) => [L - x, y], my: (x, y, L, W) => [x, W - y], mxy: (x, y, L, W) => [L - x, W - y] };
  const r3 = v => Math.round(v * 1000) / 1000, set = (ops, pc, sy) => ops.filter(o => o.kind === "bore").map(o => { const p = SYM[sy](o.x, o.y, pc.L, pc.W); return [r3(p[0]), r3(p[1]), o.depth === null ? pc.T : o.depth, o.dia].join("/");   /* BM="LSL" fără TI (mpr) ↔ N="L" cu Z = grosimea (xxl) */ }).sort().join(";");
  const xx = {}; files.filter(f => f.endsWith(".xxl")).forEach(f => { xx[path.basename(path.dirname(f)) + "/" + path.basename(f, ".xxl")] = R.parseAuto(fs.readFileSync(f, "utf8")); });
  let n = 0, bad = [];
  files.filter(f => f.endsWith(".mpr")).forEach(f => {
    const M = R.parseAuto(fs.readFileSync(f, "utf8")); assert.ok(M.ok, f + JSON.stringify(M.errors)); n++;
    const X = xx[path.basename(path.dirname(f)) + "/" + path.basename(f).replace(/_f[01]\.mpr$/, "")]; if (!X) { bad.push(f); return; }
    const mb = set(M.ops, M.piece, "id"); let hit = mb === ""; for (let p = 0; p < X.parts && !hit; p++) { const ops = X.ops.filter(o => (o.part || 0) === p); hit = Object.keys(SYM).some(sy => set(ops, X.piece, sy) === mb); }
    if (!hit) bad.push(f);
  });
  files.filter(f => f.endsWith(".xxl")).forEach(f => assert.ok(R.parseAuto(fs.readFileSync(f, "utf8")).ok, f));
  assert.ok(n > 0); assert.deepStrictEqual(bad, []);
});
test("fromCix pe .mpr/.xxl: găuri prin placă fără TI, o singură notă de adâncime, .xxl arată prima parte", () => {
  require("../app/ebanist-cncsim.js"); require("../app/ebanist-cncplan.js"); const P = globalThis.EBCncPlan;
  const a = P.fromCix(R.parseMpr(MPR)); assert.strictEqual(a.notes.filter(n => n.code === "depthUnk").length, 1);
  const thru = R.parseMpr(MPR.replace('TI="15"\n', "").replace('BM="LS"', 'BM="LSL"')); assert.strictEqual(thru.ok, true); assert.strictEqual(thru.ops.find(o => o.kind === "bore").depth, null);
  const b = P.fromCix(thru).operations.find(o => o.type === "drill"); assert.strictEqual(b.through, true); assert.strictEqual(b.depth, 18);
  const x = P.fromCix(R.parseXxl(XXL)); assert.strictEqual(x.operations.filter(o => o.type === "drill").length, 1); assert.ok(x.notes.some(n => n.code === "skipped"));
  assert.ok(P.plan(a).ok);
});
