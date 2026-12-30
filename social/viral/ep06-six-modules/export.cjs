/* Construiește cele patru proiecte în aplicația reală, rulează controalele și exportă cutiile 3D (mm, sistemul camerei) pentru randarea Cycles.
 *   node social/viral/ep06-six-modules/export.cjs <dosar-ieșire>      ieșire ≠ 0 dacă aplicația găsește o abatere */
const fs = require("fs"), path = require("path"), ROOT = path.resolve(__dirname, "../../..");
let chromium; try { ({ chromium } = require("playwright")); } catch (e) { ({ chromium } = require("/opt/node-tools/node_modules/playwright")); }
const CUT = {};   // lista de tăiere a modulelor, pe casă
const { serve } = require(ROOT + "/tools/showcase-build.cjs"), S = require("./spec.cjs"), OUT = process.argv[2] || path.join(ROOT, "vid-viral");
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const srv = await serve(), exe = process.env.CHROME_PATH || ["/usr/bin/google-chrome", "/opt/pw-browsers/chromium"].find(p => fs.existsSync(p));
  const b = await chromium.launch({ executablePath: exe, args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
  for (const k of Object.keys(S.HOUSES)) {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } });
    await ctx.addInitScript(() => { try { localStorage.setItem("ebanist_lic", JSON.stringify({ kind: "stripe", key: "comp_TESTTESTTESTTESTTESTTEST", status: "active", activated: true, checkedAt: Date.now() })); } catch (e) {} });
    const pg = await ctx.newPage(); pg.setDefaultTimeout(600000); pg.on("pageerror", e => { console.log("PAGEERR", String(e).slice(0, 200)); process.exitCode = 1; });
    await pg.goto(`http://127.0.0.1:${srv.address().port}/app/index.html?lang=it`);
    await pg.waitForFunction(() => window.MAT_LOADED === true); await pg.waitForTimeout(2500);
    await pg.locator("#btnIntroGo").click({ timeout: 1500 }).catch(() => {});
    await pg.addScriptTag({ path: path.join(ROOT, "tools/showcase/inpage.js") });
    const r = await pg.evaluate(async spec => {
      const t0 = performance.now(), rep = await SC.build(spec), ms = performance.now() - t0; if (rep.errors.length) return { rep, ms, info: { bad: [] } }; const info = await SC.check(proj()); delete info.cutSig;
      const boxes = roomBoxes().filter(q => q.kind !== "w"), hw = {}, own = {};
      for (const [n, M] of asmModules(proj())) hw[n] = (M.ops.hw || []).map(h => JSON.parse(JSON.stringify(h)));
      return { rep, ms, info, boxes, hw, project: proj() };
    }, S.house(k));
    console.log(k, JSON.stringify(r.rep), Math.round(r.ms) + "ms", JSON.stringify(r.info));
    if (r.rep.errors.length || r.info.bad.length || (r.info.roomIssues || []).length) process.exitCode = 1;
    CUT[k] = r.boxes.filter(q => q.rmMod !== "B1 Piano").map(q => { const m = S.HOUSES[k].at[q.rmMod]; return [q.rmMod, q.rmRole, ...[q.x0 - m[0], q.x1 - m[0], q.y0 - m[1], q.y1 - m[1], q.z0, q.z1].map(v => (Math.round(v * 10) / 10 + 0).toFixed(1))].join(" "); }).sort();
    fs.writeFileSync(path.join(OUT, k + ".json"), JSON.stringify(r)); await ctx.close();
  }
  const ks = Object.keys(CUT), dif = ks.filter(k => JSON.stringify(CUT[k]) !== JSON.stringify(CUT[ks[0]]));
  console.log(dif.length ? "MODULE DIFERITE: " + dif : `aceleași ${CUT[ks[0]].length} de piese, la 0,1 mm, în ${ks.length} case`); if (dif.length) process.exitCode = 1;
  await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
