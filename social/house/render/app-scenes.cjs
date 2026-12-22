/* Scenele REALE din aplicație pentru EP01 (Playwright pe app/index.html, interfața în ENGLEZĂ, proiectul holului din vid-lux/hol-calma.proj.json,
 * regenerat cu `node social/lux/lux-build.cjs hol-calma`; vid-lux/ e ignorat de git):
 *   builder — Constructor, modulul H04 Coat cabinet: câmpul «Door flutes (milled)» Fără → Cu rigaturi, pasul 30 → 60; 3D-ul întreg se reface live
 *   part    — Piese: lista de tăiere derulată până la «Door push» (H01b) → butonul «Holes» → foaia piesei cu găurile
 *   base    — (EP02, living-calma) Constructor, modulul B03 Base 3: «Drawer-front flutes» Fără → Cu rigaturi pe sertare, pasul 22 → 44; 3D-ul întreg se reface live
 *   explode — (EP02, living-calma) Constructor, L01 Bookcase left: butonul «Exploded view» din bara viewer-ului, piesele se desfac
 * Folosire: node social/house/render/app-scenes.cjs <16x9|9x16> [builder,part,base,explode] [outDir]
 * Format 16:9: viewport 1440×705 (aranjamentul de PC cu 3 coloane), deviceScaleFactor 4/3 → exact 1920×940 pixeli nativi (fără redimensionare).
 * Format 9:16: viewport de telefon 430×690, DSF 1080/430 → 1080×1733 pixeli nativi (UI real de telefon, nu desktop micșorat).
 * Sub cadru rămâne loc pentru banda de text (compose-ep01.cjs o adaugă; textul nu acoperă niciodată UI-ul).
 * Ieșire: <outDir>/app_<scena>_<fmt>.mp4, 30 fps, exact 4,00 s (viteza ≥ 1×, doar accelerată dacă acțiunea durează mai mult).
 * Captura e CDP screencast (cadre la pixelii dispozitivului, cu timp real); cursorul e un element DOM care urmărește mișcarea. */
const fs = require("fs"), path = require("path"), cp = require("child_process");
const L = require("./app-lib.cjs");
const fmt = process.argv[2] || "16x9", which = (process.argv[3] || "builder,part").split(","), OUT = path.resolve(process.argv[4] || path.join(L.ROOT, "vid-house", "app"));
fs.mkdirSync(OUT, { recursive: true });
const P = fmt === "9x16" ? { w: 430, h: 690, dpr: 1080 / 430, W: 1080, H: 1732, cur: 17 } : { w: 1440, h: 705, dpr: 4 / 3, W: 1920, H: 940, cur: 26 };
const DURS = { builder: 4.6, part: 4.2, base: 4.6, explode: 4.2 };
const SCENE_PROJ = { builder: "hol-calma", part: "hol-calma", base: "living-calma", explode: "living-calma" };
const wait = ms => new Promise(r => setTimeout(r, ms));
let RUN0 = 0n; const TAPS = [];   /* momentele atingerilor (s de la începutul înregistrării) pentru sunetul de clic */

async function recorder(ctx, pg) {
  const cdp = await ctx.newCDPSession(pg), frames = []; let t0 = null;
  cdp.on("Page.screencastFrame", async e => { const t = process.hrtime.bigint(); if (t0 === null) t0 = t; frames.push({ t: Number(t - t0) / 1e9, data: e.data }); try { await cdp.send("Page.screencastFrameAck", { sessionId: e.sessionId }); } catch (_) {} });
  await cdp.send("Page.startScreencast", { format: "jpeg", quality: 90, maxWidth: P.W, maxHeight: P.H, everyNthFrame: 1 });
  const t00 = process.hrtime.bigint(); RUN0 = t00; TAPS.length = 0;
  return { stop: async () => { await cdp.send("Page.stopScreencast"); const end = Number(process.hrtime.bigint() - (t0 || t00)) / 1e9; return { frames, end }; } };
}

/* cursor + ripple (DOM), mișcare cu tranziție; clic real prin mouse.click */
async function cursorInit(pg) {
  await pg.addStyleTag({ content: `#__cur{position:fixed;left:0;top:0;width:${P.cur}px;height:${P.cur}px;margin:-${P.cur / 2}px 0 0 -${P.cur / 2}px;border-radius:50%;border:2px solid rgba(240,235,224,.95);background:rgba(240,235,224,.22);z-index:2147483647;pointer-events:none;transition:transform .6s cubic-bezier(.4,0,.2,1),opacity .3s;transform:translate(-100px,-100px);box-shadow:0 2px 10px rgba(0,0,0,.35)}
#__cur.dn{background:rgba(240,235,224,.6);border-color:#fff}
.__rip{position:fixed;width:${P.cur * .6}px;height:${P.cur * .6}px;margin:-${P.cur * .3}px 0 0 -${P.cur * .3}px;border-radius:50%;border:2px solid rgba(240,235,224,.9);z-index:2147483646;pointer-events:none;animation:__rip .6s ease-out forwards}
@keyframes __rip{from{transform:scale(.5);opacity:.95}to{transform:scale(3.2);opacity:0}}` });
  await pg.evaluate(() => { const d = document.createElement("div"); d.id = "__cur"; document.body.appendChild(d); });
}
async function moveTo(pg, x, y, ms = 600) { await pg.evaluate(([x, y]) => { const c = document.getElementById("__cur"); c.style.transform = `translate(${x}px,${y}px)`; }, [x, y]); await wait(ms); }
async function tap(pg, x, y, ms = 600) {
  await moveTo(pg, x, y, ms);
  await pg.evaluate(([x, y]) => { const c = document.getElementById("__cur"); c.classList.add("dn"); const r = document.createElement("i"); r.className = "__rip"; r.style.left = x + "px"; r.style.top = y + "px"; document.body.appendChild(r); setTimeout(() => r.remove(), 700); setTimeout(() => c.classList.remove("dn"), 160); }, [x, y]);
  TAPS.push(Number(process.hrtime.bigint() - RUN0) / 1e9); await pg.mouse.click(x, y); await wait(120);
}
const center = async (pg, sel) => { const b = await pg.evaluate(s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, sel); if (!b) throw new Error("lipsește " + sel); return b; };
const smoothScroll = async (pg, y, ms) => { await pg.evaluate(([y, ms]) => new Promise(res => { const s = scrollY, t0 = performance.now(); const f = t => { const k = Math.min(1, (t - t0) / ms), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; scrollTo(0, s + (y - s) * e); k < 1 ? requestAnimationFrame(f) : res(); }; requestAnimationFrame(f); }), [y, ms]); };

/* aranjarea Constructorului pentru o scenă cu un câmp de formular: viewer-ul 3D întreg, grupul deschis, câmpul adus sub viewer (telefon) sau în vârful formularului (PC) */
async function layoutBuilder(pg, module, rowId) {
  await pg.evaluate(m => { openBuilder(m); GL3D.set({ dims: false }); }, module); await wait(2600);
  await pg.evaluate(() => { const g = document.getElementById("grpFr"); if (g) g.open = true; GL3D.resize(); }); await wait(500);
  if (fmt === "9x16") {
    await pg.addStyleTag({ content: "#bldView{position:sticky;top:60px;z-index:30}#vp3d.vp{height:225px!important;min-height:0!important}#bldView .chips,#bldView #buildAsm{display:none!important}" });
    await pg.evaluate(() => { GL3D.resize(); }); await wait(600);
    for (let k = 0; k < 4; k++) { await pg.evaluate(id => { const r = document.getElementById(id), vb = document.getElementById("bldView").getBoundingClientRect().bottom; document.documentElement.style.scrollBehavior = "auto"; window.scrollTo(0, scrollY + r.getBoundingClientRect().top - (vb + 14)); }, rowId); await wait(450); }
  } else {
    await pg.evaluate(id => {
      const r = document.getElementById(id), f = r.closest(".bld-form"); const fr = f.getBoundingClientRect(), rr = r.getBoundingClientRect(); f.scrollTop += rr.top - fr.top - 50;
      scrollTo(0, scrollY + document.querySelector(".bld-steps").getBoundingClientRect().top - 66);
    }, rowId); await wait(1000);
  }
}
const setVal = (pg, id, v) => pg.evaluate(([id, v]) => { const e = document.getElementById(id); e.value = v; e.dispatchEvent(new Event("input", { bubbles: true })); e.dispatchEvent(new Event("change", { bubbles: true })); }, [id, v]);

const SCENES = {
  /* EP02: B03 Base 3 — «Drawer-front flutes»: None → With flutes on drawers, Pitch 22 → 44 */
  async base(pg) {
    await layoutBuilder(pg, "B03 Base 3", "rowFlute");
    await setVal(pg, "bFluteDrw", ""); await wait(900);
    await cursorInit(pg);
    return async () => {
      const [sx, sy] = await center(pg, "#bFluteDrw"); if (process.env.DBG) { console.log("sel", sx, sy); await pg.screenshot({ path: process.env.DBG }); }
      await moveTo(pg, sx + 80, sy + 120, 1); await wait(200);
      await tap(pg, sx, sy, 650); await setVal(pg, "bFluteDrw", "1"); await wait(900);
      const [qx, qy] = await center(pg, "#bFluteP");
      await tap(pg, qx, qy, 650); await pg.evaluate(() => { const e = document.getElementById("bFluteP"); e.focus({ preventScroll: true }); e.value = ""; }); await pg.keyboard.type("44", { delay: 110 }); await pg.evaluate(() => document.activeElement.blur()); await wait(800);
      await wait(700);
    };
  },
  /* EP02: L01 Bookcase left — butonul «Exploded view» al viewer-ului */
  async explode(pg) {
    await layoutBuilder(pg, "L01 Bookcase left", "rowFlute");
    await pg.evaluate(() => { document.getElementById("vp3d").scrollIntoView({ block: "nearest" }); }); await wait(300);
    await cursorInit(pg);
    return async () => {
      const [sx, sy] = await center(pg, "#btnExplode"); if (process.env.DBG) { console.log("sel", sx, sy); await pg.screenshot({ path: process.env.DBG }); }
      await moveTo(pg, sx - 120, sy + 120, 1); await wait(300);
      await tap(pg, sx, sy, 700); await wait(2600);
    };
  },
  /* Constructor: H04 Coat cabinet (3D-ul întreg), grupul «Fronts and support» deschis; Door flutes: None → With flutes, Pitch 30 → 60 */
  async builder(pg) {
    await pg.evaluate(() => { openBuilder("H04 Coat cabinet"); GL3D.set({ dims: false }); }); await wait(2600);
    await pg.evaluate(() => { const g = document.getElementById("grpFr"); if (g) g.open = true; GL3D.resize(); }); await wait(500);
    if (fmt === "9x16") {
      /* telefon: viewer-ul rămâne lipit sus (ca în aplicație), mai scund ca să încapă câmpul pe ecran */
      await pg.addStyleTag({ content: "#bldView{position:sticky;top:60px;z-index:30}#vp3d.vp{height:225px!important;min-height:0!important}" });
      await pg.evaluate(() => { GL3D.resize(); }); await wait(600);
      for (let k = 0; k < 4; k++) { await pg.evaluate(() => { const r = document.getElementById("rowFlute"), vb = document.getElementById("bldView").getBoundingClientRect().bottom; document.documentElement.style.scrollBehavior = "auto"; window.scrollTo(0, scrollY + r.getBoundingClientRect().top - (vb + 14)); }); await wait(450); }
    } else {
      await pg.evaluate(() => {
        const r = document.getElementById("rowFlute"), f = r.closest(".bld-form"); const fr = f.getBoundingClientRect(), rr = r.getBoundingClientRect(); f.scrollTop += rr.top - fr.top - 50;
        scrollTo(0, scrollY + document.querySelector(".bld-steps").getBoundingClientRect().top - 66);
      }); await wait(1000);
    }
    await pg.evaluate(() => { const s = document.getElementById("bFlute"); s.value = ""; s.dispatchEvent(new Event("input", { bubbles: true })); s.dispatchEvent(new Event("change", { bubbles: true })); }); await wait(900);
    await cursorInit(pg);
    return async () => {
      const [sx, sy] = await center(pg, "#bFlute"); if (process.env.DBG) { console.log("sel", sx, sy); await pg.screenshot({ path: process.env.DBG }); }
      await moveTo(pg, sx + 80, sy + 120, 1); await wait(200);
      await tap(pg, sx, sy, 650); await pg.evaluate(() => { const e = document.getElementById("bFlute"); e.value = "1"; e.dispatchEvent(new Event("input", { bubbles: true })); e.dispatchEvent(new Event("change", { bubbles: true })); }); await wait(900);
      const [qx, qy] = await center(pg, "#bFluteP");
      await tap(pg, qx, qy, 650); await pg.evaluate(() => { const e = document.getElementById("bFluteP"); e.focus(); e.value = ""; }); await pg.keyboard.type("60", { delay: 110 }); await pg.evaluate(() => document.activeElement.blur()); await wait(800);
      await wait(700);
    };
  },
  /* Piese: lista de tăiere derulată până la «Door push» al lui H01b, butonul Holes, foaia piesei (diagrama găurilor + tabelul operațiilor) */
  async part(pg) {
    await pg.evaluate(() => { setView("list"); }); await wait(1400); await cursorInit(pg);
    const rowIdx = await pg.evaluate(() => [...document.querySelectorAll(".pc")].findIndex(r => /Door push/.test(r.textContent) && /550.459/.test(r.textContent)));
    if (rowIdx < 0) throw new Error("nu găsesc rândul «Door push 550×459»");
    return async () => {
      await moveTo(pg, P.w * .55, P.h * .5, 1); await wait(300);
      const y = await pg.evaluate(i => { const r = document.querySelectorAll(".pc")[i]; return scrollY + r.getBoundingClientRect().top - innerHeight * .38; }, rowIdx);
      await smoothScroll(pg, y, 1500); await wait(150);
      const [x, yy] = await pg.evaluate(i => { const b = document.querySelectorAll(".pc")[i].querySelector(".pc-ops").getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; }, rowIdx);
      await tap(pg, x, yy, 650); await wait(900);
      await pg.evaluate(() => new Promise(res => { const b = document.getElementById("partBody"); const sc = (e => { while (e && e !== document.body) { if (e.scrollHeight > e.clientHeight + 20 && /auto|scroll/.test(getComputedStyle(e).overflowY)) return e; e = e.parentElement; } return null; })(b); if (!sc) return res(); const s = sc.scrollTop, t0 = performance.now(), to = Math.min(sc.scrollHeight - sc.clientHeight, 150); const f = t => { const k = Math.min(1, (t - t0) / 900); sc.scrollTop = s + (to - s) * (k * k * (3 - 2 * k)); k < 1 ? requestAnimationFrame(f) : res(); }; requestAnimationFrame(f); }));
      await wait(500);
    };
  },
};

(async () => {
  for (const name of which) {
    const A = await L.open({ w: P.w, h: P.h, dpr: P.dpr }); const pg = A.pg;
    await L.loadProject(pg, SCENE_PROJ[name] || "hol-calma");
    const run = await SCENES[name](pg);
    await wait(500);
    const rec = await recorder(A.ctx, pg);
    await pg.evaluate(() => { const d = document.getElementById("__cur"); if (d) d.style.transform = "translate(-100px,-100px)"; }); await wait(60);
    await run(); await wait(300);
    const { frames, end } = await rec.stop(); await A.close();
    const dir = path.join(OUT, `_fr_${name}_${fmt}`); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    const list = [];
    frames.forEach((f, i) => { const fn = path.join(dir, "f" + String(i).padStart(5, "0") + ".jpg"); fs.writeFileSync(fn, Buffer.from(f.data, "base64")); const next = i + 1 < frames.length ? frames[i + 1].t : end; list.push(`file '${fn}'\nduration ${Math.max(0.001, next - f.t).toFixed(4)}`); });
    list.push(`file '${path.join(dir, "f" + String(frames.length - 1).padStart(5, "0") + ".jpg")}'`);
    fs.writeFileSync(path.join(dir, "list.txt"), list.join("\n"));
    const D = end, DUR = DURS[name] || 4, sp = Math.max(1, D / DUR);
    const out = path.join(OUT, `app_${name}_${fmt}.mp4`);
    cp.execFileSync("ffmpeg", ["-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", path.join(dir, "list.txt"), "-vf", `fps=30,setpts=PTS/${sp.toFixed(4)},scale=${P.W}:${P.H}:flags=lanczos,setsar=1,tpad=stop_mode=clone:stop_duration=6,format=yuv420p`, "-t", String(DUR), "-r", "30", "-c:v", "libx264", "-crf", "16", "-preset", "medium", out]);
    fs.writeFileSync(path.join(OUT, `app_${name}_${fmt}.json`), JSON.stringify({ taps: TAPS.map(t => +(t / sp).toFixed(3)), realSeconds: +D.toFixed(2), speed: +sp.toFixed(3) }));
    console.log(name, fmt, "cadre", frames.length, "durata reala", D.toFixed(2), "viteza x" + sp.toFixed(2), "->", out);
  }
})().catch(e => { console.error(e); process.exit(1); });
