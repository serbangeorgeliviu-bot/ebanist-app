/* Ebanist — audit al etichetelor, codurilor QR și găurilor (D-280)
 *
 *   node audit-codes.cjs [tipologii] [variante aleatoare] [seed]      (JSQR=/cale/jsQR.js decodează și imaginea tipărită)
 *
 * Pentru fiecare configurație se apasă butonul real „Etichete” și fiecare etichetă se verifică pe piesa ei fizică:
 *   A  acoperire: fiecare piesă fizică din Modelul de Operații are exact o etichetă; nicio etichetă pe două piese
 *   H  găurile din cod = găurile piesei, una câte una (0,1 mm); ce lipsește e declarat în „omise”
 *   D  cotele din cod = cotele scrise pe etichetă; grosimea = a materialului rândului
 *   E  codul de comandă Atelier deschide aceeași piesă, din instantaneul trecut prin JSON
 *   S  scanarea spune „la fel” pe un proiect neschimbat
 *   W  fiecare gaură locală, întoarsă în spațiu, cade exact unde e feroneria (calcul separat de localize())
 *   M  gaura din cant are perechea ei pe fața piesei vecine, pe aceeași axă
 *   R  imaginea QR se citește cu un decodor independent și dă același text */
const http = require("http"), fs = require("fs"), path = require("path"); const { chromium } = require("playwright");
const ROOT = path.join(__dirname, ".."), MIME = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".css": "text/css" };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { "Content-Type": MIME[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(r); });
(async () => {
  const b = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
  const pg = await (await b.newContext({ serviceWorkers: "block", locale: "en-US" })).newPage(); pg.on("pageerror", e => console.log("ERR", String(e).slice(0, 200))); pg.setDefaultTimeout(900000);
  await new Promise(r => srv.listen(0, "127.0.0.1", r)); await pg.goto(`http://127.0.0.1:${srv.address().port}/app/index.html`);
  await pg.waitForFunction(() => window.MAT_LOADED === true); await pg.waitForTimeout(2500);
  if (process.env.JSQR) await pg.addScriptTag({ path: process.env.JSQR });
  const res = await pg.evaluate(async ([only, RAND, SEED, FULL, MIX]) => {
    closeSheets(); window.print = () => {}; PRO = true; printOut._offered = 1; localStorage.setItem("ebAtelier", "1");
    const JOB = "6f1c2b7e-9a3d-4c58-8e21-0b5d7a9c4e13";
    let sd = SEED * 2654435761 % 4294967296; const rnd = () => (sd = (sd * 1664525 + 1013904223) % 4294967296) / 4294967296, pick = a => a[Math.floor(rnd() * a.length)], ri = (a, c) => Math.round(a + rnd() * (c - a));
    const variants = [{}, { doors: 2, drawers: 3 }, { L: 600, H: 1000, P: 450, doors: 1 }, { L: 1400, doors: 4, drawers: 2 }, { L: 900, H: 2200, doors: 2, drawers: 0, hang: 0 }, { L: 3000, doors: 6, tram: 2, shelves: 3 }, { H: 2900, L: 1200, doors: 2, shelves: 5 }, { L: 1000, doors: 2, front: "shaker", shelves: 2 }, { L: 1000, doors: 2, front: "vetro", H: 2100, handles: "maniglia" }];
    for (let i = 0; i < RAND; i++) { const v = { L: ri(450, 1900), H: ri(550, 2400), P: ri(300, 700), doors: ri(0, 6), drawers: ri(0, 5), shelves: ri(0, 5), hang: ri(0, 1), tram: ri(0, 3), drawerSys: pick(["legno", "tandembox", "legrabox", "matrix", "movento"]), handles: pick(["maniglia", "push", "gola"]) };
      if (rnd() < .2) v.top = pick(["traverse", "none"]); if (rnd() < .2) v.antiWarp = "all"; if (rnd() < .15) v.front = "shaker"; if (rnd() < .12 && !v.front) v.topProfile = { axis: "x", h0: v.H, h1: Math.round(v.H * .8) }; if (rnd() < .3) v.support = pick(["zoccolo", "piedini", "sospeso"]); if (rnd() < .4) v.hwSel = { conn: pick(EBHwIndexConn()) }; variants.push(v); }
    function EBHwIndexConn() { try { return hwList("conn").map(x => x.id); } catch (e) { return [null]; } }
    /* MIX=1: corp, front și spate din plăci de grosimi diferite */
    const byTh = th => (matAll().find(m => Math.abs(+m.th - th) < .01 && !m.noEdge && +m.pw > 2000) || {}).id, mixOf = i => { const z = [[19, 18, 8], [18, 19, 3], [18, 25, 12], [16, 19, 3], [25, 18, 5]][i % 5], o = {}; ["matBody", "matFront", "matBack"].forEach((k, j) => { const id = byTh(z[j]) || (matAll().find(m => +m.th === z[j]) || {}).id; if (id) o[k] = id; }); return o; };
    const out = { cfg: 0, err: {}, labels: 0, kinds: {}, omitted: 0, pieces: 0, holes: 0, maxOm: 0, qr: 0, hin: 0, cutPieces: 0, cross: 0, mate: {}, bad: {}, n: {} };
    const bad = (k, who, m) => { out.n[k] = (out.n[k] || 0) + 1; const a = out.bad[k] = out.bad[k] || []; if (a.length < 6) a.push(who + ": " + m); };
    const r1 = v => Math.round(v * 10) / 10 + 0;
    const hs = o => o.type === "drill" ? ["d", o.face, r1(o.face < 5 ? o.u : o.x), r1(o.face < 5 ? o.z : o.y), r1(o.dia), r1(o.depth), o.through ? 1 : 0].join("/") : o.type === "groove" ? ["g", o.face, r1(o.from.x), r1(o.from.y), r1(o.to.x), r1(o.to.y), r1(o.width), r1(o.depth)].join("/") : null;
    const list = pc => pc.operations.map(hs).filter(Boolean).sort();
    const real = EBQR.svg;
    const keys = Object.keys(PRESETS).filter(k => !only || only.split(",").includes(k));
    for (const k of keys) for (const [vi, vr] of variants.entries()) {
      const tag = k + "#" + vi, p = { id: "a" + k + vi, name: "Audit ~ țest_1", client: "", date: "2026-12-23", pieces: [], configs: {}, layout: {} };
      state.projects = [p]; state.activeId = p.id; localStorage.removeItem("ebAtelierJobs");
      try { generateInto(p, { ...PRESETS[k], ...vr, ...(MIX ? mixOf(vi) : {}), name: "Corp A" }); } catch (e) { out.err[String(e.message || e).slice(0, 60)] = (out.err[String(e.message || e).slice(0, 60)] || 0) + 1; continue; }
      if (!p.pieces.length) continue;
      out.cfg++; const cs = JSON.stringify(vr);
      try {
        const mods = Object.keys(p.configs).map(n => mModel(p, n)).filter(M => M && M.ops), whole = mods.flatMap(M => M.ops.pieces);
        const parts = atSnapParts(p), rows = labelRows(p);
        /* piesa întreagă e înlocuită de bucățile ei (D-280): fiecare gaură a ei trebuie să fie într-o bucată sau declarată pe tăietură */
        const cuts = [...new Set([...parts.all.values()].flat())].filter(q => q.whole != null), phys = whole.filter(q => !cuts.some(c => c.whole === q.pk)).concat(cuts);
        whole.filter(q => cuts.some(c => c.whole === q.pk)).forEach(q => { const c = cuts.filter(z => z.whole === q.pk), n = c.reduce((a, z) => a + z.operations.filter(o => o.type !== "groove").length, 0), x = c.reduce((a, z) => a + (z.cross || 0), 0), w = q.operations.filter(o => o.type !== "groove").length; out.cutPieces++; out.cross += x / 2;
          if (n + x / 2 < w - .01) bad("C găuri pierdute la tăiere " + q.role + (q.sub ? "/" + q.sub : ""), tag, `${n}+${x / 2} din ${w} ${cs}`); });
        const print = () => { const m = new Map(); EBQR.svg = (x, o) => { const s = real(x, o); m.set(s, x); return s; }; try { document.getElementById("btnLabels").click(); } finally { EBQR.svg = real; }
          const byHtml = new Map([...m].map(([s, x]) => { const d = document.createElement("div"); d.innerHTML = s; return [d.innerHTML, x]; }));
          return [...document.querySelectorAll("#printArea .lbl")].map(l => { const q = l.querySelector(".qr"); return { t: l.textContent.replace(/\s+/g, " "), k: (l.querySelector(".qk") || {}).textContent, dim: (l.querySelector(".dim") || {}).textContent, u: q ? byHtml.get(q.innerHTML) : null, svg: q ? q.innerHTML : null, mm: q ? parseFloat(q.style.width) || 16 : 0 }; }); };
        const L = print();
        if (L.length !== rows.length) bad("A etichete≠bucăți", tag, L.length + "/" + rows.length);
        /* CSV-ul de tăiere = distinta, rând cu rând */
        { const c = buildCsv(p).split("\r\n").slice(1).filter(Boolean).map(z => z.split(";")), k2 = z => z.map(String).join("|"), A = c.map(z => k2(z.slice(0, 5))).sort(), B = p.pieces.map(z => k2([z.modulo, elName(z.elemento), z.lung, z.larg, z.pz])).sort(); if (A.join() !== B.join()) bad("L CSV ≠ distintă", tag, A.filter(z => !B.includes(z)).slice(0, 2) + " / " + B.filter(z => !A.includes(z)).slice(0, 2)); }
        /* numărul de balamale din deviz = câte se găuresc */
        { const cups = whole.reduce((a, q) => a + q.operations.filter(o => /tazza cerniera/.test(o.note || "")).length, 0), hw = Math.round(Object.values(computeHardware(p, state.settings, true).mods).reduce((a, m) => a + (m.hwCern || 0), 0)); if (cups && cups !== hw) bad("N balamale: deviz ≠ găuri", tag, `${hw} în deviz, ${cups} găurite ${cs}`); }
        const used = new Map(); out.pieces += phys.length;
        phys.forEach(pc => { out.holes += pc.operations.length; });
        for (let i = 0; i < L.length; i++) {
          const l = L[i], x = rows[i], row = p.pieces[x._ri], who = `${tag} r${x._ri + 1} ${x.elemento} ${x.nOf}/${x.nTot}`; out.labels++; out.kinds[l.k] = (out.kinds[l.k] || 0) + 1;
          if (!l.u) { bad("Q fără cod", who, l.t.slice(0, 60)); continue; }
          const pc = EBAtelier.pieceOfCopy(parts.all.get(row), x.nOf, x.nTot);
          if (l.k === "T") { if (phys.some(z => z.role === x.role && !z.curved && !z.tilt)) bad("T cod text deși corpul are piese " + x.role, who, `${x.lung}×${x.larg} ${cs}`); continue; }
          const m = EBPieceCode.parse(l.u); if (!m) { bad("Q nu se citește", who, l.u.slice(0, 80)); continue; }
          const ph = phys.filter(z => String(z.pk) === String(pc.pk)); if (ph.length !== 1) { bad("A piesa nu e în model", who, pc.pk); continue; }
          (used.get(ph[0]) || used.set(ph[0], []).get(ph[0])).push(who);
          const a = list(ph[0]), c = list(m.pc), om = ph[0].operations.length - c.length + (ph[0].cross || 0);
          if (m.omitted !== om) bad("H omise nedeclarate", who, `${m.omitted} declarate, ${om} lipsă`);
          if (om) { out.omitted++; out.maxOm = Math.max(out.maxOm, om); if (c.some(h => !a.includes(h))) bad("H gaură străină", who, cs); } else if (a.join() !== c.join()) bad("H găuri diferite", who, a.filter(h => !c.includes(h)).slice(0, 2) + " ≠ " + c.filter(h => !a.includes(h)).slice(0, 2));
          const s2 = v => v.map(r1).sort((u, w) => u - w), d1 = s2([m.pc.length, m.pc.width]), d2 = s2([+x.lung, +x.larg]);
          if (Math.abs(d1[0] - d2[0]) > .51 || Math.abs(d1[1] - d2[1]) > .51) bad("D cote etichetă ≠ cod " + x.role, who, `${d2} ≠ ${d1} ${cs}`);
          const mt = matRawByLabel(row.materiale), th = mt && matById(mt.id) && +matById(mt.id).th; if (th && Math.abs(th - m.pc.thickness) > .15) bad("D grosime ≠ material " + x.role, who, `${m.pc.thickness} ≠ ${th} (${row.materiale})`);
          /* textul „⌀35: …” de pe etichetă (și din CSV) = cupele găurite, de jos în sus */
          { const hi = hingeInfo(x), cup = ph[0].operations.filter(o => /tazza cerniera/.test(o.note || "") && o._w).map(o => r1(o._w[1] - ph[0].min[1])).sort((u, w) => u - w);
            if (cup.length || hi) { out.hin++; const hp = hi ? hi.pos.map(Number).sort((u, w) => u - w) : []; if (hp.length !== cup.length || hp.some((h, q) => Math.abs(h - cup[q]) > .6)) bad("B balamale: text ≠ găuri", who, `text ${hp} · găuri ${cup} · ${x.lung}×${x.larg} ${cs}`); } }
          /* DXF-ul piesei: fiecare gaură de pe fețele mari, la locul și diametrul ei */
          { const dx = dxfForPiece(ph[0], { lang: "it" }).split("\n"), got = []; for (let q = 0; q < dx.length; q += 1) if (dx[q] === "CIRCLE") { const z = {}; for (let u = q + 1; dx[u] !== "0" && u < q + 14; u += 2) z[dx[u]] = dx[u + 1]; got.push([/_F6/.test(z[8]) ? 6 : 5, r1(+z[10]), r1(+z[20]), +z[40]].join("/")); }
            const want = ph[0].operations.filter(o => o.type === "drill" && o.face >= 5).map(o => [o.face, r1(o.x), r1(o.y), r1(o.dia / 2)].join("/")); if (got.sort().join() !== want.sort().join()) bad("F DXF ≠ găuri", who, `${got.length}/${want.length}`); }
          const tl = EBPartRev.parseTail(m.tail), rr = m.M.meta[m.pc.pk].row, rev = tl && pvCheck({ pc: m.pc, row: { ...rr, lung: null, larg: null }, omitted: m.omitted, sig: tl.sig, ri: tl.ri, own: true }, { pid: tl.pid });
          if (!rev || rev.state !== "same") bad("S alarmă falsă", who, JSON.stringify(rev));
          if (window.jsQR && (FULL || i % 7 === 0)) { /* la 300 dpi, mărimea tipărită */
            const px = Math.round(l.mm / 25.4 * 300), img = new Image(), sv = l.svg.includes("xmlns=") ? l.svg : l.svg.replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" ');
            await new Promise((g, z) => { img.onload = g; img.onerror = z; img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(sv.replace("<svg ", `<svg width="${px}" height="${px}" `)); }).catch(() => {});
            const cv = document.createElement("canvas"); cv.width = cv.height = px + 40; const g = cv.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, px + 40, px + 40); try { g.drawImage(img, 20, 20, px, px); } catch (e) {}
            const d = g.getImageData(0, 0, px + 40, px + 40), r = window.jsQR(d.data, px + 40, px + 40); out.qr++; if (!r || r.data !== l.u) bad("R QR necitit", who, `${px}px ${l.u.length} car. ${r ? "ALT TEXT" : "nedetectat"}`); }
        }
        phys.forEach(pc => { const u = used.get(pc); if (!u && (pc.curved || pc.tilt)) return; if (!u) bad("A piesă fără etichetă P " + pc.role + (pc.sub ? "/" + pc.sub : ""), tag, `pk${pc.pk} ${pc.length}×${pc.width} ${cs}`); else if (u.length > 1) bad("A două etichete pe aceeași piesă " + pc.role, tag, u.join(" + ") + " " + cs); });
        /* E: comanda Atelier */
        const snap = JSON.parse(JSON.stringify(atSnapOf(p, parts))); atJobMapSet(p.id, { job: JOB, atelier: "a", pv: 2, sig: EBAtelier.rowSig(p.pieces), csig: EBPartRev.snapSig(snap.pieces) });
        if (atJobState(p) !== "ok") bad("E comanda nouă nu e valabilă", tag, atJobState(p));
        print().forEach((l, i) => { const x = rows[i], who = `${tag} r${x._ri + 1} ${x.elemento} ${x.nOf}/${x.nTot}`; if (l.k !== "E" && !atCross(parts, p.pieces[x._ri])) { bad("E fără cod de comandă", who, l.k); return; }
          if (l.k !== "E") return; const s = EBAtelier.parseScan(l.u), pe = s && s.job === JOB && snap.pieces.find(z => z.pk === s.pk); if (!pe || pe.pk !== "r" + (x._ri + 1)) { bad("E alt rând", who, l.u); return; }
          const pc = EBAtelier.pieceOfCopy(parts.all.get(p.pieces[x._ri]), x.nOf, x.nTot), sm = EBAtelier.scanModel(pe, s.copy); if (!pc !== !sm) { bad("E fișă lipsă", who, !!pc + "/" + !!sm); return; }
          if (pc && list(pc).join() !== list(sm.pc).join()) bad("E alte găuri", who, ""); });
        /* W + M: spațiul, calculat separat */
        const AX = { L: 0, H: 1, P: 2 };
        mods.forEach(M => { const dr = [];
          M.ops.pieces.forEach(pc => { const q = pc.axes || {}, aL = AX[q.lung], aW = AX[q.larg], aT = AX[q.sp]; const wm = `${tag} ${pc.role}#${pc.n}`;
            pc.operations.forEach(o => { if (o.type !== "drill" || !o._w) return; dr.push({ pc, o });
              if (pc.curved || pc.sloped || pc.tilt || aL == null || pc.role === "fascia") return;
              const w = []; w[aL] = pc.min[aL] + (o.face < 5 && (o.face === 1 || o.face === 3) ? o.u : o.x); const yy = o.face === 2 || o.face === 4 ? o.u : o.y; w[aW] = q.flipY ? pc.max[aW] - yy : pc.min[aW] + yy;
              if (o.face === 2) w[aL] = pc.max[aL]; if (o.face === 4) w[aL] = pc.min[aL];
              if (Math.abs(w[aL] - o._w[aL]) > .11 || Math.abs(w[aW] - o._w[aW]) > .11) bad("W gaură mutată " + pc.role, wm, `${o.note} f${o.face} ${w} ≠ ${o._w}`);
              if (o.face < 5) { const z = q.face5 > 0 ? pc.min[aT] + o.z : pc.max[aT] - o.z; if (Math.abs(z - o._w[aT]) > .11) bad("W z în cant " + pc.role, wm, `${o.note} ${z} ≠ ${o._w[aT]}`); }
            }); });
          dr.filter(d => d.o.face < 5).forEach(d => { const o = d.o, key = (o.note || "?") + " · " + d.pc.role;
            const e = dr.find(z => z.pc !== d.pc && z.o._ax === o._ax && [0, 1, 2].every(a => Math.abs(z.o._w[a] - o._w[a]) < (a === o._ax ? 40 : .11)));
            const t = out.mate[key] = out.mate[key] || { ok: 0, no: 0, ex: "" }; if (e) t.ok++; else { t.no++; if (!t.ex) t.ex = `${tag} ${o._w.map(r1)} Ø${o.dia} ${cs}`; } }); });
      } catch (e) { bad("X excepție", tag, String(e.stack || e).slice(0, 220)); }
    }
    return out;
  }, [process.argv[2] || "", +(process.argv[3] || 0), +(process.argv[4] || 1), !!process.env.FULLQR, !!process.env.MIX]);
  console.log("configurații", res.cfg, "· etichete", res.labels, JSON.stringify(res.kinds), "· piese", res.pieces, "· operații", res.holes, "· QR decodate", res.qr, "· etichete cu operații omise", res.omitted, "(max", res.maxOm + ")", "· uși cu balamale", res.hin, "· piese tăiate", res.cutPieces, "cu găuri pe tăietură", res.cross, "· refuzate", JSON.stringify(res.err));
  Object.entries(res.mate).filter(([, v]) => v.no).forEach(([k, v]) => console.log("  M", k, "fără pereche", v.no, "/", v.ok + v.no, v.ex));
  Object.entries(res.n).sort((a, c) => c[1] - a[1]).forEach(([k, n]) => { console.log(String(n).padStart(5), k); res.bad[k].slice(0, 3).forEach(m => console.log("        ", String(m).slice(0, 300))); });
  process.exitCode = Object.keys(res.n).length ? 1 : 0; await b.close(); srv.close();
})();
