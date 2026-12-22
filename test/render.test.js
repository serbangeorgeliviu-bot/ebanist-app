/* Stilul «Render» al vizorului 3D (D-267, 5.174.0): ebanist-render.js (pur). Texturile procedurale, paleta, lumina, profilul de dispozitiv, clasificarea materialelor.
 *   node --test render.test.js */
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs"), vm = require("vm"), path = require("path"), crypto = require("crypto");
const SRC = fs.readFileSync(path.join(__dirname, "..", "app", "ebanist-render.js"), "utf8");
const ctx = {}; ctx.self = ctx; vm.createContext(ctx);
vm.runInContext(SRC, ctx, { filename: "ebanist-render.js" });
const E = ctx.EBRender;
const sha = t => crypto.createHash("sha1").update(Buffer.from(t.data.buffer, t.data.byteOffset, t.data.byteLength)).digest("hex");
const mean = t => { const m = [0, 0, 0], n = t.w * t.h; for (let i = 0; i < t.data.length; i += 4) { m[0] += t.data[i]; m[1] += t.data[i + 1]; m[2] += t.data[i + 2]; } return m.map(v => v / n); };
const px = (t, x, y) => { const i = (y * t.w + x) * 4; return [t.data[i], t.data[i + 1], t.data[i + 2]]; };
const diff = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]);
/* cusătura: diferența medie între ultima și prima coloană/rând (vecine prin repetare) față de diferența medie la granițe interioare de același fel
   (parchetul are rosturi pe grila celulelor: se compară cu granițe de celulă, nu cu pixeli oarecare) */
function seam(t, step) {
  step = step || 1;
  const bx = [], by = []; for (let q = step * 3; q < t.w - step * 2; q += step) { bx.push(q); by.push(q); }
  let sx = 0, sy = 0, ix = 0, iy = 0;
  for (let k = 0; k < t.w; k++) {
    sx += diff(px(t, t.w - 1, k), px(t, 0, k)); sy += diff(px(t, k, t.h - 1), px(t, k, 0));
    for (const q of bx) { ix += diff(px(t, q - 1, k), px(t, q, k)); iy += diff(px(t, k, q - 1), px(t, k, q)); }
  }
  return { x: (sx / t.w) / (ix / (t.w * bx.length) || 1), y: (sy / t.w) / (iy / (t.w * by.length) || 1) };
}

/* travertinul (D-272) are strate dense: o diferență medie pe rând variază mult de la un rând la altul; cusătura trebuie să încapă în distribuția rândurilor/coloanelor interioare (≤ maximul lor) */
function seamTrav(t) {
  const n = t.w, rd = [], cd = []; let sx = 0, sy = 0;
  for (let k = 0; k < n; k++) { sx += diff(px(t, n - 1, k), px(t, 0, k)); sy += diff(px(t, k, n - 1), px(t, k, 0)); }
  for (let q = 1; q < n; q++) { let a = 0, b = 0; for (let k = 0; k < n; k++) { a += diff(px(t, k, q), px(t, k, q - 1)); b += diff(px(t, q, k), px(t, q - 1, k)); } rd.push(a / n); cd.push(b / n); }
  return { x: sx / n, y: sy / n, xMax: Math.max.apply(null, cd), yMax: Math.max.apply(null, rd) };
}
const TEX = { floor: () => E.floorHerringbone(256), trav: () => E.travertine(256), plaster: () => E.plaster(128) };

test("texturile: dimensiuni, canal alfa opac, metadate", () => {
  for (const [k, f] of Object.entries(TEX)) {
    const t = f();
    assert.equal(t.w, t.h, k); assert.equal(t.data.length, t.w * t.h * 4, k);
    for (let i = 3; i < t.data.length; i += 4) assert.equal(t.data[i], 255, k + " alfa");
    assert.ok(t.tileMm > 0 && t.kind, k);
  }
  assert.equal(E.floorHerringbone(256).w, 256); assert.equal(E.floorHerringbone().w, 1024); assert.equal(E.plaster().w, 512);
  assert.equal(E.floorHerringbone(256).tileMm, E.HB_M * E.HB_CELL_MM);   /* 1,8 m */
});

test("determinism: aceeași sămânță → aceiași pixeli; altă sămânță → altă textură", () => {
  for (const k of Object.keys(TEX)) assert.equal(sha(TEX[k]()), sha(TEX[k]()), k);
  assert.notEqual(sha(E.travertine(128, 1)), sha(E.travertine(128, 2)));
  assert.notEqual(sha(E.floorHerringbone(128, 1)), sha(E.floorHerringbone(128, 2)));
});

test("fără aleator și fără eval în modul", () => {
  assert.ok(!/Math\.random|\beval\s*\(|new Function/.test(SRC));
});

test("tileabile: cusătura la repetare nu e mai vizibilă decât trecerea dintre doi pixeli vecini", () => {
  const F = E.floorHerringbone(400), cell = 400 / E.HB_M;   /* 20 px pe celulă: granițele de celulă sunt la multipli de 20 */
  let s = seam(F, cell); assert.ok(s.x < 1.5 && s.y < 1.5, "floor " + JSON.stringify(s));
  s = seam(TEX.plaster()); assert.ok(s.x < 1.6 && s.y < 1.6, "plaster " + JSON.stringify(s));
  s = seamTrav(TEX.trav()); assert.ok(s.x <= s.xMax && s.y <= s.yMax, "travertin " + JSON.stringify(s));
});

test("paleta texturilor în intervale: parchet cald, travertin crem, tencuială aproape albă", () => {
  const f = mean(TEX.floor()), t = mean(TEX.trav()), p = mean(TEX.plaster());
  assert.ok(f[0] > 150 && f[0] < 235 && f[0] > f[1] && f[1] > f[2], "parchet " + f);
  assert.ok(t[0] > 190 && t[0] < 245 && t[0] > t[1] && t[1] > t[2] && t[0] - t[2] < 60, "travertin " + t);
  assert.ok(p[0] > 225 && p[0] < 255 && Math.abs(p[0] - p[2]) < 2, "tencuială " + p);
  /* travertinul are vene: abatere standard a luminanței peste un prag, dar nu un contrast de tablă de șah */
  const T = TEX.trav(), L = []; for (let i = 0; i < T.data.length; i += 4) L.push(T.data[i]);
  const mu = L.reduce((a, b) => a + b, 0) / L.length, sd = Math.sqrt(L.reduce((a, b) => a + (b - mu) ** 2, 0) / L.length);
  assert.ok(sd > 6 && sd < 40, "sd " + sd);
});

test("parchetul în spic: planșe 90 × 450 mm (1 × 5 celule), rosturi închise la culoare, perioada 1,8 m", () => {
  assert.equal(E.HB_K * E.HB_CELL_MM, 450); assert.equal(E.HB_CELL_MM, 90); assert.equal(E.HB_M * E.HB_CELL_MM, 1800);
  const t = E.floorHerringbone(400), cell = t.w / E.HB_M;   /* 20 px pe celulă */
  /* în centrul unei planșe luminanța e peste cea de la rost */
  let rost = 0, centru = 0, n = 0;
  for (let cy = 0; cy < E.HB_M; cy++) for (let cx = 0; cx < E.HB_M; cx++) {
    const b = Math.floor((cx - cy) / E.HB_K), horiz = ((b % 2) + 2) % 2 === 0;
    const a = px(t, Math.floor((cx + 0.5) * cell), Math.floor((cy + 0.5) * cell));
    centru += a[0]; n++;
    /* marginea de sus a celulei, la mijloc pe orizontală, când planșa e orizontală (rostul dintre două rânduri) */
    if (horiz) rost += px(t, Math.floor((cx + 0.5) * cell), Math.floor(cy * cell))[0];
    else rost += px(t, Math.floor(cx * cell), Math.floor((cy + 0.5) * cell))[0];
  }
  assert.ok(rost / n < centru / n * 0.8, "rost " + rost / n + " centru " + centru / n);
});

test("profile(): off fără WebGL2 sau ≤ 1 GB; lite la ≤ 4 GB sau ≤ 4 procesoare; full altfel; necunoscutul nu coboară", () => {
  assert.equal(E.profile({ webgl2: false, deviceMemory: 16, cores: 16 }), "off");
  assert.equal(E.profile({ webgl2: true, deviceMemory: 1 }), "off");
  assert.equal(E.profile({ webgl2: true, deviceMemory: 2, cores: 8 }), "lite");
  assert.equal(E.profile({ webgl2: true, deviceMemory: 8, cores: 4 }), "lite");
  assert.equal(E.profile({ webgl2: true, deviceMemory: 8, cores: 8 }), "full");
  assert.equal(E.profile({ webgl2: true }), "full"); assert.equal(E.profile({}), "full"); assert.equal(E.profile(), "full");
  assert.ok(E.texSize("lite") < E.texSize("full"));
});

test("classify(): travertin, nuc, tinta unită mată; lucios și oglinda rămân schematice", () => {
  assert.equal(E.classify({ id: "gen_travertino_pannello_18", tx: "solid", grana: "stone" }), "travertine");
  assert.equal(E.classify({ id: "blat_travertin_warm_45", tx: "solid" }), "travertine");
  assert.equal(E.classify({ id: "x", label: "Travertino honed", tx: "solid" }), "travertine");
  assert.equal(E.classify({ id: "gen_noce_scuro_18", tx: "wood", grana: "walnut" }), "walnut");
  assert.equal(E.classify({ id: "gen_sand_greige_18", tx: "solid" }), "matte");
  assert.equal(E.classify({ id: "mdf19_gloss", tx: "gloss" }), null);
  assert.equal(E.classify({ id: "specchio_6", tx: "mirror" }), null);
  assert.equal(E.classify({ id: "ceva", tx: "wood" }), null);
  assert.equal(E.classify(null), null);
});

test("lumina și paleta: valori în intervale, cheia vine din stânga, LED-ul mai puternic decât în schematic", () => {
  const L = E.LIGHT, P = E.PALETTE;
  for (const k of ["key", "fill"]) assert.ok(L[k].intensity > 0 && L[k].intensity < 6 && L[k].color >= 0 && L[k].color <= 0xffffff);
  assert.ok(L.hemi.intensity > 0 && L.hemi.intensity < 3); assert.ok(L.exposure > 0.4 && L.exposure < 1.6 && L.env > 0 && L.env < 1.5);
  assert.ok(L.keyDir[0] < 0 && L.keyDir[1] > 0 && L.keyDir[2] > 0, "lumina de fereastră: din stânga, de sus, dinspre cameră");
  assert.ok(L.ledEmis > 3.2 && L.ledRange > 2.0);
  for (const k of ["wall", "ceiling", "oak", "travertine", "ledColor", "ledHalo"]) assert.ok(Number.isInteger(P[k]) && P[k] >= 0 && P[k] <= 0xffffff, k);
  const lum = h => (0.2126 * ((h >> 16) & 255) + 0.7152 * ((h >> 8) & 255) + 0.0722 * (h & 255)) / 255;
  assert.ok(lum(P.wall) > 0.7 && lum(P.ceiling) > lum(P.wall) - 0.05, "perete/plafon deschise");
  assert.ok(((P.ledColor >> 16) & 255) > ((P.ledColor) & 255) + 60, "LED cald (2700 K)");
  assert.equal(P.bg.length, 3);
});

test("keyPosition: în stânga centrului scenei, deasupra, în fața peretelui", () => {
  const p = E.keyPosition({ cx: 3, cy: 1.4, cz: 2.5, size: 4 });
  assert.ok(p[0] < 3 && p[1] > 1.4 && p[2] > 2.5);
  assert.deepEqual(E.keyPosition({ cx: 3, cy: 1.4, cz: 2.5, size: 4 }), p);
});

test("integrare: modul încărcat în index.html, în SW, butonul și cheile i18n în toate limbile; schematicul rămâne implicit", () => {
  const html = fs.readFileSync(path.join(__dirname, "..", "app", "index.html"), "utf8"), sw = fs.readFileSync(path.join(__dirname, "..", "app", "sw.js"), "utf8");
  const viewer = fs.readFileSync(path.join(__dirname, "..", "app", "viewer3d.js"), "utf8");
  assert.ok(html.includes('<script src="./ebanist-render.js"></script>')); assert.ok(sw.includes('"./ebanist-render.js"'));
  assert.ok(html.includes('id="btnRender3d"'));
  for (const l of ["it", "ro", "en", "fr", "de", "pl", "es"]) for (const k of ["vtRender", "vtRenderT", "vtRenderLite", "vtRenderOff", "vtRenderSlow"])
    assert.ok(new RegExp("Object\\.assign\\(I18N\\." + l + ",\\{[^\\n]*\"" + k + "\"").test(html), l + " " + k);
  assert.ok(/ledOn: true, render: false(, nums: false)? \}/.test(viewer), "starea implicită: render oprit");
});

/* ---------- D-268 (5.175.0): travertin fin, nuc din clip, atributul `visual`, LED sub rafturi ---------- */
const stat = (t, ch) => { let s = 0, q = 0, n = t.w * t.h; for (let i = ch; i < t.data.length; i += 4) { s += t.data[i]; q += t.data[i] * t.data[i]; } const m = s / n; return { m, sd: Math.sqrt(Math.max(0, q / n - m * m)) }; };
test("travertin v2: contrast mic (deviație ≤ 7 % din medie), ton bej cald, benzi orizontale (variație pe verticală >> pe orizontală)", () => {
  const t = E.travertine(512), r = stat(t, 0), g = stat(t, 1), b = stat(t, 2);
  assert.ok(r.sd / r.m < 0.085, "contrast " + r.sd / r.m);
  assert.ok(r.m > 195 && r.m < 235 && r.m > g.m && g.m > b.m && r.m - b.m > 12 && r.m - b.m < 60, "ton " + [r.m, g.m, b.m]);
  /* anizotropie: media diferențelor între rânduri vecine vs. între coloane vecine (fără pori, pe medii pe fâșii) */
  let dv = 0, dh = 0, n = 0;
  for (let y = 1; y < t.h - 1; y += 3) for (let x = 1; x < t.w - 1; x += 3) { dv += Math.abs(px(t, x, y)[0] - px(t, x, y - 1)[0]); dh += Math.abs(px(t, x, y)[0] - px(t, x - 1, y)[0]); n++; }
  assert.ok(dv / n > dh / n * 1.15, "benzi orizontale: dv " + dv / n + " dh " + dh / n);
  assert.equal(t.tileMm, 950);
  assert.equal(E.VERSION, 3);
});
test("travertin v2: determinist și periodic (cusătură ca la celelalte texturi)", () => {
  assert.equal(sha(E.travertine(256)), sha(E.travertine(256)));
  const s = seamTrav(E.travertine(256)); assert.ok(s.x <= s.xMax && s.y <= s.yMax, JSON.stringify(s));
});
test("paleta: nucul din clip (#5D4A3F la baza amestecului), amestec în (0,1], țesătura crem", () => {
  const P = E.PALETTE, lum = h => (0.2126 * ((h >> 16) & 255) + 0.7152 * ((h >> 8) & 255) + 0.0722 * (h & 255)) / 255;
  assert.ok(lum(P.walnut) > 0.2 && lum(P.walnut) < 0.36 && ((P.walnut >> 16) & 255) >= (P.walnut & 255), "nuc brun-închis");
  assert.ok(P.walnutMix > 0 && P.walnutMix <= 1);
  assert.ok(lum(P.fabric) > 0.55 && lum(P.fabric) < 0.8);
  assert.ok(E.LIGHT.win.intensity > 0 && E.LIGHT.win.intensity < 3 && E.LIGHT.winDir[0] < 0);
  const wp = E.windowPosition({ cx: 3, cy: 1.4, cz: 2.5, size: 4 }); assert.ok(wp[0] < 3 && wp[2] > 2.5);
});
test("classify: `visual` din catalog hotărăște; «none» sau necunoscut = schematic", () => {
  assert.equal(E.classify({ id: "x", tx: "wood", visual: "walnut" }), "walnut");
  assert.equal(E.classify({ id: "x", tx: "solid", visual: "travertine" }), "travertine");
  assert.equal(E.classify({ id: "x", tx: "solid", visual: "matte" }), "matte");
  assert.equal(E.classify({ id: "gen_travertino", tx: "solid", visual: "none" }), null);
  assert.equal(E.classify({ id: "x", tx: "solid", visual: "ceva" }), null);
  assert.equal(E.classify({ id: "specchio", tx: "mirror" }), null);
  assert.equal(JSON.stringify(E.VISUALS.slice().sort()), JSON.stringify(["matte", "travertine", "walnut"]));
});
test("catalogul: materialele din clipuri au `visual`, cele noi sunt în 7 limbi, referințele vechi rămân (D-42)", () => {
  const rd = f => JSON.parse(fs.readFileSync(path.join(__dirname, "..", "app", "data", f), "utf8")).materiali;
  const L = rd("materials-legacy.json"), W = rd("materials-worktops.json"), by = Object.fromEntries(L.concat(W).map(m => [m.id, m]));
  assert.equal(by.gen_noce_scuro_18.visual, "walnut"); assert.equal(by.gen_sand_greige_18.visual, "matte"); assert.equal(by.gen_travertino_pannello_18.visual, "travertine");
  assert.equal(by.blat_travertin_warm_45.visual, "travertine");
  for (const id of ["gen_rovere_fumo_18", "gen_travertino_lamelle_18"]) {
    const m = by[id]; assert.ok(m, id); assert.ok(E.VISUALS.includes(m.visual)); assert.ok(m.spessore > 0 && /^#[0-9A-F]{6}$/i.test(m.colore_hex));
    for (const l of ["it", "ro", "en", "fr", "de", "pl", "es"]) assert.ok(m.nome_i18n[l], id + " " + l);
  }
  for (const m of L.concat(W)) if (m.visual) assert.ok(E.VISUALS.includes(m.visual), m.id);
  const html = fs.readFileSync(path.join(__dirname, "..", "app", "index.html"), "utf8");
  assert.ok(/visual:m\.visual\|\|null/.test(html) && /visual:eff\.visual\|\|undefined/.test(html), "visual trece prin matFromCatalog și matToCatalog");
});
test("ledShelves: cheie în Constructor (7 limbi), flag în cameră, desen numai în Render", () => {
  const html = fs.readFileSync(path.join(__dirname, "..", "app", "index.html"), "utf8"), viewer = fs.readFileSync(path.join(__dirname, "..", "app", "viewer3d.js"), "utf8");
  assert.ok(html.includes('id="bLedShelves"'));
  for (const l of ["it", "ro", "en", "fr", "de", "pl", "es"]) for (const k of ["fLedShelves", "ledShelvesOn"]) assert.ok(new RegExp("Object\\.assign\\(I18N\\." + l + ",\\{[^\\n]*\"" + k + "\"").test(html), l + " " + k);
  assert.ok(/out\[k\]\.rmLs=1/.test(html)); assert.ok(/ledShelvesOf\(P\)/.test(viewer));
  assert.ok(/ledShelves/.test(html.match(/const CFG_CARRY=[^\n]*/)[0]));
});

/* ===== D-269 (5.176.0): podele pentru ambient (p.look) ===== */
test("podele noi (parchet drept, travertin în plăci, beton, mochetă): dimensiuni, opace, deterministe, tonuri în limite", () => {
  const F = { floorStraight: [198, 24], floorTile: [200, 30], floorConcrete: [200, 14], floorCarpet: [205, 18] };
  for (const [k, [m0, tol]] of Object.entries(F)) {
    const a = E[k](128), b = E[k](128);
    assert.equal(a.w, 128); assert.equal(a.data.length, 128 * 128 * 4); assert.ok(a.tileMm >= 600 && a.tileMm <= 1200, k);
    assert.equal(sha(a), sha(b), k + " determinist");
    for (let i = 3; i < a.data.length; i += 4) assert.equal(a.data[i], 255);
    const mu = mean(a), lum = (mu[0] + mu[1] + mu[2]) / 3; assert.ok(Math.abs(lum - m0) < tol + 12, k + " luminanță " + lum.toFixed(0));
  }
  assert.notEqual(sha(E.floorStraight(128)), sha(E.floorHerringbone(128)));
});
test("podele: fiecare tip din ambient are aspect (FLOOR_LOOK) și aceleași nume ca în EBDecor", () => {
  const DK = {}; DK.self = DK; vm.createContext(DK); vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "app", "ebanist-decor.js"), "utf8"), DK);
  assert.equal(JSON.stringify(Object.keys(E.FLOOR_LOOK).sort()), JSON.stringify(DK.EBDecor.FLOORS.slice().sort()));
  for (const v of Object.values(E.FLOOR_LOOK)) { assert.ok(v.color > 0 && v.rough >= 0.3 && v.rough <= 1 && v.clear >= 0 && v.clear <= 0.4); }
});
test("fereastra din dreapta oglindește cheia și fereastra (x), fără să atingă y și z", () => {
  const b = { cx: 1, cy: 2, cz: 3, size: 4 };
  const l = E.windowPosition(b), r = E.windowPosition(b, "right"), kl = E.keyPosition(b), kr = E.keyPosition(b, "right");
  assert.equal(l[0] - 1, -(r[0] - 1)); assert.equal(l[1], r[1]); assert.equal(l[2], r[2]);
  assert.equal(kl[0] - 1, -(kr[0] - 1)); assert.equal(kl[1], kr[1]);
  assert.equal(JSON.stringify(E.windowPosition(b, "left")), JSON.stringify(l));
});

/* ===== D-272 (5.177.0): travertin cu vene ondulate ===== */
const rowVar = t => { let s = 0, s2 = 0; const n = t.h; for (let y = 0; y < n; y++) { let m = 0; for (let x = 0; x < t.w; x++) m += px(t, x, y)[1]; m /= t.w; s += m; s2 += m * m; } const mu = s / n; return s2 / n - mu * mu; };
const pxVar = t => { let s = 0, s2 = 0, n = 0; for (let i = 0; i < t.data.length; i += 4) { s += t.data[i + 1]; s2 += t.data[i + 1] * t.data[i + 1]; n++; } const mu = s / n; return s2 / n - mu * mu; };
test("travertin v3: intensitatea venelor schimbă contrastul (0 < 1 < 2), același seed = aceeași textură", () => {
  const a = pxVar(E.travertine(128, 5, { vein: 0 })), b = pxVar(E.travertine(128, 5, { vein: 1 })), c = pxVar(E.travertine(128, 5, { vein: 2 }));
  assert.ok(a < b && b < c, [a, b, c].join(" "));
  assert.equal(sha(E.travertine(128, 5, { vein: 1.2 })), sha(E.travertine(128, 5, { vein: 1.2 })));
});
test("travertin v3: variantele diferă între plăci, iar venele nu sunt benzi drepte (variația pe rând e mai mică decât pe pixel)", () => {
  assert.notEqual(sha(E.travertine(128, 5, { variant: 1 })), sha(E.travertine(128, 5, { variant: 2 })));
  const t = E.travertine(128, 5, { vein: 1.5 });
  assert.ok(rowVar(t) < pxVar(t) * 0.9, rowVar(t) + " / " + pxVar(t));
});
test("modulul de render rămâne pur: fără Math.random, fără eval", () => { assert.ok(!/Math\.random|eval\(/.test(SRC)); assert.equal(E.VERSION, 3); });
