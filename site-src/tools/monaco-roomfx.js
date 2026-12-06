/* Camera bucătăriei Monaco, „făcută cum trebuie” — numai pentru filmul cinematic (nu face parte din aplicație).
   Se încarcă în pagină după prima randare (window.__R = scena viewerului, pusă de cârligul din monaco-render.cjs).
   Dimensiuni în mm, scena în metri (MM). Camera: x 0..6750 (peretele din spate), z 0..4800, tavan 2800. */
import { THREE, MM } from "/app/geo3d.js";
const R = window.__R; if (!R) throw new Error("window.__R lipsește");
const W = 6750, D = 4800, H = 2800;
const sc = R.scene;
const rnd = (() => { let s = 7; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; })();
const tex = (cv, rx, ry) => { const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; if (rx) t.repeat.set(rx, ry); return t; };
function veins(g, x0, y0, w, h, n, col, aMin, aMax, lw) {
  for (let i = 0; i < n; i++) {
    g.strokeStyle = col.replace("A", (aMin + rnd() * (aMax - aMin)).toFixed(3)); g.lineWidth = lw[0] + rnd() * (lw[1] - lw[0]);
    g.beginPath(); let x = x0 + rnd() * w, y = y0 + rnd() * h; g.moveTo(x, y);
    const dx = (rnd() - .5) * 2, dy = (rnd() - .5) * 2;
    for (let k = 0; k < 14; k++) { x += dx * w * .06 + (rnd() - .5) * w * .05; y += dy * h * .06 + (rnd() - .5) * h * .05; g.lineTo(x, y); }
    g.stroke();
  }
}
/* 1. PODEAUA: gresie mare 1200 × 1200 mm, aspect piatră caldă (greige), lustruită, rost fin */
{
  const T = 1024, N = 2, cv = document.createElement("canvas"); cv.width = cv.height = T * N; const g = cv.getContext("2d");
  for (let ty = 0; ty < N; ty++) for (let tx = 0; tx < N; tx++) {
    const k = (rnd() - .5) * 14, x0 = tx * T, y0 = ty * T;
    g.fillStyle = `rgb(${Math.round(176 + k)},${Math.round(165 + k)},${Math.round(148 + k)})`; g.fillRect(x0, y0, T, T);
    for (let i = 0; i < 40; i++) { const r = 80 + rnd() * 220, cx = x0 + rnd() * T, cy = y0 + rnd() * T, gr = g.createRadialGradient(cx, cy, 0, cx, cy, r);
      const lite = rnd() < .5; gr.addColorStop(0, lite ? "rgba(255,250,240,.10)" : "rgba(120,104,84,.08)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x0, y0, T, T); }
    veins(g, x0, y0, T, T, 5, "rgba(130,112,90,A)", .05, .16, [1, 3]);
    veins(g, x0, y0, T, T, 3, "rgba(255,252,246,A)", .10, .22, [2, 5]);
    g.strokeStyle = "#6f6657"; g.lineWidth = 6; g.strokeRect(x0 + 2.5, y0 + 2.5, T - 5, T - 5);
  }
  const t = tex(cv, 1 / 2.4, 1 / 2.4);
  const m = R.floor.material; m.map = t; m.color.setHex(0xffffff); m.roughness = .16; m.clearcoat = .8; m.clearcoatRoughness = .1; m.envMapIntensity = 1.2; m.needsUpdate = true;
}
/* 2. PEREȚII: tencuială caldă; peretele din dreapta (cu colțul și spălătoria) în Aqua Splash (Pantone 14-4812, ~#7FC4C5), nuanță tămâiată */
{
  const plast = (hex) => new THREE.MeshStandardMaterial({ color: hex, roughness: .92, metalness: 0, side: THREE.DoubleSide });
  for (const P of R.pieces.values()) for (const m of P.meshes) {
    const w = m.userData.wall; if (!w) continue;
    const mat = plast(w.cx * 1000 > W - 500 ? 0x4fb0b2 : 0xb9ad9b);
    m.userData.base = mat; m.material = mat;
  }
}
/* 3. TAVANUL + banda LED aqua în ghips + spoturi îngropate */
const group = new THREE.Group(); R.scene.add(group);
const add = (o) => { group.add(o); return o; };
const aquaE = new THREE.MeshBasicMaterial({ color: 0x9ff3f0 }), warmE = new THREE.MeshBasicMaterial({ color: 0xffe2b8 });
{
  const cm = new THREE.Mesh(new THREE.PlaneGeometry(W * MM, D * MM), new THREE.MeshStandardMaterial({ color: 0xcfc7ba, roughness: .95, side: THREE.FrontSide }));
  cm.rotation.x = Math.PI / 2; cm.position.set(W / 2 * MM, H * MM, D / 2 * MM); add(cm);
  /* tavan fals: bandă perimetrală coborâtă 90 mm, cu LED aqua ascuns, lățime 220 mm */
  const bw = 220, bh = 90, mat = new THREE.MeshStandardMaterial({ color: 0xcfc7ba, roughness: .95 });
  const strip = (x, z, sx, sz) => { const b = new THREE.Mesh(new THREE.BoxGeometry(sx * MM, bh * MM, sz * MM), mat); b.position.set(x * MM, (H - bh / 2) * MM, z * MM); add(b); };
  strip(W / 2, bw / 2, W, bw); strip(W / 2, D - bw / 2, W, bw); strip(bw / 2, D / 2, bw, D); strip(W - bw / 2, D / 2, bw, D);
  const led = (x, z, sx, sz) => { const b = new THREE.Mesh(new THREE.BoxGeometry(sx * MM, 6 * MM, sz * MM), aquaE); b.position.set(x * MM, (H - bh - 3) * MM, z * MM); add(b); };
  led(W / 2, bw + 4, W - 2 * bw, 12); led(W / 2, D - bw - 4, W - 2 * bw, 12); led(bw + 4, D / 2, 12, D - 2 * bw); led(W - bw - 4, D / 2, 12, D - 2 * bw);
  const aq = (x, z, i) => { const l = new THREE.PointLight(0x7ff0ee, i, 5.5, 2); l.position.set(x * MM, (H - bh - 60) * MM, z * MM); l.castShadow = false; add(l); };
  aq(W * .25, 520, 2.6); aq(W * .75, 520, 2.6); aq(520, D * .5, 1.6); aq(W - 520, D * .5, 2.4);
  /* spoturi îngropate pe două linii: peste blat (z≈650) și peste insulă (z≈2300) */
  const disc = new THREE.CircleGeometry(48 * MM, 24); disc.rotateX(Math.PI / 2);
  const dl = (x, z) => { const d = new THREE.Mesh(disc, warmE); d.position.set(x * MM, (H - 1) * MM, z * MM); add(d);
    const r = new THREE.Mesh(new THREE.RingGeometry(48 * MM, 62 * MM, 24).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xb08a4f, metalness: 1, roughness: .3 })); r.position.set(x * MM, (H - 1.5) * MM, z * MM); add(r); };
  for (let x = 1900; x <= 6400; x += 700) dl(x, 800);
  for (let x = 2000; x <= 4900; x += 725) dl(x, 2300);
  const spot = (x, z, tx, tz, i) => { const s = new THREE.SpotLight(0xffd9aa, i, 6, .62, .7, 2); s.position.set(x * MM, (H - 20) * MM, z * MM); s.target.position.set(tx * MM, 0.9, tz * MM); s.castShadow = false; add(s); add(s.target); };
  spot(2900, 900, 2900, 330, 16); spot(4600, 900, 4600, 330, 16); spot(3350, 2300, 3350, 2300, 22); spot(1700, 900, 1000, 300, 10);
}
/* 4. FUNDUL BLATULUI: placă de ceramică cu vene (marmură caldă), 12 mm, de la blat la pensile */
{
  const cv = document.createElement("canvas"); cv.width = 4096; cv.height = 460; const g = cv.getContext("2d");
  g.fillStyle = "#e9e3d9"; g.fillRect(0, 0, 4096, 460);
  for (let i = 0; i < 30; i++) { const r = 100 + rnd() * 300, cx = rnd() * 4096, cy = rnd() * 460, gr = g.createRadialGradient(cx, cy, 0, cx, cy, r);
    gr.addColorStop(0, rnd() < .5 ? "rgba(255,255,255,.14)" : "rgba(150,132,108,.10)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, 4096, 460); }
  veins(g, 0, 0, 4096, 460, 14, "rgba(120,104,84,A)", .10, .30, [1, 4]); veins(g, 0, 0, 4096, 460, 6, "rgba(196,160,98,A)", .18, .40, [1, 3]);
  const t = tex(cv); const x0 = 1651, x1 = W, y0 = 884, y1 = 1450;
  const m = new THREE.Mesh(new THREE.BoxGeometry((x1 - x0) * MM, (y1 - y0) * MM, 12 * MM), new THREE.MeshPhysicalMaterial({ map: t, roughness: .22, clearcoat: .6, clearcoatRoughness: .12 }));
  m.position.set((x0 + x1) / 2 * MM, (y0 + y1) / 2 * MM, 6 * MM); add(m);
  /* bandă LED aqua sub pensile, pe placă (accent Pantone) */
  const l = new THREE.Mesh(new THREE.BoxGeometry((x1 - x0) * MM, 4 * MM, 8 * MM), aquaE); l.position.set((x0 + x1) / 2 * MM, (y1 - 2) * MM, 14 * MM); add(l);
}
/* 5. TREI PENDULE din alamă peste insulă */
{
  const brass = new THREE.MeshStandardMaterial({ color: 0xc9a25f, metalness: 1, roughness: .28, side: THREE.DoubleSide });
  for (const x of [2350, 3350, 4350]) {
    const z = 2300, yB = 1720;
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(110 * MM, 210 * MM, 240 * MM, 40, 1, true), brass); shade.position.set(x * MM, (yB + 120) * MM, z * MM); add(shade);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(55 * MM, 20, 14), warmE); bulb.position.set(x * MM, (yB + 40) * MM, z * MM); add(bulb);
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(2.5 * MM, 2.5 * MM, (H - yB - 240) * MM, 6), new THREE.MeshStandardMaterial({ color: 0x1a1a1a })); cord.position.set(x * MM, (yB + 240 + (H - yB - 240) / 2) * MM, z * MM); add(cord);
    const pl = new THREE.PointLight(0xffc88a, 5.5, 4.2, 2); pl.position.set(x * MM, (yB + 10) * MM, z * MM); pl.castShadow = false; add(pl);
  }
}
/* 6. LED aqua în soclul insulei (rost de umbră) */
{
  const l = new THREE.Mesh(new THREE.BoxGeometry(3600 * MM, 8 * MM, 6 * MM), aquaE); l.position.set(3350 * MM, 78 * MM, 2446 * MM); add(l);
  const pl = new THREE.PointLight(0x7ff0ee, .9, 2.2, 2); pl.position.set(3350 * MM, 0.12, 2560 * MM); add(pl);
}

/* 8. PLITĂ CU INDUCȚIE ȘI CHIUVETĂ în golurile blatului (aplicația le lasă goale în „Camera în 3D”); cotele vin din decupajele blatului din proiect */
{
  const wt = (window.__WT || [])[0], cuts = (wt && wt.cutouts) || [], TOP = 882;
  const glass = new THREE.MeshPhysicalMaterial({ color: 0x08090b, roughness: .07, metalness: .2, clearcoat: 1, clearcoatRoughness: .04 });
  const inox = new THREE.MeshStandardMaterial({ color: 0xb9bdc0, metalness: 1, roughness: .32 });
  const blk = new THREE.MeshStandardMaterial({ color: 0x15151a, metalness: .9, roughness: .3 });
  for (const c of cuts) {
    const cx = c.x * MM, z0 = c.y * MM, zc = z0 + c.d * MM / 2;
    if (c.kind === "hob") {
      const pl = new THREE.Mesh(new THREE.BoxGeometry((c.w + 20) * MM, 6 * MM, (c.d + 20) * MM), glass); pl.position.set(cx, (TOP + 3) * MM, zc - 0); add(pl);
      for (const [dx, dz, r] of [[-.25, -.22, 105], [.25, -.22, 105], [-.25, .22, 105], [.25, .22, 105]]) {
        const ring = new THREE.Mesh(new THREE.RingGeometry((r - 3) * MM, r * MM, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x9aa4a8 }));
        ring.position.set(cx + dx * c.w * MM, (TOP + 6.2) * MM, zc + dz * c.d * MM); add(ring); }
      const bar = new THREE.Mesh(new THREE.BoxGeometry(c.w * .5 * MM, .6 * MM, 6 * MM), new THREE.MeshBasicMaterial({ color: 0x7ff0ee })); bar.position.set(cx, (TOP + 6.3) * MM, zc + c.d * .42 * MM); add(bar);
    } else if (c.kind === "sink") {
      const bs = new THREE.Mesh(new THREE.BoxGeometry((c.w - 40) * MM, 4 * MM, (c.d - 40) * MM), inox); bs.position.set(cx, (TOP - 190) * MM, zc); add(bs);
      const rim = new THREE.Mesh(new THREE.BoxGeometry((c.w + 14) * MM, 3 * MM, (c.d + 14) * MM), inox); rim.position.set(cx, (TOP + 1.2) * MM, zc); add(rim);
      const hole = new THREE.Mesh(new THREE.BoxGeometry((c.w - 30) * MM, 2 * MM, (c.d - 30) * MM), new THREE.MeshStandardMaterial({ color: 0x23272a, metalness: .6, roughness: .5 })); hole.position.set(cx, (TOP + 2.8) * MM, zc); add(hole);
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(13 * MM, 13 * MM, 300 * MM, 20), blk); neck.position.set(cx + c.w * .22 * MM, (TOP + 150) * MM, z0 + 50 * MM); add(neck);
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(11 * MM, 11 * MM, 210 * MM, 20).rotateX(Math.PI / 2), blk); arm.position.set(cx + c.w * .22 * MM, (TOP + 300) * MM, z0 + 150 * MM); add(arm);
    }
  }
}
/* 7. ATMOSFERA: seară — fundal degrade aqua-noapte, lumina cheie mai joasă, expunere mai mare */
{
  const cv = document.createElement("canvas"); cv.width = 4; cv.height = 256; const g = cv.getContext("2d"), gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, "#143846"); gr.addColorStop(.55, "#0b222c"); gr.addColorStop(1, "#050f14"); g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
  const bg = new THREE.CanvasTexture(cv); bg.colorSpace = THREE.SRGBColorSpace; sc.background = bg;
  window.__MOODFX = (Rr) => { Rr.key.intensity *= .42; Rr.hemi.intensity *= .5; Rr.fill.intensity *= .5; Rr.renderer.toneMappingExposure = .98; };
  R.need = true;
}
window.__ROOMFX_OK = true;
