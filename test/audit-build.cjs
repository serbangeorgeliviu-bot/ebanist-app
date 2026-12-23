/* Ebanist — „dacă tâmplarul taie exact ce scrie în distinta și găurește exact ce scrie pe foaie, corpul iese la cotele cerute?”
 *
 *   node audit-build.cjs [tipologii] [variante aleatoare] [seed]        (≈ 1,5 min; cu 12 variante aleatoare ≈ 3 min; APP_ROOT = altă copie a aplicației)
 *
 * Reconstrucție independentă: nu folosește validateCarcassClosure și nici deriveCarcass, ci numai rândurile distintei și cotele cerute.
 *   F  formule de atelier pe rânduri: 2 laterale + bază = L; laterală = H; adâncimea = P; despărțitorul = H − soclu − bază − tavan; rafturile, soclul, ușile și fronturile pe lățime
 *   N  fiecare piesă din model are rândul ei, la aceleași cote (0,5 mm: distinta e în mm întregi), iar bucățile numărate = bucățile din model
 *   E  gabaritul carcasei montate = L × H × P cerute; nimic dintre piesele de lemn nu iese din el în afară de fronturi, mânere, blat
 *   J  îmbinările: capetele bazei, tavanului, despărțitoarelor, soclului ating piesa vecină (0 mm); raftul are joc 0–3 mm pe capăt; spatele nu cade prin deschidere
 *   U  ușile și fronturile unui rând: rosturi egale (1 mm), cel mult 6 mm (61 la gola), nu ies din corp, nu se suprapun
 *   T  grosimea rândului = grosimea materialului scris pe rând
 *   B  cantul: muchia din față a bazei, raftului, despărțitorului e cea desenată pe foaie; laterala și ușa pe toate laturile; niciun cant pe material care nu se bordează
 *   S  foaia piesei, citită din SVG: pozițiile (x;y) și găurile din cant = operațiile modelului; lanțurile de cote, adunate, ajung la fiecare gaură (0,15 mm) și se închid pe lungime
 * Cere un browser (Playwright); nu intră în `test:full`. Cod de ieșire 1 la orice abatere.
 */
let chromium; try { ({ chromium } = require("playwright")); } catch (e) { ({ chromium } = require("/opt/node22/lib/node_modules/playwright")); }
const http = require("http"), fs = require("fs"), path = require("path"), ROOT = process.env.APP_ROOT || path.join(__dirname, "..");
const MIME = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".css": "text/css" };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { "Content-Type": MIME[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(r); });
(async () => {
  const b = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
  const pg = await (await b.newContext({ serviceWorkers: "block", locale: "en-US" })).newPage(); pg.on("pageerror", e => console.log("ERR", String(e).slice(0, 200))); pg.setDefaultTimeout(900000);
  await new Promise(r => srv.listen(0, "127.0.0.1", r)); await pg.goto(`http://127.0.0.1:${srv.address().port}/app/index.html?lang=ro`);
  await pg.waitForFunction(() => window.MAT_LOADED === true); await pg.waitForTimeout(1500);
  const res = await pg.evaluate(async ([only, RAND, SEED]) => {
    closeSheets(); window.print = () => {}; PRO = true;
    let sd = SEED * 2654435761 % 4294967296; const rnd = () => (sd = (sd * 1664525 + 1013904223) % 4294967296) / 4294967296, pick = a => a[Math.floor(rnd() * a.length)], ri = (a, c) => Math.round(a + rnd() * (c - a));
    const byTh = th => (matAll().find(m => Math.abs(+m.th - th) < .01 && !m.noEdge && +m.pw > 2000) || matAll().find(m => Math.abs(+m.th - th) < .01) || {}).id;
    const mix = i => { const z = [[19, 18, 8], [18, 19, 3], [18, 25, 12], [16, 19, 3], [25, 18, 5]][i % 5], o = {}; ["matBody", "matFront", "matBack"].forEach((k, j) => { const id = byTh(z[j]); if (id) o[k] = id; }); return o; };
    const raw = (matAll().find(m => m.noEdge && +m.th >= 16) || {}).id;
    const STD = [{}, { matBody: raw, matFront: raw }, mix(0), mix(2), mix(4), { L: 600, H: 1000, P: 450, doors: 1 }, { L: 1400, doors: 4, drawers: 2, tram: 1 }, { L: 1403, H: 2107, P: 563, doors: 5, tram: 2, shelves: 3, drawers: 0, hang: 0 }, { H: 2900, L: 1200, doors: 2, shelves: 5 },
      { top: "traverse" }, { top: "none" }, { support: "piedini", plinth: 100 }, { support: "sospeso", plinth: 0 }, { support: "cadru", plinth: 100 }, { backMode: "incassato" }, { backMode: "applicato" }, { backMode: "in_cava", ...mix(3) }, { back: 0 },
      { mount: "inset", doors: 2, drawers: 0 }, { doors: 2, drawers: 0, front: "shaker" }, { doors: 2, drawers: 0, front: "vetro" }, { doors: 4, drawers: 0, fold: 1, L: 1600 }, { doors: 1, drawers: 0, lift: "blum_hkxs", H: 400, L: 700, shelves: 0, tram: 0 },
      { handles: "gola", doors: 0, drawers: 3 }, { handles: "push" }, { drawers: 5, doors: 0 }, { drawers: 3, doors: 0, drawerSys: "tandembox" }, { drawers: 3, doors: 0, drawerSys: "legno" }, { shelves: 3, shelfType: "fisso", drawers: 0 }, { antiWarp: "all", doors: 2, drawers: 0 },
      { stepH: 200, stepP: 120, doors: 2, drawers: 0 }, { topProfile: { axis: "x", h0: 1800, h1: 1300 }, H: 1800, drawers: 0, hang: 0 }, { topProfile: { axis: "z", h0: 1800, h1: 1300 }, H: 1800, drawers: 0, hang: 0 }, { topProfile: { axis: "z", h0: 1800, h1: 1300 }, H: 1800, L: 450, tram: 0, doors: 1, drawers: 0, hang: 0 }];
    const VAR = { scrivania: [{}, { matBody: raw, matFront: raw }, mix(2), { deskKb: 1 }, { deskCable: 1 }, { deskPed: "dx", deskPedDr: 3 }, { deskPed: "sx", L: 1800 }, { deskDrw: 1 }, { deskMod: 1 }, { deskRet: "dx", deskRetL: 900 }, { deskRet: "sx", deskRetL: 1000, deskRetW: 550 }],
      tavolo: [{}, { matBody: raw, matFront: raw }, mix(2), { tableExt: 1, L: 1600 }, { L: 2200, P: 1000 }], letto: [{}, { matBody: raw, matFront: raw }, mix(0), { bedBox: "both" }, { bedBox: "sx", bedBoxN: 2 }, { bedStor: "drawers", bedBox: "both" }, { bedStor: "lift", bedMat: 25 }, { bedStor: "lift", bedFrame: "doage" }, { bedDay: 1 }],
      tondo: [{}, { matBody: raw, matFront: raw, rOpen: 90, rDoor: 1 }, { rOpen: 90 }, { L: 900, P: 500 }], raccordato: [{}, { matBody: raw, matFront: raw, rOpen: 400, rDoor: 1 }, { rOpen: 400 }, { L: 1100, shelves: 2 }], lambriu: [{}, { lamDir: "o" }, { lamW: 60, lamGap: 15, L: 1900 }], boiserie: [{}, { rfRows: 3, L: 3000 }, { rfInset: 1 }], contur: [{}, { cShape: "round", cR: 80 }, { cShape: "arch" }] };
    const out = { cfg: 0, err: {}, rows: 0, pieces: 0, sheets: 0, holes: 0, joints: 0, fronts: 0, n: {}, bad: {}, gaps: 0, gapMin: 99, gapMax: 0, round: 0, roundAt: "", edges: 0, edgeCnt: 0, noRow: {} };
    const bad = (k, who, m) => { out.n[k] = (out.n[k] || 0) + 1; const a = out.bad[k] = out.bad[k] || []; if (a.length < 12) a.push(who + ": " + m); };
    const r1 = v => Math.round(v * 10) / 10 + 0, near = (a, c, e) => Math.abs(a - c) <= e, AX = { x: 0, y: 1, z: 2 };
    const keys = Object.keys(PRESETS).filter(k => !only || only.split(",").includes(k));
    for (const k of keys) {
      const T = PRESETS[k].type, vars = (VAR[k] || (T === "scorrevole" ? STD.slice(0, 9) : STD)).slice();
      for (let i = 0; i < RAND; i++) { const v = { L: ri(450, 1900), H: ri(550, 2400), P: ri(300, 700), ...mix(ri(0, 4)) }; if (T === "standard" || T === "angolare") Object.assign(v, { doors: ri(0, 5), drawers: ri(0, 5), shelves: ri(0, 5), hang: ri(0, 1), tram: ri(0, 3), handles: pick(["maniglia", "push", "gola"]), top: pick(["plin", "plin", "traverse", "none"]), support: pick(["zoccolo", "zoccolo", "piedini", "sospeso"]) }); vars.push(v); }
      for (const [vi, vr] of vars.entries()) {
        const c0 = { ...PRESETS[k], ...vr, name: "C" }, W = `${k}#${vi}${JSON.stringify(vr).slice(0, 110)}`;
        const p = { id: "a" + Math.random(), name: "A", client: "", date: "", pieces: [], configs: {}, layout: {} }; state.projects = [p]; state.activeId = p.id;
        try { generateInto(p, c0); } catch (e) { out.err[String(e.message || e).slice(0, 70)] = (out.err[String(e.message || e).slice(0, 70)] || 0) + 1; continue; }
        out.cfg++;
        for (const x of p.pieces) if (x.materiale && x.role !== "accessorio" && !/^Accessori/i.test(x.materiale)) { out.rows++; const m = matByLabel(x.materiale); if (m && x.sp && !near(+m.th, x.sp, .05)) bad("T", W, `${x.elemento}: rând ${x.sp} mm, material ${x.materiale}`); if (m && m.noEdge && x.bordo) bad("B", W, `${x.elemento}: cant ${x.bordo} pe ${x.materiale}`); }
        for (const [name, M] of asmModules(p)) {
          const cfg = M.cfg, P0 = M.ops.pieces, rowOf = pc => (M.meta[String(pc.pk)] || {}).row, wood = P0.filter(q => !q.curved);
          const WHO = W + "/" + name, who = WHO, H = +cfg.H, P = +cfg.P;
          /* ---- N */
          const cnt = new Map();
          for (const pc of P0) { out.pieces++; const r = rowOf(pc);
            if (!r) { out.noRow[pc.role + "/" + T] = (out.noRow[pc.role + "/" + T] || 0) + 1; continue; }
            cnt.set(r, (cnt.get(r) || 0) + 1);
            if (pc.curved || r.seg || pc.poly || /^Montante anta/.test(r.elemento)) continue;
            const a = [pc.length, pc.width].sort((x, y) => y - x), z = [+r.lung, +r.larg].sort((x, y) => y - x), d = Math.max(Math.abs(a[0] - z[0]), Math.abs(a[1] - z[1]));
            if (d > out.round && d <= .55) { out.round = d; out.roundAt = `${who} ${r.elemento} ${r.lung}×${r.larg} / ${r1(pc.length)}×${r1(pc.width)}`; }
            if (d > .55) bad("N", who, `${r.elemento}: rând ${r.lung}×${r.larg}, model ${pc.length}×${pc.width}`); }
          for (const [r, n] of cnt) if (!r.seg && !/^Montante anta/.test(r.elemento) && r.role !== "accessorio" && +r.pz !== n) bad("N", who, `${r.elemento}: distinta ×${r.pz}, model ×${n}`);
          /* piesele cu cotele DISTINTEI (centrate pe locul lor): pe ele se verifică montajul */
          const std = T === "standard" || T === "angolare" || T === "scorrevole", D0 = wood.filter(rowOf).map(pc => { const r = rowOf(pc), lo = pc.min.slice(), hi = pc.max.slice(); if (!r.seg && !pc.poly && !pc.sloped && !pc.tilt && !/^Montante anta/.test(r.elemento)) { const i = AX[pc.axes.lung], j = AX[pc.axes.larg], st = near(r.lung, pc.length, .55) && near(r.larg, pc.width, .55), ok = st || (near(r.larg, pc.length, .55) && near(r.lung, pc.width, .55)), dl = (st ? r.lung : r.larg) - pc.length, dw = (st ? r.larg : r.lung) - pc.width; if (ok) { lo[i] -= dl / 2; hi[i] += dl / 2; lo[j] -= dw / 2; hi[j] += dw / 2; } } return { pc, r, lo, hi }; });
          /* aripa a doua a colțului e același corp, întors cu 90°: se verifică în axele ei, cu L2 */
          const wB = D0.filter(d => d.pc.wing === "B"), z0B = Math.min(...wB.map(d => d.lo[2])), turn = v => [v[2] - z0B, v[1], v[0]];
          for (const [D, L, who] of [[D0.filter(d => d.pc.wing !== "B"), +cfg.L, WHO], [wB.map(d => ({ ...d, lo: turn(d.lo), hi: turn(d.hi) })), +cfg.L2, WHO + "/B"]]) { if (!D.length) continue;
          const flat = std && !cfg.topProfile, by = ro => D.filter(d => d.pc.role === ro), R = ro => M.rows ? M.rows.filter(r => r.role === ro) : [];
          if (std) {
            const fi = by("fianco"), wx = fi.length ? [Math.min(...fi.map(d => d.lo[0])), Math.max(...fi.map(d => d.hi[0]))] : [0, L];
            /* ---- F: numai rânduri */
            const step = +cfg.stepH > 0, legs = cfg.support === "piedini" || cfg.support === "cadru" ? +cfg.plinth || 0 : 0;
            if (flat && !step && fi.length === 2 && !fi[0].r.seg) {
              const f = fi[0].r, bs = by("base")[0];
              if (bs && !bs.r.seg) { const s = 2 * f.sp + bs.r.lung; if (!near(s, L, .55)) bad("F", who, `lățimea: ${f.sp}+${bs.r.lung}+${f.sp} = ${s}, cerut ${L}`); }
              if (!near(f.lung, H - legs, .55) && !near(f.larg, H - legs, .55)) bad("F", who, `laterala ${f.lung}×${f.larg}, cerut H ${H - legs}`);
              const ap = cfg.backMode === "applicato" && by("schienale")[0] ? by("schienale")[0].r.sp : 0; if (!near(f.larg + ap, P, .55) && !near(f.lung + ap, P, .55)) bad("F", who, `laterala ${f.lung}×${f.larg} + spate ${ap}, cerut P ${P}`);
              const tr = by("divisorio").filter(d => !d.r.seg)[0], ce = by("cielo")[0];
              if (tr && bs && (cfg.top || "plin") === "plin" && ce) { const z = (cfg.support || "zoccolo") === "zoccolo" ? +cfg.plinth || 0 : 0, h = H - legs - z - bs.r.sp - ce.r.sp; if (!near(tr.r.lung, h, .55)) bad("F", who, `despărțitorul ${tr.r.lung}, trebuia ${h}`); }
              for (const z of by("zoccolo")) if (bs && cfg.support !== "cadru" && !z.r.seg && !bs.r.seg && !near(z.r.lung, bs.r.lung, .55)) bad("F", who, `soclul ${z.r.lung} ≠ baza ${bs.r.lung}`);
            }
            /* ---- E */
            const car = D.filter(d => !/frontale|maniglia|blat|filler/.test(d.pc.role) && !d.pc.sub);
            for (const d of car) for (const [i, m] of [[0, L], [1, H], [2, P]]) if (d.lo[i] < -.55 || d.hi[i] > m + .55) bad("E", who, `${d.r.elemento} iese pe ${"xyz"[i]}: ${r1(d.lo[i])}…${r1(d.hi[i])} din ${m}`);
            const g = i => [Math.min(...car.map(d => d.lo[i])), Math.max(...car.map(d => d.hi[i]))];
            if (car.length) { const x = g(0), y = g(1), z = g(2); if (!near(x[1] - x[0], L, .55)) bad("E", who, `L ${r1(x[1] - x[0])} ≠ ${L}`); if (!near(y[1], H, .55)) bad("E", who, `H ${r1(y[1])} ≠ ${H}`); if (!near(z[1], P, .55)) bad("E", who, `P ${r1(z[1])} ≠ ${P}`); }
            /* ---- J: distanța de la capăt la prima piesă întâlnită în direcția lui */
            const gap = (d, i, s) => { let best = 1e9; for (const o of D) { if (o === d || /frontale|filler/.test(o.pc.role) || o.pc.sub) continue; const ov = [0, 1, 2].filter(a => a !== i).every(a => Math.min(d.hi[a], o.hi[a]) - Math.max(d.lo[a], o.lo[a]) > 1); if (!ov) continue; const q = s > 0 ? o.lo[i] - d.hi[i] : d.lo[i] - o.hi[i]; if (q > -.6 && q < best) best = q; } return best; };
            for (const d of D) { const ro = d.pc.role, i = /^(base|cielo|zoccolo|traversa_cielo|ripiano)$/.test(ro) ? 0 : ro === "divisorio" ? 1 : null; if (i == null || d.pc.sloped || d.pc.tilt || cfg.topProfile || +cfg.angL || +cfg.angR || d.r.partial || (ro === "zoccolo" && cfg.support === "cadru")) continue;
              for (const s of [-1, 1]) { if (i === 1 && s > 0 && (cfg.top === "none" || cfg.top === "traverse" || step)) continue; out.joints++; const q = gap(d, i, s), lim = ro === "ripiano" ? 3.05 : .55; if (q > lim) bad("J", who, `${d.r.elemento} ${s > 0 ? "sus/dreapta" : "jos/stânga"}: ${q > 1e8 ? "nimic în capăt" : r1(q) + " mm până la vecin"}`); } }
            /* ---- U */
            const fr = D.filter(d => /frontale$/.test(d.pc.role) && !d.pc.tilt && !d.pc.poly && !(d.pc.sub === "inner") && T !== "scorrevole"); out.fronts += fr.length;
            for (const d of fr) if (d.lo[0] < wx[0] - .55 || d.hi[0] > wx[1] + .55 || d.lo[1] < -.55 || d.hi[1] > H + .55) bad("U", who, `${d.r.elemento} iese din corp: x ${r1(d.lo[0])}…${r1(d.hi[0])}, y ${r1(d.lo[1])}…${r1(d.hi[1])}`);
            for (let a = 0; a < fr.length; a++) for (let c = a + 1; c < fr.length; c++) { const A = fr[a], C = fr[c]; if (Math.min(A.hi[2], C.hi[2]) - Math.max(A.lo[2], C.lo[2]) < 1) continue; const dx = Math.max(A.lo[0], C.lo[0]) - Math.min(A.hi[0], C.hi[0]), dy = Math.max(A.lo[1], C.lo[1]) - Math.min(A.hi[1], C.hi[1]); const gp = Math.max(dx, dy); if (gp < .9) bad("U", who, `${A.r.elemento} / ${C.r.elemento}: rost ${r1(gp)} mm`); }
            /* rosturile dintre ușile de pe același rând și dintre fronturile de sertar suprapuse, cu cotele din distinta */
            const run = (ds, i, lab) => { if (ds.length < 2) return; ds.sort((a, c) => a.lo[i] - c.lo[i]); const q = []; for (let a = 1; a < ds.length; a++) q.push(ds[a].lo[i] - ds[a - 1].hi[i]); const mx = Math.max(...q), mn = Math.min(...q); out.gaps += q.length; if (mx > out.gapMax) out.gapMax = mx; if (mn < out.gapMin) out.gapMin = mn; if (mx - mn > 1.05 || mx > (cfg.handles === "gola" ? 61 : 6.05)) bad("U", who, `${lab}: rosturi ${q.map(r1).join(", ")}`); };
            const grp = (ds, i) => { const m = new Map(); ds.forEach(d => { const k = Math.round(d.lo[i]) + "/" + Math.round(d.hi[i]) + "/" + Math.round(d.lo[2]); (m.get(k) || m.set(k, []).get(k)).push(d); }); return [...m.values()]; };
            const doors = fr.filter(d => d.pc.role === "frontale"), dr = fr.filter(d => d.pc.role === "cassetto_frontale");
            grp(doors, 1).forEach(g => run(g, 0, "uși")); grp(dr, 0).forEach(g => run(g, 1, "sertare"));
          }
          }
          /* gabaritul celorlalte tipologii: tot ce e placă, cu mobila la L × H × P */
          if (!std && T !== "contur" && !cfg.deskRet && cfg.bedStor == null && !cfg.bedBox) { const a = [0, 1, 2].map(i => [Math.min(...P0.map(q => q.min[i])), Math.max(...P0.map(q => q.max[i]))]), want = [+cfg.L, H, P]; for (const i of [0, 1, 2]) if (!near(a[i][1] - Math.min(0, a[i][0]), want[i], .55)) bad("E", WHO, `${"LHP"[i]}: ${r1(a[i][0])}…${r1(a[i][1])}, cerut ${want[i]}`); }
          /* ---- B + S */
          for (const pc of P0) {
            const r = rowOf(pc); if (!r) continue;
            const asm = pc.sub === "door" && /^Montante anta/.test(r.elemento), sides = asm ? null : EBPartCut.edgeSides(r, pc, true);
            if (std && !pc.curved && !asm && r.bordo) { const nL = bandCount(r.bordo).nL, front = pc.axes.lung === "z" ? 2 : pc.axes.larg === "z" ? (pc.axes.flipY ? 1 : 3) : null;
              if (/^(base|cielo|ripiano|divisorio)$/.test(pc.role) && nL === 1 && !pc.poly) { if (!sides || sides.indexOf(front) < 0) bad("B", who, `${r.elemento}: cantul pe ${sides}, fața corpului e muchia ${front}`); else out.edges++; }
              if (sides) out.edges++; else out.edgeCnt++; }
            const fcs = pc.operations.some(o => o.face === 6 || (o.face === 5 && 0)) ? [5, 6] : [5];
            for (const fc of fcs) { out.sheets++; const doc = new DOMParser().parseFromString(partSheetSvg(M, pc, fc, 1, 1), "image/svg+xml"), tx = [...doc.querySelectorAll("text")].map(t => t.textContent), all = tx.join(" ");
              const drawn = [...doc.querySelectorAll(".sh-eb")].map(e => +e.getAttribute("data-e")); if (sides && [...new Set(drawn)].sort().join() !== sides.join()) bad("B", who, `${r.elemento}: foaia desenează ${drawn}, modelul ${sides}`);
              if (/NaN|undefined/.test(all)) bad("S", who, `${r.elemento}: NaN pe foaie`);
              const on = pc.operations.filter(o => o.type === "drill" && o.face >= 5), more = tx.some(t => /^\+\d+ /.test(t));
              if (!more) { const have = new Set((all.match(/-?[\d.]+;-?[\d.]+/g) || [])); for (const o of on) { out.holes++; if (!have.has(r1(o.x) + ";" + r1(o.y))) bad("S", who, `${r.elemento} fața ${fc}: gaura ${r1(o.x)};${r1(o.y)} nu e scrisă`); }
                for (const o of pc.operations.filter(o => o.type === "drill" && o.face < 5)) { out.holes++; if (!tx.some(t => t.split(" ").includes(String(r1(o.u))))) bad("S", who, `${r.elemento}: gaura din cant ${o.face} u ${r1(o.u)} nu e scrisă`); } }
              /* lanțurile: primele două grupuri mutate (x sus, y stânga); ultimul text e cota totală */
              const gs = [...doc.querySelectorAll("g")].filter(g => /^translate/.test(g.getAttribute("transform") || "") && g.querySelector(":scope > text")).slice(0, 2);
              /* foaia feței 5 poate desena și fața 6: primul desen e `fc`, sau fața cu mai multe găuri; se încearcă ambele */
              const chain = g => { const v = [...g.querySelectorAll(":scope > text")].map(t => t.textContent), tot = +v.pop(); let s = 0; const pt = []; for (const q of v) { const m = /^(\d+)×([\d.]+)$/.exec(q); if (m) for (let i = 0; i < +m[1]; i++) pt.push(s += +m[2]); else pt.push(s += +q); } return { tot, pt }; };
              if (gs.length === 2) { const cx = chain(gs[0]), cy = chain(gs[1]);
                if (!near(cx.tot, pc.length, .06) || !near(cy.tot, pc.width, .06)) bad("S", who, `${r.elemento}: totalurile ${cx.tot}×${cy.tot}, piesa ${pc.length}×${pc.width}`);
                if (!near(cx.pt.slice(-1)[0], pc.length, .4) || !near(cy.pt.slice(-1)[0], pc.width, .4)) bad("S", who, `${r.elemento}: lanțul se închide la ${r1(cx.pt.slice(-1)[0])}×${r1(cy.pt.slice(-1)[0])}, piesa ${pc.length}×${pc.width}`);
                const okF = f => on.filter(o => o.face === f || o.through).every(o => { const x = f === 6 ? pc.length - o.x : o.x; const hit = (v, a, m) => v < .06 || v > m - .06 || a.some(q => near(q, v, .16)); return hit(x, cx.pt, pc.length) && hit(o.y, cy.pt, pc.width); });
                if (!okF(5) && !okF(6)) bad("S", who, `${r.elemento} fața ${fc}: o gaură nu are cota ei în lanț`); }
            }
          }
        }
      }
      await new Promise(r => setTimeout(r));
    }
    return out;
  }, [process.argv[2] || "", +(process.argv[3] || 0), +(process.argv[4] || 1)]);
  const nBad = Object.values(res.n).reduce((a, c) => a + c, 0);
  console.log(`configurații ${res.cfg} · rânduri ${res.rows} · piese ${res.pieces} · foi ${res.sheets} · găuri citite ${res.holes} · îmbinări ${res.joints} · fronturi ${res.fronts} (rosturi ${res.gaps}: ${Math.round(res.gapMin * 10) / 10}…${Math.round(res.gapMax * 10) / 10} mm) · muchii cu cant știute ${res.edges}, doar numărate ${res.edgeCnt}`);
  console.log(`rotunjirea distintei: cel mult ${Math.round(res.round * 100) / 100} mm pe cotă (${res.roundAt})`);
  if (Object.keys(res.noRow).length) console.log("piese din model fără rând:", JSON.stringify(res.noRow));
  if (Object.keys(res.err).length) console.log("refuzate de aplicație:", JSON.stringify(res.err));
  for (const k of Object.keys(res.bad)) { console.log(`\n[${k}] ${res.n[k]}`); res.bad[k].forEach(m => console.log("  " + m)); }
  console.log(nBad ? `\nabateri: ${nBad}` : "\nnicio abatere");
  await b.close(); srv.close(); process.exit(nBad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
