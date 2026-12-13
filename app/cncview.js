/* cncview.js — vedere 3D detaliată a unui fișier CNC (D-211, S.1c). Modul ES, ca viewer3d.js: three.js e cel local din vendor/.
   Primește scena din EBCncSim.buildScene() și o animă: freză și burghiu cu canale elicoidale care se rotesc, piuliță și motor
   de spindle, papuc de aspirație, portal și cap care urmează scula, masă cu rețea de vid, panou cu găuri DESCHISE (pereți și fund),
   trasee de freză pictate pe față, așchii și, la cerere, camera care urmărește scula.

   Unități: mm în scenă, Z în sus, fața de sus a panoului la z = 0, adâncimea e z negativ.
   Presupuneri la fel ca în ebanist-cncsim.js (origine, sensul lui Z, diametrul frezei de traseu: `routeDia`, FIȘIERUL nu îl spune).
   Nu simulează îndepărtarea reală de material: găurile sunt deschise în față și au perete, traseele sunt pictate (nu CSG). */
import { THREE } from "./geo3d.js";

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function lathe(pts, seg) { return new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg || 28).rotateX(Math.PI / 2); }   /* axa devine Z */

/* ---- scula: originea = vârful, Z în sus ---- */
function makeTool(kind, dia) {
  const g = new THREE.Group(), spin = new THREE.Group(); g.add(spin);
  const steel = new THREE.MeshStandardMaterial({ color: 0xc7ccd2, metalness: 0.9, roughness: 0.28 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x2b2f36, metalness: 0.6, roughness: 0.5 });
  const carb = new THREE.MeshStandardMaterial({ color: 0xd4a017, metalness: 0.7, roughness: 0.35 });
  const r = Math.max(1.2, dia / 2), lf = kind === "bore" ? 48 : 36, lt = kind === "bore" ? 70 : 60;
  const body = new THREE.Mesh(new THREE.CylinderGeometry(r, r, lf, 28).rotateX(Math.PI / 2).translate(0, 0, lf / 2 + (kind === "bore" ? r * 0.6 : 0)), kind === "bore" ? steel : carb);
  spin.add(body);
  if (kind === "bore") {                                   /* vârf 118° */
    const h = r / Math.tan(59 * Math.PI / 180);
    spin.add(new THREE.Mesh(new THREE.ConeGeometry(r, h, 28).rotateX(-Math.PI / 2).translate(0, 0, h / 2), steel));
  }
  const z0 = kind === "bore" ? r * 0.6 : 0, nFl = kind === "bore" ? 2 : 3, turns = kind === "bore" ? 3.2 : 1.4;
  for (let k = 0; k < nFl; k++) {                          /* canale elicoidale */
    const pts = []; for (let i = 0; i <= 36; i++) { const t = i / 36, a = k * TAU / nFl + t * turns * TAU; pts.push(new THREE.Vector3(Math.cos(a) * r * 1.01, Math.sin(a) * r * 1.01, z0 + t * lf)); }
    spin.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, Math.max(0.35, r * 0.09), 5), dark));
  }
  const sr = Math.max(6, Math.min(r, 10));                 /* tija */
  spin.add(new THREE.Mesh(new THREE.CylinderGeometry(sr, sr, lt - lf, 24).rotateX(Math.PI / 2).translate(0, 0, lf + (lt - lf) / 2 + z0), steel));
  const nut = new THREE.Mesh(lathe([[0, 0], [14, 0], [19, 4], [19, 24], [15, 30], [11, 30], [0, 30]], 6), dark);   /* piulița ER */
  nut.position.z = lt + z0; spin.add(nut);
  const motor = new THREE.Mesh(new THREE.CylinderGeometry(46, 46, 150, 32).rotateX(Math.PI / 2).translate(0, 0, 75), new THREE.MeshStandardMaterial({ color: 0x3a5a8a, metalness: 0.5, roughness: 0.4 }));
  motor.position.z = lt + z0 + 30; g.add(motor);           /* motorul nu se rotește vizibil */
  for (let i = 0; i < 4; i++) { const ring = new THREE.Mesh(new THREE.CylinderGeometry(47.5, 47.5, 2.5, 32).rotateX(Math.PI / 2), dark); ring.position.z = lt + z0 + 70 + i * 30; g.add(ring); }
  const shoe = new THREE.Mesh(new THREE.CylinderGeometry(78, 70, 46, 36, 1, true).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x111418, roughness: 0.9, side: THREE.DoubleSide, transparent: true, opacity: 0.55 }));
  shoe.position.z = 38; g.add(shoe);
  const bristle = new THREE.Mesh(new THREE.TorusGeometry(74, 3.5, 6, 40), new THREE.MeshStandardMaterial({ color: 0x050505, roughness: 1 }));
  bristle.position.z = 14; g.add(bristle);
  g.userData = { spin, top: lt + z0 + 180, dia };
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return g;
}

export function createCncView(host, opts) {
  opts = opts || {};
  const sim = opts.sim || globalThis.EBCncSim;
  const routeDia = opts.routeDia || 16;
  const R = new THREE.WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: !!opts.preserve });
  R.setPixelRatio(Math.min(globalThis.devicePixelRatio || 1, 2));
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
  R.domElement.style.cssText = "width:100%;height:100%;display:block;touch-action:none";
  host.appendChild(R.domElement);
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0e1218); scene.fog = new THREE.Fog(0x0e1218, 2500, 6500);
  const cam = new THREE.PerspectiveCamera(38, 1, 20, 12000); cam.up.set(0, 0, 1);
  scene.add(new THREE.HemisphereLight(0xdfe8ff, 0x2a2420, 0.9));
  const sun = new THREE.DirectionalLight(0xfff2dc, 1.7); sun.position.set(900, -700, 1500); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; scene.add(sun); scene.add(sun.target);
  const fill = new THREE.DirectionalLight(0x9fb8ff, 0.5); fill.position.set(-900, 800, 600); scene.add(fill);

  const world = new THREE.Group(); scene.add(world);     /* se golește la load() */
  let S = null, tool = null, toolKey = "", ctex = null, cctx = null, ppm = 1, topMesh = null, boreMeshes = [], startedBores = -1, lastPaintD = -1, panel = null;
  let beam = null, plate = null, rails = [], pathLines = null;
  const st = { d: 0, playing: false, speed: 1, view: "iso", active: true, theta: -0.9, phi: 1.0, rad: 2400, target: new THREE.Vector3(), tt: new THREE.Vector3(), tr: 2400, follow: false };
  const api = { onTick: null, get S() { return S; }, get progress() { return st.d; }, get playing() { return st.playing; }, set speed(v) { st.speed = v; }, get speed() { return st.speed; }, canvas: R.domElement };
  const mats = {
    wood: () => new THREE.MeshStandardMaterial({ roughness: 0.75, metalness: 0 }),
    wall: new THREE.MeshStandardMaterial({ color: 0x7a5530, roughness: 1, side: THREE.BackSide }),
    floor: new THREE.MeshStandardMaterial({ color: 0x3a2814, roughness: 1 }),
    side: new THREE.MeshStandardMaterial({ color: 0xb98a55, roughness: 0.85 }),
    bed: new THREE.MeshStandardMaterial({ color: 0x23282f, roughness: 0.9 }),
    steel: new THREE.MeshStandardMaterial({ color: 0x9aa3ad, metalness: 0.85, roughness: 0.35 }),
    paint: new THREE.MeshStandardMaterial({ color: 0x3b4a5e, metalness: 0.4, roughness: 0.5 })
  };

  /* ---- chips ---- */
  const NCH = 260, chPos = new Float32Array(NCH * 3), chVel = new Float32Array(NCH * 3), chLife = new Float32Array(NCH); let chI = 0;
  for (let i = 0; i < NCH; i++) chPos[i * 3 + 2] = -9999;
  const chGeo = new THREE.BufferGeometry(); chGeo.setAttribute("position", new THREE.BufferAttribute(chPos, 3));
  const chips = new THREE.Points(chGeo, new THREE.PointsMaterial({ color: 0xe9c48f, size: 3.2, sizeAttenuation: true, transparent: true, opacity: 0.95, depthWrite: false })); chips.frustumCulled = false; scene.add(chips);
  function emit(x, y, z, n) { for (let k = 0; k < n; k++) { const i = chI++ % NCH, a = Math.random() * TAU, v = 40 + Math.random() * 90; chPos[i * 3] = x; chPos[i * 3 + 1] = y; chPos[i * 3 + 2] = z; chVel[i * 3] = Math.cos(a) * v; chVel[i * 3 + 1] = Math.sin(a) * v; chVel[i * 3 + 2] = 40 + Math.random() * 110; chLife[i] = 0.9 + Math.random() * 0.8; } }
  function stepChips(dt) { for (let i = 0; i < NCH; i++) { if (chLife[i] <= 0) { chPos[i * 3 + 2] = -9999; continue; } chLife[i] -= dt; chVel[i * 3 + 2] -= 420 * dt; chPos[i * 3] += chVel[i * 3] * dt; chPos[i * 3 + 1] += chVel[i * 3 + 1] * dt; chPos[i * 3 + 2] = Math.max(chPos[i * 3 + 2] + chVel[i * 3 + 2] * dt, -(S ? S.panel.T : 18) + 0.5); } chGeo.attributes.position.needsUpdate = true; }

  /* ---- panou ---- */
  function woodTexture(L, W) {
    ppm = Math.min(2, 2048 / Math.max(L, W));
    const c = document.createElement("canvas"); c.width = Math.max(8, Math.round(L * ppm)); c.height = Math.max(8, Math.round(W * ppm));
    const x = c.getContext("2d"); cctx = x;
    const gr = x.createLinearGradient(0, 0, 0, c.height); gr.addColorStop(0, "#d2a46c"); gr.addColorStop(0.5, "#c89a60"); gr.addColorStop(1, "#d6aa72"); x.fillStyle = gr; x.fillRect(0, 0, c.width, c.height);
    let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;                    /* determinist: același panou, aceeași textură */
    for (let i = 0; i < Math.round(c.height / 3); i++) { x.strokeStyle = "rgba(" + (110 + rnd() * 40 | 0) + "," + (70 + rnd() * 30 | 0) + ",30," + (0.05 + rnd() * 0.12).toFixed(3) + ")"; x.lineWidth = 0.6 + rnd() * 1.4; const y = rnd() * c.height; x.beginPath(); x.moveTo(0, y); for (let px = 0; px <= c.width; px += 60) x.lineTo(px, y + Math.sin(px / 90 + i) * 2.2); x.stroke(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Math.min(8, R.capabilities.getMaxAnisotropy()); ctex = t; return t;
  }
  function buildTop(count) {
    const L = S.panel.L, W = S.panel.W, sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(L, 0); sh.lineTo(L, W); sh.lineTo(0, W); sh.lineTo(0, 0);
    for (let i = 0; i < count; i++) { const b = S.bores[i]; if (b.x < 0 || b.y < 0 || b.x > L || b.y > W) continue; const h = new THREE.Path(); h.absarc(b.x, b.y, b.dia / 2, 0, TAU, true); sh.holes.push(h); }
    const g = new THREE.ShapeGeometry(sh, 24), p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / L, p.getY(i) / W);
    return g;
  }
  function boreDepthAt(step, d) { const u = d - step.start - step.rapid; if (u <= 0) return 0; const sf = step.plunge - step.depth; return clamp(-sf + u, 0, step.depth); }

  function clearWorld() { while (world.children.length) { const o = world.children.pop(); o.traverse(m => { if (m.geometry) m.geometry.dispose(); if (m.material && !Object.values(mats).includes(m.material) && m.material.dispose) m.material.dispose(); }); } boreMeshes = []; tool = null; toolKey = ""; startedBores = -1; lastPaintD = -1; pathLines = null; }

  api.load = function (scn) {
    clearWorld(); S = scn; if (!S || !S.ok) { st.d = 0; return; }
    const L = S.panel.L, W = S.panel.W, T = S.panel.T;
    /* masă: placă sacrificială cu rețea de vid + corp + opritori */
    const bw = L + 640, bh = W + 640, bed = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 70), mats.bed); bed.position.set(L / 2, W / 2, -T - 35); bed.receiveShadow = true; world.add(bed);
    const grid = []; for (let gx = -280; gx <= L + 280; gx += 60) grid.push(gx, -300, -T + 0.2, gx, W + 300, -T + 0.2); for (let gy = -280; gy <= W + 280; gy += 60) grid.push(-300, gy, -T + 0.2, L + 300, gy, -T + 0.2);
    const gg = new THREE.BufferGeometry(); gg.setAttribute("position", new THREE.Float32BufferAttribute(grid, 3)); world.add(new THREE.LineSegments(gg, new THREE.LineBasicMaterial({ color: 0x3b4450, transparent: true, opacity: 0.8 })));
    [[-14, W * 0.25], [-14, W * 0.75]].forEach(p => { const pin = new THREE.Mesh(new THREE.CylinderGeometry(9, 9, 22, 20).rotateX(Math.PI / 2), mats.steel); pin.position.set(p[0], p[1], -T + 11 - 1); pin.castShadow = true; world.add(pin); });
    const frame = new THREE.Mesh(new THREE.BoxGeometry(bw + 220, bh + 220, 380), new THREE.MeshStandardMaterial({ color: 0x1a1e24, roughness: 1 })); frame.position.set(L / 2, W / 2, -T - 70 - 190); world.add(frame);
    /* panou: laterale (cutie fără față de sus) + fața de sus textură cu găuri */
    const sideMats = [mats.side, mats.side, mats.side, mats.side, new THREE.MeshBasicMaterial({ visible: false }), mats.floor];
    panel = new THREE.Mesh(new THREE.BoxGeometry(L, W, T), sideMats); panel.position.set(L / 2, W / 2, -T / 2); panel.castShadow = true; panel.receiveShadow = true; world.add(panel);
    const wm = mats.wood(); wm.map = woodTexture(L, W);
    woodBase = document.createElement("canvas"); woodBase.width = cctx.canvas.width; woodBase.height = cctx.canvas.height; woodBase.getContext("2d").drawImage(cctx.canvas, 0, 0);
    topMesh = new THREE.Mesh(buildTop(0), wm); topMesh.receiveShadow = true; world.add(topMesh);
    S.bores.forEach(b => {
      const r = b.dia / 2, dep = Math.min(b.depth, T), grp = new THREE.Group(); grp.visible = false; grp.position.set(b.x, b.y, 0);
      const wall = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 28, 1, true).rotateX(Math.PI / 2).translate(0, 0, -0.5), mats.wall);
      const flo = new THREE.Mesh(new THREE.CircleGeometry(r, 28), mats.floor);
      grp.add(wall); if (b.depth < T - 0.01) grp.add(flo);
      grp.userData = { wall, flo, dep }; world.add(grp); boreMeshes.push(grp);
    });
    /* trasee programate (previzualizare) + deplasări rapide */
    const lp = [], rp = []; let prev = [0, 0];
    S.steps.forEach(s => {
      rp.push(prev[0], prev[1], 12, s.to[0], s.to[1], 12);
      if (s.t === "route") { const P = S.routes[s.ref].pts; for (let i = 1; i < P.length; i++) lp.push(P[i - 1][0], P[i - 1][1], 0.6, P[i][0], P[i][1], 0.6); prev = P[P.length - 1]; } else prev = s.to;
    });
    const mk = (arr, col, op) => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(arr, 3)); return new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: op })); };
    pathLines = new THREE.Group(); pathLines.add(mk(lp, 0xff5a4d, 0.55)); pathLines.add(mk(rp, 0x4dd08a, 0.35)); world.add(pathLines);
    /* portal: șine, grindă, placă de cap */
    [-1, 1].forEach(sd => { const rl = new THREE.Mesh(new THREE.BoxGeometry(L + 900, 90, 70), mats.steel); rl.position.set(L / 2, sd < 0 ? -380 : W + 380, 120); world.add(rl); rails.push(rl); });
    beam = new THREE.Mesh(new THREE.BoxGeometry(120, W + 900, 70), mats.paint); beam.position.set(0, W / 2, 560); beam.castShadow = true; world.add(beam);
    plate = new THREE.Mesh(new THREE.BoxGeometry(110, 50, 1), mats.steel); plate.castShadow = true; world.add(plate);
    sun.target.position.set(L / 2, W / 2, 0); const e = Math.max(L, W) * 0.75 + 300; Object.assign(sun.shadow.camera, { left: -e, right: e, top: e, bottom: -e, near: 100, far: 4000 }); sun.shadow.camera.updateProjectionMatrix();
    sun.position.set(L / 2 + 900, W / 2 - 700, 1500);
    st.target.set(L / 2, W / 2, -T / 2); st.tt.copy(st.target); st.rad = st.tr = Math.max(L, W) * 1.5 + 500; api.setView(st.view);
    st.d = 0; lastPaintD = -1; startedBores = -1; api.setProgress(0);
  };

  function paint(d) {
    if (!cctx) return;
    if (d < lastPaintD || lastPaintD < 0) { cctx.drawImage(woodBase, 0, 0); lastPaintD = 0; }
    const T = S.panel.T, Wd = S.panel.W;
    S.steps.forEach(s => {
      if (s.t !== "route" || s.start > d) return;
      const P = S.routes[s.ref].pts, u0 = lastPaintD - s.start - s.rapid - s.plunge, u1 = d - s.start - s.rapid - s.plunge;
      if (u1 <= 0 || u0 >= s.cut) return;
      const a = Math.max(0, u0), b = Math.min(s.cut, u1); if (b <= a) return;
      const seg = pos(P, a, b), dia = routeDia, thr = s.depth >= T - 0.01;
      const stroke = (w, col) => { cctx.lineCap = "round"; cctx.lineJoin = "round"; cctx.strokeStyle = col; cctx.lineWidth = w * ppm; cctx.beginPath(); seg.forEach((q, i) => { const X = q[0] * ppm, Y = (Wd - q[1]) * ppm; if (i) cctx.lineTo(X, Y); else cctx.moveTo(X, Y); }); cctx.stroke(); };
      stroke(dia + 1.6, "rgba(255,226,180,0.35)"); stroke(dia, thr ? "#0b0805" : "#4a3118"); stroke(dia * 0.55, thr ? "#000" : "#2d1d0d");
    });
    lastPaintD = d; ctex.needsUpdate = true;
  }
  let woodBase = null;
  function pos(P, a, b) {                                     /* subtraseul între distanțele a..b pe poliliniile traseului */
    const out = []; let acc = 0;
    for (let i = 1; i < P.length; i++) {
      const sl = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]), s0 = acc, s1 = acc + sl; acc = s1;
      if (s1 < a || s0 > b || sl === 0) continue;
      const f0 = (Math.max(a, s0) - s0) / sl, f1 = (Math.min(b, s1) - s0) / sl;
      const p0 = [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * f0, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * f0], p1 = [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * f1, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * f1];
      if (!out.length) out.push(p0); out.push(p1);
    }
    return out;
  }

  function place(t) {
    const key = t.kind + ":" + t.dia;
    if (key !== toolKey) { if (tool) { world.remove(tool); tool.traverse(m => { if (m.geometry) m.geometry.dispose(); }); } tool = makeTool(t.kind, t.dia); world.add(tool); toolKey = key; }
    tool.position.set(t.x, t.y, -t.z);
    const top = -t.z + tool.userData.top + 40;
    beam.position.x = t.x; plate.position.set(t.x, t.y + 70, (top + 560) / 2); plate.scale.z = Math.max(10, 560 - top);
  }

  api.setProgress = function (d) {
    if (!S || !S.ok) return;
    st.d = clamp(d, 0, S.total);
    const at = sim.toolAt(S, st.d), step = at.step >= 0 ? S.steps[at.step] : null;
    /* găuri: câte au început + adâncimea curentă a fiecăreia */
    let started = 0;
    S.steps.forEach(s => { if (s.t === "bore") { const dep = boreDepthAt(s, st.d), grp = boreMeshes[s.ref]; if (!grp) return; if (dep > 0.001) { started = Math.max(started, s.ref + 1); grp.visible = true; const dv = Math.min(dep, S.panel.T); grp.userData.wall.scale.z = dv; grp.userData.flo.position.z = -dv; } else grp.visible = false; } });
    if (started !== startedBores) { topMesh.geometry.dispose(); topMesh.geometry = buildTop(started); startedBores = started; }
    paint(st.d);
    if (step) place({ kind: step.t === "bore" ? "bore" : "route", dia: step.t === "bore" ? step.dia : routeDia, x: at.x, y: at.y, z: at.z });
    const cutting = step && (at.phase === "cut" || (at.phase === "plunge" && at.z > 0) || (step.t === "bore" && at.phase === "retract" && at.z > 0.5));
    api._cut = !!(cutting && at.z > 0.3); api._at = at;
    if (api.onTick) api.onTick(st.d, at, step);
    if (st.follow && step) st.tt.set(at.x, at.y, -at.z);
  };

  /* ---- camera ---- */
  api.setView = function (v) {
    st.view = v; st.follow = v === "follow";
    if (!S) return;
    const L = S.panel.L, W = S.panel.W, T = S.panel.T, big = Math.max(L, W);
    if (v === "top") { st.theta = -Math.PI / 2; st.phi = 0.001; st.tr = big * 1.5 + 400; st.tt.set(L / 2, W / 2, -T / 2); }
    else if (v === "front") { st.theta = -Math.PI / 2; st.phi = 1.4; st.tr = big * 1.5 + 400; st.tt.set(L / 2, W / 2, 0); }
    else if (v === "follow") { st.phi = 1.0; st.tr = 520; if (api._at) st.tt.set(api._at.x, api._at.y, -api._at.z); }
    else { st.theta = -0.9; st.phi = 1.0; st.tr = big * 1.5 + 500; st.tt.set(L / 2, W / 2, -T / 2); }
  };
  api.setProgressFrac = f => api.setProgress((S ? S.total : 0) * f);
  api.play = function () { if (S && st.d >= S.total - 1e-6) api.setProgress(0); st.playing = true; };
  api.pause = function () { st.playing = false; };
  api.toggle = function () { st.playing ? api.pause() : api.play(); return st.playing; };
  api.setActive = function (a) { st.active = a; if (a) loop(); };
  api.setRouteDia = d => { opts.routeDia = d; };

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
      const nd = st.d + 520 * st.speed * dt; api.setProgress(nd);
      if (st.d >= S.total - 1e-6) { st.playing = false; if (api.onEnd) api.onEnd(); }
    }
    if (tool && api._cut) tool.userData.spin.rotation.z += 60 * dt; else if (tool && st.playing) tool.userData.spin.rotation.z += 20 * dt;
    if (api._cut && st.playing && api._at) emit(api._at.x, api._at.y, 1, 2);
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
