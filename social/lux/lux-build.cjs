/* Ebanist — seturi de mobilier de lux pentru clipuri (D-… nu e produs, nu e demo): construiește un set prin aplicația însăși și îl scrie în vid-lux/ (ignorat de git).
 *   node social/lux/lux-build.cjs bagno-lux [0..4]    set + paleta (implicit toate cele 5 la bagno-lux)
 *   node social/lux/lux-build.cjs dressing-lux
 * Aceleași controale ca la demo-uri: SC.check (audit, ops, foi, distinctă, deviz). Ieșire ≠ 0 dacă un set are abateri. Cere Chromium. */
const fs = require("fs"), path = require("path");
let chromium; try { ({ chromium } = require("playwright")); } catch (e) { ({ chromium } = require("/opt/node-tools/node_modules/playwright")); }
const { serve } = require("../../tools/showcase-build.cjs");
const ROOT = path.resolve(__dirname, "../.."), OUT = path.join(ROOT, "vid-lux");
const id = process.argv[2] || "bagno-lux", pal = process.argv[3];
const factory = require("./specs/" + id + ".cjs");
const jobs = id === "bagno-lux" ? (pal != null ? [+pal] : [0, 1, 2, 3, 4]) : [0];
(async () => {
  const srv = await serve(); fs.mkdirSync(OUT, { recursive: true });
  const exe = process.env.CHROME_PATH || ["/usr/bin/google-chrome", "/opt/pw-browsers/chromium"].find(p => fs.existsSync(p));
  const b = await chromium.launch({ executablePath: exe, args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
  let exit = 0;
  for (const j of jobs) {
    const spec = factory(j);
    const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } });
    await ctx.addInitScript(() => { try { localStorage.setItem("ebanist_lic", JSON.stringify({ kind: "stripe", key: "comp_TESTTESTTESTTESTTESTTEST", status: "active", activated: true, checkedAt: Date.now() })); } catch (e) {} });
    const pg = await ctx.newPage(); pg.setDefaultTimeout(600000);
    const errs = []; pg.on("pageerror", e => errs.push("PAGEERR " + String(e).slice(0, 200)));
    await pg.goto(`http://127.0.0.1:${srv.address().port}/app/index.html?lang=en`);
    await pg.waitForFunction(() => window.MAT_LOADED === true); await pg.waitForTimeout(2500);
    await pg.locator("#btnIntroGo").click({ timeout: 1500 }).catch(() => {});
    await pg.addScriptTag({ path: path.join(ROOT, "tools/showcase/inpage.js") });
    const res = await pg.evaluate(async spec => { const rep = await SC.build(spec); const p = proj(); const info = await SC.check(p); return { rep, info, project: p }; }, spec);
    const bad = [].concat(res.rep.errors, res.info.bad || []); delete res.info.cutSig;
    console.log(`\n== ${spec.id}`); console.log(JSON.stringify(res.info)); (res.rep.fixes || []).forEach(x => console.log("  corectură:", x));
    bad.forEach(x => console.log("  ✗", x)); errs.forEach(x => console.log("  !", x));
    if (bad.length || errs.length) exit = 1;
    if (spec.decor) res.project.decor = spec.decor; if (spec.look) res.project.look = spec.look;   /* D-269: decorul și ambientul din clip, puse în proiect (nu intră în distinctă) */
    fs.writeFileSync(path.join(OUT, spec.id + ".proj.json"), JSON.stringify(res.project));
    await ctx.close();
  }
  await b.close(); srv.close(); process.exitCode = exit;
})().catch(e => { console.error(e); process.exit(1); });
