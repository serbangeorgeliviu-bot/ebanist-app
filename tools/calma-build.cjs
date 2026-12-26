/* Ebanist — construiește COLECȚIA demo «Calma Materica — Riviera 2027» (D-266) prin aplicația însăși și o scrie în app/demo/calma-materica.json.
 *   node tools/calma-build.cjs [--out app/demo] [--no-write]
 * Cele 12 camere au specificațiile în social/lux/specs/*-calma.cjs (aceleași ca la clipuri, `node social/lux/lux-build.cjs <nume>`): fiecare trece prin aceeași cale ca un demo
 * (SC.build → generateInto/wtApply/layout, SC.check = controalele aplicației). Ordinea = ordinea turului casei. Nu se editează JSON-ul de mână: se schimbă specificația și se rulează din nou.
 * Cere Chromium. Ieșire ≠ 0 dacă o cameră are abateri blocante. Instantaneul de referință: test/golden/calma.json. */
const fs = require("fs"), path = require("path");
let chromium; try { ({ chromium } = require("playwright")); } catch (e) { ({ chromium } = require("/opt/node-tools/node_modules/playwright")); }
const { serve, goldenOf } = require("./showcase-build.cjs");
const ROOT = path.resolve(__dirname, "..");
const args = process.argv.slice(2);
const outDir = args.includes("--out") ? path.resolve(args[args.indexOf("--out") + 1]) : path.join(ROOT, "app", "demo");
const write = !args.includes("--no-write");

const SUFFIX = "Calma Materica";
const COLL = { id: "calma-riviera-2027", names: Object.fromEntries(["ro", "it", "en", "fr", "de", "pl", "es"].map(l => [l, "Calma Materica — Riviera 2027"])) };
/* ordinea turului (în fișier fiecare proiect poartă `room` {id, ord, names}; la încărcare devine `folder`); `f` = numele folderului (cameră) în ro, it, en, fr, de, pl, es; `n` = numele lung al proiectului pentru fr, de, pl, es (ro/it/en vin din specificație) */
const ROOMS = [
  { id: "hol", spec: "hol-calma", f: ["Hol", "Ingresso", "Entrance hall", "Entrée", "Eingang", "Przedpokój", "Recibidor"], n: ["Hall d'entrée", "Eingangshalle", "Przedpokój", "Recibidor"] },
  { id: "living", spec: "living-calma", f: ["Living", "Soggiorno", "Living room", "Salon", "Wohnzimmer", "Salon", "Salón"], n: ["Salon", "Wohnzimmer", "Salon", "Salón"] },
  { id: "sufragerie", spec: "sufragerie-calma", f: ["Sufragerie", "Sala da pranzo", "Dining room", "Salle à manger", "Esszimmer", "Jadalnia", "Comedor"], n: ["Salle à manger", "Esszimmer", "Jadalnia", "Comedor"] },
  { id: "bucatarie", spec: "bucatarie-calma", f: ["Bucătărie", "Cucina", "Kitchen", "Cuisine", "Küche", "Kuchnia", "Cocina"], n: ["Cuisine avec îlot", "Küche mit Insel", "Kuchnia z wyspą", "Cocina con isla"] },
  { id: "spalatorie", spec: "spalatorie-calma", f: ["Spălătorie", "Lavanderia", "Laundry room", "Buanderie", "Hauswirtschaftsraum", "Pralnia", "Lavadero"], n: ["Buanderie", "Hauswirtschaftsraum", "Pralnia", "Lavadero"] },
  { id: "birou", spec: "birou-calma", f: ["Birou", "Studio", "Home office", "Bureau", "Arbeitszimmer", "Gabinet", "Despacho"], n: ["Bureau et bibliothèque", "Arbeitszimmer und Bibliothek", "Gabinet i biblioteka", "Despacho y biblioteca"] },
  { id: "bar", spec: "bar-calma", f: ["Bar și vinuri", "Bar e cantina", "Bar & wine", "Bar et cave à vins", "Bar und Weinkeller", "Bar i wina", "Bar y bodega"], n: ["Bar et cave à vins", "Bar und Weinkeller", "Bar i piwniczka na wino", "Bar y bodega"] },
  { id: "dormitor", spec: "dormitor-calma", f: ["Dormitor", "Camera matrimoniale", "Master bedroom", "Chambre parentale", "Elternschlafzimmer", "Sypialnia główna", "Dormitorio principal"], n: ["Chambre parentale", "Elternschlafzimmer", "Sypialnia główna", "Dormitorio principal"] },
  { id: "dressing", spec: "dressing-calma", f: ["Walk-in closet", "Cabina armadio", "Walk-in closet", "Dressing", "Ankleidezimmer", "Garderoba", "Vestidor"], n: ["Dressing", "Ankleidezimmer", "Garderoba walk-in", "Vestidor"] },
  { id: "baie", spec: "baie-calma", f: ["Baie", "Bagno", "Bathroom", "Salle de bain", "Badezimmer", "Łazienka", "Baño"], n: ["Salle de bain parentale", "Hauptbadezimmer", "Łazienka główna", "Baño principal"] },
  { id: "oaspeti", spec: "oaspeti-calma", f: ["Cameră oaspeți", "Camera ospiti", "Guest room", "Chambre d'amis", "Gästezimmer", "Pokój gościnny", "Habitación de invitados"], n: ["Chambre d'amis", "Gästezimmer", "Pokój gościnny", "Habitación de invitados"] },
  { id: "terasa", spec: "terasa-calma", f: ["Terasă", "Terrazza", "Terrace", "Terrasse", "Terrasse", "Taras", "Terraza"], n: ["Salon de terrasse", "Terrassen-Lounge", "Lounge na tarasie", "Lounge de terraza"] }
];
const LANGS = ["ro", "it", "en", "fr", "de", "pl", "es"];

async function main() {
  const srv = await serve();
  const exe = process.env.CHROME_PATH || ["/usr/bin/google-chrome", "/opt/pw-browsers/chromium"].find(p => fs.existsSync(p));
  const b = await chromium.launch({ executablePath: exe, args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
  const GOLD = path.join(ROOT, "test", "golden", "calma.json"), gold = {}, projects = [];
  let exit = 0;
  /* câte 4 camere deodată, fiecare în contextul ei de browser; rezultatul se așază după indice, deci fișierul e același în orice ordine */
  const golds = [];
  const one = async i => {
    const room = ROOMS[i];
    const spec = require(path.join(ROOT, "social", "lux", "specs", room.spec + ".cjs"))(0);
    const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } });
    await ctx.addInitScript(() => { try { localStorage.setItem("ebanist_lic", JSON.stringify({ kind: "stripe", key: "comp_TESTTESTTESTTESTTESTTEST", status: "active", activated: true, checkedAt: Date.now() })); } catch (e) {} });
    const pg = await ctx.newPage(); pg.setDefaultTimeout(600000);
    const errs = []; pg.on("pageerror", e => errs.push("PAGEERR " + String(e).slice(0, 200)));
    await pg.goto(`http://127.0.0.1:${srv.address().port}/app/index.html?lang=en`);
    await pg.waitForFunction(() => window.MAT_LOADED === true); await pg.waitForTimeout(2500);
    await pg.locator("#btnIntroGo").click({ timeout: 1500 }).catch(() => {});
    await pg.addScriptTag({ path: path.join(__dirname, "showcase", "inpage.js") });
    const t0 = Date.now();
    const res = await pg.evaluate(async spec => { const rep = await SC.build(spec); const p = proj(); const info = await SC.check(p); return { rep, info, project: p }; }, spec);
    const bad = [].concat(res.rep.errors, res.info.bad || []);
    const sig = res.info.cutSig; delete res.info.cutSig;
    console.log(`\n== ${i + 1}/12 ${room.id} (${((Date.now() - t0) / 1000).toFixed(0)} s)`); console.log(JSON.stringify(res.info));
    bad.forEach(x => console.log("  ✗", x)); errs.forEach(x => console.log("  !", x));
    if (bad.length || errs.length) exit = 1;
    golds[i] = goldenOf(res.info, sig);
    const out = JSON.parse(JSON.stringify(res.project));
    delete out.id; delete out.demo; out.date = "2026-12-21"; out.client = "";
    out.pieces.forEach(x => { delete x.id; });
    const sn = spec.names || {};
    const long = Object.fromEntries(LANGS.map((l, k) => [l, k < 3 ? sn[l] : room.n[k - 3] + " — " + SUFFIX]));
    LANGS.forEach(l => { if (!long[l]) throw new Error(room.id + ": lipsește numele " + l); });
    if (spec.demoDecor && spec.decor) out.decor = JSON.parse(JSON.stringify(spec.decor));   /* D-271: decorul e în demo numai la camerele care îl cer (sufragerie: scaune, lustră); doar desen */
    if (spec.demoDecor && spec.look) out.look = JSON.parse(JSON.stringify(spec.look));
    out.names = long; delete out.name;
    out.room = { id: room.id, ord: i + 1, names: Object.fromEntries(LANGS.map((l, k) => [l, room.f[k]])) };
    projects[i] = out;
    await ctx.close();
  };
  let next = 0;
  await Promise.all([0, 1, 2, 3].map(async () => { while (next < ROOMS.length) await one(next++); }));
  ROOMS.forEach((r, i) => { gold[r.id] = golds[i]; });
  await b.close(); srv.close();
  if (write && !exit) {
    fs.mkdirSync(outDir, { recursive: true });
    const file = { id: "calma", showcase: "calma", coll: COLL, projects };
    fs.writeFileSync(path.join(outDir, "calma-materica.json"), JSON.stringify(file) + "\n");
    fs.writeFileSync(GOLD, JSON.stringify(gold, null, 1) + "\n");
    console.log("\nscris", path.join(outDir, "calma-materica.json"), projects.reduce((s, p) => s + p.pieces.length, 0), "piese în", projects.length, "proiecte");
  }
  process.exitCode = exit;
}
main().catch(e => { console.error(e); process.exit(1); });
