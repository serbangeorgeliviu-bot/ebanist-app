/* cncview.js — vedere 3D a programului de prelucrare CNC (D-211 S.1c → D-213). Modul ES, ca viewer3d.js: three.js e cel local din vendor/.
   Primește SCENA din EBCncPlan.plan() (scule, setup-uri, mișcări cronometrate) și o animă în timp real × viteza aleasă:
     • scula se SCHIMBĂ: capul merge la magazie, pune scula veche în locaș, ia scula nouă (diametrul și tipul se văd);
     • burghie verticale, burghie orizontale pe cant (deschiderea apare pe cant), freze (canale, decupaje, gola), disc pentru lamele;
     • piesa se ÎNTOARCE (setup 2, fața 6) cu o animație de ridicare și rotire;
     • găuri deschise în față (pereți și fund), trasee pictate cu lățimea sculei, așchii, portal care urmărește capul.
   Unități: mm, Z în sus, fața de sus a setup-ului curent la z = 0. Nu simulează îndepărtarea reală de material (nu e CSG) și nu detectează coliziuni. */
import { THREE } from "./geo3d.js";

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = f => f * f * (3 - 2 * f);

function lathe(pts, seg) { return new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg || 28).rotateX(Math.PI / 2); }   /* axa devine Z */
const M = {
  steel: new THREE.MeshStandardMaterial({ color: 0xc7ccd2, metalness: 0.9, roughness: 0.28 }),
  dark: new THREE.MeshStandardMaterial({ color: 0x2b2f36, metalness: 0.6, roughness: 0.5 }),
  carb: new THREE.MeshStandardMaterial({ color: 0xd4a017, metalness: 0.7, roughness: 0.35 }),
  prof: new THREE.MeshStandardMaterial({ color: 0xd9503a, metalness: 0.6, roughness: 0.35 }),
  disc: new THREE.MeshStandardMaterial({ color: 0xb9c0c8, metalness: 0.85, roughness: 0.3 }),
  motor: new THREE.MeshStandardMaterial({ color: 0x3a5a8a, metalness: 0.5, roughness: 0.4 }),
  bed: new THREE.MeshStandardMaterial({ color: 0x23282f, roughness: 0.9 }),
  frame: new THREE.MeshStandardMaterial({ color: 0x1a1e24, roughness: 1 }),
  steel2: new THREE.MeshStandardMaterial({ color: 0x9aa3ad, metalness: 0.85, roughness: 0.35 }),
  paint: new THREE.MeshStandardMaterial({ color: 0x3b4a5e, metalness: 0.4, roughness: 0.5 }),
  wall: new THREE.MeshStandardMaterial({ color: 0x7a5530, roughness: 1, side: THREE.BackSide }),
  floor: new THREE.MeshStandardMaterial({ color: 0x3a2814, roughness: 1 }),
  side: new THREE.MeshStandardMaterial({ color: 0xb98a55, roughness: 0.85 }),
  mouth: new THREE.MeshBasicMaterial({ color: 0x120a04 }),
  shoe: new THREE.MeshStandardMaterial({ color: 0x111418, roughness: 0.9, side: THREE.DoubleSide, transparent: true, opacity: 0.55 }),
  bristle: new THREE.MeshStandardMaterial({ color: 0x050505, roughness: 1 }),
  rack: new THREE.MeshStandardMaterial({ color: 0x4a525e, metalness: 0.6, roughness: 0.5 }),
  none: new THREE.MeshBasicMaterial({ visible: false })
};
const LT = 70;                                       /* lungimea sculei de la vârf la piulița ER: aceeași la toate (locașul din magazie e la o înălțime) */
const DISC_R = 50;
const kindOf = k => k === "drill" ? "bore" : k === "hdrill" ? "hbore" : k === "router" ? "route" : k === "profile" ? "profile" : "disc";

/* ---- partea tăietoare + tija + piulița (originea = vârful, Z în sus). `kind`: bore | hbore | route | profile | disc ---- */
function makeBit(kind, dia, thk) {
  const g = new THREE.Group(), spin = new THREE.Group(); g.add(spin);
  const r = Math.max(1.2, dia / 2), isDr = kind === "bore" || kind === "hbore";
  if (kind === "disc") {
    const tk = Math.max(1.2, thk || 4);
    spin.add(new THREE.Mesh(new THREE.CylinderGeometry(DISC_R, DISC_R, tk, 48).rotateX(Math.PI / 2), M.disc));
    for (let i = 0; i < 24; i++) { const a = i * TAU / 24, tooth = new THREE.Mesh(new THREE.BoxGeometry(5, 6, tk + 1.2), M.dark); tooth.position.set(Math.cos(a) * DISC_R, Math.sin(a) * DISC_R, 0); tooth.rotation.z = a; spin.add(tooth); }
    spin.add(new THREE.Mesh(new THREE.CylinderGeometry(8, 8, LT, 20).rotateX(Math.PI / 2).translate(0, 0, LT / 2), M.steel));
    const nut = new THREE.Mesh(lathe([[0, 0], [14, 0], [19, 4], [19, 24], [15, 30], [11, 30], [0, 30]], 6), M.dark); nut.position.z = LT; g.add(nut);
    g.userData = { spin, kind }; return g;
  }
  const lf = isDr ? 46 : 34, z0 = isDr ? r * 0.6 : 0;
  spin.add(new THREE.Mesh(new THREE.CylinderGeometry(r, r, lf, 28).rotateX(Math.PI / 2).translate(0, 0, lf / 2 + z0), kind === "route" ? M.carb : kind === "profile" ? M.prof : M.steel));
  if (isDr) { const h = r / Math.tan(59 * Math.PI / 180); spin.add(new THREE.Mesh(new THREE.ConeGeometry(r, h, 28).rotateX(-Math.PI / 2).translate(0, 0, h / 2), M.steel)); }
  if (kind === "profile") spin.add(new THREE.Mesh(new THREE.ConeGeometry(r * 0.4, r, 28).rotateX(-Math.PI / 2).translate(0, 0, r / 2 - 0.1), M.prof));
  const nFl = isDr ? 2 : 3, turns = isDr ? 3.2 : 1.4;
  for (let k = 0; k < nFl && kind !== "profile"; k++) {
    const pts = []; for (let i = 0; i <= 36; i++) { const t = i / 36, a = k * TAU / nFl + t * turns * TAU; pts.push(new THREE.Vector3(Math.cos(a) * r * 1.01, Math.sin(a) * r * 1.01, z0 + t * lf)); }
    spin.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, Math.max(0.35, r * 0.09), 5), M.dark));
  }
  const sr = Math.max(6, Math.min(r, 10)), sl = Math.max(2, LT - (lf + z0));
  spin.add(new THREE.Mesh(new THREE.CylinderGeometry(sr, sr, sl, 24).rotateX(Math.PI / 2).translate(0, 0, lf + z0 + sl / 2), M.steel));
  const nut = new THREE.Mesh(lathe([[0, 0], [14, 0], [19, 4], [19, 24], [15, 30], [11, 30], [0, 30]], 6), M.dark); nut.position.z = LT; g.add(nut);
  g.userData = { spin, kind }; g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return g;
}

/* ---- capul: motorul de spindle, inele, papuc de aspirație, perie; `mount` primește scula ---- */
function makeHead() {
  const g = new THREE.Group(), mount = new THREE.Group(); g.add(mount);
  const motor = new THREE.Mesh(new THREE.CylinderGeometry(46, 46, 150, 32).rotateX(Math.PI / 2).translate(0, 0, 75), M.motor); motor.position.z = LT + 30; g.add(motor);
  for (let i = 0; i < 4; i++) { const ring = new THREE.Mesh(new THREE.CylinderGeometry(47.5, 47.5, 2.5, 32).rotateX(Math.PI / 2), M.dark); ring.position.z = LT + 100 + i * 30; g.add(ring); }
  const shoe = new THREE.Mesh(new THREE.CylinderGeometry(78, 70, 46, 36, 1, true).rotateX(Math.PI / 2), M.shoe); shoe.position.z = 38; g.add(shoe);
  const bristle = new THREE.Mesh(new THREE.TorusGeometry(74, 3.5, 6, 40), M.bristle); bristle.position.z = 14; g.add(bristle);
  g.userData = { mount, top: LT + 30 + 180 }; g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return g;
}

export function createCncView(host, opts) {
  opts = opts || {};
  const plan = opts.plan || globalThis.EBCncPlan;
  const R = new THREE.WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: !!opts.preserve });
  R.setPixelRatio(Math.min(globalThis.devicePixelRatio || 1, 2));
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
  R.domElement.style.cssText = "width:100%;height:100%;display:block;touch-action:none";
  host.appendChild(R.domElement);
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0e1218); scene.fog = new THREE.Fog(0x0e1218, 2500, 7500);
  const cam = new THREE.PerspectiveCamera(38, 1, 20, 14000); cam.up.set(0, 0, 1);
  scene.add(new THREE.HemisphereLight(0xdfe8ff, 0x2a2420, 0.9));
  const sun = new THREE.DirectionalLight(0xfff2dc, 1.7); sun.position.set(900, -700, 1500); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; scene.add(sun); scene.add(sun.target);
  const fill = new THREE.DirectionalLight(0x9fb8ff, 0.5); fill.position.set(-900, 800, 600); scene.add(fill);

  const world = new THREE.Group(); scene.add(world);
  let S = null, head = null, bit = null, pivot = null, bitKey = "~", beam = null, plate = null, pg = null, inner = null, contents = [], rackMinis = {}, showPaths = true;
  const st = { t: 0, playing: false, speed: 8, view: "iso", active: true, theta: -0.9, phi: 1.0, rad: 2400, target: new THREE.Vector3(), tt: new THREE.Vector3(), tr: 2400, follow: false };
  const api = { onTick: null, onEnd: null, get S() { return S; }, get progress() { return st.t; }, get playing() { return st.playing; }, set speed(v) { st.speed = v; }, get speed() { return st.speed; }, canvas: R.domElement };

  /* ---- așchii ---- */
  const NCH = 260, chPos = new Float32Array(NCH * 3), chVel = new Float32Array(NCH * 3), chLife = new Float32Array(NCH); let chI = 0;
  for (let i = 0; i < NCH; i++) chPos[i * 3 + 2] = -9999;
  const chGeo = new THREE.BufferGeometry(); chGeo.setAttribute("position", new THREE.BufferAttribute(chPos, 3));
  const chips = new THREE.Points(chGeo, new THREE.PointsMaterial({ color: 0xe9c48f, size: 3.2, sizeAttenuation: true, transparent: true, opacity: 0.95, depthWrite: false })); chips.frustumCulled = false; scene.add(chips);
  function emit(x, y, z, n) { for (let k = 0; k < n; k++) { const i = chI++ % NCH, a = Math.random() * TAU, v = 40 + Math.random() * 90; chPos[i * 3] = x; chPos[i * 3 + 1] = y; chPos[i * 3 + 2] = z; chVel[i * 3] = Math.cos(a) * v; chVel[i * 3 + 1] = Math.sin(a) * v; chVel[i * 3 + 2] = 40 + Math.random() * 110; chLife[i] = 0.9 + Math.random() * 0.8; } }
  function stepChips(dt) { for (let i = 0; i < NCH; i++) { if (chLife[i] <= 0) { chPos[i * 3 + 2] = -9999; continue; } chLife[i] -= dt; chVel[i * 3 + 2] -= 420 * dt; chPos[i * 3] += chVel[i * 3] * dt; chPos[i * 3 + 1] += chVel[i * 3 + 1] * dt; chPos[i * 3 + 2] = Math.max(chPos[i * 3 + 2] + chVel[i * 3 + 2] * dt, -(S ? S.panel.T : 18) + 0.5); } chGeo.attributes.position.needsUpdate = true; }

  /* ---- panou ---- */
  function woodTexture(L, W, seed) {
    const ppm = Math.min(2, 2048 / Math.max(L, W));
    const c = document.createElement("canvas"); c.width = Math.max(8, Math.round(L * ppm)); c.height = Math.max(8, Math.round(W * ppm));
    const x = c.getContext("2d");
    const gr = x.createLinearGradient(0, 0, 0, c.height); gr.addColorStop(0, "#d2a46c"); gr.addColorStop(0.5, "#c89a60"); gr.addColorStop(1, "#d6aa72"); x.fillStyle = gr; x.fillRect(0, 0, c.width, c.height);
    let s = seed; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;                    /* determinist: același panou, aceeași textură */
    for (let i = 0; i < Math.round(c.height / 3); i++) { x.strokeStyle = "rgba(" + (110 + rnd() * 40 | 0) + "," + (70 + rnd() * 30 | 0) + ",30," + (0.05 + rnd() * 0.12).toFixed(3) + ")"; x.lineWidth = 0.6 + rnd() * 1.4; const y = rnd() * c.height; x.beginPath(); x.moveTo(0, y); for (let px = 0; px <= c.width; px += 60) x.lineTo(px, y + Math.sin(px / 90 + i) * 2.2); x.stroke(); }
    return { canvas: c, ppm };
  }
  function topGeo(holes) {
    const L = S.panel.L, W = S.panel.W, sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(L, 0); sh.lineTo(L, W); sh.lineTo(0, W); sh.lineTo(0, 0);
    holes.forEach(b => { if (b.x - b.dia / 2 < 0 || b.y - b.dia / 2 < 0 || b.x + b.dia / 2 > L || b.y + b.dia / 2 > W) return; const h = new THREE.Path(); h.absarc(b.x, b.y, b.dia / 2, 0, TAU, true); sh.holes.push(h); });
    const g = new THREE.ShapeGeometry(sh, 24), p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / L, p.getY(i) / W);
    return g;
  }

  function clearWorld() {
    while (world.children.length) { const o = world.children.pop(); o.traverse(m => { if (m.geometry) m.geometry.dispose(); if (m.material && !Object.values(M).includes(m.material) && m.material.dispose) { if (m.material.map) m.material.map.dispose(); m.material.dispose(); } }); }
    head = null; bit = null; pivot = null; bitKey = "~"; contents = []; rackMinis = {}; pg = null; inner = null;
  }

  /* un strat de conținut = o față de sus (setup) cu găurile, traseele și textura ei */
  function makeContent(k, pre) {
    const L = S.panel.L, W = S.panel.W, T = S.panel.T, grp = new THREE.Group(), tx = woodTexture(L, W, 7 + k * 13);
    const base = document.createElement("canvas"); base.width = tx.canvas.width; base.height = tx.canvas.height; base.getContext("2d").drawImage(tx.canvas, 0, 0);
    const tex = new THREE.CanvasTexture(tx.canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = Math.min(8, R.capabilities.getMaxAnisotropy());
    const wm = new THREE.MeshStandardMaterial({ roughness: 0.75, metalness: 0, map: tex });
    const C = { k, grp, ctx: tx.canvas.getContext("2d"), base, tex, ppm: tx.ppm, top: null, bores: [], pre: pre || [], started: -1, painted: -1, edge: [] };
    C.top = new THREE.Mesh(topGeo(C.pre), wm); C.top.receiveShadow = true; grp.add(C.top);
    S.steps.forEach((s, i) => {
      if (s.setup !== k) return;
      if (s.t === "bore") {
        const r = s.dia / 2, dp = Math.min(s.depth, T), g = new THREE.Group(); g.visible = false; g.position.set(s.x, s.y, 0);
        const wall = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 28, 1, true).rotateX(Math.PI / 2).translate(0, 0, -0.5), M.wall), flo = new THREE.Mesh(new THREE.CircleGeometry(r, 28), M.floor);
        g.add(wall); if (!s.through && dp < T - 0.01) g.add(flo); g.userData = { wall, flo, dp };
        grp.add(g); C.bores.push({ g, step: s, i });
      } else if (s.t === "ebore" || s.t === "eslot") {
        /* deschiderea pe cant: disc (gaură) sau dreptunghi (lamelă), cu normala spre exterior; baza: x = pe cant, y = în sus, z = spre exterior */
        const d = s.dir, o = new THREE.Group(), m = s.t === "eslot" ? new THREE.Mesh(new THREE.PlaneGeometry(s.slot.len, Math.max(1.5, s.slot.thk)), M.mouth) : new THREE.Mesh(new THREE.CircleGeometry(s.dia / 2, 24), M.mouth);
        o.add(m); o.position.set(s.mouth[0] - d[0] * 0.15, s.mouth[1] - d[1] * 0.15, s.z); o.visible = false;
        o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(d[1], -d[0], 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(-d[0], -d[1], 0)));
        grp.add(o); C.edge.push({ o, step: s, i });
      }
    });
    const lp = [], rp = [];
    S.segs.forEach(sg => { if (sg.setup !== k || sg.orient) return; if (sg.k === "cut") lp.push(sg.a[0], sg.a[1], 0.6, sg.b[0], sg.b[1], 0.6); else if (sg.k === "rapid" && !sg.tc && sg.a[2] > 0 && sg.b[2] > 0) rp.push(sg.a[0], sg.a[1], 12, sg.b[0], sg.b[1], 12); });
    const mk = (arr, col, op) => { const gg = new THREE.BufferGeometry(); gg.setAttribute("position", new THREE.Float32BufferAttribute(arr, 3)); return new THREE.LineSegments(gg, new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: op })); };
    C.paths = new THREE.Group(); C.paths.add(mk(lp, 0xff5a4d, 0.55)); C.paths.add(mk(rp, 0x4dd08a, 0.3)); C.paths.visible = showPaths; grp.add(C.paths);
    return C;
  }

  function buildRack() {
    const mg = S.mag; if (!mg || !mg.slots.length) return;
    const rk = new THREE.Group(), n = mg.n, wlen = n * mg.pitch + 30, zNut = 30 + LT, T = S.panel.T, yc = S.panel.W / 2;
    const pl = new THREE.Mesh(new THREE.BoxGeometry(70, wlen, 8), M.rack); pl.position.set(mg.x, yc, zNut - 4); pl.castShadow = true; rk.add(pl);   /* piulița stă pe placă */
    [0, 1].forEach(i => { const h = zNut + T - 8, lg = new THREE.Mesh(new THREE.BoxGeometry(60, 10, h), M.rack); lg.position.set(mg.x, yc - wlen / 2 + 8 + i * (wlen - 16), -T + h / 2); rk.add(lg); });
    mg.slots.forEach(sl => { const b = makeBit(kindOf(sl.kind), sl.dia, 4); b.position.set(mg.x, sl.y, 30); rk.add(b); rackMinis[sl.id] = b; });
    world.add(rk);
  }

  api.load = function (scn) {
    clearWorld(); S = scn; if (!S || !S.ok) { st.t = 0; return; }
    const L = S.panel.L, W = S.panel.W, T = S.panel.T, cx = L / 2, cy = W / 2, cz = -T / 2;
    const bw = L + 640, bh = W + 640, bed = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 70), M.bed); bed.position.set(cx, cy, -T - 35); bed.receiveShadow = true; world.add(bed);
    const grid = []; for (let gx = -280; gx <= L + 280; gx += 60) grid.push(gx, -300, -T + 0.2, gx, W + 300, -T + 0.2); for (let gy = -280; gy <= W + 280; gy += 60) grid.push(-300, gy, -T + 0.2, L + 300, gy, -T + 0.2);
    const gg = new THREE.BufferGeometry(); gg.setAttribute("position", new THREE.Float32BufferAttribute(grid, 3)); world.add(new THREE.LineSegments(gg, new THREE.LineBasicMaterial({ color: 0x3b4450, transparent: true, opacity: 0.8 })));
    [[-14, W * 0.25], [-14, W * 0.75]].forEach(p => { const pin = new THREE.Mesh(new THREE.CylinderGeometry(9, 9, 22, 20).rotateX(Math.PI / 2), M.steel2); pin.position.set(p[0], p[1], -T + 11 - 1); pin.castShadow = true; world.add(pin); });
    const frame = new THREE.Mesh(new THREE.BoxGeometry(bw + 220, bh + 220, 380), M.frame); frame.position.set(cx, cy, -T - 70 - 190); world.add(frame);
    /* piesa: pivot în centru; stratul A = fața de sus, stratul B (setup 2) = fața de jos, rotit π în jurul pivotului */
    pg = new THREE.Group(); pg.position.set(cx, cy, cz); world.add(pg); inner = new THREE.Group(); inner.position.set(-cx, -cy, -cz); pg.add(inner);
    const box = new THREE.Mesh(new THREE.BoxGeometry(L, W, T), [M.side, M.side, M.side, M.side, M.none, M.none]); box.position.set(cx, cy, cz); box.castShadow = true; box.receiveShadow = true; inner.add(box);
    const A = makeContent(1, []); inner.add(A.grp); contents[1] = A;
    if (S.setups.length > 1) {
      const pre = S.steps.filter(s => s.t === "bore" && s.setup === 1 && s.through).map(s => ({ x: s.x, y: W - s.y, dia: s.dia }));
      const Bc = makeContent(2, pre); Bc.grp.position.set(0, W, -T); Bc.grp.rotation.x = Math.PI; inner.add(Bc.grp); contents[2] = Bc;
    }
    [-1, 1].forEach(sd => { const rl = new THREE.Mesh(new THREE.BoxGeometry(L + 900, 90, 70), M.steel2); rl.position.set(cx, sd < 0 ? -380 : W + 380, 120); world.add(rl); });
    beam = new THREE.Mesh(new THREE.BoxGeometry(120, W + 900, 70), M.paint); beam.position.set(0, cy, 560); beam.castShadow = true; world.add(beam);
    plate = new THREE.Mesh(new THREE.BoxGeometry(110, 50, 1), M.steel2); plate.castShadow = true; world.add(plate);
    head = makeHead(); world.add(head); buildRack();
    sun.target.position.set(cx, cy, 0); const e = Math.max(L, W) * 0.75 + 400; Object.assign(sun.shadow.camera, { left: -e, right: e, top: e, bottom: -e, near: 100, far: 4000 }); sun.shadow.camera.updateProjectionMatrix();
    sun.position.set(cx + 900, cy - 700, 1500);
    st.target.set(cx, cy, cz); st.tt.copy(st.target); st.rad = st.tr = Math.max(L, W) * 1.5 + 500; api.setView(st.view);
    st.t = 0; api.setProgress(0);
  };

  function setBit(id) {
    if (id === bitKey) return; bitKey = id;
    const mount = head.userData.mount; while (mount.children.length) { const o = mount.children.pop(); o.traverse(m => { if (m.geometry) m.geometry.dispose(); }); }
    bit = null; pivot = null; if (!id) return;
    const r = S.tools.filter(t => t.id === id)[0] || { kind: "router", dia: 8 };
    pivot = new THREE.Group(); bit = makeBit(kindOf(r.kind), r.dia, 4); pivot.add(bit); mount.add(pivot);
  }

  /* ---- vopsirea traseelor: incremental, pe segmente cronometrate ---- */
  function paint(C, t) {
    if (t < C.painted || C.painted < 0) { C.ctx.drawImage(C.base, 0, 0); C.painted = 0; }
    const T = S.panel.T, W = S.panel.W, ppm = C.ppm, segs = S.segs;
    for (let i = 0; i < segs.length; i++) {
      const s = segs[i]; if (s.t0 >= t) break; if (s.t1 <= C.painted || s.setup !== C.k || s.k !== "cut" || s.orient) continue;
      const f0 = s.dur > 0 ? clamp((C.painted - s.t0) / s.dur, 0, 1) : 0, f1 = s.dur > 0 ? clamp((t - s.t0) / s.dur, 0, 1) : 1; if (f1 <= f0) continue;
      const ax = s.a[0] + (s.b[0] - s.a[0]) * f0, ay = s.a[1] + (s.b[1] - s.a[1]) * f0, bx = s.a[0] + (s.b[0] - s.a[0]) * f1, by = s.a[1] + (s.b[1] - s.a[1]) * f1;
      const thr = s.through || Math.min(s.a[2], s.b[2]) <= -T + 0.01, x = C.ctx; x.lineCap = "round"; x.lineJoin = "round";
      const stroke = (w, col) => { x.strokeStyle = col; x.lineWidth = Math.max(1, w * ppm); x.beginPath(); x.moveTo(ax * ppm, (W - ay) * ppm); x.lineTo(bx * ppm, (W - by) * ppm); x.stroke(); };
      const dia = s.w || 8; stroke(dia + 1.6, "rgba(255,226,180,0.30)"); stroke(dia, thr ? "#0b0805" : "#4a3118"); stroke(dia * 0.55, thr ? "#000" : "#2d1d0d");
    }
    C.painted = t; C.tex.needsUpdate = true;
  }

  function borePhase(C, t) {                          /* găuri începute + adâncimea fiecăreia */
    let started = 0;
    C.bores.forEach(b => {
      const d = b.step.drill, u = d.t1 > d.t0 ? clamp((t - d.t0) / (d.t1 - d.t0), 0, 1) : (t >= d.t1 ? 1 : 0), z = d.z0 + (d.z1 - d.z0) * u, dep = clamp(-z, 0, b.g.userData.dp);
      if (dep > 0.001) { started++; b.g.visible = true; b.g.userData.wall.scale.z = dep; b.g.userData.flo.position.z = -dep; } else b.g.visible = false;
    });
    if (started !== C.started) { C.top.geometry.dispose(); C.top.geometry = topGeo(C.pre.concat(C.bores.filter(b => b.g.visible).map(b => ({ x: b.step.x, y: b.step.y, dia: b.step.dia })))); C.started = started; }
    C.edge.forEach(e => { const d = e.step.drill; e.o.visible = t > d.t0 + (d.t1 - d.t0) * 0.15; });
  }

  api.setProgress = function (t) {
    if (!S || !S.ok) return;
    st.t = clamp(t, 0, S.total);
    const at = plan.toolAt(S, st.t), step = at.step >= 0 ? S.steps[at.step] : null;
    contents.forEach(C => { if (C) { borePhase(C, st.t); paint(C, st.t); } });
    let ang = 0, lift = 0;                                    /* întoarcerea piesei: ridică și rotește */
    const fl = S.steps.filter(s => s.t === "flip")[0];
    if (fl) { if (st.t >= fl.t1) ang = Math.PI; else if (st.t > fl.t0) { const f = ease((st.t - fl.t0) / (fl.t1 - fl.t0)); ang = Math.PI * f; lift = Math.sin(Math.PI * f) * (S.panel.W / 2 + 60); } }
    pg.rotation.x = ang; pg.position.z = -S.panel.T / 2 + lift;
    setBit(at.tool);
    const o = at.orient;
    head.position.set(at.x, at.y, at.z);
    if (o) head.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(-o[0], -o[1], 0).normalize()); else head.quaternion.identity();
    if (bit && bit.userData.kind === "disc") {               /* discul: pe cant orizontal (marginea la poziția sculei); pe față, lama verticală pe direcția traseului */
      head.quaternion.identity(); pivot.rotation.set(0, 0, 0); bit.rotation.set(0, 0, 0); bit.position.set(0, 0, 0);
      if (o) bit.position.set(-o[0] * DISC_R, -o[1] * DISC_R, 0);
      else { bit.rotation.x = Math.PI / 2; bit.position.z = DISC_R; if (at.dir) pivot.rotation.z = Math.atan2(at.dir[1], at.dir[0]); }
    }
    const top = at.z + head.userData.top + 40;
    if (o) { const zz = Math.max(at.z + 200, 300); beam.position.x = at.x - o[0] * 150; plate.position.set(at.x - o[0] * 150, at.y - o[1] * 150 + 70, (zz + 560) / 2); plate.scale.z = Math.max(10, 560 - zz); }
    else { beam.position.x = at.x; plate.position.set(at.x, at.y + 70, (top + 560) / 2); plate.scale.z = Math.max(10, 560 - top); }
    Object.keys(rackMinis).forEach(id => { rackMinis[id].visible = id !== at.tool; });
    api._cut = !!((at.phase === "cut" || at.phase === "plunge") && (o ? true : at.z < 0.3)); api._at = at; api._step = step;
    if (api.onTick) api.onTick(st.t, at, step);
    if (st.follow) st.tt.set(at.x, at.y, Math.min(at.z, 0));
  };

  /* ---- cameră ---- */
  api.setView = function (v) {
    st.view = v; st.follow = v === "follow";
    if (!S) return;
    const L = S.panel.L, W = S.panel.W, T = S.panel.T, big = Math.max(L, W);
    if (v === "top") { st.theta = -Math.PI / 2; st.phi = 0.001; st.tr = big * 1.5 + 400; st.tt.set(L / 2, W / 2, -T / 2); }
    else if (v === "front") { st.theta = -Math.PI / 2; st.phi = 1.4; st.tr = big * 1.5 + 400; st.tt.set(L / 2, W / 2, 0); }
    else if (v === "follow") { st.phi = 1.0; st.tr = 520; if (api._at) st.tt.set(api._at.x, api._at.y, Math.min(api._at.z, 0)); }
    else if (v === "rack") { st.theta = Math.PI + 0.5; st.phi = 1.1; st.tr = 900; const mg = S.mag; st.tt.set(mg ? mg.x : -250, W / 2, 40); }
    else { st.theta = -0.9; st.phi = 1.0; st.tr = big * 1.5 + 500; st.tt.set(L / 2, W / 2, -T / 2); }
  };
  api.showPaths = function (on) { showPaths = !!on; contents.forEach(C => { if (C) C.paths.visible = showPaths; }); };
  api.play = function () { if (S && st.t >= S.total - 1e-6) api.setProgress(0); st.playing = true; };
  api.pause = function () { st.playing = false; };
  api.toggle = function () { st.playing ? api.pause() : api.play(); return st.playing; };
  api.setActive = function (a) { st.active = a; if (a) loop(); };

  let drag = null; const pts = new Map(); let pinch = 0;
  const cv = R.domElement;
  cv.addEventListener("pointerdown", e => { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); drag = [e.clientX, e.clientY]; if (pts.size === 2) { const a = [...pts.values()]; pinch = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]); } });
  cv.addEventListener("pointermove", e => {
    if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 2) { const a = [...pts.values()], d2 = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]); if (pinch) st.tr = clamp(st.tr * pinch / d2, 150, 9000); pinch = d2; return; }
    if (!drag) return; st.theta -= (e.clientX - drag[0]) * 0.006; st.phi = clamp(st.phi - (e.clientY - drag[1]) * 0.006, 0.001, 1.5); drag = [e.clientX, e.clientY];
  });
  const up = e => { pts.delete(e.pointerId); if (!pts.size) { drag = null; pinch = 0; } };
  cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
  cv.addEventListener("wheel", e => { e.preventDefault(); st.tr = clamp(st.tr * (1 + Math.sign(e.deltaY) * 0.1), 150, 9000); }, { passive: false });

  function resize() { const w = host.clientWidth || 640, h = host.clientHeight || 400; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
  let ro = null; if (typeof ResizeObserver !== "undefined") { ro = new ResizeObserver(resize); ro.observe(host); } resize();

  let last = 0, raf = 0;
  function loop(ts) {
    if (!st.active) { raf = 0; return; }
    raf = requestAnimationFrame(loop);
    ts = ts || performance.now(); const dt = Math.min(0.05, last ? (ts - last) / 1000 : 0.016); last = ts;
    if (S && S.ok && st.playing) {
      api.setProgress(st.t + dt * st.speed);
      if (st.t >= S.total - 1e-6) { st.playing = false; if (api.onEnd) api.onEnd(); }
    }
    if (bit && api._cut) bit.userData.spin.rotation.z += 60 * dt; else if (bit && st.playing && api._at && api._at.phase !== "swap") bit.userData.spin.rotation.z += 12 * dt;
    if (api._cut && st.playing && api._at && api._at.z < 0.5 && !api._at.orient) emit(api._at.x, api._at.y, 1, 2);
    stepChips(dt);
    st.target.lerp(st.tt, 0.12); st.rad += (st.tr - st.rad) * 0.12;
    const sp = Math.sin(st.phi), x = st.target.x + st.rad * sp * Math.cos(st.theta), y = st.target.y + st.rad * sp * Math.sin(st.theta), z = st.target.z + st.rad * Math.cos(st.phi);
    cam.position.set(x, y, z); cam.lookAt(st.target); R.render(scene, cam);
  }
  loop();
  api.dispose = function () { st.active = false; if (raf) cancelAnimationFrame(raf); if (ro) ro.disconnect(); clearWorld(); R.dispose(); if (R.domElement.parentNode) R.domElement.parentNode.removeChild(R.domElement); };
  api.snapshot = () => { R.render(scene, cam); return R.domElement.toDataURL("image/png"); };
  return api;
}
