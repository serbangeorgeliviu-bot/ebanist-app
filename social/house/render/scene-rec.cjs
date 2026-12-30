/* Înregistrare DETERMINISTĂ a unei scene din aplicația REALĂ (Playwright pe app/index.html, interfața în ENGLEZĂ), pentru montajele de episod.
 *   node social/house/render/scene-rec.cjs <episod.json> <16x9|9x16> [id-scenă,...] [outDir]   (outDir implicit: vid-house/app_<tag>/)
 * Diferența față de app-scenes.cjs (CDP screencast în timp real): aici timpul e VIRTUAL, deci cadrele sunt fluide indiferent cât de lent randează swiftshader.
 *   - 3D-ul: GL3D.offlineBegin/offlineFrame (ceas virtual, 30 fps) desenează în canvas-ul real din pagină; apoi page.screenshot ia TOATĂ interfața (bara de butoane, cursorul, lista).
 *   - Camera (yaw/pitch/zoom), cursorul, derularea paginii și clicurile sunt funcții de timp (axa de timp `tl` din scenă) → niciun cadru nu depinde de viteza mașinii.
 *   - Clicurile sunt clicuri reale (page.mouse.click) pe butoanele aplicației: Exploded view, Open, Hardware, Holes, Dimensions, Render, Montaj.
 * Scena (în JSON-ul episodului, cheia "scenes"):
 *   { id, project:"living-calma", view:"build"|"list"|"nest"|"summary", module:"B03 Base 3", full:true (viewer pe tot ecranul), chips:false (ascunde lista de module),
 *     dur:3.4, pre:["js evaluat înainte de înregistrare"], yaw0,pitch0,zoom0 (camera de start), tl:[ evenimente ] }
 *   module:"*" = TOATĂ camera (toate corpurile, pereții, podeaua, decorul); doar acolo „Open” = roomOpen (uși și sertare deschise) — vezi `js:"roomOpen=1; draw3D();"`.
 *     Zoom-uri utile (viewport 16:9): un corp 0,85–1,05 (peste 1,2 taie modelul); camera întreagă 1,4–1,6 închisă, ~2,0–2,1 cu uși deschise (limita ~2,4); la 9:16 vezi README-ul din episodes/.
 *   sheet:"<corp>" = foaia A3 de montaj pe tot ecranul; la 9:16 se poate roti (xf.rot) ca să umple lățimea, apoi se revine și se face zoom pe zone.
 *   compare:{ cam:{eye,target,fov}, cam9:{…}, w9?:… } = scena «render ↔ Ebanist 3D ↔ listă»: două capturi din ACEEAȘI cameră (GL3D.capture style:"render" și schematic), un strat deasupra listei de tăiere,
 *     comandat din tl cu {t, ov:{wipe:0..1, op:0..1, zoom:1..1.05}, d} (wipe = linia care descoperă 3D-ul Ebanist peste Render; op = opacitatea stratului, 0 → se vede lista); view = "list".
 * Evenimente (t = secunde de la începutul scenei):
 *   {t, cur:"#selector" | [x,y] | {sel,dx,dy} | {canvas:[fx,fy]}, d:durata deplasării}   cursorul se mută (ease) la țintă
 *   {t, click:"#selector"}                                                              clic real (cursorul trebuie să fie deja acolo; ripple desenat de script)
 *   {t, cam:{yaw,pitch,zoom}, d:durata, ease:"io"|"lin"|"out"}                          camera se rotește/apropie de la starea curentă la cea dată
 *   {t, spin:rad/s, d}                                                                  rotire continuă (yaw crește liniar, ca la drag)
 *   {t, js:"cod"}                                                                       page.evaluate (ex. "GL3D.set({explode:1})", "GL3D.assemble({ms:2600})")
 *   {t, scroll:{sel:"#id", off:-80}|{y:px}, d}                                          derulare lină a paginii (sau a containerului .bld-form dacă "in")
 *   {t, drag:true|false}                                                                cursorul apare apăsat (la rotirea 3D cu mouse-ul)
 * Ieșire: <outDir>/<id>_<fmt>.mp4 (30 fps, exact `dur` secunde, pixeli nativi: 16:9 → 1920×960 (viewport 1440×720, DSF 4/3); 9:16 → 1080×1732 (viewport 430×690, DSF 1080/430)). */
const fs = require("fs"), path = require("path"), cp = require("child_process");
const L = require("./app-lib.cjs");
const FPS = 30, wait = ms => new Promise(r => setTimeout(r, ms));
const FMT = { "16x9": { w: 1440, h: 720, dpr: 4 / 3, W: 1920, H: 960, cur: 26 }, "9x16": { w: 430, h: 690, dpr: 1080 / 430, W: 1080, H: 1732, cur: 17 } };
const ease = { io: k => k * k * (3 - 2 * k), lin: k => k, out: k => 1 - Math.pow(1 - k, 3) };
const lerp = (a, b, k) => a + (b - a) * k;
const m_wait = sc => (sc.module === "*" ? 4200 : 2600);


/* scena «render ↔ 3D ↔ listă»: capturile se fac o singură dată, din aceeași cameră, în camera întreagă a proiectului; apoi stratul se pune deasupra paginii */
async function prepareCompare(pg, sc, fmt, P) {
  const phone = fmt === "9x16", C = (phone && sc.compare.cam9) || sc.compare.cam;
  await pg.evaluate(() => { asmSel = ""; setView("build"); }); await wait(4200);
  await pg.evaluate(() => { document.getElementById("btnPrevBig").click(); }); await wait(900);
  const W = Math.round(P.w * P.dpr), H = Math.round(P.h * P.dpr);
  const urls = await pg.evaluate(async ([C, W, H, ro, noAO]) => {
    roomOpen = ro ? 1 : 0;
    if (noAO) GL3D.ssao(false);   /* D-292: panouri care lipsesc din prepass-ul SSAO pe swiftshader */
    const bx = roomBoxes(), RL = roomLayout(), floor = RL.frames.map(f => { const q = toRoom(f, 0, 0, 0); return [q.x, q.y]; });
    const cfg = { matBody: (state.settings || {}).matBody || "pal18_alb", matFront: (state.settings || {}).matFront || "pal18_alb" };
    const r0 = GL3D.render; GL3D.render = function (c, o) { return r0.call(this, c, Object.assign({}, o, { boxes: bx, room: { floor, tone: lookTone(proj()) }, leds: roomLeds() }, gl3dExtras())); };
    const shot = style => GL3D.capture(cfg, { w: W, h: H, edges: style !== "render", warm: false, led: true, style, cam: C }).img;
    shot("render");   /* încălzire: texturile procedurale se construiesc la prima randare */
    const out = { render: shot("render"), schem: shot(undefined) };
    GL3D.render = r0; return out;
  }, [C, W, H, !!sc.compare.open, sc.compare.ssao === false]);
  await pg.evaluate(() => { roomOpen = 0; });
  await pg.evaluate(([u, lb]) => {
    const d = document.createElement("div"); d.id = "__cmp";
    d.style.cssText = "position:fixed;inset:0;z-index:99990;background:#0d1511;overflow:hidden";
    const im = (id, src, extra) => `<img id="${id}" src="${src}" style="position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover;${extra || ""}">`;
    const pill = (id, side, txt) => `<div id="${id}" style="position:absolute;top:3.2%;${side}:3%;padding:.5em 1.1em;border-radius:99px;background:rgba(14,59,42,.88);border:1px solid rgba(201,166,107,.8);color:#EAE4DA;font:600 ${Math.max(11, Math.round(innerWidth * 0.016 + 5))}px/1 'Barlow',Arial,sans-serif;letter-spacing:.04em;opacity:0">${txt}</div>`;
    d.innerHTML = `<div id="__cmpZ" style="position:absolute;inset:0;transform-origin:50% 50%">${im("__cmpA", u.render)}${im("__cmpB", u.schem, "clip-path:inset(0 100% 0 0)")}</div>
<div id="__cmpL" style="position:absolute;top:0;bottom:0;width:3px;margin-left:-1.5px;background:#C9A66B;box-shadow:0 0 14px rgba(201,166,107,.8);opacity:0"></div>${pill("__lbR", "right", lb.render)}${pill("__lbE", "left", lb.schem)}${pill("__lbC", "left", lb.list)}`;
    document.body.appendChild(d);
  }, [urls, sc.compare.labels || { render: "Render", schem: "Ebanist 3D", list: "Cut list" }]);
  await pg.evaluate(() => { document.getElementById("__lbR").style.opacity = 1; });
}

/* interpolare pe pași: fiecare eveniment cu `d` pornește de la valoarea de la t și ajunge la țintă */
function track(evs, key, init) {
  const seg = [{ t: -1, v: init }]; let cur = init;
  evs.filter(e => e[key] !== undefined).sort((a, b) => a.t - b.t).forEach(e => { seg.push({ t: e.t, d: e.d || 0.001, from: null, to: e[key], ease: ease[e.ease] || ease.io, ev: e }); });
  return seg;
}

async function recordScene(sc, fmt, outDir, opts = {}) {
  const P = FMT[fmt], phone = fmt === "9x16";
  if (phone && sc.phone) sc = { ...sc, ...sc.phone };   /* abateri pentru telefon (ex. alt zoom, altă axă de timp) */
  const A = await L.open({ w: P.w, h: P.h, dpr: P.dpr, lang: sc.lang || "en" }); const pg = A.pg; pg.setDefaultTimeout(60000);
  const proj = await L.loadProject(pg, sc.project || "living-calma");
  if (sc.compare) await prepareCompare(pg, sc, fmt, P);
  /* aranjarea */
  const view = sc.view || "build";
  if (view === "build") {
    await pg.evaluate(m => { if (m === "*") { asmSel = ""; setView("build"); } else openBuilder(m); }, sc.module); await wait(m_wait(sc));
    await pg.evaluate(() => { GL3D.set({ dims: false }); GL3D.resize(); });
    if (sc.full !== false) { await pg.evaluate(() => document.getElementById("btnPrevBig").click()); await wait(900); }
    await pg.evaluate(() => { try { studioSync(); } catch (e) {} });
    if (sc.chips === false || (phone && sc.chips !== true)) await pg.addStyleTag({ content: "#bldView .chips, #bldView .vfoot{display:none!important}" });
    if (phone) await pg.addStyleTag({ content: "#bldView.full .vt-top{flex-wrap:wrap}" });
    await pg.evaluate(() => { GL3D.resize(); }); await wait(500);
  } else { await pg.evaluate(v => setView(v), view); await wait(view === "nest" ? 3800 : 1800); }
  /* foaia A3 de montaj (vedere explodată cu piese numerotate, pași, lista de piese) generată de aplicație (asmSvgFor), arătată ca previzualizare pe tot ecranul */
  if (sc.sheet) {
    const ok = await pg.evaluate(mod => {
      const p = proj(), { mods } = computeHardware(p, state.settings, true), todo = asmModules(p), i = todo.findIndex(x => x[0] === mod); if (i < 0) return false;
      const svg = asmSvgFor(p, todo[i][0], todo[i][1], mods, 1, 1);
      const d = document.createElement("div"); d.id = "__sheet"; d.style.cssText = "position:fixed;inset:0;z-index:99990;background:#0d1511;display:flex;align-items:center;justify-content:center;overflow:hidden";
      d.innerHTML = '<div id="__sheetbox" style="width:min(98vw,calc(96vh*420/297));aspect-ratio:420/297;background:#fff;box-shadow:0 10px 60px #000;will-change:transform">' + (typeof svg === "string" ? svg : svg.outerHTML) + "</div>"; document.body.appendChild(d);
      const sv = d.querySelector("svg"); if (sv) { sv.style.width = "100%"; sv.style.height = "100%"; sv.style.display = "block"; } return true;
    }, sc.sheet);
    if (!ok) throw new Error("fără foaie de montaj pentru " + sc.sheet);
    await wait(900);
  }
  for (const js of sc.pre || []) { await pg.evaluate(js); await wait(400); }
  /* cursor DOM (poziția o pune scriptul la fiecare cadru, fără tranziții CSS) */
  await pg.addStyleTag({ content: `#__cur{position:fixed;left:0;top:0;width:${P.cur}px;height:${P.cur}px;margin:-${P.cur / 2}px 0 0 -${P.cur / 2}px;border-radius:50%;border:2px solid rgba(240,235,224,.95);background:rgba(240,235,224,.22);z-index:2147483647;pointer-events:none;box-shadow:0 2px 10px rgba(0,0,0,.45);transform:translate(-200px,-200px)}
#__cur.dn{background:rgba(240,235,224,.62);border-color:#fff}
#__rip{position:fixed;left:0;top:0;width:${P.cur}px;height:${P.cur}px;margin:-${P.cur / 2}px 0 0 -${P.cur / 2}px;border-radius:50%;border:3px solid rgba(240,235,224,.9);z-index:2147483646;pointer-events:none;opacity:0}` });
  await pg.evaluate(() => { for (const id of ["__cur", "__rip"]) { const d = document.createElement("div"); d.id = id; document.body.appendChild(d); } });
  /* 3D offline: dimensiunea buffer-ului = dimensiunea reală a canvas-ului în pixeli de dispozitiv */
  const is3d = view === "build";
  if (is3d) {
    await pg.evaluate(([o, fps]) => {
      const c = document.getElementById("gl3d"), r = c.getBoundingClientRect(), d = window.devicePixelRatio;
      const w = Math.round(r.width * d), h = Math.round(r.height * d);
      GL3D.offlineBegin({ w, h, fps, ms: 1200, bg: o.bg || "dark", yaw: o.yaw0 != null ? o.yaw0 : 0.62 });
      GL3D.stopAssemble();
      if (o.pitch0 != null) VIEW.pitch = o.pitch0;
      if (o.zoom0 != null) VIEW.zoom = o.zoom0;
      window.__camSize = [w, h];
    }, [sc, FPS]);
  }
  /* încălzire: camera aplicației urmărește VIEW cu amortizare (0,16/cadru); fără ea, primele ~25 de cadre ar «aluneca» de la cadrarea implicită la cea cerută */
  if (is3d) await pg.evaluate(() => { for (let i = 0; i < 26; i++) GL3D.offlineFrame(false); });
  const camNow = () => pg.evaluate(() => (typeof VIEW === "object" ? { yaw: VIEW.yaw, pitch: VIEW.pitch, zoom: VIEW.zoom } : null));
  let cam = is3d ? await camNow() : null;
  /* rezolvă țintele cursorului */
  const resolve = async tgt => {
    if (Array.isArray(tgt)) return tgt;
    if (tgt && tgt.canvas) { const r = await pg.evaluate(() => { const b = document.getElementById("gl3d").getBoundingClientRect(); return [b.left, b.top, b.width, b.height]; }); return [r[0] + r[2] * tgt.canvas[0], r[1] + r[3] * tgt.canvas[1]]; }
    const sel = typeof tgt === "string" ? tgt : tgt.sel, dx = (tgt && tgt.dx) || 0, dy = (tgt && tgt.dy) || 0;
    const b = await pg.evaluate(s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, sel);
    if (!b) throw new Error("lipsește ținta " + sel);
    return [b[0] + dx, b[1] + dy];
  };
  const evs = (sc.tl || []).slice().sort((a, b) => a.t - b.t);
  const N = Math.round(sc.dur * FPS), dir = path.join(outDir, "_fr_" + sc.id + "_" + fmt); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const xfs = {}; let innerTween = null, ovS = null; let cur = { x: P.w * 0.6, y: P.h * 1.2 }, curTween = null, camTween = null, spin = null, scrollTween = null, drag = false, rip = null;
  const done = new Set(); const taps = [];
  const t0 = Date.now();
  for (let i = 0; i < N; i++) {
    const t = i / FPS;
    /* evenimente care încep acum */
    for (const [k, e] of evs.entries()) {
      if (done.has(k) || e.t > t + 1e-6) continue; done.add(k);
      if (e.cur !== undefined) { const to = await resolve(e.cur); curTween = { t0: e.t, d: e.d || 0.6, from: { ...cur }, to: { x: to[0], y: to[1] }, ease: ease[e.ease] || ease.io }; }
      if (e.cam) { cam = await camNow(); camTween = { t0: e.t, d: e.d || 1, from: { ...cam }, to: { ...cam, ...e.cam }, ease: ease[e.ease] || ease.io }; spin = null; }
      if (e.spin !== undefined) { cam = await camNow(); spin = { t0: e.t, rate: e.spin, d: e.d || 99, y0: cam.yaw, from: { ...cam } }; camTween = null; }
      if (e.drag !== undefined) drag = !!e.drag;
      if (e.xf) { const o = xfs[e.xf.sel] || { s: 1, fx: 0.5, fy: 0.5, rot: 0 }; xfs[e.xf.sel] = { sel: e.xf.sel, t0: e.t, d: e.d || 1, from: { rot: 0, ...(o.cur || o) }, to: { s: e.xf.s, fx: e.xf.fx ?? 0.5, fy: e.xf.fy ?? 0.5, rot: e.xf.rot ?? 0 }, ease: ease[e.ease] || ease.io, cur: { rot: 0, ...(o.cur || o) } }; }
      if (e.ov) { const o = ovS || { wipe: 0, op: 1, zoom: 1, ln: 0 }; ovS = { t0: e.t, d: e.d || 0.6, from: { ...o.cur || o }, to: { ...o, ...(o.cur || {}), ...e.ov }, ease: ease[e.ease] || ease.io, cur: { ...o.cur || o } }; }
      if (e.js) await pg.evaluate(e.js);
      if (e.click) { const c = await resolve(e.click); cur = { x: c[0], y: c[1] }; curTween = null; rip = { t0: t, x: c[0], y: c[1] }; taps.push(+t.toFixed(3));
        await pg.mouse.click(c[0], c[1]); }
      if (e.scroll && e.scroll.inner) {   /* derulare în containerul cu scroll din jurul lui sel (ex. foaia piesei) */
        const sy = await pg.evaluate(sel => { let x = document.querySelector(sel); while (x && x !== document.body) { if (x.scrollHeight > x.clientHeight + 20 && /auto|scroll/.test(getComputedStyle(x).overflowY)) { x.setAttribute("data-scr", "1"); return x.scrollTop; } x = x.parentElement; } return 0; }, e.scroll.inner);
        innerTween = { t0: e.t, d: e.d || 1, from: sy, to: e.scroll.y, ease: ease[e.ease] || ease.io };
      } else if (e.scroll) {
        const sy = await pg.evaluate(() => scrollY);
        let to = e.scroll.y;
        if (to === undefined) to = await pg.evaluate(([s, off]) => { const el = document.querySelector(s); return scrollY + el.getBoundingClientRect().top + off; }, [e.scroll.sel, e.scroll.off || 0]);
        scrollTween = { t0: e.t, d: e.d || 1, from: sy, to, ease: ease[e.ease] || ease.io };
      }
    }
    /* stări în funcție de timp */
    if (curTween) { const k = Math.min(1, Math.max(0, (t - curTween.t0) / curTween.d)), q = curTween.ease(k); cur = { x: lerp(curTween.from.x, curTween.to.x, q), y: lerp(curTween.from.y, curTween.to.y, q) }; if (k >= 1) curTween = null; }
    let camSet = null;
    if (camTween) { const k = Math.min(1, Math.max(0, (t - camTween.t0) / camTween.d)), q = camTween.ease(k); camSet = {}; for (const key of ["yaw", "pitch", "zoom"]) camSet[key] = lerp(camTween.from[key], camTween.to[key], q); if (k >= 1) { cam = camSet; camTween = null; } }
    if (spin) { const dt = Math.min(t - spin.t0, spin.d); camSet = { yaw: spin.y0 + spin.rate * dt, pitch: spin.from.pitch, zoom: spin.from.zoom }; }
    if (scrollTween) { const k = Math.min(1, Math.max(0, (t - scrollTween.t0) / scrollTween.d)); await pg.evaluate(y => { document.documentElement.style.scrollBehavior = "auto"; window.scrollTo(0, y); }, lerp(scrollTween.from, scrollTween.to, scrollTween.ease(k))); if (k >= 1) scrollTween = null; }
    const xfNow = [];
    for (const o of Object.values(xfs)) { const k = Math.min(1, Math.max(0, (t - o.t0) / o.d)), q = o.ease(k); o.cur = { s: lerp(o.from.s, o.to.s, q), fx: lerp(o.from.fx, o.to.fx, q), fy: lerp(o.from.fy, o.to.fy, q), rot: lerp(o.from.rot || 0, o.to.rot || 0, q) }; xfNow.push([o.sel, o.cur]); }
    let ovNow = null;
    if (ovS) { const k = Math.min(1, Math.max(0, (t - ovS.t0) / ovS.d)), q = ovS.ease(k); ovS.cur = {}; for (const key of ["wipe", "op", "zoom"]) ovS.cur[key] = lerp(ovS.from[key] ?? ovS.to[key], ovS.to[key] ?? ovS.from[key], q); ovNow = ovS.cur; }
    if (innerTween) { const k = Math.min(1, Math.max(0, (t - innerTween.t0) / innerTween.d)); await pg.evaluate(y => { const x = document.querySelector("[data-scr]"); if (x) x.scrollTop = y; }, lerp(innerTween.from, innerTween.to, innerTween.ease(k))); if (k >= 1) innerTween = null; }
    const ripK = rip ? (t - rip.t0) / 0.5 : 2;
    await pg.evaluate(([c, camSet, drag, rip, ripK, is3d, xfNow, ovNow]) => {
      for (const [sel, o] of xfNow) { const e = document.querySelector(sel); if (!e) continue; const w = e.offsetWidth, h = e.offsetHeight, a = (o.rot || 0) * Math.PI / 180, px = o.s * (o.fx - 0.5) * w, py = o.s * (o.fy - 0.5) * h;
        e.style.transformOrigin = "50% 50%"; e.style.transform = `translate(${-(px * Math.cos(a) - py * Math.sin(a))}px,${-(px * Math.sin(a) + py * Math.cos(a))}px) rotate(${o.rot || 0}deg) scale(${o.s})`; }
      if (ovNow) { const d = document.getElementById("__cmp"); if (d) {
        const w = Math.min(1, Math.max(0, ovNow.wipe)), $ = id => document.getElementById(id);
        d.style.opacity = String(ovNow.op); d.style.pointerEvents = "none"; $("__cmpZ").style.transform = `scale(${ovNow.zoom})`;
        $("__cmpB").style.clipPath = `inset(0 ${(1 - w) * 100}% 0 0)`; const L = $("__cmpL"); L.style.left = (w * 100) + "%"; L.style.opacity = (w > 0.005 && w < 0.995) ? 1 : 0;
        $("__lbE").style.opacity = w > 0.15 ? 1 : 0; $("__lbR").style.opacity = w < 0.85 ? 1 : 0; $("__lbC").style.opacity = ovNow.op < 0.5 ? 1 : 0;
        if (ovNow.op < 0.02) d.style.display = "none"; else d.style.display = "block"; } }
      const d = document.getElementById("__cur"); d.style.transform = `translate(${c.x}px,${c.y}px)`; d.classList.toggle("dn", drag || (rip && ripK >= 0 && ripK < 0.25));
      const r = document.getElementById("__rip"); if (rip && ripK >= 0 && ripK <= 1) { r.style.opacity = String(0.95 * (1 - ripK)); r.style.transform = `translate(${rip.x}px,${rip.y}px) scale(${0.6 + 2.8 * ripK})`; } else r.style.opacity = "0";
      if (is3d) { if (camSet && typeof VIEW === "object") { VIEW.yaw = camSet.yaw; VIEW.pitch = camSet.pitch; VIEW.zoom = camSet.zoom; } GL3D.offlineFrame(false); }
    }, [cur, camSet, drag, rip, ripK, is3d, xfNow, ovNow]);
    await pg.mouse.move(cur.x, cur.y);
    const buf = await pg.screenshot({ type: "jpeg", quality: 92 });
    fs.writeFileSync(path.join(dir, "f" + String(i + 1).padStart(5, "0") + ".jpg"), buf);
    if (opts.verbose && i % 15 === 0) console.log(sc.id, fmt, "cadru", i + 1, "/", N, ((Date.now() - t0) / 1000).toFixed(0) + "s");
  }
  if (is3d) await pg.evaluate(() => GL3D.offlineEnd());
  await A.close();
  const out = path.join(outDir, `${sc.id}_${fmt}.mp4`);
  cp.execFileSync("ffmpeg", ["-y", "-v", "error", "-framerate", String(FPS), "-i", path.join(dir, "f%05d.jpg"), "-vf", `scale=${P.W}:${P.H}:flags=lanczos,setsar=1,format=yuv420p`, "-c:v", "libx264", "-crf", "15", "-preset", "medium", "-r", String(FPS), out]);
  fs.writeFileSync(path.join(outDir, `${sc.id}_${fmt}.json`), JSON.stringify({ taps, frames: N, sec: ((Date.now() - t0) / 1000) }));
  console.log("scenă", sc.id, fmt, N, "cadre,", ((Date.now() - t0) / 1000).toFixed(0), "s ->", out);
  return out;
}
module.exports = { recordScene, FMT };

if (require.main === module) {
  const ROOT = L.ROOT, [, , epFile, fmt = "16x9", only, od] = process.argv;
  const ep = JSON.parse(fs.readFileSync(path.resolve(epFile), "utf8"));
  if (ep.scenesFile) ep.scenes = JSON.parse(fs.readFileSync(path.resolve(path.dirname(epFile), ep.scenesFile), "utf8")).scenes;
  const outDir = path.resolve(od || path.join(ROOT, "vid-house", ep.appDir || `app_${ep.tag || (ep.id || "ep").toLowerCase()}`)); fs.mkdirSync(outDir, { recursive: true });
  const want = only ? only.split(",") : null;
  (async () => { for (const sc of ep.scenes) if (!want || want.includes(sc.id)) await recordScene(sc, fmt, outDir, { verbose: true }); })().catch(e => { console.error(e); process.exit(1); });
}
