/* Cele trei scene REALE din aplicație pentru EP01 (Playwright pe app/index.html, proiectul holului din vid-lux/hol-calma.proj.json):
 *   builder  — Constructor, modul H01: rigaturile pe/oprit, pasul schimbat; 3D-ul se reface live  (D-263)
 *   part     — Piese → «Holes» al unui flanc → fișa piesei cu găurile
 *   cutlist  — Piese: lista de tăiere a holului, derulată
 * Folosire: node social/house/render/app-scenes.cjs <9x16|16x9> [builder,part,cutlist] [outDir]
 * Ieșire: <outDir>/app_<scena>_<fmt>.mp4, 30 fps, exact 5,00 s, 1080×1920 / 1920×1080.
 * Captura e CDP screencast (cadre la pixelii dispozitivului, cu timp real), nu captură de ecran „regizată”; cursorul e un element DOM care urmărește mouse-ul real. */
const fs = require("fs"), path = require("path"), cp = require("child_process");
const L = require("./app-lib.cjs");
const fmt = process.argv[2] || "9x16", which = (process.argv[3] || "builder,part,cutlist").split(","), OUT = process.argv[4] || path.join(L.ROOT, "vid-house", "app");
fs.mkdirSync(OUT, { recursive: true });
const P = fmt === "9x16" ? { w: 540, h: 960, dpr: 2, W: 1080, H: 1920 } : { w: 1280, h: 720, dpr: 1.5, W: 1920, H: 1080 };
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
  await pg.addStyleTag({ content: `#__cur{position:fixed;left:0;top:0;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;border:2px solid rgba(240,235,224,.95);background:rgba(240,235,224,.22);z-index:2147483647;pointer-events:none;transition:transform .55s cubic-bezier(.4,0,.2,1),opacity .3s;transform:translate(-100px,-100px);box-shadow:0 2px 10px rgba(0,0,0,.35)}
#__cur.dn{background:rgba(240,235,224,.6);border-color:#fff}
.__rip{position:fixed;width:20px;height:20px;margin:-10px 0 0 -10px;border-radius:50%;border:2px solid rgba(240,235,224,.9);z-index:2147483646;pointer-events:none;animation:__rip .6s ease-out forwards}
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

const SCENES = {
  /* Constructor: H01, grupul «Fronturi» deschis, viewer-ul fixat sus; rigaturi Fără → Cu → pas 22 → 40 */
  async builder(pg) {
    await pg.evaluate(() => { openBuilder("H01 Bancă + dulap"); GL3D.set({ dims: false }); }); await wait(2500);
    if (fmt === "9x16") await pg.addStyleTag({ content: "#bldView{position:sticky;top:62px;z-index:30;background:#0c1a15}#vp3d.vp{height:290px!important}" });
    await pg.evaluate(() => { const g = document.getElementById("grpFr"); if (g) g.open = true; GL3D.resize(); }); await wait(600);
    await pg.evaluate(() => {
      const r = document.getElementById("rowFlute"), f = r.closest(".bld-form");
      if (f && f.scrollHeight > f.clientHeight + 5) { f.scrollTop = r.offsetTop + (r.offsetParent ? 0 : 0) - 160; /* două coloane: forma are scroll propriu */
        const fr = f.getBoundingClientRect(), rr = r.getBoundingClientRect(); f.scrollTop += rr.top - fr.top - 200; }
      else { const vb = document.getElementById("bldView").getBoundingClientRect().bottom; scrollTo(0, scrollY + r.getBoundingClientRect().top - (vb + 120)); }
    }); await wait(1200);
    /* aproprie: zoom real cu rotița pe canvas (cum ar face omul), ca rigaturile să se vadă */
    { const c = await pg.evaluate(() => { const r = document.querySelector("#vp3d canvas").getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
      await pg.mouse.move(c[0], c[1]); for (let i = 0; i < 3; i++) { await pg.mouse.wheel(0, -240); await wait(120); } await wait(900); }
    await cursorInit(pg);
    return async () => {
      const [sx, sy] = await center(pg, "#bFlute"); const [px, py] = await center(pg, "#bFluteP");
      await moveTo(pg, sx + 40, sy + 60, 1); await wait(250);
      await tap(pg, sx, sy, 500); await pg.selectOption("#bFlute", ""); await pg.evaluate(() => { $("bFlute").dispatchEvent(new Event("input", { bubbles: true })); }); await wait(600);
      await tap(pg, sx, sy, 350); await pg.selectOption("#bFlute", "1"); await wait(500);
      const [qx, qy] = await center(pg, "#bFluteP");
      await tap(pg, qx, qy, 450); await pg.fill("#bFluteP", ""); await pg.keyboard.type("40", { delay: 110 }); await pg.keyboard.press("Tab"); await wait(900);
    };
  },
  /* Piese → «Holes» la «Fianco» (H01) → foaia piesei */
  async part(pg) {
    await pg.evaluate(() => { setView("list"); }); await wait(1200); await cursorInit(pg);
    return async () => {
      await moveTo(pg, P.w * .6, P.h * .45, 1); await wait(250);
      const sel = ".pc-ops"; const [x, y] = await center(pg, sel);
      await tap(pg, x, y, 700); await wait(1000);
      await pg.evaluate(() => new Promise(res => { const b = document.getElementById("partBody"); const sc = (e => { while (e && e !== document.body) { if (e.scrollHeight > e.clientHeight + 20 && /auto|scroll/.test(getComputedStyle(e).overflowY)) return e; e = e.parentElement; } return null; })(b); if (!sc) return res(); const s = sc.scrollTop, t0 = performance.now(), to = Math.min(sc.scrollHeight - sc.clientHeight, 260); const f = t => { const k = Math.min(1, (t - t0) / 1700); sc.scrollTop = s + (to - s) * (k * k * (3 - 2 * k)); k < 1 ? requestAnimationFrame(f) : res(); }; requestAnimationFrame(f); }));
      await wait(900);
    };
  },
  /* Documente/Design → Piese (navigarea reală) → lista de tăiere derulată */
  async cutlist(pg) {
    await pg.evaluate(() => { setView("build"); }); await wait(1500); await cursorInit(pg);
    return async () => {
      await wait(250);
      const sel = '[data-view="list"]'; const els = await pg.$$(sel); let pos = null;
      for (const e of els) { const b = await e.boundingBox(); if (b && b.width > 0 && b.height > 0) { pos = [b.x + b.width / 2, b.y + b.height / 2]; break; } }
      await tap(pg, pos[0], pos[1], 650); await wait(800);
      await smoothScroll(pg, fmt === "9x16" ? 520 : 260, 2700); await wait(250);
    };
  },
};

(async () => {
  for (const name of which) {
    const A = await L.open({ w: P.w, h: P.h, dpr: P.dpr }); const pg = A.pg;
    await L.loadHall(pg);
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
    const D = end, sp = Math.max(1, D / 5);
    const out = path.join(OUT, `app_${name}_${fmt}.mp4`);
    cp.execFileSync("ffmpeg", ["-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", path.join(dir, "list.txt"), "-vf", `fps=30,setpts=PTS/${sp.toFixed(4)},scale=${P.W}:${P.H}:flags=lanczos,tpad=stop_mode=clone:stop_duration=6,format=yuv420p`, "-t", "5", "-r", "30", "-c:v", "libx264", "-crf", "16", "-preset", "medium", out]);
    fs.writeFileSync(path.join(OUT, `app_${name}_${fmt}.json`), JSON.stringify({ taps: TAPS.map(t => +(t / sp).toFixed(3)), realSeconds: +D.toFixed(2), speed: +sp.toFixed(3) }));
    console.log(name, fmt, "cadre", frames.length, "durata reala", D.toFixed(2), "viteza x" + sp.toFixed(2), "->", out);
  }
})().catch(e => { console.error(e); process.exit(1); });
