/* Ebanist — audit de limbă pe ce se VEDE (D-281), nu pe dicționare: deschide aplicația în fiecare limbă, trece prin aceleași ecrane, foi,
 * documente tipărite, exporturi, materiale și feronerie, adună textul afișat și caută:
 *   I  același text (cu litere) în mai multe limbi = netradus;   W  un cuvânt din vocabularul altei limbi;   K  cheie de traducere brută, {parametru} rămas, undefined/NaN;
 *   E  erori JS la vreun buton.
 *   node audit-lang.cjs [limbi=toate] [parte: ui|docs|data|all] [tipologii pentru docs, ex. base,letto=toate]      OUT=<fișier.json> scrie tot ce s-a adunat.
 * Lista de cuvinte care sunt corecte în mai multe limbi: audit-lang-ok.json. Cere un browser; nu intră în test:full. */
let chromium; try { ({ chromium } = require("playwright")); } catch (e) { ({ chromium } = require("/opt/node22/lib/node_modules/playwright")); }
const http = require("http"), fs = require("fs"), path = require("path"), root = path.resolve(__dirname, "..");
const ALL = ["it", "ro", "en", "fr", "de", "pl", "es"], LANGS = (process.argv[2] && process.argv[2] !== "all" ? process.argv[2].split(",") : ALL), PART = process.argv[3] || "all", TIP = process.argv[4] || "";
const srv = http.createServer((q, r) => { let f = path.join(root, decodeURIComponent(q.url.split("?")[0])); if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html");
  if (!f.startsWith(root) || !fs.existsSync(f)) { r.statusCode = 404; return r.end(); }
  r.setHeader("content-type", { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".css": "text/css", ".svg": "image/svg+xml" }[path.extname(f)] || "application/octet-stream"); fs.createReadStream(f).pipe(r); });
const SCR = (process.argv[4] || "").split(",").filter(Boolean);   /* al treilea parametru: la «ui» ecranele/scenele, la «docs» tipologiile, separate prin virgulă */
const IN = async ([PART, L, SCR, TIP]) => {
  const T = {}, errs = [], DOC = {}, FILES = {}, w = ms => new Promise(r => setTimeout(r, ms));
  let surf = "start"; const add = (s, at) => { s = String(s == null ? "" : s).replace(/\s+/g, " ").trim(); if (!/\p{L}{2}/u.test(s)) return; s = s.replace(/\d+([.,]\d+)?/g, "#").slice(0, 400); (T[s] = T[s] || {})[at || surf] = 1; };
  const SKIP = "script,style,#shLang,#langList,[data-lang]";
  const dom = (r, at) => { const tw = document.createTreeWalker(r, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT); let n = r; while (n) {
    if (n.nodeType === 3) { if (!n.parentElement || !n.parentElement.closest(SKIP)) add(n.nodeValue, at); }
    else if (n.getAttribute && !n.closest(SKIP)) ["title", "placeholder", "aria-label", "alt"].forEach(a => { const v = n.getAttribute(a); if (v) add(v, at + "@" + a); });
    n = tw.nextNode(); } };
  /* partea ui: numai ce se vede (textul static dintr-o foaie închisă se rescrie la deschidere) și numai textul propriu al elementului */
  const SEEN = {}; const vis = (r, at) => { document.querySelectorAll(".sheet.on,.dlg.on").forEach(e => { SEEN[e.id || e.className] = 1; });
    const tw = document.createTreeWalker(r, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT); let n = r; while (n) {
      const e = n.nodeType === 3 ? n.parentElement : n;
      if (e && !e.closest(SKIP) && !e.closest(".sheet:not(.on)") && (!e.checkVisibility || e.checkVisibility())) { if (n.nodeType === 3) add(n.nodeValue, at); else ["title", "placeholder", "aria-label", "alt"].forEach(a => { const v = n.getAttribute(a); if (v) add(v, at + "@" + a); }); }
      n = tw.nextNode(); } };
  const html = (h, at) => { const d = new DOMParser().parseFromString(String(h || ""), "text/html"); d.querySelectorAll("script,style").forEach(e => e.remove()); dom(d.body, at); };
  const lines = (s, at) => String(s || "").split(/[\r\n;]+/).forEach(z => add(z, at));
  /* ce iese pe alte căi: toast, desen pe canvas, fișiere, ferestre */
  const t0 = window.toast; let tLast = ""; window.toast = m => { tLast = m; add(m, surf + ">toast"); return t0(m); };
  const ft = CanvasRenderingContext2D.prototype.fillText; CanvasRenderingContext2D.prototype.fillText = function (s) { add(s, surf + ">canvas"); return ft.apply(this, arguments); };
  window.download = (n, c) => { add(n.replace(/[-_.]/g, " "), surf + ">nume fișier"); if (typeof c === "string" && !/^\s*[{[]/.test(c)) lines(c, surf + ">fișier"); };
  window.print = () => {}; window.open = () => null; window.alert = window.confirm = window.prompt = m => { add(m, surf + ">dialog"); return null; };
  HTMLAnchorElement.prototype.click = function () {}; navigator.share = undefined;
  window.addEventListener("error", e => errs.push(surf + ": " + e.message)); window.addEventListener("unhandledrejection", e => errs.push(surf + ": " + (e.reason && e.reason.message || e.reason)));
  const safe = (at, f) => { surf = at; try { return f(); } catch (e) { errs.push(at + ": " + String(e && e.message || e).slice(0, 160)); } };
  closeSheets();
  const V = [{}, { doors: 2, drawers: 3, antiWarp: "all", handles: "gola" }, { L: 1400, doors: 4, drawers: 2, drawerSys: "legrabox", tram: 1 }, { L: 2900, H: 2900, doors: 2, drawers: 0, front: "shaker" }, { L: 900, H: 2000, topProfile: { axis: "x", h0: 2000, h1: 1500 }, doors: 0, tram: 1 }];
  const mk = (k, v) => { const q = proj(); q.pieces = []; q.configs = {}; q.layout = {}; q.name = "Zzq"; q.client = "Zzq"; generateInto(q, { matBody: "pal18_alb", matFront: "pal18_alb", ...PRESETS[k], name: "Zzq", ...v }); return q; };
  /* documentele: proiectul se generează în ALTĂ limbă, apoi se trece pe cea auditată (un text rămas din generare iese la I/W); fiecare foaie vine de la
   * butonul ei adevărat, prin PRINT_CAPTURE, iar fișierele prin download(). Fără imagini 3D (mShots/clientShots): textele lor sunt fixe. */
  if (PART === "all" || PART === "docs") {
    const HWN = [...new Set(Object.keys(HWDB).flatMap(c => HWDB[c].flatMap(i => [hwName(i), i.name, typeof i.n === "string" ? i.n : ""])))].filter(x => x && x.length > 5).sort((a, b) => b.length - a.length);
    const add0 = add, nohw = new Map(); const strip = s => { s = String(s == null ? "" : s); if (nohw.has(s)) return nohw.get(s); let z = s; for (const n of HWN) if (z.includes(n)) z = z.split(n).join(" "); nohw.set(s, z); return z; };   /* numele de catalog se verifică la partea „data” */
    const addD = (s, at) => add0(strip(s), at);
    const domD = (r, at) => { const tw = document.createTreeWalker(r, NodeFilter.SHOW_TEXT); for (let n; (n = tw.nextNode());) addD(n.nodeValue, at); r.querySelectorAll("[alt],[title]").forEach(e => { addD(e.getAttribute("alt"), at); addD(e.getAttribute("title"), at); }); };
    const htmlD = (h, at) => { const d = new DOMParser().parseFromString(String(h || ""), "text/html"); d.querySelectorAll("script,style").forEach(e => e.remove()); domD(d.body, at);
      const tw = document.createTreeWalker(d.body, NodeFilter.SHOW_TEXT), o = []; for (let n; (n = tw.nextNode());) o.push(n.nodeValue); DOC[at] = (DOC[at] || "") + "|" + o.join("|"); };
    window.mShots = () => null; window.clientShots = () => ({}); dialog = async () => true; exportAllowed = () => true; closureFirst = () => false;   /* refuzul se citește mai jos, din assertExportable; aici interesează foaia */
    try { Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: async s => { String(s).split("\n").forEach(z => addD(z, surf + ">text trimis")); throw 0; } } }); } catch (e) {}
    window.download = (n, c) => { addD(n.replace(/[-_.]/g, " "), surf + ">nume fișier"); FILES[surf] = n; if (typeof c === "string" && !/^\s*[{[]/.test(c)) { String(c).split(/[\r\n;]+/).forEach(z => addD(z, surf + ">fișier")); DOC[surf] = c; } };
    HTMLAnchorElement.prototype.click = function () { if (this.download) { addD(this.download.replace(/[-_.]/g, " "), surf + ">nume fișier"); FILES[surf] = this.download; } };
    const B0 = window.Blob; window.Blob = function (a, o) { if (o && /csv|dxf/.test(o.type || "") && typeof a[0] === "string") { a[0].split(/[\r\n;]+/).forEach(z => addD(z, surf + ">fișier")); DOC[surf] = a[0]; } return new B0(a, o); };
    const SIG = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+M8AAAMBAQAY3Y2wAAAAAElFTkSuQmCC";
    const cap = async (at, f) => { surf = at; const n0 = Object.keys(DOC).length; PRINT_CAPTURE = []; try { await f(); await w(0); if (!PRINT_CAPTURE.length && n0 === Object.keys(DOC).length && !(/feronerie csv$/.test(at) && tLast === t("orderSendEmpty"))) errs.push(at + ": niciun document"); PRINT_CAPTURE.forEach(h => htmlD(h, at)); } catch (e) { errs.push(at + ": " + String(e && e.message || e).slice(0, 160)); } finally { PRINT_CAPTURE = null; } };
    const GEN = L === "ro" ? "pl" : "ro", only = TIP ? TIP.split(",") : Object.keys(PRESETS);
    Object.assign(state.settings, { coName: "Zzq", iva: 22, margin: 20, edgeComp: true, payPlan: [40, 40, 20] }); state.settings.passportNote = "";
    for (const k of only) for (const [vi, v] of V.entries()) {
      const at = "doc:" + k + "/" + vi; let p; surf = at; state.lang = GEN;
      try { p = mk(k, v); } catch (e) { state.lang = L; try { mk(k, v); } catch (e2) { e = e2; } addD(auT(e.message), at + ">refuz"); continue; }
      state.lang = L; applyLang(); render();
      p.pieces.forEach(x => { addD(elName(x.elemento), at + ">piesă"); addD(matLabelUI(x.materiale), at + ">material"); });
      for (const [nm, id] of [["distinta", "btnPdf"], ["montaj", "btnMont"], ["etichete", "btnLabels"], ["etichete rolă", "btnLabelsRoll"], ["comandă", "btnOrder"], ["ofertă", "btnQuote"], ["pașaport", "btnPassport"], ["predare", "btnHandover"], ["csv", "btnCsv"], ["feronerie csv", "btnOrderSend"], ["desen", "btnDraw"], ["elevații", "btnElab"]]) {
        if ((nm === "desen" || nm === "elevații") && p.configs.Zzq) { try { buildCfg = JSON.parse(JSON.stringify(p.configs.Zzq)); fillForm && fillForm(buildCfg); } catch (e) {} }
        await cap(at + ">" + nm, async () => { $(id).click(); await w(nm === "ofertă" || nm === "feronerie csv" ? 30 : 0); }); }
      await cap(at + ">dosar", () => { if (asmModules(p).length) printSheetsA3(packBuild(p, { cover: true, client: true, report: true, elev: true, asm: true, parts: false })); else PRINT_CAPTURE.push(""); });
      for (const [nm, f] of [["parcurs", fsRouteDoc], ["plan de tăiere", atDocSaw], ["cant", atDocEdge], ["vopsire", atDocPaint], ["freză", fsRouterDoc]]) await cap(at + ">" + nm, () => { PRINT_CAPTURE.push(f(p)); });
      await cap(at + ">fișa piesei", () => { const nm = Object.keys(p.configs)[0], M = nm && mModel(p, nm); PRINT_CAPTURE.push(""); if (!M || !M.ops) return;
        (M.ops.warnings || []).forEach(x => { const s = opsMsg(x); if (s !== x.k) addD(s, at + ">avertisment găurire"); if (s === x.k && x.k !== "opsShelfVsHinge") errs.push(at + " avertisment fără text: " + x.k); });
        M.ops.pieces.forEach(pc => PRINT_CAPTURE.push(partSheetSvg(M, pc, pc.operations.some(o => o.face === 5) || !pc.operations.length ? 5 : pc.operations[0].face)));
        const pc = M.ops.pieces.slice().sort((a, b) => b.operations.length - a.operations.length)[0]; if (pc) { const s0 = surf; surf = at + ">csv găurire"; partCsv(M, pc); surf = at + ">dxf"; partDxf(M, pc); surf = s0; openPartSheet(M, pc); htmlD($("partBody").innerHTML, at + ">fișa pe ecran"); closeSheets(); } });
      safe(at + ">închidere", () => { closureRender(); domD($("shClosure"), at + ">foaia de închidere"); const a = assertExportable(p); a.blocking.concat(a.warn).forEach(x => { addD(x.why, at + ">refuz"); addD(x.source, at + ">refuz"); }); });
      if (!vi) {
        await cap(at + ">proces-verbal", () => { const u = EBSite.units(p); let s = EBSite.addDefect({ mounted: { [u[0].id]: true }, check: { 1: true } }, "Zzq", "a", 1); s = EBSite.sign(s, u, "Zzq", SIG, Date.now()).site; p.site = s; PRINT_CAPTURE.push(EBSiteUI.pvHtml(p)); });
        await cap(at + ">modul client", () => { if (!Object.keys(p.configs).length) { PRINT_CAPTURE.push(""); return; } clientOpen(); if (!CM.price) throw new Error("fără preț"); htmlD($("client") ? $("client").innerHTML : "", at + ">prezentare"); CM.sig = 1; $("cmSignName").value = "Zzq"; $("cmSignOk").checked = true; cmSignOpen(); $("cmSignName").value = "Zzq"; $("cmSignOk").checked = true; CM.sig = 1; cmSignCheck(); cmSignGo(); const o = p.offers[p.offers.length - 1]; offerPrint(p, o); clientClose && clientClose(); });
        await cap(at + ">comandă agregată", async () => { sb = { from: () => ({ select: () => ({ in: async () => ({ data: [{ id: "a", title: "Zzq", state: "confirmed", snapshot: atSnapOf(p, atSnapParts(p)) }] }) }) }) }; await atAggOrder(["a"]); });
        safe(at + ">circular", () => { setView("nest"); domD($("v-nest"), at + ">debitare"); setView("summary"); domD($("v-summary"), at + ">sumar"); setView("list"); });
      }
      surf = at + ">foi"; closeSheets(); await w(0);
    }
    add0("", "");
  }
  if (PART === "all" || PART === "data") {
    matAll().forEach(m => safe("material", () => add(matLabelUI(m.label), "material")));
    Object.keys(HWDB).forEach(c => hwList(c).forEach(i => safe("feronerie " + c, () => { add(hwName(i), "feronerie " + c); if (typeof hingeSheet === "function" && c === "cern") { const h = hingeSheet(i.id, { lang: L }); if (h) html(h, "fișa balamalei"); } })));
    /* celelalte fișe și liste de feronerie: glisiere și sertare metalice, unități de colț, uși glisante, bucătărie, selector (toate fațetele și căutarea) */
    Object.values(EBSlides.SYSTEMS).filter(x => x.kind !== "drill").forEach(x => safe("fișa glisierei", () => html(EBSlides.sheetHtml(x.key, { lang: L }), "fișa glisierei")));
    EBSliding.list().forEach(x => safe("sistem glisant", () => { add(EBHwText.unitName(x, L), "sistem glisant"); (x.info || []).forEach(i => add(EBHwText.tx(i.t, L), "sistem glisant>limite")); add(EBSliding.limitsText(x, t), "sistem glisant>limite");
      ["n", "noFormula", "noN", "drawing", "track", "depth", "pocket", "unv", "only", "front", "interp", "wing", "nohinges", "overlay", "noguide", "open"].forEach(k => add(EBSliding.noteText({ k, sys: x.name, lo: 1, hi: 2, v: 3, n: 4, m: 5, h: 6, kg: 7, w: 8, len: 9, std: 10, top: 11, bottom: 12 }, t, L), "sistem glisant>avertisment")); }));
    safe("unități de colț", () => { EBCornerUI.render(); dom($("bCU"), "unități de colț"); EBCornerFit.list().forEach(u => { $("bCU").value = u.key; EBCornerUI.render(); dom($("bCUSize"), "unități de colț>mărimi"); dom($("cuHint"), "unități de colț>indicație");
      EBCornerUI.notes({ cuWarn: [{ k: "forced", u: u.name, what: "doors", from: 1, to: 2 }, { k: "unv", u: u.name }] }, null).forEach(x => add(x, "unități de colț>avertisment")); }); $("bCU").value = ""; });
    Object.values(DRAWSYS).forEach(d => safe("sistem de sertar", () => add(typeof d.n === "object" ? d.n[L] : d.n, "sistem de sertar")));
    for (const v of ["standard", "scorrevole", "angolare"]) safe("selector " + v, () => { setView("build"); $("bTipo").value = v; $("bTipo").dispatchEvent(new Event("input", { bubbles: true })); $("bTipo").dispatchEvent(new Event("change", { bubbles: true })); dom($("v-build"), "constructor " + v); if (typeof renderSlideOpts === "function") { renderSlideOpts(); dom($("bSlide"), "selector uși"); } });
    safe("catalog", () => { setView("summary"); dom($("v-summary"), "catalog"); if ($("catHwWrap")) html(EBHwUI.catalogHtml(), "catalog"); });
    /* un proiect generat în italiană și deschis în limba L: materialele, sumarul, devizul și CSV-ul se afișează în L (eticheta din proiect rămâne cheia, D-39) */
    safe("proiect din altă limbă", () => { state.lang = "it"; const G = ["basecass", "pensile", "letto", "scrivania", "armadio"].filter(k => PRESETS[k]).map(k => JSON.parse(JSON.stringify(mk(k, { drawers: 2 })))); state.lang = L; applyLang();
      const p = proj(), keep = JSON.parse(JSON.stringify(p));
      G.forEach(g => { Object.keys(p).forEach(k => delete p[k]); Object.assign(p, g); render(); dom($("v-list"), "proiect vechi>listă"); setView("summary"); dom($("v-summary"), "proiect vechi>sumar"); lines(buildCsv(p), "proiect vechi>csv"); setView("list"); });
      Object.keys(p).forEach(k => delete p[k]); Object.assign(p, keep); render(); });
    Object.keys(ACC_I18N).forEach(k => add(matLabelUI(k), "accesoriu"));
    const names = {}; Object.keys(PRESETS).forEach(k => V.forEach(v => { try { buildModule({ ...PRESETS[k], name: "Z", ...v }).pieces.forEach(x => names[x.elemento] = 1); } catch (e) {} })); Object.keys(names).forEach(n => add(elName(n), "piesă"));
  }
  if (PART === "all" || PART === "ui") {
    const NO = /del|elimin|reset|logout|signout|esci|wipe|clear|remove|btnCam|scan|lang|buy|pay|checkout|migr/i;
    safe("ui", () => mk("armadio", { doors: 2, drawers: 2 }));
    const snap = JSON.stringify(state);
    const back = () => { try { closeSheets(); document.querySelectorAll(".dlg,.dialog,.modal").forEach(e => e.classList.remove("on")); const s = JSON.parse(snap); Object.keys(s).forEach(k => { state[k] = s[k]; }); state.lang = L; } catch (e) {} };
    for (const v of ["projects", "survey", "build", "kitchen", "list", "nest", "summary"].filter(x => !SCR.length || SCR.includes(x))) {
      safe("ecran " + v, () => { setView(v); }); await w(120); vis(document.body, "ecran " + v);
      const n = $("v-" + v).querySelectorAll("button,summary,[role=button],select,[data-act]").length;
      for (let i = 0; i < Math.min(n, 260); i++) { const el = $("v-" + v).querySelectorAll("button,summary,[role=button],select,[data-act]")[i]; if (!el) continue;
        const id = (el.id || el.dataset.act || el.className || el.tagName) + "", at = `${v}/${id.slice(0, 40)}`; if (NO.test(id) || el.disabled || el.closest("#shLang")) continue;
        surf = at; if (el.tagName === "SELECT") { const opts = [...el.options].slice(0, 14).map(o => o.value), o0 = el.value; for (const o of opts) { el.value = o; try { el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true })); } catch (e) {} } vis($("v-" + v), at); el.value = o0; try { el.dispatchEvent(new Event("change", { bubbles: true })); } catch (e) {} continue; }
        try { if (el.click) el.click(); else el.dispatchEvent(new MouseEvent("click", { bubbles: true })); } catch (e) { errs.push(at + ": " + e.message); } await w(12);
        const open = document.querySelectorAll(".sheet.on,.dlg.on,[role=dialog]"); open.forEach(s => vis(s, at)); vis($("v-" + v), at); const tt = $("toast"); if (tt) vis(tt, at);
        for (const s of document.querySelectorAll(".sheet.on")) { const m = s.querySelectorAll("button,summary,select").length; for (let j = 0; j < Math.min(m, 60); j++) { const b = s.querySelectorAll("button,summary")[j]; if (!b || !s.classList.contains("on") || NO.test((b.id || "") + (b.className || "") + (b.dataset.act || ""))) continue; surf = at + ">" + (b.id || b.className || "buton").slice(0, 30); try { b.click(); } catch (e) { errs.push(surf + ": " + e.message); } if (j % 4 === 0) await w(4); vis(s, surf); } }
        surf = at; if (currentView !== v || document.querySelector(".sheet.on")) { back(); try { setView(v); } catch (e) { errs.push(at + " înapoi: " + e.message); } } }
      back();
    }
    if (window.GL3D && SCR.length) window.GL3D.render = () => {};   /* numai text: desenul 3D software ar ține minute */
    const want = x => !SCR.length || SCR.includes(x);
    /* foile care nu se deschid din clicurile de mai sus: antet, setări, cont, Pro, ajutor, atelier, unelte de proiect */
    const FOI = { set: () => $("btnSettings").click(), lang: () => $("btnLang").click(), help: () => helpOpen(), news: () => newsOpen(), account: () => { renderAccount(); openSheet("shAccount"); }, pro: () => openPro("export"), atelier: () => atOpenSheet(), pwd: () => openPwdSheet(),
      csv: () => importCsv("nume;lungime;latime;buc\nPolita;800,5;300;2\nX;abc;300;1", "a.csv"), slope: () => slSheet(), draw: () => dcSheet(), photo: () => paSheet(), coll: () => collSheet({ mode: "new" }), demo: () => demoSheet(), piece: () => openPieceEditor(proj().pieces[0].id), piece0: () => openPieceEditor(null), project: () => openProjectEditor(proj().id), project0: () => openProjectEditor(null),
      part: () => { const n = Object.keys(proj().configs)[0], M = mModel(proj(), n); openPartSheet(M, M.ops.pieces[0], 5); }, mat: () => matPickOpen("bMatBody", {}), closure: () => closureGate(() => {}), pack: () => packOpen(), jig: () => jigOpen(), saw: () => sawOpen(), def: () => defOpen(), grain: () => gsOpen(), cnc: () => { window.entOn = () => true; cncSync(); setView("cnc"); },
      stats: () => $("btnStats").click(), summary: () => $("btnSummary").click(), transp: () => $("btnTransp").click(), stock: () => $("btnStock").click(), stations: () => $("btnStations").click(), catalog: () => $("btnCatalog").click(), room: () => $("btnRoom3D").click(), advice: () => adviceSheet(), audit: () => auditSheet([]), order: () => $("orSendBtn").click(), client: () => clientOpen(), decor: () => { $("btnRoom3D").click(); EBDecorUI.open("decor"); }, vanity: () => EBVanityUI.open(), mirror: () => EBVanityUI.openMirror(), column: () => EBVanityUI.openColumn(), hwPick: () => { setView("build"); EBHwUI.open("balamale"); } };
    const walk = document.querySelector("#v-list") && (async (k, clicks) => { const at = "foaie:" + k; safe(at, FOI[k]); await w(k === "room" || k === "client" || k === "cnc" ? 700 : 60); const open = [...document.querySelectorAll(".sheet.on,.dlg.on,[role=dialog]")].filter(e => !e.checkVisibility || e.checkVisibility()); if (!open.length) vis(document.body, at); const tt = $("toast"); if (tt) vis(tt, at + ">toast");
      for (const s of open) { s.querySelectorAll("details").forEach(d => d.open = true); vis(s, at); if (!clicks) continue; const m = Math.min(90, s.querySelectorAll("button,select,summary").length); for (let j = 0; j < m; j++) { const b = s.querySelectorAll("button,select,summary")[j]; if (!b || b.disabled || !s.classList.contains("on") || NO.test((b.id || "") + (b.className || "") + (b.dataset.act || ""))) continue; surf = at + ">" + (b.id || b.className || "buton").slice(0, 30);
        try { if (b.tagName === "SELECT") { for (const o of [...b.options].slice(0, 10).map(o => o.value)) { b.value = o; b.dispatchEvent(new Event("change", { bubbles: true })); vis(s, surf); } } else b.click(); } catch (e) { errs.push(surf + ": " + e.message); } await w(3); vis(s, surf); if (tt) vis(tt, surf + ">toast"); } } back(); });
    if (want("foi")) for (const k of Object.keys(FOI)) await walk(k, 1);
    /* tipologiile: pasul de constructor, mesajele lui, distinta și foaia piesei pentru fiecare; „tip:<listă>” e tot aici */
    for (const [i, k] of Object.keys(PRESETS).entries()) { if (!want("tip") && !want("tip:" + k) && !(SCR[0] === "tip%" && i % +SCR[2] === +SCR[1])) continue;
      const at = "tip:" + k; safe(at, () => { mk(k, {}); setView("build"); presetApply({ k, name: k, cfg: PRESETS[k], user: 0 }); }); await w(150); vis($("v-build"), at); const tt = $("toast"); if (tt) vis(tt, at);
      for (let j = 0; j < 400; j++) { const el = $("v-build").querySelectorAll("select,input[type=checkbox],summary")[j]; if (!el) break; if (!el.checkVisibility() || el.disabled || NO.test(el.id) || el.id === "bTipo") continue; surf = at + ">" + (el.id || el.tagName);
        try { if (el.tagName === "SELECT") { const o0 = el.value; for (const o of [...el.options].slice(0, 8).map(o => o.value)) { el.value = o; el.dispatchEvent(new Event("change", { bubbles: true })); await w(2); vis($("v-build"), surf); } el.value = o0; el.dispatchEvent(new Event("change", { bubbles: true })); } else { el.click(); await w(2); vis($("v-build"), surf); if (el.type === "checkbox") el.click(); } } catch (e) { errs.push(surf + ": " + e.message); } }
      safe(at + ">distinta", () => { closeSheets(); setView("list"); vis($("v-list"), at + ">distinta"); }); back(); }
  }
  return { T, errs: [...new Set(errs)], DOC, FILES, seen: Object.keys(SEEN) };
};
(async () => {
  const exe = process.env.CHROME_PATH || ["/opt/pw-browsers/chromium-1194/chrome-linux/chrome", "/opt/pw-browsers/chromium"].find(p => fs.existsSync(p));
  const b = await chromium.launch({ executablePath: exe, args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
  await new Promise(r => srv.listen(0, "127.0.0.1", r)); const R = {}, q = LANGS.slice();
  const one = async () => { for (let L; (L = q.shift());) { const ctx = await b.newContext({ viewport: { width: 1280, height: 860 } });
    await ctx.addInitScript(() => { try { localStorage.setItem("ebanist_lic", JSON.stringify({ kind: "stripe", key: "comp_TESTTESTTESTTESTTESTTEST", status: "active", activated: true, checkedAt: Date.now() })); } catch (e) {} });
    const pg = await ctx.newPage(); pg.setDefaultTimeout(+(process.env.TMO || 280000)); await pg.goto(`http://127.0.0.1:${srv.address().port}/app/index.html?lang=${L}`);
    await pg.waitForFunction(() => window.MAT_LOADED === true); await pg.waitForTimeout(2000); await pg.locator("#btnIntroGo").click({ timeout: 1500 }).catch(() => {});
    const on = await pg.evaluate(L => { if (state.lang !== L) { state.lang = L; applyLang(); render(); } return state.lang; }, L); if (on !== L) throw new Error("limba nu s-a schimbat: " + L);
    try { R[L] = await pg.evaluate(IN, [PART, L, PART === "docs" ? [] : SCR, PART === "docs" ? TIP : ""]); } catch (e) { R[L] = { T: {}, errs: ["OPRIT: " + String(e).slice(0, 200)] }; } await ctx.close(); } };
  await Promise.all([one(), one(), one()]); await b.close(); srv.close();
  if (process.env.OUT) fs.writeFileSync(process.env.OUT, JSON.stringify(R));
  require("./audit-lang-report.cjs")(R, LANGS);
})();
