/* raportul lui audit-lang.cjs (separat, ca să se poată reciti un OUT=… fără browser: node audit-lang-report.cjs fișier.json) */
const fs = require("fs"), path = require("path");
const okf = path.join(__dirname, "audit-lang-ok.json"), OK = fs.existsSync(okf) ? JSON.parse(fs.readFileSync(okf, "utf8")) : { words: [], strings: [] };
module.exports = (R, LANGS) => {
  const okW = new Set(OK.words.map(x => x.toLowerCase())), okS = new Set(OK.strings), by = {}, at = {};
  const ws = s => (s.replace(/<[^>]+>|https?:\S+|\S+@\S+|\S+\.\w{2,4}\b/g, " ").match(/\p{L}{3,}/gu) || []);
  for (const L of LANGS) for (const s in R[L].T) { (by[s] = by[s] || new Set()).add(L); at[s] = at[s] || Object.keys(R[L].T[s])[0]; }
  let nI = 0; const sec = (t, a) => { console.log(`\n## ${t} (${a.length})`); a.slice(0, +(process.env.MAX || 400)).forEach(x => console.log(x)); };
  console.log("texte pe limbă: " + LANGS.map(L => L + " " + Object.keys(R[L].T).length).join(" · "));
  const I = Object.keys(by).filter(s => by[s].size >= 2 && !okS.has(s) && ws(s).some(x => !okW.has(x.toLowerCase()) && !/^[A-Z0-9]+$/.test(x))).sort((a, b) => by[b].size - by[a].size || a.localeCompare(b));
  sec("I. același text în mai multe limbi", I.map(s => `${[...by[s]].join(",")} | ${s.slice(0, 160)} | ${at[s]}`));
  /* W: cuvânt care în alte limbi e obișnuit, iar în asta apare numai aici */
  const voc = {}; for (const L of LANGS) { voc[L] = {}; for (const s in R[L].T) new Set(ws(s).map(x => x.toLowerCase())).forEach(x => voc[L][x] = (voc[L][x] || 0) + 1); }
  const W = []; for (const L of LANGS) for (const s in R[L].T) { if (okS.has(s) || by[s].size >= 2) continue; const h = [...new Set(ws(s).map(x => x.toLowerCase()))].filter(x => !okW.has(x) && voc[L][x] <= 3 && LANGS.some(M => M !== L && voc[M][x] >= 6 && voc[M][x] >= voc[L][x] * 4)); if (h.length) W.push(`${L} | ${h.join(",")} | ${s.slice(0, 170)} | ${Object.keys(R[L].T[s])[0]}`); }
  sec("W. cuvânt din altă limbă", W);
  const K = []; for (const L of LANGS) for (const s in R[L].T) if (/undefined|\bNaN\b|\[object|\{[a-zA-Z]{1,12}\}|^[a-z]{1,6}[A-Z][A-Za-z0-9_]{3,}$|_[a-z]+_[a-z]+/.test(s) && !okS.has(s)) K.push(`${L} | ${s.slice(0, 160)} | ${Object.keys(R[L].T[s])[0]}`); sec("K. chei brute, parametri rămași", K);
  const D = []; for (const L of LANGS) for (const s in R[L].T) if (L !== "ro" && /[ășțşţ]/i.test(s) && by[s].size < 2 && !okS.has(s)) D.push(`${L} | ${s.slice(0, 160)} | ${Object.keys(R[L].T[s])[0]}`); sec("R. litere românești în altă limbă", D);
  const E = []; for (const L of LANGS) (R[L].errs || []).forEach(e => E.push(L + " | " + e)); sec("E. erori", E);
  process.exitCode = I.length + W.length + K.length + D.length + E.length ? 1 : 0;
};
if (require.main === module) { const R = JSON.parse(fs.readFileSync(process.argv[2], "utf8")); module.exports(R, Object.keys(R)); }
