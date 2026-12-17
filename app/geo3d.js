/* =====================================================================
   Ebanist — geometria condivisa fra il viewer e l'export AR
   -------------------------------------------------------------------
   Modulo PURO: nessun effetto collaterale, nessun renderer, nessun DOM
   toccato al caricamento. Esiste per una ragione precisa: l'export AR
   NON deve dipendere dal viewer 3D. Prima arexport.js importava da
   viewer3d.js, quindi se il viewer non partiva moriva anche l'AR — che
   e l'opposto del motivo per cui l'AR e stato scelto.

   La geometria sta qui una volta sola: se il modello in AR e quello a
   schermo divergono, il cliente vede un mobile e ne riceve un altro.

   CONTRATTO (lo stesso di buildModule in index.html, cote in MILLIMETRI):
     box = { x0,x1, y0,y1, z0,z1, kind, pc?, sub? }
     x = larghezza, y = altezza (y0 = pavimento), z = profondita
     z0 = RETRO, z1 = FRONTE. pc = 4 spigoli in pianta, puo essere trapezio.
   ===================================================================== */

import * as THREE from "./vendor/three.module.min.js";

export { THREE };
export const MM = 0.001;                 // millimetri -> metri

/* Nessun aggancio al globale: la regola e una riga e leggerla da qui evita
   che un modulo ES dipenda da una funzione dello script classico. Il ripiego
   era gia identico a planPC() di index.html — il rinvio non comprava niente
   e faceva sembrare che le due definizioni potessero divergere. */
export const pcOf = (b) => b.pc || [[b.x0, b.z0], [b.x1, b.z0], [b.x1, b.z1], [b.x0, b.z1]];

/* Rettangolo -> puo andare istanziato (box unitario scalato).
   Trapezio (pareti 45-135°) -> gli serve geometria propria. */
export function isRectPC(pc, eps = 0.5) {
  if (!pc) return true;
  // piu di quattro spigoli = base tonda/ovale/raccordata: mai istanziabile come
  // scatola. Senza questa riga il controllo guardava solo i primi quattro punti
  // di un cerchio e lo scambiava per un rettangolo.
  if (pc.length !== 4) return false;
  const [bl, br, fr, fl] = pc;
  return Math.abs(bl[0] - fl[0]) < eps && Math.abs(br[0] - fr[0]) < eps;
}

/* Prisma con base quadrilatera qualsiasi, estruso su Y.
   Winding (a,c,b)/(a,d,c): three considera FACCIA il triangolo percorso in
   senso antiorario visto da fuori. Con l'ordine diretto tutte e sei le
   facce escono al rovescio e, essendo su FrontSide, il pannello sparisce. */
export function buildPrism(pc, y0, y1) {
  const n = pc.length;
  const v = [];
  const bot = pc.map(([x, z]) => [x, y0, z]);
  const top = pc.map(([x, z]) => [x, y1, z]);
  const quad = (a, b, c, d) => { v.push(...a, ...c, ...b, ...a, ...d, ...c); };
  const tri = (a, b, c) => { v.push(...a, ...b, ...c); };
  if (n === 4) {
    // quadrilateri: percorso invariato, byte per byte. Questo modulo alimenta
    // anche l'export AR — un cambio qui si vedrebbe su tutti i mobili gia fatti.
    quad(top[0], top[1], top[2], top[3]);
    quad(bot[3], bot[2], bot[1], bot[0]);
  } else {
    /* basi a piu lati (tondo, ovale, angolo raccordato): ventaglio dal primo
       vertice. Vale perche queste basi sono convesse per costruzione — sono
       ellissi campionate o archi, non profili qualunque. */
    for (let i = 1; i < n - 1; i++) {
      tri(top[0], top[i + 1], top[i]);        // faccia superiore
      tri(bot[0], bot[i], bot[i + 1]);        // inferiore: verso opposto
    }
  }
  for (let i = 0; i < n; i++) quad(bot[i], bot[(i + 1) % n], top[(i + 1) % n], top[i]);
  const pos = new Float32Array(v.map((n) => n * MM));
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.computeVertexNormals();
  const uv = new Float32Array((pos.length / 3) * 2);
  for (let i = 0, k = 0; i < pos.length; i += 3, k += 2) { uv[k] = pos[i] * 2; uv[k + 1] = pos[i + 1] * 2; }
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  g.computeBoundingSphere();
  return g;
}

/* Fâșia curbă ca PERETE, nu ca prismă plină (D-117): între conturul exterior `out` și cel interior `inn` (aceleași n puncte,
   în aceeași ordine), între y0 și y1. `open` = capetele nu se închid (la raccordato spatele rămâne deschis): se pun capace plate.
   Orientarea fiecărui triunghi se alege după direcția dorită a normalei (sus/jos, în afară/înăuntru), nu după sensul în care vin
   punctele: conturul exterior și cel interior nu au garantat același sens. Formele sunt convexe, deci „în afară" = dinspre centru. */
export function buildWall(out, inn, y0, y1, open) {
  const n = out.length, v = [];
  let cx = 0, cz = 0; for (const q of out) { cx += q[0]; cz += q[1]; } cx /= n; cz /= n;
  const tri = (a, b, c, dir) => {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], wx = c[0] - a[0], wy = c[1] - a[1], wz = c[2] - a[2];
    const nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx;
    const d = dir(a, b, c);
    if (nx * d[0] + ny * d[1] + nz * d[2] >= 0) v.push(...a, ...b, ...c); else v.push(...a, ...c, ...b);
  };
  const quad = (a, b, c, d, dir) => { tri(a, b, c, dir); tri(a, c, d, dir); };
  const up = () => [0, 1, 0], dn = () => [0, -1, 0];
  const away = (a, b, c) => [(a[0] + b[0] + c[0]) / 3 - cx, 0, (a[2] + b[2] + c[2]) / 3 - cz];
  const toward = (a, b, c) => { const t = away(a, b, c); return [-t[0], 0, -t[2]]; };
  const m = open ? n - 1 : n, P = (q, y) => [q[0], y, q[1]];
  for (let i = 0; i < m; i++) {
    const j = (i + 1) % n;
    quad(P(out[i], y1), P(out[j], y1), P(inn[j], y1), P(inn[i], y1), up);
    quad(P(out[i], y0), P(out[j], y0), P(inn[j], y0), P(inn[i], y0), dn);
    quad(P(out[i], y0), P(out[j], y0), P(out[j], y1), P(out[i], y1), away);
    quad(P(inn[i], y0), P(inn[j], y0), P(inn[j], y1), P(inn[i], y1), toward);
  }
  if (open) for (const k of [0, n - 1]) {
    /* capac plat: normala iese în sens opus tangentei care intră în perete (la ambele capete) */
    const e = k === 0 ? 1 : n - 2, tx = out[e][0] - out[k][0], tz = out[e][1] - out[k][1], len = Math.hypot(tx, tz) || 1;
    quad(P(out[k], y0), P(inn[k], y0), P(inn[k], y1), P(out[k], y1), () => [-tx / len, 0, -tz / len]);
  }
  const pos = new Float32Array(v.map((q) => q * MM));
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.computeVertexNormals();
  const uv = new Float32Array((pos.length / 3) * 2);
  for (let i = 0, k = 0; i < pos.length; i += 3, k += 2) { uv[k] = pos[i] * 2; uv[k + 1] = pos[i + 1] * 2; }
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  g.computeBoundingSphere();
  return g;
}

/* Prismă cu profilul într-un PLAN VERTICAL (D-86): panourile de sub o pantă. `vp` = { ax, pts },
   unde pts sunt vârfurile convexe [u, y] (u = x când ax:"x", z când ax:"z"), extrudate pe axa
   cealaltă între e0 și e1. Sunt trapeze (laterale, despărțitoare) și paralelograme (tavanul înclinat);
   orientarea fețelor se alege după centrul prismei, deci nu depinde de sensul în care vin vârfurile. */
export function buildVPrism(vp, e0, e1) {
  const at = (u, y, e) => vp.ax === "x" ? [u, y, e] : [e, y, u];
  return buildPrism3(vp.pts.map(([u, y]) => at(u, y, e0)), vp.pts.map(([u, y]) => at(u, y, e1)));
}

/* Prismă între două poligoane convexe din spațiu, A și B, cu vârfuri în aceeași ordine (D-86): capacele sunt
   A și B, fețele laterale unesc vârfurile corespunzătoare. Camera 3D o folosește pentru panourile pe pantă,
   după ce vârfurile au trecut prin rotația peretelui. Orientarea fețelor se alege după centru. */
export function buildPrism3(A, B) {
  const n = A.length;
  const ctr = [0, 1, 2].map(k => (A.concat(B)).reduce((s, q) => s + q[k], 0) / (2 * n));
  const v = [];
  const tri = (a, b, c) => {
    const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], ac = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const nr = [ab[1] * ac[2] - ab[2] * ac[1], ab[2] * ac[0] - ab[0] * ac[2], ab[0] * ac[1] - ab[1] * ac[0]];
    const m = [(a[0] + b[0] + c[0]) / 3 - ctr[0], (a[1] + b[1] + c[1]) / 3 - ctr[1], (a[2] + b[2] + c[2]) / 3 - ctr[2]];
    if (nr[0] * m[0] + nr[1] * m[1] + nr[2] * m[2] >= 0) v.push(...a, ...b, ...c); else v.push(...a, ...c, ...b);
  };
  for (let i = 1; i < n - 1; i++) { tri(A[0], A[i], A[i + 1]); tri(B[0], B[i], B[i + 1]); }
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    tri(A[i], A[j], B[j]); tri(A[i], B[j], B[i]);
  }
  const pos = new Float32Array(v.map((q) => q * MM));
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.computeVertexNormals();
  const uv = new Float32Array((pos.length / 3) * 2);
  for (let i = 0, k = 0; i < pos.length; i += 3, k += 2) { uv[k] = pos[i] * 2; uv[k + 1] = pos[i + 1] * 2; }
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  g.computeBoundingSphere();
  return g;
}


/* Ușa cu câmp rotund sus (D-230): rama dintr-o piesă, cu decupajul trecut (față) și falțul (spate), și panoul arcuit lipit pe falț.
   Doar desen: cutiile din buildModule rămân dreptunghiurile de gabarit (pivotul, bounds și coliziunile nu se schimbă).
   Coordonate locale față de centrul cutiei, în metri. Arcul e un semicerc sus; jos drept (panoul cu colțuri R `cr`). */
function archPath(sh, cx, cy, hw, hh, cr) {
  const M = MM, a = (x, y) => [x * M, y * M];
  const p = sh;
  const r = Math.min(cr || 0, hw, hh);
  if (r > 0) {
    p.moveTo(...a(cx - hw + r, cy - hh)); p.lineTo(...a(cx + hw - r, cy - hh));
    p.absarc((cx + hw - r) * M, (cy - hh + r) * M, r * M, -Math.PI / 2, 0, false);
  } else { p.moveTo(...a(cx - hw, cy - hh)); p.lineTo(...a(cx + hw, cy - hh)); }
  p.lineTo(...a(cx + hw, cy + hh - hw));
  p.absarc(cx * M, (cy + hh - hw) * M, hw * M, 0, Math.PI, false);
  if (r > 0) {
    p.lineTo(...a(cx - hw, cy - hh + r));
    p.absarc((cx - hw + r) * M, (cy - hh + r) * M, r * M, Math.PI, 1.5 * Math.PI, false);
  } else p.lineTo(...a(cx - hw, cy - hh));
  return p;
}
function extrudeZ(shape, z0, z1) {
  const g = new THREE.ExtrudeGeometry(shape, { depth: (z1 - z0) * MM, bevelEnabled: false, curveSegments: 24 });
  g.translate(0, 0, z0 * MM);
  return g.index ? g.toNonIndexed() : g;
}
function mergeGeos(list) {
  const n = list.reduce((s, g) => s + g.attributes.position.count, 0);
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2);
  let o = 0;
  for (const g of list) {
    pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); o += g.attributes.position.count;
  }
  for (let i = 0, k = 0; i < n * 3; i += 3, k += 2) { uv[k] = pos[i] * 2; uv[k + 1] = pos[i + 1] * 2; }
  const r = new THREE.BufferGeometry();
  r.setAttribute("position", new THREE.BufferAttribute(pos, 3)); r.setAttribute("normal", new THREE.BufferAttribute(nor, 3)); r.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  r.computeBoundingSphere();
  return r;
}
export function buildArchFrame(b) {
  const R = b.rebate, cx0 = (b.x0 + b.x1) / 2, cy0 = (b.y0 + b.y1) / 2, cz0 = (b.z0 + b.z1) / 2;
  const fx = R.cx - cx0, fy = R.cy - cy0, hw = R.fw / 2, hh = R.fh / 2;
  const z0 = b.z0 - cz0, z1 = b.z1 - cz0, zm = Math.min(z1 - 2, z0 + R.d);
  const outer = () => { const s = new THREE.Shape(); const W = (b.x1 - b.x0) / 2, H = (b.y1 - b.y0) / 2;
    s.moveTo(-W * MM, -H * MM); s.lineTo(W * MM, -H * MM); s.lineTo(W * MM, H * MM); s.lineTo(-W * MM, H * MM); s.lineTo(-W * MM, -H * MM); return s; };
  const front = outer(), back = outer();
  front.holes.push(archPath(new THREE.Path(), fx, fy, hw, hh, 0));
  back.holes.push(archPath(new THREE.Path(), fx, fy, hw + R.w, hh + R.w, 0));
  return mergeGeos([extrudeZ(front, zm, z1), extrudeZ(back, z0, zm)]);
}
export function buildArchPanel(b, cr) {
  /* panoul are aceeași grosime cu rama: limba (spate, adâncimea falțului ramei) are conturul întreg, centrul (față) e mai mic cu falțul `w` pe fiecare latură */
  const cz0 = (b.z0 + b.z1) / 2, R = b.rebate || {}, W = (b.x1 - b.x0) / 2, H = (b.y1 - b.y0) / 2;
  const z0 = b.z0 - cz0, z1 = b.z1 - cz0, zm = R.d > 0 && R.w > 0 ? Math.min(z1 - 1, z0 + R.d) : z1;
  const tongue = archPath(new THREE.Shape(), 0, 0, W, H, cr == null ? 6 : cr);
  if (zm >= z1 - 0.01) return mergeGeos([extrudeZ(tongue, z0, z1)]);
  const mid = archPath(new THREE.Shape(), 0, 0, W - R.w, H - R.w, 0);
  return mergeGeos([extrudeZ(tongue, z0, zm), extrudeZ(mid, zm, z1)]);
}

export function boundsOf(boxes, withWalls) {
  let X0 = 1e9, X1 = -1e9, Y0 = 1e9, Y1 = -1e9, Z0 = 1e9, Z1 = -1e9, any = false;
  for (const b of boxes) {
    if (b.kind === "w" && !withWalls) continue;
    any = true;
    pcOf(b).forEach(([x, z]) => { X0 = Math.min(X0, x); X1 = Math.max(X1, x); Z0 = Math.min(Z0, z); Z1 = Math.max(Z1, z); });
    Y0 = Math.min(Y0, b.y0); Y1 = Math.max(Y1, b.y1);
  }
  if (!any) return null;
  const w = (X1 - X0) * MM, h = (Y1 - Y0) * MM, dp = (Z1 - Z0) * MM;
  return { cx: (X0 + X1) / 2 * MM, cy: (Y0 + Y1) / 2 * MM, cz: (Z0 + Z1) / 2 * MM,
           size: Math.max(w, h, dp), floor: Y0 * MM,
           rad: 0.5 * Math.hypot(w, h, dp) };
}

export function matKeyOf(b, cfg) {
  if (b.kind === "w") return "__wall";
  if (b.kind === "g") return "__glass";
  if (b.kind === "m") return "__metal";   // fianchi del sistema cassetto: comprati, non tagliati
  if (b.hw) return "__hw";
  if (b.kind === "f") return cfg.matFront || cfg.matBody;
  if (b.sub === "back") return cfg.matBack || cfg.matBody;
  return cfg.matBody;
}

/* Vista esplosa: ogni pannello si allontana lungo il proprio spessore,
   stessa regola di render3D. */
export function explodeBoxes(boxes, amt) {
  if (!amt) return boxes;
  let X0 = 1e9, X1 = -1e9, Y0 = 1e9, Y1 = -1e9, Z0 = 1e9, Z1 = -1e9;
  boxes.forEach(b => { pcOf(b).forEach(([x, z]) => { X0 = Math.min(X0, x); X1 = Math.max(X1, x); Z0 = Math.min(Z0, z); Z1 = Math.max(Z1, z); });
    Y0 = Math.min(Y0, b.y0); Y1 = Math.max(Y1, b.y1); });
  if (X1 < X0) return boxes;
  /* Explozia (D-136): un câmp liniar în jurul centrului, nu „mută fiecare piesă pe axa ei subțire”. Fiecare piesă (sau sertar, `grp`) se deplasează cu
     k·(centru − C)/semi-extindere, pe fiecare axă. Două piese care se ating pe o față ajung departe una de alta pe axa acelei fețe (centrele lor sunt de
     o parte și de alta a ei, deci câmpul le depărtează), deci nimic nu se suprapune după explozie, oricâte despărțitoare, rafturi și sertare ar fi. Sertarul
     iese în plus în față. Piesa se mișcă rigid: toate cutiile cu același `pk` primesc aceeași deplasare. */
  const CX = (X0 + X1) / 2, CY = (Y0 + Y1) / 2, CZ = (Z0 + Z1) / 2;
  const HX = Math.max((X1 - X0) / 2, 1), HY = Math.max((Y1 - Y0) / 2, 1), HZ = Math.max((Z1 - Z0) / 2, 1);
  const k = Math.max(X1 - X0, Y1 - Y0, Z1 - Z0) * 0.32 * amt;
  const keyOf = (b, i) => b.grp ? "g" + b.grp : (b.pk != null ? "p" + b.pk : "i" + i);
  const gdir = {};   /* direcția „înainte” a sertarului: aripa B a corpului de colț îl scoate pe ±x, nu pe +z */
  boxes.forEach(b => { if (b.grp && b.rot) { const r = b.rot, int = r.k !== "ext", dx = !!r.dx; gdir["g" + b.grp] = [int ? (dx ? -1 : 1) : (dx ? 1 : -1), 0]; } });
  const inner = {};   /* sertar în spatele unei uși (`drawerIn`): iese în față mai puțin decât ușa, ca să rămână în spatele ei */
  boxes.forEach(b => { if (b.grp && b.sub === "drawerIn") inner["g" + b.grp] = true; });
  const ext = {};
  boxes.forEach((b, i) => { const kk = keyOf(b, i), e = ext[kk] || (ext[kk] = { x0: 1e9, x1: -1e9, y0: 1e9, y1: -1e9, z0: 1e9, z1: -1e9 });
    pcOf(b).forEach(([x, z]) => { e.x0 = Math.min(e.x0, x); e.x1 = Math.max(e.x1, x); e.z0 = Math.min(e.z0, z); e.z1 = Math.max(e.z1, z); });
    e.y0 = Math.min(e.y0, b.y0); e.y1 = Math.max(e.y1, b.y1); });
  const off = {};
  for (const kk in ext) { const e = ext[kk], isG = kk[0] === "g";
    const fw = isG ? k * (inner[kk] ? 0.15 : 1.35) : 0, dr = gdir[kk] || [0, 1];
    off[kk] = [k * ((e.x0 + e.x1) / 2 - CX) / HX + fw * dr[0], k * ((e.y0 + e.y1) / 2 - CY) / HY, k * ((e.z0 + e.z1) / 2 - CZ) / HZ + fw * dr[1]]; }
  return boxes.map((b, i) => {
    const [ox, oy, oz] = off[keyOf(b, i)];
    const o = Object.assign({}, b, { x0: b.x0 + ox, x1: b.x1 + ox, y0: b.y0 + oy, y1: b.y1 + oy, z0: b.z0 + oz, z1: b.z1 + oz });
    if (b.pc) o.pc = b.pc.map(q => [q[0] + ox, q[1] + oz]);
    if (b.ring) o.ring = { open: b.ring.open, out: b.ring.out.map(q => [q[0] + ox, q[1] + oz]), inn: b.ring.inn.map(q => [q[0] + ox, q[1] + oz]) };
    return o;
  });
}
