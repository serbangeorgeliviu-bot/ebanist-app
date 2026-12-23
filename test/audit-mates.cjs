/* Ebanist — simulare de asamblare: găurile a două piese care se îmbină se potrivesc fizic? (audit gauri)
 *
 *   node audit-mates.cjs [tipologii] [variante aleatoare=12] [seed=1]        MIX=1 grosimi diferite; ALL=1 toate cazurile; STRICT=1 și ce e «DESCHIS»
 *
 * audit-codes.cjs dovedește că eticheta poartă găurile modelului; aici se verifică MODELUL. Fiecare gaură e un cilindru în spațiu (`_w`, `_ax`, `_side`),
 * așezat pe piesa fizică (min/max); regulile de mai jos sunt scrise separat de codul de găurire. Cotele feroneriei nu se copiază din HW_DRILL,
 * ci sunt scrise aici, din documentația din `SRC`.
 *   P  gaura încape în piesă: axa în contur, adâncime < grosime, material rămas până la muchie
 *   X  două găuri din aceeași piesă nu se taie (inclusiv din fețe opuse, prin grosime), în afara celor care formează un singur locaș
 *   J  îmbinarea: gaura din cant are perechea pe fața vecină, coaxială; tija Minifix ajunge în excentric; adâncimile primesc diblul întreg
 *   H  balamaua: cupa și placuța la aceeași înălțime, linia placuței la 37 mm în spatele feței dinapoi a ușii, pe panoul din partea balamalei
 *   G  glisiera: aceleași găuri în stânga și în dreapta (înălțime, distanță de la fața sertarului), corp între laterale cu jocul sistemului
 *   R  raftul: patru suporturi sub el, la aceeași înălțime, perechi stânga/dreapta la aceeași adâncime, toate sub raft
 *   D  două fronturi din același plan au rost de cel puțin 2 mm între ele
 *   M  mânerul: găuri trecute, la distanța articolului, în piesă */
const http = require("http"), fs = require("fs"), path = require("path"); const { chromium } = require("playwright");
const ROOT = path.join(__dirname, ".."), MIME = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".css": "text/css" };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { "Content-Type": MIME[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(r); });
(async () => {
  const b = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
  const pg = await (await b.newContext({ serviceWorkers: "block", locale: "en-US" })).newPage(); pg.on("pageerror", e => console.log("ERR", String(e).slice(0, 200))); pg.setDefaultTimeout(900000);
  await new Promise(r => srv.listen(0, "127.0.0.1", r)); await pg.goto(`http://127.0.0.1:${srv.address().port}/app/index.html`);
  await pg.waitForFunction(() => window.MAT_LOADED === true); await pg.waitForTimeout(2500);
  const res = await pg.evaluate(([only, RAND, SEED, MIX]) => {
    closeSheets(); PRO = true;
    let sd = SEED * 2654435761 % 4294967296; const rnd = () => (sd = (sd * 1664525 + 1013904223) % 4294967296) / 4294967296, pick = a => a[Math.floor(rnd() * a.length)], ri = (a, c) => Math.round(a + rnd() * (c - a));
    const conns = hwList("conn").map(x => x.id), sysAll = Object.keys(DRAWSYS).filter(k => k !== "none");
    const variants = [{}, { doors: 2, drawers: 3 }, { L: 600, H: 1000, P: 450, doors: 1 }, { L: 1400, doors: 4, drawers: 2, tram: 1 }, { L: 3000, doors: 6, tram: 2, shelves: 5 }, { L: 1200, doors: 2, tram: 1, shelves: 3, drawers: 2, secMode: ["drawerShelf", "drawerShelf"] },
      { L: 1200, doors: 2, tram: 1, shelves: 4, shelfType: "fisso" }, { L: 1000, doors: 2, front: "shaker", shelves: 2 }, { stepH: 200, stepP: 150, shelves: 2, doors: 2 }];
    for (let i = 0; i < RAND; i++) { const v = { L: ri(450, 2400), H: ri(550, 2400), P: ri(300, 700), doors: ri(0, 6), drawers: ri(0, 5), shelves: ri(0, 8), hang: ri(0, 1), tram: ri(0, 3), drawerSys: pick(sysAll), handles: pick(["maniglia", "push", "gola"]) };
      if (rnd() < .25) v.top = pick(["traverse", "none"]); if (rnd() < .2) v.antiWarp = "all"; if (rnd() < .15) v.front = pick(["shaker", "vetro"]); if (rnd() < .12 && !v.front) v.topProfile = { axis: pick(["x", "z"]), h0: v.H, h1: Math.round(v.H * .8) };
      if (rnd() < .4) v.support = pick(["zoccolo", "piedini", "sospeso", "cadru"]); if (rnd() < .5) v.hwSel = { conn: pick(conns) }; if (rnd() < .25) v.shelfType = "fisso"; if (rnd() < .2) { v.stepH = ri(80, 300); v.stepP = ri(60, 200); }
      if (rnd() < .3) v.drawerPos = "interno"; if (rnd() < .3 && v.doors) v.doorHinge = Array.from({ length: v.doors }, () => pick(["left", "right"])); variants.push(v); }
    const byTh = th => (matAll().find(m => Math.abs(+m.th - th) < .01 && !m.noEdge && +m.pw > 2000) || {}).id, mixOf = i => { const z = [[19, 18, 8], [18, 19, 3], [18, 25, 12], [16, 19, 3], [25, 18, 5]][i % 5], o = {}; ["matBody", "matFront", "matBack"].forEach((k, j) => { const id = byTh(z[j]) || (matAll().find(m => +m.th === z[j]) || {}).id; if (id) o[k] = id; }); return o; };
    const out = { cfg: 0, err: {}, pieces: 0, holes: 0, joints: 0, hinges: 0, slides: 0, shelves: 0, handles: 0, pairs: 0, n: {}, bad: {} };
    const bad = (k, who, m) => { out.n[k] = (out.n[k] || 0) + 1; const a = out.bad[k] = out.bad[k] || []; if (a.length < 40) a.push(who + ": " + m); };
    /* defecte dovedite care așteaptă o hotărâre (schimbă distinta golden-urilor validate de om): se tipăresc, dar nu opresc scriptul; STRICT=1 le numără ca abateri */
    out.on = {}; out.open = {}; const open = (k, who, m) => { out.on[k] = (out.on[k] || 0) + 1; const a = out.open[k] = out.open[k] || []; if (a.length < 40) a.push(who + ": " + m); };
    const r1 = v => Math.round(v * 10) / 10 + 0, w1 = w => w.map(r1).join(",");
    const near = (a, c, t) => Math.abs(a - c) <= (t == null ? .11 : t);
    const keys = Object.keys(PRESETS).filter(k => !only || only.split(",").includes(k));
    /* segmentul axei găurii în spațiu: de la gura ei spre interior */
    const seg = (pc, o) => { const a = o._ax, t = o.through ? pc.max[a] - pc.min[a] : o.depth, m = o._w.slice(), e = o._w.slice(); if (o.through) { m[a] = pc.max[a]; e[a] = pc.min[a]; } else { m[a] = o._side > 0 ? pc.max[a] : pc.min[a]; e[a] = m[a] - o._side * t; } return [m, e]; };
    /* două găuri (cilindri pe axe) se taie? distanța liberă dintre ele (negativ = se taie) */
    const gapOf = (A, B) => { const lo = (s, a) => Math.min(s[0][a], s[1][a]), hi = (s, a) => Math.max(s[0][a], s[1][a]); let d = [0, 1, 2].map(a => Math.max(0, lo(A.s, a) - hi(B.s, a), lo(B.s, a) - hi(A.s, a)));
      const ra = A.o.dia / 2, rb = B.o.dia / 2;
      if (A.o._ax === B.o._ax) { const ax = A.o._ax, lat = Math.hypot(...[0, 1, 2].filter(a => a !== ax).map(a => A.s[0][a] - B.s[0][a])); return d[ax] > 0 ? (lat < ra + rb ? d[ax] : Math.hypot(d[ax], lat - ra - rb)) : lat - ra - rb; }
      /* axe perpendiculare: cilindru cu capăt plat ≈ cutie pe axa lui */
      const e = [0, 1, 2].map(a => { const Al = lo(A.s, a) - (a === A.o._ax ? 0 : ra), Ah = hi(A.s, a) + (a === A.o._ax ? 0 : ra), Bl = lo(B.s, a) - (a === B.o._ax ? 0 : rb), Bh = hi(B.s, a) + (a === B.o._ax ? 0 : rb); return Math.max(Al - Bh, Bl - Ah); }); return Math.max(...e); };
    for (const k of keys) for (const [vi, vr] of variants.entries()) {
      const tag = k + "#" + vi, p = { id: "a" + k + vi, name: "x", client: "", date: "2026-12-23", pieces: [], configs: {}, layout: {} }; state.projects = [p]; state.activeId = p.id;
      try { generateInto(p, { ...PRESETS[k], ...vr, ...(MIX ? mixOf(vi) : {}), name: "Corp A" }); } catch (e) { const m = String(e.message || e).slice(0, 70); out.err[m] = (out.err[m] || 0) + 1; continue; }
      out.cfg++; const cs = JSON.stringify(vr);
      Object.keys(p.configs).map(n => mModel(p, n)).filter(M => M && M.ops).forEach(M => { try {
        const P = M.ops.pieces, by = pk => P.find(q => String(q.pk) === String(pk)), warn = (kk, pk) => M.ops.warnings.some(w => w.k === kk && (pk == null || String(w.piece) === String(pk)));
        const H = []; P.forEach(pc => { out.pieces++; pc.operations.forEach(o => { if (o.type === "drill" && o._w) { out.holes++; H.push({ pc, o, s: seg(pc, o) }); } }); });
        const ofHw = {}; H.forEach(h => String(h.o.hw || "").split(/[,+ ]+/).forEach(i => i && (ofHw[i] = ofHw[i] || []).push(h)));
        /* P */
        H.forEach(({ pc, o, s }) => { if (pc.curved || pc.sloped || pc.tilt || (/cerniera/.test(o.note) && warn("opsHingeShort", pc.pk))) { out.said = (out.said || 0) + 1; return; } const nm = o.note + " · " + pc.role, T = pc.max[o._ax] - pc.min[o._ax];
          [0, 1, 2].forEach(a => { if (a === o._ax) return; const m = Math.min(o._w[a] - pc.min[a], pc.max[a] - o._w[a]) - o.dia / 2, thin = pc.max[a] - pc.min[a] <= 41; if (m < -.05) bad("P iese din piesă: " + nm, tag, `${r1(m)} mm axa ${a} [${w1(o._w)}] piesă ${w1(pc.min)}…${w1(pc.max)} ${cs}`); else if (!thin && m < 2.99 && !/tazza|foro vite/.test(o.note)) bad("P sub 3 mm până la muchie: " + nm, tag, `${r1(m)} mm [${w1(o._w)}] ${cs}`); else if (thin && m < 2.9 && !/pilot|passante|plug/.test(o.note)) bad("P perete subțire în cant: " + nm, tag, `${r1(m)} mm din ${r1(pc.max[a] - pc.min[a])} Ø${o.dia} ${cs}`); });
          if (!o.through && o.depth > T - 1.9) bad("P străpunge / sub 2 mm rest: " + nm, tag, `adânc ${o.depth} din ${r1(T)} ${cs}`); });
        /* X */
        P.forEach(pc => { if (pc.curved) return; const L = H.filter(h => h.pc === pc); for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const A = L[i], B = L[j]; out.pairs++; /* ușă prea joasă (76 mm la tv): modelul spune deja că balamalele, respectiv mânerul nu încap (opsHingeShort, opsHandleFit) */
          { const hc = [A, B].filter(z => /cerniera/.test(z.o.note)).length, mh = /maniglia/.test(A.o.note + B.o.note); if (hc === 2 && (warn("opsHingeShort", pc.pk) || /basetta/.test(A.o.note) && warn("opsHingeShort")) || hc && mh && (warn("opsHingeShort", pc.pk) || warn("opsHandleFit", pc.pk))) { out.said = (out.said || 0) + 1; continue; } } if (A.o.hw === B.o.hw && A.o.hw && /minifix|housing|connettore|cabineo|kv/i.test(A.o.note + B.o.note)) continue; const g = gapOf(A, B), opp = A.o._ax === B.o._ax && A.o._side !== B.o._side; if (g < (opp ? .95 : 1.4)) { if (opp && warn("opsBothSides", pc.pk) && /perno|tassello|guida|confirmat|foro|bolzone/.test(A.o.note) && /perno|tassello|guida|confirmat|foro|bolzone/.test(B.o.note)) { out.two = (out.two || 0) + 1; continue; } if (opp && /^reggipiano( \(pass.*)?$/.test(A.o.note) && /^reggipiano( \(pass.*)?$/.test(B.o.note)) { out.limit = (out.limit || 0) + 1; continue; } bad((opp ? "X din fețe opuse: " : "X se taie/ating: ") + [A.o.note, B.o.note].sort().join(" × ") + " · " + pc.role, tag, `${r1(g)} mm T${r1(pc.thickness)} [${w1(A.o._w)}]/[${w1(B.o._w)}] ${cs}`); } } });
        /* J */
        H.filter(h => h.o.face < 5 && !/push|housing|suport|picior|balama|șurub|fixare|divario/.test(h.o.note) && !(/plug/.test(h.o.note) && warn("opsOpenNoF"))).forEach(h => { out.joints++; const a = h.o._ax, m = H.filter(z => z.pc !== h.pc && (z.pc.curved ? [0, 1, 2].every(x => near(z.o._w[x], h.o._w[x], x === a ? 41 : .6)) : z.o._ax === a) && (z.pc.curved || (z.o._ax === a) && (z.o.through || z.o._side === -h.o._side) && near(z.s[z.o.through && h.o._side < 0 ? 0 : z.o.through ? 1 : 0][a], h.s[0][a], .6) && [0, 1, 2].every(x => x === a || near(z.o._w[x], h.o._w[x]))));
          const nm = h.o.note + " · " + h.pc.role; if (!m.length) { bad("J fără pereche: " + nm, tag, `[${w1(h.o._w)}] ${cs}`); return; }
          if (/tassello/.test(h.o.note) && h.o.depth + m[0].o.depth < 35) bad("J diblul 35 nu încape: " + nm, tag, `${h.o.depth}+${m[0].o.depth}`);
          if (/gambo minifix/.test(h.o.note)) { const c = H.find(z => z.pc === h.pc && z.o.hw === h.o.hw && /eccentrico/.test(z.o.note)); if (!c) bad("J fără excentric: " + nm, tag, cs); else { const ax = Math.abs(c.o._w[c.o._ax] - h.o._w[c.o._ax]), want = { 16: 8, 18: 9, 19: 9.5, 25: 12.5 }[r1(h.pc.thickness)]; if (c.o.depth < ax + 3.95) bad("J excentricul nu ajunge peste axa tijei: T" + r1(h.pc.thickness), tag, `adânc ${c.o.depth}, axa la ${r1(ax)} ${cs}`); if (!near(Math.abs(c.o._w[a] - h.o._w[a]), 34)) bad("J excentric la altă distanță", tag, String(c.o._w)); } } });
        /* H */
        M.ops.hw.filter(h => h.type === "cerniera").forEach(h => { out.hinges++; const D = by(h.piece), F = h.against != null && by(h.against), hs = ofHw[h.id] || [], who = tag + " ușa " + h.piece; if (!F || !h.plate) { if (!warn("opsNoHingePanel")) bad("H fără panou și fără avertisment", who, cs); return; }
          const cup = hs.find(z => /tazza/.test(z.o.note)), pl = hs.filter(z => /basetta/.test(z.o.note)); if (!cup || !pl.length) return;
          const hor = pl.length === 2 && near(pl[0].o._w[1], pl[1].o._w[1]), y = pl.reduce((a, z) => a + z.o._w[1], 0) / pl.length; if (pl.length > 1 ? !near(y, cup.o._w[1]) : !warn("opsPlateOut", F.pk)) bad("H cupă ≠ placuță pe înălțime", who, `${r1(cup.o._w[1])} / ${r1(y)} ${cs}`);
          /* axa normală a ușii = axa cupei; placuța se dă pe cealaltă axă orizontală; spatele ușii = fața în care se dă cupa */
          const n = cup.o._ax, u = 2 - n, sg = cup.o._side, back = sg > 0 ? D.max[n] : D.min[n], d = Math.min(...pl.map(q => (q.o._w[n] - back) * sg)); if (pl[0].o._ax !== u) bad("H placuța pe altă axă decât ușa", who, cs); if (!near(d, 37, 2.1)) bad("H linia placuței nu e la 37 mm de ușă (" + F.role + ")", who, `${r1(d)} mm; ușa ${r1(back)} ${cs}`);
          const cw = cup.o._w[u], fc = pl[0].o._side > 0 ? F.max[u] : F.min[u]; if (Math.abs(cw - fc) > 60) bad("H cupa departe de panoul placuței", who, `${r1(cw)} / ${r1(fc)} ${cs}`);
          pl.forEach(q => { if (q.o._w[1] < F.min[1] + 4 || q.o._w[1] > F.max[1] - 4 || q.o._w[n] < F.min[n] + 4 || q.o._w[n] > F.max[n] - 4) bad("H placuța în afara panoului", who, `${w1(q.o._w)} panou ${w1(F.min)}…${w1(F.max)} ${cs}`); }); });
        H.filter(h => /tazza cerniera$/.test(h.o.note)).forEach(h => { const u = 2 - h.o._ax, e = Math.min(h.o._w[u] - h.pc.min[u], h.pc.max[u] - h.o._w[u]) - h.o.dia / 2; if (e < 2.9 || e > 7.1) bad("H cupa la altă distanță de cant (3–7)", tag, r1(e) + " " + cs); });
        /* G */
        const box = {}; M.built.boxes.forEach(q => { if (q && q.grp && q.sub === "dbox") { const B = /^B/.test(q.grp), g = box[q.grp] = box[q.grp] || { u: B ? 2 : 0, n: B ? 0 : 2, x0: 1e9, x1: -1e9, y0: 1e9, z0: 1e9, z1: -1e9 }; const X = B ? [q.z0, q.z1, q.x0, q.x1] : [q.x0, q.x1, q.z0, q.z1]; g.x0 = Math.min(g.x0, X[0]); g.x1 = Math.max(g.x1, X[1]); g.y0 = Math.min(g.y0, q.y0); g.z0 = Math.min(g.z0, X[2]); g.z1 = Math.max(g.z1, X[3]); } });
        const gu = M.ops.hw.filter(h => h.type === "guida"); Object.entries(box).forEach(([gk, B]) => { out.slides++; const me = gu.filter(h => near(h.w[B.n], B.z1, .2) && near(h.w[1], B.y0, 1)).filter(h => h.side < 0 ? h.w[B.u] <= B.x0 + .5 && B.x0 - h.w[B.u] < 65 : h.w[B.u] >= B.x1 - .5 && h.w[B.u] - B.x1 < 65), L = me.find(h => h.side < 0), R = me.find(h => h.side > 0); if (!L || !R) { if (M.built.warn && M.built.warn.stepHit) return; /* sertar în treapta peretelui: aplicația o spune (stepHit) */ bad("G glisieră fără panou pe o parte", tag, `${gk} ${!!L}/${!!R} x${r1(B.x0)}…${r1(B.x1)} ${cs}`); return; }
          /* pe un despărțitor, găurile din cele două fețe pot fi unite într-una trecută, cu un singur `hw`: se caută pe panou, la înălțimea glisierei */
          const z = h => H.filter(q => q.pc === by(h.piece) && /guida/.test(q.o.note) && near(q.o._w[1], h.w[1], .2) && (q.o.through || q.o._side === -h.side)).map(q => r1(q.o._w[B.n])).sort((a, c) => c - a), zl = z(L), zr = z(R); if (zl.join() !== zr.join() && !warn("opsSlideHole")) bad("G stânga ≠ dreapta", tag, `${by(L.piece).role} ${zl} / ${by(R.piece).role} ${zr} ${cs}`);
          const fr = P.find(q => q.role === "cassetto_frontale" && q.grp === gk); [...zl, ...zr].forEach(q => { if (B.z1 - q > B.z1 - B.z0 - 5) bad("G șurub dincolo de glisieră", tag, cs); }); if (zl.length) { const ref = fr ? fr.min[B.n] : B.z1; [[zl, L], [zr, R]].forEach(([q, h]) => { if (!q.length) return; const d = r1(ref - q[0]); if ((d < 15 || d > 40) && !warn("opsSlideHole")) bad("G prima gaură față de frontal (" + by(h.piece).role + ")", tag, `${d} mm; frontal z ${r1(ref)}, panou z ${r1(by(h.piece).max[B.n])} ${cs}`); }); }
          /* lățimea interioară a sertarului de lemn pe glisiere sub-montate = luminat − 42 (−49 la seria de 19 mm): Blum 563H „Inside drawer width must equal opening width minus 42” */
          { const gid = (M.cfg.drawerSys || "legno") === "legno" ? slideGuidaId(M.cfg) : null, ded = /tandem19/.test(gid) ? 49 : /^(blum_tandem|blum_movento|blums_|het_actro|gr_dynapro)/.test(gid || "") ? 42 : 0, sd0 = P.find(q => q.role === "cassetto_fianco" && q.grp === gk && q.tAx === B.u || q.grp === gk && q.role === "cassetto_fianco" && near(q.max[B.u] - q.min[B.u], q.thickness, .2));
            if (ded && sd0) { const inn = B.x1 - B.x0 - 2 * sd0.thickness, w = R.w[B.u] - L.w[B.u] - ded; if (!near(inn, w, 1.1)) open("sertar de lemn mai îngust decât cere glisiera (interior = luminat − " + ded + ")", tag, `${r1(inn)} în loc de ${r1(w)} · lateral ${r1(sd0.thickness)} mm ${cs}`); } }
          const LW = R.w[B.u] - L.w[B.u], j1 = B.x0 - L.w[B.u], j2 = R.w[B.u] - B.x1; if (!near(j1, j2, 1.01)) bad("G sertar descentrat", tag, `${r1(j1)}/${r1(j2)} ${cs}`); const q = "joc " + (M.cfg.drawerSys || "legno") + " T" + r1(by(L.piece).thickness); out.gap = out.gap || {}; const u = out.gap[q] = out.gap[q] || {}; u[r1(LW - (B.x1 - B.x0))] = (u[r1(LW - (B.x1 - B.x0))] || 0) + 1; });
        /* R */
        if (M.cfg.shelfType !== "fisso") P.filter(q => q.role === "ripiano" && !q.curved && !q.sloped).forEach(S => { const u = S.wing === "B" ? 2 : 0, n = 2 - u, me = M.ops.hw.filter(h => h.type === "reggipiano" && String(by(h.piece).wing) === String(S.wing) && Math.abs((h.seat || h.w)[1] - S.min[1]) < 45 && near(h.w[1], S.min[1] - 6, .2) && (Math.abs(h.w[u] - S.min[u]) < 7 || Math.abs(h.w[u] - S.max[u]) < 7)); if (!me.length) return; out.shelves++; if (me.length !== 4) { bad("R nu are 4 suporturi", tag, me.length + " " + cs); return; }
          if (me.some(h => !h.seat)) { if (!warn("opsPinUneven")) bad("R suport fără gaură", tag, cs); return; } const ys = [...new Set(me.map(h => r1(h.seat[1])))]; if (ys.length > 1) bad("R suporturi la înălțimi diferite", tag, `${ys} raft y${r1(S.min[1])} ${cs}`);
          me.forEach(h => { if (h.seat[n] > S.max[n] - 3 || h.seat[n] < S.min[n] + 3) bad("R suport în afara raftului", tag, `z ${r1(h.seat[n])} raft ${r1(S.min[n])}…${r1(S.max[n])} ${cs}`); }); });
        /* D */
        { const F = P.filter(q => (q.role === "frontale" || q.role === "cassetto_frontale") && /^(door|drawer|fold|lift|slide)$/.test(q.sub || "") && !q.curved && !q.sloped); out.fronts = (out.fronts || 0) + F.length;
          for (let i = 0; i < F.length; i++) for (let j = i + 1; j < F.length; j++) { const A = F[i], B = F[j], n = A.tAx; if (n !== B.tAx || n === 1 || Math.min(A.max[n], B.max[n]) - Math.max(A.min[n], B.min[n]) < 1) continue; const u = 2 - n, du = Math.max(A.min[u], B.min[u]) - Math.min(A.max[u], B.max[u]), dy = Math.max(A.min[1], B.min[1]) - Math.min(A.max[1], B.max[1]); if (Math.max(du, dy) < 1.9) bad("D două fronturi se ating sau au rost sub 2 mm", tag, `${A.pk}/${B.pk} ${r1(du)}/${r1(dy)} ${cs}`); } }
        /* M */
        M.ops.hw.filter(h => h.type === "maniglia").forEach(h => { const q = ofHw[h.id] || []; if (!q.length) return; out.handles++; if (q.some(z => !z.o.through && z.o.depth < 10)) bad("M mâner netrecut", tag, cs); });
      } catch (e) { bad("Z excepție", tag, String(e.stack || e).slice(0, 250)); } });
    }
    return out;
  }, [process.argv[2] || "", +(process.argv[3] || 12), +(process.argv[4] || 1), !!process.env.MIX]);
  if (res.limit) console.log("limită, nu eroare:", res.limit, "perechi de suporturi principale de pe fețe opuse, la înălțimi apropiate, care se ating în grosimea despărțitorului (rafturi puse la cote diferite de om)");
  if (res.two) console.log("spuse de model (opsBothSides), nu eroare:", res.two, "perechi decalate de pe fețe opuse");
  if (res.said) console.log("sărite, fiindcă modelul spune deja că ies (opsHingeShort) sau piesa e curbă/înclinată:", res.said, "găuri");
  console.log("corpuri", res.cfg, "· piese", res.pieces, "· găuri", res.holes, "· perechi de găuri", res.pairs, "· găuri în cant", res.joints, "· balamale", res.hinges, "· sertare", res.slides, "· rafturi", res.shelves, "· mânere", res.handles, "· fronturi", res.fronts, "· refuzate", JSON.stringify(res.err));
  if (process.env.ALL) console.log(JSON.stringify(res.gap));
  Object.entries(res.n).sort((a, c) => c[1] - a[1]).forEach(([k, n]) => { console.log(String(n).padStart(5), k); res.bad[k].slice(0, process.env.ALL ? 40 : 2).forEach(m => console.log("        ", String(m).slice(0, 420))); });
  Object.entries(res.on).forEach(([k, n]) => { console.log("DESCHIS", n, k); res.open[k].slice(0, 2).forEach(m => console.log("        ", String(m).slice(0, 300))); });
  process.exitCode = Object.keys(res.n).length || (process.env.STRICT && Object.keys(res.on).length) ? 1 : 0; await b.close(); srv.close();
})();
