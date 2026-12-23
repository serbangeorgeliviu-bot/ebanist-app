/* Interfața în limba aleasă (audit 23.12.2026).
   1. Modulele *-i18n.js se varsă în ACELAȘI I18N: o cheie refolosită cu alt text schimbă pe tăcute un buton din altă parte
      (așa ajunseseră «Decor» pe calculatorul de sertare și «Importat: {n} piese» după exportul CSV).
   2. Mesajele de eroare scrise în română în nucleu ajung la om prin auTx: fiecare trebuie să aibă un tipar în toate limbile.
   3. Niciun toast cu text scris direct în cod.            node --test i18n-ui.test.js */
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs"), path = require("path"), vm = require("vm");
const APP = path.join(__dirname, "..", "app"), rd = f => fs.readFileSync(path.join(APP, f), "utf8");
const HTML = rd("index.html"), LN = ["it", "ro", "en", "fr", "de", "pl", "es"];
const S = vm.createContext({ console }); S.window = S; S.globalThis = S;
const mods = [...new Set([...HTML.matchAll(/<script src="\.\/(ebanist-[a-z-]*i18n\.js)"/g)].map(m => m[1]).concat("ebanist-partrev.js"))];
mods.forEach(f => vm.runInContext(rd(f), S, { filename: f }));
/* dicționarele care se varsă în I18N, în ordinea din index.html (SURVEY/AUTH/AI/EL au spațiul lor) */
const into = [...HTML.matchAll(/Object\.assign\(I18N\[\w+\],\s*([A-Z_]+_I18N)\[/g)].map(m => m[1]);
const dict = n => vm.runInContext(`typeof ${n}==="undefined"?null:${n}`, S);
/* cheile scrise în index.html: I18N de bază (până la SURVEY_I18N) plus Object.assign(I18N.it,{…}) */
const base = HTML.slice(HTML.indexOf("\nconst I18N = {"), HTML.indexOf("\nconst SURVEY_I18N = {"));
/* suprascrieri voite: textul nou precizează același mesaj, cu aceleași locuri de folosire */
const VOIT = new Set(["contWhy_multi", "transpHint"]);

test("nicio cheie de interfață nu e refolosită cu alt text de alt modul", () => {
  assert.ok(into.length >= 15, "ordinea dicționarelor nu mai e citită din index.html");
  const seen = {}, bad = [];
  for (const n of into) { const D = dict(n); if (!D || !D.it) continue;
    for (const k of Object.keys(D.it)) { const v = D.it[k]; if (typeof v !== "string") continue;
      const m = base.match(new RegExp(`[{,\\s]"?${k.replace(/[$.*+?()[\]{}|\\^]/g, "\\$&")}"?\\s*:\\s*"((?:[^"\\\\]|\\\\.)*)"`)), b = m && JSON.parse('"' + m[1].replace(/\\'/g, "'") + '"');
      if (b != null && b !== v && !VOIT.has(k)) bad.push(`${k}: «${b}» (index.html) ← «${v}» (${n})`);
      if (seen[k] && seen[k][1] !== v && !VOIT.has(k)) bad.push(`${k}: «${seen[k][1]}» (${seen[k][0]}) ← «${v}» (${n})`);
      seen[k] = [n, v]; } }
  assert.deepEqual(bad, []);
});
test("I18N din index.html: o cheie scrisă de două ori cu alt sens e greșeală", () => {
  const at = {};
  /* aceeași cheie, definită de două ori în română, cu parametri {…} diferiți = două mesaje diferite sub același nume */
  const bad = []; for (const l of base.split("\n")) { if (!/^(Object\.assign\(I18N\.it,)/.test(l)) continue; for (const m of l.matchAll(/[{,\s]"?([A-Za-z_][\w]*)"?\s*:\s*"((?:[^"\\]|\\.)*)"/g)) { const p = (m[2].match(/\{\w+\}/g) || []).sort().join(); if (at[m[1]] != null && at[m[1]][0] !== p && !VOIT.has(m[1])) bad.push(m[1] + ": " + at[m[1]][1].slice(0, 50) + " ← " + m[2].slice(0, 50)); at[m[1]] = [p, m[2]]; } }
  assert.deepEqual(bad, []);
});

/* --- mesajele de eroare --- */
const parts = x => { const o = []; let d = 0, q = null, b = ""; for (let i = 0; i < x.length; i++) { const c = x[i]; if (q) { b += c; if (c === "\\") { b += x[++i]; continue; } if (c === q) q = null; continue; }
  if ("\"'`".includes(c)) { q = c; b += c; continue; } if ("([{".includes(c)) d++; if (")]}".includes(c)) { if (!d) break; d--; } if (c === "+" && !d) { o.push(b.trim()); b = ""; continue; } if ((c === "," || c === ";") && !d) break; b += c; } o.push(b.trim()); return o; };
/* valori de probă pentru variabile: etichetele de zonă, apoi un număr */
const PROBA = { tag: "ripiano 2", vt: "anta 1, grila 2", what: "distanța", who: "coloana 1" };
const smp = p => { if (/^["'`]/.test(p)) { try { return p[0] === "`" ? p.slice(1, -1).replace(/\$\{[^}]*\}/g, "123") : vm.runInNewContext(p); } catch (e) { return p; } } return PROBA[p] || (/JSON\.str/.test(p) ? '"z"' : "123"); };
function mesaje(f) { const src = rd(f), out = []; for (const m of src.matchAll(/throw new Error\(|\berr(?:or)?s\.push\(|\bwarnings\.push\(/g)) { const x = src.slice(m.index + m[0].length, m.index + m[0].length + 900); if (!/^["'`\w(]/.test(x)) continue;
  const ps = parts(x), s = ps.map(smp).join(""); if (!ps.some(p => /^["'`]/.test(p)) || !/[ăâîșț]|\b(trebuie|nu|mm|fără)\b/.test(s) || !/\p{L}{4}/u.test(s)) continue; out.push([f + ":" + src.slice(0, m.index).split("\n").length, s]); } return out; }
/* sonda pune „123” și în locul unui nume de zonă: în aplicație textul e altul și are tiparul lui (verificat mai jos) */
const SONDA = /cere un setto activ|intră în piesa de dedesubt|nu lasă nicio lumină sub el/;
for (const f of ["ebanist-core.js", "ebanist-jig.js", "ebanist-cncwrite.js"]) test("mesajele românești din " + f + " au traducere în fiecare limbă", () => {
  const M = mesaje(f), bad = []; assert.ok(M.length > 0, "niciun mesaj găsit");
  for (const [at, s0] of M) { if (SONDA.test(s0)) continue; const s = s0.replace(/^jig:\s*/, ""); for (const l of LN) { if (l === "ro") continue; const r = S.auTx(s, l); if (r === s || /[ășț]|\b(trebuie|sunt|primit)\b/.test(r.replace(/[ăâîșț]\w*(?=»)/g, "")) || /\$\d/.test(r)) bad.push(at + " [" + l + "] " + s + " → " + r); } }
  assert.deepEqual(bad, []);
});
test("avertismentele scriitorului .cix se traduc", () => {
  for (const l of LN.filter(x => x !== "ro")) for (const s of ["traseele sunt ale axei sculei (CRC=0), cu DIA din profilul mașinii; neverificat pe mașină", "3 operații nescrise"]) assert.notEqual(S.auTx(s, l), s, l);
});
test("niciun toast cu text scris direct în cod", () => {
  const bad = []; for (const f of fs.readdirSync(APP).filter(f => /\.(js|html)$/.test(f))) rd(f).split("\n").forEach((l, i) => { for (const m of l.matchAll(/\btoast\((["'`])((?:(?!\1).)*)\1/g)) if (/\p{L}{4}/u.test(m[2].replace(/\$\{[^}]*\}/g, "").replace(/JPG|CSV/g, ""))) bad.push(f + ":" + (i + 1) + " " + m[2]); });
  assert.deepEqual(bad, []);
});
