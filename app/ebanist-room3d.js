/* Ebanist — camera din Releveu în 3D (D-330): pereții cu golurile tăiate și obstacolele ca volume, și fără nicio mobilă așezată.
 * Pur: primește releveul, lungimile pereților și `place(i,s,z)` (perete → cameră), întoarce cutii pentru vizor. Numai desen: nu intră în piese, distinctă sau ciocniri.
 * test/room3d.test.js */
(function (root) {
  "use strict";
  const TH = 80;                                             /* grosimea desenată a peretelui */
  const TYPES = ["presa", "interr", "tubo", "calorifero", "porta", "finestra", "vano", "nicchia", "colonna", "trave", "altro"];
  const OPEN = { porta: 1, finestra: 1, vano: 1, nicchia: 1 };
  /* adâncimea presupusă când nu e scrisă: se spune pe ecran (`guess`), nu se scrie în releveu */
  const DEPTH = { tubo: 60, calorifero: 100, colonna: 300, trave: 200, nicchia: 150, altro: 100 };
  const SIZE = { presa: 80, interr: 80, tubo: 60 };
  const MAT = { presa: "__whitemetal", interr: "__whitemetal", tubo: "__zinc", calorifero: "__whitemetal", colonna: "__plastic", trave: "__plastic", altro: "__nylongrey" };
  const num = v => (v == null || v === "" || !isFinite(+v) ? null : +v);
  const hasDepth = t => t in DEPTH;

  /* D-337: canaturile unei uși sau ferestre de cameră — câmpuri opționale pe obstacol; fără ele se desenează ca înainte, iar conflictele nu se verifică.
   *   lv 1|2 canaturi; lw lățimea canatului stâng (gol = egale); op "in" (spre cameră) | "out" | "slide" | "fix"; hg "l"|"r" balamaua unui singur canat
   * Stânga = începutul peretelui, văzut din cameră. */
  const OPS = ["in", "out", "slide", "fix"], LEAF_MIN = 150, LEAF_T = 40, TWO_FROM = { porta: 1050, finestra: 1000 };   /* de la ce lățime se propun 2 canaturi: prag de practică, omul confirmă */
  const hasLeaf = t => t === "porta" || t === "finestra";
  const suggest = (type, w) => (hasLeaf(type) && num(w) > 0 ? (+w >= TWO_FROM[type] ? 2 : 1) : null);
  /* canaturile pe lățimea w a golului, cu tocul f pe fiecare parte: h = balamaua (față de începutul golului), dir = spre unde merge foaia închisă */
  function leafParts(o, w, f) {
    if (!o || !hasLeaf(o.type) || OPS.indexOf(o.op) < 0 || !(w > 0)) return null;
    f = f || 0;
    if (+o.lv !== 2) { const r = o.hg === "r"; return { op: o.op, bad: false, leaves: [{ h: r ? w - f : f, dir: r ? -1 : 1, w: w - 2 * f }] }; }
    const lw = num(o.lw), ok = lw != null && lw >= LEAF_MIN && lw <= w - LEAF_MIN, a = ok ? lw : w / 2;
    return { op: o.op, bad: lw != null && !ok, leaves: [{ h: f, dir: 1, w: a - f }, { h: w - f, dir: -1, w: w - a - f }] };
  }

  /* culorile pe care le poate alege omul pentru un obstacol și cele de la «Evidențiază» (pe tip) */
  const COLORS = { red: "#d5352c", orange: "#ef7d1a", yellow: "#f3c613", green: "#2f9e4f", blue: "#2374d6", violet: "#8447b8", black: "#26282b", grey: "#8b9096", white: "#f4f3ef", wood: "#b98552" };
  const MARK = { presa: "red", interr: "orange", tubo: "violet", calorifero: "yellow", porta: "green", finestra: "blue", colonna: "grey", trave: "grey", altro: "violet" };
  const canColor = t => t in MARK, colorOf = o => (o && typeof o.col === "string" && Object.prototype.hasOwnProperty.call(COLORS, o.col) ? o.col : null);

  /* D-340: materialul ales pentru un obstacol (`mt`), numai desen în 3D: c = culoarea firească, când omul nu alege alta. MATS_OF = ce are sens pe fiecare tip. */
  const MATS = { wood: { c: "#b98552" }, paint: { c: "#f1efe9" }, pvc: { c: "#f3f3f0" }, alu: { c: "#c6c9cc" }, steel: { c: "#a9aeb3" }, copper: { c: "#b8693f" }, glass: { c: "#dbe8ea" }, concrete: { c: "#a9a6a0" }, stone: { c: "#cfc6b6" } };
  const MATS_OF = { presa: ["pvc", "alu", "steel", "glass"], interr: ["pvc", "alu", "steel", "glass"], tubo: ["pvc", "copper", "steel", "paint"], calorifero: ["paint", "alu", "steel"], porta: ["wood", "paint", "pvc", "alu", "steel", "glass"], finestra: ["wood", "paint", "pvc", "alu", "steel"], colonna: ["concrete", "stone", "wood", "steel", "paint"], trave: ["wood", "concrete", "steel", "stone", "paint"], altro: Object.keys(MATS) };
  const matsOf = t => MATS_OF[t] || [], matOf = o => (o && typeof o.mt === "string" && matsOf(o.type).indexOf(o.mt) >= 0 ? o.mt : null);
  /* cheia de material din 3D: «__ob_<culoare>», «__ob_<culoare>~<material>» sau «__ob_~<material>»; readKey o desface, o valoare necunoscută dă gri */
  const readKey = k => { const q = String(k).slice(5).split("~"), own = (T, x) => (Object.prototype.hasOwnProperty.call(T, x || "") ? T[x] : null), m = own(MATS, q[1]); return { mat: m ? q[1] : null, hex: own(COLORS, q[0]) || (m && m.c) || "#8b9096" }; };

  /* cotele unui obstacol, sau ce lipsește ca să se poată desena */
  function solve(o, L, H) {
    const type = TYPES.indexOf(o.type) >= 0 ? o.type : "altro", miss = [];
    const s = num(o.fromCorner), w = num(o.w) > 0 ? +o.w : SIZE[type] || null;
    let h = num(o.h) > 0 ? +o.h : SIZE[type] || null, y = num(o.fromFloor);
    if (type === "colonna") { if (y == null) y = 0; if (h == null) h = H - y; }
    if (type === "porta" && y == null) y = 0;
    if (type === "trave" && y == null && h != null) y = H - h;
    if (s == null) miss.push("fromCorner"); if (w == null) miss.push("w"); if (h == null) miss.push("h"); if (y == null) miss.push("fromFloor");
    if (miss.length) return { type, miss };
    const s0 = Math.max(0, s), s1 = Math.min(L, s + w), y0 = Math.max(0, y), y1 = Math.min(H, y + h);
    if (s1 - s0 < 1 || y1 - y0 < 1) return { type, miss: ["out"] };
    const d = num(o.d) > 0 ? +o.d : DEPTH[type] || 12;
    return { type, miss, s0, s1, y0, y1, d, guess: hasDepth(type) && !(num(o.d) > 0) };
  }

  /* peretele L×H fără goluri: dreptunghiuri care nu se suprapun, fâșiile vecine identice se unesc */
  function wallRects(L, H, holes) {
    const xs = [...new Set([0, L].concat(...holes.map(q => [q.s0, q.s1])))].sort((a, b) => a - b), out = [];
    let prev = null;
    for (let i = 0; i < xs.length - 1; i++) {
      const a = xs[i], b = xs[i + 1], m = (a + b) / 2, hs = holes.filter(q => q.s0 < m && q.s1 > m).sort((p, q) => p.y0 - q.y0), seg = [];
      let y = 0; hs.forEach(q => { if (q.y0 > y) seg.push([y, q.y0]); y = Math.max(y, q.y1); }); if (y < H) seg.push([y, H]);
      const k = JSON.stringify(seg);
      if (prev && prev.k === k) { prev.r.forEach(r => { r.s1 = b; }); continue; }
      prev = { k, r: seg.map(q => ({ s0: a, s1: b, y0: q[0], y1: q[1] })) }; out.push(...prev.r);
    }
    return out;
  }

  /* walls: [{id,L}], place(i,s,z) → {x,y}; z > 0 = spre cameră */
  function build(walls, H, obstacles, place, opt) {
    opt = opt || {};   /* open: canaturile deschise; mark: «Evidențiază» */
    const boxes = [], todo = [], guess = []; let drawn = 0;
    const put = (i, s0, s1, y0, y1, z0, z1, kind, matId, cut) => {
      const pc = [[s0, z1], [s1, z1], [s1, z0], [s0, z0]].map(q => { const p = place(i, q[0], q[1]); return [p.x, p.y]; }), X = pc.map(q => q[0]), Z = pc.map(q => q[1]);
      const b = { x0: Math.min(...X), x1: Math.max(...X), y0, y1, z0: Math.min(...Z), z1: Math.max(...Z), kind, pc }; if (matId) b.matId = matId;
      /* o bucată de perete tăiat e prismă, nu cutie: fără muchii teșite, rosturile dintre bucăți nu se văd */
      if (cut) b.prism3 = { A: [[pc[0], y0], [pc[1], y0], [pc[1], y1], [pc[0], y1]].map(q => [q[0][0], q[1], q[0][1]]), B: [[pc[3], y0], [pc[2], y0], [pc[2], y1], [pc[3], y1]].map(q => [q[0][0], q[1], q[0][1]]) };
      boxes.push(b);
    };
    (obstacles || []).forEach(o => { if (!walls.some(w => w.id === o.wall && w.L >= 50)) todo.push(o); });
    walls.forEach((w, i) => {
      if (!(w.L >= 50)) return;
      const list = [];
      (obstacles || []).forEach(o => { if (o.wall !== w.id) return; const q = solve(o, w.L, H); if (q.miss.length) { todo.push(o); return; } if (q.guess) guess.push(o); drawn++; q.o = o; const ck = colorOf(o), mt = matOf(o), hl = !ck && opt.mark && MARK[q.type]; if (hl) q.mat = "__ob_" + hl; else { q.glass = mt === "glass" && q.type === "porta"; const fm = q.glass ? null : mt; if (ck || fm) q.mat = "__ob_" + (ck || "") + (fm ? "~" + fm : ""); }   /* ușa de sticlă: foaia e sticlă, tocul ia culoarea */ list.push(q); });
      const rc = wallRects(w.L, H, list.filter(q => OPEN[q.type])); rc.forEach(r => put(i, r.s0, r.s1, r.y0, r.y1, -TH, 0, "w", null, rc.length > 1));
      list.forEach(q => {
        const { s0, s1, y0, y1, d } = q, f = Math.min(50, (s1 - s0) / 4, (y1 - y0) / 4);
        if (q.type === "vano") return;
        if (q.type === "nicchia") {
          put(i, s0, s1, y0, y1, -d - 20, -d, "w");
          if (d > TH) { put(i, s0 - 20, s0, y0, y1, -d, -TH, "w"); put(i, s1, s1 + 20, y0, y1, -d, -TH, "w"); put(i, s0, s1, y1, y1 + 20, -d, -TH, "w"); if (y0 > 0) put(i, s0, s1, y0 - 20, y0, -d, -TH, "w"); }
          return;
        }
        if (q.type === "porta" || q.type === "finestra") {
          const win = q.type === "finestra", F = (a, b, c, e) => put(i, a, b, c, e, -TH, 10, "p", q.mat || "__whitemetal");
          F(s0, s0 + f, y0, y1); F(s1 - f, s1, y0, y1); F(s0 + f, s1 - f, y1 - f, y1); if (win) F(s0 + f, s1 - f, y0, y0 + f);
          const lp = leafParts(q.o, s1 - s0, f), yb = win ? y0 + f : y0, yt = y1 - f;
          if (!lp) { if (win) put(i, s0 + f, s1 - f, yb, yt, -45, -37, "g"); else if (q.glass) put(i, s0 + f, s1 - f, yb, yt, -45, -37, "g"); else put(i, s0 + f, s1 - f, yb, yt, -60, -20, "p", q.mat || "__beech"); return; }
          lp.leaves.forEach((l, n) => {
            const hs = s0 + l.h, two = lp.leaves.length > 1, W = l.w - (two ? 1.5 : 0), go = !!opt.open && (lp.op === "in" || lp.op === "out"), slid = !!opt.open && lp.op === "slide";
            /* glisanta deschisă: un canat intră în perete (rămâne un capăt), la două primul trece peste al doilea */
            if (slid && !two && W <= 60) return;
            const sh = slid ? (two ? (n ? 0 : Math.max(0, s1 - f - hs - W)) : 60 - W) : 0, zc = lp.op === "slide" && two && !n ? -18 : -60;
            /* u = de la balama spre capătul foii, t = prin grosimea ei, spre cameră */
            const P = (u0, u1, a, b, t0, t1, kind, mat) => {
              let S, Z;
              if (!go) { S = [hs + l.dir * (u0 + sh), hs + l.dir * (u1 + sh)]; Z = [zc + t0, zc + t1]; }
              else if (lp.op === "in") { S = [hs + l.dir * (LEAF_T - t0), hs + l.dir * (LEAF_T - t1)]; Z = [10 + u0, 10 + u1]; }
              else { S = [hs + l.dir * t0, hs + l.dir * t1]; Z = [-TH - u1, -TH - u0]; }
              put(i, Math.min(S[0], S[1]), Math.max(S[0], S[1]), a, b, Z[0], Z[1], kind, mat);
            };
            if (win) {
              const e = Math.min(45, W / 4, (yt - yb) / 4), m = q.mat || "__whitemetal";
              P(0, e, yb, yt, 0, LEAF_T, "p", m); P(W - e, W, yb, yt, 0, LEAF_T, "p", m); P(e, W - e, yb, yb + e, 0, LEAF_T, "p", m); P(e, W - e, yt - e, yt, 0, LEAF_T, "p", m);
              P(e, W - e, yb + e, yt - e, 16, 24, "g");
            } else if (q.glass) P(0, W, yb, yt, 15, 25, "g");
            else P(0, W, yb, yt, 0, LEAF_T, "p", q.mat || "__beech");
            /* mânerul arată pe ce parte se deschide; la două canaturi numai pe cel mai lat */
            const main = !two || l.w > lp.leaves[1 - n].w + .5 || (Math.abs(l.w - lp.leaves[1 - n].w) <= .5 && !n);
            if (lp.op !== "fix" && main && W > 120) { const hy = win ? (yb + yt) / 2 : Math.min(yt - 100, yb + 1050); P(W - 70, W - 46, hy - 65, hy + 65, LEAF_T, LEAF_T + 35, "p", "__blackmetal"); }
          });
          return;
        }
        put(i, s0, s1, y0, y1, 0, d, "p", q.mat || MAT[q.type]);
      });
    });
    return { boxes, todo, guess, drawn };
  }

  /* D-337, pentru «Se deschide tot?»: canaturile care se rotesc în cameră (sfertul de cerc al fiecăruia), ce iese din perete, ușile și ferestrele fără deschidere aleasă */
  function swings(walls, H, obstacles, place) {
    const leaves = [], solids = [], ask = [];
    walls.forEach((w, i) => {
      if (!(w.L >= 50)) return;
      (obstacles || []).forEach(o => {
        if (o.wall !== w.id) return; const q = solve(o, w.L, H); if (q.miss.length) return;
        const at = (s, z) => place(i, s, z), id = { id: o.id, type: q.type, wall: i, yLo: q.y0, yHi: q.y1 };
        if (!hasLeaf(q.type)) { if (!OPEN[q.type] && q.d >= 30) solids.push(Object.assign({ foot: [at(q.s0, 0), at(q.s1, 0), at(q.s1, q.d), at(q.s0, q.d)] }, id)); return; }
        const f = Math.min(50, (q.s1 - q.s0) / 4, (q.y1 - q.y0) / 4), lp = leafParts(o, q.s1 - q.s0, f); if (!lp) { ask.push(o); return; }
        if (lp.op === "in") lp.leaves.forEach(l => { const hs = q.s0 + l.h, P = [at(hs, 0)]; for (let a = 0; a <= 90; a += 15) { const r = a * Math.PI / 180; P.push(at(hs + l.dir * l.w * Math.cos(r), l.w * Math.sin(r))); } leaves.push(Object.assign({ w: l.w, poly: P }, id)); });
      });
    });
    return { leaves, solids, ask };
  }

  const K = ["obLeaves", "obLeaf1", "obLeaf2", "obOpen", "obIn", "obOut", "obSlide", "obFix", "obHinge", "obSlideTo", "obLeft", "obRight", "obLeftW", "obRest", "obBadW", "obAsk", "obUse", "obColor", "obAuto", "obMark", "obNone", "obc_red", "obc_orange", "obc_yellow", "obc_green", "obc_blue", "obc_violet", "obc_black", "obc_grey", "obc_white", "obc_wood", "obMat", "obm_wood", "obm_paint", "obm_pvc", "obm_alu", "obm_steel", "obm_copper", "obm_glass", "obm_concrete", "obm_stone"];
  const T = {
    ro: ["Canaturi", "1 canat", "2 canaturi", "Deschidere", "Spre cameră", "Spre afară", "Glisantă", "Fixă", "Balamale (din cameră)", "Glisează spre (din cameră)", "Stânga", "Dreapta", "Lățime canat stâng (mm)", "Canatul drept: {n} mm.", "Nu se potrivește în {w} mm: canaturile sunt desenate egale.", "La {w} mm propun: {x}. Verifică pe loc și alege.", "Folosește propunerea", "Culoare", "Automată", "Evidențiază", "Nealeasă", "Roșu", "Portocaliu", "Galben", "Verde", "Albastru", "Violet", "Negru", "Gri", "Alb", "Lemn", "Material", "Lemn", "Vopsit", "Plastic (PVC)", "Aluminiu", "Oțel", "Cupru", "Sticlă", "Beton", "Piatră"],
    it: ["Ante", "1 anta", "2 ante", "Apertura", "Verso la stanza", "Verso l’esterno", "Scorrevole", "Fissa", "Cerniere (dalla stanza)", "Scorre verso (dalla stanza)", "Sinistra", "Destra", "Larghezza anta sinistra (mm)", "Anta destra: {n} mm.", "Non sta in {w} mm: le ante sono disegnate uguali.", "Con {w} mm propongo: {x}. Controlla sul posto e scegli.", "Usa la proposta", "Colore", "Automatico", "Evidenzia", "Non scelta", "Rosso", "Arancione", "Giallo", "Verde", "Blu", "Viola", "Nero", "Grigio", "Bianco", "Legno", "Materiale", "Legno", "Verniciato", "Plastica (PVC)", "Alluminio", "Acciaio", "Rame", "Vetro", "Cemento", "Pietra"],
    en: ["Leaves", "1 leaf", "2 leaves", "Opening", "Into the room", "Outwards", "Sliding", "Fixed", "Hinges (seen from the room)", "Slides to (seen from the room)", "Left", "Right", "Left leaf width (mm)", "Right leaf: {n} mm.", "Does not fit in {w} mm: the leaves are drawn equal.", "At {w} mm we suggest: {x}. Check on site and choose.", "Use the suggestion", "Colour", "Automatic", "Highlight", "Not chosen", "Red", "Orange", "Yellow", "Green", "Blue", "Violet", "Black", "Grey", "White", "Wood", "Material", "Wood", "Painted", "Plastic (PVC)", "Aluminium", "Steel", "Copper", "Glass", "Concrete", "Stone"],
    fr: ["Vantaux", "1 vantail", "2 vantaux", "Ouverture", "Vers la pièce", "Vers l’extérieur", "Coulissante", "Fixe", "Charnières (vues de la pièce)", "Coulisse vers (vu de la pièce)", "Gauche", "Droite", "Largeur du vantail gauche (mm)", "Vantail droit : {n} mm.", "Ne tient pas dans {w} mm : les vantaux sont dessinés égaux.", "Pour {w} mm, proposition : {x}. Vérifiez sur place et choisissez.", "Utiliser la proposition", "Couleur", "Automatique", "Mettre en évidence", "Non choisie", "Rouge", "Orange", "Jaune", "Vert", "Bleu", "Violet", "Noir", "Gris", "Blanc", "Bois", "Matériau", "Bois", "Peint", "Plastique (PVC)", "Aluminium", "Acier", "Cuivre", "Verre", "Béton", "Pierre"],
    de: ["Flügel", "1 Flügel", "2 Flügel", "Öffnung", "In den Raum", "Nach außen", "Schiebend", "Fest", "Bänder (vom Raum aus)", "Schiebt nach (vom Raum aus)", "Links", "Rechts", "Breite linker Flügel (mm)", "Rechter Flügel: {n} mm.", "Passt nicht in {w} mm: Die Flügel sind gleich breit gezeichnet.", "Bei {w} mm schlagen wir vor: {x}. Vor Ort prüfen und wählen.", "Vorschlag übernehmen", "Farbe", "Automatisch", "Hervorheben", "Nicht gewählt", "Rot", "Orange", "Gelb", "Grün", "Blau", "Violett", "Schwarz", "Grau", "Weiß", "Holz", "Material", "Holz", "Lackiert", "Kunststoff (PVC)", "Aluminium", "Stahl", "Kupfer", "Glas", "Beton", "Stein"],
    pl: ["Skrzydła", "1 skrzydło", "2 skrzydła", "Otwieranie", "Do pokoju", "Na zewnątrz", "Przesuwne", "Stałe", "Zawiasy (od strony pokoju)", "Przesuwa się (od strony pokoju)", "W lewo", "W prawo", "Szerokość lewego skrzydła (mm)", "Prawe skrzydło: {n} mm.", "Nie mieści się w {w} mm: skrzydła narysowano równe.", "Przy {w} mm proponujemy: {x}. Sprawdź na miejscu i wybierz.", "Użyj propozycji", "Kolor", "Automatyczny", "Wyróżnij", "Nie wybrano", "Czerwony", "Pomarańczowy", "Żółty", "Zielony", "Niebieski", "Fioletowy", "Czarny", "Szary", "Biały", "Drewno", "Materiał", "Drewno", "Malowane", "Plastik (PVC)", "Aluminium", "Stal", "Miedź", "Szkło", "Beton", "Kamień"],
    es: ["Hojas", "1 hoja", "2 hojas", "Apertura", "Hacia la habitación", "Hacia fuera", "Corredera", "Fija", "Bisagras (desde la habitación)", "Se desliza hacia (desde la habitación)", "Izquierda", "Derecha", "Ancho de la hoja izquierda (mm)", "Hoja derecha: {n} mm.", "No cabe en {w} mm: las hojas se dibujan iguales.", "Con {w} mm proponemos: {x}. Comprueba en obra y elige.", "Usar la propuesta", "Color", "Automático", "Resaltar", "Sin elegir", "Rojo", "Naranja", "Amarillo", "Verde", "Azul", "Violeta", "Negro", "Gris", "Blanco", "Madera", "Material", "Madera", "Pintado", "Plástico (PVC)", "Aluminio", "Acero", "Cobre", "Vidrio", "Hormigón", "Piedra"]
  };
  const I18N = {}; Object.keys(T).forEach(l => { I18N[l] = {}; K.forEach((k, i) => { I18N[l][k] = T[l][i]; }); });
  const API = { OPS, COLORS, MARK, MATS, matsOf, matOf, readKey, I18N, hasLeaf, suggest, leafParts, canColor, colorOf, swings, TH, TYPES, DEPTH, hasDepth, solve, wallRects, build };
  if (typeof module !== "undefined" && module.exports) module.exports = API;
  root.EBRoom3D = API;
})(typeof window !== "undefined" ? window : globalThis);
