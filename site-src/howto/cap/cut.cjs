/* «Taie»: planul de tăiere, circularul, documentele de debitare. Vezi antetul din site-src/tools/howto-capture.cjs. */
/* documentul adevărat, cum iese la tipărire: aceeași zonă #printArea, cu stilul de tipar, micșorată cât lățimea telefonului */
const paper = async (p, zoom, pad) => {
  await p.waitForFunction(() => document.querySelector("#printArea").children.length > 0);
  await p.addStyleTag({ content: `@media print{html,body{background:#fff!important}#printArea{zoom:${zoom};padding:${pad}!important;box-sizing:border-box}.howto-tap{display:none}}` });
  await p.emulateMedia({ media: "print" }); await p.waitForTimeout(300);
  /* filmarea ia un cadru numai când ecranul se redesenează: două mișcări mici, apoi înapoi sus */
  for (const y of [0, 8, 0, 8, 0]) { await p.evaluate(y => scrollTo(0, y), y); await p.waitForTimeout(90); }
  await p.waitForTimeout(200);
};
const screen = async p => { await p.emulateMedia({ media: null }); await p.evaluate(() => { document.querySelector("#printArea").innerHTML = ""; }); };
/* foaia de verificare dinaintea PDF-ului, CSV-ului și a pachetului: bifa, apoi butonul */
const closure = async h => { await h.wait(700); await h.tap("#clOk"); await h.tap("#btnClGo"); };
const slide = async (p, h, sel, d, n = 6) => { for (let i = 0; i < n; i++) { await p.evaluate(([s, d]) => { const e = s ? document.querySelector(s) : document.scrollingElement; e.scrollBy({ top: d, behavior: "smooth" }); }, [sel, d / n]); await h.wait(260); } };
/* zona desenată cu degetul pe schema colii (fracții din lățime și înălțime) */
const drag = async (p, a, b) => {
  const r = await p.evaluate(() => { const q = document.querySelector("#defSvg").getBoundingClientRect(); return [q.left, q.top, q.width, q.height]; }), at = k => [r[0] + r[2] * k[0], r[1] + r[3] * k[1]];
  await p.mouse.move(...at(a)); await p.mouse.down();
  for (let i = 1; i <= 14; i++) { await p.mouse.move(...at([a[0] + (b[0] - a[0]) * i / 14, a[1] + (b[1] - a[1]) * i / 14])); await p.waitForTimeout(45); }
  await p.mouse.up(); await p.waitForTimeout(400);
};
/* placa cu destule piese ca să se vadă ordinea tăierilor, dar nu atât de multe încât să nu se mai citească */
const busy = p => p.evaluate(() => { const b = [...document.querySelectorAll("#nestOut .panelbox")].map(e => [e, e.querySelectorAll(".cut-i").length]).filter(x => x[1] >= 5 && x[1] <= 11).sort((a, b) => b[1] - a[1])[0]; (b ? b[0] : document.querySelector("#nestOut .panelbox")).dataset.howto = 1; });
const gsSet = async (p, h, n, ms, set) => {
  const [mat, id] = await p.evaluate(() => { const x = proj().pieces.find(x => /^frontale cassetto/i.test(x.elemento) && x.pz === 3); return [x.materiale, String(x.id)]; });
  if (set) { await h.fill("#gsMat", mat); await h.tap('#gsBody [data-gsk="pos"][data-gsv="stack"]'); await h.tap('#gsBody [data-gsk="grain"][data-gsv="v"]'); }
  for (let i = 0; i < n; i++) { await h.tap(`#gsBody [data-gsadd="${id}"]`); await h.wait(ms / 3); }
};
/* derulare lină până la placa în care se află selectorul: un salt dintr-o dată poate lipsi din filmare */
const glide = async (p, h, sel, ms) => { await p.evaluate(s => { const z = document.querySelector(s); (z.closest(".panelbox") || z).scrollIntoView({ block: "center", behavior: "smooth" }); }, sel); await h.wait(ms); };
const docs = async h => { await h.view("summary"); };

module.exports = {
  htNest: { demo: "bedroom", go: async (p, h) => { await h.view("nest"); await h.tap("#btnCuts"); await busy(p); await h.show("#nestOut [data-howto]"); },
    clip: async (p, h) => {
      await p.evaluate(() => { document.querySelector("#btnCuts").click(); scrollTo(0, 0); }); await h.wait(200);
      await h.tap("#btnCuts"); await glide(p, h, "#nestOut [data-howto]", 2300);
      await h.tap("#btnStock"); await h.fill("#stL", 2400); await h.fill("#stW", 640);
      await p.evaluate(() => { const m = matById(matIdByLabel(proj().pieces.find(x => x.lung > 500 && !/^accessorio/i.test(x.materiale)).materiale)).label, s = document.querySelector("#stMat"), o = [...s.options].find(o => o.value === m); if (!o) throw new Error("material lipsă"); s.value = m; });
      await h.tap("#btnStockAdd"); await h.wait(300); await h.view("nest"); await p.evaluate(() => scrollTo({ top: 0, behavior: "smooth" })); await h.wait(900); } },

  btnCutDays: { demo: "bedroom", go: async (p, h) => { await h.view("nest"); await h.tap("#btnCutDays"); await p.fill("#cdPer", "6"); await p.dispatchEvent("#cdPer", "change"); await h.wait(300); }, ring: '#cdBody [data-cd="go"]',
    clip: async (p, h) => { await h.view("nest"); await h.tap("#btnCutDays"); await h.wait(1300); await p.fill("#cdPer", "6"); await p.dispatchEvent("#cdPer", "change"); await h.wait(1300); await slide(p, h, "#shCutDays", 500, 6); await h.wait(600); await h.tap('#cdBody [data-cd="go"][data-n="2"]'); await h.wait(900); for (let i = 0; i < 2; i++) { await h.tap('#sawBody [data-saw="mark"]'); await h.wait(600); } } },
  btnSaw: { demo: "bedroom", go: async (p, h) => { await h.view("nest"); await h.tap("#btnSaw"); for (let i = 0; i < 3; i++) await h.tap('#sawBody [data-saw="mark"]'); }, ring: '#sawBody [data-saw="mark"]',
    clip: async (p, h) => { await h.view("nest"); await h.tap("#btnSaw"); await h.wait(1200); for (let i = 0; i < 3; i++) { await h.tap('#sawBody [data-saw="mark"]'); await h.wait(500); } } },

  btnDef: { demo: "bedroom", go: async (p, h) => { await h.view("nest"); await h.tap("#btnDef"); await h.fill("#defSheet", 2); await h.show("#defSvg"); await drag(p, [.62, .06], [.74, .2]); }, ring: "#defSvg",
    clip: async (p, h) => { await h.wait(400); await drag(p, [.62, .06], [.74, .2]); await h.tap("#defAdd"); await h.wait(500); await h.tap("#defClose"); await glide(p, h, "#nestOut .defz", 2600); } },

  /* cele trei fronturi de sertar ale biroului, unul peste altul, cu fibra verticală */
  btnGs: { demo: "bedroom", go: async (p, h) => { await h.view("nest"); await h.tap("#btnGs"); await gsSet(p, h, 3, 150, true); await h.show("#gsSvg"); }, ring: "#gsSvg",
    clip: async (p, h) => { await h.view("nest"); await h.tap("#btnGs"); await gsSet(p, h, 3, 200); await h.tap("#gsSave"); await p.evaluate(() => document.querySelector("#gsClose").click()); await h.wait(400); await glide(p, h, "#nestOut .gsmark", 2300); } },

  btnStations: { demo: "bedroom", go: async (p, h) => { await docs(h); await h.tap("#btnStations"); },
    clip: async (p, h) => { await h.view("summary"); await h.tap("#btnStations"); await h.wait(900); await slide(p, h, "#shStations", 900, 8); await h.wait(500); await h.tap('#stBody [data-fs="saw"]'); await paper(p, .46, "10mm"); await h.wait(2200); } },

  btnPdf: { demo: "bedroom", go: async (p, h) => { await docs(h); await h.tap("#btnPdf"); await closure(h); await paper(p, .46, "10mm"); },
    clip: async (p, h) => { await screen(p); await h.view("summary"); await h.tap("#btnPdf"); await closure(h); await paper(p, .46, "10mm"); await h.wait(2200); } },

  btnLabels: { demo: "bedroom", go: async (p, h) => { await docs(h); await h.tap("#btnLabels"); await paper(p, .46, "6mm"); },
    clip: async (p, h) => { await screen(p); await h.view("summary"); await h.tap("#btnLabels"); await paper(p, .46, "6mm"); await h.wait(3500); } },

  btnLabelsRoll: { demo: "bedroom", go: async (p, h) => { await docs(h); await h.tap("#btnLabelsRoll"); await paper(p, 1, "2mm"); } },

  btnLab: { demo: "bedroom", go: async (p, h) => { await docs(h); await h.show("#btnLab"); }, ring: "#btnLab" },

  btnOrder: { demo: "bedroom", go: async (p, h) => { await docs(h); await h.tap("#btnOrder"); await paper(p, .46, "10mm"); } },

  btnCsv: { demo: "bedroom", go: async (p, h) => { await docs(h); await h.show("#btnCsv"); }, ring: "#btnCsv",
    clip: async (p, h) => { await h.tap("#btnCsv"); await closure(h); await h.wait(1200); } }
};
