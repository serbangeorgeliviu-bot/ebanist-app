/* D-116 — ce iese din aplicație e în limba aleasă: operațiile pieselor, CSV-ul de debitare (dus și întors), datele și numele fișierelor, cheile
   de traducere care se calcă între module.   node --test doc-lang.test.js */
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("fs"), path = require("path"), vm = require("vm");
const APP = path.join(__dirname, "../app"), H = fs.readFileSync(path.join(APP, "index.html"), "utf8"), ALL = ["it", "ro", "en", "fr", "de", "pl", "es"];
const cut = (a, b) => { const i = H.indexOf(a), j = H.indexOf(b, i); assert.ok(i >= 0 && j > i, "bloc lipsă: " + a); return H.slice(i, j); };
const inI18N = k => { const n = (H.match(new RegExp('[{,]\\s*"?' + k + '"?\\s*:', "g")) || []).length; return n; };
const box = extra => { const S = vm.createContext({ console, Object, String, state: { lang: "it" }, t: k => k, ...extra }); return S; };

test("fiecare operație din ebanist-ops.js are nume tradus (nicio notă brută pe foaie sau în CSV)", () => {
  const src = fs.readFileSync(path.join(APP, "ebanist-ops.js"), "utf8"), notes = new Set();
  for (const l of src.split("\n")) { if (/out\.hw\.push|type: "led|type: "sensor/.test(l) && !/hole\(|slot\(/.test(l)) continue;
    for (const m of l.matchAll(/\b(?:hole|slot|pairHw)\(.*?, "([^"]+)"(?:, true)?\)/g)) notes.add(m[1]); }
  assert.ok(notes.size > 25, "prea puține note găsite: " + notes.size);
  const S = box(); vm.runInContext(cut("function opName(o){", "/* DXF per piesă") + ";this.opName=opName", S);
  for (const n of notes) { if (/^canal (panou|$)/.test(n)) continue; const k = S.opName({ type: "drill", note: n }).split(" · ")[0]; assert.ok(/^op_/.test(k), "notă fără traducere: " + n); assert.ok(inI18N(k) >= 7, k + " nu e în 7 limbi"); }
  for (const ty of ["groove", "slot", "mill", "contour"]) assert.match(S.opName({ type: ty, note: "ceva nou" }), /^op_/, ty);
  assert.match(S.opName({ type: "groove", note: "cava schienale" }), /^op_groove$/);
});

test("CSV-ul de debitare: numele traduse se întorc la numele din date, în toate limbile", () => {
  const S = box(); S.CORNER_EL = undefined;
  vm.runInContext(cut("const EL_I18N={", "function partName(M,pc){") + cut("const ACC_I18N={", "function matLabelUI(") + "var I18N={};" + cut("/* fișierul e un export Ebanist?", "function csvReparse(r){") +
    ";this.EL=EL_I18N;this.elName=elName;this.elCanon=csvElCanon;this.ACC=ACC_I18N;this.matCanon=matCanon", S);
  let n = 0;
  for (const L of ALL) { S.state.lang = L; const D = S.EL[L] || S.EL.ro;
    for (const k of Object.keys(D)) { if (k === "_sez") continue; for (const v of [k, k + " sez.2", k + " (1/3)", k + " push"]) { if (L === "it" && v !== k) continue; const ui = S.elName(v), back = S.elCanon(ui, L); n++;
      assert.equal(S.elName(back), ui, `${L}: ${v} → ${ui} → ${back}`); if (L !== "it" && v !== k + " push") assert.ok(back === v || S.elName(back) === ui); } }
    for (const k of Object.keys(S.ACC)) { const ui = S.ACC[k][L]; if (ui) { assert.equal(S.matCanon(ui, L), Object.keys(S.ACC).find(x => S.ACC[x][L] === ui), L + " " + k); assert.match(S.matCanon(ui, L), /^(Accessorio|Lavorazione) — /); } } }
  assert.ok(n > 1500, "perechi: " + n);
  assert.equal(S.elCanon("Placa mea specială", "ro"), "Placa mea specială");
  for (const L of ALL) { S.state.lang = L; assert.equal(S.elCanon(S.elName("Schienale"), L), "Schienale", L); }
});

test("antetul CSV: 8 coloane în fiecare limbă, altul în fiecare limbă", () => {
  const h = [...H.matchAll(/"csvHdr":"([^"]+)"/g)].map(m => m[1]); assert.equal(h.length, 7); assert.equal(new Set(h).size, 7); h.forEach(x => assert.equal(x.split(";").length, 8, x));
});

test("numele de fișiere păstrează literele; data e în forma limbii, ziua din proiect nu se mută", () => {
  const S = box({ Intl, Date, isFinite }); vm.runInContext(cut("const LOC_TAG=", "const fmt = ") + cut("const slug=s=>", "$(\"btnCsv\")") + ";this.docDate=docDate;this.slug=slug;this.asciiName=asciiName", S);
  assert.equal(S.slug("Laterală stângă – Łódź Größe"), "laterala-stanga-lodz-grosse");
  assert.equal(S.asciiName("Știrbei țâșnit żółć"), "Stirbei tasnit zolc");
  const want = { it: "05/01/2026", ro: "05.01.2026", en: "05/01/2026", fr: "05/01/2026", de: "05.01.2026", pl: "05.01.2026", es: "05/01/2026" };
  for (const L of ALL) { S.state.lang = L; assert.equal(S.docDate("2026-01-05"), want[L], L); }
  for (const k of ["fnCut", "fnMont", "fnDrill", "fnMat", "fnSup", "fnSupTpl", "fnOrder"]) { const v = [...H.matchAll(new RegExp('"' + k + '":"([^"]+)"', "g"))].map(m => m[1]); assert.equal(v.length, 7, k); v.forEach(x => assert.match(x, /^[A-Za-z-]+$/, k + " " + x)); }
});

test("un modul de texte nu calcă peste cheia altuia (toast-ul exportului CSV ajunsese „Importat: {n} piese”)", () => {
  const seen = {}, bad = [];
  for (const f of fs.readdirSync(APP).filter(f => /-i18n\.js$/.test(f) && !/^ebanist-(au|corner|cnc|present|saw|demo)-/.test(f))) {
    const S = vm.createContext({ console }); S.window = S.self = S.globalThis = S; const src = fs.readFileSync(path.join(APP, f), "utf8"), v = (src.match(/(?:const|var|let)\s+([A-Z_]+I18N)\s*=/) || [])[1]; if (!v) continue;
    if (!new RegExp("Object\\.assign\\(I18N\\[[lL]\\],\\s*" + v).test(H)) continue;
    vm.runInContext(src + ";this.__d=" + v, S);
    for (const k of Object.keys(S.__d.it)) { if (seen[k]) bad.push(k + ": " + seen[k] + " / " + f); seen[k] = seen[k] || f; if (inI18N(k) >= 7) bad.push(k + ": index.html / " + f); }
  }
  assert.ok(Object.keys(seen).length > 200, "module citite: " + Object.keys(seen).length);
  const PENDING = /^(dcBtn|dcTitle|dcSub|dcAdd|dcCount|transpHint):/;   /* transpHint: textul din D-237 îl înlocuiește voit pe cel vechi; calculatorul de sertare față de decor: redenumite în ramura audit/interfata (dwc…) */
  assert.deepEqual(bad.filter(x => !PENDING.test(x)), []);
});

test("foaia piesei cu contur liber nu tipărește NaN, iar literele operațiilor nu depind de limbă", () => {
  const S = vm.createContext({ console }); vm.runInContext(fs.readFileSync(path.join(APP, "ebanist-sheet.js"), "utf8"), S); const E = S.EBSheet;
  const pc = { length: 1000, width: 400, thickness: 18, outline: [{ x0: 0, x1: 1000, y0: 0, y1: 400 }], operations: [
    { id: "op_1", type: "contour", face: 5, closed: true, pts: [[0, 0, 0], [1000, 0, 0], [1000, 400, 0], [0, 400, 0]], perim: 2800, note: "contur liber" },
    { id: "op_2", type: "drill", face: 5, x: 100, y: 50, dia: 5, depth: 12, note: "reggipiano" }, { id: "op_3", type: "drill", face: 5, x: 200, y: 50, dia: 5, depth: 12, note: "tassello" }] };
  const svg = n => E.partSheetSVG(pc, { face: 5, tr: k => k, opName: o => n[o.note] || o.note, meta: {} });
  const a = svg({ reggipiano: "Zeta", tassello: "Alfa" }), b = svg({ reggipiano: "Alfa", tassello: "Zeta" });
  assert.ok(!/NaN|undefined/.test(a)); assert.match(a, /1000×400/);
  const tag = (s, n) => s.slice(0, s.indexOf(">" + n + "<")).match(/font-weight="700">([A-Z])</g).pop();
  assert.equal(tag(a, "Zeta"), tag(b, "Alfa"));
});

test("foaia de montaj A3: niciun pas și niciun articol nu se pierde pe tăcute", () => {
  const S = vm.createContext({ console }); for (const f of ["ebanist-sheet.js", "ebanist-asm.js"]) vm.runInContext(fs.readFileSync(path.join(APP, f), "utf8"), S); const A = S.EBAsm; const tx = s => s.replace(/<[^>]+>/g, "|");
  const steps = Array.from({ length: 26 }, (_, i) => `Schritt ${i + 1}: ` + "Den Korpus rechtwinklig ausrichten, bevor die Rückwand endgültig befestigt wird. ".repeat(2) + `ENDE${i + 1}.`);
  const mk = n => A.assemblySheetSVG({ name: "X", dims: "", image: null, parts: [[1, "Shaker-Tür Rahmenholz links oben", 1, 2, 3, "1L"]], hw: Array.from({ length: n }, (_, i) => ["Metall-Schubladenzargen (Paar)", "Blum LEGRABOX pure Zargen links/rechts (Paar) " + i, "770", 1]), steps, tools: [], kg: 1, material: "" }, { tr: k => k, meta: {} });
  const a = tx(mk(8)); for (let i = 1; i <= 26; i++) assert.ok(a.includes(`ENDE${i}.`), "pas pierdut: " + i);
  for (let i = 0; i < 8; i++) assert.ok(a.includes("links/rechts (Paar) " + i), "articol tăiat: " + i);
  assert.ok(a.includes("Shaker-Tür Rahmenholz links oben"));
  steps.push(...steps, ...steps); const c = tx(mk(8)), done = (c.match(/ENDE\d+\./g) || []).length; assert.equal(done + +c.match(/… \+(\d+) \(mStepsT\)/)[1], 78);
  const b = tx(mk(30)), shown = (b.match(/links\/rechts \(Paar\)/g) || []).length, more = +(b.match(/… \+(\d+) \(hardware\)/) || [])[1]; assert.equal(shown + more, 30);
});

test("fișa de montaj a patului ridicabil: pistonul e cel calculat și comandat, nu primul din catalog", () => {
  assert.match(H, /const hwId=k=>k==="hwLiftSpring"&&FC\.info\.liftN\?"gas_"\+FC\.info\.liftN/);
  assert.match(H, /"gas_"\+fc\.info\.liftN/);
});

test("fiecare material-accesoriu scris în cod are traducere (gola, anti-curbare, grile, sisteme de uși)", () => {
  const all = fs.readdirSync(APP).filter(f => /\.js$/.test(f)).map(f => fs.readFileSync(path.join(APP, f), "utf8")).join("\n") + H;
  const have = new Set([...all.matchAll(/"((?:Accessorio|Lavorazione) — [^"]+)"\s*:/g)].map(m => m[1])), miss = new Set();
  for (const m of all.matchAll(/["`']((?:Accessorio|Lavorazione) — [^"`'<]+)["`']/g)) if (!have.has(m[1])) miss.add(m[1]);
  assert.deepEqual([...miss], []);
});

test("nicio funcție din index.html nu e definită de două ori (a doua o înlocuiește pe tăcute pe prima)", () => {
  const n = {}; for (const m of H.matchAll(/^function ([A-Za-z0-9_$]+)/gm)) n[m[1]] = (n[m[1]] || 0) + 1;
  assert.deepEqual(Object.keys(n).filter(k => n[k] > 1), []);
});
