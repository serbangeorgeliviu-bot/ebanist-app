/* =====================================================================
   Ebanist — generatorul site-ului de prezentare
   ---------------------------------------------------------------------
   node site-src/build.mjs

   Citește template.html + i18n/<lang>.json + site.config.json + datele
   reale ale dulapului exemplu (data/wardrobe-pieces.json, scos din
   aplicație de tools/capture.cjs) și scrie:
       /index.html         (en, implicit)
       /ro/index.html  /it/index.html  /fr/index.html
       /sitemap.xml
   Fără dependențe: doar Node. Netlify NU rulează acest pas — fișierele
   generate se comit, iar site-ul se publică tot fără build, ca aplicația.
   Testul din test/run.js verifică că fișierele comise sunt la zi.
   ===================================================================== */
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SRC = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(SRC, "..");
const read = f => fs.readFileSync(path.join(SRC, f), "utf8");
const cfg = JSON.parse(read("site.config.json"));
const tpl = read("template.html");
const tplCase = read("case-bagno.html");
const tplPost = read("blog-post.html");
const tplPost5 = read("blog-post-5.html");
const tplPost6 = read("blog-post-6.html");
const tplBlogIdx = read("blog-index.html"), tplHow = read("howto.html"), tplFeat = read("features.html"), tplPrj = read("projects.html");
const tplGuide = read("guide.html");
/* ghiduri (SEO): site-src/guides/<slug>.json, câte o pagină per limbă din "langs"; limbile fără ghid nu primesc pagină, link sau hreflang */
const GUIDES = fs.readdirSync(path.join(SRC, "guides")).filter(f => f.endsWith(".json")).sort()
  .map(f => ({ slug: f.slice(0, -5), file: `guides/${f}`, ...JSON.parse(read(`guides/${f}`)) }))
  .sort((a, b) => b.date.localeCompare(a.date) || (a.rank ?? 99) - (b.rank ?? 99) || a.slug.localeCompare(b.slug));
const tplHelp = read("help.html");
const tplCut = read("cutlist.html");
/* pagini de serie (D-262): site-src/series/<slug>.json — unde aterizează cine vine dintr-un clip; butonul deschide un proiect demo din aplicație */
const tplSerie = read("serie.html");
const SERIES = fs.readdirSync(path.join(SRC, "series")).filter(f => f.endsWith(".json")).sort().map(f => ({ slug: f.slice(0, -5), file: `series/${f}`, ...JSON.parse(read(`series/${f}`)) }));
/* ajutorul: conținutul e al aplicației (app/ebanist-help.js), nu al site-ului — o singură sursă (D-109) */
const EBTools = new Function(fs.readFileSync(path.join(ROOT, "app/ebanist-tools.js"), "utf8") + "\nreturn globalThis.EBTools;")();
const EBHelp = new Function(fs.readFileSync(path.join(ROOT, "app/ebanist-help.js"), "utf8") + "\nreturn globalThis.EBHelp;")();
const pieces = JSON.parse(read("data/wardrobe-pieces.json"));
/* CSS-ul intră în pagină: fără cerere care blochează prima randare */
const CSS = fs.readFileSync(path.join(ROOT, "site/css/site.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s*\n\s*/g, "\n");
/* logo-ul Ebanist: același fișier ca aplicația, o singură dată în pagină (symbol) */
const LOGO_SVG = fs.readFileSync(path.join(ROOT, "app/icons/ebanist-mark.svg"), "utf8");
const LOGO = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><symbol id="ebLogo" viewBox="${LOGO_SVG.match(/viewBox="([^"]+)"/)[1]}">${LOGO_SVG.replace(/^[\s\S]*?<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "").trim()}</symbol></svg>`;
const mats = JSON.parse(fs.readFileSync(path.join(ROOT, "app/data/materials-centro-legno.json"), "utf8")).materiali;

/* prețul are o singură sursă: billing.js, același fișier ca aplicația */
const billing = fs.readFileSync(path.join(ROOT, "app/config/billing.js"), "utf8");
const PRICE_M = (billing.match(/PRICE_MONTHLY:\s*"([^"]+)"/) || [])[1] || "9 €";
const PRICE_Y = (billing.match(/PRICE_YEARLY:\s*"([^"]+)"/) || [])[1] || "79 €";
const PRICE_F = (billing.match(/PRICE_FOUNDERS:\s*"([^"]+)"/) || [])[1] || "149 €";
/* Gratuit vs Pro (4.40.0). Aceleași rânduri ca ecranul Pro din aplicație:
   "Y" inclus, "-" nu, altfel cheia textului din celulă. */
const CMP = [["r1","v1free","v1pro"],["r2","Y","Y"],["r3","Y","Y"],["r4","Y","Y"],["r13","Y","Y"],["r5","-","Y"],["r6","-","Y"],
  ["r7","-","Y"],["r8","-","Y"],["r9","-","Y"],["r10","-","Y"],["r11","-","Y"],["r14","-","Y"],["r15","-","Y"],["r12","-","Y"]];
function cmpRows(L) {
  const cell = v => v === "Y" ? '<td class="y" aria-label="✓">✓</td>' : v === "-" ? '<td class="n" aria-label="—">—</td>' : `<td class="v">${t(L, "cmp." + v)}</td>`;
  return CMP.map(([k, f, p]) => `<tr><th scope="row">${t(L, "cmp." + k)}</th>${cell(f)}${cell(p)}</tr>`).join("");
}
const appHtml = fs.readFileSync(path.join(ROOT, "app/index.html"), "utf8");
const APP_VER = (appHtml.match(/const APP_VER="([^"]+)"/) || [])[1] || "0";
/* versiunea fișierelor site-ului (?v=): crește când se schimbă /site/*, fără să atingă versiunea aplicației */
const SITE_REV = 7;
const SITE_VER = `${APP_VER}.s${SITE_REV}`;
/* intro-ul (D-110): ACELAȘI marcaj ca în aplicație, luat din app/index.html — o singură sursă */
const SPLASH = (() => { const a = appHtml.indexOf('<div id="splash"'), b = appHtml.indexOf("<script>", a);
  if (a < 0 || b < 0) throw new Error("splash lipsește din app/index.html");
  return appHtml.slice(a, b).trim().replace('<div id="splash" aria-hidden="true">', '<div id="splash" hidden aria-hidden="true">'); })();

const I18N = {};
for (const l of cfg.LANGS) I18N[l] = JSON.parse(read(`i18n/${l}.json`));
const EN = I18N.en;

const esc = s => String(s).replace(/&(?!amp;|lt;|gt;|quot;|nbsp;|#)/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
/* se repetă până nu mai e nimic de scos: o trecere poate lăsa în urmă un marcaj nou */
const scrub = (s, re) => { let a = String(s), b; do { b = a; a = a.replace(re, ""); } while (a !== b); return a; };
const strip = s => scrub(s, /<[^>]+>/g).replace(/&nbsp;/g, " ");
const pageUrl = l => cfg.SITE_URL + (l === cfg.DEFAULT_LANG ? "/" : `/${l}/`);
const home = l => (l === cfg.DEFAULT_LANG ? "/" : `/${l}/`);
/* pagina de caz (lucrare reală): aceeași adresă sub fiecare limbă */
const CASE = "case/bagno/";
const caseHome = l => home(l) + CASE;
const caseUrl = l => cfg.SITE_URL + caseHome(l);
/* capturile și etichetele paginii de caz ies din proiectul real (tools/case-capture.cjs).
   O limbă fără ele (încă) folosește imaginile din engleză; textul rămâne în limba paginii. */
/* blogul: indexul și articolul, aceeași adresă sub fiecare limbă; videoclipul există în limbile din VIDEO_LANGS, restul folosesc engleza */
const BLOG = "blog/", POST = "blog/whats-new-4-63/", POST5 = "blog/whats-new-5-78/", POST6 = "blog/whats-new-5-98/";
const blogHome = l => home(l) + BLOG, postHome = l => home(l) + POST, post5Home = l => home(l) + POST5, post6Home = l => home(l) + POST6;
const guideHome = (l, slug) => home(l) + BLOG + slug + "/", guideUrl = (l, slug) => cfg.SITE_URL + guideHome(l, slug);
const blogUrl = l => cfg.SITE_URL + blogHome(l), postUrl = l => cfg.SITE_URL + postHome(l), post5Url = l => cfg.SITE_URL + post5Home(l), post6Url = l => cfg.SITE_URL + post6Home(l);
/* pagina de ajutor: aceeași adresă sub fiecare limbă */
const HELP = "help/";
const helpHome = l => home(l) + HELP, helpUrl = l => cfg.SITE_URL + helpHome(l);
/* optimizatorul public de debitare (D-223): aceeași adresă sub fiecare limbă */
const CUT = "tools/cutting-optimizer/";
const cutHome = l => home(l) + CUT, cutUrl = l => cfg.SITE_URL + cutHome(l);
const vidLang = l => ((cfg.VIDEO_LANGS || []).includes(l) ? l : cfg.DEFAULT_LANG);
const caseAsset = l => ((cfg.CASE_ASSET_LANGS || cfg.LANGS).includes(l) ? l : cfg.DEFAULT_LANG);

function t(L, key) {
  const v = key in I18N[L] ? I18N[L][key] : EN[key];
  if (v === undefined) throw new Error(`i18n: cheie lipsă «${key}»`);
  return v;
}
const pname = (L, s) => (I18N[L].pieces || {})[s] || EN.pieces[s] || s;

/* ---------- blocuri calculate ---------- */
function cutRows(L) {
  return pieces.map((p, i) => `<tr><td>${String(i + 1).padStart(2, "0")}</td><td>${esc(pname(L, p.el))}</td><td>${p.l}</td><td>${p.w}</td><td>${p.pz}</td><td>${p.edge || "—"}</td><td class="mat">${esc(pname(L, p.mat))}</td></tr>`).join("");
}

/* eticheta 70×37: marginile cu cant sunt îngroșate, ca pe foaia aplicației */
function edgeGlyph(code) {
  const c = String(code || "");
  const L = +((c.match(/(\d)L/) || [])[1] || 0), C = +((c.match(/(\d)C/) || [])[1] || 0);
  const e = (on, d) => `<path d="${d}" class="${on ? "on" : ""}"/>`;
  return `<svg class="eg" viewBox="0 0 40 24" aria-hidden="true"><rect x="4" y="4" width="32" height="16"/>${e(L >= 1, "M4 4H36")}${e(L >= 2, "M4 20H36")}${e(C >= 1, "M4 4V20")}${e(C >= 2, "M36 4V20")}</svg>`;
}
function labels(L) {
  const rows = [];
  for (const p of pieces) for (let i = 1; i <= p.pz; i++) rows.push({ ...p, i });
  const n = rows.length;
  return rows.slice(0, 24).map((p, k) => `<div class="lbl"><span class="lp">${esc(t(L, "story.lbl.proj"))} · Armadio</span><b>${esc(pname(L, p.el))}${p.pz > 1 ? ` (${p.i}/${p.pz})` : ""}</b><strong>${p.l} × ${p.w}</strong><span class="lm">${esc(pname(L, p.mat))}</span><span class="ln">#${String(k + 1).padStart(3, "0")}/${n}</span>${edgeGlyph(p.edge)}</div>`).join("");
}

/* fișa de asamblare: latura și ușa culcate pe masă, în proiecție oblică
   (lungimea pe orizontală, lățimea spre fundal); găurile sistem 32 și cele
   5 cupe de balama la cotele din distinta aplicației. */
function assembly(L) {
  const Z = 2, S = .2 * Z, KX = .55, KY = .46;   // Z: textele rămân ≥ 12 px în unități SVG                           // u → (S,0) · v → (KX·S, −KY·S)
  const P = (u, v) => [u * S + v * KX * S, -v * KY * S];
  const f = n => n.toFixed(1);
  const side = { l: 2200, w: 600 }, door = { l: 2114, w: 495 };
  const hinges = [100, 579, 1057, 1536, 2014];
  const panel = (oy, l, w, inner, cls = "") => {
    const c = [P(0, 0), P(l, 0), P(l, w), P(0, w)].map(([x, y]) => [x, y + oy]);
    const edge = `M${f(c[0][0])} ${f(c[0][1])}L${f(c[1][0])} ${f(c[1][1])}L${f(c[1][0])} ${f(c[1][1] + 19 * S * .6)}L${f(c[0][0])} ${f(c[0][1] + 19 * S * .6)}Z`;
    return `<path class="thk" d="${edge}"/><path class="pnl ${cls}" d="M${c.map(p => f(p[0]) + " " + f(p[1])).join("L")}Z" pathLength="1"/>` +
      `<g transform="matrix(${S} 0 ${KX * S} ${-KY * S} 0 ${oy})">${inner}</g>`;
  };
  let holes = "";
  for (let u = 37 + 32 * 2; u < side.l - 64; u += 32) holes += `<circle class="h" cx="${u}" cy="37" r="7"/><circle class="h" cx="${u}" cy="${side.w - 37}" r="7"/>`;
  let cups = "";
  for (const h of hinges) cups += `<circle class="cup" cx="${h}" cy="22.5" r="17.5"/>`;
  const oyS = 175 * Z, oyD = 300 * Z;
  let g = panel(oyS, side.l, side.w, holes) + panel(oyD, door.l, door.w, cups, "door");
  /* lanțul de cote al balamalelor, sub muchia ușii */
  const yd = oyD + 26 * Z;
  g += `<path class="dl" d="M0 ${yd}H${f(door.l * S)}" pathLength="1"/>`;
  let prev = 0;
  for (const h of [0, ...hinges, door.l]) {
    const x = h * S;
    g += `<path class="dl ext" d="M${f(x)} ${oyD + 6 * Z}V${yd + 4 * Z}"/>`;
    if (h && h !== door.l) g += `<text class="dt" x="${f(x)}" y="${yd + 14 * Z}" text-anchor="middle">${h}</text>`;
    prev = h;
  }
  g += `<text class="dt" x="${f(door.l * S)}" y="${yd - 4 * Z}" text-anchor="end">${door.l}</text>`;
  /* cota lungimii laturii, deasupra */
  const ys = oyS - side.w * KY * S - 14 * Z, xs0 = P(0, side.w)[0], xs1 = P(side.l, side.w)[0];
  g += `<path class="dl" d="M${f(xs0)} ${f(ys)}H${f(xs1)}M${f(xs0)} ${f(ys - 4 * Z)}v${8 * Z}M${f(xs1)} ${f(ys - 4 * Z)}v${8 * Z}" pathLength="1"/><text class="dt" x="${f((xs0 + xs1) / 2)}" y="${f(ys - 5 * Z)}" text-anchor="middle">${side.l}</text>`;
  return `<svg class="asm" viewBox="-20 140 1120 580" role="img" aria-label="${esc(strip(t(L, "story.e.t")))}">
  ${g}
  <text class="cap" x="0" y="${oyS + 18 * Z}">${esc(t(L, "story.asm.side"))} · ${esc(t(L, "story.asm.sys"))}</text>
  <text class="cap" x="0" y="${oyD + 50 * Z}">${esc(t(L, "story.asm.door"))} · ${esc(t(L, "story.asm.cup"))}</text>
</svg>`;
}

const typeGlyphs = ["M4 2h16v20H4zM12 2v20", "M2 2h20v20H2zM12 2v20M2 12h10", "M3 8h18v12H3zM3 8l2-3h14l2 3", "M3 5h18v15H3zM3 10h18M3 15h18", "M3 4h18v10H3z", "M7 1h10v22H7zM7 12h10", "M4 2h16v20H4zM4 8h16M4 14h16", "M3 4h18v16H3zM3 9h18M3 14h18", "M2 3h12v18H2zM14 11h8v10h-8", "M2 4h20v16H2zM12 4v16M2 20h20", "M2 10h20v8H2zM6 18v2M18 18v2", "M3 10h18v10H3zM6 10V6a3 3 0 0 1 6 0", "M4 2h16v20H4zM8 6h8v12H8z", "M2 8h20M4 8v12M20 8v12M4 13h7", "M2 9h20M5 9v11M19 9v11", "M2 12h20v6H2zM2 8h5v4", "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z", "M12 5c5 0 9 3 9 7s-4 7-9 7-9-3-9-7 4-7 9-7z", "M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4z", "M4 2v20M8 2v20M12 2v20M16 2v20M20 2v20", "M3 3h18v18H3zM6 6h5v12H6zM13 6h5v12h-5z", "M4 18c0-8 4-14 10-14 4 0 6 3 6 6 0 5-6 3-6 8z"];
function types(L) {
  return t(L, "bento.types.list").map((n, i) => `<li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${typeGlyphs[i] || typeGlyphs[0]}"/></svg><span>${String(i + 1).padStart(2, "0")}</span>${esc(n)}</li>`).join("");
}
function swatches() {
  const pick = mats.filter(m => m.colore_hex && m.attivo !== false).slice(0, 12);
  return pick.map(m => `<span class="sw${m.famiglia === "legno" ? " wood" : ""}" style="--c:${m.colore_hex}"><i></i><em class="mono">${esc(m.nome)}<br>${m.spessore} mm</em></span>`).join("");
}

const DOCS = [["distinta-0", "out.d1"], ["etichete-0", "out.d2"], ["montaj-0", "out.d3"], ["montaj-1", "out.d4"], ["desen-0", "out.d5"], ["oferta-0", "out.d6"]];
function sheets(L) {
  return DOCS.map(([f, k], i) => `<button type="button" class="sheet-doc" data-i="${i}" data-full="/site/docs/${L}/${f}-1500.webp" data-cap="${esc(strip(t(L, k)))}" aria-label="${esc(strip(t(L, k)))}"><picture><source type="image/avif" srcset="/site/docs/${L}/${f}-720.avif"><img src="/site/docs/${L}/${f}-720.webp" width="720" height="1019" alt="${esc(strip(t(L, k)))}" loading="lazy"></picture><span class="mono tag">${String(i + 1).padStart(2, "0")} · ${esc(strip(t(L, k)))}</span></button>`).join("");
}

function langLinks(L, href = home, langs = cfg.LANGS) {
  return langs.map(l => `<a href="${href(l)}" hreflang="${l}" lang="${l}"${l === L ? ' aria-current="page"' : ""}>${l.toUpperCase()}</a>`).join("");
}
/* Pe telefon cele 4 coduri nu încap în antet: un singur buton cu limba
   curentă, care deschide lista cu numele întregi (D-60). */
function langPick(L, href = home, langs = cfg.LANGS) {
  const items = langs.map(l => `<a href="${href(l)}" hreflang="${l}" lang="${l}"${l === L ? ' aria-current="page"' : ""}><b class="mono">${l.toUpperCase()}</b><span>${esc(I18N[l]._name)}</span></a>`).join("");
  return `<details class="lang-pick"><summary aria-label="${esc(t(L, "nav.langLabel"))}: ${esc(I18N[L]._name)}"><span class="mono">${L.toUpperCase()}</span><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5"/></svg></summary><nav class="lang-menu" aria-label="${esc(t(L, "nav.langLabel"))}">${items}</nav></details>`;
}
function hreflang(url = pageUrl, langs = cfg.LANGS) {
  return langs.map(l => `<link rel="alternate" hreflang="${l}" href="${url(l)}">`).join("\n") + `\n<link rel="alternate" hreflang="x-default" href="${url(langs.includes(cfg.DEFAULT_LANG) ? cfg.DEFAULT_LANG : langs[0])}">`;
}
function jsonld(L) {
  const num = s => String(s).replace(/[^\d.,]/g, "").replace(",", ".");
  return JSON.stringify({
    "@context": "https://schema.org", "@type": "SoftwareApplication", name: "Ebanist",
    applicationCategory: "DesignApplication", operatingSystem: "Web, Android", url: pageUrl(L), inLanguage: L, installUrl: cfg.PLAY_URL,
    description: strip(t(L, "meta.desc")),
    offers: [
      { "@type": "Offer", name: strip(t(L, "price.free")), price: "0", priceCurrency: "EUR" },
      { "@type": "Offer", name: "Pro", price: num(PRICE_M), priceCurrency: "EUR", priceSpecification: { "@type": "UnitPriceSpecification", price: num(PRICE_M), priceCurrency: "EUR", unitCode: "MON" } },
      { "@type": "Offer", name: "Founders", price: num(PRICE_F), priceCurrency: "EUR" }
    ],
    publisher: { "@type": "Organization", name: "Domus Renov SRL", email: cfg.EMAIL, sameAs: [cfg.TIKTOK_URL, cfg.INSTAGRAM_URL, cfg.FACEBOOK_URL, cfg.PLAY_URL] }
  }).replace(/</g, "\\u003c");
}
function runtime(L) {
  const langNames = Object.fromEntries(cfg.LANGS.map(l => [l, I18N[l]._name]));
  return JSON.stringify({
    lang: L, moved: { feat: home(L) + "features/", cut: home(L) + CUT }, langs: cfg.LANGS, home: Object.fromEntries(cfg.LANGS.map(l => [l, home(l)])), langNames,
    suggest: Object.fromEntries(cfg.LANGS.map(l => [l, { text: t(l, "suggest.text"), go: t(l, "suggest.go") }])),
    yearly: t(L, "price.yearly"), pieces: t(L, "intro.pieces"), app: `${cfg.APP_URL}?lang=${L}&utm_source=site&utm_medium=web&utm_campaign=site-${L}`, ver: SITE_VER
  }).replace(/</g, "\\u003c");
}

/* ---------- pagina de caz: dulapul de baie (D-65) ----------
   Pozele sunt din șantier (site/img/case/, fără EXIF), capturile și
   etichetele ies din aplicație pe proiectul real (tools/case-capture.cjs).
   Distinta de mai jos e cea din aplicație, rând cu rând. */
const CASE_PH = { "side-step": 675 };   // restul: portret 900 × 1200
function casePhoto(L, name, key, hero) {
  const b = `/site/img/case/bagno-${name}`, h = CASE_PH[name] || 1200, alt = esc(strip(t(L, key)));
  const img = `<picture><source type="image/avif" srcset="${b}-900.avif"><img src="${b}-900.webp" width="900" height="${h}" alt="${alt}"${hero ? ' fetchpriority="high"' : ' loading="lazy"'}></picture>`;
  return hero ? `<figure class="case-fig case-hero-ph">${img}</figure>`
    : `<figure class="case-fig"><a href="${b}-1600.webp" target="_blank" rel="noopener">${img}</a><figcaption class="mono">${t(L, key)}</figcaption></figure>`;
}
function caseScreen(L, name, key) {
  const b = `/site/screens/${caseAsset(L)}/case-bagno-${name}-780`;
  return `<figure class="case-fig case-scr"><div class="scr"><picture><source type="image/avif" srcset="${b}.avif"><img src="${b}.webp" width="780" height="1688" alt="${esc(strip(t(L, key)))}" loading="lazy"></picture></div><figcaption class="mono">${t(L, key)}</figcaption></figure>`;
}
/* montajele foto (eticheta reală pusă digital pe poza panoului): marcate ca ilustrație, D-65 */
function caseLabelPhoto(L, name) {
  const b = `/site/img/case/bagno-lbl-${name}-${caseAsset(L)}`, cap = `${esc(t(L, "case.p." + name))} · ${t(L, "case.c.illus")}`;
  return `<figure class="case-fig case-illus"><a href="${b}-1050.webp" target="_blank" rel="noopener"><picture><source type="image/avif" srcset="${b}-900.avif"><img src="${b}-900.webp" width="900" height="1200" alt="${esc(strip(cap))}" loading="lazy"></picture><span class="illus-tag mono">${esc(t(L, "case.c.illus").split(/[:：]/)[0])}</span></a><figcaption class="mono">${cap}</figcaption></figure>`;
}
const CASE_ROWS = [["side", 2260, 341, 2, "✂ 600×110"], ["bottom", 832, 231, 1], ["top", 832, 341, 1], ["div", 1500, 341, 1, "✂ 581×110"],
  ["shelfF", 830, 321, 2], ["shelfR", 404, 341, 1], ["shelfR", 404, 321, 2], ["door", 1538, 433, 2, "⌀35 · 100 · 769 · 1438"],
  ["door", 717, 433, 2, "⌀35 · 100 · 617"], ["backU", 1660, 870, 1], ["backL", 870, 600, 1]];
function caseRows(L) {
  return CASE_ROWS.map(([k, l, w, q, n], i) => `<tr><td>${String(i + 1).padStart(2, "0")}</td><td>${esc(t(L, "case.p." + k))}</td><td>${l}</td><td>${w}</td><td>${q}</td><td class="mono">${n || "—"}</td></tr>`).join("");
}
function caseJsonld(L) {
  return JSON.stringify({
    "@context": "https://schema.org", "@type": "Article", headline: strip(t(L, "case.meta.title")), description: strip(t(L, "case.meta.desc")),
    inLanguage: L, url: caseUrl(L), image: `${cfg.SITE_URL}/site/og/case-bagno.jpg`, datePublished: "2026-10-06",
    author: { "@type": "Organization", name: "Domus Renov SRL" }, publisher: { "@type": "Organization", name: "Domus Renov SRL", email: cfg.EMAIL },
    about: { "@type": "SoftwareApplication", name: "Ebanist", url: pageUrl(L) }
  }).replace(/</g, "\\u003c");
}

function postJsonld(L) {
  const vl = vidLang(L), v = `${cfg.SITE_URL}/site/video/ebanist-whats-new-${vl}.mp4`;
  return JSON.stringify({
    "@context": "https://schema.org", "@type": "BlogPosting", headline: strip(t(L, "blog.meta.title")), description: strip(t(L, "blog.meta.desc")),
    inLanguage: L, url: postUrl(L), image: `${cfg.SITE_URL}/site/og/blog-whats-new.jpg`, datePublished: "2026-10-18",
    author: { "@type": "Organization", name: "Domus Renov SRL" }, publisher: { "@type": "Organization", name: "Domus Renov SRL", email: cfg.EMAIL },
    about: { "@type": "SoftwareApplication", name: "Ebanist", url: pageUrl(L) },
    video: { "@type": "VideoObject", name: strip(t(L, "blog.idx.card.t")), description: strip(t(L, "blog.idx.card.p")), uploadDate: "2026-10-18",
      thumbnailUrl: `${cfg.SITE_URL}/site/video/poster-${vl}.webp`, contentUrl: v, inLanguage: vl }
  }).replace(/</g, "\\u003c");
}
function post5Jsonld(L) {
  return JSON.stringify({
    "@context": "https://schema.org", "@type": "BlogPosting", headline: strip(t(L, "blog5.meta.title")), description: strip(t(L, "blog5.meta.desc")),
    inLanguage: L, url: post5Url(L), image: `${cfg.SITE_URL}/site/og/blog-whats-new.jpg`, datePublished: "2026-11-17",
    author: { "@type": "Organization", name: "Domus Renov SRL" }, publisher: { "@type": "Organization", name: "Domus Renov SRL", email: cfg.EMAIL },
    about: { "@type": "SoftwareApplication", name: "Ebanist", url: pageUrl(L) }
  }).replace(/</g, "\\u003c");
}
function post6Jsonld(L) {
  return JSON.stringify({
    "@context": "https://schema.org", "@type": "BlogPosting", headline: strip(t(L, "blog6.meta.title")), description: strip(t(L, "blog6.meta.desc")),
    inLanguage: L, url: post6Url(L), image: `${cfg.SITE_URL}/site/og/blog-whats-new.jpg`, datePublished: "2026-11-21",
    author: { "@type": "Organization", name: "Domus Renov SRL" }, publisher: { "@type": "Organization", name: "Domus Renov SRL", email: cfg.EMAIL },
    about: { "@type": "SoftwareApplication", name: "Ebanist", url: pageUrl(L) }
  }).replace(/</g, "\\u003c");
}
function blogJsonld(L) {
  return JSON.stringify({ "@context": "https://schema.org", "@type": "Blog", name: "Ebanist", inLanguage: L, url: blogUrl(L),
    publisher: { "@type": "Organization", name: "Domus Renov SRL" },
    blogPost: [{ "@type": "BlogPosting", headline: strip(t(L, "blog6.idx.card.t")), url: post6Url(L), datePublished: "2026-11-21" }, { "@type": "BlogPosting", headline: strip(t(L, "blog5.idx.card.t")), url: post5Url(L), datePublished: "2026-11-17" }, { "@type": "BlogPosting", headline: strip(t(L, "blog.idx.card.t")), url: postUrl(L), datePublished: "2026-10-18" }] }).replace(/</g, "\\u003c");
}

/* ---------- ajutorul ---------- */
const helpNum = i => String(i + 1).padStart(2, "0");
function helpToc(L) {
  return EBHelp.TOPICS.map(tp => `<a href="#h-${tp.id}">${esc(EBHelp.plain(EBHelp.tx(tp, L).title))}</a>`).join("") +
    `<a href="#h-faq">${esc(EBHelp.ui(L).faq)}</a>`;
}
function helpBody(L) {
  return EBHelp.TOPICS.map((tp, i) => {
    const fig = EBHelp.figure(tp, L);
    return `<section class="wrap help-sec${fig ? "" : " help-sec-1"}" id="h-${tp.id}" aria-labelledby="h-${tp.id}-t">` +
      `<div class="help-txt"><span class="mono help-n">${helpNum(i)}</span><h2 class="case-h2" id="h-${tp.id}-t">${esc(EBHelp.plain(EBHelp.tx(tp, L).title))}</h2>${EBHelp.topicBody(tp, L, { noFig: true })}</div>` +
      (fig ? `<div class="help-fig-col">${fig}</div>` : "") + `</section>`;
  }).join("\n  ");
}
const helpFaq = L => EBHelp.FAQ.map(f => `<details class="help-q"><summary>${esc(EBHelp.tx(f, L).q)}</summary>${EBHelp.faqBody(f, L)}</details>`).join("\n    ");
function helpJsonld(L) {
  const faq = EBHelp.FAQ.map(f => ({ "@type": "Question", name: EBHelp.tx(f, L).q, acceptedAnswer: { "@type": "Answer", text: EBHelp.plain(EBHelp.tx(f, L).a) } }));
  return JSON.stringify({ "@context": "https://schema.org", "@graph": [
    { "@type": "WebPage", name: strip(t(L, "help.meta.title")), description: strip(t(L, "help.meta.desc")), inLanguage: L, url: helpUrl(L), isPartOf: { "@type": "WebSite", name: "Ebanist", url: cfg.SITE_URL } },
    { "@type": "FAQPage", inLanguage: L, mainEntity: faq }] }).replace(/</g, "\\u003c");
}

function cutJsonld(L) {
  return JSON.stringify({ "@context": "https://schema.org", "@type": "WebApplication", name: strip(t(L, "cut.nav")), description: strip(t(L, "cut.desc")), inLanguage: L, url: cutUrl(L),
    applicationCategory: "DesignApplication", operatingSystem: "Any", offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" }, isPartOf: { "@type": "WebSite", name: "Ebanist", url: cfg.SITE_URL } }).replace(/</g, "\\u003c");
}

/* ---------- «How to» (D-315): site-src/howto/<categorie>.json; imaginile și clipurile din site/howto, făcute de tools/howto-capture.cjs ---------- */
const HOW = "howto/", HOWCATS = ["start", ...EBTools.ALL];
const HOWTO = Object.fromEntries(HOWCATS.map(c => { const f = path.join(SRC, "howto", c + ".json"); return [c, fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")).items : []]; }));
/* rețetele unei categorii pot fi împărțite: design-a.cjs, design-b.cjs; un ghid fără rețetă oprește construcția, altfel pagina ar ieși fără imagine */
const HOWCAP = Object.fromEntries(HOWCATS.map(c => { const d = path.join(SRC, "howto/cap"), m = Object.assign({}, ...fs.readdirSync(d).filter(f => f === c + ".cjs" || (f.startsWith(c + "-") && f.endsWith(".cjs"))).map(f => createRequire(import.meta.url)(path.join(d, f))));
  for (const x of HOWTO[c]) if (!m[x.id]) throw new Error(`ghid fără imagine: ${c}/${x.id}`); return [c, m]; }));
const howHome = (l, c = "") => home(l) + HOW + (c ? c + "/" : ""), howUrl = (l, c) => cfg.SITE_URL + howHome(l, c);
const howName = (L, c) => c === "start" ? t(L, "how.start") : EBTools.t(L, "c_" + c), howDesc = (L, c) => c === "start" ? t(L, "how.startd") : EBTools.t(L, "d_" + c);
const howIcon = c => c === "start" ? '<svg class="tl-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 21V4M5 4h13l-3 4 3 4H5"/></svg>' : EBTools.icon(c);
function howMedia(L, c, x) {
  const r = HOWCAP[c][x.id]; if (!r) return "";
  const b = `/site/howto/${L}/${x.id}`, [w, h] = r.wide ? [1280, 800] : [640, 1386], alt = esc(EBHelp.plain(x.t[L].title));
  return `<div class="help-fig-col"><figure class="hp-fig hp-fig-${r.wide ? "wide" : "phone"}">` + (r.clip
    ? `<video controls muted loop playsinline preload="none" width="${w}" height="${h}" poster="${b}.webp" aria-label="${alt}" src="${b}.mp4"></video>`
    : `<img src="${b}.webp" width="${w}" height="${h}" alt="${alt}" loading="lazy" decoding="async">`) + "</figure></div>";
}
function howItem(L, c, x) {
  const s = x.t[L], els = x.els || [], md = v => EBHelp.md(v);
  return `<section class="wrap help-sec" id="${x.id}" aria-labelledby="t-${x.id}">${els.filter(e => e !== x.id).map(e => `<span class="how-a" id="${e}"></span>`).join("")}<div class="help-txt">` +
    `<h2 class="case-h2" id="t-${x.id}">${esc(EBHelp.plain(s.title))}${x.pro ? ` <span class="how-pro">${t(L, "how.pro")}</span>` : ""}</h2><p class="hp-lead">${md(s.use)}</p><ol class="hp-steps">${s.steps.map(v => `<li>${md(v)}</li>`).join("")}</ol>` +
    (s.tip ? `<p class="hp-tip">${md(s.tip)}</p>` : "") +
    (els.length ? `<p class="how-try"><a class="btn btn-line btn-sm" href="${cfg.APP_URL}?lang=${L}&utm_source=site&utm_medium=web&utm_campaign=howto#fn=${els[0]}" data-goatcounter-click="howto-${els[0]}">${t(L, "how.try")}</a></p>` : "") +
    `</div>${howMedia(L, c, x)}</section>`;
}
function howBody(L, c) {
  const cats = HOWCATS.filter(k => HOWTO[k].length);
  if (c) return `<header class="wrap blog-hero"><p class="kicker mono"><a href="${howHome(L)}">${t(L, "how.nav")}</a></p><h1 class="case-h1 how-h">${howIcon(c)}<span>${esc(howName(L, c))}</span></h1><p class="sub">${esc(howDesc(L, c))}</p>
    <nav class="help-toc" aria-label="${esc(howName(L, c))}">${HOWTO[c].map(x => `<a href="#${x.id}">${esc(EBHelp.plain(x.t[L].title))}</a>`).join("")}</nav></header>
  ${HOWTO[c].map(x => howItem(L, c, x)).join("\n  ")}
  <nav class="wrap how-more" aria-label="${esc(t(L, "how.all"))}">${cats.filter(k => k !== c).map(k => `<a data-cat="${k}" href="${howHome(L, k)}">${howIcon(k)}<span>${esc(howName(L, k))}</span></a>`).join("")}</nav>`;
  return `<header class="wrap blog-hero"><p class="kicker mono">${t(L, "how.nav")}</p><h1 class="case-h1">${t(L, "how.h")}</h1><p class="sub">${t(L, "how.lead")}</p>
    <input class="how-q" type="search" id="howQ" autocomplete="off" placeholder="${esc(t(L, "how.search"))}" aria-label="${esc(t(L, "how.search"))}" hidden></header>
  <div class="wrap cats how-cats">${cats.map(k => `<article class="cat" data-cat="${k}"><h2>${howIcon(k)}<a href="${howHome(L, k)}">${esc(howName(L, k))}</a></h2><p class="cat-d">${esc(howDesc(L, k))}</p><ul>${HOWTO[k].map(x => `<li><a href="${howHome(L, k)}#${x.id}">${esc(EBHelp.plain(x.t[L].title))}</a></li>`).join("")}</ul></article>`).join("")}</div>
  <p class="wrap" id="howNone" role="status" hidden>${t(L, "how.none")}</p>`;
}
function howBlocks(L, c) {
  const u = l => howUrl(l, c), h = l => howHome(l, c), ti = c ? `${howName(L, c)} · ${t(L, "how.nav")} · Ebanist` : `${t(L, "how.title")}`, de = c ? `${howDesc(L, c)}. ${t(L, "how.title")}.` : t(L, "how.desc");
  return { url: u(L), hreflang: hreflang(u), langlinks: langLinks(L, h), langpick: langPick(L, h), howtitle: esc(ti), howdesc: esc(de), howbody: howBody(L, c), howcat: c ? ` data-cat="${c}"` : "", helpContactH: esc(EBHelp.ui(L).contact), og: "og-" + L + ".jpg",
    jsonld: JSON.stringify({ "@context": "https://schema.org", "@type": c ? "TechArticle" : "CollectionPage", ...(c ? { headline: ti } : { name: ti }), description: de, inLanguage: L, url: u(L), isPartOf: { "@type": "WebSite", name: "Ebanist", url: cfg.SITE_URL } }).replace(/</g, "\\u003c") };
}

/* ---------- ghiduri ---------- */
function guideBlocks(L, g) {
  const c = g[L], u = l => guideUrl(l, g.slug), h = l => guideHome(l, g.slug);
  const body = c.sections.map((x, i) => `<div class="blog-item"><span class="mono">${String(i + 1).padStart(2, "0")}</span><div><h2 class="case-h2">${esc(x.h)}</h2><p>${esc(x.p)}</p></div></div>`).join("\n      ")
    + `\n      <aside class="case-note"><h3>${esc(c.note.h)}</h3><p>${esc(c.note.p)}</p></aside>`;
  const gal = g.shots ? `<section class="wrap pj-gal">${g.shots.map((s, i) => `<figure><picture><source type="image/avif" srcset="${s}.avif"><img src="${s}.webp" width="1200" height="675" alt="${esc(c.shots[i])}" loading="lazy"></picture><figcaption class="mono">${esc(c.shots[i])}</figcaption></figure>`).join("")}</section>` : "";
  const jsonld = JSON.stringify({ "@context": "https://schema.org", "@type": "Article", headline: c.title, description: c.desc, inLanguage: L, url: u(L),
    image: `${cfg.SITE_URL}/site/og/${g.og || "blog-whats-new.jpg"}`, datePublished: g.date, dateModified: g.date,
    author: { "@type": "Organization", name: "Domus Renov SRL" }, publisher: { "@type": "Organization", name: "Domus Renov SRL", email: cfg.EMAIL },
    mainEntityOfPage: u(L) }).replace(/</g, "\\u003c");
  return { url: u(L), hreflang: hreflang(u, g.langs), langlinks: langLinks(L, h, g.langs), langpick: langPick(L, h, g.langs), jsonld,
    gtitle: esc(c.title), gdesc: esc(c.desc), gkicker: esc(c.kicker), gh: c.h, glead: esc(c.lead), gdate: esc(c.date), gdateiso: g.date, gbody: body,
    gcta: esc(c.cta), gctaBtn: esc(c.ctaBtn), gmedia: guideMedia(L, g), ggal: gal,
    gctaUrl: g.demo ? demoUrl(L, g.demo, g.slug) : `${cfg.APP_URL}?lang=${L}&utm_source=site&utm_medium=web&utm_campaign=site-${L}` };
}
/* poza (sau videoclipul) din capul articolului; imaginile sunt fișiere din /site/img, fără extensie în JSON (AVIF + WebP) */
function guidePic(g, c, lazy = true) {
  return `<picture><source type="image/avif" srcset="${g.cover}.avif"><img src="${g.cover}.webp" width="${g.coverW}" height="${g.coverH}" alt="${esc(c.alt || "")}"${lazy ? ' loading="lazy"' : ""}></picture>`;
}
/* înainte/după (D-296): două imagini din același proiect, aceeași cameră; mânerul e un <input range> (tastatură), tragerea o face site/js/compare.js.
   Fără JavaScript rămâne împărțit la jumătate. Etichetele stau pe limba articolului. */
function compare(L, g, c, lazy = true, sizes = "(max-width:900px) 100vw, 1100px") {
  const pic = (s, alt) => `<picture><source type="image/avif" srcset="${s}-800.avif 800w, ${s}-1600.avif 1600w" sizes="${sizes}"><img src="${s}-1600.webp" srcset="${s}-800.webp 800w, ${s}-1600.webp 1600w" sizes="${sizes}" width="1600" height="900" alt="${esc(alt)}"${lazy ? ' loading="lazy"' : ""} draggable="false"></picture>`;
  return `<div class="ba" data-ba>${pic(g.pair[0], c.alt || "")}<div class="ba-b">${pic(g.pair[1], "")}</div>
      <span class="ba-t ba-ta mono" aria-hidden="true">${esc(c.pa)}</span><span class="ba-t ba-tb mono" aria-hidden="true">${esc(c.pb)}</span>
      <input class="ba-r" type="range" min="0" max="100" value="50" step="1" aria-label="${esc(c.pa)} / ${esc(c.pb)} — ${t(L, "pj.drag")}"><span class="ba-h" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M9 6l-6 6 6 6M15 6l6 6-6 6"/></svg></span></div>`;
}
const demoUrl = (L, id, slug) => `${cfg.APP_URL}?lang=${L}&demo=${id}&utm_source=site&utm_medium=web&utm_campaign=${slug}`;
/* ultimele proiecte: articolele cu "project": true, cele mai noi primele */
const PROJECTS = GUIDES.filter(g => g.project);
function projectRows(L, lazy = true, max = 3) {
  return PROJECTS.slice(0, max).map(g => { const c = g[L];
    return `<article class="pj">
      ${compare(L, g, c, lazy, "(max-width:900px) 100vw, 800px")}
      <div class="pj-c"><p class="mono pj-k">${esc(c.kicker)}</p><h3 class="pj-h"><a href="${guideHome(L, g.slug)}" data-goatcounter-click="project-${g.slug}">${c.h}</a></h3><p class="pj-p">${esc(c.lead)}</p>
        ${factList(c)}
        <p class="pj-a"><a class="btn btn-laser btn-sm" href="${guideHome(L, g.slug)}" data-goatcounter-click="project-btn-${g.slug}">${t(L, "pj.read")} <span aria-hidden="true">→</span></a>${g.demo ? `<a class="btn btn-line btn-sm" href="${demoUrl(L, g.demo, g.slug)}" data-goatcounter-click="project-3d-${g.slug}">${t(L, "pj.open3d")}</a>` : ""}</p></div>
    </article>`; }).join("\n    ");
}
const factList = c => `<dl class="pj-f">${c.facts.map(([n, l]) => `<div><dt>${esc(l)}</dt><dd>${esc(n)}</dd></div>`).join("")}</dl>`;
function guideMedia(L, g) {
  const c = g[L];
  if (g.pair) return `<figure class="wrap blog-hero-img is-ba">${compare(L, g, c, false)}<figcaption class="mono">${esc(c.cap)}</figcaption>${factList(c)}</figure>`;
  if (g.video) return `<figure class="wrap blog-hero-img is-vid"><video controls autoplay muted loop playsinline preload="metadata" poster="${g.video.poster}" aria-label="${esc(c.alt || c.title)}"><source src="${g.video.src}" type="video/mp4"></video>${c.cap ? `<figcaption class="mono">${esc(c.cap)}</figcaption>` : ""}</figure>`;
  if (g.cover) return `<figure class="wrap blog-hero-img">${guidePic(g, c, false)}${c.cap ? `<figcaption class="mono">${esc(c.cap)}</figcaption>` : ""}</figure>`;
  return "";
}
/* D-313: aceleași șase categorii ca în aplicație (nume, descriere, iconiță din app/ebanist-tools.js); textele funcțiilor sunt cele din news.* */
const CAT_NEWS = { measure: [9], design: [8, 5], hw: [2, 7, 3, 4], cut: [6], client: [1], site: [10] };
const catCards = L => EBTools.CATS.map(c => `<article class="cat rv" data-cat="${c}"><h3>${EBTools.icon(c)}<span>${esc(EBTools.t(L, "c_" + c))}</span></h3><p class="cat-d">${esc(EBTools.t(L, "d_" + c))}</p>
        ${CAT_NEWS[c].map(n => `<details><summary>${t(L, `news.${n}.t`)}</summary><p>${t(L, `news.${n}.d`)}</p></details>`).join("")}</article>`).join("\n      ");
/* prima pagină (D-316): categoriile ca plăci mici, fiecare spre ghidurile ei; pagina «Funcții» ține textele lungi */
const catTiles = L => EBTools.CATS.map(c => `<a class="cat-t rv" data-cat="${c}" href="${howHome(L, c)}" data-goatcounter-click="home-cat-${c}">${EBTools.icon(c)}<b>${esc(EBTools.t(L, "c_" + c))}</b><span>${esc(EBTools.t(L, "d_" + c))}</span></a>`).join("");
const FEAT = "features/", featHome = l => home(l) + FEAT, featUrl = l => cfg.SITE_URL + featHome(l);
/* pagina «Proiecte» (D-318): proiectele cu articol, camerele Calma și demo-urile; numele vin din aplicație, cifrele din instantaneele verificate în teste */
const PRJ = "projects/", prjHome = l => home(l) + PRJ, prjUrl = l => cfg.SITE_URL + prjHome(l);
const PRJ_CALMA = [["bucatarie", "calma-kitchen-day-1600", 1600, 900], ["living", "calma-living-evening-1600", 1600, 900], ["sufragerie", "calma-dining-1200"], ["birou", "calma-office-1200"], ["hol", "calma-hall-1200"], ["spalatorie", "calma-laundry-1200"]];
const jsn = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), "utf8")), PRJ_G = { calma: jsn("test/golden/calma.json"), demo: jsn("test/golden/showcase.json") };
const PRJ_N = Object.fromEntries(jsn("app/demo/calma-materica.json").projects.map(p => [p.room.id, p.room.names]));
const DEMO_T = new Function(fs.readFileSync(path.join(ROOT, "app/ebanist-demo-i18n.js"), "utf8") + "\nreturn DEMO_I18N;")();
const prjCard = (L, id, demo, img, w, h, name, desc, g) => `
      <a class="prj-c rv" href="${demoUrl(L, demo, "projects-" + id)}" data-goatcounter-click="projects-${id}"><picture><source type="image/avif" srcset="/site/img/projects/${img}.avif"><img src="/site/img/projects/${img}.webp" width="${w}" height="${h}" alt="" loading="lazy"></picture>
        <h3>${esc(name)}</h3>${desc ? `<p>${esc(desc)}</p>` : ""}<p class="mono prj-n">${t(L, "prj.n").replace("{b}", g.bodies).replace("{p}", g.panelPieces)}</p><span class="mono blog-read">${t(L, "prj.open")} →</span></a>`;
const prjRooms = L => PRJ_CALMA.map(([id, img, w = 1200, h = 675]) => prjCard(L, "calma-" + id, "calma", img, w, h, PRJ_N[id][L], "", PRJ_G.calma[id])).join("");
const prjDemos = L => ["kitchen", "living", "bedroom"].map(id => prjCard(L, id, id, `demo-${id}-1200`, 1200, 750, DEMO_T[L]["demoN_" + id], DEMO_T[L]["demoD_" + id], PRJ_G.demo[id])).join("");
/* articol fără fotografie: desen simplu pe tema lui, nu o poză care ar promite altceva */
const ART = {
  "avoid-melamine-chipping": ["cut", '<rect x="20" y="96" width="280" height="22" rx="2"/><path d="M20 104h280" opacity=".5"/><circle cx="160" cy="92" r="52"/><circle cx="160" cy="92" r="9"/><path d="M160 40l7-9 5 11M212 92l9 7-11 5M108 92l-9-7 11-5M197 55l11-1-4 11M123 55l-1-11 11 4"/>'],
  "cut-list-software": ["cut", '<rect x="40" y="30" width="240" height="140" rx="3"/><path d="M130 30v140M130 100h150M205 30v70M130 135h95M225 100v70M40 120h90"/><path d="M232 142l42 22M232 164l42-22" opacity=".45"/>'],
  "furniture-quote-calculator": ["client", '<rect x="96" y="22" width="128" height="156" rx="10"/><rect x="112" y="38" width="96" height="32" rx="4"/><path d="M196 47a11 11 0 1 0 0 14M176 51h13M176 57h11"/><path d="M118 90h14M153 90h14M188 90h14M118 116h14M153 116h14M188 116h14M118 142h14M153 142h14M188 142h14" stroke-width="9"/>'],
  "panel-labels-edge-banding": ["cut", '<path d="M44 44h176l56 56-56 56H44z"/><circle cx="238" cy="100" r="8"/><path d="M62 66h30v30H62zM70 74h14v14H70zM104 66h10M104 80h22M116 92h10M62 108h12M84 108h8M100 108h26M62 124h30M104 124h12"/><path d="M146 74h52M146 92h40M146 126h52" stroke-width="6"/>'],
  news: ["design", '<path d="M160 26 92 60v80l68 34 68-34V60z"/><path d="m92 60 68 34 68-34M160 94v80"/><path d="M252 34v24M240 46h24M66 132v18M57 141h18"/>']
};
const artPic = k => { const [c, d] = ART[k] || ART.news; return `<figure class="blog-thumb blog-art" data-cat="${c}" aria-hidden="true"><svg viewBox="0 0 320 200" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${d}</svg></figure>`; };
const blogKind = g => /^whats-new/.test(g.slug) ? "news" : "guide";
function guideCards(L) {
  return GUIDES.filter(g => !g.project && g.langs.includes(L)).map(g => g.cover
    ? `<a class="blog-card blog-card-img" data-kind="${blogKind(g)}" href="${guideHome(L, g.slug)}" data-goatcounter-click="blog-guide-${g.slug}">
      <figure class="blog-thumb">${guidePic(g, { alt: "" })}</figure>
      <div><p class="mono">${esc(g[L].date)}</p><h2 class="case-h2">${esc(g[L].title)}</h2><p>${esc(g[L].desc)}</p><span class="mono blog-read">${t(L, "blog.idx.read")} →</span></div>
    </a>`
    : `<a class="blog-card blog-card-img" data-kind="${blogKind(g)}" href="${guideHome(L, g.slug)}" data-goatcounter-click="blog-guide-${g.slug}">
      ${artPic(g.slug)}
      <div><p class="mono">${esc(g[L].date)}</p><h2 class="case-h2">${esc(g[L].title)}</h2><p>${esc(g[L].desc)}</p><span class="mono blog-read">${t(L, "blog.idx.read")} →</span></div>
    </a>`).join("\n    ");
}
/* prima pagină: ultimele 3 articole cu poză; limba fără articol primește versiunea din engleză (cu lang="en") */
function blogTeaser(L) {
  return GUIDES.filter(g => g.cover && !g.project).slice(0, 3).map(g => {
    const own = g.langs.includes(L), l = own ? L : cfg.DEFAULT_LANG, c = g[l];
    return `<a class="btease-card rv" href="${guideHome(l, g.slug)}"${own ? "" : ` hreflang="${l}" lang="${l}"`} data-goatcounter-click="teaser-${g.slug}">
      <figure class="blog-thumb">${guidePic(g, { alt: "" })}</figure>
      <div><p class="mono">${esc(c.date)}</p><h3>${esc(c.title)}</h3><p>${esc(c.desc)}</p></div>
    </a>`;
  }).join("\n      ");
}

/* ---------- pagini de serie ---------- */
const serieHome = (l, slug) => `${l === cfg.DEFAULT_LANG ? "" : "/" + l}/serie/${slug}/`;
const serieUrl = (l, slug) => cfg.SITE_URL + serieHome(l, slug);
function serieBlocks(L, g) {
  const c = g[L], u = l => serieUrl(l, g.slug), h = l => serieHome(l, g.slug);
  const v = g.video && (g.video[L] || g.video.default);
  const body = c.points.map((x, i) => `<div class="blog-item"><span class="mono">${String(i + 1).padStart(2, "0")}</span><div><h2 class="case-h2">${esc(x.h)}</h2><p>${esc(x.p)}</p></div></div>`).join("\n      ");
  const jsonld = JSON.stringify({ "@context": "https://schema.org", "@type": "WebPage", name: c.title, description: c.desc, inLanguage: L, url: u(L), isPartOf: { "@type": "WebSite", name: "Ebanist", url: cfg.SITE_URL } }).replace(/</g, "\\u003c");
  return { url: u(L), hreflang: hreflang(u), langlinks: langLinks(L, h), langpick: langPick(L, h), jsonld,
    stitle: esc(c.title), sdesc: esc(c.desc), skicker: esc(c.kicker), sh: esc(c.h), slead: esc(c.lead), sbody: body,
    sbtn: esc(c.btn), snote: esc(c.note), sotherBtn: esc(c.blank), scta: esc(c.cta),
    sdemo: `${cfg.APP_URL}?lang=${L}&demo=${g.demo}&utm_source=site&utm_medium=web&utm_campaign=${g.slug}`,
    sapp: `${cfg.APP_URL}?lang=${L}&utm_source=site&utm_medium=web&utm_campaign=${g.slug}`,
    svideo: g.pair ? `<figure class="wrap blog-hero-img is-ba">${compare(L, g, c, false)}</figure>` : `<figure class="wrap blog-hero-img is-vid"><video controls autoplay muted loop playsinline preload="metadata" poster="${v.poster}" aria-label="${esc(c.h)}"><source src="${v.src}" type="video/mp4"></video></figure>` };
}

/* ---------- randare ---------- */
const ICO_IG = "<svg class=\"soc-ico\" viewBox=\"0 0 24 24\" aria-hidden=\"true\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3.5\" y=\"3.5\" width=\"17\" height=\"17\" rx=\"5\"/><circle cx=\"12\" cy=\"12\" r=\"4\"/><circle cx=\"17.3\" cy=\"6.7\" r=\".6\" fill=\"currentColor\"/></svg>", ICO_FB = "<svg class=\"soc-ico\" viewBox=\"0 0 24 24\" aria-hidden=\"true\" fill=\"currentColor\"><path d=\"M13.6 21v-7.6h2.6l.4-3.1h-3V8.4c0-.9.3-1.5 1.6-1.5h1.6V4.2c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1v2.1H7.7v3.1h2.7V21z\"/></svg>";
function render(L, tplSrc = tpl, mode = null) {
  const guide = typeof mode === "string" && mode.startsWith("guide:") ? GUIDES.find(g => g.slug === mode.slice(6)) : null;
  const isCase = mode === true || mode === "case";
  const blocks = {
    css: CSS, icoIg: ICO_IG, icoFb: ICO_FB, logo: LOGO, splash: SPLASH, lang: L, caseAssetLang: caseAsset(L), url: pageUrl(L), play: `${cfg.PLAY_URL}&hl=${L}&referrer=utm_source%3Debanist-site%26utm_medium%3Dweb%26utm_campaign%3Dsite-${L}`, home: home(L), app: `${cfg.APP_URL}?lang=${L}&utm_source=site&utm_medium=web&utm_campaign=site-${L}`, ver: SITE_VER,
    hreflang: hreflang(), langlinks: langLinks(L), langpick: langPick(L), jsonld: jsonld(L), runtime: runtime(L),
    cutrows: cutRows(L), labels: labels(L), assembly: assembly(L), types: types(L), swatches: swatches(),
    sheets: sheets(L), cats: catCards(L), catTiles: catTiles(L), featIdx: featHome(L), prjIdx: prjHome(L), projectsAll: projectRows(L, false, 99), prjRooms: prjRooms(L), prjDemos: prjDemos(L), artNews: artPic("news"), caseUrl: caseHome(L), caserows: caseRows(L), priceMonthly: esc(PRICE_M), blogIdx: blogHome(L), helpIdx: helpHome(L), howIdx: howHome(L), cutIdx: cutHome(L), postUrl: postHome(L), post5Url: post5Home(L), post6Url: post6Home(L), video: `/site/video/ebanist-whats-new-${vidLang(L)}.mp4`, poster: `/site/video/poster-${vidLang(L)}.webp`, og: "blog-whats-new.jpg", guidecards: guideCards(L), blogteaser: blogTeaser(L), projects: projectRows(L), projectsTop: projectRows(L, false), priceFounders: esc(PRICE_F), cmp: cmpRows(L), yearly: esc(t(L, "price.yearly").replace("{y}", PRICE_Y))
  };
  if (isCase) Object.assign(blocks, { url: caseUrl(L), hreflang: hreflang(caseUrl), langlinks: langLinks(L, caseHome), langpick: langPick(L, caseHome), jsonld: caseJsonld(L) });
  if (mode === "post") Object.assign(blocks, { url: postUrl(L), hreflang: hreflang(postUrl), langlinks: langLinks(L, postHome), langpick: langPick(L, postHome), jsonld: postJsonld(L) });
  if (mode === "post6") Object.assign(blocks, { url: post6Url(L), hreflang: hreflang(post6Url), langlinks: langLinks(L, post6Home), langpick: langPick(L, post6Home), jsonld: post6Jsonld(L) });
  if (mode === "post5") Object.assign(blocks, { url: post5Url(L), hreflang: hreflang(post5Url), langlinks: langLinks(L, post5Home), langpick: langPick(L, post5Home), jsonld: post5Jsonld(L) });
  if (mode === "help") Object.assign(blocks, { url: helpUrl(L), hreflang: hreflang(helpUrl), langlinks: langLinks(L, helpHome), langpick: langPick(L, helpHome), jsonld: helpJsonld(L), helptoc: helpToc(L), helpbody: helpBody(L), helpfaq: helpFaq(L),
    helpTopicsH: esc(EBHelp.ui(L).topics), helpFaqH: esc(EBHelp.ui(L).faq), helpContactH: esc(EBHelp.ui(L).contact), og: "og-" + L + ".jpg" });
  if (mode === "cut") Object.assign(blocks, { url: cutUrl(L), hreflang: hreflang(cutUrl), langlinks: langLinks(L, cutHome), langpick: langPick(L, cutHome), jsonld: cutJsonld(L), og: "og-" + L + ".jpg" });
  if (mode === "feat") Object.assign(blocks, { url: featUrl(L), hreflang: hreflang(featUrl), langlinks: langLinks(L, featHome), langpick: langPick(L, featHome), og: "og-" + L + ".jpg",
    jsonld: JSON.stringify({ "@context": "https://schema.org", "@type": "WebPage", name: strip(t(L, "feat.title")), description: strip(t(L, "feat.desc")), inLanguage: L, url: featUrl(L), isPartOf: { "@type": "WebSite", name: "Ebanist", url: cfg.SITE_URL } }).replace(/</g, "\\u003c") });
  if (typeof mode === "string" && mode.startsWith("how:")) Object.assign(blocks, howBlocks(L, mode.slice(4)));
  if (guide) Object.assign(blocks, guideBlocks(L, guide), { og: guide.og || "blog-whats-new.jpg" });
  const serie = typeof mode === "string" && mode.startsWith("serie:") ? SERIES.find(g => g.slug === mode.slice(6)) : null;
  if (serie) Object.assign(blocks, serieBlocks(L, serie), { og: "og-" + L + ".jpg" });
  if (mode === "prj") Object.assign(blocks, { url: prjUrl(L), hreflang: hreflang(prjUrl), langlinks: langLinks(L, prjHome), langpick: langPick(L, prjHome), og: "og-" + L + ".jpg",
    jsonld: JSON.stringify({ "@context": "https://schema.org", "@type": "CollectionPage", name: strip(t(L, "prj.title")), description: strip(t(L, "prj.desc")), inLanguage: L, url: prjUrl(L), isPartOf: { "@type": "WebSite", name: "Ebanist", url: cfg.SITE_URL } }).replace(/</g, "\\u003c") });
  if (mode === "blogIdx") Object.assign(blocks, { url: blogUrl(L), hreflang: hreflang(blogUrl), langlinks: langLinks(L, blogHome), langpick: langPick(L, blogHome), jsonld: blogJsonld(L) });
  return stripHtmlComments(tplSrc.replace(/\{\{([@a-zA-Z0-9_.:-]+)\}\}/g, (m, key, off, src) => {
    let v;
    if (key.startsWith("@ph:")) { const [, n, k, h] = key.split(":"); v = casePhoto(L, n, k, h === "hero"); }
    else if (key.startsWith("@lbl:")) v = caseLabelPhoto(L, key.split(":")[1]);
    else if (key.startsWith("@scr:")) { const [, n, k] = key.split(":"); v = caseScreen(L, n, k); }
    else if (key.startsWith("@cfg.")) v = cfg[key.slice(5)];
    else if (key.startsWith("@")) v = blocks[key.slice(1)];
    else v = t(L, key);
    if (v === undefined) throw new Error(`template: «${key}» nedefinit`);
    /* într-un atribut: fără etichete, cu ghilimele scăpate */
    const before = src.slice(0, off), inTag = before.lastIndexOf("<") > before.lastIndexOf(">");
    const inComment = before.lastIndexOf("<!--") > before.lastIndexOf("-->");
    if (inTag && !inComment && !key.startsWith("@")) return esc(strip(v));
    return String(v);
  }));
}
/* comentariile din șabloane (în română, pentru noi) nu se publică */
function stripHtmlComments(h) { return scrub(h, /<!--(?!\s*GENERAT)[\s\S]*?-->\s*?\n?/g); }

/* OUT_DIR: testul generează într-un dosar temporar și compară cu ce e comis */
const OUT = process.env.OUT_DIR ? path.resolve(process.env.OUT_DIR) : ROOT;
for (const L of cfg.LANGS) {
  const out = L === cfg.DEFAULT_LANG ? path.join(OUT, "index.html") : path.join(OUT, L, "index.html");
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, render(L));
  console.log("✓", path.relative(OUT, out));
  const outCase = path.join(OUT, caseHome(L).slice(1), "index.html");
  fs.mkdirSync(path.dirname(outCase), { recursive: true });
  fs.writeFileSync(outCase, render(L, tplCase, true));
  console.log("✓", path.relative(OUT, outCase));
  for (const g of GUIDES.filter(g => g.langs.includes(L))) {
    const o = path.join(OUT, guideHome(L, g.slug).slice(1), "index.html");
    fs.mkdirSync(path.dirname(o), { recursive: true });
    fs.writeFileSync(o, render(L, tplGuide, "guide:" + g.slug));
    console.log("✓", path.relative(OUT, o));
  }
  for (const g of SERIES) {
    const o = path.join(OUT, serieHome(L, g.slug).slice(1), "index.html");
    fs.mkdirSync(path.dirname(o), { recursive: true });
    fs.writeFileSync(o, render(L, tplSerie, "serie:" + g.slug));
    console.log("✓", path.relative(OUT, o));
  }
  for (const [dir, src, md] of [[blogHome(L), tplBlogIdx, "blogIdx"], [postHome(L), tplPost, "post"], [post5Home(L), tplPost5, "post5"], [post6Home(L), tplPost6, "post6"], [helpHome(L), tplHelp, "help"], [cutHome(L), tplCut, "cut"],
    [featHome(L), tplFeat, "feat"], [prjHome(L), tplPrj, "prj"], [howHome(L), tplHow, "how:"], ...HOWCATS.filter(c => HOWTO[c].length).map(c => [howHome(L, c), tplHow, "how:" + c])]) {
    const o = path.join(OUT, dir.slice(1), "index.html");
    fs.mkdirSync(path.dirname(o), { recursive: true });
    fs.writeFileSync(o, render(L, src, md));
    console.log("✓", path.relative(OUT, o));
  }
}

/* sitemap: paginile de prezentare cu alternativele lor + paginile legale */
const today = new Date().toISOString().slice(0, 10);
/* lastmod = data ultimei modificări a surselor (git); fișierele modificate și necomise primesc data de azi */
import { execSync } from "node:child_process";
const lmod = files => {
  let best = "";
  for (const f of files) {
    const rel = path.relative(ROOT, path.join(SRC, f));
    try {
      const dirty = execSync(`git status --porcelain -- "${rel}"`, { cwd: ROOT }).toString().trim();
      const d = dirty ? today : execSync(`git log -1 --format=%cs -- "${rel}"`, { cwd: ROOT }).toString().trim();
      if (d > best) best = d;
    } catch { return today; }
  }
  return best || today;
};
const LMI = cfg.LANGS.map(l => `i18n/${l}.json`);
const LM = { home: lmod(["template.html", ...LMI]), cse: lmod(["case-bagno.html", ...LMI]), help: lmod(["help.html", ...LMI]), cut: lmod(["cutlist.html", ...LMI]), blog: lmod(["blog-index.html", ...LMI, ...GUIDES.map(g => g.file)]), post: lmod(["blog-post.html", ...LMI]), post5: lmod(["blog-post-5.html", ...LMI]), post6: lmod(["blog-post-6.html", ...LMI]), legal: lmod(["template.html"]) };
const xdef = u => `\n    <xhtml:link rel="alternate" hreflang="x-default" href="${u}"/>`;
const alts = cfg.LANGS.map(l => `    <xhtml:link rel="alternate" hreflang="${l}" href="${pageUrl(l)}"/>`).join("\n") + xdef(pageUrl(cfg.DEFAULT_LANG));
const urls = cfg.LANGS.map(l => `  <url><loc>${pageUrl(l)}</loc><lastmod>${LM.home}</lastmod><priority>${l === cfg.DEFAULT_LANG ? "1.0" : "0.9"}</priority>\n${alts}\n  </url>`);
const caseAlts = cfg.LANGS.map(l => `    <xhtml:link rel="alternate" hreflang="${l}" href="${caseUrl(l)}"/>`).join("\n") + xdef(caseUrl(cfg.DEFAULT_LANG));
for (const l of cfg.LANGS) urls.push(`  <url><loc>${caseUrl(l)}</loc><lastmod>${LM.cse}</lastmod><priority>0.7</priority>\n${caseAlts}\n  </url>`);
const blogAlts = cfg.LANGS.map(l => `    <xhtml:link rel="alternate" hreflang="${l}" href="${blogUrl(l)}"/>`).join("\n") + xdef(blogUrl(cfg.DEFAULT_LANG));
const postAlts = cfg.LANGS.map(l => `    <xhtml:link rel="alternate" hreflang="${l}" href="${postUrl(l)}"/>`).join("\n") + xdef(postUrl(cfg.DEFAULT_LANG));
const post5Alts = cfg.LANGS.map(l => `    <xhtml:link rel="alternate" hreflang="${l}" href="${post5Url(l)}"/>`).join("\n") + xdef(post5Url(cfg.DEFAULT_LANG));
const post6Alts = cfg.LANGS.map(l => `    <xhtml:link rel="alternate" hreflang="${l}" href="${post6Url(l)}"/>`).join("\n") + xdef(post6Url(cfg.DEFAULT_LANG));
const helpAlts = cfg.LANGS.map(l => `    <xhtml:link rel="alternate" hreflang="${l}" href="${helpUrl(l)}"/>`).join("\n") + xdef(helpUrl(cfg.DEFAULT_LANG));
const cutAlts = cfg.LANGS.map(l => `    <xhtml:link rel="alternate" hreflang="${l}" href="${cutUrl(l)}"/>`).join("\n") + xdef(cutUrl(cfg.DEFAULT_LANG));
for (const l of cfg.LANGS) urls.push(`  <url><loc>${cutUrl(l)}</loc><lastmod>${LM.cut}</lastmod><priority>0.7</priority>\n${cutAlts}\n  </url>`);
for (const l of cfg.LANGS) urls.push(`  <url><loc>${helpUrl(l)}</loc><lastmod>${LM.help}</lastmod><priority>0.7</priority>\n${helpAlts}\n  </url>`);
for (const l of cfg.LANGS) urls.push(`  <url><loc>${featUrl(l)}</loc><lastmod>${lmod(["features.html", ...LMI])}</lastmod><priority>0.8</priority>\n${cfg.LANGS.map(x => `    <xhtml:link rel="alternate" hreflang="${x}" href="${featUrl(x)}"/>`).join("\n") + xdef(featUrl(cfg.DEFAULT_LANG))}\n  </url>`);
for (const l of cfg.LANGS) urls.push(`  <url><loc>${prjUrl(l)}</loc><lastmod>${lmod(["projects.html", ...LMI])}</lastmod><priority>0.8</priority>\n${cfg.LANGS.map(x => `    <xhtml:link rel="alternate" hreflang="${x}" href="${prjUrl(x)}"/>`).join("\n") + xdef(prjUrl(cfg.DEFAULT_LANG))}\n  </url>`);
for (const c of ["", ...HOWCATS.filter(c => HOWTO[c].length)]) {
  const m = lmod(["howto.html", ...(c ? [`howto/${c}.json`] : HOWCATS.filter(k => HOWTO[k].length).map(k => `howto/${k}.json`))]), a = cfg.LANGS.map(l => `    <xhtml:link rel="alternate" hreflang="${l}" href="${howUrl(l, c)}"/>`).join("\n") + xdef(howUrl(cfg.DEFAULT_LANG, c));
  for (const l of cfg.LANGS) urls.push(`  <url><loc>${howUrl(l, c)}</loc><lastmod>${m}</lastmod><priority>0.8</priority>\n${a}\n  </url>`);
}
for (const l of cfg.LANGS) urls.push(`  <url><loc>${blogUrl(l)}</loc><lastmod>${LM.blog}</lastmod><priority>0.6</priority>\n${blogAlts}\n  </url>`);
for (const l of cfg.LANGS) urls.push(`  <url><loc>${postUrl(l)}</loc><lastmod>${LM.post}</lastmod><priority>0.7</priority>\n${postAlts}\n  </url>`);
for (const l of cfg.LANGS) urls.push(`  <url><loc>${post5Url(l)}</loc><lastmod>${LM.post5}</lastmod><priority>0.7</priority>\n${post5Alts}\n  </url>`);
for (const l of cfg.LANGS) urls.push(`  <url><loc>${post6Url(l)}</loc><lastmod>${LM.post6}</lastmod><priority>0.7</priority>\n${post6Alts}\n  </url>`);
for (const g of GUIDES) {
  const gl = lmod(["guide.html", g.file]), ga = g.langs.map(l => `    <xhtml:link rel="alternate" hreflang="${l}" href="${guideUrl(l, g.slug)}"/>`).join("\n") + xdef(guideUrl(g.langs.includes(cfg.DEFAULT_LANG) ? cfg.DEFAULT_LANG : g.langs[0], g.slug));
  for (const l of g.langs) urls.push(`  <url><loc>${guideUrl(l, g.slug)}</loc><lastmod>${gl}</lastmod><priority>0.8</priority>\n${ga}\n  </url>`);
}
for (const g of SERIES) {
  const sl = lmod(["serie.html", g.file]), sa = cfg.LANGS.map(l => `    <xhtml:link rel="alternate" hreflang="${l}" href="${serieUrl(l, g.slug)}"/>`).join("\n") + xdef(serieUrl(cfg.DEFAULT_LANG, g.slug));
  for (const l of cfg.LANGS) urls.push(`  <url><loc>${serieUrl(l, g.slug)}</loc><lastmod>${sl}</lastmod><priority>0.7</priority>\n${sa}\n  </url>`);
}
for (const [p, pr] of [["/app/", "0.8"], ["/privacy.html", "0.3"], ["/stergere-cont.html", "0.3"], ["/termeni.html", "0.3"], ["/rambursare.html", "0.3"]])
  urls.push(`  <url><loc>${cfg.SITE_URL}${p}</loc><lastmod>${LM.legal}</lastmod><priority>${pr}</priority></url>`);
fs.writeFileSync(path.join(OUT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join("\n")}\n</urlset>\n`);
console.log("✓ sitemap.xml");
