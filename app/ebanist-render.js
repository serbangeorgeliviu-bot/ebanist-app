/* Ebanist — stilul de randare «Render» (D-267). Partea PURĂ: fără DOM, fără three.js, fără eval, fără aleator (hash cu semințe fixe).
 *
 * Vizorul 3D e schematic (culori de aplicație, podea cu dale, pereți netezi). «Render» e DOAR un stil de desen: aceeași geometrie, aceleași cote, aceeași distinctă;
 * se schimbă culorile, texturile, lumina și felul în care luminează LED-ul. Același proiect → același aspect, bit cu bit (semințe fixe).
 *
 * Aici stau lucrurile care se pot verifica fără GPU:
 *   - generatoarele de texturi procedurale, ca pixeli RGBA (`{w,h,data}`), fără fișiere externe, TILEABILE (fără cusătură la repetare):
 *       floorHerringbone — parchet de stejar în spic (planșe 90 × 450 mm, deci o repetare = 1,8 × 1,8 m);
 *       travertine       — travertin cu vene orizontale (strate ondulate, pori, nori de ton);
 *       plaster          — tencuială fină, ca factor de luminanță în jurul lui 1 (și hartă de relief);
 *   - paleta (culori de bază, eșantionate din cadrele clipurilor Veo ale seriei «Calma Materica», deci estimări, nu mostre) și parametrii luminii;
 *   - `classify(info)`: ce fel de material din catalog e (travertin, nuc, tinta unită mată) → cum se desenează în Render;
 *   - `profile(env)`: „full” | „lite” | „off” după dispozitiv (memorie, procesoare, WebGL2): pe telefoane slabe stilul se simplifică sau nu pornește.
 * Mărimile sunt în milimetri acolo unde au unitate; texturile sunt periodice pe `tileMm`.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.EBRender = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var VERSION = 3;

  /* ------------------------------------------------------------------ zgomot determinist, periodic */
  function hash(ix, iy, seed) {                     /* 32 de biți → [0,1) */
    var h = (Math.imul(ix | 0, 374761393) + Math.imul(iy | 0, 668265263) + Math.imul(seed | 0, 2147483647)) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  }
  function fade(t) { return t * t * t * (t * (t * 6 - 15) + 10); }
  /* zgomot de valori cu perioada `px × py` celule: nx(x, y) = nx(x + px, y) */
  function vnoise(x, y, px, py, seed) {
    var xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    var x0 = ((xi % px) + px) % px, x1 = (x0 + 1) % px, y0 = ((yi % py) + py) % py, y1 = (y0 + 1) % py;
    var a = hash(x0, y0, seed), b = hash(x1, y0, seed), c = hash(x0, y1, seed), d = hash(x1, y1, seed);
    var u = fade(xf), v = fade(yf);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  /* fbm periodic pe [0,1)²: `fx`,`fy` = celule pe tile la prima octavă (întregi); întoarce ~[0,1] */
  function fbm(u, v, fx, fy, oct, seed) {
    var s = 0, amp = 0.5, norm = 0;
    for (var o = 0; o < oct; o++) {
      var px = fx << o, py = fy << o;
      s += amp * vnoise(u * px, v * py, px, py, seed + o * 101); norm += amp; amp *= 0.5;
    }
    return s / norm;
  }
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function mix(a, b, t) { return a + (b - a) * t; }
  function smooth(a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function px8(x) { return x < 0 ? 0 : x > 255 ? 255 : Math.round(x); }

  /* ------------------------------------------------------------------ paleta (hex 0xRRGGBB, estimări din clipurile Veo) */
  var PALETTE = {
    wall:        0xddd7cb,   /* perete și plafon: alb cald, ușor mat */
    ceiling:     0xf0ebe0,
    oak:         0xa89272,   /* stejar deschis, tonul de bază al parchetului (texturii i se aplică fibra) */
    travertine:  0xd8cab3,   /* travertin honed, ton cald */
    walnut:      0x5d4a3f,   /* nucul din clipuri (cadrul A, eșantion) — baza către care se trage orice lemn închis din catalog */
    walnutMix:   0.85,       /* cât din culoarea catalogului se înlocuiește cu nucul din clip (restul rămâne culoarea materialului) */
    walnutTint:  0.86,
    walnutSat:   0.60,
    matteTint:   0.80,       /* tinta unită mată (sand-greige): luminozitate și saturație față de catalog */
    matteSat:    0.70,
    greigeRough: 0.88,       /* sand-greige: mat */
    fabric:      0xa99f8d,   /* perna băncii: țesătură crem */
    ledColor:    0xffb267,   /* LED 2700 K */
    ledHalo:     0xffa957,
    bg:          [0xf1ece2, 0xe4ddd0, 0xcfc6b6]   /* fundal fără cameră: de sus în jos */
  };

  /* ------------------------------------------------------------------ lumina (intensități în unitățile three.js ale vizorului) */
  var LIGHT = {
    key:      { color: 0xffe3c2, intensity: 1.9 },    /* lumina ferestrei din stânga: caldă, joasă */
    hemi:     { sky: 0xfff3e2, ground: 0xb7a58d, intensity: 0.92 },
    fill:     { color: 0xffe6cc, intensity: 0.28 },
    exposure: 0.8,
    env:      0.5,
    /* direcția cheii față de centrul scenei, în multipli de „size” (x spre dreapta, y în sus, z spre cameră): vine din STÂNGA, la ~25° peste orizont */
    keyDir:   [-1.7, 0.95, 1.25],
    win:      { color: 0xffeedd, intensity: 1.2, angle: 0.95, penumbra: 1 },   /* lumina ferestrei laterale: SpotLight fără umbre, decay 0 (D-268) */
    winDir:   [-1.9, 0.35, 0.55],
    ledLight: 0.55,           /* factor peste intensitatea luminilor punctuale ale LED-urilor (schematic: 1) */
    ledGlow:  1.0,           /* opacitatea haloului aditiv */
    ledEmis:  6.0,           /* emisivul benzii aprinse (schematic: 3,2) */
    ledRange: 2.8            /* raza luminii punctuale, în metri (schematic: 2,0) */
  };
  /* D-275: gradarea «cinematică» (p.look.grade = "cine"), opțională: lumină de ambianță mai joasă și mai caldă, cheie mai puternică,
     nuc mai închis, travertin cu vene mai apăsate, LED-uri mai vizibile. Fără câmp, valorile de mai sus rămân neschimbate. */
  var LIGHT_CINE = {
    key:      { color: 0xffe0bb, intensity: 1.7 },
    hemi:     { sky: 0xfff0de, ground: 0x98846b, intensity: 0.62 },
    fill:     { color: 0xffe2c2, intensity: 0.24 },
    exposure: 0.76,
    env:      0.36,
    keyDir:   LIGHT.keyDir,
    win:      { color: 0xffe4c6, intensity: 1.35, angle: 0.95, penumbra: 1 },
    winDir:   LIGHT.winDir,
    ledLight: 1.25,
    ledGlow:  1.25,
    ledEmis:  9.0,
    ledRange: 2.8,
    ledColor: 0xffc691,
    ledBead:  9,              /* înălțimea desenată a benzii, mm (altfel 1) */
    ledHaloMm: 190,           /* lățimea haloului pe fața de dedesubt, mm (altfel 70) */
    ledSetback: 90,           /* cât se retrage banda de sus față de poziția din model, mm */
    wallWash: 0.8,           /* opacitatea luminii de pe perete sub banda de sub corp (altfel nu se desenează) */
    vignette: 0.34
  };
  var CINE = { walnut: 0x554437, walnutMix: 0.93, veinBold: 1.2 };

  /* ------------------------------------------------------------------ dispozitiv */
  /* env: { webgl2:bool, deviceMemory:GB|null, cores:int|null, mobile:bool }.
     off  = nu pornește (fără WebGL2, sau ≤ 1 GB);
     lite = texturi 512 (în loc de 768), umbre 1024, fără relief fin (≤ 4 GB sau ≤ 4 procesoare);
     full = restul. Valorile necunoscute (null) nu coboară profilul. */
  function profile(env) {
    env = env || {};
    if (env.webgl2 === false) return "off";
    var m = env.deviceMemory, c = env.cores;
    if (typeof m === "number" && m <= 1) return "off";
    if ((typeof m === "number" && m <= 4) || (typeof c === "number" && c <= 4)) return "lite";
    return "full";
  }
  function texSize(prof) { return prof === "lite" ? 512 : 768; }

  /* ------------------------------------------------------------------ catalog → fel de material */
  var VISUALS = ["travertine", "walnut", "matte"];
  /* info = intrarea din matById: { id, label, c:"#rrggbb", tx:"solid"|"wood"|"gloss"|"mirror", grana }. Întoarce un fel sau null (= se desenează ca în schematic). */
  function classify(info) {
    if (!info) return null;
    var id = String(info.id || ""), lab = String(info.label || info.nome || "");
    /* D-268: atributul `visual` din catalog (D-42) hotărăște singur; «none» = se desenează ca în schematic */
    if (info.visual) return VISUALS.indexOf(info.visual) >= 0 ? info.visual : null;
    if (info.tx === "gloss" || info.tx === "mirror") return null;
    if (info.grana === "stone" || /travert/i.test(id) || /travert/i.test(lab)) return "travertine";
    if (info.grana === "walnut" || /noce|nuc|walnut|noyer|nussb|orzech|nogal/i.test(id + " " + lab)) return "walnut";
    if (info.tx === "solid" || !info.tx) return "matte";
    return null;
  }

  /* ------------------------------------------------------------------ texturi */
  function blank(n) { return { w: n, h: n, data: new Uint8ClampedArray(n * n * 4) }; }
  function rgb(hex) { return [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255]; }
  /* câmp de zgomot periodic pe o grilă n × n (calculat o dată, apoi citit bilinear: texturile se generează în zeci de ms, nu în secunde) */
  function field(n, fx, fy, oct, seed) {
    var F = new Float32Array(n * n);
    for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) F[y * n + x] = fbm(x / n, y / n, fx, fy, oct, seed);
    return F;
  }
  function fget(F, n, u, v) {                      /* u,v în [0,1), periodic */
    var x = u * n, y = v * n, xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    var x0, x1, y0, y1;
    if ((n & (n - 1)) === 0) { var mk = n - 1; x0 = xi & mk; x1 = (x0 + 1) & mk; y0 = yi & mk; y1 = (y0 + 1) & mk; }   /* n putere a lui 2: mască în loc de modulo */
    else { x0 = ((xi % n) + n) % n; x1 = (x0 + 1) % n; y0 = ((yi % n) + n) % n; y1 = (y0 + 1) % n; }
    var a = F[y0 * n + x0], b = F[y0 * n + x1], c = F[y1 * n + x0], d = F[y1 * n + x1];
    return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf;
  }

  /* Parchet în spic. Celule de 90 mm; planșă = 1 × 5 celule (90 × 450 mm). Pe o diagonală (d = x − y) benzile de lățime 5 alternează orizontal / vertical;
     perioada e 20 de celule (1,8 m) în x și y, deci textura se repetă fără cusătură. Textura e albedo (culoarea finală o înmulțește materialul cu `oak`).
     Fibra vine din 8 variante de planșă (450 × 90 mm), alese după id-ul planșei. */
  var HB_K = 5, HB_M = 20, HB_CELL_MM = 90, HB_VAR = 8;
  function plankGrain(gw, gh, seed) {              /* gw = de-a lungul, gh = peste; factor ~[0,1] */
    var G = new Float32Array(gw * gh);
    for (var y = 0; y < gh; y++) for (var x = 0; x < gw; x++) {
      var u = x / gw, v = y / gh;
      var base = fbm(u, v, 3, 14, 3, seed);                              /* fibre lungi */
      var ring = 0.5 + 0.5 * Math.sin(2 * Math.PI * (v * 5 + fbm(u, v, 2, 3, 2, seed + 4) * 1.6));   /* inele de creștere, line fină */
      var pore = hash(x, y, seed + 9) > 0.965 ? 1 : 0;
      G[y * gw + x] = clamp(base * 0.6 + ring * 0.28 + 0.12 - pore * 0.22, 0, 1);
    }
    return G;
  }
  function floorHerringbone(size, seed) {
    size = size || 1024; seed = seed == null ? 17 : seed;
    var T = blank(size), d = T.data, M = HB_M, K = HB_K, cell = size / M;
    var gw = Math.max(64, Math.round(cell * K)), gh = Math.max(16, Math.round(cell)), GR = [];
    for (var q = 0; q < HB_VAR; q++) GR.push(plankGrain(gw, gh, seed + q * 13));
    for (var py = 0; py < size; py++) {
      for (var pxl = 0; pxl < size; pxl++) {
        var gx = pxl / cell, gy = py / cell, cx = Math.floor(gx), cy = Math.floor(gy);
        var b = Math.floor((cx - cy) / K), horiz = (((b % 2) + 2) % 2) === 0;
        var nb = M / K, bb = ((b % nb) + nb) % nb, pid = horiz ? ((cy % M) + M) % M : ((cx % M) + M) % M;
        var r1 = hash(pid, bb, seed + (horiz ? 0 : 7)), r2 = hash(pid, bb, seed + 31 + (horiz ? 0 : 7));
        /* poziția în planșă: along = de-a lungul (0..K celule), across = peste (0..1 celulă) */
        var along, across;
        if (horiz) { along = gx - (cy + b * K); across = gy - cy; }
        else { along = gy - (cx - b * K - K + 1); across = gx - cx; }
        along = clamp(along, 0, K); across = clamp(across, 0, 1);
        var G = GR[Math.floor(r2 * HB_VAR) % HB_VAR];
        var gi = Math.min(gh - 1, Math.floor(across * gh)) * gw + Math.min(gw - 1, Math.floor(along / K * gw));
        var fib = G[gi];
        var tone = 0.87 + (r1 - 0.5) * 0.12 + (fib - 0.5) * 0.24;
        var warm = 0.03 + (r2 - 0.5) * 0.04;
        /* rostul: linie închisă în jurul planșei, teșitură luminoasă pe muchie */
        var em = Math.min(Math.min(along, K - along), Math.min(across, 1 - across));
        var joint = 1 - smooth(0.0, 0.05, em);
        var bevel = smooth(0.04, 0.09, em) * (1 - smooth(0.09, 0.15, em));
        var lum = tone * (1 - 0.45 * joint) * (1 + 0.05 * bevel);
        var i = (py * size + pxl) * 4;
        d[i] = px8(255 * lum * (1 + warm)); d[i + 1] = px8(255 * lum * (1 + warm * 0.2)); d[i + 2] = px8(255 * lum * (1 - warm * 0.9)); d[i + 3] = 255;
      }
    }
    return { w: size, h: size, data: d, tileMm: M * HB_CELL_MM, kind: "oak-herringbone" };
  }


  /* Podele pentru ambient (D-269): parchet drept, travertin în plăci, beton, mochetă. Toate periodice, deterministe (hash cu seed fix), tonuri neutre
     (culoarea se aplică în vizor ca multiplicator, ca la spic). `tileMm` = latura repetiției, în mm. */
  function floorStraight(size, seed) {
    size = size || 1024; seed = seed == null ? 23 : seed;
    var T = blank(size), d = T.data, rows = 8, rh = size / rows, gw = Math.max(64, Math.round(size / 2)), gh = Math.max(16, Math.round(rh)), GR = [];
    for (var q = 0; q < 6; q++) GR.push(plankGrain(gw, gh, seed + q * 11));
    for (var py = 0; py < size; py++) {
      var row = Math.floor(py / rh), across = (py - row * rh) / rh, off = hash(row, 3, seed) * 0.5;
      for (var pxl = 0; pxl < size; pxl++) {
        var u = pxl / size + off; u -= Math.floor(u);
        var pl = Math.floor(u * 2), along = u * 2 - pl;               /* două planșe pe rând și pe repetiție */
        var r1 = hash(row, pl, seed + 5), r2 = hash(row, pl, seed + 17);
        var G = GR[Math.floor(r2 * 6) % 6], fib = G[Math.min(gh - 1, Math.floor(across * gh)) * gw + Math.min(gw - 1, Math.floor(along * gw))];
        var tone = 0.87 + (r1 - 0.5) * 0.12 + (fib - 0.5) * 0.24, warm = 0.03 + (r2 - 0.5) * 0.04;
        var em = Math.min(Math.min(along * 0.5, (1 - along) * 0.5) * 2 * 0.08, Math.min(across, 1 - across));
        var joint = 1 - smooth(0.0, 0.05, Math.min(Math.min(across, 1 - across), Math.min(along, 1 - along) * 0.2));
        var lum = tone * (1 - 0.45 * joint);
        var i = (py * size + pxl) * 4;
        d[i] = px8(255 * lum * (1 + warm)); d[i + 1] = px8(255 * lum * (1 + warm * 0.2)); d[i + 2] = px8(255 * lum * (1 - warm * 0.9)); d[i + 3] = 255;
      }
    }
    return { w: size, h: size, data: d, tileMm: 960, kind: "oak-straight" };
  }
  function floorTile(size, seed) {
    var T = travertine(size, seed == null ? 41 : seed), d = T.data, n = size, half = n / 2, jw = Math.max(2, Math.round(n / 300));
    for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) {
      var dx = Math.min(x % half, half - (x % half)), dy = Math.min(y % half, half - (y % half));
      var j = 1 - smooth(0, jw, Math.min(dx, dy)); if (j <= 0) continue;
      var i = (y * n + x) * 4, k = 1 - 0.38 * j; d[i] = px8(d[i] * k); d[i + 1] = px8(d[i + 1] * k); d[i + 2] = px8(d[i + 2] * k);
      var k2 = hash(Math.floor(x / half), Math.floor(y / half), 9) * 0.06; d[i] = px8(d[i] * (1 + k2)); d[i + 1] = px8(d[i + 1] * (1 + k2)); d[i + 2] = px8(d[i + 2] * (1 + k2));
    }
    T.tileMm = 1000; T.kind = "travertine-tile"; return T;
  }
  /* D-294: dale în șah, alb cald și negru, 2 × 2 dale pe textură (dala de 300 mm e estimată, nu de catalog); vizorul o pune în diagonală */
  function floorChecker(size, seed) {
    size = size || 512; seed = seed == null ? 71 : seed;
    var T = blank(size), d = T.data, h = size / 2, F = field(size, 6, 6, 3, seed), jw = Math.max(1, size / 340);
    for (var y = 0; y < size; y++) for (var x = 0; x < size; x++) {
      var i = (y * size + x) * 4, dark = (Math.floor(x / h) + Math.floor(y / h)) % 2, c = fget(F, size, x / size, y / size) - 0.5;
      var e = Math.min(x % h, h - (x % h), y % h, h - (y % h)), v = e < jw ? 128 : dark ? 40 + c * 26 : 226 + c * 22;
      d[i] = px8(v); d[i + 1] = px8(v * 0.98); d[i + 2] = px8(v * 0.945); d[i + 3] = 255;
    }
    return { w: size, h: size, data: d, tileMm: 600, kind: "checker" };
  }
  function floorConcrete(size, seed) {
    size = size || 1024; seed = seed == null ? 51 : seed;
    var T = blank(size), d = T.data, F1 = field(size, 4, 4, 4, seed), F2 = field(size, 24, 24, 2, seed + 3);
    for (var y = 0; y < size; y++) for (var x = 0; x < size; x++) {
      var u = x / size, v = y / size, c = fget(F1, size, u, v), f = fget(F2, size, u, v), pore = hash(x, y, seed + 9) > 0.992 ? 0.1 : 0;
      var lum = 0.78 + (c - 0.5) * 0.16 + (f - 0.5) * 0.06 - pore, i = (y * size + x) * 4;
      d[i] = px8(255 * lum * 1.01); d[i + 1] = px8(255 * lum); d[i + 2] = px8(255 * lum * 0.97); d[i + 3] = 255;
    }
    return { w: size, h: size, data: d, tileMm: 1200, kind: "concrete" };
  }
  function floorCarpet(size, seed) {
    size = size || 512; seed = seed == null ? 61 : seed;
    var T = blank(size), d = T.data, F = field(size, 6, 6, 3, seed);
    for (var y = 0; y < size; y++) for (var x = 0; x < size; x++) {
      var fib = hash(x, y, seed), cl = fget(F, size, x / size, y / size);
      var lum = 0.8 + (fib - 0.5) * 0.2 + (cl - 0.5) * 0.08, i = (y * size + x) * 4;
      d[i] = px8(255 * lum); d[i + 1] = px8(255 * lum * 0.985); d[i + 2] = px8(255 * lum * 0.95); d[i + 3] = 255;
    }
    return { w: size, h: size, data: d, tileMm: 600, kind: "carpet" };
  }
  /* culoarea de bază (multiplicator) și rugozitatea fiecărui tip de podea, în vizor */
  var FLOOR_LOOK = {
    herring:  { color: 0xa89272, rough: 0.46, clear: 0.22 },
    straight: { color: 0xa89272, rough: 0.5,  clear: 0.18 },
    tile:     { color: 0xf1ebe0, rough: 0.34, clear: 0.3 },
    checker:  { color: 0xffffff, rough: 0.3,  clear: 0.35 },
    concrete: { color: 0xd9d4cb, rough: 0.55, clear: 0.1 },
    carpet:   { color: 0xb9b0a0, rough: 0.97, clear: 0 }
  };

  /* Travertin (v3, D-272): ca în clipurile Veo — strate orizontale cu VINATURĂ ONDULATĂ, organică: liniile de venă curg în valuri lungi (deformarea domeniului cu zgomot periodic
     de frecvență joasă + una medie), se subțiază, se îngroașă și dispar, iar între ele tonul trece lin de la crem la bej-cald, cu benzi mai închise și mai deschise; pori alungiți
     pe direcția stratului. Contrastul rămâne mic (travertin honed, nu marmură). `opt.vein` (0…2, implicit 1) = intensitatea vinaturii: 0 = aproape uni, 2 = foarte marcat;
     `opt.variant` schimbă desenul (aceeași intensitate), ca plăcile vecine să nu fie copii. Perioada în v e număr întreg de strate → periodic fără cusătură. Albedo ~ #d4c6ad. */
  function travertine(size, seed, opt) {
    size = size || 1024; seed = seed == null ? 23 : seed; opt = opt || {};
    var vein = clamp(opt.vein == null ? 1 : +opt.vein, 0, 2); if (!(vein === vein)) vein = 1;
    seed += ((opt.variant | 0) * 1013);
    var bold = opt.bold > 0 ? +opt.bold : 1;              /* D-275: venele mai apăsate în gradarea «cinematică» (1 = textura de dinainte) */
    var T = blank(size), d = T.data, N = 128, F1 = 13, F2 = 31, F3 = 79;   /* strate mari, medii, fine pe tile */
    var warpA = field(N, 2, 2, 3, seed), warpB = field(N, 2, 4, 2, seed + 3), warpC = field(N, 3, 9, 2, seed + 7),
        maskA = field(N, 3, 2, 3, seed + 11), maskB = field(N, 5, 3, 2, seed + 13), maskC = field(N, 4, 4, 2, seed + 17),
        cloudF = field(N, 2, 3, 3, seed + 19), tintF = field(N, 2, 2, 2, seed + 29), grain = field(N, 32, 8, 2, seed + 31);
    var base = rgb(0xd7cbb8), warm = rgb(0xc6b38f), lite = rgb(0xe2d9c7), dark = rgb(0x9c8666), pore = rgb(0x9a8a70);
    var tb1 = new Float32Array(F1), tb2 = new Float32Array(F2), PQ = 150, PS = F2 * 5, pt = new Float32Array(PQ * PS), nz = new Float32Array(256 * 256), j;
    for (j = 0; j < F1; j++) tb1[j] = hash(j, 1, seed + 43);
    for (j = 0; j < F2; j++) tb2[j] = hash(j, 2, seed + 43);
    for (j = 0; j < pt.length; j++) pt[j] = hash(j % PQ, (j / PQ) | 0, seed + 77);
    for (j = 0; j < nz.length; j++) nz[j] = hash(j & 255, j >> 8, seed + 3);
    function band(tb, F, s) {                              /* ton pe strat, interpolat lin între strate vecine, periodic în F */
      var k = Math.floor(s), f = s - k, a = tb[((k % F) + F) % F], b = tb[(((k + 1) % F) + F) % F];
      return a + (b - a) * (f * f * (3 - 2 * f));
    }
    function line(s, w) { var f = s - Math.floor(s); f = f < 0.5 ? f : 1 - f; return 1 - smooth(0, w, f); }
    for (var py = 0; py < size; py++) {
      var v = py / size;
      for (var pxl = 0; pxl < size; pxl++) {
        var u = pxl / size;
        var wa = fget(warpA, N, u, v) - 0.5, wb = fget(warpB, N, u, v) - 0.5, wc = fget(warpC, N, u, v) - 0.5;
        var w1 = wa * 1.5 + wb * 0.7 + wc * 0.22;            /* deformare: ±1 strat la scara mare → valuri lungi, nu benzi drepte */
        var s1 = v * F1 + w1 * 1.5, s2 = v * F2 + (wa * 1.9 + wb * 1.3 + wc * 0.6) * 1.5, s3 = v * F3 + (wb * 2.0 + wc * 1.2) * 1.9;
        var m1 = smooth(0.26, 0.66, fget(maskA, N, u, v)), m2 = smooth(0.28, 0.66, fget(maskB, N, u, v)), m3 = smooth(0.30, 0.70, fget(maskC, N, u, v));
        var l1 = line(s1, 0.05) * m1, l2 = line(s2, 0.07) * m2, l3 = line(s3, 0.12) * m3;
        var t1 = band(tb1, F1, s1) - 0.5, t2 = band(tb2, F2, s2) - 0.5, cl = fget(cloudF, N, u, v) - 0.5;
        var tn = t1 * 0.95 + t2 * 0.45 + cl * 0.5;                          /* ~[-0.7, 0.7] */
        var lum = 1 + vein * (tn * 0.12 - l1 * 0.060 - l2 * 0.040 - l3 * 0.030) * bold;
        var wt = clamp(0.5 - tn * 0.9 + (fget(tintF, N, u, v) - 0.5) * 0.7, 0, 1), lt = clamp(tn * 1.2, 0, 1);
        /* pori alungiți pe direcția stratului: celule în (u, s2) */
        var ux = u * PQ, qx = Math.floor(ux), s5 = s2 * 5, qs = Math.floor(s5), ph = pt[(((qs % PS) + PS) % PS) * PQ + (qx % PQ)];
        var pz = 0;
        if (ph > 0.985) { var ex = (ux - qx - 0.5) / 0.46, es = (s5 - qs - 0.5) / 0.30; pz = (1 - smooth(0.35, 1, ex * ex + es * es)) * (0.4 + 0.6 * (ph - 0.985) / 0.015) * (0.6 + 0.4 * vein); }
        var gr = (fget(grain, N, u, v) - 0.5) * 0.020 + (nz[((py & 255) << 8) | (pxl & 255)] - 0.5) * 0.014;
        var i = (py * size + pxl) * 4;
        for (var ch = 0; ch < 3; ch++) {
          var col = mix(base[ch], warm[ch], wt * 0.5);
          col = mix(col, lite[ch], lt * 0.35);
          col = mix(col, dark[ch], clamp(vein * bold * (l1 * 0.20 + l2 * 0.10), 0, 0.6));
          col *= lum * (1 + gr);
          col = mix(col, pore[ch], pz * 0.36);
          d[i + ch] = px8(col);
        }
        d[i + 3] = 255;
      }
    }
    return { w: size, h: size, data: d, tileMm: 950, kind: "travertine" };
  }

  /* Tencuială: factor de luminanță ≈ 0,93–1,0 (gri), mottling fin + puncte rare; pe același canal citește vizorul și relieful. */
  function plaster(size, seed) {
    size = size || 512; seed = seed == null ? 5 : seed;
    var T = blank(size), d = T.data, N = 128, A = field(N, 4, 4, 4, seed), B = field(N, 16, 16, 2, seed + 1);
    for (var py = 0; py < size; py++) {
      var v = py / size;
      for (var pxl = 0; pxl < size; pxl++) {
        var u = pxl / size;
        var n = fget(A, N, u, v) * 0.6 + fget(B, N, u, v) * 0.4;
        var sp = hash(pxl, py, seed + 2) > 0.997 ? 0.06 : 0;
        var l = 0.955 + (n - 0.5) * 0.10 - sp + (hash(pxl, py, seed + 6) - 0.5) * 0.02;
        var c = px8(255 * l), i = (py * size + pxl) * 4;
        d[i] = c; d[i + 1] = c; d[i + 2] = c; d[i + 3] = 255;
      }
    }
    return { w: size, h: size, data: d, tileMm: 1200, kind: "plaster" };
  }

  /* ------------------------------------------------------------------ pozițiile cheii față de limitele scenei */
  /* b = { cx, cy, cz, size } (m) → poziția luminii direcționale (m) */
  function keyPosition(b, side) {
    var k = LIGHT.keyDir, sg = side === "right" ? -1 : 1;   /* D-269: fereastra poate fi și în dreapta */
    return [b.cx + sg * k[0] * b.size, b.cy + k[1] * b.size, b.cz + k[2] * b.size];
  }

  /* poziția ferestrei (m): în stânga și puțin spre cameră, la înălțimea ochiului */
  function windowPosition(b, side) {
    var k = LIGHT.winDir, sg = side === "right" ? -1 : 1;
    return [b.cx + sg * k[0] * b.size, b.cy + k[1] * b.size, b.cz + k[2] * b.size];
  }

  return {
    VERSION: VERSION, PALETTE: PALETTE, LIGHT: LIGHT, LIGHT_CINE: LIGHT_CINE, CINE: CINE, HB_K: HB_K, HB_M: HB_M, HB_CELL_MM: HB_CELL_MM,
    profile: profile, texSize: texSize, classify: classify, keyPosition: keyPosition, windowPosition: windowPosition,
    floorHerringbone: floorHerringbone, floorStraight: floorStraight, floorTile: floorTile, floorChecker: floorChecker, floorConcrete: floorConcrete, floorCarpet: floorCarpet, FLOOR_LOOK: FLOOR_LOOK, travertine: travertine, plaster: plaster,
    hash: hash, vnoise: vnoise, fbm: fbm, VISUALS: VISUALS
  };
});
