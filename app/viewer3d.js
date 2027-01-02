/* =====================================================================
   Ebanist — viewer 3D WebGL (PBR)
   -------------------------------------------------------------------
   Fișier separat de index.html: e modul ES, iar index.html rămâne fișierul
   care se editează de pe telefon. three.js e local în vendor/ — aplicația
   trebuie să meargă în atelier fără rețea.

   render3D() din index.html RĂMÂNE NEATINS: el produce SVG-ul folosit la
   export JPG, la desenul tehnic, la miniaturi și la vederea camerei.
   Aici se desenează previzualizarea principală și Studioul 3D.

   4.29 — ce s-a schimbat:
     - un mesh per PANOU, grupat pe PIESA FIZICĂ (`pk` din buildCore): se
       poate selecta, izola, deschide (uși, sertare) fără să se miște restul;
     - lemnul are fibră colorată, proiectată pe piesă (triplanar în
       coordonatele ei de repaus): fibra nu „alunecă" când ușa se deschide;
     - studio: fundal în degrade, lumină de umplere din emisferă, umbră de
       contact sub corp;
     - feroneria și găurile vin din Modelul de Operații (ebanist-ops.js):
       ce se vede în 3D e exact ce scrie pe fișa piesei.

   Citește din scope-ul global al index.html: buildModule, matById, VIEW,
   roleMatId, PIECE_MAT_ROLE, deriveCarcass, carcassParams, generateOperations.
   ===================================================================== */

/* Percorsi diretti, NIENTE importmap: gli importmap arrivano solo con
   iOS 16.4 / Chrome 89. */
import { THREE, MM, pcOf, isRectPC, buildPrism, buildWall, buildVPrism, buildPrism3, boundsOf, matKeyOf, explodeBoxes } from "./geo3d.js";
import { RoomEnvironment } from "./vendor/RoomEnvironment.js";
import { rboxGeom, latheGeom, cylGeom } from "./hwmesh.js";

/* ============ 1. FIBRA LEMNOASĂ (procedurală, zero fișiere) ========== */
/* Un factor de luminanță în jurul lui 1, nu o culoare: culoarea o dă
   materialul. Așa aceeași textură servește stejarul și nucul. Fibra
   curge pe verticală (axa v a texturii). */
/* anizotropia: citită din placa video la boot (max 8); texturile apar mai clare de la unghi mic */
let ANISO = 4;
function makeWoodTexture(seed = 1, size = 1024) {
  const cv = document.createElement("canvas"); cv.width = cv.height = size;
  const g = cv.getContext("2d");
  let s = seed * 9301 + 49297;
  const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  const img = g.createImageData(size, size), d = img.data;
  /* inele: sinusoide deformate pe x, cu frecvență care variază — asta dă
     desenul de „flacără" al plăcii tăiate tangențial */
  const ph = [], amp = [], fr = [];
  /* frecvențe ÎNTREGI pe v: textura se repetă fără cusătură pe verticală */
  for (let i = 0; i < 5; i++) { ph.push(rnd() * 6.283); amp.push(0.25 + rnd() * 0.55); fr.push(1 + Math.floor(rnd() * 3)); }
  /* benzi de culoare mai late, ca la placa reală: câteva fâșii mai închise */
  const band = []; for (let i = 0; i < 4; i++) band.push([rnd(), 0.02 + rnd() * 0.05, 0.02 + rnd() * 0.03]);
  /* pori: dungi scurte pe direcția fibrei, ca la stejarul real */
  const pores = new Float32Array(size * size), nP = Math.round(size * size / 120);
  for (let i = 0; i < nP; i++) {
    const px = Math.floor(rnd() * size), py = Math.floor(rnd() * size), ln = 4 + Math.floor(rnd() * 16), st = 0.08 + rnd() * 0.2;
    for (let j = 0; j < ln; j++) { const k = ((py + j) % size) * size + px, a = st * Math.sin(Math.PI * (j + 0.5) / ln); if (a > pores[k]) pores[k] = a; }
  }
  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      /* spațiere neregulată: u e deformat lent, ca să nu apară dungi egale */
      const uu = u + 0.018 * Math.sin(u * 6.283 * 3 + ph[0]) + 0.01 * Math.sin(u * 6.283 * 9 + ph[1] + v * 6.283);
      let w = uu * 20 * 6.283;
      for (let i = 0; i < 5; i++) w += amp[i] * 2.4 * Math.sin(v * 6.283 * fr[i] + ph[i] + u * 3.1 * (i + 1));
      const A = 0.62 + 0.38 * Math.sin(u * 6.283 * 2.3 + v * 6.283 + ph[2]);
      const ring = A * Math.pow(0.5 + 0.5 * Math.sin(w), 2.6);
      const fine = 0.5 + 0.5 * Math.sin(u * 6.283 * 180 + Math.sin(v * 6.283 * 3 + u * 11) * 1.4);
      let b = 0; for (const [c, wd, k] of band) { const du = Math.min(Math.abs(u - c), 1 - Math.abs(u - c)); if (du < wd) b += k * (1 - du / wd); }
      const n = rnd();
      let f = 0.97 - 0.24 * ring - 0.05 * fine - b * 1.8 + (n - 0.5) * 0.04 - pores[y * size + x];
      f = Math.max(0, Math.min(1, f));
      const k = (y * size + x) * 4, c = Math.round(f * 255);
      d[k] = c; d[k + 1] = c; d[k + 2] = c; d[k + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.NoColorSpace;
  tex.anisotropy = ANISO;
  return tex;
}


/* Uni melaminic: nu e plat, are un grăunte fin izotrop (aproape invizibil
   de aproape, dar rupe aspectul de plastic neted). Factor de luminanță ~1. */
function makeFineTexture(seed = 3, size = 256) {
  const cv = document.createElement("canvas"); cv.width = cv.height = size;
  const g = cv.getContext("2d"), img = g.createImageData(size, size), d = img.data;
  let s = seed * 7919 + 104729;
  const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  const base = new Float32Array(size * size);
  for (let i = 0; i < base.length; i++) base[i] = rnd();
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    /* două scări: zgomot pe pixel + o ondulare largă (petele plăcii) */
    const a = base[y * size + x], b = base[((y + 1) % size) * size + (x + 1) % size];
    const m = 0.5 + 0.5 * Math.sin(x / size * 6.283 * 3 + Math.sin(y / size * 6.283 * 2) * 1.7);
    const f = 0.965 + 0.02 * (a + b - 1) + 0.014 * m;
    const k = (y * size + x) * 4, c = Math.round(Math.max(0, Math.min(1, f)) * 255);
    d[k] = d[k + 1] = d[k + 2] = c; d[k + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.colorSpace = THREE.NoColorSpace; tex.anisotropy = ANISO;
  return tex;
}


/* ============ 1b. OCLUZIE AMBIENTALĂ ÎN SPAȚIUL ECRANULUI (SSAO) =======
   Trei treceri la jumătate de rezoluție: (1) normale + adâncime într-o țintă
   cu textură de adâncime, (2) ocluzia (hemisferă orientată după normală,
   12 eșantioane rotite cu un zgomot 4×4), (3) estompare 4×4. Materialele
   panourilor citesc rezultatul din shader (uAoTex) și îl înmulțesc cu lumina.
   Fără WebGL2 sau la eroare se oprește singur și rămâne ocluzia simulată. */
const SSAO = {
  enabled: true, rtN: null, rtA: null, rtB: null, quad: null, scene: null, cam: null, aoMat: null, blurMat: null, nrm: null,
  U: { uAoTex: { value: null }, uAoInv: { value: new THREE.Vector2(1, 1) }, uAoOn: { value: 0 }, uAoK: { value: 3 } },
};
const SSAO_VERT = "varying vec2 vUv;\nvoid main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }";
const SSAO_FRAG = `
uniform sampler2D tNormal; uniform sampler2D tDepth; uniform sampler2D tNoise;
uniform mat4 uProj; uniform mat4 uProjInv; uniform vec2 uNoiseScale; uniform float uRadius; uniform float uBias;
uniform vec3 uKernel[SAMPLES];
varying vec2 vUv;
vec3 viewPos(vec2 uv, float d){ vec4 v = uProjInv * vec4(uv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0); return v.xyz / v.w; }
void main(){
  float d = texture2D(tDepth, vUv).x;
  if (d >= 0.99999) { gl_FragColor = vec4(1.0); return; }
  vec3 P = viewPos(vUv, d);
  vec3 N = normalize(texture2D(tNormal, vUv).xyz * 2.0 - 1.0);
  vec3 rv = normalize(texture2D(tNoise, vUv * uNoiseScale).xyz * 2.0 - 1.0);
  vec3 T = normalize(rv - N * dot(rv, N)); vec3 B = cross(N, T); mat3 TBN = mat3(T, B, N);
  float occ = 0.0;
  for (int i = 0; i < SAMPLES; i++) {
    vec3 sp = P + TBN * uKernel[i] * uRadius;
    vec4 o = uProj * vec4(sp, 1.0); vec2 suv = o.xy / o.w * 0.5 + 0.5;
    float sd = texture2D(tDepth, suv).x;
    vec3 sP = viewPos(suv, sd);
    float rc = smoothstep(0.0, 1.0, uRadius / max(abs(P.z - sP.z), 1e-4));
    occ += (sP.z >= sp.z + uBias && sd < 0.99999 ? 1.0 : 0.0) * rc;
  }
  gl_FragColor = vec4(vec3(1.0 - occ / float(SAMPLES)), 1.0);
}`;
const SSAO_BLUR = `
uniform sampler2D tAO; uniform vec2 uTexel; varying vec2 vUv;
void main(){ float s = 0.0; for (int x = -2; x < 2; x++) for (int y = -2; y < 2; y++) s += texture2D(tAO, vUv + (vec2(float(x), float(y)) + 0.5) * uTexel).r; gl_FragColor = vec4(vec3(s / 16.0), 1.0); }`;

function ssaoSetup(w2, h2) {
  const lowMem = navigator.deviceMemory && navigator.deviceMemory <= 4, N = lowMem ? 8 : 12;
  if (!SSAO.rtN) {
    const dt = new THREE.DepthTexture(w2, h2); dt.type = THREE.UnsignedIntType;
    SSAO.rtN = new THREE.WebGLRenderTarget(w2, h2, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthTexture: dt, depthBuffer: true });
    const lin = { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false };
    SSAO.rtA = new THREE.WebGLRenderTarget(w2, h2, lin); SSAO.rtB = new THREE.WebGLRenderTarget(w2, h2, lin);
    SSAO.nrm = new THREE.MeshNormalMaterial({ side: THREE.DoubleSide });
    /* nucleu: eșantioane în emisfera +z, mai dese aproape de centru; zgomot de rotație 4×4 */
    let sd = 5; const rnd = () => { sd = (sd * 9301 + 49297) % 233280; return sd / 233280; };
    const kern = [];
    for (let i = 0; i < N; i++) {
      const v = new THREE.Vector3(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 0.95 + 0.05).normalize();
      const t = i / N; v.multiplyScalar(0.12 + 0.88 * t * t); kern.push(v);
    }
    const nd = new Uint8Array(16 * 4);
    for (let i = 0; i < 16; i++) { const a = rnd() * 6.2832; nd[i * 4] = Math.round((Math.cos(a) * .5 + .5) * 255); nd[i * 4 + 1] = Math.round((Math.sin(a) * .5 + .5) * 255); nd[i * 4 + 2] = 128; nd[i * 4 + 3] = 255; }
    const noise = new THREE.DataTexture(nd, 4, 4, THREE.RGBAFormat); noise.wrapS = noise.wrapT = THREE.RepeatWrapping;
    noise.minFilter = noise.magFilter = THREE.NearestFilter; noise.needsUpdate = true;
    SSAO.aoMat = new THREE.ShaderMaterial({
      defines: { SAMPLES: N }, vertexShader: SSAO_VERT, fragmentShader: SSAO_FRAG, depthTest: false, depthWrite: false,
      uniforms: { tNormal: { value: SSAO.rtN.texture }, tDepth: { value: dt }, tNoise: { value: noise },
        uProj: { value: new THREE.Matrix4() }, uProjInv: { value: new THREE.Matrix4() }, uNoiseScale: { value: new THREE.Vector2(1, 1) },
        uRadius: { value: 0.1 }, uBias: { value: 0.004 }, uKernel: { value: kern } },
    });
    SSAO.blurMat = new THREE.ShaderMaterial({ vertexShader: SSAO_VERT, fragmentShader: SSAO_BLUR, depthTest: false, depthWrite: false,
      uniforms: { tAO: { value: SSAO.rtA.texture }, uTexel: { value: new THREE.Vector2(1, 1) } } });
    SSAO.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), SSAO.aoMat); SSAO.quad.frustumCulled = false;
    SSAO.scene = new THREE.Scene(); SSAO.scene.add(SSAO.quad); SSAO.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  }
  if (SSAO.rtN.width !== w2 || SSAO.rtN.height !== h2) { SSAO.rtN.setSize(w2, h2); SSAO.rtA.setSize(w2, h2); SSAO.rtB.setSize(w2, h2); }
}
/* ce intră în ocluzie: pereții și panourile opace; nu liniile, spriturile,
   transparentele (sticlă, fantome), găurile, umbra de contact și solul */
function ssaoSkip(o) {
  if (!o.visible) return false;
  if (o.isLine || o.isSprite || o.isPoints) return true;
  if (o === R.ground || o === R.contact) return true;
  if (o.userData && (o.userData.linen || (R.st.render && o.userData.noAO))) return true;
  const m = o.material;
  return !!(m && (m.transparent || m.isMeshBasicMaterial || m.isShadowMaterial));
}
function ssaoPass() {
  const r = R.renderer, sz = r.getDrawingBufferSize(new THREE.Vector2());
  const w2 = Math.max(2, Math.ceil(sz.x / 2)), h2 = Math.max(2, Math.ceil(sz.y / 2));
  ssaoSetup(w2, h2);
  const hid = []; R.scene.traverse(o => { if (ssaoSkip(o)) { hid.push(o); o.visible = false; } });
  const bg = R.scene.background, ov = R.scene.overrideMaterial, au = r.shadowMap.autoUpdate, prev = r.getRenderTarget();
  R.scene.background = null; R.scene.overrideMaterial = SSAO.nrm; r.shadowMap.autoUpdate = false;
  r.setRenderTarget(SSAO.rtN); r.setClearColor(0x000000, 1); r.clear(); r.render(R.scene, R.camera);
  R.scene.background = bg; R.scene.overrideMaterial = ov; r.shadowMap.autoUpdate = au;
  hid.forEach(o => { o.visible = true; });
  const u = SSAO.aoMat.uniforms;
  u.uProj.value.copy(R.camera.projectionMatrix); u.uProjInv.value.copy(R.camera.projectionMatrixInverse);
  u.uNoiseScale.value.set(w2 / 4, h2 / 4);
  const size = (R.full && R.full.size) || 1; u.uRadius.value = Math.max(0.03, Math.min(0.14, size * 0.05));
  SSAO.quad.material = SSAO.aoMat; r.setRenderTarget(SSAO.rtA); r.render(SSAO.scene, SSAO.cam);
  SSAO.blurMat.uniforms.uTexel.value.set(1 / w2, 1 / h2);
  SSAO.quad.material = SSAO.blurMat; r.setRenderTarget(SSAO.rtB); r.render(SSAO.scene, SSAO.cam);
  r.setRenderTarget(prev);
  SSAO.U.uAoTex.value = SSAO.rtB.texture; SSAO.U.uAoInv.value.set(1 / sz.x, 1 / sz.y); SSAO.U.uAoOn.value = 1;
}
/* D-294: oglinda care reflectă camera (`p.look.mirror="room"`, numai în Render). Scena se desenează o dată în plus, din camera oglindită față de planul celei mai mari oglinzi,
   iar materialul oglinzii citește imaginea pe ecran (răsturnată pe orizontală). Oglinzile din alt plan păstrează aspectul de dinainte. Fără opțiune = nimic nou desenat. */
let MIRRT = null, MIRCAM = null, MIRROOM = null; const MIRU = { uMirRes: { value: new THREE.Vector2(1, 1) } };
const mirrorRoom = () => !!(RSTYLE && R && R.look && R.look.mirror === "room");
const isMirrorMesh = m => { const k = m.userData.key; if (!k || k[0] === "_") return false; const i = typeof matById === "function" && matById(k); return !!(i && i.tx === "mirror"); };
function mirrorPass() {
  if (!mirrorRoom()) return;
  const list = []; let best = null;
  for (const P of R.pieces.values()) for (const m of P.meshes) if (m.visible && P.g.visible && (m.material === MIRROOM || m.material === RMIRROR) && isMirrorMesh(m)) {
    const b = new THREE.Box3().setFromObject(m), s = b.getSize(new THREE.Vector3()), ax = s.x < s.z ? "x" : "z", q = { m, b, ax, a: s.y * Math.max(s.x, s.z) }; list.push(q); if (!best || q.a > best.a) best = q; }
  if (!best) return;
  const ax = best.ax, ctr = best.b.getCenter(new THREE.Vector3()), sg = R.camera.position[ax] >= ctr[ax] ? 1 : -1, at = sg > 0 ? best.b.max[ax] : best.b.min[ax];
  list.forEach(q => { q.m.material = q.ax === ax && Math.abs((sg > 0 ? q.b.max[ax] : q.b.min[ax]) - at) < .002 ? MIRROOM : rMirror(); });
  const sz = R.renderer.getDrawingBufferSize(new THREE.Vector2());
  if (!MIRRT || MIRRT.width !== sz.x || MIRRT.height !== sz.y) { if (MIRRT) MIRRT.dispose(); MIRRT = new THREE.WebGLRenderTarget(sz.x, sz.y, { type: THREE.HalfFloatType, samples: 4 }); MIRROOM.map = MIRRT.texture; }
  MIRU.uMirRes.value.copy(sz);
  R.camera.updateMatrixWorld();
  const F = new THREE.Matrix4(), e = F.elements; if (ax === "x") { e[0] = -1; e[12] = 2 * at; } else { e[10] = -1; e[14] = 2 * at; }
  if (!MIRCAM) { MIRCAM = new THREE.PerspectiveCamera(); MIRCAM.matrixAutoUpdate = false; }
  MIRCAM.matrix.copy(F).multiply(R.camera.matrixWorld).multiply(new THREE.Matrix4().makeScale(-1, 1, 1)); MIRCAM.updateMatrixWorld(true);
  /* planul din față al camerei virtuale = planul oglinzii (proiecție oblică): peretele din spatele oglinzii nu intră în imagine */
  const n = new THREE.Vector3(); n[ax] = sg; const p0 = ctr.clone(); p0[ax] = at + sg * .002;
  const pl = new THREE.Plane().setFromNormalAndCoplanarPoint(n, p0).applyMatrix4(MIRCAM.matrixWorldInverse), c = new THREE.Vector4(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant), M = MIRCAM.projectionMatrix.copy(R.camera.projectionMatrix), pe = M.elements;
  const q = new THREE.Vector4((Math.sign(c.x) + pe[8]) / pe[0], (Math.sign(c.y) + pe[9]) / pe[5], -1, (1 + pe[10]) / pe[14]); c.multiplyScalar(2 / c.dot(q));
  pe[2] = c.x; pe[6] = c.y; pe[10] = c.z + 1; pe[14] = c.w; MIRCAM.projectionMatrixInverse.copy(M).invert();
  const ao = SSAO.U.uAoOn.value, prev = R.renderer.getRenderTarget(); SSAO.U.uAoOn.value = 0; list.forEach(x => { x.m.visible = false; });
  try { R.renderer.setRenderTarget(MIRRT); R.renderer.clear(); R.renderer.render(R.scene, MIRCAM); } finally { R.renderer.setRenderTarget(prev); list.forEach(x => { x.m.visible = true; }); SSAO.U.uAoOn.value = ao; }
}
function rMirrorRoom() {
  if (!MIRROOM) {
    MIRROOM = new THREE.MeshBasicMaterial({ color: 0xf0eee8, map: mirrorTexture() });
    MIRROOM.onBeforeCompile = sh => { sh.uniforms.uMirRes = MIRU.uMirRes; sh.fragmentShader = "uniform vec2 uMirRes;\n" + sh.fragmentShader.replace("#include <map_fragment>", "vec2 mUv = gl_FragCoord.xy / uMirRes; diffuseColor.rgb *= texture2D(map, vec2(1.0 - mUv.x, mUv.y)).rgb;"); };
    MIRROOM.customProgramCacheKey = () => "eb-mirror";
  }
  return MIRROOM;
}
function renderScene() {
  mirrorPass();
  if (SSAO.enabled) {
    try { ssaoPass(); }
    catch (e) { console.warn("SSAO oprit:", e); SSAO.enabled = false; SSAO.U.uAoOn.value = 0; R.renderer.setRenderTarget(null); }
  } else SSAO.U.uAoOn.value = 0;
  R.renderer.render(R.scene, R.camera);
}

/* ============ 2. MATERIALE PBR ====================================== */
const TX_RULES = {
  solid: { roughness: 0.52, metalness: 0, clearcoat: 0.12, clearcoatRoughness: 0.42 },
  wood:  { roughness: 0.62, metalness: 0, clearcoat: 0.10, clearcoatRoughness: 0.48, grain: true },
  gloss: { roughness: 0.08, metalness: 0, clearcoat: 1.00, clearcoatRoughness: 0.04 },
  mirror: { roughness: 0.02, metalness: 0.9, clearcoat: 1.00, clearcoatRoughness: 0.02 },   /* oglindă argintată (D-182) */
};
const ID_OVR = {
  mdf18: { roughness: .92, clearcoat: 0 }, dsp_mdf_19: { roughness: .92, clearcoat: 0 },
  dsp_mdf_10: { roughness: .92, clearcoat: 0 }, dsp_mdf_6: { roughness: .92, clearcoat: 0 },
  dsp_mdf_25: { roughness: .92, clearcoat: 0 }, dsp_mdf_mr12: { roughness: .90, clearcoat: 0 },
  mdf19_gloss: { roughness: .07, clearcoat: 1, clearcoatRoughness: .04 },
  pal18_nero: { roughness: .64 }, pal18_antracite: { roughness: .62 },
};

let WOOD = null, FINE = null;
/* Fibră din poze reale (CC0, Poly Haven: ash_veneer, oak_veneer_01, walnut_veneer), trecute în luminanță relativă (medie ~0,91) ca să
   păstreze culoarea mostrei din catalog. Se încarcă la nevoie; până sosesc (sau fără rețea) rămâne fibra procedurală. */
const GRAIN = { ash: null, oak: null, walnut: null, pine: null, beech: null, cherry: null, maple: null, wenge: null, concrete: null, stone: null, linen: null, metal: null };
/* Texturi alese explicit de catalog (câmpul `grana`; fără el rămâne regula de luminanță de mai sus, adică
   materialele vechi se desenează exact ca înainte). Pe fiecare tip: latura imaginii în metri (`m`), relief,
   asprime și — pentru ce nu e lemn — luciul stratului de lac. Fibra imaginilor e pe verticală, ca la ash/oak/walnut. */
const GRAIN_KINDS = {
  ash:      { m: 0.60, bump: 0.0007, rough: 2.4 }, oak: { m: 0.60, bump: 0.0007, rough: 2.4 }, walnut: { m: 0.60, bump: 0.0007, rough: 2.4 },
  pine:     { m: 0.70, bump: 0.0007, rough: 2.4 },
  beech:    { m: 0.60, bump: 0.0006, rough: 2.2 },
  cherry:   { m: 0.70, bump: 0.0006, rough: 2.2 },
  maple:    { m: 0.90, bump: 0.0004, rough: 1.8 },
  wenge:    { m: 0.50, bump: 0.0008, rough: 2.4 },
  concrete: { m: 1.20, bump: 0.0010, rough: 1.6, roughness: 0.80, clearcoat: 0.02 },
  stone:    { m: 0.50, bump: 0.0010, rough: 1.4, roughness: 0.55, clearcoat: 0.10 },
  linen:    { m: 0.40, bump: 0.0030, rough: 1.2, roughness: 0.90, clearcoat: 0 },
  metal:    { m: 0.60, bump: 0.0004, rough: 1.4, roughness: 0.42, clearcoat: 0.20, clearcoatRoughness: 0.30 },
};
function grainKind(hex) {
  const c = new THREE.Color(hex || "#c8a878"), l = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
  return l > 0.55 ? "ash" : l > 0.27 ? "oak" : "walnut";
}
function grainApply(kind, m) {
  if (!GRAIN[kind]) {
    const t = new THREE.TextureLoader().load("img/grain/" + kind + ".jpg", () => { t.dispose(); t.needsUpdate = true; R.need = true; kick(); });
    /* până se descarcă fibra: media fibrei (232), nu negru (o fișă de montaj tipărită prima dată ieșea cu corpul negru) */
    const ph = document.createElement("canvas"); ph.width = ph.height = 1; const pg = ph.getContext("2d"); pg.fillStyle = "rgb(232,232,232)"; pg.fillRect(0, 0, 1, 1); t.image = ph; t.needsUpdate = true;
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.NoColorSpace; t.anisotropy = ANISO;
    GRAIN[kind] = t;
  }
  /* aceeași poziție de hartă (triplanar o citește): se schimbă doar textura */
  m.map = GRAIN[kind];
}
const MAT_CACHE = new Map();

/* Proiecția triplanară în coordonatele de REPAUS ale piesei: `uRest` e
   matricea locală a mesh-ului (poziție × dimensiune), actualizată înainte de
   fiecare desen. Fețele laterale și frontale au fibra pe verticală, cele
   orizontale de-a lungul lui x — cum se taie de fapt un corp. */
function triplanar(m, o) {
  o = o || {};
  const sc = o.scale || [1 / 0.42, 1 / 1.9], bump = o.bump || 0, rough = o.rough || 0, edge = o.edge === undefined ? 1 : o.edge;
  m.userData.tp = 1;
  m.onBeforeCompile = function (sh) {
    sh.uniforms.uRest = { value: new THREE.Matrix4() };
    sh.uniforms.uEbScale = { value: new THREE.Vector2(sc[0], sc[1]) };
    sh.uniforms.uEbOff = { value: new THREE.Vector2(0, 0) };
    sh.uniforms.uEbRect = { value: 1 };
    sh.uniforms.uEbLo = { value: new THREE.Vector3() };
    sh.uniforms.uEbHi = { value: new THREE.Vector3() };
    sh.uniforms.uEbOn = { value: 0 };
    sh.uniforms.uAoTex = SSAO.U.uAoTex; sh.uniforms.uAoInv = SSAO.U.uAoInv; sh.uniforms.uAoOn = SSAO.U.uAoOn; sh.uniforms.uAoK = SSAO.U.uAoK;
    this.userData.shader = sh;
    sh.vertexShader = "uniform mat4 uRest;\nvarying vec3 vEbP;\nvarying vec3 vEbN;\nvarying vec3 vEbL;\nvarying vec3 vEbS;\nvarying vec3 vEbAx;\nvarying vec3 vEbAy;\nvarying vec3 vEbAz;\n" + sh.vertexShader.replace(
      "#include <begin_vertex>",
      `#include <begin_vertex>
       vEbP = (uRest * vec4(transformed,1.0)).xyz;
       vEbN = normalize(mat3(uRest) * objectNormal);
       vEbL = transformed;
       vEbS = vec3(length(uRest[0].xyz), length(uRest[1].xyz), length(uRest[2].xyz));
       vEbAx = normalize(mat3(modelViewMatrix) * vec3(1.,0.,0.));
       vEbAy = normalize(mat3(modelViewMatrix) * vec3(0.,1.,0.));
       vEbAz = normalize(mat3(modelViewMatrix) * vec3(0.,0.,1.));`);
    sh.fragmentShader = "uniform vec2 uEbScale;\nuniform vec2 uEbOff;\nuniform float uEbRect;\nuniform vec3 uEbLo;\nuniform vec3 uEbHi;\nuniform float uEbOn;\nuniform sampler2D uAoTex;\nuniform vec2 uAoInv;\nuniform float uAoOn;\nuniform float uAoK;\nvarying vec3 vEbP;\nvarying vec3 vEbN;\nvarying vec3 vEbL;\nvarying vec3 vEbS;\nvarying vec3 vEbAx;\nvarying vec3 vEbAy;\nvarying vec3 vEbAz;\nfloat ebT = 0.9;\nfloat ebAO = 1.0;\n" + sh.fragmentShader
    .replace("#include <map_fragment>",
      `#ifdef USE_MAP
        vec3 ebA = abs(vEbN); vec2 ebUV;
        if (ebA.x > ebA.y && ebA.x > ebA.z) ebUV = vec2(vEbP.z, vEbP.y);
        else if (ebA.y > ebA.z) ebUV = vec2(vEbP.z, vEbP.x);
        else ebUV = vec2(vEbP.x, vEbP.y);
        vec4 sampledDiffuseColor = texture2D(map, ebUV * uEbScale + uEbOff);
        ebT = sampledDiffuseColor.r;
        diffuseColor *= sampledDiffuseColor;
        diffuseColor.rgb *= 0.955 + 0.09 * fract(uEbOff.x * 7.31 + uEbOff.y * 3.17);
      #endif`)
    .replace("#include <opaque_fragment>", "float ebSS = 1.0; if (uAoOn > .5) ebSS = texture2D(uAoTex, gl_FragCoord.xy * uAoInv).r;\noutgoingLight *= (uAoOn > .5 ? mix(1.0, ebAO, 0.4) : ebAO) * pow(ebSS, uAoK);\n#include <opaque_fragment>")
    .replace("#include <roughnessmap_fragment>",
      `float roughnessFactor = roughness;
       ${rough ? "roughnessFactor = clamp(roughness * (0.74 + (1.0 - ebT) * " + rough.toFixed(2) + "), 0.04, 1.0);" : ""}`)
    .replace("#include <normal_fragment_maps>",
      `#include <normal_fragment_maps>
       ${bump ? `{
         vec2 ebdH = vec2(dFdx(ebT), dFdy(ebT)) * ${bump.toFixed(5)};
         vec3 ebSX = dFdx(-vViewPosition), ebSY = dFdy(-vViewPosition);
         vec3 ebR1 = cross(ebSY, normal), ebR2 = cross(normal, ebSX);
         float ebDet = dot(ebSX, ebR1);
         vec3 ebG = sign(ebDet) * (ebdH.x * ebR1 + ebdH.y * ebR2);
         normal = normalize(abs(ebDet) * normal - ebG);
       }` : ""}
       if (uEbOn > .5) {
         vec3 ebP = vEbP, ebNa = abs(vEbN);
         vec3 ebIn = step(uEbLo - 0.0025, ebP) * step(ebP, uEbHi + 0.0025);
         if (ebIn.x * ebIn.y * ebIn.z > .5) {
           float ebW = 0.10, ebK = 0.5;
           if (ebNa.x < .5) { ebAO *= 1.0 - ebK * (1.0 - smoothstep(0.0, ebW, ebP.x - uEbLo.x)); ebAO *= 1.0 - ebK * (1.0 - smoothstep(0.0, ebW, uEbHi.x - ebP.x)); }
           if (ebNa.y < .5) { ebAO *= 1.0 - ebK * (1.0 - smoothstep(0.0, ebW, ebP.y - uEbLo.y)); ebAO *= 1.0 - ebK * (1.0 - smoothstep(0.0, ebW, uEbHi.y - ebP.y)); }
           if (ebNa.z < .5) { ebAO *= 1.0 - ebK * (1.0 - smoothstep(0.0, ebW, ebP.z - uEbLo.z)); }
           /* adâncimea: spre fundul corpului lumina scade */
           ebAO *= 1.0 - 0.16 * smoothstep(0.0, 1.0, (uEbHi.z - ebP.z) / max(uEbHi.z - uEbLo.z, 0.05));
         }
       }
       ${edge ? `if (uEbRect > .5) {
         vec3 ebD = (0.5 - abs(vEbL)) * vEbS, ebN = abs(vEbN), ebTd = vec3(0.);
         float ebM = 1.0;
         if (ebN.x > ebN.y && ebN.x > ebN.z) { ebM = min(ebD.y, ebD.z); ebTd = ebD.y < ebD.z ? sign(vEbL.y) * vEbAy : sign(vEbL.z) * vEbAz; }
         else if (ebN.y > ebN.z) { ebM = min(ebD.x, ebD.z); ebTd = ebD.x < ebD.z ? sign(vEbL.x) * vEbAx : sign(vEbL.z) * vEbAz; }
         else { ebM = min(ebD.x, ebD.y); ebTd = ebD.x < ebD.y ? sign(vEbL.x) * vEbAx : sign(vEbL.y) * vEbAy; }
         float ebE = 1.0 - smoothstep(0.0, 0.0017, ebM);
         normal = normalize(normal + ebTd * ebE * 1.1);
         diffuseColor.rgb *= 1.0 - 0.07 * (1.0 - smoothstep(0.0, 0.0003, ebM));
       }` : ""}`);
  };
  m.customProgramCacheKey = () => "eb-triplanar-" + sc[0].toFixed(2) + "-" + bump + "-" + rough + "-" + edge;
}

/* Un material per mesh: three încarcă uniformele unui material numai când se
   schimbă materialul între două desene, deci uRest, decalajul fibrei și
   volumul de ocluzie ar rămâne ale primului mesh. Clona refolosește același
   program compilat, doar uniformele sunt ale ei. */
function perMesh(m) {
  if (!m.userData.tp) return m;
  const c = m.clone();
  c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = m.customProgramCacheKey;
  c.userData = { tp: 1, own: 1 };
  return c;
}
/* stilul «Render» (D-267): numai alt material pentru aceeași cheie; geometria, cotele și distinta nu știu de el. Cache separat („R|cheie”). */
let RSTYLE = false;
function materialFor(key) {
  if (!RSTYLE || typeof key !== "string") return materialBase(key);
  const ck = "R|" + key;
  if (MAT_CACHE.has(ck)) return MAT_CACHE.get(ck);
  const m = renderMaterial(key) || materialBase(key);
  MAT_CACHE.set(ck, m);
  return m;
}
function materialBase(key) {
  if (MAT_CACHE.has(key)) return MAT_CACHE.get(key);
  let m;
  if (key === "__ledon") {
    m = new THREE.MeshStandardMaterial({ color: 0xfff1da, emissive: 0xffb25e, emissiveIntensity: 3.2, roughness: .45, metalness: 0 });
  } else if (key === "__ledoff") {
    m = new THREE.MeshStandardMaterial({ color: 0xe6e0d4, roughness: .55, metalness: 0 });
  } else if (key === "__swdisc") {
    m = new THREE.MeshStandardMaterial({ color: 0xd9dadb, roughness: .45, metalness: .25, envMapIntensity: .9 });
  } else if (key === "__hw") {
    m = new THREE.MeshStandardMaterial({ color: 0xc4c8cc, roughness: .3, metalness: 1, envMapIntensity: 1.2 });
  } else if (key === "__hwdark") {
    m = new THREE.MeshStandardMaterial({ color: 0x3a3d40, roughness: .35, metalness: .9, envMapIntensity: 1.1 });
  } else if (key === "__inox") {
    m = new THREE.MeshStandardMaterial({ color: 0xc9ccd0, roughness: .27, metalness: 1, envMapIntensity: 1.3 });
  } else if (key === "__green") {
    m = new THREE.MeshStandardMaterial({ color: 0x3fa34d, roughness: .5, metalness: .1 });
  } else if (key === "__anthracite") {   // D-290: cutie de sertar și organizator antracit, mat
    m = new THREE.MeshStandardMaterial({ color: 0x66635d, roughness: .55, metalness: .3 });
  } else if (key === "__blackmetal") {
    m = new THREE.MeshStandardMaterial({ color: 0x2c2e33, roughness: .38, metalness: .85, envMapIntensity: 1.1 });
  } else if (key === "__zinc") {
    m = new THREE.MeshStandardMaterial({ color: 0xb3b7ba, roughness: .4, metalness: .95, envMapIntensity: 1.15 });
  } else if (key === "__zincD" || key === "__inoxD") {
    m = materialBase(key.slice(0, -1)).clone(); m.side = THREE.DoubleSide;
  } else if (key === "__brass") {
    m = new THREE.MeshStandardMaterial({ color: 0xc7a24c, roughness: .35, metalness: .9, envMapIntensity: 1.2 });
  } else if (key === "__chrome") {
    m = new THREE.MeshStandardMaterial({ color: 0xe8ebee, roughness: .07, metalness: 1, envMapIntensity: 1.6 });
  } else if (key === "__nickel") {
    m = new THREE.MeshStandardMaterial({ color: 0xbdb8ad, roughness: .32, metalness: 1, envMapIntensity: 1.2 });
  } else if (key === "__bronze") {
    m = new THREE.MeshStandardMaterial({ color: 0x8d6a4c, roughness: .4, metalness: .85, envMapIntensity: 1.1 });
  } else if (key === "__bronzedk") {
    m = new THREE.MeshStandardMaterial({ color: 0x5d5042, roughness: .42, metalness: .8, envMapIntensity: 1.0 });
  } else if (key === "__tv") {
    m = new THREE.MeshStandardMaterial({ color: 0x0c0d0e, roughness: .14, metalness: .35, envMapIntensity: 1.2 });
  } else if (key === "__flame") {
    m = new THREE.MeshStandardMaterial({ color: 0xffa13a, emissive: 0xff7a1c, emissiveIntensity: 1.6, roughness: .6, metalness: 0 });
  } else if (key === "__antique") {
    m = new THREE.MeshStandardMaterial({ color: 0x6f5733, roughness: .5, metalness: .8, envMapIntensity: 1 });
  } else if (key === "__alu") {
    m = new THREE.MeshStandardMaterial({ color: 0xc6c9cc, roughness: .45, metalness: .85, envMapIntensity: 1.1 });
  } else if (key === "__whitemetal") {
    m = new THREE.MeshStandardMaterial({ color: 0xf1f0ec, roughness: .35, metalness: .25 });
  } else if (typeof key === "string" && key.startsWith("__ob_")) {   /* D-337: culoarea aleasă pentru un obstacol din Releveu */
    const q = window.EBRoom3D ? EBRoom3D.readKey(key) : { hex: "#8b9096" }, color = new THREE.Color(q.hex), tx = { wood: "oak", concrete: "concrete", stone: "stone" }[q.mat];
    if (tx) {   /* D-340: aceleași texturi ca la plăcile din catalog, colorate cu ce a ales omul */
      const g = GRAIN_KINDS[tx]; m = new THREE.MeshPhysicalMaterial({ color, roughness: g.roughness || .6, clearcoat: g.clearcoat != null ? g.clearcoat : .15, clearcoatRoughness: .5 });
      grainApply(tx, m); triplanar(m, { scale: [1 / g.m, 1 / g.m], bump: g.bump, rough: g.rough });
    } else m = new THREE.MeshStandardMaterial(Object.assign({ color, roughness: .55, metalness: 0 }, { paint: { roughness: .32, envMapIntensity: 1.1 }, pvc: { roughness: .6 }, alu: { roughness: .45, metalness: .85, envMapIntensity: 1.1 }, steel: { roughness: .28, metalness: .95, envMapIntensity: 1.25 }, copper: { roughness: .3, metalness: .95, envMapIntensity: 1.2 }, glass: { roughness: .05, metalness: .1, envMapIntensity: 1.4 } }[q.mat]));
  } else if (key === "__ceramic") {
    m = new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: .15, metalness: 0, envMapIntensity: 1.2 });
  } else if (key === "__woodknob") {
    m = new THREE.MeshStandardMaterial({ color: 0xc89a62, roughness: .62, metalness: 0 });
  } else if (key === "__flushdark") {
    m = new THREE.MeshStandardMaterial({ color: 0x1e2022, roughness: .7, metalness: .2 });
  } else if (key === "__domino") {
    m = new THREE.MeshStandardMaterial({ color: 0x8c5b39, roughness: .8, metalness: 0 });
  } else if (key === "__nylon") {
    m = new THREE.MeshStandardMaterial({ color: 0xe4e0d4, roughness: .62, metalness: 0 });
  } else if (key === "__nylongrey") {
    m = new THREE.MeshStandardMaterial({ color: 0x80858b, roughness: .6, metalness: 0 });
  } else if (key === "__plastic") {
    m = new THREE.MeshStandardMaterial({ color: 0xd9d6cf, roughness: .55, metalness: 0 });
  } else if (key === "__wooddowel") {
    m = new THREE.MeshStandardMaterial({ color: 0xc9a46b, roughness: .8, metalness: 0 });
  } else if (key === "__glass") {
    m = new THREE.MeshPhysicalMaterial({ color: 0xe8f2f6, roughness: .03, metalness: 0,
      transmission: .9, thickness: .004, ior: 1.5, transparent: true, opacity: .42, side: THREE.DoubleSide });
  } else if (key === "__glassclear") {   /* D-274: sticla limpede a ușii din profil de aluminiu */
    m = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .02, metalness: 0, transparent: true, opacity: .1, envMapIntensity: .6, side: THREE.FrontSide, depthWrite: false });
  } else if (key === "__wall") {
    m = new THREE.MeshStandardMaterial({ color: 0xd8d2c6, roughness: .95, metalness: 0, side: THREE.DoubleSide });
  } else if (key === "__fabric") {
    m = new THREE.MeshStandardMaterial({ color: 0xe9e2d3, roughness: .95, metalness: 0 });
  } else if (key === "__metal") {
    m = new THREE.MeshStandardMaterial({ color: 0x8a8e92, roughness: .4, metalness: .85, envMapIntensity: 1.1 });
  } else if (key === "__beech") {
    if (!WOOD) WOOD = makeWoodTexture(7);
    m = new THREE.MeshPhysicalMaterial({ color: new THREE.Color("#d8b98c"), roughness: .6, clearcoat: .15, clearcoatRoughness: .5, map: WOOD });
    triplanar(m, { bump: 0.0007, rough: 2.4 });
  } else if (key === "__hole") {
    m = new THREE.MeshBasicMaterial({ color: 0x17130f, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  } else if (key === "__groove") {
    m = new THREE.MeshBasicMaterial({ color: 0x2a231b, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  } else {
    const info = (typeof matById === "function" && matById(key)) || { c: "#eeeee9", tx: "solid" };
    const r = Object.assign({}, TX_RULES[info.tx] || TX_RULES.solid, ID_OVR[key] || {});
    const col = new THREE.Color(info.c || "#eeeee9");
    m = new THREE.MeshPhysicalMaterial({
      color: col, roughness: r.roughness, metalness: r.metalness || 0,
      clearcoat: r.clearcoat || 0, clearcoatRoughness: r.clearcoatRoughness ?? .4,
      envMapIntensity: .85, side: THREE.FrontSide,
    });
    const GK = (info.grana && info.tx !== "gloss" && !ID_OVR[key]) ? GRAIN_KINDS[info.grana] : null;
    if (GK) {
      /* textură numită de catalog: aceeași proiecție triplanară, altă imagine, altă scară */
      if (GK.roughness != null) m.roughness = GK.roughness;
      if (GK.clearcoat != null) m.clearcoat = GK.clearcoat;
      if (GK.clearcoatRoughness != null) m.clearcoatRoughness = GK.clearcoatRoughness;
      m.color.multiplyScalar(1.08);
      triplanar(m, { scale: [1 / GK.m, 1 / GK.m], bump: GK.bump, rough: GK.rough });
      grainApply(info.grana, m);
    } else if (r.grain) {
      if (!WOOD) WOOD = makeWoodTexture(7);
      /* la textura scade luminozitatea (~0,9 în medie): culoarea se ridică
         ca media să rămână cea a mostrei */
      m.color.multiplyScalar(1.08);
      m.map = WOOD;
      /* pozele sunt pătrate (nu întinse pe 0,42 × 1,9 m ca fibra procedurală): 0,6 m pe latură */
      triplanar(m, { scale: [1 / 0.6, 1 / 0.6], bump: 0.0007, rough: 2.4 });
      grainApply(grainKind(info.c), m);
    } else if (info.tx === "gloss") {
      triplanar(m, {});
    } else {
      if (!FINE) FINE = makeFineTexture(3);
      m.map = FINE; m.color.multiplyScalar(1.03);
      triplanar(m, { scale: [1 / 0.16, 1 / 0.16], bump: 0.0004, rough: 1.2 });
    }
  }
  MAT_CACHE.set(key, m);
  return m;
}
/* ============ 2b. STIL «RENDER» (D-267) ===========================
   Texturile vin din ebanist-render.js (pur, procedural, fără fișiere): parchet în spic, travertin cu vene, tencuială. Se generează o dată, la prima pornire,
   la 768 px (512 pe dispozitive „lite”). Materialele „Render” sunt alte materiale pentru aceleași chei; se aleg numai când R.st.render e pornit. */
const ER = () => window.EBRender || null;
const RTEX = { size: 0, vein: 1, floor: null, trav: null, plaster: null, floor_straight: null, floor_tile: null, floor_checker: null, floor_concrete: null, floor_carpet: null };
function rProfile() {
  const E = ER(); if (!E) return "off";
  let gl2 = true; try { gl2 = !!(R && R.renderer && R.renderer.capabilities && R.renderer.capabilities.isWebGL2); } catch (e) {}
  return E.profile({ webgl2: gl2, deviceMemory: navigator.deviceMemory || null, cores: navigator.hardwareConcurrency || null });
}
function dataTex(t, srgb) {
  const tx = new THREE.DataTexture(t.data, t.w, t.h, THREE.RGBAFormat);
  tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tx.generateMipmaps = true; tx.minFilter = THREE.LinearMipmapLinearFilter; tx.magFilter = THREE.LinearFilter; tx.anisotropy = ANISO; tx.needsUpdate = true;
  return tx;
}
const veinNow = () => (R && R.look && R.look.vein != null) ? R.look.vein : 1;
/* D-275: gradarea «cinematică» (p.look.grade), numai în stilul Render; fără ea totul e ca înainte */
const cine = () => !!(ER() && R && R.look && R.look.grade === "cine");
const lightNow = () => cine() ? ER().LIGHT_CINE : ER().LIGHT;
function rTex(kind) {
  const E = ER(), n = E.texSize(R.rprof || rProfile());
  if (RTEX.size !== n) { ["floor", "trav", "plaster", "floor_straight", "floor_tile", "floor_checker", "floor_concrete", "floor_carpet"].forEach(k => { if (RTEX[k]) RTEX[k].dispose(); RTEX[k] = null; }); RTEX.size = n; for (const k of [...MAT_CACHE.keys()]) if (String(k).startsWith("R|")) { MAT_CACHE.delete(k); } }
  if (!RTEX[kind]) {
    const mk = { floor: () => E.floorHerringbone(n), trav: () => E.travertine(Math.min(n, 512), undefined, { vein: veinNow(), bold: cine() ? E.CINE.veinBold : 1 }), plaster: () => E.plaster(Math.min(n, 512)), floor_straight: () => E.floorStraight(n), floor_tile: () => E.floorTile(Math.min(n, 512)), floor_checker: () => E.floorChecker(Math.min(n, 512)),
      floor_concrete: () => E.floorConcrete(Math.min(n, 512)), floor_carpet: () => E.floorCarpet(Math.min(n, 512)) }[kind];
    const T = mk(); if (kind === "trav") RTEX.vein = veinNow(); RTEX[kind] = dataTex(T, kind !== "plaster"); RTEX[kind].userData.mm = T.tileMm || 1000;
  }
  return RTEX[kind];
}
/* ocluzia ambientală de ecran și pe materialele „simple” (podea, plafon): aceeași citire ca în triplanar() */
function withAO(m) {
  m.onBeforeCompile = sh => {
    sh.uniforms.uAoTex = SSAO.U.uAoTex; sh.uniforms.uAoInv = SSAO.U.uAoInv; sh.uniforms.uAoOn = SSAO.U.uAoOn; sh.uniforms.uAoK = SSAO.U.uAoK;
    sh.fragmentShader = "uniform sampler2D uAoTex;\nuniform vec2 uAoInv;\nuniform float uAoOn;\nuniform float uAoK;\n" + sh.fragmentShader
      .replace("#include <opaque_fragment>", "float ebSS = 1.0; if (uAoOn > .5) ebSS = texture2D(uAoTex, gl_FragCoord.xy * uAoInv).r;\noutgoingLight *= pow(ebSS, uAoK);\n#include <opaque_fragment>");
  };
  m.customProgramCacheKey = () => "eb-ao";
  return m;
}
function styled(base, tweak) {   /* clona unui material triplanar: același program, alți parametri */
  const c = base.clone(); c.onBeforeCompile = base.onBeforeCompile; c.customProgramCacheKey = base.customProgramCacheKey;
  c.userData = { tp: base.userData.tp, rstyle: 1 }; tweak(c); return c;
}
const lumOf = c => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
function renderMaterial(key) {
  const E = ER(); if (!E) return null;
  const PAL = E.PALETTE, LT = lightNow(), lite = R.rprof === "lite";
  if (key === "__wall") {
    const m = new THREE.MeshStandardMaterial({ color: lookHex("wall", PAL.wall), roughness: .94, metalness: 0, map: rTex("plaster"), side: THREE.DoubleSide });
    triplanar(m, { scale: [1 / 1.2, 1 / 1.2], bump: lite ? 0 : 0.0009, rough: 0, edge: 0 }); return m;
  }
  if (key === "__flushdark") return new THREE.MeshStandardMaterial({ color: 0x33281f, roughness: .62, metalness: .1 });   /* rostul întunecat sub blat: bronz-brun, nu negru */
  if (key === "__ledon") return new THREE.MeshStandardMaterial({ color: 0xfff1da, emissive: PAL.ledColor, emissiveIntensity: LT.ledEmis, roughness: .45, metalness: 0 });
  if (key === "__flame") return new THREE.MeshStandardMaterial({ color: 0xffa13a, emissive: 0xff7a1c, emissiveIntensity: 2.6, roughness: .6, metalness: 0 });
  if (key === "__fabric") {   /* perna: țesătură crem, mată, cu luciu de fibră (sheen) */
    return new THREE.MeshPhysicalMaterial({ color: PAL.fabric, roughness: .94, metalness: 0, sheen: .7, sheenRoughness: .75, sheenColor: new THREE.Color(0xfff6e8), envMapIntensity: .6 });
  }
  if (key[0] === "_") return null;
  const info = (typeof matById === "function" && matById(key)) || null;
  if (info && info.tx === "mirror") return mirrorRoom() ? rMirrorRoom() : rMirror();
  const cls = E.classify(info);
  if (!cls) return null;
  if (cls === "travertine") {
    const m = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .6, metalness: 0, clearcoat: .05, clearcoatRoughness: .5, envMapIntensity: .8, map: rTex("trav") });
    const k = Math.max(.8, Math.min(1.15, lumOf(new THREE.Color(info.c || "#d8cab3")) / lumOf(new THREE.Color(PAL.travertine))));
    m.color.setScalar(k);
    triplanar(m, { scale: [1 / 0.95, 1 / 0.95], bump: lite ? 0 : 0.0006, rough: 0.8 }); return m;
  }
  const base = materialBase(key);
  if (!base.userData.tp) return null;
  const tone = (c, s, l) => { const h = {}; c.color.getHSL(h); c.color.setHSL(h.h, h.s * s, h.l * l); };
  if (cls === "walnut") return styled(base, c => {
    /* D-268: culoarea catalogului se trage către nucul din clip (#5F4331): lemnul rămâne închis și bogat, nu bej-portocaliu; fibra și canelurile vin din textură și geometrie */
    const t = new THREE.Color(cine() ? E.CINE.walnut : PAL.walnut), mx = cine() ? E.CINE.walnutMix : PAL.walnutMix; c.color.lerp(t, mx).multiplyScalar(0.98);
    c.roughness = .5; c.clearcoat = .1; c.clearcoatRoughness = .45; c.envMapIntensity = .8;
  });
  if (cls === "matte") return styled(base, c => { tone(c, PAL.matteSat, PAL.matteTint); c.roughness = PAL.greigeRough; c.clearcoat = 0; c.envMapIntensity = .7; });
  return null;
}
/* oglinda în Render (D-268): reflexie neutră, caldă, cu un gradient luminos (sugestia camerei din față) și o dungă de lumină; nu albastru-gri opac */
let RMIRROR = null;
function mirrorTexture() {
  const cv = document.createElement("canvas"); cv.width = 128; cv.height = 256; const g = cv.getContext("2d");
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "#f3eee4"); gr.addColorStop(.55, "#d9d0c0"); gr.addColorStop(1, "#a99c88");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 256);
  const st = g.createLinearGradient(0, 0, 128, 90); st.addColorStop(0, "rgba(255,255,255,0)"); st.addColorStop(.45, "rgba(255,255,255,.28)"); st.addColorStop(.6, "rgba(255,255,255,0)");
  g.fillStyle = st; g.fillRect(0, 0, 128, 256);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function rMirror() {
  if (!RMIRROR) RMIRROR = new THREE.MeshStandardMaterial({ color: 0xffffff, map: mirrorTexture(), roughness: .05, metalness: .85, envMapIntensity: 1.1 });
  return RMIRROR;
}
/* perna rotunjită (numai în Render): aceeași cutie, geometrie cu muchii rotunjite și plinătate; schematicul rămâne cutia dreaptă */
const PILLOW = new Map();
function pillowGeom(m) {
  const sx = m.scale.x / MM, sy = m.scale.y / MM, sz = m.scale.z / MM, k = [sx, sy, sz].map(v => v.toFixed(1)).join("x");
  if (!PILLOW.has(k)) {
    const g = rboxGeom(sx, sy, sz, Math.min(sy * .46, sx * .08, sz * .12)).clone();
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {   /* bombare ușoară pe față: centrul mai sus decât marginea */
      const x = pos.getX(i) / (sx * MM), z = pos.getZ(i) / (sz * MM), y = pos.getY(i);
      if (y > 0) pos.setY(i, y + (1 - Math.min(1, (x * x + z * z) * 3.2)) * sy * MM * .16);
    }
    g.computeVertexNormals(); g.scale(1 / (sx * MM), 1 / (sy * MM), 1 / (sz * MM)); PILLOW.set(k, g);
  }
  return PILLOW.get(k);
}
/* ambientul proiectului (p.look, D-269): culorile alese, sau cele de dinainte */
function lookHex(k, dflt) { const l = R && R.look; return l && l[k] ? parseInt(l[k].slice(1), 16) : dflt; }
const ledK = () => (R && R.st.render && R.look && R.look.led != null) ? R.look.led : 1;
/* podeaua și plafonul camerei în stilul curent */
function floorMat(room) {
  const E = ER();
  if (RSTYLE && E) {
    const lk = R && R.look, ft = lk && E.FLOOR_LOOK[lk.floor] ? lk.floor : "herring", FL = E.FLOOR_LOOK[ft];
    if (ft !== "herring" || (lk && lk.floorTone)) {   /* D-269: podea aleasă din ambient (p.look); fără alegere rămâne spicul de dinainte */
      const t = rTex(ft === "herring" ? "floor" : "floor_" + ft).clone(); t.needsUpdate = true; const rp = 1000 / (t.userData.mm || 1000);
      t.repeat.set(rp, rp); t.center.set(0, 0); t.rotation = ft === "herring" || ft === "checker" ? Math.PI / 4 : 0;
      const col = lk && lk.floorTone ? parseInt(lk.floorTone.slice(1), 16) : FL.color;
      return withAO(new THREE.MeshPhysicalMaterial({ map: t, color: col, roughness: FL.rough, metalness: 0, clearcoat: FL.clear, clearcoatRoughness: .3, envMapIntensity: 1 }));
    }
    const t = rTex("floor").clone(); t.needsUpdate = true; const rp = 1000 / (E.HB_M * E.HB_CELL_MM); t.repeat.set(rp, rp); t.center.set(0, 0); t.rotation = Math.PI / 4;   /* planșele în diagonală față de pereți, ca în clipuri */
    return withAO(new THREE.MeshPhysicalMaterial({ map: t, color: E.PALETTE.oak, roughness: .46, metalness: 0, clearcoat: .22, clearcoatRoughness: .28, envMapIntensity: 1 }));
  }
  const t = tileTexture().clone(); t.needsUpdate = true; t.repeat.set(1 / 2.4, 1 / 2.4);
  return new THREE.MeshPhysicalMaterial({ map: t, color: room && room.tone != null ? room.tone : 0xb5ac9a, roughness: .42, metalness: 0, clearcoat: .35, clearcoatRoughness: .3 });
}
function wallHeightOf(boxes) { let h = 0; for (const b of boxes || []) if (b.kind === "w" && b.y1 > h) h = b.y1; return h; }
function applyRoomStyle() {
  if (R.ceil) { R.scene.remove(R.ceil); R.ceil.material.dispose(); R.ceil = null; }
  if (!R.floor) return;
  R.floor.material.dispose(); R.floor.material = floorMat(R.room);
  if (RSTYLE && ER() && R.wallH > 0) {
    const E = ER(), t = rTex("plaster").clone(); t.needsUpdate = true; t.repeat.set(1 / 1.2, 1 / 1.2);
    /* plafonul nu primește lumina punctuală a LED-urilor din corpuri (ar apărea pete pe tavan): culoare proprie, doar cu ocluzia ambientală */
    const m = withAO(new THREE.MeshBasicMaterial({ color: lookHex("ceil", E.PALETTE.ceiling), map: t, side: THREE.BackSide }));
    const c = new THREE.Mesh(R.floor.geometry, m); c.receiveShadow = true; c.renderOrder = -2; c.userData.ceil = true;
    c.position.y = R.floor.position.y + R.wallH * MM; R.ceil = c; R.scene.add(c);
  }
}
function pipXZ(poly, x, z) {   /* camera în interiorul conturului camerei (mm în plan) */
  let ins = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i], b = poly[j];
    if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) ins = !ins;
  }
  return ins;
}
/* plafonul se vede numai cu camera în interiorul camerei: în vederile de afară camera rămâne deschisă sus, ca în schematic */
function updateCeil() {
  if (!R.ceil || !R.room || !R.room.floor) return;
  const cp = R.camera.position, vis = pipXZ(R.room.floor, cp.x / MM, cp.z / MM) && cp.y < R.ceil.position.y;
  if (R.ceil.visible !== vis) { R.ceil.visible = vis; R.need = true; }
}
/* materialele tuturor pieselor se aleg din nou (stilul s-a schimbat, sau o setare de ambient care schimbă texturile) */
function reapplyMaterials(on) {
  for (const P of R.pieces.values()) for (const m of P.meshes) {
    const old = m.userData.base;
    m.userData.base = perMesh(materialFor(m.userData.key)); m.material = m.userData.base;
    if (m.userData.pillow) m.geometry = on ? pillowGeom(m) : UNIT;
    if (old && old.userData && old.userData.own) old.dispose();
  }
  applyFlameMode();
}
/* D-275: la schimbarea gradării se refac materialele Render, textura travertinului, decorul și benzile LED */
function syncGrade() {
  if (cine() === !!R.matGrade) return false;
  R.matGrade = cine();
  if (RTEX.trav) { RTEX.trav.dispose(); RTEX.trav = null; }
  for (const k of [...MAT_CACHE.keys()]) if (String(k).startsWith("R|")) MAT_CACHE.delete(k);
  return true;
}
function syncGradeObjects() {
  if (R.decorArgs) { R.decorSig = null; setDecor(R.decorArgs[0], R.decorArgs[1]); }
  if (R.ledList) setRoomLeds(R.ledList);
}
/* pornește/oprește stilul; materialele pieselor se schimbă pe loc (fără reconstruirea modelului) */
function setRenderStyle(on, full) {
  on = !!on; if (on === RSTYLE && R.st.render === on && !(on && full && R.rprof !== "full")) return true;
  if (on) {
    R.rprof = full ? (rProfile() === "off" ? "off" : "full") : rProfile();
    if (R.rprof === "off") { RSTYLE = false; R.st.render = false; return false; }
  }
  RSTYLE = on; R.st.render = on;
  const graded = on && syncGrade();
  reapplyMaterials(on);
  if (graded || (!on && R.matGrade)) syncGradeObjects();
  relightDecor();
  if (R.floor) applyRoomStyle(); else if (R.ceil) applyRoomStyle();
  for (const P of R.pieces.values()) if (P.lux) P.lux.children.forEach(m => { m.receiveShadow = on; });
  R.scene.background = gradientBg(R.dark, !!R.st.lux, on);
  if (!on && R.win) R.win.visible = false;
  if (R.boxes) updateBoundsAndLights(R.boxes);
  R.need = true;
  return true;
}

/* Materialul „fantomă": piesele din jurul celei selectate, sau corpul în
   modul feronerie. Transparent, fără umbre, fără scriere în adâncime. */
/* Pezzi che non tornano nella chiusura del gabarito (rosso-ambra, pieno). */
const FLAG = () => MAT_CACHE.get("__flag") || (MAT_CACHE.set("__flag", new THREE.MeshStandardMaterial({
  color: 0xc02f2f, emissive: 0x4a0d0d, roughness: .7 })), MAT_CACHE.get("__flag"));
const WALL_FADE = () => MAT_CACHE.get("__wallfade") || (MAT_CACHE.set("__wallfade", new THREE.MeshStandardMaterial({
  color: 0xd8d2c6, roughness: .95, transparent: true, opacity: .09, depthWrite: false, side: THREE.DoubleSide })), MAT_CACHE.get("__wallfade"));
let TILE = null;
/* gresie: 4×4 plăci în aceeași textură, fiecare cu tonul ei, rost închis la
   culoare, puncte fine și vene slabe (un singur desen repetat ar arăta ca un
   carton cu grilă) */
function tileTexture() {
  if (TILE) return TILE;
  const N = 4, T = 256, S = N * T, cv = document.createElement("canvas"); cv.width = cv.height = S;
  const g = cv.getContext("2d");
  let sd = 11; const rnd = () => { sd = (sd * 9301 + 49297) % 233280; return sd / 233280; };
  for (let ty = 0; ty < N; ty++) for (let tx = 0; tx < N; tx++) {
    const k = (rnd() - 0.5) * 22, x0 = tx * T, y0 = ty * T;
    g.fillStyle = `rgb(${Math.round(196 + k)},${Math.round(188 + k)},${Math.round(174 + k)})`; g.fillRect(x0, y0, T, T);
    for (let i = 0; i < 700; i++) { const a = rnd() * 0.09; g.fillStyle = rnd() < .5 ? `rgba(70,62,50,${a})` : `rgba(255,252,244,${a})`; g.fillRect(x0 + rnd() * T, y0 + rnd() * T, 1 + rnd() * 2.5, 1 + rnd() * 2.5); }
    for (let v = 0; v < 3; v++) { g.strokeStyle = `rgba(120,108,92,${0.05 + rnd() * 0.06})`; g.lineWidth = 1 + rnd() * 1.5; g.beginPath(); let vx = x0 + rnd() * T, vy = y0; g.moveTo(vx, vy); for (let q = 1; q <= 6; q++) { vx += (rnd() - 0.5) * 60; vy = y0 + q * T / 6; g.lineTo(vx, vy); } g.stroke(); }
    g.strokeStyle = "#8f8676"; g.lineWidth = 5; g.strokeRect(x0 + 2.5, y0 + 2.5, T - 5, T - 5);
    g.strokeStyle = "rgba(255,255,255,.18)"; g.lineWidth = 1.5; g.strokeRect(x0 + 6, y0 + 6, T - 12, T - 12);
  }
  TILE = new THREE.CanvasTexture(cv);
  TILE.wrapS = TILE.wrapT = THREE.RepeatWrapping; TILE.colorSpace = THREE.SRGBColorSpace; TILE.anisotropy = Math.max(ANISO, 8);
  return TILE;
}
/* podeaua camerei: poligonul pereților, plăci de 600 mm (se vede scara) */
function setRoom(room) {
  const was = !!R.room; R.room = room || null;
  if (was !== !!R.room) R.scene.background = gradientBg(R.dark, !!R.st.lux, !!R.st.render);
  const poly = room && room.floor && room.floor.length >= 3 ? room.floor : null;
  /* room.tone = culoarea (hex) a podelei, opțional (proiectele demo o pun mai închisă); fără el, ca înainte */
  if (R.floor && room && !RSTYLE) R.floor.material.color.setHex(room.tone != null ? room.tone : 0xb5ac9a);
  const sig = poly ? JSON.stringify(poly.map(p => [Math.round(p[0]), Math.round(p[1])])) : "";
  if (R.floorSig === sig) { if (R.floor && RSTYLE && !R.ceil && R.wallH > 0) applyRoomStyle(); return; }
  R.floorSig = sig;
  if (R.ceil) { R.scene.remove(R.ceil); R.ceil.material.dispose(); R.ceil = null; }
  if (R.floor) { R.scene.remove(R.floor); R.floor.geometry.dispose(); R.floor.material.dispose(); R.floor = null; }
  if (!poly) return;
  const shape = new THREE.Shape(poly.map(p => new THREE.Vector2(p[0] * MM, -p[1] * MM)));
  const geo = new THREE.ShapeGeometry(shape); geo.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(geo, floorMat(room));
  m.receiveShadow = true; m.renderOrder = -2; R.floor = m; R.scene.add(m);
  if (RSTYLE) applyRoomStyle();
}

/* ===== flacăra șemineului pe bioetanol (D-272): numai în Render; în schematic rămâne cutia emisivă de dinainte =====
   Un rând de limbi de foc (două rânduri, cu fază și înălțime diferite), fiecare un patrulater cu o umbrire procedurală: bază albastră, miez galben-alb, vârf portocaliu-roșcat,
   margini moi, tremur lent. Se adună aditiv (strălucire), cu un halou larg în spate. Timpul vine dintr-un uniform: animat în aplicație, fix în capturi, în teste și la «mișcare redusă». */
const FLAME_T0 = 1.35;
const FLAME_VS = `attribute vec3 aInfo; uniform float uT; varying vec2 vUv; varying float vPh;
void main(){ vUv = uv; vPh = aInfo.x; vec3 p = position; float h = uv.y;
  float sw = sin(uT*(2.1+aInfo.x*2.6)+aInfo.x*21.0)*0.55 + sin(uT*5.7+aInfo.x*9.0)*0.25;
  p.x += sw * h * h * 0.018 * aInfo.z; p.y *= 0.86 + 0.14*sin(uT*(6.0+aInfo.x*3.0) + aInfo.x*13.0);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p,1.0); }`;
const FLAME_FS = `varying vec2 vUv; varying float vPh; uniform float uT; uniform float uK;
void main(){ float v = vUv.y, x = (vUv.x - 0.5) * 2.0;
  float hw = max(pow(sin(3.14159 * pow(v, 0.55)), 0.75) * 0.95, 0.3 * (1.0 - smoothstep(0.0, 0.12, v)));
  float d = abs(x) / max(hw, 0.001);
  float a = (1.0 - smoothstep(0.35, 1.0, d)) * (1.0 - smoothstep(0.78, 1.0, v)) * smoothstep(0.0, 0.05, v);
  float fl = 0.86 + 0.14 * sin(v * 17.0 - uT * 9.0 + vPh * 30.0);
  vec3 cBlue = vec3(0.22, 0.42, 1.0), cYel = vec3(1.0, 0.88, 0.5), cOr = vec3(1.0, 0.52, 0.13), cRed = vec3(0.86, 0.24, 0.05);
  vec3 c = mix(cBlue, cYel, smoothstep(0.0, 0.2, v));
  c = mix(c, cOr, smoothstep(0.18, 0.6, v) * (0.45 + 0.55 * d));
  c = mix(c, cRed, smoothstep(0.62, 1.0, v));
  float core = max(0.0, 1.0 - d); c += vec3(1.0, 0.92, 0.62) * core * core * (1.0 - v) * 0.7;
  float al = a * fl * uK;
  gl_FragColor = vec4(c * al, al);
  #include <colorspace_fragment>
}`;
const GLOW_VS = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
const GLOW_FS = `varying vec2 vUv; uniform float uK;
void main(){ vec2 q = (vUv - vec2(0.5, 0.0)) * vec2(2.0, 1.0); float r = length(vec2(q.x * 0.86, q.y * 1.7));
  float a = pow(max(1.0 - r, 0.0), 1.8) * 0.5 * uK; vec3 c = mix(vec3(1.0, 0.62, 0.22), vec3(1.0, 0.8, 0.45), 1.0 - vUv.y);
  gl_FragColor = vec4(c * a, a);
  #include <colorspace_fragment>
}`;
function flameHash(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
function buildFlame(b) {
  const w = (b.x1 - b.x0) * MM, d = Math.max((b.z1 - b.z0) * MM, 0.02), cx = (b.x0 + b.x1) / 2 * MM, cz = (b.z0 + b.z1) / 2 * MM, y0 = b.y0 * MM;
  const NT = Math.max(6, Math.min(48, Math.round(w / 0.034))), rows = [0, 1], pos = [], uv = [], info = [], idx = [];
  let vtx = 0;
  rows.forEach(row => {
    for (let i = 0; i < NT; i++) {
      const k = i + row * 101, fx = (i + 0.5) / NT, x = (fx - 0.5) * w + (flameHash(k + 3) - 0.5) * (w / NT) * 0.8;
      const env = 0.55 + 0.45 * Math.sin(Math.PI * Math.min(1, Math.max(0, fx)) ) ** 0.5, hgt = (0.06 + 0.10 * flameHash(k + 7)) * env * (row ? 0.7 : 1), wid = hgt * (0.65 + 0.4 * flameHash(k + 11)) * (row ? 0.9 : 1);
      const z = cz + (row ? -1 : 1) * d * 0.16 + (flameHash(k + 13) - 0.5) * d * 0.1, ph = flameHash(k + 17), sg = (flameHash(k + 19) - 0.5) * 2;
      [0, 1].forEach(cross => {   /* două patrulatere încrucișate (față și profil): limba se vede din orice unghi */
        const ax = cross ? [0, 0, 1] : [1, 0, 0], ww = cross ? wid * 0.7 : wid;
        const p = [[-1, 0], [1, 0], [1, 1], [-1, 1]];
        p.forEach(q => { pos.push(cx + x + ax[0] * q[0] * ww / 2, y0 + q[1] * hgt, z + ax[2] * q[0] * ww / 2); uv.push((q[0] + 1) / 2, q[1]); info.push(ph, hgt, sg); });
        idx.push(vtx, vtx + 1, vtx + 2, vtx, vtx + 2, vtx + 3); vtx += 4;
      });
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute("aInfo", new THREE.Float32BufferAttribute(info, 3)); g.setIndex(idx);
  g.computeBoundingSphere();
  const uni = { uT: { value: FLAME_T0 }, uK: { value: 1.1 } };
  const mat = new THREE.ShaderMaterial({ uniforms: uni, vertexShader: FLAME_VS, fragmentShader: FLAME_FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false });
  const mesh = new THREE.Mesh(g, mat); mesh.renderOrder = 6; mesh.raycast = () => {}; mesh.frustumCulled = false;
  /* haloul: o placă moale în spatele flăcărilor, ca niște pietre incandescente și lumină pe fundul nișei */
  const gg = new THREE.PlaneGeometry(w * 1.02, 0.30); gg.translate(0, 0.15, 0);
  const gm = new THREE.ShaderMaterial({ uniforms: { uK: { value: 1 } }, vertexShader: GLOW_VS, fragmentShader: GLOW_FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false });
  const glow = new THREE.Mesh(gg, gm); glow.position.set(cx, y0, b.z0 * MM + 0.012); glow.renderOrder = 5; glow.raycast = () => {};
  const grp = new THREE.Group(); grp.add(glow, mesh); grp.visible = false; grp.userData.own = 1; grp.userData.u = uni;
  return grp;
}
const reducedMotion = () => { try { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { return false; } };
function flameAnimating() {
  return !!(R && RSTYLE && R.flames && R.flames.length && !R.manual && !navigator.webdriver && !(R.look && R.look.flame === "still") && !reducedMotion() && R.canvas && R.canvas.isConnected && R.canvas.offsetParent !== null);
}
function applyFlameMode() {
  if (!R || !R.flames) return;
  const on = !!RSTYLE;
  R.flames.forEach(f => { f.mesh.visible = !on; f.grp.visible = on; });
  R.need = true;
}
function tickFlames() {
  if (!R.flames || !R.flames.length) return;
  const t = flameAnimating() ? performance.now() / 1000 : FLAME_T0;
  R.flames.forEach(f => { f.grp.userData.u.uT.value = t; });
}
function attachFlame(P, m, b) {
  const grp = buildFlame(b); P.g.add(grp); m.userData.flameGrp = grp;
  (R.flames = R.flames || []).push({ mesh: m, grp, P });
  m.visible = !RSTYLE; grp.visible = !!RSTYLE;
}

/* ===== ambient (p.look) și decor (p.decor), D-269: numai desen, nimic din ele nu intră în piese, distinctă sau geometria corpurilor ===== */
function setLook(look) {
  const sig = look ? JSON.stringify([look.floor, look.floorTone, look.wall, look.ceil, look.light, look.led, look.win, look.vein, look.flame, look.grade, look.mirror]) : "";
  if (R.lookSig === sig) return;
  const mir0 = !!(R.look && R.look.mirror === "room"); R.look = look || null; R.lookSig = sig;
  if (RSTYLE && mir0 !== mirrorRoom()) { for (const k of [...MAT_CACHE.keys()]) if (String(k).startsWith("R|") && typeof matById === "function" && (matById(String(k).slice(2)) || {}).tx === "mirror") MAT_CACHE.delete(k); reapplyMaterials(true); }
  const regraded = RSTYLE && ER() && syncGrade();
  if (RSTYLE && ER() && (veinNow() !== RTEX.vein || regraded)) {   /* D-272: intensitatea vinaturii schimbă textura travertinului: se face din nou, materialele se aleg din nou */
    if (RTEX.trav) { RTEX.trav.dispose(); RTEX.trav = null; }
    for (const k of [...MAT_CACHE.keys()]) if (String(k).startsWith("R|")) MAT_CACHE.delete(k);
    reapplyMaterials(true); RTEX.vein = veinNow(); syncGradeObjects();
  }
  applyFlameMode();
  if (RSTYLE && ER()) {
    const wh = lookHex("wall", ER().PALETTE.wall), sh = MAT_CACHE.get("R|__wall"); if (sh) sh.color.setHex(wh);
    for (const P of R.pieces.values()) for (const m of P.meshes) if (m.userData.key === "__wall" && m.userData.base && m.userData.base.color) m.userData.base.color.setHex(wh);
    if (R.floor) applyRoomStyle();
    applyMood(); updateLed();
    if (R.boxes) updateBoundsAndLights(R.boxes);
    relightDecor();
  }
  R.need = true;
}
const DECOR_GEO = new Map(), DECOR_MAT = new Map();
/* D-275: priveliștea din spatele peretelui vitrat în gradarea «cinematică» (cer, zid de tencuială, verdeață, terasă); pictată determinist, fără fișiere */
let VIEWTEX = null, DUSKTEX = null;
/* D-308: seara (`look.light:"evening"`, numai în Render) în fereastră e amurg: cerul albastru închis cu dunga caldă la orizont, aceeași grădină ca ziua, în siluetă,
   și două lumini la terasă. Fără tone mapping, ca să rămână mai întunecat decât camera luminată. */
const isDusk = () => !!(RSTYLE && R && R.look && R.look.light === "evening");
function duskTexture() {
  if (DUSKTEX) return DUSKTEX;
  const cv = document.createElement("canvas"); cv.width = cv.height = 512; const g = cv.getContext("2d");
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const gr = g.createLinearGradient(0, 0, 0, 512); [[0, "#141d30"], [.3, "#26344e"], [.52, "#4a5164"], [.65, "#7d6a62"], [.715, "#9c7657"], [.73, "#1d1f22"], [1, "#24221f"]].forEach(q => gr.addColorStop(q[0], q[1]));
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  [[70, 250, 62, 70], [260, 290, 46, 50], [440, 235, 70, 84]].forEach(q => {
    g.strokeStyle = "#15171a"; g.lineWidth = 5; g.beginPath(); g.moveTo(q[0], 385); g.lineTo(q[0] + 6, q[1]); g.stroke();
    for (let i = 0; i < 420; i++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()); g.fillStyle = ["rgba(16,21,22,.8)", "rgba(22,29,28,.7)", "rgba(30,37,35,.6)"][i % 3]; g.beginPath(); g.ellipse(q[0] + 4 + Math.cos(a) * r * q[2], q[1] + Math.sin(a) * r * q[3], 3 + rnd() * 7, 2 + rnd() * 3, rnd() * 3.14, 0, 6.283); g.fill(); }
    g.fillStyle = "#1b1a19"; g.beginPath(); g.moveTo(q[0] - 24, 362); g.lineTo(q[0] + 30, 362); g.lineTo(q[0] + 22, 404); g.lineTo(q[0] - 16, 404); g.fill();
  });
  [[165, 392], [352, 392]].forEach(q => { const l = g.createRadialGradient(q[0], q[1], 0, q[0], q[1], 58); l.addColorStop(0, "rgba(255,190,110,.75)"); l.addColorStop(.12, "rgba(240,160,85,.34)"); l.addColorStop(1, "rgba(240,160,85,0)"); g.fillStyle = l; g.fillRect(q[0] - 60, q[1] - 60, 120, 120); });
  DUSKTEX = new THREE.CanvasTexture(cv); DUSKTEX.colorSpace = THREE.SRGBColorSpace; return DUSKTEX;
}
/* decorul care depinde de oră își schimbă materialul pe loc, fără reconstruire */
function relightDecor() {
  if (R.decorG) R.decorG.traverse(o => { const q = o.userData && o.userData.dm; if (q) o.material = decorMat(q[0], q[1]); });
}
function viewTexture() {
  if (VIEWTEX) return VIEWTEX;
  const cv = document.createElement("canvas"); cv.width = cv.height = 512; const g = cv.getContext("2d");
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#f4f6f4"); gr.addColorStop(.45, "#efeade"); gr.addColorStop(.72, "#d9ccb6"); gr.addColorStop(.73, "#b7a88f"); gr.addColorStop(1, "#cdbfa6");
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  const bush = (x, y, rx, ry, n) => { for (let i = 0; i < n; i++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()); g.fillStyle = ["rgba(98,112,74,.5)", "rgba(128,138,100,.45)", "rgba(166,170,134,.4)"][i % 3]; g.beginPath(); g.ellipse(x + Math.cos(a) * r * rx, y + Math.sin(a) * r * ry, 3 + rnd() * 7, 2 + rnd() * 3, rnd() * 3.14, 0, 6.283); g.fill(); } };
  [[70, 250, 62, 70], [260, 290, 46, 50], [440, 235, 70, 84]].forEach(q => { g.strokeStyle = "rgba(120,100,78,.55)"; g.lineWidth = 5; g.beginPath(); g.moveTo(q[0], 385); g.lineTo(q[0] + 6, q[1]); g.stroke(); bush(q[0] + 4, q[1], q[2], q[3], 420); g.fillStyle = "#b39a7c"; g.beginPath(); g.moveTo(q[0] - 24, 362); g.lineTo(q[0] + 30, 362); g.lineTo(q[0] + 22, 404); g.lineTo(q[0] - 16, 404); g.fill(); });
  VIEWTEX = new THREE.CanvasTexture(cv); VIEWTEX.colorSpace = THREE.SRGBColorSpace; return VIEWTEX;
}
function decorMat(m, col) {
  const cn = RSTYLE && cine() && (m === "glass" || m === "sky" || m === "sheer");
  const dusk = (m === "sky" || m === "sheer") && isDusk();
  const k = m + "|" + col + (cn ? "|c" : "") + (dusk ? "|e" : ""); if (DECOR_MAT.has(k)) return DECOR_MAT.get(k);
  const c = new THREE.Color(col); let mat;
  if (m === "fab") mat = new THREE.MeshPhysicalMaterial({ color: c, roughness: .95, metalness: 0, sheen: .6, sheenRoughness: .8, sheenColor: new THREE.Color(0xfff6e8) });
  else if (m === "cer") mat = new THREE.MeshPhysicalMaterial({ color: c, roughness: .4, metalness: 0, clearcoat: .22, clearcoatRoughness: .4, side: THREE.DoubleSide });
  else if (m === "metal") mat = new THREE.MeshStandardMaterial({ color: c, roughness: .35, metalness: .85 });
  else if (m === "paper") mat = new THREE.MeshStandardMaterial({ color: c, roughness: .9, metalness: 0, emissive: c, emissiveIntensity: .2, side: THREE.DoubleSide });
  else if (m === "leaf") mat = new THREE.MeshStandardMaterial({ color: c, roughness: .72, metalness: 0, emissive: c, emissiveIntensity: .10, side: THREE.DoubleSide });
  else if (m === "stone") mat = new THREE.MeshStandardMaterial({ color: c, roughness: .55, metalness: 0 });
  else if (m === "sky" && dusk) mat = new THREE.MeshBasicMaterial({ map: duskTexture(), toneMapped: false });
  else if (m === "sheer" && dusk) mat = new THREE.MeshStandardMaterial({ color: c, roughness: 1, metalness: 0, transparent: true, opacity: cn ? .66 : .9, depthWrite: !cn });   /* perdeaua nu mai e luminată de ziua din spate */
  else if (m === "glass" && cn) mat = new THREE.MeshPhysicalMaterial({ color: 0x8d8a80, roughness: .03, metalness: .6, transparent: true, opacity: .26, clearcoat: 1, envMapIntensity: 2.2, side: THREE.FrontSide, depthWrite: false });
  else if (m === "sheer" && cn) mat = new THREE.MeshStandardMaterial({ color: c, roughness: 1, metalness: 0, emissive: c, emissiveIntensity: .1, transparent: true, opacity: .66, depthWrite: false });
  else if (m === "sky" && cn) mat = new THREE.MeshBasicMaterial({ map: viewTexture(), toneMapped: false });
  else if (m === "glass") mat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .04, metalness: 0, transparent: true, opacity: .2, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false });
  else if (m === "gloss") mat = new THREE.MeshPhysicalMaterial({ color: c, roughness: .12, metalness: 0, clearcoat: 1, clearcoatRoughness: .08, envMapIntensity: .5 });   /* D-290: sticlă neagră de aparat */
  else if (m === "bottle") mat = new THREE.MeshStandardMaterial({ color: 0x0c100d, roughness: .32, metalness: 0, envMapIntensity: .25, side: THREE.DoubleSide });
  else if (m === "sheer") mat = new THREE.MeshStandardMaterial({ color: c, roughness: 1, metalness: 0, emissive: c, emissiveIntensity: .18, transparent: true, opacity: .9 });
  else if (m === "sky") mat = new THREE.MeshBasicMaterial({ color: c });
  else if (m === "soil") mat = new THREE.MeshStandardMaterial({ color: c, roughness: 1, metalness: 0 });
  else mat = new THREE.MeshStandardMaterial({ color: c, roughness: .7, metalness: 0 });
  DECOR_MAT.set(k, mat); return mat;
}
/* frunză: o sferă turtită, cu lățimea modulată pe lungime (vârf ascuțit, bază îngustă), puțin îndoită și cu nervura mediană; originea e centrul, lungimea pe y */
function leafGeom(w, l, t) {
  const g = new THREE.SphereGeometry(1, 9, 6), pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), u = (y + 1) / 2, wf = Math.pow(Math.sin(Math.PI * Math.pow(u, 0.72)), 0.85);
    const bend = 0.16 * l * (u - 0.5) * (u - 0.5), fold = Math.abs(x * wf) * w * 0.10;
    pos.setXYZ(i, x * wf * w / 2 * MM, (u - 0.5) * l * MM, (z * t / 2 * wf + fold - bend) * MM);
  }
  g.computeVertexNormals(); return g;
}
/* pernă: superelipsoid (colțuri strânse, față bombată), pe plan lățime × înălțime, grosime pe z */
function pillowGeom2(w, h, t) {
  const NU = 22, NV = 12, pos = [], idx = [], sp = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e), e1 = 0.62, e2 = 0.34;
  for (let j = 0; j <= NV; j++) { const ph = -Math.PI / 2 + Math.PI * j / NV, cp = Math.max(0, Math.cos(ph)), sz = sp(Math.sin(ph), e1) * t / 2;
    for (let i = 0; i <= NU; i++) { const th = 2 * Math.PI * i / NU; pos.push(w / 2 * Math.pow(cp, e1) * sp(Math.cos(th), e2) * MM, h / 2 * Math.pow(cp, e1) * sp(Math.sin(th), e2) * MM, sz * MM); } }
  for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = j * (NU + 1) + i, b = a + NU + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
/* netezirea profilului (Chaikin, capetele rămân): ceramica are curbe, nu fațete */
function chaikin(pts, n) {
  for (let k = 0; k < n; k++) {
    const o = [pts[0]];
    for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1]; o.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]); }
    o.push(pts[pts.length - 1]); pts = o;
  }
  return pts;
}
function decorGeo(q) {
  const k = q.s + "|" + (q.pr || "") + "|" + q.d.map(v => v.toFixed(1)).join(",") + "|" + (q.rd || 0).toFixed(1); if (DECOR_GEO.has(k)) return DECOR_GEO.get(k);
  let g;
  if (q.s === "box") g = rboxGeom(q.d[0], q.d[1], q.d[2], q.rd || 0);
  else if (q.s === "cyl") g = new THREE.CylinderGeometry(q.d[0] * MM, q.d[1] * MM, q.d[2] * MM, 24);
  else if (q.s === "lathe") { const P = window.EBDecor && window.EBDecor.PROFILES[q.pr]; g = latheGeom(chaikin((P || [[0, 0], [10, 0]]).map(r => [r[0] * q.d[0], r[1] * q.d[0]]), 2), 40); }
  else if (q.s === "leaf") g = leafGeom(q.d[0], q.d[1], q.d[2]);
  else if (q.s === "pillow") g = pillowGeom2(q.d[0], q.d[1], q.d[2]);
  else { g = new THREE.SphereGeometry(1, 22, 16); g.scale(q.d[0] * MM, q.d[1] * MM, q.d[2] * MM); }
  DECOR_GEO.set(k, g); return g;
}
/* un obiect de decor = câteva rețele (câte una pe material), nu zeci de primitive: geometriile primitivelor se aplică pe matricea lor și se concatenează */
function mergeDecor(items) {
  const by = new Map(), m4 = new THREE.Matrix4(), nm = new THREE.Matrix3(), v = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), D2R = Math.PI / 180;
  items.forEach(q => {
    const g0 = decorGeo(q), g = g0.index ? g0.toNonIndexed() : g0, P = g.attributes.position, N = g.attributes.normal, key = q.m + "|" + q.col + (q.ns ? "|ns" : "") + (q.na ? "|na" : "");
    let b = by.get(key); if (!b) by.set(key, b = { m: q.m, col: q.col, ns: q.ns, na: q.na, pos: [], nor: [], uv: [] });
    if (q.m === "sky") {   /* D-275: coordonate de textură pentru priveliște (0..1 pe gabaritul panoului) */
      g.computeBoundingBox(); const bb = g.boundingBox, w = bb.max.x - bb.min.x || 1, h = bb.max.y - bb.min.y || 1;
      for (let i = 0; i < P.count; i++) b.uv.push((P.getX(i) - bb.min.x) / w, (P.getY(i) - bb.min.y) / h);
    }
    const ql = q.rot ? new THREE.Quaternion().setFromEuler(new THREE.Euler(q.rot[0] * D2R, q.rot[1] * D2R, q.rot[2] * D2R, "XYZ")) : new THREE.Quaternion();
    const qq = new THREE.Quaternion().setFromAxisAngle(Y, (q.ry || 0) * D2R).multiply(ql);
    m4.compose(new THREE.Vector3(q.pos[0] * MM, q.pos[1] * MM, q.pos[2] * MM), qq, new THREE.Vector3(1, 1, 1)); nm.getNormalMatrix(m4);
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m4); b.pos.push(v.x, v.y, v.z); v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); b.nor.push(v.x, v.y, v.z); }
    if (g !== g0) g.dispose();
  });
  return [...by.values()].map(b => {
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(b.pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(b.nor, 3));
    if (b.uv.length) g.setAttribute("uv", new THREE.Float32BufferAttribute(b.uv, 2));
    g.computeBoundingSphere(); const mesh = new THREE.Mesh(g, decorMat(b.m, b.col)); mesh.castShadow = !b.ns; mesh.receiveShadow = true; mesh.userData.ownGeo = 1; if (b.na) mesh.userData.noAO = 1; if (b.m === "sky" || b.m === "sheer") mesh.userData.dm = [b.m, b.col]; return mesh;
  });
}
function clearDecor() {
  if (!R.decorG) return;
  R.root.remove(R.decorG); R.decorG.traverse(o => { if (o.userData && (o.userData.selBox || o.userData.ownGeo)) { o.geometry.dispose(); if (o.userData.selBox) o.material.dispose(); } }); R.decorG = null;
}
function setDecor(list, sel) {
  R.decorArgs = list && list.length ? [list, sel] : null;
  const D = window.EBDecor, sig = list && list.length && D ? JSON.stringify([list, sel || null]) : "";
  if (R.decorSig === sig) return; R.decorSig = sig;
  clearDecor(); R.need = true;
  if (!sig) return;
  const grp = new THREE.Group(), pick = new Set(sel || []); R.scN = 0;
  list.forEach(it => {
    const g = new THREE.Group(); g.userData.decorId = it.id; g.userData.holds = !!(D.TOPS && D.TOPS[it.t]);
    mergeDecor(D.worldPrims(it)).forEach(mesh => g.add(mesh));
    if (it.t === "sconce" && RSTYLE && (R.scN = (R.scN || 0) + 1) <= 4) {   /* D-294: aplica luminează peretele în stilul Render (cel mult 4) */
      const k = (it.s || 1), a = (it.r || 0) * Math.PI / 180, pl = new THREE.PointLight(0xffc98a, .55, 2.4, 2); pl.position.set((it.x + 40 * Math.sin(a)) * MM, (it.y + 1772 * k) * MM, (it.z + 40 * Math.cos(a)) * MM); pl.castShadow = false; g.add(pl);
    }
    grp.add(g);
    if (pick.has(it.id)) {   /* conturul obiectului selectat: cutie de gabarit, muchii ambre */
      g.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(g), sz = bb.getSize(new THREE.Vector3()), c = bb.getCenter(new THREE.Vector3());
      const e = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(sz.x, sz.y, sz.z)), new THREE.LineBasicMaterial({ color: 0xe0a030, depthTest: false, transparent: true, opacity: .95 }));
      e.position.copy(c); e.renderOrder = 10; e.userData.selBox = 1; e.userData.boxOf = it.id; e.raycast = () => {}; grp.add(e);
    }
  });
  R.decorG = grp; R.root.add(grp);
}
/* D-322: piesele care opresc raza la tragerea decorului */
function decorSolids() {
  const out = [], fade = WALL_FADE(); for (const P of R.pieces.values()) if (P.g.visible) P.meshes.forEach(m => { const k = m.userData.key; if (m.visible && m.material !== fade && k !== "__glass" && k !== "__glassclear") out.push(m); });
  return out;
}
function decorRc(cx, cy) {
  const r = R.canvas.getBoundingClientRect(), rc = new THREE.Raycaster();
  rc.setFromCamera(new THREE.Vector2(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1), R.camera); return rc;
}
function fadeWalls() {
  if (!R.camera) return;
  updateCeil();
  const cp = R.camera.position;
  for (const P of R.pieces.values()) for (const m of P.meshes) {
    const w = m.userData.wall; if (!w) continue;
    const near = !!R.room && ((cp.x - w.cx) * w.nx + (cp.z - w.cz) * w.nz) > 0;
    const want = near ? WALL_FADE() : m.userData.base;
    if (m.material !== want) { m.material = want; R.need = true; }
  }
}
const GHOST = () => MAT_CACHE.get("__ghost") || (MAT_CACHE.set("__ghost", new THREE.MeshStandardMaterial({
  color: 0xb9c2b4, transparent: true, opacity: .14, depthWrite: false, roughness: .9 })), MAT_CACHE.get("__ghost"));

/* Materialul unei cutii: rolul întâi (fiecare element are materialul lui —
   D-41), apoi regula veche din geo3d pentru cutiile fără rol. */
function keyOf(b, cfg) {
  if (b.kind === "w") return "__wall";
  if (b.matId === "__glassclear") return "__glassclear";   // D-274: sticla limpede a ușii din profil de aluminiu
  if (b.kind === "g" || b.role === "vetro") return "__glass";
  const rl0 = b.role || b.rmRole;
  if (rl0 === "cuscino") return "__fabric";   // D-261: pernă tapițată pe bancă (bouclé), nu metal (în cameră rolul vine ca `rmRole`)
  if (rl0 === "gancio" || rl0 === "cornice") return "__bronze";   // D-264: cârlige de hol și rama oglinzii: bronz
  if (rl0 === "reveal") return "__flushdark";   // D-265: rost întunecat sub blat
  if (rl0 === "tv") return "__tv";   // D-265: televizor pe perete (decor): sticlă neagră lucioasă
  if (rl0 === "camino") return "__bronze";   // D-265: căptușeala nișei și arzătorul șemineului: bronz
  if (rl0 === "fiamma") return "__flame";   // D-265: flacăra (schematic): emisivă
  if (rl0 === "doga_bar") { if (b.matId) return b.matId; return "gen_noce_scuro_18"; }   // D-301: doagele rastelului de vin (lemn)
  if (rl0 === "ledstrip") return "__ledon";   // D-301: banda LED interioară a vitrinei
  if (rl0 === "lino") return "__fabric";   // D-291: rufe împăturite în sertar (numai desen)
  if (rl0 === "quaderno") return "__anthracite";   // D-292: caiete și stilouri în sertarul biroului (numai desen)
  if (rl0 === "penna") return "__tv";
  if (rl0 === "penna_oro") return "__brass";
  if (rl0 === "bugna" && b.matId) return b.matId;   // D-294: câmpul bombat are materialul panoului ușii
  if ((rl0 === "penar" || rl0 === "montante") && b.matId) return b.matId;   // D-292: penarul și montanții au materialul fronturilor
  if (rl0 === "organizator" || b.dk) return "__anthracite";   // D-290: organizatorul de sertar și cutia antracit
  if (b.kind === "m" || b.role === "cassetto_metallo") return "__metal";
  if (b.role === "piedino") return "__hwdark";
  /* doghe di faggio e gambe in massello: non sono il pannello del corpo */
  if (b.role === "doga" || b.role === "gamba") return "__beech";
  if (b.role === "asta") return "__hw";
  if (b.matId) return b.matId;   // material explicit al cutiei (capac lateral, corpuri cu materiale proprii în „Camera în 3D")
  try {
    if (b.role && typeof PIECE_MAT_ROLE === "object" && PIECE_MAT_ROLE[b.role] && typeof roleMatId === "function") {
      const id = roleMatId(cfg, PIECE_MAT_ROLE[b.role]);
      if (id) return id;
    }
  } catch (e) { /* ruolo senza materiale: ricade sulla regola vecchia */ }
  return matKeyOf(b, cfg);
}

/* ============ 3. VIEWER ============================================ */
const UNIT = new THREE.BoxGeometry(1, 1, 1);
const UNIT_EDGES = new THREE.EdgesGeometry(UNIT);
/* D-209 — doagă arcuită (lamelă de fag curbată): cutia unitate cu vârful bombat în sus pe lungime, parabolic, 0,65 % din lungime (cel mult 10 mm), capetele rămân în planul cutiei din distinctă.
   Doar aspect: piesa, cotele și selecția rămân cele ale cutiei; geometria e în spațiul unitar, deci o scalează restOf ca pe orice cutie. Cache pe (bombare, grosime). */
const ARCH = new Map();
function archGeom(b) {
  const sx = Math.abs(b.x1 - b.x0), sy = Math.max(Math.abs(b.y1 - b.y0), 1), cam = Math.min(10, Math.round(sx * 0.0065 * 2) / 2);
  if (!(sx > 200) || !(cam > 0)) return null;
  const k = cam + "/" + Math.round(sy * 2) / 2; let e = ARCH.get(k);
  if (!e) {
    const g = new THREE.BoxGeometry(1, 1, 1, 40, 1, 1), pos = g.attributes.position, up = cam / sy;
    for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), t = 1 - 4 * x * x; pos.setY(i, pos.getY(i) + up * t); }
    g.computeVertexNormals();
    e = { g, edges: new THREE.EdgesGeometry(g, 8) }; ARCH.set(k, e);
  }
  return e;
}

const DISC = new THREE.CircleGeometry(0.5, 24);
const CYL = new THREE.CylinderGeometry(0.5, 0.5, 1, 20);
const EASE = 0.2;
const SNAP = 0.00025;

let R = null;

/* D-311: camera schematică are un fundal cald, neutru (verdele viu al aplicației se vedea deasupra pereților și schimba ochiul la culori); un corp singur rămâne ca înainte */
const ROOM_BG = { light: ["#f6f3ed", "#eae5db", "#dad3c6"], dark: ["#3b3631", "#25221f", "#141210"] };
function gradientBg(dark, lux, render) {
  const cv = document.createElement("canvas"); cv.width = 4; cv.height = 256;
  const g = cv.getContext("2d"), gr = g.createLinearGradient(0, 0, 0, 256);
  if (render && window.EBRender) { const bg = window.EBRender.PALETTE.bg.map(h => "#" + h.toString(16).padStart(6, "0")); gr.addColorStop(0, bg[0]); gr.addColorStop(.6, bg[1]); gr.addColorStop(1, bg[2]); }
  else if (lux) { gr.addColorStop(0, "#2b2622"); gr.addColorStop(.55, "#15120f"); gr.addColorStop(1, "#060505"); }
  else if (R && R.room) ROOM_BG[dark ? "dark" : "light"].forEach((c, i) => gr.addColorStop([0, .62, 1][i], c));
  else if (dark) { gr.addColorStop(0, "#1f4535"); gr.addColorStop(.62, "#10281d"); gr.addColorStop(1, "#08150f"); }
  else { gr.addColorStop(0, "#f4f5f1"); gr.addColorStop(.62, "#e6e8e1"); gr.addColorStop(1, "#d6d9cf"); }
  g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}
/* umbra de contact: un disc cu degrade radial sub corp. Ține loc de
   ocluzia ambientală pe care un telefon nu și-o permite. */
function contactTexture() {
  const cv = document.createElement("canvas"); cv.width = cv.height = 128;
  const g = cv.getContext("2d"), gr = g.createRadialGradient(64, 64, 4, 64, 64, 64);
  gr.addColorStop(0, "rgba(0,0,0,.55)"); gr.addColorStop(.55, "rgba(0,0,0,.22)"); gr.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(cv);
}
function isDark() {
  const a = document.documentElement.getAttribute("data-theme");
  if (a === "dark") return true; if (a === "light") return false;
  return !!(window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches);
}

/* D-329: contextul WebGL se poate pierde oricând (memorie puțină, aplicația trimisă în fundal, driverul repornit). Fără tratare, vizorul rămânea
   gol pentru totdeauna. Dacă browserul îl dă înapoi, se refac numai lucrurile care trăiau în placa video și se redesenează; dacă nu, revive()
   pune un canvas nou. De la a doua pierdere în timpul lucrului rezoluția și umbrele scad; după a patra se trece pe desenul simplu (SVG). */
const LOST = { t: 0, n: 0, low: false, render: false };
function mkEnv() {
  const pm = new THREE.PMREMGenerator(R.renderer), old = R.envRT;
  R.envRT = pm.fromScene(new RoomEnvironment(), 0.04); R.scene.environment = R.envRT.texture;
  try { if (old) old.dispose(); pm.dispose(); } catch (e) {}
}
function onLost(e) {
  if (!R || e.target !== R.canvas) return;
  e.preventDefault(); R.lost = true;
  if (R.asm) finishAsm(false);
  if (!document.hidden) { LOST.n++; LOST.render = LOST.render || !!R.st.render; if (LOST.n > 1) LOST.low = true; }
  reviveSoon(2500);
}
function onRestored(e) {
  if (!R || e.target !== R.canvas) return;
  clearTimeout(LOST.t); R.lost = false;
  try {
    if (R.key.shadow.map) { R.key.shadow.map.dispose(); R.key.shadow.map = null; }
    mkEnv(); lostDone();
  } catch (err) { console.warn("viewer3d:", err); reviveSoon(0); }
}
/* după revenire: stilul Render, dacă el era pornit când s-a pierdut contextul, rămâne oprit (altfel s-ar pierde din nou) */
function lostDone() {
  const rn = LOST.render; LOST.render = false;
  if (rn && R.st.render) setRenderStyle(false);
  applyShadowRes(); resize();
  window.dispatchEvent(new CustomEvent("gl3d-revive", { detail: { renderOff: rn } }));
}
function reviveSoon(ms) { clearTimeout(LOST.t); LOST.t = setTimeout(() => { if (R && R.lost && !document.hidden) revive(); }, ms); }
document.addEventListener("visibilitychange", () => {
  if (document.hidden || !R) return;
  if (R.renderer.getContext().isContextLost()) { R.lost = true; reviveSoon(1200); } else { R.need = true; kick(); }
});
function revive() {
  const o = R, cv = o.canvas.cloneNode(false); cv.removeAttribute("data-ctl");
  if (o.raf) cancelAnimationFrame(o.raf);
  clearTimeout(o.fT);
  o.canvas.replaceWith(cv);
  try { if (o.st.render || RSTYLE) setRenderStyle(false); } catch (e) {}
  try { o.renderer.dispose(); } catch (e) {}
  try {
    if (LOST.n > 3) throw new Error("context lost " + LOST.n + "x");
    boot(cv); Object.assign(R.st, o.st, { render: false, sel: null, iso: false }); R.q = o.q; R.spin = o.spin; R.flag = o.flag;
    if (LOST.render || !o.st.render) { lostDone(); return; }
    lostDone(); GL3D.set({ render: true });      /* pierdut cât aplicația era în fundal: stilul ales se păstrează */
  } catch (e) {
    console.warn("WebGL pierdut, se trece pe SVG:", e);
    GL3D.ok = false; GL3D.err = String((e && e.message) || e).slice(0, 70); cv.style.display = "none";
    window.dispatchEvent(new CustomEvent("gl3d-fallback"));
  }
}

function boot(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance", preserveDrawingBuffer: true });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.92;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  try { ANISO = Math.max(4, Math.min(8, renderer.capabilities.getMaxAnisotropy())); } catch (e) {}

  const scene = new THREE.Scene();
  const dark = isDark();
  scene.background = gradientBg(dark);
  const camera = new THREE.PerspectiveCamera(34, 1, 0.01, 100);

  if ("environmentIntensity" in scene) scene.environmentIntensity = 0.58;

  const hemi = new THREE.HemisphereLight(0xf6f3ec, 0x6f685c, 0.34);
  scene.add(hemi);
  const key = new THREE.DirectionalLight(0xfff1e0, 2.9);
  key.castShadow = true;
  const lowMem = navigator.deviceMemory && navigator.deviceMemory <= 4;
  key.shadow.mapSize.set(lowMem ? 1024 : 2048, lowMem ? 1024 : 2048);
  key.shadow.bias = -0.0003;
  key.shadow.normalBias = 0.015;
  key.shadow.radius = 5;
  scene.add(key, key.target);
  const fill = new THREE.DirectionalLight(0xd6e4f2, 0.28);
  scene.add(fill);
  const rim = new THREE.DirectionalLight(0xffffff, 0.35);
  scene.add(rim);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShadowMaterial({ opacity: dark ? 0.34 : 0.16 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
  scene.add(ground);
  const contact = new THREE.Mesh(new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({ map: contactTexture(), transparent: true, depthWrite: false, opacity: dark ? .8 : .5 }));
  contact.rotation.x = -Math.PI / 2; contact.renderOrder = -1;
  scene.add(contact);

  const root = new THREE.Group();
  scene.add(root);

  R = { renderer, scene, camera, key, fill, rim, hemi, ground, contact, root, canvas, dark,
        pieces: new Map(), model: null, sig: "", need: true, raf: 0,
        st: { explode: 0, open: 0, mode: "real", hw: false, holes: false, dims: false, sel: null, iso: false, edges: true, ledOn: true, render: false, nums: false },
        cam: { yaw: .46, pitch: .30, zoom: 1, cx: 0, cy: 0, cz: 0, rad: 1 }, bounds: null, full: null };
  mkEnv();
  canvas.addEventListener("webglcontextlost", onLost);
  canvas.addEventListener("webglcontextrestored", onRestored);
  return R;
}

/* --- pezzi ----------------------------------------------------------- */
function restOf(b) {
  return { px: (b.x0 + b.x1) / 2 * MM, py: (b.y0 + b.y1) / 2 * MM, pz: (b.z0 + b.z1) / 2 * MM,
           sx: Math.max(Math.abs(b.x1 - b.x0), .01) * MM, sy: Math.max(Math.abs(b.y1 - b.y0), .01) * MM,
           sz: Math.max(Math.abs(b.z1 - b.z0), .01) * MM };
}
function applyRest(mesh, c) {
  mesh.position.set(c.px, c.py, c.pz); mesh.scale.set(c.sx, c.sy, c.sz); mesh.updateMatrix();
}
/* peretele își știe fața dinafară: când camera e de partea aceea, peretele se subțiază */
function wallInfo(b) {
  const q = pcOf(b), cx = q.reduce((a, p) => a + p[0], 0) / q.length, cz = q.reduce((a, p) => a + p[1], 0) / q.length;
  const nx = q[3][0] - q[0][0], nz = q[3][1] - q[0][1], nl = Math.hypot(nx, nz) || 1;
  return { cx: cx * MM, cz: cz * MM, nx: nx / nl, nz: nz / nl };
}
function makeMesh(b, cfg) {
  const key = keyOf(b, cfg);
  let mesh;
  if (b.prism3) {
    /* panou pe pantă în camera 3D: prismă între două poligoane deja în coordonatele camerei */
    const cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2, cz = (b.z0 + b.z1) / 2;
    const sh = q => q.map(([x, y, z]) => [x - cx, y - cy, z - cz]);
    mesh = new THREE.Mesh(buildPrism3(sh(b.prism3.A), sh(b.prism3.B)), perMesh(materialFor(key)));
    mesh.position.set(cx * MM, cy * MM, cz * MM); mesh.updateMatrix();
    mesh.userData.prism = true;
  } else if (b.vp) {
    /* panou pe pantă (D-86): profil în plan vertical, relativ la centrul cutiei de gabarit */
    const cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2, cz = (b.z0 + b.z1) / 2, vx = b.vp.ax === "x";
    const cu = vx ? cx : cz, e0 = (vx ? b.z0 - cz : b.x0 - cx), e1 = (vx ? b.z1 - cz : b.x1 - cx);
    mesh = new THREE.Mesh(buildVPrism({ ax: b.vp.ax, pts: b.vp.pts.map(([u, y]) => [u - cu, y - cy]) }, e0, e1), perMesh(materialFor(key)));
    mesh.position.set(cx * MM, cy * MM, cz * MM); mesh.updateMatrix();
    mesh.userData.prism = true;
  } else if (isRectPC(b.pc)) {
    const ar = b.role === "doga" ? archGeom(b) : null;
    mesh = new THREE.Mesh(ar ? ar.g : UNIT, perMesh(materialFor(key)));
    const c = restOf(b); mesh.userData.cur = Object.assign({}, c); mesh.userData.tgt = c;
    applyRest(mesh, c);
    const ln = new THREE.LineSegments(ar ? ar.edges : UNIT_EDGES, new THREE.LineBasicMaterial({ color: 0x2b2a26, transparent: true, opacity: .16 }));
    ln.raycast = () => {}; mesh.add(ln); mesh.userData.lines = ln;
  } else {
    const pc = pcOf(b);
    const cx = pc.reduce((s, p) => s + p[0], 0) / pc.length, cz = pc.reduce((s, p) => s + p[1], 0) / pc.length;
    const cy = (b.y0 + b.y1) / 2;
    /* fâșia rotundă / raccordată e un PERETE (D-117): goală pe dinăuntru, ca fundul, tavanul și rafturile să se vadă și să aibă
       în ce intra găurile */
    const sh0 = (q) => [q[0] - cx, q[1] - cz];
    mesh = new THREE.Mesh(b.ring ? buildWall(b.ring.out.map(sh0), b.ring.inn.map(sh0), b.y0 - cy, b.y1 - cy, !!b.ring.open)
                                 : buildPrism(pc.map(([x, z]) => [x - cx, z - cz]), b.y0 - cy, b.y1 - cy), perMesh(materialFor(key)));
    mesh.position.set(cx * MM, cy * MM, cz * MM); mesh.updateMatrix();
    mesh.userData.prism = true;
  }
  mesh.matrixAutoUpdate = false;
  { let h = 2166136261; const id = String(b.pk != null ? b.pk : b.role || "") + ":" + String(b.role || "");
    for (let i = 0; i < id.length; i++) { h ^= id.charCodeAt(i); h = Math.imul(h, 16777619); }
    mesh.userData.off0 = ((h >>> 0) % 1000) / 1000; mesh.userData.off1 = (((h >>> 10) >>> 0) % 1000) / 1000; }
  if (b.kind === "w") mesh.userData.wall = wallInfo(b);
  mesh.castShadow = b.kind !== "g" && b.kind !== "w";   // pereții camerei nu aruncă umbră: ar întuneca toată camera
  mesh.receiveShadow = b.kind !== "g";
  mesh.userData.key = key; mesh.userData.base = mesh.material;
  if (b.role === "lino" || b.rmRole === "lino") mesh.userData.linen = true;
  if (b.role === "cuscino" || b.rmRole === "cuscino" || b.role === "lino" || b.rmRole === "lino") { mesh.userData.pillow = true; if (RSTYLE && isRectPC(b.pc)) mesh.geometry = pillowGeom(mesh); }
  mesh.onBeforeRender = (r, s, c, g, mat) => {
    const sh = mat.userData && mat.userData.shader;
    if (sh) { sh.uniforms.uRest.value.copy(mesh.matrix); sh.uniforms.uEbOff.value.set(mesh.userData.off0 || 0, mesh.userData.off1 || 0); sh.uniforms.uEbRect.value = mesh.userData.prism ? 0 : 1; const ao = mesh.userData.ao; sh.uniforms.uEbOn.value = ao ? 1 : 0; if (ao) { sh.uniforms.uEbLo.value.set(ao.lo[0], ao.lo[1], ao.lo[2]); sh.uniforms.uEbHi.value.set(ao.hi[0], ao.hi[1], ao.hi[2]); } mat.uniformsNeedUpdate = true; }
  };
  return mesh;
}

/* Gruppa per pezzo fisico. La trasformazione del gruppo porta esplosione e
   apertura; i figli restano nelle coordinate di riposo. */
function pieceGroup(pk) {
  let P = R.pieces.get(pk);
  if (P) return P;
  const g = new THREE.Group(); g.matrixAutoUpdate = false;
  R.root.add(g);
  P = { pk, g, meshes: [], hw: new THREE.Group(), holes: new THREE.Group(), role: null, boxes: [],
        cur: { ex: 0, ey: 0, ez: 0, ang: 0, sl: 0 }, tgt: { ex: 0, ey: 0, ez: 0, ang: 0, sl: 0 }, pivot: null };
  g.add(P.hw, P.holes);
  R.pieces.set(pk, P);
  return P;
}
function disposePiece(P) {
  R.root.remove(P.g);
  if (R.flames) { R.flames.filter(f => f.P === P).forEach(f => f.grp.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); })); R.flames = R.flames.filter(f => f.P !== P); }
  P.meshes.forEach(m => { if (m.userData.prism) m.geometry.dispose(); if (m.userData.base && m.userData.base.userData.own) m.userData.base.dispose(); if (m.userData.lines) m.userData.lines.material.dispose(); });
  clearGroup(P.hw); clearGroup(P.holes);
}
function clearGroup(g) {
  for (const c of [...g.children]) { g.remove(c); if (c.userData.own) c.geometry.dispose(); if (c.isInstancedMesh) c.dispose(); }
}


/* Interiorul fiecărui corp (carcasa: flancuri, bază, tavan, spate): de aici
   vine ocluzia ambientală simulată din shader. Întoarce o funcție care dă,
   pentru o cutie, volumul interior al corpului în care stă (sau null: ușile,
   sertarele care ies și tot ce e în afara unui corp nu primesc ocluzie). */
function carcassAO(boxes) {
  const car = boxes.filter(b => /^(fianco|base|cielo|schienale)$/.test(b.role || "") && isRectPC(b.pc) && !b.vp && !b.prism3);
  const cl = [];
  car.forEach(b => {
    const hit = cl.filter(c => b.x0 <= c.X1 + 1 && b.x1 >= c.X0 - 1 && b.y0 <= c.Y1 + 1 && b.y1 >= c.Y0 - 1 && b.z0 <= c.Z1 + 1 && b.z1 >= c.Z0 - 1);
    const c = hit[0] || { X0: 1e9, X1: -1e9, Y0: 1e9, Y1: -1e9, Z0: 1e9, Z1: -1e9, bs: [] };
    hit.slice(1).forEach(o => { c.bs.push(...o.bs); cl.splice(cl.indexOf(o), 1); });
    if (!hit.length) cl.push(c);
    c.bs.push(b);
    c.X0 = Math.min(...c.bs.map(q => q.x0)); c.X1 = Math.max(...c.bs.map(q => q.x1));
    c.Y0 = Math.min(...c.bs.map(q => q.y0)); c.Y1 = Math.max(...c.bs.map(q => q.y1));
    c.Z0 = Math.min(...c.bs.map(q => q.z0)); c.Z1 = Math.max(...c.bs.map(q => q.z1));
  });
  cl.forEach(c => {
    const fi = c.bs.filter(q => q.role === "fianco").sort((a, b) => (a.x0 + a.x1) - (b.x0 + b.x1));
    const ba = c.bs.filter(q => q.role === "base"), ci = c.bs.filter(q => q.role === "cielo"), sc = c.bs.filter(q => q.role === "schienale");
    const lo = [c.X0, c.Y0, c.Z0], hi = [c.X1, c.Y1, c.Z1];
    if (fi.length >= 2) { lo[0] = fi[0].x1; hi[0] = fi[fi.length - 1].x0; }
    if (ba.length) lo[1] = Math.max(...ba.map(q => q.y1));
    if (ci.length) hi[1] = Math.min(...ci.map(q => q.y0));
    if (sc.length) lo[2] = Math.max(...sc.map(q => q.z1));
    c.ao = hi[0] > lo[0] && hi[1] > lo[1] && hi[2] > lo[2] ? { lo: lo.map(v => v * MM), hi: hi.map(v => v * MM) } : null;
  });
  return (b) => {
    if (b.sub || /^cassetto/.test(b.role || "") || b.kind === "w" || !isRectPC(b.pc) || b.vp || b.prism3) return null;
    const cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2, cz = (b.z0 + b.z1) / 2;
    const c = cl.find(q => q.ao && cx >= q.X0 - 1 && cx <= q.X1 + 1 && cy >= q.Y0 - 1 && cy <= q.Y1 + 1 && cz >= q.Z0 - 1 && cz <= q.Z1 + 1);
    return c ? c.ao : null;
  };
}

/* Ușa „ramă + sticlă” (front:"vetro"): generatorul scoate rama ca o placă plină și sticla ca altă piesă, îngropată în ea, deci în 3D ușa părea plină, iar
   sticla (piesă fixă) bloca deschiderea ușii. Numai la desen: placa devine patru fâșii (ramă) cu aceeași piesă (pk, rol, balama), prima fiind traversa de jos, pe
   toată lățimea, ca pivotul să rămână cel al ușii; sticla primește `glassOf` = placa ușii și urmează ușa la deschidere (setTargets). Distinta, ops și
   documentele nu se ating (cutiile din buildModule rămân cele de dinainte). Uși rotite în cameră (pc neortogonal) rămân plăci. */
/* rama frezată (D-294): numai la desen, placa devine spatele întreg + patru margini + câmpul din mijloc; între ele rămâne șanțul. `fr.n` = normala frontului în plan (corp: +z) */
function frameGroove(b) {
  const f = b.fr, n = f.n || [0, 1], ax = Math.abs(n[0]) > Math.abs(n[1]) ? "x" : "z", u = ax === "x" ? "z" : "x", s = (ax === "x" ? n[0] : n[1]) >= 0 ? 1 : -1;
  const U0 = b[u + "0"], U1 = b[u + "1"], Y0 = b.y0, Y1 = b.y1, T0 = b[ax + "0"], T1 = b[ax + "1"], k = f.w + f.g;
  const mk = (u0, u1, y0, y1, top) => { const o = Object.assign({}, b, { y0, y1 }); delete o.fr; o[u + "0"] = u0; o[u + "1"] = u1;
    if (s > 0) { o[ax + "0"] = top ? T1 - f.d : T0; o[ax + "1"] = top ? T1 : T1 - f.d; } else { o[ax + "0"] = top ? T0 : T0 + f.d; o[ax + "1"] = top ? T0 + f.d : T1; }
    if (b.pc) o.pc = [[o.x0, o.z0], [o.x1, o.z0], [o.x1, o.z1], [o.x0, o.z1]]; return o; };
  return [mk(U0, U1, Y0, Y1, false), mk(U0, U1, Y0, Y0 + f.w, true), mk(U0, U1, Y1 - f.w, Y1, true), mk(U0, U0 + f.w, Y0 + f.w, Y1 - f.w, true), mk(U1 - f.w, U1, Y0 + f.w, Y1 - f.w, true), mk(U0 + k, U1 - k, Y0 + k, Y1 - k, true)];
}
function expandGlassFrames(boxes) {
  /* în cameră cutiile nu mai au `role`/`sub`, ci `rmRole`; ușa e un front fără `sub` (D-271): același desen ramă + sticlă și acolo */
  const rl = q => q.role || q.rmRole;
  const glass = boxes.filter(b => (b.kind === "g" && rl(b) === "vetro" || rl(b) === "pannello_anta") && isRectPC(b.pc));
  const framed = q => q.fr && isRectPC(q.pc) && !q.vp && !q.prism3;   /* D-294: frontul de sertar cu ramă frezată */
  if (!glass.length && !boxes.some(framed)) return boxes;
  const out = [], inside = (g, b) => g.x0 >= b.x0 - 1 && g.x1 <= b.x1 + 1 && g.y0 >= b.y0 - 1 && g.y1 <= b.y1 + 1 && g.z0 >= b.z0 - 1 && g.z1 <= b.z1 + 1 && g.rmMod === b.rmMod;
  const used = new Set();
  boxes.forEach(b => {
    if (framed(b)) { frameGroove(b).forEach(q => out.push(q)); return; }
    if (b.kind === "f" && (b.sub === "door" || (!b.sub && b.rmRole === "frontale")) && isRectPC(b.pc) && !b.frameOf) {
      boxes.forEach(g => { if (rl(g) === "bugna" && inside(g, b)) used.add(g); });   /* câmpul bombat urmează ușa la deschidere */
      const gs = glass.filter(g => inside(g, b));
      if (gs.length === 1) {
        const g = gs[0]; used.add(g);
        if (b.z1 - b.z0 > b.x1 - b.x0) {   /* ușă pe un perete lateral al camerei: lățimea ei e pe z (D-294) */
          const mz = (z0, z1, y0, y1) => Object.assign({}, b, { z0, z1, y0, y1, frameOf: true }, b.pc ? { pc: [[b.x0, z0], [b.x1, z0], [b.x1, z1], [b.x0, z1]] } : {});
          out.push(mz(b.z0, b.z1, b.y0, g.y0), mz(b.z0, b.z1, g.y1, b.y1), mz(b.z0, g.z0, g.y0, g.y1), mz(g.z1, b.z1, g.y0, g.y1)); return;
        }
        const mk = (x0, x1, y0, y1) => { const o = Object.assign({}, b, { x0, x1, y0, y1, frameOf: true }); delete o.pc; if (b.pc) o.pc = [[x0, b.z0], [x1, b.z0], [x1, b.z1], [x0, b.z1]]; return o; };
        out.push(mk(b.x0, b.x1, b.y0, g.y0), mk(b.x0, b.x1, g.y1, b.y1), mk(b.x0, g.x0, g.y0, g.y1), mk(g.x1, b.x1, g.y0, g.y1));
        return;
      }
    }
    out.push(b);
  });
  return out.map(g => used.has(g) ? Object.assign({}, g, { glassOf: true }) : g);
}
function setModel(boxes, cfg) {
  /* le cutie spinte senza `pk` (tipologie speciali, fațete de ușă curbă)
     primesc unul sintetic: se văd, dar nu se forează */
  let syn = 100000;
  boxes = expandGlassFrames(boxes);
  boxes = boxes.map(b => (b.pk == null ? Object.assign({}, b, { pk: "s" + (syn++) }) : b));
  const aoOf = carcassAO(boxes);
  const byPk = new Map();
  boxes.forEach(b => { const k = String(b.pk); if (!byPk.has(k)) byPk.set(k, []); byPk.get(k).push(b); });

  for (const [pk, P] of [...R.pieces]) {
    const nb = byPk.get(pk);
    const same = nb && nb.length === P.meshes.length && nb.every((b, i) => {
      const m = P.meshes[i]; return !b.vp && !b.prism3 && !m.userData.prism && isRectPC(b.pc) && m.userData.key === keyOf(b, cfg);   // un panou pe pantă (vp) nu refolosește cutia unitate
    });
    if (!same) { disposePiece(P); R.pieces.delete(pk); }
  }
  for (const [pk, bs] of byPk) {
    let P = R.pieces.get(pk);
    if (P) { bs.forEach((b, i) => { P.meshes[i].userData.ao = aoOf(b); P.meshes[i].userData.tgt = restOf(b); if (b.kind === "w") P.meshes[i].userData.wall = wallInfo(b); }); }
    else {
      P = pieceGroup(pk); R.hwStale = true;   /* piesă nouă = fără feronerie și găuri, chiar dacă semnătura modelului e aceeași (D-293) */
      bs.forEach(b => { const m = makeMesh(b, cfg); m.userData.pk = pk; m.userData.ao = aoOf(b); P.meshes.push(m); P.g.add(m); if ((b.role || b.rmRole) === "fiamma" && isRectPC(b.pc)) attachFlame(P, m, b); });
    }
    P.boxes = bs; P.role = bs[0].role || null; P.sub = bs[0].sub || null; P.grp = bs[0].grp || null; P.fold = bs[0].fold || null; P.lift = bs[0].lift || null; P.cu = bs[0].cu || null; P.pocket = bs[0].pocket || null;
  }
  return boxes;
}

/* --- ferramenta e fori dal Modello di Operazioni ---------------------- */
/* Feronerie realistă (hwmesh.js): cilindrii au capetele teșite, cutiile muchiile rotunjite, iar profilele rotite
   (șuruburi, came) se construiesc dintr-un profil. Geometriile sunt în cache, deci mesh-urile sunt `own`:
   clearGroup() le eliberează din GPU și three le reîncarcă dacă mai sunt folosite. */
const UPY = new THREE.Vector3(0, 1, 0);
function place(m, va, vb) {
  m.position.copy(va); m.quaternion.setFromUnitVectors(UPY, vb.clone().sub(va).normalize());
}
function cyl(mat, a, b, dia, ch) {
  const va = new THREE.Vector3(a[0] * MM, a[1] * MM, a[2] * MM), vb = new THREE.Vector3(b[0] * MM, b[1] * MM, b[2] * MM);
  const len = Math.max(va.distanceTo(vb) / MM, 0.01);
  const m = new THREE.Mesh(cylGeom(len, dia, ch == null ? Math.min(0.45, dia * 0.1, len * 0.2) : ch), materialFor(mat));
  place(m, va, vb); m.castShadow = true; m.userData.own = true;
  return m;
}
/* profil rotit de la `a` (y=0 al profilului) la `b`; profile = [[rază, y], …] în mm */
function lathe(mat, a, b, profile, seg) {
  const va = new THREE.Vector3(a[0] * MM, a[1] * MM, a[2] * MM), vb = new THREE.Vector3(b[0] * MM, b[1] * MM, b[2] * MM);
  const m = new THREE.Mesh(latheGeom(profile, seg || 20), materialFor(mat));
  place(m, va, vb); m.castShadow = true; m.userData.own = true;
  return m;
}
const SPH = new THREE.SphereGeometry(0.5, 18, 12);
function sph(mat, c, dia) {
  const m = new THREE.Mesh(SPH, materialFor(mat));
  m.position.set(c[0] * MM, c[1] * MM, c[2] * MM); m.scale.setScalar(dia * MM); m.castShadow = true;
  return m;
}
function box(mat, lo, hi, r) {
  const sx = Math.max(Math.abs(hi[0] - lo[0]), .2), sy = Math.max(Math.abs(hi[1] - lo[1]), .2), sz = Math.max(Math.abs(hi[2] - lo[2]), .2);
  const m = new THREE.Mesh(rboxGeom(sx, sy, sz, r == null ? Math.min(0.6, Math.min(sx, sy, sz) * 0.25) : r), materialFor(mat));
  m.position.set((lo[0] + hi[0]) / 2 * MM, (lo[1] + hi[1]) / 2 * MM, (lo[2] + hi[2]) / 2 * MM);
  m.castShadow = true; m.userData.own = true;
  return m;
}
/* piesele conectorului Festool D8 (EBFestoolD8, din STEP-ul oficial): geometrie fără indici, cu normale pe față (aspect plat al fețelor plane), în scena MM.
   Dacă transformarea e în oglindă (determinant negativ), triunghiurile se întorc, ca fața din față să rămână fața din față. Cache pe piesă și pe semnul determinantului. */
const D8G = new Map(), D8M = new Map();
function d8Geom(part, mirror) {
  const key = part + (mirror ? "m" : "p"); let g = D8G.get(key); if (g) return g;
  const d = window.EBFestoolD8 && window.EBFestoolD8.parts[part]; if (!d) return null;
  const pos = new Float32Array(d.t.length * 3), nor = new Float32Array(d.t.length * 3), A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), n = new THREE.Vector3();
  const vp = (i, V) => V.set(d.v[3 * i] / 100 * MM, d.v[3 * i + 1] / 100 * MM, d.v[3 * i + 2] / 100 * MM);
  for (let k = 0; k < d.t.length; k += 3) {
    vp(d.t[k], A); vp(d.t[k + 1], B); vp(d.t[k + 2], C);
    n.copy(B).sub(A).cross(C.clone().sub(A)).normalize();
    const tri = mirror ? [A, C, B] : [A, B, C];
    tri.forEach((P, j) => { pos.set([P.x, P.y, P.z], (k + j) * 3); nor.set([n.x, n.y, n.z], (k + j) * 3); });
  }
  g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  D8G.set(key, g); return g;
}
function d8Mesh(sh) {
  const ex = new THREE.Vector3(...sh.ex), ey = new THREE.Vector3(...sh.ey), ez = new THREE.Vector3(...sh.ez);
  const mirror = ex.clone().cross(ey).dot(ez) < 0, g = d8Geom(sh.part, mirror); if (!g) return new THREE.Group();
  /* materialul se ia fără normale inversate: fețele au fost orientate mai sus, deci material cu o singură față ar merge, dar DoubleSide acoperă și fețele interioare tăiate */
  let m = D8M.get(sh.mat); if (!m) { m = materialFor(sh.mat).clone(); m.side = THREE.DoubleSide; D8M.set(sh.mat, m); }
  const mesh = new THREE.Mesh(g, m);
  const o = new THREE.Vector3(sh.o[0] * MM, sh.o[1] * MM, sh.o[2] * MM).addScaledVector(ez, (sh.dz || 0) * MM);
  mesh.matrixAutoUpdate = false; mesh.matrix.makeBasis(ex, ey, ez); mesh.matrix.setPosition(o); mesh.matrixWorldNeedsUpdate = true;
  mesh.castShadow = true; mesh.userData.own = false;
  return mesh;
}
/* o primitivă din ebanist-hwgeom.js (cyl / box / lathe) */
function shapeMesh(sh) {
  if (sh.t === "mesh") return d8Mesh(sh);
  if (sh.t === "cyl") return cyl(sh.mat, sh.a, sh.b, sh.d, sh.ch);
  if (sh.t === "lathe") return lathe(sh.mat, sh.a, sh.b, sh.profile, sh.seg);
  return box(sh.mat, sh.lo, sh.hi, sh.r);
}
/* contur rotunjit (dreptunghi cu colțuri cu raza r), în mm, centrat */
function rrectShape(sx, sy, r) {
  const x = sx / 2, y = sy / 2; r = Math.min(r, x * .98, y * .98);
  const sh = new THREE.Shape();
  sh.moveTo(-x + r, -y); sh.lineTo(x - r, -y); sh.quadraticCurveTo(x, -y, x, -y + r); sh.lineTo(x, y - r); sh.quadraticCurveTo(x, y, x - r, y);
  sh.lineTo(-x + r, y); sh.quadraticCurveTo(-x, y, -x, y - r); sh.lineTo(-x, -y + r); sh.quadraticCurveTo(-x, -y, -x + r, -y);
  return sh;
}
function polyShape(pts) { const sh = new THREE.Shape(); sh.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) sh.lineTo(pts[i][0], pts[i][1]); sh.closePath(); return sh; }
/* contur extrudat pe adâncimea `depth` (mm), cu muchii teșite `bev`; rows = primele 3 rânduri ale matricei (u, v, adâncime → x, y, z, în mm,
   cu translația în ultima coloană); off = deplasarea de-a lungul adâncimii, înainte de matrice. Mesh-ul e propriu (nu se partajează). */
function extrudeMesh(mat, shape, depth, rows, bev, off) {
  bev = bev || 0;
  const g = new THREE.ExtrudeGeometry(shape, { depth: Math.max(depth - 2 * bev, .05), bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev, bevelOffset: -bev, bevelSegments: 1, curveSegments: 5 });
  g.translate(0, 0, (off || 0) + bev);
  g.applyMatrix4(new THREE.Matrix4().set(...rows[0], ...rows[1], ...rows[2], 0, 0, 0, 1));
  g.scale(MM, MM, MM);
  const m = new THREE.Mesh(g, materialFor(mat + "D")); m.castShadow = true; m.userData.own = true;
  return m;
}
const along = (w, ax, d) => { const o = w.slice(); o[ax] += d; return o; };

/* alegerea de feronerie: pe corp (cfg.hwSel) sau cea din Catalog; intră în semnătura
   modelului ca schimbarea ei să refacă găurile și feroneria din 3D */
function hwProdSig() { try { return typeof state === "object" && state.settings ? JSON.stringify(state.settings.hwProd || null) : ""; } catch (e) { return ""; } }
function hwId(cat) {
  try { const it = typeof hwItemFor === "function" && R && R.cfg ? hwItemFor(R.cfg, cat) : null; return it && it.id ? String(it.id) : ""; }
  catch (e) { return ""; }
}

/* D-89 — mânerul după modelul din catalog (h.hm): bară rotundă, bară pătrată, punte, arc, scoică,
   buton rotund/pătrat, inel, încastrat oval/rotund, profil pe muchie. Fără model: ca înainte (bară 128 / buton). */
function drawHandle(P, h, tag) {
  const w = h.w, mid = hwId("man");
  const m = h.hm || (h.knob ? { t: "knob", d: 30, fin: mid === "haf_bar128" ? "__inox" : "__blackmetal" }
                            : { t: "bar", ia: h.ia || 128, fin: mid === "haf_bar128" ? "__inox" : "__blackmetal" });
  const F = (R.st.lux ? "__brass" : m.fin) || "__blackmetal", ia = m.ia || 0, ax = h.vertical ? 1 : 0;
  const at = (u, d) => { const p = w.slice(); p[ax] += u; p[2] += d; return p; };
  const add = o => P.hw.add(tag(o, true));
  const L = m.L || ia + 44;
  switch (m.t) {
    case "knob": {
      const d = m.d || 30;
      add(cyl(F, w, at(0, 3), d * .55)); add(cyl(F, at(0, 1.5), at(0, d * .75), d * .28)); add(sph(F, at(0, d * .95), d));
      break; }
    case "knobSq": {
      const d = m.d || 30;
      add(cyl(F, at(0, 0), at(0, d * .5), d * .35));
      const lo = w.slice(), hi = w.slice(); lo[0] -= d / 2; hi[0] += d / 2; lo[1] -= d / 2; hi[1] += d / 2; lo[2] += d * .45; hi[2] += d * .45 + d * .5;
      add(box(F, lo, hi)); break; }
    case "ring": {
      const d = m.d || 40;
      add(cyl(F, w, at(0, 4), 22)); add(cyl(F, at(0, 3), at(0, 9), 8));
      const tor = new THREE.Mesh(new THREE.TorusGeometry((d / 2) * MM, 2.6 * MM, 10, 36), materialFor(F));
      tor.position.set(w[0] * MM, (w[1] - d / 2 + 4) * MM, (w[2] + 9) * MM); tor.castShadow = true; tor.userData.own = true;
      add(tor); break; }
    case "flush": case "flushR": {
      /* la nivelul feței: rama în finisaj, fundul închis */
      const round = m.t === "flushR", Lf = round ? m.d : m.L, Wf = round ? m.d : (m.W || 40);
      if (round) { add(cyl(F, at(0, -0.2), at(0, 0.9), Lf)); add(cyl("__flushdark", at(0, 0.6), at(0, 1.0), Lf - 6)); }
      else {
        const lo = w.slice(), hi = w.slice(), ux = h.vertical ? 1 : 0, vx = 1 - ux;
        lo[ux] -= Lf / 2; hi[ux] += Lf / 2; lo[vx] -= Wf / 2; hi[vx] += Wf / 2; lo[2] -= 0.2; hi[2] += 0.9;
        add(box(F, lo, hi));
        const lo2 = lo.slice(), hi2 = hi.slice(); lo2[ux] += 3; hi2[ux] -= 3; lo2[vx] += 3; hi2[vx] -= 3; lo2[2] = w[2] + 0.6; hi2[2] = w[2] + 1.0;
        add(box("__flushdark", lo2, hi2));
      }
      break; }
    case "edge": {
      /* profil în L pe muchie: talpă pe muchie + buză în față, cu rost de prindere */
      const e = h.edge || { n: 1, s: 1, at: w[1] }, T = h.T || 19, Le = m.L || 150, n = e.n, s = e.s, along = 1 - n;
      const lo = w.slice(), hi = w.slice();
      lo[along] = w[along] - Le / 2; hi[along] = w[along] + Le / 2;
      lo[n] = s > 0 ? e.at : e.at - 2; hi[n] = s > 0 ? e.at + 2 : e.at;
      lo[2] = w[2] - T + 4; hi[2] = w[2] + 10;
      add(box(F, lo, hi));
      const l2 = lo.slice(), h2 = hi.slice();
      l2[n] = s > 0 ? e.at - 24 : e.at - 2; h2[n] = s > 0 ? e.at + 2 : e.at + 24;
      l2[2] = w[2] + 8; h2[2] = w[2] + 10;
      add(box(F, l2, h2)); break; }
    case "edgeRec": {
      /* D-221 — profil îngropat în cant: locașul nu se taie din ușă, se desenează la nivelul feței: rama în finisaj pe trei laturi,
         fundul închis, deschis spre muchie; plus banda profilului pe cant. Schematic. */
      const e = h.edge || { n: 0, s: 1, at: w[0] }, Le = m.L || 200, We = m.W || 30, de = m.depth || 10, n = e.n, s = e.s, along = 1 - n;
      const lo = w.slice(), hi = w.slice();
      lo[along] = w[along] - Le / 2; hi[along] = w[along] + Le / 2;
      lo[n] = s > 0 ? e.at - We : e.at; hi[n] = s > 0 ? e.at : e.at + We;
      lo[2] = w[2] - 0.2; hi[2] = w[2] + 0.9;
      add(box(F, lo, hi));
      const l2 = lo.slice(), h2 = hi.slice(); l2[along] += 3; h2[along] -= 3;
      if (s > 0) l2[n] += 3; else h2[n] -= 3;
      l2[2] = w[2] + 0.6; h2[2] = w[2] + 1.0;
      add(box("__flushdark", l2, h2));
      const l3 = lo.slice(), h3 = hi.slice();
      l3[n] = s > 0 ? e.at : e.at - 0.8; h3[n] = s > 0 ? e.at + 0.8 : e.at;
      l3[2] = w[2] - de; h3[2] = w[2] + 0.9;
      add(box(F, l3, h3)); break; }
    case "cup": {
      const Lc = m.L || ia + 30, lo = w.slice(), hi = w.slice();
      lo[ax] -= Lc / 2; hi[ax] += Lc / 2; const vx = 1 - ax;
      lo[vx] -= 14; hi[vx] += 14; hi[2] = w[2] + 2.5;
      add(box(F, lo, hi));
      const l2 = lo.slice(), h2 = hi.slice(); h2[vx] = lo[vx] + 3; h2[2] = w[2] + 20; add(box(F, l2, h2));
      const l3 = lo.slice(), h3 = hi.slice(); l3[vx] = lo[vx]; h3[vx] = lo[vx] + 16; l3[2] = w[2] + 17; h3[2] = w[2] + 20; add(box(F, l3, h3));
      break; }
    case "barsq": case "dpull": {
      const sq = m.t === "dpull" ? 8 : 12, pr = m.t === "dpull" ? 30 : 34, Lb = m.t === "dpull" ? ia + sq : L;
      [-1, 1].forEach(k => { const c = at(k * ia / 2, 0), lo = c.slice(), hi = c.slice();
        lo[0] -= sq / 2.4; hi[0] += sq / 2.4; lo[1] -= sq / 2.4; hi[1] += sq / 2.4; hi[2] += pr; add(box(F, lo, hi)); });
      const c = at(0, pr), lo = c.slice(), hi = c.slice(); lo[ax] -= Lb / 2; hi[ax] += Lb / 2; const vx = 1 - ax;
      lo[vx] -= sq / 2; hi[vx] += sq / 2; lo[2] -= sq / 2; hi[2] += sq / 2; add(box(F, lo, hi));
      break; }
    case "bow": {
      const n = 12, pts = [];
      for (let i = 0; i <= n; i++) { const u = -L / 2 + L * i / n, q = Math.min(1, Math.abs(2 * u / L)); pts.push(at(u, 16 + 12 * (1 - q * q))); }
      for (let i = 0; i < n; i++) add(cyl(F, pts[i], pts[i + 1], 10));
      pts.forEach((p, i) => { if (i % 3 === 0) add(sph(F, p, 10)); });
      [-1, 1].forEach(k => add(cyl(F, at(k * ia / 2, 0), at(k * ia / 2, 22), 9)));
      break; }
    default: {   /* bară rotundă pe două picioare */
      const d = m.d || 12, zb = 32, a = at(-L / 2, zb), b = at(L / 2, zb);
      add(cyl(F, a, b, d)); add(sph(F, a, d)); add(sph(F, b, d));
      [-1, 1].forEach(k => { const p1 = at(k * ia / 2, 0);
        add(cyl(F, at(k * ia / 2, 1.5), at(k * ia / 2, 33), 8.5)); add(cyl(F, p1, at(k * ia / 2, 3), 17)); });
    }
  }
}

/* ============ ILUMINAT LED (D-157): banda aprinsă/stinsă, dimmerul, lumina ============
   Banda (neon flex 6×6 în canalul de sub tavan) e o bilă emisivă la nivelul feței de dedesubt; când e aprinsă, trei lumini punctuale calde
   (2700 K) cad pe nișă și un halou aditiv pe fața tavanului. Dimmerul Loox: disc la vedere, sau îngropat în lemn cu doar semnul. Atingerea
   dimmerului aprinde/stinge (GL3D.pickHw). Lumina nu atinge geometria și nu intră în documente (capture). */
let LED_ICON = null;
function ledIconTexture() {
  if (LED_ICON) return LED_ICON;
  const cv = document.createElement("canvas"); cv.width = cv.height = 128;
  const g = cv.getContext("2d"); g.clearRect(0, 0, 128, 128);
  g.strokeStyle = "#2a2a2a"; g.lineWidth = 9; g.lineCap = "round";
  g.beginPath(); g.arc(64, 78, 46, Math.PI * 1.08, Math.PI * 1.92); g.stroke();            /* arcul dimmerului */
  g.lineWidth = 8; g.beginPath(); g.arc(64, 84, 17, -Math.PI * 0.35, Math.PI * 1.35); g.stroke();   /* cercul „power” */
  g.beginPath(); g.moveTo(64, 56); g.lineTo(64, 82); g.stroke();
  LED_ICON = new THREE.CanvasTexture(cv); LED_ICON.colorSpace = THREE.SRGBColorSpace; LED_ICON.anisotropy = 4;
  return LED_ICON;
}
function glowTexture() {
  const cv = document.createElement("canvas"); cv.width = 16; cv.height = 64;
  const g = cv.getContext("2d"), gr = g.createLinearGradient(0, 0, 0, 64);
  gr.addColorStop(0, "rgba(255,190,110,.95)"); gr.addColorStop(.35, "rgba(255,170,90,.35)"); gr.addColorStop(1, "rgba(255,160,80,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 16, 64);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function clearLed() {
  if (R.ledG) { R.root.remove(R.ledG); R.ledG.traverse(o => { if (o.material && o.material.userData && o.material.userData.own) o.material.dispose(); if (o.geometry) o.geometry.dispose(); }); }
  R.ledG = null; R.led = null;
}
function buildLed(O) {
  clearLed();
  const strip = O.hw.find(h => h.type === "led"), dim = O.hw.find(h => h.type === "leddim"), door = O.hw.find(h => h.type === "leddoor");
  if (!strip) return;
  const PS = R.pieces.get(String(strip.piece)); if (!PS) return;
  const tag = (m, kind, piece) => { m.userData.hw = kind; m.userData.always = true; m.userData.rel = [String(piece)]; m.castShadow = false; return m; };
  const L = { strip: [], glow: null, lights: [], dim: null };
  const [cx, y, zc] = strip.w, x0 = strip.x0, x1 = strip.x1;
  const bead = box("__ledoff", [x0 + 0.5, y - 0.8, zc - 2.6], [x1 - 0.5, y + 0.2, zc + 2.6], 0.2);
  tag(bead, "led", strip.piece); L.strip.push(bead); PS.hw.add(bead);
  /* haloul pe fața de dedesubt a tavanului */
  const glow = new THREE.Mesh(new THREE.PlaneGeometry((x1 - x0) * MM, 70 * MM), new THREE.MeshBasicMaterial({ map: glowTexture(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .9 }));
  glow.material.userData.own = true;
  glow.rotation.x = Math.PI / 2; glow.position.set(cx * MM, (y - 1.1) * MM, (zc - 35 + 2.6) * MM); glow.renderOrder = 4; glow.userData.hw = "led"; glow.userData.always = true; glow.userData.rel = [String(strip.piece)];
  PS.hw.add(glow); L.glow = glow;
  if (dim) {
    const PD = R.pieces.get(String(dim.piece));
    if (PD) {
      const [dx, dy, dz] = dim.w, dr = dim.dir || -1, dia = dim.dia || 20;
      const decal = (size, x, mat) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(size * MM, size * MM), mat); p.position.set(x * MM, dy * MM, dz * MM); p.rotation.y = dr < 0 ? -Math.PI / 2 : Math.PI / 2; p.renderOrder = 6; tag(p, "leddim", dim.piece); p.userData.sw = true; return p; };
      const iconMat = new THREE.MeshBasicMaterial({ map: ledIconTexture(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
      iconMat.userData.own = true;
      if (dim.mount === "hidden") {
        /* îngropat în lemn: se vede doar semnul, aproape de culoarea fibrei */
        iconMat.opacity = .55;
        const ic = decal(dia * 0.8, dx + dr * 0.08, iconMat); PD.hw.add(ic); L.dim = ic;
      } else {
        const disc = cyl("__swdisc", [dx, dy, dz], [dx + dr * 2.2, dy, dz], dia, 0.5);
        tag(disc, "leddim", dim.piece); disc.userData.sw = true; PD.hw.add(disc); L.dim = disc;
        PD.hw.add(decal(dia * 0.78, dx + dr * 2.3, iconMat));
      }
    }
  }
  if (door) {
    /* senzor pe ușă (833.89.059): corp Ø13 îngropat în muchia din față a lateralului, cu butonul mecanic care iese 2 mm; ușa închisă îl apasă */
    const PK = R.pieces.get(String(door.piece));
    if (PK) {
      const [qx, qy, qz] = door.w;
      const ring = cyl("__hwdark", [qx, qy, qz - 1], [qx, qy, qz + 0.4], door.dia || 13, 0.5);
      const btn = cyl("__swdisc", [qx, qy, qz + 0.3], [qx, qy, qz + 2.5], (door.dia || 13) * 0.55, 0.5);
      [ring, btn].forEach(m => { tag(m, "leddim", door.piece); m.userData.sw = true; PK.hw.add(m); });
      L.dim = btn;
    }
  }
  /* lumina: trei puncte pe lungimea benzii, sub tavan */
  const grp = new THREE.Group();
  [0.15, 0.5, 0.85].forEach(k => {
    const pl = new THREE.PointLight(0xffb470, 0.0, 1.6, 2); pl.position.set((x0 + (x1 - x0) * k) * MM, (y - 25) * MM, (zc - 20) * MM); pl.castShadow = false; grp.add(pl); L.lights.push(pl);
  });
  R.ledG = grp; R.root.add(grp); R.led = L; R.ledMount = door ? "door" : (dim ? dim.mount : null);
  updateLed();
}
const LED_LIGHT_I = 0.55;
/* LED în „Camera în 3D” / Constructor (D-157, extindere): fiecare corp cu bandă LED își desenează banda în coordonatele camerei (opts.leds = [{a:[x,z], b:[x,z], y, door}], din
   roomLeds() din index.html): bilă emisivă + halou aditiv pe fața de dedesubt a tavanului + o lumină punctuală caldă (cel mult 10 în scenă, cele mai lungi benzi). Aprinderea
   urmează aceeași stare ca la corpul singur (R.st.ledOn); cu senzor pe ușă, numai cu „Deschide”. Nu intră în documente (capture() o oprește ca pe celelalte). */
let WASHTEX = null;
function washTexture() {   /* degrade vertical: luminos sus (lângă bandă), stins jos și spre capete */
  if (WASHTEX) return WASHTEX;
  const cv = document.createElement("canvas"); cv.width = 64; cv.height = 128; const g = cv.getContext("2d");
  const im = g.createImageData(64, 128);
  for (let y = 0; y < 128; y++) for (let x = 0; x < 64; x++) { const i = (y * 64 + x) * 4, v = Math.pow(1 - y / 127, 1.6) * Math.min(1, Math.min(x, 63 - x) / 5 + .25); im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = Math.round(255 * v); }
  g.putImageData(im, 0, 0); WASHTEX = new THREE.CanvasTexture(cv); return WASHTEX;
}
function clearRoomLed() {
  if (R.rledG) { R.root.remove(R.rledG); R.rledG.traverse(o => { if (o.material && o.material.userData && o.material.userData.own) o.material.dispose(); if (o.geometry) o.geometry.dispose(); }); }
  R.rledG = null; R.rled = null;
}
function setRoomLeds(list) {
  clearRoomLed(); R.ledList = list && list.length ? list : null;
  if (!list || !list.length) return;
  const grp = new THREE.Group(), L = { items: [] };
  const pcol = R.st.render && cine() ? ER().LIGHT_CINE.ledColor : 0xffb470;
  const gtex = glowTexture(), cineNow = R.st.render && cine();
  const byLen = list.map((q, i) => [q.v ? q.y1 - q.y : Math.hypot(q.b[0] - q.a[0], q.b[1] - q.a[1]), i]).sort((p, q) => q[0] - p[0]).slice(0, 10).map(x => x[1]);
  list.forEach((q, i) => {
    if (q.v) {   /* bandă verticală (D-182): bilă emisivă lungă + halou vertical spre fațadă + o lumină la mijloc dacă e printre cele mai lungi */
      const hh = q.y1 - q.y; if (hh < 20) return;
      const nn = q.n || [0, 1], cy = (q.y + q.y1) / 2;
      const bead = new THREE.Mesh(new THREE.BoxGeometry(5.2 * MM, (hh - 1) * MM, 5.2 * MM), materialFor("__ledoff"));
      bead.position.set(q.a[0] * MM, cy * MM, q.a[1] * MM); bead.castShadow = false; bead.userData.own = true;
      const glow = new THREE.Mesh(new THREE.PlaneGeometry(70 * MM, hh * MM), new THREE.MeshBasicMaterial({ map: gtex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .9 }));
      glow.material.userData.own = true; glow.rotation.y = Math.atan2(nn[0], nn[1]); glow.renderOrder = 4;
      glow.position.set((q.a[0] + nn[0] * 3) * MM, cy * MM, (q.a[1] + nn[1] * 3) * MM);
      grp.add(bead, glow);
      const itv = { bead, glow, door: false, lights: [] };
      if (byLen.indexOf(i) >= 0) { const pl = new THREE.PointLight(pcol, 0, 2.0, 2); pl.position.set((q.a[0] + nn[0] * 40) * MM, cy * MM, (q.a[1] + nn[1] * 40) * MM); pl.castShadow = false; grp.add(pl); itv.lights.push(pl); }
      L.items.push(itv); return;
    }
    const dx = q.b[0] - q.a[0], dz = q.b[1] - q.a[1], len = Math.hypot(dx, dz); if (len < 20) return;
    let cx = (q.a[0] + q.b[0]) / 2, cz = (q.a[1] + q.b[1]) / 2; const ang = -Math.atan2(dz, dx);
    /* D-275: în gradarea «cinematică» banda de sus se desenează retrasă (altfel o acoperă traversa ușii din față); numai desen */
    if (cineNow && q.y > 1200 && q.n) { cx -= q.n[0] * ER().LIGHT_CINE.ledSetback; cz -= q.n[1] * ER().LIGHT_CINE.ledSetback; }
    const bead = new THREE.Mesh(new THREE.BoxGeometry((len - 1) * MM, (cineNow ? ER().LIGHT_CINE.ledBead : 1) * MM, 5.2 * MM), materialFor("__ledoff"));
    bead.position.set(cx * MM, (q.y - (cineNow ? ER().LIGHT_CINE.ledBead / 2 : 0.3)) * MM, cz * MM); bead.rotation.y = ang; bead.castShadow = false; bead.userData.own = true;
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(len * MM, (cineNow ? ER().LIGHT_CINE.ledHaloMm : 70) * MM), new THREE.MeshBasicMaterial({ map: gtex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .9 }));
    const nn = q.n || [Math.sin(ang), Math.cos(ang)];
    glow.material.userData.own = true; glow.rotation.order = "YXZ"; glow.rotation.y = Math.atan2(nn[0], nn[1]); glow.rotation.x = Math.PI / 2; glow.renderOrder = 4;
    /* planul halou pornește de la bandă și se întinde spre spatele corpului (ca la corpul singur: n = fața corpului, în planul camerei) */
    const hd = cineNow ? ER().LIGHT_CINE.ledHaloMm / 2 - 2.6 : 32.4;
    glow.position.set((cx - nn[0] * hd) * MM, (q.y - 1.1) * MM, (cz - nn[1] * hd) * MM);
    grp.add(bead, glow);
    const it = { bead, glow, door: !!q.door, lights: [] };
    if (q.y < 500) {   /* LED sub corp suspendat: pe podea se vede o dungă caldă care se stinge spre față (numai în stilul Render) */
      const fg = new THREE.Mesh(new THREE.PlaneGeometry((len + 90) * MM, 520 * MM), new THREE.MeshBasicMaterial({ map: gtex, color: 0xffc58a, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .42 }));
      fg.material.userData.own = true; fg.rotation.order = "YXZ"; fg.rotation.y = Math.atan2(nn[0], nn[1]); fg.rotation.x = -Math.PI / 2; fg.renderOrder = 3; fg.raycast = () => {};
      fg.position.set((cx + nn[0] * 170) * MM, 2 * MM, (cz + nn[1] * 170) * MM); fg.visible = false; grp.add(fg); it.floorGlow = fg;
    }
    if (cineNow && q.wd > 40 && q.y < 900) {   /* D-275: lumina de sub corp spală și peretele din spate (gradarea «cinematică») */
      const ww = new THREE.Mesh(new THREE.PlaneGeometry(len * MM, q.y * MM), new THREE.MeshBasicMaterial({ map: washTexture(), color: 0xffc58a, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: ER().LIGHT_CINE.wallWash }));
      ww.material.userData.own = true; ww.rotation.y = Math.atan2(nn[0], nn[1]); ww.renderOrder = 3; ww.raycast = () => {};
      ww.position.set((cx - nn[0] * (q.wd - 4)) * MM, q.y / 2 * MM, (cz - nn[1] * (q.wd - 4)) * MM); ww.visible = false; grp.add(ww); it.wash = ww;
    }
    if (byLen.indexOf(i) >= 0) {
      const n = len > 900 ? 2 : 1;
      for (let k = 0; k < n; k++) {
        const t = n === 1 ? 0.5 : (k + 0.5) / n, pl = new THREE.PointLight(pcol, 0, 2.0, 2);
        pl.position.set((q.a[0] + dx * t) * MM, (q.y - 25) * MM, (q.a[1] + dz * t) * MM); pl.castShadow = false; grp.add(pl); it.lights.push(pl);
      }
    }
    L.items.push(it);
  });
  R.rledG = grp; R.root.add(grp); R.rled = L;
  updateLed();
}
function updateRoomLed() {
  const L = R.rled; if (!L) return;
  const lit0 = !!R.st.ledOn && !(R.st.explode > 0.01);
  L.items.forEach(it => {
    const on = !!R.st.ledOn && (!it.door || !!R.st.open);
    it.bead.material = materialFor(on ? "__ledon" : "__ledoff"); it.glow.visible = on;
    const lit = lit0 && (!it.door || !!R.st.open), LR = R.st.render && ER() ? lightNow() : null;
    if (LR) it.glow.material.opacity = Math.min(1, .9 * LR.ledGlow * ledK()); else it.glow.material.opacity = .9;
    if (it.wash) it.wash.visible = on && !!LR && lit0;
    if (it.floorGlow) { it.floorGlow.material.opacity = Math.min(1, .42 * ledK()); it.floorGlow.visible = on && !!LR && lit0; it.floorGlow.position.y = ((R.floor ? R.floor.position.y : 0) + 0.002); }
    it.lights.forEach(pl => { const flat = !!(LR && it.floorGlow);   /* sub corp suspendat în Render: dunga continuă de pe podea înlocuiește petele luminilor punctuale */
      pl.intensity = lit && !flat ? LED_LIGHT_I * 1.6 * (LR ? LR.ledLight * ledK() : 1) : 0; pl.distance = LR ? LR.ledRange : 2.0; pl.visible = lit && !flat; });
  });
}
function updateLed() {
  updateRoomLed();
  const L = R.led; if (!L) return;
  const on = !!R.st.ledOn && (R.ledMount !== "door" || !!R.st.open);   /* cu senzor pe ușă lumina urmează ușa deschisă */
  L.strip.forEach(m => { m.material = materialFor(on ? "__ledon" : "__ledoff"); });
  if (L.glow) L.glow.visible = on;
  const lit = on && !(R.st.explode > 0.01), LR = R.st.render && ER() ? lightNow() : null;
  L.lights.forEach(pl => { pl.intensity = lit ? LED_LIGHT_I * (LR ? LR.ledLight * ledK() : 1) : 0; pl.distance = LR ? LR.ledRange : 1.6; pl.visible = lit; });
  R.need = true;
}
/* U.16 — mecanismul de ridicare, SCHEMATIC: un corp pe fața interioară a fiecărui lateral (lungimea = spațiul minim cerut de producător, lățimea din fișă
   unde există), o plăcuță pe spatele ușii și brațul dintre ele. Nu sunt cotele reale ale pieselor (sursele nu dau dimensiunile exterioare), ci spațiul și
   locul lor; găurile NU sunt generate (ops: opsLiftNoDrill). */
function buildLiftHw() {
  const all = []; for (const P of R.pieces.values()) P.boxes.forEach(b => all.push({ b, P }));
  const lifts = all.filter(x => x.b.sub === "lift" && x.b.lift && !(x.b.lift.flaps === 2 && x.b.lift.flap === 2)); if (!lifts.length) return;   // front în două piese: brațele se desenează o singură dată, pe clapa de sus
  const sup = all.filter(x => (x.b.role === "fianco" || x.b.role === "divisorio") && x.b.kind !== "w");
  const tops = all.filter(x => x.b.role === "cielo").map(x => x.b.y0);
  if (!R.linkG) { R.linkG = new THREE.Group(); R.root.add(R.linkG); }
  lifts.forEach(({ b: d, P: DP }) => {
    const Lf = d.lift, cx = (d.x0 + d.x1) / 2, topIn = tops.length ? Math.min.apply(null, tops) : d.y1 + 12;
    const left = sup.filter(s => s.b.x1 <= cx + 1).sort((p, q) => q.b.x1 - p.b.x1)[0];
    const right = sup.filter(s => s.b.x0 >= cx - 1).sort((p, q) => p.b.x0 - q.b.x0)[0];
    [[left, 1], [right, -1]].forEach(([S, sd]) => {
      if (!S) return;
      const tag = (m) => { m.userData.hw = "lift"; m.userData.always = false; m.userData.rel = [String(DP.pk), String(S.P.pk)]; return m; };
      const xin = sd > 0 ? S.b.x1 : S.b.x0, zf = S.b.z1, bw = Lf.bodyW || 30;
      const L = Math.max(60, Math.min(Lf.depthMin || 180, zf - S.b.z0 - 30));
      S.P.hw.add(tag(box("__zinc", [Math.min(xin, xin + sd * bw), topIn - 62, zf - 12 - L], [Math.max(xin, xin + sd * bw), topIn - 2, zf - 12], 2)));
      const xm = xin + sd * bw / 2;
      DP.hw.add(tag(box("__blackmetal", [xm - 11, d.y1 - 112, d.z0 - 3], [xm + 11, d.y1 - 64, d.z0], 1.5)));
      const lk = new THREE.Mesh(UNIT, materialFor("__blackmetal"));
      lk.castShadow = true; tag(lk); lk.userData.own = true; R.linkG.add(lk);
      R.links.push({ m: lk, P: DP, A: S.P, a: [xm, d.y1 - 88, d.z0 - 3], b: [xm, topIn - 34, zf - 18], rel: lk.userData.rel, th: 5, hh: 12, plane: "yz" });
    });
  });
}
/* D-208 — pat cu ladă ridicabilă pe pistoane: mecanismul, SCHEMATIC (verificat:false). Geometria e cea din calculul D-126 (ebanist-lift.js): prinderea de pe somieră (A) și cea de pe peretele
   ladei (B), la cotele din model. Formele (Ø20 corp ca rândul «Pistone a gas», tijă Ø8, console de oțel, două balamale grele de 120 mm) sunt de REFERINȚĂ: nu avem desenul cotat al
   unui producător (cataloagele Richelieu Kangaroo / Rockler dau doar sarcini și coduri), deci nicio cotă de aici nu merge în fabrică. Pistonul e un corp (pe perete) și o tijă (pe somieră),
   recalculate la fiecare cadru din pozițiile reale ale celor două prinderi; consolele și balamalele stau pe piesele lor și se mișcă cu ele. */
function buildBedLiftHw() {
  const all = []; for (const P of R.pieces.values()) P.boxes.forEach(b => all.push({ b, P }));
  const lat = all.filter(x => x.b.role === "somiera_lat" && x.b.lift), wall = all.filter(x => x.b.role === "fianco" && x.b.lift);
  if (!lat.length || !wall.length) return;
  const li = lat[0].b.lift, L = li.L, t = Math.min(...wall.map(x => x.b.x1 - x.b.x0));
  if (!li.A || !li.B) return;
  if (!R.linkG) { R.linkG = new THREE.Group(); R.root.add(R.linkG); }
  R.pistons = R.pistons || [];
  const tag = (m, P) => { m.userData.hw = "bedlift"; m.userData.always = true; m.userData.rel = [String(P.pk)]; return m; };
  const hz = li.hingeZ, topY = li.topY, ay = topY - li.A.depth, az = hz + li.A.z, by = topY - li.B.depth, bz = hz + li.B.z;
  const cap = all.find(x => x.b.role === "somiera_cap" && x.b.z0 < hz + 20) || all.find(x => x.b.role === "somiera_pan"), head = all.find(x => x.b.sub === "testiera");
  [[0, 1], [1, -1]].forEach(([side, sd]) => {
    const Fl = lat.find(x => (side ? x.b.x1 > L - 1 : x.b.x0 < 1)), Wl = wall.find(x => (side ? x.b.x1 > L - 1 : x.b.x0 < 1)); if (!Fl || !Wl) return;
    const xin = side ? L - t : t, X = (d) => xin + sd * d;           // d = adâncimea spre interior, de la fața interioară a lateralului
    const bx = (d0, d1, y0, y1, z0, z1, mat, P, r) => P.hw.add(tag(box(mat, [Math.min(X(d0), X(d1)), y0, z0], [Math.max(X(d0), X(d1)), y1, z1], r), P));
    /* console pe perete (B) și pe somieră (A): placă de oțel de 3 mm pe fața interioară, cu un bolț Ø8 pe care stă ochiul pistonului */
    bx(0, 3, by - 24, by + 24, bz - 26, bz + 26, "__zinc", Wl.P, 1);
    bx(0, 3, ay - 24, ay + 24, az - 26, az + 26, "__zinc", Fl.P, 1);
    Wl.P.hw.add(tag(cyl("__inox", [X(3), by, bz], [X(30), by, bz], 8), Wl.P));
    Fl.P.hw.add(tag(cyl("__inox", [X(3), ay, az], [X(30), ay, az], 8), Fl.P));
    const body = new THREE.Mesh(CYL, materialFor("__blackmetal")), rod = new THREE.Mesh(CYL, materialFor("__inox"));
    [body, rod].forEach(m => { m.castShadow = true; tag(m, Fl.P); m.userData.own = false; R.linkG.add(m); });
    R.pistons.push({ body, rod, P: Fl.P, A: Wl.P, a: [X(17), ay, az], b: [X(17), by, bz], Lb: Math.max(60, 0.6 * li.Lc), dB: 20, dR: 8 });
    /* suporturile de doagă (câte unul la fiecare capăt al doagii): bucșă de plastic sub capătul doagii, pe fața interioară a lateralului somierei */
    all.filter(x => x.b.role === "doga").forEach(({ b: d }) => {
      const w = d.z1 - d.z0, hw = Math.max(20, Math.min(w + 4, 72));
      bx(0, 14, d.y0 - 9, d.y0, (d.z0 + d.z1) / 2 - hw / 2, (d.z0 + d.z1) / 2 + hw / 2, "__blackmetal", Fl.P, 1.2);
    });
  });
  /* două balamale grele la cap (axa pe muchia de sus a somierei, la balamaua modelului D-126): foaie fixă pe tăblie, foaie mobilă pe traversa de cap, bolț Ø9 */
  if (cap && head) [0.2, 0.8].forEach(k => {
    const xh = Math.max(t + 70, Math.min(L - t - 70, L * k)), x0 = xh - 60, x1 = xh + 60;
    head.P.hw.add(tag(box("__zinc", [x0, topY - 45, hz - 2], [x1, topY - 5, hz - 0.2], 0.8), head.P));
    cap.P.hw.add(tag(box("__zinc", [x0, topY, hz + 0.5], [x1, topY + 2.4, hz + 36], 0.8), cap.P));
    cap.P.hw.add(tag(cyl("__inox", [x0 - 2, topY + 0.6, hz], [x1 + 2, topY + 0.6, hz], 9), cap.P));
  });
}
/* D-208 — rotilele cutiilor de sub pat (D-120), SCHEMATIC: patru pe cutie, la 45 mm de capete; talpă 40×40, două obraji de furcă și roata Ø30 cu axa pe z (cutia se scoate pe x).
   Înălțimea (BED_CASTOR_H) vine din model; restul formelor sunt de referință (rândul din distinctă dă doar înălțimea și numărul). */
function buildBedCastors() {
  for (const P of R.pieces.values()) for (const b of P.boxes) {
    if (!(b.grp && /^BX/.test(b.grp) && b.sub === "fondo")) continue;
    const h = Math.max(20, b.y0), tag = (m) => { m.userData.hw = "castor"; m.userData.always = true; m.userData.rel = [String(P.pk)]; return m; };
    const dia = Math.min(30, h - 4), rc = dia / 2 + 1;
    [b.x0 + 45, b.x1 - 45].forEach(cx => [b.z0 + 40, b.z1 - 40].forEach(cz => {
      P.hw.add(tag(box("__zinc", [cx - 20, h - 3, cz - 20], [cx + 20, h, cz + 20], 1)));
      [-7, 7].forEach(dz => P.hw.add(tag(box("__zinc", [cx - 14, rc, cz + dz - 1], [cx + 14, h - 3, cz + dz + 1], 0.5))));
      P.hw.add(tag(cyl("__blackmetal", [cx, rc, cz - 5], [cx, rc, cz + 5], dia)));
      P.hw.add(tag(cyl("__inox", [cx, rc, cz - 8], [cx, rc, cz + 8], 5)));
    }));
  }
}
/* Balama de la altă marcă (h.g din ebanist-ops.js → ebanist-hinges-more.js). Din date: Ø și adâncimea cupei (din operație), modelul fixărilor (numai unde e cunoscut),
   rândul de găuri și interaxul placuței, lungimea brațului (unde producătorul o etichetează), tipul suprapunerii. Forma corpului și a brațului e de REFERINȚĂ
   (EBHingesMore.SCHEM): producătorii nu publică gabaritul. Fără cupă în lemn (sticlă, cadru de aluminiu) nu se desenează decupajul. */
function buildMoreHinge(h, P, A, tag, ops) {
  const g = h.g, M = window.EBHingesMore, SC = M ? M.SCHEM : { flangeW: 24, flangeT: 1.6, armW: 20, armT: 3, plateT: 3, plateW: 40 };
  const w = h.w, sd = h.hingeLeft ? 1 : -1, HM = g.brand === "Häfele" ? "__inox" : "__zinc", y = w[1], z0 = w[2];
  const HX = EBHwGeom.hingeDims(h, ops, HW_DRILL), inset = g.overlay === "inset" || g.overlay === "inset_half";
  const cupDia = g.noDrill ? 35 : HX.cupDia, cupDepth = HX.cupDepth;
  if (!g.noDrill) P.hw.add(tag(cyl(HM, along(w, 2, 0), along(w, 2, cupDepth), cupDia)));
  /* inel în jurul cupei și flanșa dreptunghiulară, lungă cât interaxul fixărilor când el e cunoscut */
  P.hw.add(tag(cyl(HM, along(w, 2, -SC.flangeT), along(w, 2, 0.3), cupDia + 2)));
  const fp = g.fixPattern, flen = (fp ? fp.spacing : cupDia) + 14;
  P.hw.add(tag(extrudeMesh(HM, rrectShape(SC.flangeW, flen, 4), SC.flangeT, [[1, 0, 0, w[0] + sd * (fp ? fp.offset / 2 : 0)], [0, 1, 0, y], [0, 0, 1, z0 - SC.flangeT]], 0.25)));
  if (fp) [-1, 1].forEach(k => {   // fixările la interaxul și decalajul din date (cap de șurub; la dorn/Fix/premontat același semn)
    const c = [w[0] + sd * fp.offset, y + k * fp.spacing / 2, z0 - SC.flangeT];
    P.hw.add(tag(cyl("__blackmetal", c, [c[0], c[1], c[2] - 0.15], 8)));
    P.hw.add(tag(cyl("__inox", [c[0], c[1], c[2] - 0.1], [c[0], c[1], c[2] - 1.6], g.fixMode === "screw" ? 5.2 : 6)));
  });
  if (h.plate && A) {
    const p = h.plate, zp = p[2], xo = (d) => p[0] + sd * d, pitch = g.platePitch || 32;
    const lin = g.plateKind === "linear";
    /* placuța pe lateral: cruce (două găuri pe verticală, la linia din date) sau rând (două găuri pe adâncime) */
    const sh = lin ? rrectShape(pitch + 16, 16, 3) : rrectShape(SC.plateW, pitch + 13, 4);
    A.hw.add(tag(extrudeMesh(HM, sh, SC.plateT, [[0, 0, sd, p[0]], [0, 1, 0, p[1]], [1, 0, 0, lin ? zp - pitch / 2 : zp]], 0.3)));
    const holes = lin ? [[p[1], zp], [p[1], zp - pitch]] : [[p[1] - pitch / 2, zp], [p[1] + pitch / 2, zp]];
    holes.forEach(([sy, sz]) => {
      A.hw.add(tag(cyl("__inox", [xo(SC.plateT), sy, sz], [xo(SC.plateT + 1.4), sy, sz], 6.5)));
      A.hw.add(tag(box("__blackmetal", [xo(SC.plateT + 1.3), sy - 0.5, sz - 2.4], [xo(SC.plateT + 1.7), sy + 0.5, sz + 2.4], 0.1)));
    });
    /* braț: profil de referință, cu lungimea din date unde e etichetată; urcat la suprapunerea interioară */
    const zNear = z0 - 16, AR = M ? M.armProfile(zNear, inset, g.armLen, 1.3) : EBHwGeom.hingeArm(zNear, inset, 1.3);
    const armM = [[0, sd, 0, p[0]], [0, 0, 1, p[1]], [1, 0, 0, 0]];
    A.hw.add(tag(extrudeMesh(HM, polyShape(AR.outer), AR.width, armM, 1.8, -AR.width / 2)));
    const LK = EBHwGeom.hingeLinks(w, sd, zNear, p[0], z0);
    P.hw.add(tag(box(HM, [w[0] - sd * 7, y - LK.h / 2, z0 - 13.5], [w[0] + sd * 8, y + LK.h / 2, z0 - 1.6], 2)));
    if (!R.linkG) { R.linkG = new THREE.Group(); R.root.add(R.linkG); }
    LK.a.forEach((a, i) => {
      const b = LK.b[i], lk = new THREE.Mesh(UNIT, materialFor(HM));
      lk.castShadow = true; tag(lk); lk.userData.own = true; R.linkG.add(lk);
      R.links.push({ m: lk, P, A, a, b, rel: lk.userData.rel, th: LK.th, hh: LK.h });
    });
  } else P.hw.add(tag(box(HM, [w[0] - 5, y - 8, z0 - 24], [w[0] + 5, y + 8, z0 - 1.6])));
}

/* U.17 — sisteme glisante / escamotabile / aripă din catalog, SCHEMATIC: șina (sus sau jos, cu ghidajul opus), cărucioarele pe ușă, șinele buzunarului și suporturile de balama.
   Pozițiile pe y (jocurile) și lungimile vin din plan (EBSliding); SECȚIUNILE profilelor și mărimea cărucioarelor NU sunt din documente (producătorii nu le dau ca cotă
   citibilă): sunt locuri, nu piese. Găurile NU sunt generate (ops: opsSlideNoDrill). */
const SLH = { track: 16, guide: 5, hang: [30, 14, 8], bracket: [22, 40, 4] };
/* poziția finală (închisă → deschisă) a unei uși escamotabile: x-ul de început al ușii, după ce a intrat în buzunar; același calcul pentru mișcare și pentru șinele buzunarului */
function pocketFinal(a, K, boxes) {
  const cx = (a.x0 + a.x1) / 2; let li = -1e9, ri = 1e9;     /* laterala cea mai apropiată de fiecare parte a ușii (din cutiile corpului, în sistemul scenei) */
  boxes.forEach(b => { if (b.role !== "fianco" || b.kind === "w") return; if (b.x1 <= cx + 1) li = Math.max(li, b.x1); if (b.x0 >= cx - 1) ri = Math.min(ri, b.x0); });
  if (li < -1e8) li = a.x0 - 2; if (ri > 1e8) ri = a.x1 + 2;
  const th = a.z1 - a.z0, left = K.side !== "R", gap = 2, stack = (K.i || 0) * ((K.open && K.open.stack) || th + gap);
  const xl = left ? li + gap + stack : ri - gap - stack - th;
  return { li, ri, xl, th, left, dx: left ? xl - a.x0 : xl - (a.x1 - th) };
}
function buildSlideHw() {
  const all = []; for (const P of R.pieces.values()) P.boxes.forEach(b => all.push({ b, P }));
  const doors = all.filter(x => (x.b.sub === "slide" && x.b.slide) || (x.b.sub === "pocket" && x.b.pocket) || (x.b.sub === "fold" && x.b.fold && x.b.fold.wing));
  if (!doors.length) return;
  const sup = all.filter(x => x.b.role === "fianco" && x.b.kind !== "w");
  if (!sup.length) return;
  const rel = (DP, SP) => [String(DP.pk), String(SP.pk)];
  const tag = (m, DP, SP) => { m.userData.hw = "slide"; m.userData.always = false; m.userData.rel = rel(DP, SP); return m; };
  const SP = sup[0].P, allB = all.map(x => x.b);
  const inner = (cx) => { let li = -1e9, ri = 1e9; sup.forEach(x => { if (x.b.x1 <= cx + 1) li = Math.max(li, x.b.x1); if (x.b.x0 >= cx - 1) ri = Math.min(ri, x.b.x0); }); return [li, ri]; };
  /* --- glisante pe șină: o șină pentru toate ușile, cărucioare pe fiecare ușă --- */
  const sl = doors.filter(x => x.b.sub === "slide");
  if (sl.length) {
    const S0 = sl[0].b.slide, zmin = Math.min.apply(null, sl.map(x => x.b.z0)), zmax = Math.max.apply(null, sl.map(x => x.b.z1));
    const yt = Math.max.apply(null, sl.map(x => x.b.y1)), yb = Math.min.apply(null, sl.map(x => x.b.y0));
    const cx = (Math.min.apply(null, sl.map(x => x.b.x0)) + Math.max.apply(null, sl.map(x => x.b.x1))) / 2, [li, ri] = inner(cx);
    const top = S0.run !== "bottom";
    SP.hw.add(tag(box("__zinc", [li, top ? yt + 2 : yb - SLH.track, zmin - 1], [ri, top ? yt + 2 + SLH.track : yb - 1, zmax + 1], 1), sl[0].P, SP));
    SP.hw.add(tag(box("__zinc", [li, top ? yb - 1 - SLH.guide : yt + 2, zmin], [ri, top ? yb - 1 : yt + 2 + SLH.guide, zmax]), sl[0].P, SP));
    sl.forEach(({ b: d, P: DP }) => {
      [d.x0 + 60, d.x1 - 60].forEach(x => {
        const y0 = top ? d.y1 - 2 : d.y0 - SLH.hang[1] + 2, y1 = top ? d.y1 + SLH.hang[1] : d.y0 + 2;
        DP.hw.add(tag(box("__blackmetal", [x - SLH.hang[0] / 2, y0, (d.z0 + d.z1) / 2 - SLH.hang[2] / 2], [x + SLH.hang[0] / 2, y1, (d.z0 + d.z1) / 2 + SLH.hang[2] / 2], 1), DP, SP));
      });
    });
  }
  /* --- foi pe șină (wing): șina sus, deasupra pachetelor; un cărucior pe prima foaie a fiecărui pachet --- */
  const wg = doors.filter(x => x.b.sub === "fold");
  if (wg.length) {
    const zmin = Math.min.apply(null, wg.map(x => x.b.z0)), zmax = Math.max.apply(null, wg.map(x => x.b.z1)), yt = Math.max.apply(null, wg.map(x => x.b.y1));
    const cx = (Math.min.apply(null, wg.map(x => x.b.x0)) + Math.max.apply(null, wg.map(x => x.b.x1))) / 2, [li, ri] = inner(cx);
    SP.hw.add(tag(box("__zinc", [li, yt + 2, zmin - 1], [ri, yt + 2 + SLH.track, zmax + 1], 1), wg[0].P, SP));
    wg.filter(x => x.b.fold.k === 0).forEach(({ b: d, P: DP }) => {
      const x = d.hinge === "right" ? d.x1 - 40 : d.x0 + 40;
      DP.hw.add(tag(box("__blackmetal", [x - SLH.hang[0] / 2, d.y1 - 2, d.z0 + 2], [x + SLH.hang[0] / 2, d.y1 + SLH.hang[1], d.z1 - 2], 1), DP, SP));
    });
  }
  /* --- escamotabile: șinele buzunarului (sus și jos, pe traseul de retragere) și suportul de balama de pe ușă --- */
  doors.filter(x => x.b.sub === "pocket").forEach(({ b: d, P: DP }) => {
    const K = d.pocket, o = K.open || {}, F = pocketFinal(d, K, allB), zA = d.z1 - (o.E != null ? o.E : (o.dz || 0)), zB = d.z1 + (o.M || 0);
    const xl = o.t === "pivot" ? F.xl : (d.x0 + (o.dx || 0)), th = F.th;
    if (o.t === "pivot" || o.t === "slide") {
      const xr0 = o.t === "pivot" ? xl : d.x0, xr1 = o.t === "pivot" ? xl + th : d.x1;
      SP.hw.add(tag(box("__zinc", [xr0 - 2, d.y1 + 1, Math.min(zA, zB)], [xr1 + 2, d.y1 + 1 + SLH.track * 0.75, Math.max(zA, zB, d.z1)], 1), DP, SP));
      SP.hw.add(tag(box("__zinc", [xr0 - 2, d.y0 - 1 - SLH.track * 0.75, Math.min(zA, zB)], [xr1 + 2, d.y0 - 1, Math.max(zA, zB, d.z1)], 1), DP, SP));
    }
    const px = K.side === "R" ? d.x1 - SLH.bracket[0] - 6 : d.x0 + 6;
    [d.y1 - 120, d.y0 + 80].forEach(y => DP.hw.add(tag(box("__blackmetal", [px, y, d.z0 - SLH.bracket[2]], [px + SLH.bracket[0], y + SLH.bracket[1], d.z0], 1), DP, SP)));
  });
}
/* D-209: rotirea în plan a unui corp de sertare lateral (xf din model) — din cadrul local al corpului în lume și înapoi */
const _box0 = box, _cyl0 = cyl, _sph0 = sph;
function bodyXf(id) {
  if (id == null) return null;
  for (const P of R.pieces.values()) for (const b of P.boxes) if (b.body && b.body.id === id && b.body.xf) return b.body.xf;
  return null;
}
function buildHardware(model) {
  for (const P of R.pieces.values()) { clearGroup(P.hw); clearGroup(P.holes); P.pivot = null; }
  if (R.linkG) clearGroup(R.linkG);
  R.links = [];
  R.pistons = [];
  R.halves = [];
  if (!model || !model.ops) return;
  const O = model.ops;
  buildLiftHw();
  buildBedLiftHw();
  buildBedCastors();
  buildSlideHw();
  /* conectori: forma 3D iese din aceleași operații (găuri și canale) ca fișa piesei (ebanist-hwgeom.js) */
  const OPS = EBHwGeom.opsByHw(O.pieces);
  buildLed(O);
  /* cerniere: dicono anche da che parte si apre l'anta */
  O.hw.forEach(h => {
    if (h.type === "led" || h.type === "leddim" || h.type === "leddoor") return;   /* se desenează în buildLed (D-157) */
    /* sertarele laterale ale patului (D-121) sunt corpuri rotite ±90°: glisierele lor se desenează în cadrul local al corpului și se mapează în lume (D-209); restul feroneriei lor nu */
    const xfB = h.wing === "B" && h.type === "guida" ? bodyXf(h.body) : null;
    if (h.wing === "B" && !xfB) return;   /* aripa B a corpului de colț: balamalele, glisierele și mânerele se desenează presupunând fața pe +z (D-103); fără desen, nu desen greșit */
    const P = R.pieces.get(String(h.piece)); if (!P) return;
    const A = h.against != null ? R.pieces.get(String(h.against)) : null;
    const tag = (m, always) => { m.userData.hw = h.type; m.userData.always = !!always; m.userData.rel = [String(h.piece), String(h.against)]; return m; };
    if (h.type === "cerniera" && h.g) {
      /* balamale Hettich / Salice / Grass / Häfele / Blum 105° (ebanist-hinges-more.js): desen din cotele lor, nu ale Blum */
      buildMoreHinge(h, P, A, tag, OPS[h.id]);
      if (!P.pivot) P.pivot = { x: h.hingeLeft ? P.boxes[0].x0 : P.boxes[0].x1, z: P.boxes[0].z1, left: h.hingeLeft };
    } else if (h.type === "cerniera") {
      /* Blum CLIP top (fișa 71B3590/71B3550): cupă Ø35 adâncă 13, flanșă 57 × 27,5 cu două găuri la 45 mm
         (excentric 9,5 față de cupă), braț lung din tablă îndoită, pe placa de montaj de pe lateral;
         amortizorul BLUMOTION e o cutie neagră pe braț; două șuruburi de reglaj pe capătul brațului */
      const w = h.w, sd = h.hingeLeft ? 1 : -1, hid = hwId("cern");
      const HM = /^haf_/.test(hid) ? "__inox" : "__zinc", damper = /^blum_71b/.test(hid) || /^haf_/.test(hid), inset = hid === "haf_duomatic";
      const y = w[1], z0 = w[2], HX = EBHwGeom.hingeDims(h, OPS[h.id], HW_DRILL);
      /* — partea din ușă: cupă (Ø și adâncime din operația «tazza cerniera»), flanșă cu urechi, șuruburi, brațul de legătură — */
      P.hw.add(tag(cyl(HM, along(w, 2, 0), along(w, 2, HX.cupDepth), HX.cupDia)));
      P.hw.add(tag(cyl(HM, along(w, 2, -1.7), along(w, 2, 0.3), 37)));
      /* flanșa: plăcuță presată cu colțuri rotunjite (nu cutie), cu un guler în jurul cupei */
      const fcx = w[0] + sd * 0.25;
      P.hw.add(tag(extrudeMesh(HM, rrectShape(27.5, 57, 5.5), 1.6, [[1, 0, 0, fcx], [0, 1, 0, y], [0, 0, 1, z0 - 1.7]], 0.25)));
      /* discul cupei (în fotografia Blum depășește placa spre dulap): inel Ø 42 cu bombare, peste placă */
      P.hw.add(tag(lathe(HM, [w[0], y, z0 - 1.7], [w[0], y, z0 - 5.1], [[0, 0], [21, 0], [21, 0.5], [19.2, 1.1], [15.6, 1.9], [13.2, 2.7], [13.2, 3.4], [0, 3.4]], 40)));
      /* mecanismul BLUMOTION din cupă, vizibil pe disc: plăcuță neagră și semnul verde */
      P.hw.add(tag(box("__blackmetal", [w[0] - sd * 6, y - 19.5, z0 - 5.6], [w[0] + sd * 10, y - 10, z0 - 4.6], 0.5)));
      P.hw.add(tag(box("__green", [w[0] + sd * 6, y - 16.4, z0 - 5.9], [w[0] + sd * 8.4, y - 14, z0 - 5.4], 0.2)));
      [-1, 1].forEach(k => {
        const c = [w[0] + sd * HX.dowelOffset, y + k * HX.dowelHalf, z0 - 1.7];   // pe tasealele din fișa de găurire
        P.hw.add(tag(cyl("__blackmetal", c, [c[0], c[1], c[2] - 0.15], 8.4)));
        P.hw.add(tag(cyl("__inox", [c[0], c[1], c[2] - 0.1], [c[0], c[1], c[2] - 1.6], 6)));
      });
      if (h.plate && A) {
        const p = h.plate, zp = p[2];
        const xo = (d) => p[0] + sd * d;
        /* — placa de montaj de pe lateral: tablă de 3 mm cu colțuri rotunjite, nervură centrală, două șuruburi la 32 mm — */
        A.hw.add(tag(extrudeMesh(HM, rrectShape(40, 45, 4), 3, [[0, 0, sd, p[0]], [0, 1, 0, p[1]], [1, 0, 0, zp]], 0.3)));
        A.hw.add(tag(box(HM, [Math.min(xo(3), xo(4.2)), p[1] - 3, zp - 14], [Math.max(xo(3), xo(4.2)), p[1] + 3, zp + 14], 0.8)));
        [-1, 1].forEach(k => {
          const sy = p[1] + k * HX.plateHalf;
          A.hw.add(tag(cyl("__inox", [xo(3), sy, zp + 13], [xo(4.4), sy, zp + 13], 6.5)));
          A.hw.add(tag(box("__blackmetal", [xo(4.3), sy - 0.5, zp + 13 - 2.4], [xo(4.7), sy + 0.5, zp + 13 + 2.4], 0.1)));
          A.hw.add(tag(box("__blackmetal", [xo(4.3), sy - 2.4, zp + 13 - 0.5], [xo(4.7), sy + 2.4, zp + 13 + 0.5], 0.1)));
        });
        /* — brațul după desenul Blum (CLIP top BLUMOTION 110°, broșura Blum, p. 4): corp lung de 66,5 mm de la fața ușii, masiv,
           cu muchii rotunjite, ușor îngustat spre capăt (nu tablă subțire), așezat pe placă — */
        const zNear = z0 - 16, AR = EBHwGeom.hingeArm(zNear, inset, 1.3);
        const armM = [[0, sd, 0, p[0]], [0, 0, 1, p[1]], [1, 0, 0, 0]];
        A.hw.add(tag(extrudeMesh(HM, polyShape(AR.outer), AR.width, armM, 1.8, -AR.width / 2)));
        const zFar = AR.zFar;
        /* înălțimea feței de sus a brațului la cota z (interpolare pe profilul din hingeArm) */
        const hTop = (z) => { const U = AR.outer.slice(2).reverse(); for (let i = 0; i < U.length - 1; i++) { const a = U[i], b = U[i + 1]; if (z >= a[0] && z <= b[0]) return a[1] + (b[1] - a[1]) * (z - a[0]) / (b[0] - a[0]); } return U[U.length - 1][1]; };
        /* capacul ridicat de pe partea de sus (în fotografie: placă mai îngustă, în trepte, cu șine pe laterale) */
        { const z1 = zFar + 3, z2 = zFar + 44;
          A.hw.add(tag(extrudeMesh(HM, polyShape([[z1, hTop(z1) - 0.3], [z2, hTop(z2) - 0.3], [z2, hTop(z2) + 2.6], [z1, hTop(z1) + 2.6]]), 13.4, armM, 0.5, -6.7)));
          [-1, 1].forEach(k => A.hw.add(tag(extrudeMesh("__blackmetal", polyShape([[z1 + 1, hTop(z1 + 1) + 2.5], [z2 - 1, hTop(z2 - 1) + 2.5], [z2 - 1, hTop(z2 - 1) + 2.9], [z1 + 1, hTop(z1 + 1) + 2.9]]), 0.8, armM, 0.1, k * 4.3 - 0.4))));
        }
        /* rostul dintre cele două corpuri ale brațului (în fotografie: o treaptă verticală) */
        { const zs = zNear - 24; A.hw.add(tag(extrudeMesh("__blackmetal", polyShape([[zs, 3.2], [zs + 1, 3.2], [zs + 1, hTop(zs + 1) + 0.12], [zs, hTop(zs) + 0.12]]), AR.width + 0.3, armM, 0.05, -AR.width / 2 - 0.15)));
          A.hw.add(tag(extrudeMesh(HM, polyShape([[zNear - 23, 3], [zNear, 3], [zNear, hTop(zNear)], [zNear - 3, hTop(zNear - 3)], [zNear - 23, hTop(zNear - 23)]]), AR.width + 0.5, armM, 0.6, -AR.width / 2 - 0.25))); }
        /* capătul brațului: două fante verticale ale clemei de prindere pe placă */
        [-1, 1].forEach(k => A.hw.add(tag(box("__blackmetal", [xo(4.5), p[1] + k * 4.8 - 1, zFar - 0.1], [xo(hTop(zFar) - 2.5), p[1] + k * 4.8 + 1, zFar + 0.45], 0.2))));
        /* șuruburile de reglaj ale brațului (adâncime și lateral) */
        [[zFar + 28, 15.2], [zFar + 40, 19]].forEach(([zz, hh]) => {
          A.hw.add(tag(cyl("__inox", [xo(hh), p[1], zz], [xo(hh + 1.6), p[1], zz], 7.5)));
          A.hw.add(tag(box("__blackmetal", [xo(hh + 1.6), p[1] - 0.6, zz - 2.8], [xo(hh + 1.9), p[1] + 0.6, zz + 2.8])));
          A.hw.add(tag(box("__blackmetal", [xo(hh + 1.6), p[1] - 2.8, zz - 0.6], [xo(hh + 1.9), p[1] + 2.8, zz + 0.6])));
        });
        /* — gâtul îndoit dintre cupă și braț (în fotografia Blum: o piesă groasă, nu două benzi): partea de pe cupă se mișcă cu ușa,
           legătura până la braț se recalculează la fiecare cadru (updateLinks) — */
        const LK = EBHwGeom.hingeLinks(w, sd, zNear, p[0], z0);
        P.hw.add(tag(box(HM, [w[0] - sd * 7, y - LK.h / 2, z0 - 13.5], [w[0] + sd * 8, y + LK.h / 2, z0 - 1.6], 2)));
        if (!R.linkG) { R.linkG = new THREE.Group(); R.root.add(R.linkG); }
        LK.a.forEach((a, i) => {
          const b = LK.b[i], lk = new THREE.Mesh(UNIT, materialFor(HM));
          lk.castShadow = true; tag(lk); lk.userData.own = true; R.linkG.add(lk);
          const rib = []; { const n = 7, L = LK.h + 2; rib.push([0, 0]); for (let k = 0; k < n; k++) { const y0 = L * k / n, y1 = L * (k + 1) / n; rib.push([2.2, y0 + 0.05], [3.1, y0 + 0.35], [3.1, y1 - 0.35], [2.2, y1 - 0.05]); } rib.push([0, L]); }
          const ends = [a, b].map(() => { const r = lathe("__inox", [0, 0, 0], [0, LK.h + 2, 0], rib, 16); tag(r); r.userData.own = true; R.linkG.add(r); return r; });
          R.links.push({ m: lk, P, A, a, b, rel: lk.userData.rel, th: LK.th, hh: LK.h, ends });
        });
      } else {
        P.hw.add(tag(box(HM, [w[0] - 5, y - 8, z0 - 24], [w[0] + 5, y + 8, z0 - 1.6])));
      }
      if (!P.pivot) P.pivot = { x: h.hingeLeft ? P.boxes[0].x0 : P.boxes[0].x1, z: P.boxes[0].z1, left: h.hingeLeft };
    } else if (h.type === "cerniera_pliante") {
      /* balamaua dintre două foi ale unui pachet pliant: cupa în prima foaie, placa pe fața dinapoi a vecinei */
      const w = h.w, HM = /^haf_/.test(hwId("cern")) ? "__inox" : "__zinc", HX = EBHwGeom.hingeDims(h, OPS[h.id], HW_DRILL);
      P.hw.add(tag(cyl(HM, along(w, 2, 0), along(w, 2, HX.cupDepth), HX.cupDia)));
      if (h.plate && A) { const p = h.plate; A.hw.add(tag(box(HM, [p[0] - 22.5, p[1] - 22.5, p[2] - 3], [p[0] + 22.5, p[1] + 22.5, p[2]]))); }
    } else if (EBHwGeom.TYPES.indexOf(h.type) >= 0) {
      /* Minifix, tasel, Confirmat, lamelă, Domino, Clamex, suport de raft: cilindri și cutii cu cotele găurilor și canalelor lor */
      const Fb = A && A.boxes && A.boxes[0], ext = Fb ? [Fb.x1 - Fb.x0, Fb.y1 - Fb.y0, Fb.z1 - Fb.z0][h.eAx] : 19;
      EBHwGeom.connectorShapes(h, OPS[h.id], HW_DRILL, { thickF: ext }).forEach(sh =>
        P.hw.add(tag(shapeMesh(sh))));
    } else if (h.type === "pushunit" || h.type === "pushdunit" || h.type === "susphang" || h.type === "suprail") {
      /* deschidere push / acționare electrică / suspendare, alese explicit pe corp (ebanist-open.js): primitivele vin din aceeași instanță ca fișa piesei;
         placa de pe spatele ușii stă pe ușă (se mișcă cu ea) */
      if (window.EBOpen) EBOpen.shapesOf(h).forEach(sh => (sh.role === "plate" && A ? A : P).hw.add(tag(shapeMesh(sh))));
    } else if (h.type === "guida") {
      /* sertar lateral (corp rotit): h.w e în lume, desenul e în cadrul local; box/cyl/sph mapează înapoi (D-209) */
      let T = null;
      if (xfB) {
        const a = xfB.a, ox = xfB.ox, oz = xfB.oz;
        T = a > 0 ? (l => [l[2] + ox, l[1], oz - l[0]]) : (l => [ox - l[2], l[1], oz + l[0]]);
        const w0 = h.w;
        h = { ...h, w: a > 0 ? [oz - w0[2], w0[1], w0[0] - ox] : [w0[2] - oz, w0[1], ox - w0[0]] };
      }
      const box = T ? (m, lo, hi, r) => _box0(m, T(lo), T(hi), r) : _box0, cyl = T ? (m, a, b, d, ch) => _cyl0(m, T(a), T(b), d, ch) : _cyl0, sph = T ? (m, c, d) => _sph0(m, T(c), d) : _sph0;
      /* culisantă ascunsă: șina corpului (profil C pe lateral, rolă, fixare în
         spate) rămâne pe loc; alergătorul cu clemă de față merge cu sertarul */
      const w = h.w, s = h.side < 0 ? 1 : -1, y = w[1], z1 = w[2], zf = z1 - h.len, gid = (typeof EBDrawersMore === "object" && EBDrawersMore && EBDrawersMore.kind(h.catalog)) ? h.catalog : hwId("guida");
      /* glisierele laterale din ebanist-drawers-more.js (Actro, Quadro, Nova Pro, Accuride) se desenează ca șină laterală cu role; cele ascunse (Dynapro, Matrix UM) ca cele Blum — schematic, fără cote de profil din sursă */
      const side = gid === "blum_230m" || gid === "haf_ball" || (typeof EBDrawersMore === "object" && EBDrawersMore && EBDrawersMore.kind(gid) === "side"), movento = gid === "blum_movento";
      const X = (a, b) => [w[0] + s * a, w[0] + s * b].sort((u, v) => u - v);
      const bx = (m, xa, xb, ya, yb, za, zb, G) => { const x = X(xa, xb); (G || P.hw).add(tag(box(m, [x[0], y + ya, za], [x[1], y + yb, zb]))); };
      bx("__zinc", 0, 1.8, -10, 26, zf + 6, z1 - 6);              // placa de fixare pe lateral
      bx("__zinc", 0, 13, -10, -8.2, zf + 6, z1 - 6);             // buza de jos
      bx("__zinc", 0, 13, 24.2, 26, zf + 6, z1 - 6);              // buza de sus
      bx("__zinc", 0, 10, -10, 26, zf, zf + 6);                   // consola din spate
      bx("__zinc", 0, 8, -10, 26, z1 - 6, z1);                    // reazemul din față
      if (!xfB) EBHwGeom.slideScrews(h, OPS[h.id], HW_DRILL, 1.8).forEach(sh => P.hw.add(tag(shapeMesh(sh))));   // șuruburile stau în găurile din fișa piesei
      const x0 = w[0] + s * 4, rl = [x0, y + 8, z1 - 24];
      P.hw.add(tag(cyl("__nylon", rl, [x0 + s * 7, rl[1], rl[2]], 13)));
      if (side) {
        /* culisantă laterală: șina corpului e vizibilă, cu role sau bile */
        bx("__zinc", 1.8, 5, -4, 30, zf + 8, z1 - 8);
        const nb = gid === "haf_ball" ? 7 : 3;
        for (let k = 0; k < nb; k++) {
          const zz = zf + 22 + k * ((h.len - 44) / Math.max(nb - 1, 1)), c = [w[0] + s * 7.5, y + 13, zz];
          if (gid === "haf_ball") { P.hw.add(tag(sph("__inox", [c[0], c[1] - 6, zz], 5))); P.hw.add(tag(sph("__inox", [c[0], c[1] + 6, zz], 5))); }
          else P.hw.add(tag(cyl("__nylon", [c[0] - s * 3, y + 13, zz], [c[0] + s * 4, y + 13, zz], 12)));
        }
      }
      /* partea mobilă, pe peretele sertarului din partea aceasta */
      let D = null;
      for (const Q of R.pieces.values()) {
        if (!Q.grp || Q.role !== "cassetto_fianco" || !Q.boxes.length) continue;
        const B = xfB ? (Q.boxes[0].body && Q.boxes[0].body.id === h.body ? Q.boxes[0].loc : null) : Q.boxes[0]; if (!B || B.x1 - B.x0 > 30) continue;
        const fxd = h.side < 0 ? B.x0 : B.x1;
        if (Math.abs(fxd - w[0]) < 40 && y >= B.y0 - 6 && y <= B.y1 && B.z0 < z1 && B.z1 > zf) { D = Q; break; }
      }
      const G = D ? D.hw : P.hw, rel = D ? [String(D.pk), String(h.piece)] : null;
      const gb = (m, xa, xb, ya, yb, za, zb) => { const x = X(xa, xb); const q = tag(box(m, [x[0], y + ya, za], [x[1], y + yb, zb])); if (rel) q.userData.rel = rel; G.add(q); };
      if (side) {
        /* culisantă laterală cu bile în trei piese (Blum 230M, Häfele): șina corpului, cea intermediară (la jumătate de cursă) și șina sertarului, cu rânduri de bile între ele */
        gb("__zinc", 8.8, 12.7, -4, 30, zf + 8, z1 - 8);   // șina sertarului
        for (let zz = zf + 40; zz < z1 - 40; zz += 32) gb("__blackmetal", 12.7, 12.95, 6, 20, zz - 2, zz + 2);   // găurile ovale ale șinei sertarului
        const xm = X(5.2, 8.6), mid = tag(box("__inox", [xm[0], y - 3, zf + 14], [xm[1], y + 29, z1 - 14], 0.8));
        G.add(mid); if (rel) mid.userData.rel = rel;
        R.halves.push({ m: mid, P: D || P, base: new THREE.Vector3().copy(mid.position), hasD: !!D });
        [5.1, 8.7].forEach(xb => [3, 24].forEach(yb => { for (let zz = zf + 26; zz < z1 - 26; zz += 24) {
          const bl = tag(sph("__inox", [w[0] + s * xb, y + yb, zz], 3.6)); G.add(bl); if (rel) bl.userData.rel = rel;
          R.halves.push({ m: bl, P: D || P, base: new THREE.Vector3().copy(bl.position), hasD: !!D }); } }));
      }
      else gb("__zinc", 2.2, 12, -8.6, -4.6, zf + 22, z1 - 14);    // alergătorul de jos
      gb("__zinc", 2.2, 4, -8.6, 18, zf + 22, zf + 30);           // cârligul din spate
      gb(movento ? "__blackmetal" : "__nylongrey", 2.2, 12.5, -8.6, 16, z1 - 40, z1 - 8);    // clema de fixare din față
      gb("__nylon", 8, 12.5, 16, 19, z1 - 40, z1 - 24);           // pârghia de eliberare
      /* — detaliile șinei Blum (D-137), după desenul exploadat și fotografiile din catalogul Blum KA-140: șina intermediară (merge cu jumătate din cursa
         sertarului), rolele de nylon, unitatea BLUMOTION din spatele șinei corpului, rândul de găuri și cremaliera de sincronizare — */
      if (!side) {
        const sl2 = (m, xa, xb, ya, yb, za, zb, r) => { const x = X(xa, xb), q = tag(box(m, [x[0], y + ya, za], [x[1], y + yb, zb], r)); P.hw.add(q); return q; };
        /* găurile șinei corpului: două rânduri la 32 mm */
        for (let zz = zf + 40; zz < z1 - 40; zz += 32) [-1, 14].forEach(yy => sl2("__blackmetal", 1.7, 2.0, yy + 1.5, yy + 5.5, zz - 2.2, zz + 2.2, 0.1));
        /* unitatea BLUMOTION: cilindru în spatele șinei, cu capac de inox */
        P.hw.add(tag(cyl("__blackmetal", [w[0] + s * 6.2, y + 8, zf + 12], [w[0] + s * 6.2, y + 8, zf + 62], 11, 1)));
        P.hw.add(tag(cyl("__inox", [w[0] + s * 6.2, y + 8, zf + 62], [w[0] + s * 6.2, y + 8, zf + 66], 8.4, 0.8)));
        /* rolele fixe din fața șinei corpului */
        [z1 - 32, z1 - 52].forEach(zz => [-3, 11].forEach(yy => P.hw.add(tag(cyl("__nylon", [w[0] + s * 1.8, y + yy, zz], [w[0] + s * 5.2, y + yy, zz], 9, 0.5)))));
        /* șina intermediară: se mută cu jumătate din cursa sertarului (R.halves); o primește sertarul ca părinte și o trage înapoi cu jumătate */
        const mid = tag(box("__inox", (() => { const x = X(3.2, 8.4); return [x[0], y - 3, zf + 14]; })(), (() => { const x = X(3.2, 8.4); return [x[1], y + 21, z1 - 36]; })(), 0.9));
        const base = new THREE.Vector3().copy(mid.position);
        G.add(mid); mid.userData.always = false; if (rel) mid.userData.rel = rel;
        R.halves.push({ m: mid, P: D || P, base, hasD: !!D });
        /* rola intermediară din spate */
        const rm = tag(cyl("__nylon", [w[0] + s * 8.4, y + 9, zf + 20], [w[0] + s * 11, y + 9, zf + 20], 9, 0.5)); G.add(rm); if (rel) rm.userData.rel = rel;
        R.halves.push({ m: rm, P: D || P, base: new THREE.Vector3().copy(rm.position), hasD: !!D });
        /* cremaliera de sincronizare pe șina sertarului: bandă și dinți */
        gb("__blackmetal", 3, 10.4, 14.6, 15.6, zf + 30, z1 - 46);
        for (let zz = zf + 32; zz < z1 - 48; zz += 5) gb("__zinc", 3, 10.4, 15.6, 17.2, zz, zz + 2.4);
      }
    } else if (h.type === "maniglia") {
      drawHandle(P, h, tag);
    } else if (h.type === "gola_fresata") {
      /* priza frezată: fâșie închisă pe muchia de sus, pe spatele frontului — se vede ca adâncitura de prindere */
      P.hw.add(tag(box("__flushdark", [h.x0 + 1, h.w[1] - 0.2, h.zB], [h.x1 - 1, h.w[1] + 0.3, h.zB + h.d]), true));
    }
  });
  /* laterala sertarelor metalice (LEGRABOX, TANDEMBOX): marginea de sus rotunjită, canalul de jos și capetele, după fotografiile din broșura Blum (D-137) */
  try {
    const sys = typeof drawSys === "function" && R.cfg ? drawSys(R.cfg.drawerSys || "legno") : null;
    if (sys && sys.metal) for (const P of R.pieces.values()) {
      if ((P.role !== "cassetto_fianco" && P.role !== "cassetto_metallo") || !P.boxes.length || P.wingDone) continue;
      const B = P.boxes[0], dx = B.x1 - B.x0, dz = B.z1 - B.z0; if (dx > 30 || dz < 100) continue;
      const add = (m, lo, hi, r, mat) => { const q = box(mat || "__inox", lo, hi, r); q.userData.hw = "boxside"; q.userData.always = true; q.userData.rel = [String(P.pk), String(P.pk)]; P.hw.add(q); };
      const ex = 0.35;
      add(null, [B.x0 - ex, B.y1 - 4.2, B.z0], [B.x1 + ex, B.y1 + 0.3, B.z1], 1.3);                  // marginea de sus, rotunjită
      add(null, [B.x0 - ex, B.y0 - 0.2, B.z0 + 6], [B.x1 + ex, B.y0 + 3.2, B.z1 - 3], 0.9);          // canalul de jos
      add(null, [B.x0 - ex, B.y0, B.z1 - 7], [B.x1 + ex, B.y1, B.z1], 0.8);                           // capătul din față, unde se prinde frontul
      add(null, [B.x0 - ex, B.y0, B.z0], [B.x1 + ex, B.y1, B.z0 + 5], 0.8, "__blackmetal");          // capătul din spate
      add(null, [B.x0 - ex - 0.05, B.y0 + (B.y1 - B.y0) * 0.35, B.z1 - 34], [B.x1 + ex + 0.05, B.y0 + (B.y1 - B.y0) * 0.35 + 3.2, B.z1 - 14], 0.3, "__blackmetal");   // plăcuța cu marca
      P.wingDone = true;
    }
  } catch (e) { /* fără sistem de sertar în acest context */ }
  /* fori e cave: dischi scuri sulla superficie, un InstancedMesh per pezzo */
  O.pieces.forEach(pc => {
    const P = R.pieces.get(String(pc.pk)); if (!P) return;
    const drills = pc.operations.filter(o => o.type === "drill" && o._w);
    if (drills.length) {
      const n = drills.reduce((s, o) => s + (o.through ? 2 : 1), 0);
      const im = new THREE.InstancedMesh(DISC, materialFor("__hole"), n);
      const M4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3();
      let i = 0;
      const put = (w, ax, side, dia) => {
        const nrm = new THREE.Vector3(); nrm.setComponent(ax, side);
        q.setFromUnitVectors(new THREE.Vector3(0, 0, 1), nrm);
        v.set(w[0] * MM, w[1] * MM, w[2] * MM).addScaledVector(nrm, 0.25 * MM);
        sc.set(dia * MM, dia * MM, 1);
        M4.compose(v, q, sc); im.setMatrixAt(i++, M4);
      };
      drills.forEach(o => {
        put(o._w, o._ax, o._side, o.dia);
        if (o.through) { const w2 = o._w.slice(); w2[o._ax] -= o._side * pc.thickness; put(w2, o._ax, -o._side, o.dia); }
      });
      im.instanceMatrix.needsUpdate = true; im.frustumCulled = false; im.userData.holes = true;
      P.holes.add(im);
    }
    pc.operations.filter(o => o.type === "groove" && o._lo).forEach(o => {
      const m = box("__groove", o._lo, o._hi); m.castShadow = false; m.userData.own = false;
      P.holes.add(m);
    });
  });
}

/* --- stato → visibilità ------------------------------------------------ */
/* ---- COTE DI LUCE ------------------------------------------------------
   Le cote vengono da `dimensionSpec` (ebanist-ops.js, min/max dei pezzi): il
   3D mostra quello che la distinta taglia. Linee e etichette senza test di
   profondita, cosi si leggono anche attraverso le ante; spariscono quando il
   mobile e esploso, perche le cote descriverebbero un corpo che non c'e. */
const DIM_COLOR = 0xb8860b;
const LBL_CACHE = new Map();
function labelTexture(text) {
  let t = LBL_CACHE.get(text);
  if (t) return t;
  const cv = document.createElement("canvas"); cv.width = 256; cv.height = 96;
  const g = cv.getContext("2d");
  g.fillStyle = "rgba(255,255,255,.92)"; g.strokeStyle = "#b8860b"; g.lineWidth = 5;
  const r = 20; g.beginPath(); g.moveTo(r, 6); g.arcTo(250, 6, 250, 90, r); g.arcTo(250, 90, 6, 90, r); g.arcTo(6, 90, 6, 6, r); g.arcTo(6, 6, 250, 6, r); g.closePath();
  g.fill(); g.stroke();
  g.fillStyle = "#14181d"; g.font = "700 50px 'Barlow Condensed', Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(text, 128, 50);
  t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  LBL_CACHE.set(text, t);
  return t;
}
function clearDims() {
  if (!R.dims) return;
  for (const c of [...R.dims.children]) {
    R.dims.remove(c);
    if (c.geometry) c.geometry.dispose();
    if (c.material) c.material.dispose();      // texturile restano in LBL_CACHE
  }
}
function buildDims(model) {
  if (!R.dims) { R.dims = new THREE.Group(); R.dims.renderOrder = 10; R.root.add(R.dims); }
  clearDims();
  const spec = model && model.ops && typeof dimensionSpec === "function" ? dimensionSpec(model.ops.pieces) : null;
  R.dimSpec = spec;
  if (!spec) return;
  const size = Math.max(spec.L, spec.H, spec.P) * MM, off = 70, tick = 28, lh = size * 0.065;
  const lineMat = new THREE.LineBasicMaterial({ color: DIM_COLOR, depthTest: false, transparent: true });
  const pts = [];
  const seg = (a, b) => pts.push(a[0] * MM, a[1] * MM, a[2] * MM, b[0] * MM, b[1] * MM, b[2] * MM);
  const label = (txt, at, gap) => {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: labelTexture(txt), depthTest: false, transparent: true }));
    sp.position.set(at[0] * MM, at[1] * MM, at[2] * MM); sp.scale.set(lh * 256 / 96, lh, 1); sp.renderOrder = 11; if (gap) sp.userData.gap = gap;
    R.dims.add(sp);
  };
  const [x0, y0, z0] = spec.min, [x1, y1, z1] = spec.max, zf = z1 + 4;
  /* L sotto, H a sinistra, P a destra: davanti al mobile */
  seg([x0, y0 - off, zf], [x1, y0 - off, zf]); seg([x0, y0 - off - tick, zf], [x0, y0 - off + tick, zf]); seg([x1, y0 - off - tick, zf], [x1, y0 - off + tick, zf]);
  label(String(spec.L), [(x0 + x1) / 2, y0 - off, zf]);
  seg([x0 - off, y0, zf], [x0 - off, y1, zf]); seg([x0 - off - tick, y0, zf], [x0 - off + tick, y0, zf]); seg([x0 - off - tick, y1, zf], [x0 - off + tick, y1, zf]);
  label(String(spec.H), [x0 - off, (y0 + y1) / 2, zf]);
  seg([x1 + off, y0, z0], [x1 + off, y0, z1]); seg([x1 + off, y0 - tick, z0], [x1 + off, y0 + tick, z0]); seg([x1 + off, y0 - tick, z1], [x1 + off, y0 + tick, z1]);
  label(String(spec.P), [x1 + off, y0, (z0 + z1) / 2]);
  /* luci libere, una linea per colonna e per vano */
  spec.gaps.forEach(g => {
    seg([g.x, g.y0, zf], [g.x, g.y1, zf]); seg([g.x - tick / 2, g.y0, zf], [g.x + tick / 2, g.y0, zf]); seg([g.x - tick / 2, g.y1, zf], [g.x + tick / 2, g.y1, zf]);
    label(String(Math.round(g.h)), [g.x, (g.y0 + g.y1) / 2, zf], g);
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
  const ls = new THREE.LineSegments(geo, lineMat); ls.renderOrder = 10; ls.frustumCulled = false;
  R.dims.add(ls);
}

/* ===== numerele pieselor în 3D (D-273): aceleași numere ca în lista de piese, foaia de montaj și etichetele; doar desen, nimic din ele nu intră în
   piese, distinctă sau geometrie. Fiecare număr e un sprite copil al grupului piesei, deci urmează explozia, ușile și sertarele. ===== */
const NUM_CACHE = new Map();
function numTexture(n) {
  const k = String(n); let t = NUM_CACHE.get(k); if (t) return t;
  const cv = document.createElement("canvas"); cv.width = cv.height = 128; const g = cv.getContext("2d");
  g.beginPath(); g.arc(64, 64, 58, 0, Math.PI * 2); g.fillStyle = "#0e3b2a"; g.fill(); g.lineWidth = 7; g.strokeStyle = "#fff"; g.stroke();
  g.fillStyle = "#fff"; g.font = "700 " + (k.length > 2 ? 52 : k.length > 1 ? 64 : 76) + "px 'Barlow Condensed', Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(k, 64, 68);
  t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; NUM_CACHE.set(k, t); return t;
}
/* piesele care primesc număr: ca în foaia de montaj (cutiile sertarelor poartă numărul frontalului) */
function numPieces(model) {
  return model && model.ops ? model.ops.pieces.filter(pc => pc.n != null && !/^cassetto_(fianco|fondo)$/.test(pc.role || "")) : [];
}
function clearNums() {
  if (!R.numSprites) return;
  R.numSprites.forEach(sp => { if (sp.parent) sp.parent.remove(sp); sp.material.dispose(); });
  R.numSprites = null; R.numsSig = null;
}
function buildNums() {
  if (R.numsSig === R.sig && R.numSprites && R.numSprites.every(sp => R.pieces.get(sp.userData.P.pk) === sp.userData.P)) return;
  clearNums();
  R.numSprites = []; R.numsSig = R.sig;
  const sz = 0.034 * 2 * Math.tan(R.camera.fov * Math.PI / 360);   /* ≈ 3,4 % din înălțimea cadrului, ca în foaia de montaj */
  numPieces(R.model).forEach(pc => {
    const P = R.pieces.get(String(pc.pk)); if (!P) return;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: numTexture(pc.n), depthTest: false, transparent: true, sizeAttenuation: false }));
    sp.position.set((pc.min[0] + pc.max[0]) / 2 * MM, (pc.min[1] + pc.max[1]) / 2 * MM, (pc.min[2] + pc.max[2]) / 2 * MM);
    sp.scale.set(sz, sz, 1); sp.renderOrder = 12; sp.userData.P = P; sp.userData.n = pc.n;
    P.g.add(sp); R.numSprites.push(sp);
  });
}
function syncNums() {
  if (!R.st.nums) { if (R.numSprites) R.numSprites.forEach(sp => { sp.visible = false; }); return; }
  buildNums();
  R.numSprites.forEach(sp => { sp.visible = sp.userData.P.g.visible; });
}

/* Un pezzo e segnalato se la sua riga di distinta e fra quelle che la
   chiusura del gabarito (D-43) nomina in un guasto. */
function isFlagged(P) {
  if (!R.flag || !R.model || !R.model.meta) return false;
  const m = R.model.meta[P.pk];
  return !!(m && m.row && R.flag.has(String(m.row.elemento)));
}

/* Atmosfera caldă (LED / seară): numai culoarea și forța luminilor, nimic din
   piese. Documentele (capture) o opresc ca să rămână neutre. */
const MOOD = { cool: { key: [0xfff1e0, 2.9], hemi: [0xf6f3ec, 0.34], fill: [0xd6e4f2, 0.28], exp: 0.92, env: 0.58 },
               warm: { key: [0xffbf80, 2.3], hemi: [0xffd9a8, 0.30], fill: [0xff9d5c, 0.34], exp: 0.86, env: 0.40 },
               /* modul lux (D-242): seară, lumina de lucru joasă, LED-ul poartă imaginea */
               lux: { key: [0xffd8aa, 3.4], hemi: [0xffe6c8, 0.34], fill: [0xd9955f, 0.42], exp: 1.02, env: 0.50 } };
/* stilul «Render» (D-267): valorile vin din ebanist-render.js (LIGHT); fără modulul, atmosfera cade pe cea rece */
function moodOf() {
  const E = ER();
  if (R.st.render && E) {
    const L = lightNow(), ev = R.look && R.look.light === "evening";   /* D-269: seara = lumină joasă, caldă; LED-urile rămân sursa principală */
    if (ev) return { key: [0xff9a55, L.key.intensity * 0.42], hemi: [0xffd2a0, L.hemi.intensity * 0.5], hemiG: 0x5f4a38, fill: [0xffc080, L.fill.intensity * 0.6], exp: L.exposure * 1.08, env: L.env * 0.5 };
    return { key: [L.key.color, L.key.intensity], hemi: [L.hemi.sky, L.hemi.intensity], hemiG: L.hemi.ground, fill: [L.fill.color, L.fill.intensity], exp: L.exposure, env: L.env };
  }
  return MOOD[R.st.lux ? "lux" : R.st.warm ? "warm" : "cool"];
}
function applyMood() {
  const m = moodOf();
  R.key.color.setHex(m.key[0]); R.key.intensity = m.key[1];
  R.hemi.color.setHex(m.hemi[0]); R.hemi.intensity = m.hemi[1]; R.hemi.groundColor.setHex(m.hemiG != null ? m.hemiG : 0x6f685c);
  R.fill.color.setHex(m.fill[0]); R.fill.intensity = m.fill[1];
  R.renderer.toneMappingExposure = m.exp;
  SSAO.U.uAoK.value = R.st.render ? 1.7 : 3;   /* D-268: în Render ocluzia e mai moale (colțuri, nu pete negre) */
  if ("environmentIntensity" in R.scene) R.scene.environmentIntensity = m.env;
  R.need = true;
}
/* Modul lux (D-242): lamele (fluted) pe fronturile de ușă. Numai la desen: șase-douăzeci de semi-cilindri pe fața ușii, în același material;
   piesa, cotele, distinta și găurile rămân cele ale plăcii. Se construiesc la prima cerere și se ascund când modul se stinge. */
const FLUTE_PITCH = 22, FLUTE_R = 11, FLUTE_UP = 2.6;
const FLUTE_GEOS = {};   /* D-264: o geometrie pe rază (fiecare corp din cameră își are pasul lui) */
/* D-263: cu `cfg.flute` (Constructor: «Rigaturi pe ușă») lamelele se desenează și fără modul lux, cu pasul și lățimea canalului din cfg:
   lamă = semi-cilindru cu raza (pas − canal) / 2, la fiecare pas. Fără `cfg.flute`: valorile modului lux (22 / 11 mm), neschimbate. */
function fluteParams() {
  const c = R && R.cfg;
  if (c && c.flute) { const w = Math.max(3, Math.min(40, +c.fluteW || 12)), p = Math.max(w + 4, Math.min(200, +c.fluteP || 30)); return { pitch: p, r: (p - w) / 2 }; }
  return { pitch: FLUTE_PITCH, r: FLUTE_R };
}
/* D-264: parametrii rigării pentru o cutie. În cameră fiecare corp are ai lui (`rmFl`, din cfg-ul corpului: on / flat / drw / pas / rază); în vizorul unui singur corp, cfg-ul global.
   `flat` = `flute: 0` scris explicit (dulap plat în același hol): rămâne plat chiar în modul lux. Fără `rmFl` și fără `cfg.flute` = comportamentul de dinainte. */
function fluteInfo(b) {
  const c = b && b.rmFl;
  if (c) return { on: !!c.on, flat: !!c.flat, drw: !!c.drw, pitch: c.pitch, r: c.r };
  const g = fluteParams(), cf = R && R.cfg;
  return { on: !!(cf && cf.flute), flat: !!(cf && cf.flute === 0), drw: !!(cf && cf.fluteDrawers), pitch: g.pitch, r: g.r };
}
function luxFlutes(P, on) {
  if (!on) { if (P.lux) P.lux.visible = false; return; }
  const b0 = P.boxes && P.boxes[0], fi0 = b0 ? fluteInfo(b0) : null;
  const bf0 = b0 && b0.flb, fkey = (bf0 ? "b" + bf0.pitch + "/" + bf0.r : fi0 ? fi0.pitch + "/" + fi0.r + (fi0.drw ? "d" : "") : "") + (R.st.render ? "R" : "");
  if (P.lux && P.lux.userData.fkey !== fkey) { P.g.remove(P.lux); P.lux = null; }   /* pasul/canalul s-a schimbat: lamelele se refac */
  if (!P.lux) {
    const b = b0, base = P.meshes[0] && P.meshes[0].userData.base, fp = fi0;
    const rl = b ? (b.role || b.rmRole) : null, gl = !!(b && b.kind === "g" && rl === "vetro");
    const luxOn = !!(R.st && R.st.lux);
    const wantF = !!(fp && !fp.flat && (fp.on || luxOn));
    const isDrw = !!(b && b.kind === "f" && rl === "cassetto_frontale" && fp && fp.drw && fp.on);
    const isBack = !!(b && b.flb && rl === "schienale");   /* D-264: spate rigat — canale verticale pe fața dinspre interior */
    const okF = b && base && (gl || (wantF && ((b.kind === "f" && rl === "frontale" && (b.sub === "door" || b.sub === "fixfront" || !b.sub)) || (b.kind === "f" && rl === "blat" && wantF) || isDrw))) && isRectPC(b.pc) && !b.vp && !b.prism3 && (b.x1 - b.x0) > 120 && (b.y1 - b.y0) > (isDrw ? 100 : 200) && (b.z1 - b.z0) < 40;
    const okB = isBack && base && isRectPC(b.pc) && !b.vp && !b.prism3 && (b.x1 - b.x0) > 120 && (b.y1 - b.y0) > 200;
    const ok = okF || okB, pp = okB ? b.flb : fp;
    P.lux = new THREE.Group(); P.lux.userData.fkey = fkey; P.lux.userData.luxOk = !!ok; P.lux.userData.glass = gl;
    if (ok) {
      const rk = String(pp.r);
      if (!FLUTE_GEOS[rk]) FLUTE_GEOS[rk] = new THREE.CylinderGeometry(pp.r * MM, pp.r * MM, 1, 14, 1, false);
      const w = b.x1 - b.x0, n = Math.max(1, Math.floor(w / pp.pitch)), pad = (w - n * pp.pitch) / 2;
      /* D-268: în Render lamelele se opresc sub rostul întunecat de sub blat (cfg.reveal), ca în clip; altfel ar înțepa banda neagră ca niște dinți */
      let topCut = 0;
      if (R.st.render && !okB) { const rv = (R.boxes || []).find(q => (q.role || q.rmRole) === "reveal" && String(q.rmMod || "") === String(b.rmMod || "") && q.x0 < b.x1 && q.x1 > b.x0 && Math.abs(q.y1 - b.y1) < 1.5); if (rv) topCut = rv.y1 - rv.y0; }
      const H = b.y1 - b.y0 - 6 - topCut, cyF = (b.y0 + b.y1 - topCut) / 2;
      for (let i = 0; i < n; i++) {
        const m = new THREE.Mesh(FLUTE_GEOS[rk], gl ? luxGlassMat() : base);
        m.scale.set(1, H * MM, 1);
        m.position.set((b.x0 + pad + (i + .5) * pp.pitch) * MM, cyF * MM, (b.z1 - pp.r + FLUTE_UP) * MM);
        m.castShadow = false; m.receiveShadow = !!R.st.render; m.raycast = () => {}; m.userData.noAO = true; P.lux.add(m); /* noAO: în Render lamelele nu intră în ocluzia de ecran (ar da moare) */
      }
      P.g.add(P.lux);
    }
  }
  P.lux.visible = !!P.lux.userData.luxOk;
  if (P.lux.visible && !P.lux.userData.glass) P.lux.children.forEach(m => { m.material = P.meshes[0].material; });
}
/* sticlă striată (reeded): semi-cilindri translucizi, mat, cu o ușoară nuanță caldă; lumina din spate trece prin ei */
let LUX_GLASS = null;
function luxGlassMat() {
  if (!LUX_GLASS) LUX_GLASS = new THREE.MeshPhysicalMaterial({ color: 0xd9e4e0, roughness: .42, metalness: 0, transmission: .72, thickness: .01, ior: 1.45, transparent: true, opacity: .62, envMapIntensity: .9, side: THREE.FrontSide });
  return LUX_GLASS;
}
/* LED sub rafturile nișelor deschise (corpuri fără ușă): bandă emisivă la marginea din față + halou pe fața de dedesubt. Numai la desen. */
function luxShelfLed(P, on) {
  if (!on) { if (P.luxLed) P.luxLed.visible = false; return; }
  if (!P.luxLed) {
    const b = P.boxes && P.boxes[0];
    const open = b && ((b.role || b.rmRole) === "ripiano" || ((b.role || b.rmRole) === "blat" && (b.rmLs || (R.cfg && R.cfg.ledShelves)))) && isRectPC(b.pc) && !b.vp && !b.prism3 && (b.x1 - b.x0) > 150 && luxOpenBody(b);
    P.luxLed = new THREE.Group(); P.luxLed.userData.ok = !!open;
    if (open) {
      const w = b.x1 - b.x0 - 20, cx = (b.x0 + b.x1) / 2, zf = b.z1;
      const bead = new THREE.Mesh(new THREE.BoxGeometry(w * MM, 3 * MM, 8 * MM), materialFor("__ledon"));
      bead.position.set(cx * MM, (b.y0 - 1.5) * MM, (zf - 24) * MM); bead.castShadow = false; bead.raycast = () => {};
      const gd = R.st.render ? 300 : 110;   /* în Render lumina se întinde pe adâncimea raftului, ca în clip */
      const glow = new THREE.Mesh(new THREE.PlaneGeometry(w * MM, gd * MM), new THREE.MeshBasicMaterial({ map: glowTexture(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .95 }));
      glow.material.userData.own = true; glow.rotation.x = Math.PI / 2; glow.renderOrder = 4; glow.raycast = () => {};
      glow.position.set(cx * MM, (b.y0 - 1.2) * MM, (zf - 24 - gd / 2 + 4) * MM);
      P.luxLed.add(bead, glow); P.g.add(P.luxLed);
    }
  }
  P.luxLed.visible = !!P.luxLed.userData.ok;
}
/* `cfg.ledShelves` (D-268): banda LED sub fiecare raft al corpului; în cameră o poartă cutiile (`rmLs`), în vizorul unui singur corp, cfg-ul global */
function ledShelvesOf(P) { const b = P.boxes && P.boxes[0]; return !!(b && (b.rmLs || (R.cfg && R.cfg.ledShelves && !b.rmMod))); }
/* un corp e „deschis" dacă nu are nicio ușă sau sticlă (același rmMod; în afara camerei, toate cutiile sunt un singur corp) */
function luxOpenBody(b) {
  if (!R.luxOpen) { const doors = new Set(); (R.boxes || []).forEach(q => { if ((q.kind === "f" && (q.role || q.rmRole) === "frontale" && (q.sub === "door" || q.sub === "fixfront" || !q.sub)) || (q.kind === "g")) doors.add(String(q.rmMod || "")); }); R.luxOpen = doors; }
  return !R.luxOpen.has(String(b.rmMod || ""));
}
function luxBg() {
  R.scene.background = gradientBg(R.dark, !!R.st.lux, !!R.st.render);
  R.ground.material.opacity = R.st.lux ? .5 : (R.dark ? .34 : .16); R.contact.material.opacity = R.st.lux ? .9 : (R.dark ? .8 : .5); R.need = true;
}
function applyState() {
  applyMood();
  const st = R.st, sel = st.sel != null ? String(st.sel) : null;
  const hwMode = st.mode === "hw";
  for (const P of R.pieces.values()) {
    const isSel = sel === P.pk, isMod = !sel && !!st.mod && !!P.boxes[0] && P.boxes[0].rmMod === st.mod;   /* D-332: corpul atins în camera întreagă: numai contur, restul camerei rămâne vizibil */
    const show = !(st.iso && sel && !isSel);
    P.g.visible = show;
    const ghost = (hwMode && !isSel) || (sel && !isSel && !st.iso);
    luxFlutes(P, (!!st.lux || !!(R.cfg && R.cfg.flute) || !!(P.boxes[0] && ((P.boxes[0].rmFl && P.boxes[0].rmFl.on) || P.boxes[0].flb))) && !ghost); luxShelfLed(P, (!!st.lux || (st.render && st.ledOn && ledShelvesOf(P))) && !ghost);
    const flagged = !ghost && isFlagged(P);
    P.meshes.forEach(m => {
      const glass = m.userData.key === "__glass" || m.userData.key === "__glassclear";
      m.material = ghost ? (glass ? GHOST() : GHOST()) : flagged && !glass ? FLAG() : m.userData.base;
      if (st.lux && !ghost && !flagged && (P.role || (P.boxes[0] && P.boxes[0].rmRole)) === "maniglia") m.material = materialFor("__brass");
      m.castShadow = !ghost && !glass && !m.userData.wall && !m.userData.linen;
      const ln = m.userData.lines;
      if (ln) {
        ln.visible = (st.edges && !st.render) || isSel || isMod;
        ln.material.color.setHex(isSel || isMod ? 0xd4af37 : flagged ? 0x7a1111 : (R.dark ? 0x0a0c09 : 0x2b2a26));
        ln.material.opacity = isSel || isMod ? 1 : ghost ? .25 : (st.mode === "real" ? .14 : .32);
      }
    });
    /* ferramenta: le maniglie sempre (si vedono da fuori); il resto quando
       lo si chiede, o attorno al pezzo selezionato */
    P.hw.children.forEach(m => {
      const rel = m.userData.rel || [];
      m.visible = m.userData.always || st.hw || hwMode || (!!sel && rel.indexOf(sel) >= 0);
    });
    P.holes.visible = st.holes || hwMode || isSel;
  }
  (R.pistons || []).forEach(K => { K.body.visible = K.rod.visible = K.P.g.visible && K.A.g.visible; });
  (R.links || []).forEach(L => { L.m.visible = (st.hw || hwMode || (!!sel && L.rel.indexOf(sel) >= 0)) && L.P.g.visible && L.A.g.visible; if (L.ends) L.ends.forEach(e => { e.visible = L.m.visible; }); });
  if (R.dims) R.dims.visible = !!st.dims && !(st.explode > 0.01) && !(st.iso && sel);
  syncNums();
  fadeWalls();
  updateLed();
  R.need = true; kick();
}

/* Ante scorrevoli aperte: non hanno cerniere, quindi niente perno — prima
   «Apri» le lasciava ferme. Ogni anta del binario davanti scorre fino a
   coprire l'anta del binario dietro piu vicina: si apre il vano che copriva.
   Restituisce lo spostamento in x (mm) per pk. */
function slideOpenX(boxes) {
  const by = new Map();
  boxes.forEach(b => { if (b.sub !== "slide" || b.pk == null) return;
    const k = String(b.pk), d = by.get(k);
    if (!d) by.set(k, { pk: k, x0: b.x0, x1: b.x1, z: b.z1 });
    else { d.x0 = Math.min(d.x0, b.x0); d.x1 = Math.max(d.x1, b.x1); d.z = Math.max(d.z, b.z1); } });
  const ds = [...by.values()], out = {};
  if (ds.length < 2) return out;
  const zMax = Math.max(...ds.map(d => d.z));
  const front = ds.filter(d => d.z > zMax - 1), back = ds.filter(d => d.z <= zMax - 1);
  if (!back.length) return out;
  /* fiecare ușă din față se așază în fața unei uși din spate DIFERITE (D-136): înainte două uși din față puteau alege aceeași ușă din spate și se suprapuneau;
     cele care nu mai au loc rămân pe loc */
  const used = new Set();
  front.slice().sort((a, b) => (a.x0 + a.x1) - (b.x0 + b.x1)).forEach(f => {
    const cf = (f.x0 + f.x1) / 2;
    let best = null;
    back.forEach(k => { if (used.has(k.pk)) return; const c = (k.x0 + k.x1) / 2; if (!best || Math.abs(c - cf) < Math.abs((best.x0 + best.x1) / 2 - cf)) best = k; });
    if (best) { used.add(best.pk); out[f.pk] = best.x0 - f.x0; }
  });
  return out;
}

/* direcția în care iese un sertar, în lume: [x, z]. La aripa B a corpului de colț, sertarul iese pe direcția „înainte” a aripii (axa locală z), care în lume e ±x
   (D-136; înainte ieșea mereu pe +z, adică prin peretele vecin). Formulele sunt cele ale lui mapB din index.html. */
function slideDir(b) {
  /* sertar lateral de pat (D-121): corpul e rotit ±90° în plan (`body.xf.a`), deci fața lui — și direcția de deschidere — e pe ±x, nu pe +z */
  const xf = b && b.body && b.body.xf; if (xf && xf.a) return [xf.a > 0 ? 1 : -1, 0];
  if (b && b.slx) return [b.slx > 0 ? 1 : -1, 0];   /* cutii pe rotile (D-120): se scot lateral, nu spre picioare */
  const r = b && b.rot; if (!r) return [0, 1];
  const int = r.k !== "ext", dx = !!r.dx;
  return [int ? (dx ? -1 : 1) : (dx ? 1 : -1), 0];
}
/* partea de sus a corpului (fără uși, sertare, pereții camerei): deasupra ei se așază ușa basculantă deschisă */
const LIFT_MAX_DEG = 90;   /* unghiul maxim de deschidere al ușii basculante în 3D */
function liftTopY(boxes) {
  let m = 0; boxes.forEach(b => { if (b.role !== "frontale" && b.role !== "cassetto_frontale" && b.kind !== "w" && b.kind !== "g" && b.y1 > m) m = b.y1; });
  return m;
}
/* bersagli di esplosione e apertura, per pezzo */
function setTargets(boxesOrig) {
  const slideX = slideOpenX(boxesOrig);
  /* ușile glisante deschise se așază întâi, abia apoi se calculează explozia: altfel explozia pornește de la poziția lor închisă și două uși care s-au
     așezat în aceeași zonă ajung să se suprapună (D-136) */
  const sh = R.st.open ? boxesOrig.map(b => { const dx = b.sub === "slide" ? (slideX[String(b.pk)] || 0) : 0; if (!dx) return b;
    const o = Object.assign({}, b, { x0: b.x0 + dx, x1: b.x1 + dx }); if (b.pc) o.pc = b.pc.map(q => [q[0] + dx, q[1]]); return o; }) : boxesOrig;
  const ex = explodeBoxes(sh, R.st.explode || 0);
  /* explodat, piesele de jos nu intră sub pardoseală: totul urcă atât cât coboară cea mai joasă piesă (D-295) */
  if (ex !== sh) { const lift = Math.min(...sh.map(b => b.y0)) - Math.min(...ex.map(b => b.y0)); if (lift > 0) ex.forEach(b => { b.y0 += lift; b.y1 += lift; }); }
  const first = new Map();
  boxesOrig.forEach((b, i) => { const k = String(b.pk); if (!first.has(k)) first.set(k, i); });
  /* profondità di ogni cassetto: sertarul iese cât jumătate din el */
  const grpD = {};
  boxesOrig.forEach(b => { if (b.grp && (b.sub === "dbox" || b.slx)) grpD[b.grp] = Math.max(grpD[b.grp] || 0, slideDir(b)[0] ? b.x1 - b.x0 : b.z1 - b.z0); });
  for (const P of R.pieces.values()) {
    const i = first.get(P.pk); if (i == null) continue;
    const a = boxesOrig[i], b = ex[i];
    /* D-295: explozia mută piesa pe toate trei axele. Până la 5.199.0, y și z erau 0 (linie rămasă într-un comentariu), deci spatele, baza și tavanul nu se desprindeau. */
    P.tgt.ex = (b.x0 - a.x0) * MM; P.tgt.ey = (b.y0 - a.y0) * MM; P.tgt.ez = (b.z0 - a.z0) * MM;
    const open = R.st.open ? 1 : 0;
    /* ușa trapezoidală (pantă) nu are balamale în lista de feronerie: pivotul vine din partea balamalei a cutiei */
    if (P.sub === "door" && !P.pivot) {
      if (a.z1 - a.z0 > a.x1 - a.x0) {   // ușa de pe aripa corpului de colț: stă în planul x, balamaua la capătul dinspre peretele aripii A
        /* se deschide spre „înainte” a aripii (±x în lume, după rotația aripii B), cu balamaua pe fața ei din față: înainte (D-136) se rotea mereu spre +x,
           adică prin corp când aripa B stă la dreapta */
        const fd = slideDir(a)[0] || 1;
        P.pivot = { x: fd > 0 ? a.x1 : a.x0, z: a.z0, left: fd < 0 };
      }
      else if (a.hinge === "left" || a.hinge === "right") P.pivot = { x: a.hinge === "left" ? a.x0 : a.x1, z: a.z1, left: a.hinge === "left" };
    }
    /* D-171: ușa din deschiderea unui corp rotund/oval/racordat: pivotul e capătul ei (pivotAt), nu colțul gabaritului */
    if (P.sub === "rdoor" && a.pivotAt) P.pivot = { x: a.pivotAt.x, z: a.pivotAt.z, left: a.pivotAt.left };
    P.tgt.ang = (open && P.pivot && (P.sub === "door" || P.sub === "rdoor")) ? (P.pivot.left ? -1 : 1) * 1.72 : 0;
    /* deschis + explodat: caseta sertarului din spatele ușii are 2 mm de joc pe parte (D-281), iar explozia mută ușa și sertarul cu cantități puțin diferite:
       ușa deschisă se mai depărtează cu câțiva milimetri, spre balama. Numai în vederea explodată. */
    if (open && P.pivot && P.sub === "door" && R.st.explode > 0.01) P.tgt.ex += (P.pivot.left ? -1 : 1) * 4 * Math.min(1, R.st.explode * 2) * MM;
    /* pachet pliant (U.9): foaia se rotește 90° în jurul muchiei ei de pe partea pachetului și se așază
       lângă celelalte, perpendicular pe față — la fel ca în camera 3D și în planul de balamale */
    if (P.sub === "fold" && P.fold) {
      const F = P.fold, left = a.hinge === "left", th = a.z1 - a.z0;
      const gap = (typeof FOLD === "object" && FOLD.open_gap != null) ? FOLD.open_gap : 3;
      const px = left ? a.x0 : a.x1, stack = left ? F.x0 + F.k * (th + gap) : F.x1 - (F.n - 1 - F.k) * (th + gap);
      P.pivot = { x: px, z: a.z1, left };
      P.tgt.ang = open ? (left ? -1 : 1) * Math.PI / 2 : 0;
      P.tgt.ex += open ? (stack - px) * MM : 0;
    }
    /* D-126 — pat cu ladă ridicabilă: somiera se rotește pe balamalele de la cap, la picioare urcă (rotație negativă pe X ridică capătul din +z) */
    if (P.sub === "bedlift" && a.bedlift) {
      const Bl = a.bedlift; P.pivot = { axis: "x", y: Bl.y, z: Bl.z };
      P.tgt.ang = open ? -Bl.deg * Math.PI / 180 : 0;
    }
    /* U.16 — ușă basculantă: se rotește în jurul muchiei de sus a feței din față, în sus și spre spate (aceeași cinematică din care vin formulele
       producătorilor: la 107° muchia de jos ajunge la FH·0,29 deasupra, ca în Y = FH × 0,29 de la Blum), apoi se ridică peste corp; la mișcarea
       paralelă (HL, Free up) urcă dreaptă și puțin înainte. Reprezentare SCHEMATICĂ: nu cinematica brațelor, ci poziția finală deschisă. */
    if (P.sub === "lift" && P.lift) {
      const Lf = P.lift, topY = liftTopY(boxesOrig);
      if (Lf.motion === "parallel") {
        P.pivot = null; P.tgt.ang = 0;
        if (open) { P.tgt.ey += (Math.max(0, topY - a.y0) + 4) * MM; P.tgt.ez += 25 * MM; }
      } else {
        /* O singură rotație pe muchia de sus a ușii, în sus și spre față, cel mult 90° (Liviu, 20.11: „doar 90 sau 85 de grade, nici de cum 150”). Înainte ușa urca
           cât toată înălțimea ei și apoi se răsturna 95–110° peste corp. Spre față, ușa nu trece prin lateral, raft sau tavan. Reprezentare SCHEMATICĂ: poziția
           finală e ușa orizontală sau aproape, deasupra deschiderii; nu cinematica brațelor. */
        const deg = Math.min(LIFT_MAX_DEG, Math.max(60, Lf.angle || LIFT_MAX_DEG)), th = deg * Math.PI / 180;
        P.pivot = { axis: "x", y: a.y1, z: a.z1 };
        P.tgt.ang = open ? -th : 0;
        /* front în două piese (D-174): clapa de sus se rotește ca o ușă întreagă, pe muchia de sus a frontului; clapa de jos urmează aceeași rotație și, în plus, se pliază cu 180° pe rostul dintre
           clape, deci ajunge întinsă peste cea de sus (cele două plăci se ating, nu se suprapun). Schematic: nu cinematica brațelor. */
        if (Lf.flaps === 2 && Lf.flap === 2) P.pivot = { axis: "x", y: Lf.topY, z: a.z1, th, inner: { y: Lf.jointY, z: a.z1 } };
      }
    }
    /* U.17 — ușă escamotabilă (pocket): `ang` e PROGRESUL 0 → 1; în step() ușa se rotește mai întâi 90° pe muchia dinspre buzunar (ca o ușă obișnuită, în față),
       apoi se mută lateral în buzunar și în sfârșit alunecă înapoi cu E (retragerea) — poziția finală e cea din formulele producătorului, traseul e o schemă. */
    P.pkt = null;
    if (P.sub === "pocket" && P.pocket) {
      const K = P.pocket, o = K.open || {}, F = pocketFinal(a, K, boxesOrig);
      if (o.t === "pivot") P.pkt = { t: "pivot", px: F.left ? a.x0 : a.x1, pz: a.z1, left: F.left, dx: F.dx * MM, E: (o.E || 0) * MM };
      else if (o.t === "slide") P.pkt = { t: "slide", dz: (o.dz || 0) * MM };
      else if (o.t === "straight") P.pkt = { t: "straight", dx: (F.left ? -1 : 1) * (a.x1 - a.x0) * MM };
      P.pivot = null; P.tgt.ang = (open && P.pkt) ? 1 : 0;
    }
    P.tgt.sl = (open && P.grp) ? (grpD[P.grp] || 400) * 0.55 * MM : 0;
    P.slDir = slideDir(a);
    /* U.17 — unități de colț / scoase / mecanisme: mișcarea vine din model (`cu.an`): { dz } glisare înainte, { dy } coborâre, { rot } rotire în jurul unei axe
       verticale, { hx } rabatare în jurul unei axe orizontale. `rot.follow` (pk-ul ușii) se rezolvă la sfârșit, după unghiul final al ușii. */
    if (P.cu && P.cu.an) {
      const N = P.cu.an; P.pivot = null;   /* piesa poate fi refolosită de altă unitate: pivotul vechi nu rămâne */
      if (N.dz != null) { P.slDir = [0, 1]; P.tgt.sl = open ? N.dz * MM : 0; }
      if (N.dy != null && open) P.tgt.ey += N.dy * MM;   /* `ey` se reface din explozie la fiecare apel (mai sus), deci nu se adună */
      if (N.rot && !N.follow) { P.pivot = { x: N.rot.x, z: N.rot.z, left: N.rot.deg < 0 }; P.tgt.ang = open ? N.rot.deg * Math.PI / 180 : 0; }
      if (N.hx) { P.pivot = { axis: "x", y: N.hx.y, z: N.hx.z }; P.tgt.ang = open ? N.hx.deg * Math.PI / 180 : 0; }
    }
  }
  /* un sertar nu iese prin ușa deschisă din fața lui (D-136): dacă ușa deschisă, în poziția ei de la sfârșitul animației, stă pe drumul lui, sertarul rămâne
     închis. Testul e cel din audit: poligonul foii ușii (rotit în jurul pivotului) față de dreptunghiul sertarului în planul x–z, și suprapunere pe înălțime. */
  if (R.st.open) {
    const doors = [], groups = {};
    for (const P of R.pieces.values()) {
      const i = first.get(P.pk); if (i == null) continue;
      if (P.sub === "door" && P.tgt.ang && P.pivot) doors.push({ P, a: boxesOrig[i] });
      if (P.grp && P.tgt.sl) (groups[P.grp] = groups[P.grp] || []).push({ P, a: boxesOrig[i] });
    }
    const leaf = ({ P, a }) => {
      const c = Math.cos(P.tgt.ang), sn = Math.sin(P.tgt.ang), px = P.pivot.x, pz = P.pivot.z, ex = P.tgt.ex / MM, ez = P.tgt.ez / MM;
      return [[a.x0, a.z0], [a.x1, a.z0], [a.x1, a.z1], [a.x0, a.z1]].map(([x, z]) => [px + (x - px) * c + (z - pz) * sn + ex, pz - (x - px) * sn + (z - pz) * c + ez]);
    };
    const hit = (A, B, tol = 0.5) => { for (const Q of [A, B]) for (let i = 0; i < Q.length; i++) { const p = Q[i], q = Q[(i + 1) % Q.length]; let nx = -(q[1] - p[1]), nz = q[0] - p[0]; const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l;
      let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9; for (const v of A) { const d = v[0] * nx + v[1] * nz; a0 = Math.min(a0, d); a1 = Math.max(a1, d); } for (const v of B) { const d = v[0] * nx + v[1] * nz; b0 = Math.min(b0, d); b1 = Math.max(b1, d); }
      if (Math.min(a1, b1) - Math.max(a0, b0) <= tol) return false; } return true; };
    /* două uși care se bat în unghi (balamale pe aceeași muchie: foile se apleacă una spre alta peste 90°) se deschid mai puțin: 98° → 90° → 80° → 70° */
    for (const ang of [Math.PI / 2, 1.4, 1.22]) {
      let any = false;
      for (let i = 0; i < doors.length; i++) for (let j = i + 1; j < doors.length; j++) {
        const A = doors[i], B = doors[j];
        if (Math.min(A.a.y1 + A.P.tgt.ey / MM, B.a.y1 + B.P.tgt.ey / MM) - Math.max(A.a.y0 + A.P.tgt.ey / MM, B.a.y0 + B.P.tgt.ey / MM) <= 1) continue;
        if (hit(leaf(A), leaf(B))) { any = true; A.P.tgt.ang = Math.sign(A.P.tgt.ang) * Math.min(Math.abs(A.P.tgt.ang), ang); B.P.tgt.ang = Math.sign(B.P.tgt.ang) * Math.min(Math.abs(B.P.tgt.ang), ang); }
      }
      if (!any) break;
    }
    /* ce se mai atinge și la 70° (la corpul de colț, ușile celor două aripi se deschid în același colț): cea de-a doua rămâne închisă */
    for (let i = 0; i < doors.length; i++) for (let j = i + 1; j < doors.length; j++) {
      const A = doors[i], B = doors[j];
      if (!A.P.tgt.ang || !B.P.tgt.ang) continue;
      if (Math.min(A.a.y1 + A.P.tgt.ey / MM, B.a.y1 + B.P.tgt.ey / MM) - Math.max(A.a.y0 + A.P.tgt.ey / MM, B.a.y0 + B.P.tgt.ey / MM) <= 1) continue;
      if (hit(leaf(A), leaf(B))) B.P.tgt.ang = 0;
    }
    /* sertarul rămâne închis dacă drumul lui (de la poziția închisă la cea deschisă) taie orice altă piesă (D-136): ușa deschisă din fața lui, dar și
       corpul vecin la corpul de colț (aripa B stă în fața unei părți din aripa A). Piesele altor sertare se verifică mai jos, între perechi. */
    const pk2boxes = new Map();
    boxesOrig.forEach(b => { const k = String(b.pk); (pk2boxes.get(k) || pk2boxes.set(k, []).get(k)).push(b); });
    const doorOf = new Map(doors.map(D => [String(D.P.pk), D]));
    const footprints = (P) => {
      const D = doorOf.get(String(P.pk)), ex = P.tgt.ex / MM, ez = P.tgt.ez / MM, ey = P.tgt.ey / MM;
      return (pk2boxes.get(String(P.pk)) || []).map(b => {
        let poly;
        if (D) { const c = Math.cos(P.tgt.ang), sn = Math.sin(P.tgt.ang), px = P.pivot.x, pz = P.pivot.z; poly = pcOf(b).map(([x, z]) => [px + (x - px) * c + (z - pz) * sn + ex, pz - (x - px) * sn + (z - pz) * c + ez]); }
        else poly = pcOf(b).map(([x, z]) => [x + ex, z + ez]);
        return { poly, y0: b.y0 + ey, y1: b.y1 + ey };
      });
    };
    const buildOthers = (skipDoors) => [...R.pieces.values()].filter(Q => !Q.grp && !(Q.boxes && Q.boxes[0] && Q.boxes[0].glassOf) && !(Q.cu && Q.cu.nm !== "front" && Q.cu.nm !== "flap") && !(skipDoors && doorOf.has(String(Q.pk)))).map(Q => ({ Q, fp: footprints(Q) }));
    let others = buildOthers(true);   // pentru ușile însele: numai piesele fixe (ușile se verifică între ele mai sus)
    /* o ușă se deschide doar cât poate: pe tot arcul ei (din 5° în 5°), foaia nu taie nicio piesă fixă; altfel unghiul scade (D-136). La corpul de colț, ușile
       aripii A din spatele aripii B nu au loc deloc și rămân închise. */
    /* D-295: ușile se deschid pe rând, ca în realitate: cele cu balama pe stânga de la stânga la dreapta, apoi cele cu balama pe dreapta de la dreapta la stânga.
       O ușă căreia încă nu i-a venit rândul stă închisă. Înainte, vecina era socotită deja deschisă la 98° și ținea închisă ușa din dreptul ei (două uși cu balamale
       pe aceeași parte: se deschidea una singură). */
    const doorSeq = doors.slice().sort((A, B) => (A.P.pivot.left ? 0 : 1) - (B.P.pivot.left ? 0 : 1) || (A.P.pivot.left ? A.P.pivot.x - B.P.pivot.x : B.P.pivot.x - A.P.pivot.x));
    const wantAng = new Map(doors.map(D => [D, D.P.tgt.ang]));
    doors.forEach(D => { D.P.tgt.ang = 0; });
    for (const D of doorSeq) {
      D.P.tgt.ang = wantAng.get(D); if (!D.P.tgt.ang) continue;
      const P = D.P, sg = Math.sign(P.tgt.ang), full = Math.abs(P.tgt.ang), bs = pk2boxes.get(String(P.pk)) || [];
      const ex = P.tgt.ex / MM, ez = P.tgt.ez / MM, ey = P.tgt.ey / MM;
      /* obstacole: piesele fixe și celelalte uși, la unghiul lor de acum (o ușă închisă de mai sus stă pe loc) */
      const obst = others.map(o => ({ fp: o.fp, tol: R.st.explode > 0.01 ? 0.5 : 2.5 })).concat(doors.filter(D2 => D2 !== D).map(D2 => ({ fp: footprints(D2.P), tol: 0.5 })));   // piesele fixe cu toleranța de montaj de 2,5 mm, ușile între ele cu 0,5
      const clear = (ang) => {
        const c = Math.cos(sg * ang), sn = Math.sin(sg * ang), px = P.pivot.x, pz = P.pivot.z;
        return !bs.some(b => { const poly = pcOf(b).map(([x, z]) => [px + (x - px) * c + (z - pz) * sn + ex, pz - (x - px) * sn + (z - pz) * c + ez]);
          return obst.some(({ fp, tol }) => fp.some(f => Math.min(f.y1, b.y1 + ey) - Math.max(f.y0, b.y0 + ey) > 1 && hit(f.poly, poly, tol))); });
      };
      let ang = full;
      const ok = (a) => { for (let t = 0.09; t < a; t += 0.09) if (!clear(t)) return false; return clear(a); };
      while (ang > 0.01 && !ok(ang)) ang -= 0.09;
      P.tgt.ang = ang > 0.01 ? sg * ang : 0;
    }
    others = buildOthers(false);   // pentru sertare: și ușile, la unghiul lor final
    for (const g in groups) {
      const blocked = groups[g].some(({ P, a }) => {
        const sd = P.slDir || [0, 1], ex = P.tgt.ex / MM, ez = P.tgt.ez / MM, ey = P.tgt.ey / MM, s = P.tgt.sl / MM;
        /* dreptunghiul măturat: de la poziția închisă la cea deschisă */
        const sx0 = Math.min(a.x0, a.x0 + sd[0] * s) + ex, sx1 = Math.max(a.x1, a.x1 + sd[0] * s) + ex, sz0 = Math.min(a.z0, a.z0 + sd[1] * s) + ez, sz1 = Math.max(a.z1, a.z1 + sd[1] * s) + ez;
        const sweep = [[sx0, sz0], [sx1, sz0], [sx1, sz1], [sx0, sz1]];
        return others.some(({ fp }) => fp.some(f => Math.min(f.y1, a.y1 + ey) - Math.max(f.y0, a.y0 + ey) > 1 && hit(f.poly, sweep, 2.5)));
      });
      if (blocked) groups[g].forEach(({ P }) => { P.tgt.sl = 0; });
    }
    /* două sertare care ar ieși unul prin celălalt (la corpul de colț, sertarele celor două aripi ies în același colț): cel al aripii B, sau cel de după, rămâne închis */
    const rects = (g) => groups[g].map(({ P, a }) => { const sd = P.slDir || [0, 1], dx = P.tgt.ex / MM + sd[0] * P.tgt.sl / MM, dz = P.tgt.ez / MM + sd[1] * P.tgt.sl / MM, dy = P.tgt.ey / MM;
      return { x0: a.x0 + dx, x1: a.x1 + dx, z0: a.z0 + dz, z1: a.z1 + dz, y0: a.y0 + dy, y1: a.y1 + dy }; });
    const gs = Object.keys(groups).filter(g => groups[g][0].P.tgt.sl);
    for (let i = 0; i < gs.length; i++) for (let j = i + 1; j < gs.length; j++) {
      const Gi = gs[i], Gj = gs[j]; if (!groups[Gi][0].P.tgt.sl || !groups[Gj][0].P.tgt.sl) continue;
      const Ri = rects(Gi), Rj = rects(Gj);
      const clash = Ri.some(A => Rj.some(B => Math.min(A.x1, B.x1) - Math.max(A.x0, B.x0) > 1 && Math.min(A.z1, B.z1) - Math.max(A.z0, B.z0) > 1 && Math.min(A.y1, B.y1) - Math.max(A.y0, B.y0) > 1));
      if (clash) { const lose = (groups[Gj][0].P.slDir || [0, 1])[0] !== 0 ? Gj : ((groups[Gi][0].P.slDir || [0, 1])[0] !== 0 ? Gi : Gj); groups[lose].forEach(({ P }) => { P.tgt.sl = 0; }); }
    }
    /* D-295: nici printr-un sertar care a rămas închis (cel al celeilalte aripi): se verifică drumul, pe conturul real al pieselor */
    { const all = Object.keys(groups).concat([...new Set([...R.pieces.values()].filter(P => P.grp && !groups[P.grp]).map(P => P.grp))]), fpG = {};
      const fpOf = g => fpG[g] || (fpG[g] = [...R.pieces.values()].filter(P => String(P.grp) === String(g)).flatMap(P => footprints(P)));
      for (const g in groups) { if (!groups[g][0].P.tgt.sl) continue;
        const bad = groups[g].some(({ P }) => { const sd = P.slDir || [0, 1], s = P.tgt.sl / MM;
          return footprints(P).some(f => { const xs = f.poly.map(q => q[0]), zs = f.poly.map(q => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
            const sw = [[Math.min(x0, x0 + sd[0] * s), Math.min(z0, z0 + sd[1] * s)], [Math.max(x1, x1 + sd[0] * s), Math.min(z0, z0 + sd[1] * s)], [Math.max(x1, x1 + sd[0] * s), Math.max(z1, z1 + sd[1] * s)], [Math.min(x0, x0 + sd[0] * s), Math.max(z1, z1 + sd[1] * s)]];
            return all.some(h => h !== g && !(groups[h] && groups[h][0].P.tgt.sl) && fpOf(h).some(o => Math.min(o.y1, f.y1) - Math.max(o.y0, f.y0) > 1 && hit(o.poly, sw, 0.5))); }); });
        if (bad) groups[g].forEach(({ P }) => { P.tgt.sl = 0; }); } }
    /* U.17 — glisarea unităților (scoase, sertare de colț, coșurile din spate): dacă drumul unei cutii taie o piesă fixă (de ex. aripa B a corpului de colț),
       toată grupa unității rămâne închisă, ca sertarele (D-136) */
    { const cg = {};
      for (const P of R.pieces.values()) if (P.cu && P.cu.an && P.cu.an.dz && P.cu.an.dy == null && P.tgt.sl) (cg[P.cu.u] = cg[P.cu.u] || []).push(P);   /* cu {dy}: mișcare în două faze (înainte, apoi jos), nu se verifică drumul drept */
      for (const u in cg) {
        const blocked = cg[u].some(P => { const ex = P.tgt.ex / MM, ez = P.tgt.ez / MM, ey = P.tgt.ey / MM, s = P.tgt.sl / MM;
          return (pk2boxes.get(String(P.pk)) || []).some(b => { const sw = [[b.x0 + ex, b.z0 + ez], [b.x1 + ex, b.z0 + ez], [b.x1 + ex, b.z1 + ez + s], [b.x0 + ex, b.z1 + ez + s]];
            return others.some(({ fp }) => fp.some(f => Math.min(f.y1, b.y1 + ey) - Math.max(f.y0, b.y0 + ey) > 1 && hit(f.poly, sw, 2.5))); }); });
        if (blocked) cg[u].forEach(P => { P.tgt.sl = 0; });
      } }
  }
  /* sticla ușii „ramă + sticlă” merge cu ușa: același pivot, același unghi final și aceeași deplasare */
  { const doorsP = [...R.pieces.values()].filter(Q => Q.sub === "door" && Q.boxes && Q.boxes[0] && Q.boxes[0].frameOf);
    for (const P of R.pieces.values()) {
      const g = P.boxes && P.boxes[0]; if (!g || !g.glassOf) continue;
      const D = doorsP.find(Q => { const bb = Q.boxes, x0 = Math.min(...bb.map(b => b.x0)), x1 = Math.max(...bb.map(b => b.x1)), y0 = Math.min(...bb.map(b => b.y0)), y1 = Math.max(...bb.map(b => b.y1)), z0 = Math.min(...bb.map(b => b.z0)), z1 = Math.max(...bb.map(b => b.z1));
        return g.x0 >= x0 - 1 && g.x1 <= x1 + 1 && g.y0 >= y0 - 1 && g.y1 <= y1 + 1 && g.z0 >= z0 - 1 && g.z1 <= z1 + 1 && g.rmMod === bb[0].rmMod; });
      if (!D) continue;
      P.tgt.ex = D.tgt.ex; P.tgt.ey = D.tgt.ey; P.tgt.ez = D.tgt.ez;
      if (D.pivot && D.tgt.ang) { P.pivot = D.pivot; P.tgt.ang = D.tgt.ang; } else { P.pivot = D.pivot; P.tgt.ang = 0; }
    } }
  /* U.17 — coșurile prinse de ușă merg cu ea: același pivot, același unghi final (după verificarea de coliziune a ușii) și aceeași deplasare de explozie */
  for (const P of R.pieces.values()) {
    const N = P.cu && P.cu.an; if (!N || !N.follow) continue;
    const D = R.pieces.get(String(N.follow));
    if (D) { P.tgt.ex = D.tgt.ex; P.tgt.ey = D.tgt.ey; P.tgt.ez = D.tgt.ez; }
    if (D && D.pivot && D.tgt.ang) { P.pivot = D.pivot; P.tgt.ang = D.tgt.ang; } else { P.pivot = D ? D.pivot : null; P.tgt.ang = 0; }
  }
}

function updateBoundsAndLights(boxes) {
  const B = boundsOf(boxes, !!R.room);
  if (!B) return;
  R.full = B;
  const s = B.size;
  R.ground.position.set(B.cx, B.floor + 0.0005, B.cz); R.ground.scale.set(s * 6, s * 6, 1);
  /* l'impronta vera, un po' allargata */
  let X0 = 1e9, X1 = -1e9, Z0 = 1e9, Z1 = -1e9;
  boxes.forEach(b => { if (b.kind === "w" && !R.room) return; pcOf(b).forEach(([x, z]) => { X0 = Math.min(X0, x); X1 = Math.max(X1, x); Z0 = Math.min(Z0, z); Z1 = Math.max(Z1, z); }); });
  R.contact.visible = !R.room;
  if (R.floor) R.floor.position.y = B.floor + 0.0002;
  if (R.ceil) R.ceil.position.y = B.floor + R.wallH * MM;
  R.contact.position.set(B.cx, B.floor + 0.001, B.cz);
  R.contact.scale.set((X1 - X0) * MM * 1.5 + .15, (Z1 - Z0) * MM * 1.9 + .15, 1);
  if (R.st.render && ER()) { const kp = ER().keyPosition({ cx: B.cx, cy: B.cy, cz: B.cz, size: s }, R.look && R.look.win); R.key.position.set(kp[0], kp[1], kp[2]); }
  else R.key.position.set(B.cx - s * 0.8, B.cy + s * 3.2, B.cz + s * 1.4);
  R.key.target.position.set(B.cx, B.cy, B.cz);
  if (R.st.render && ER() && !(R.look && R.look.win === "off")) {   /* lumina ferestrei din stânga (D-268), din dreapta sau oprită (D-269): con larg cu penumbră, fără umbre → gradient pe pereți, stânga mai luminos */
    const W = lightNow().win;
    if (!R.win) { R.win = new THREE.SpotLight(0xffeedd, 0, 0, .9, 1, 0); R.win.castShadow = false; R.scene.add(R.win, R.win.target); }
    const wp = ER().windowPosition({ cx: B.cx, cy: B.cy, cz: B.cz, size: s }, R.look && R.look.win);
    R.win.position.set(wp[0], wp[1], wp[2]); R.win.target.position.set(B.cx, B.cy, B.cz);
    R.win.color.setHex(W.color); R.win.intensity = W.intensity * (R.look && R.look.light === "evening" ? 0.2 : 1); R.win.angle = W.angle; R.win.penumbra = W.penumbra; R.win.visible = true;
  } else if (R.win) R.win.visible = false;
  R.fill.position.set(B.cx + s * 2.0, B.cy + s * 0.5, B.cz + s * 0.8);
  R.rim.position.set(B.cx - s * 0.5, B.cy + s * 1.5, B.cz - s * 2);
  const sc = R.key.shadow.camera;
  sc.left = -s * 1.9; sc.right = s * 1.9; sc.top = s * 1.9; sc.bottom = -s * 1.9;
  sc.near = s * 0.1; sc.far = s * 8; sc.updateProjectionMatrix();
}

/* un pezzo selezionato e isolato: la camera lo inquadra da solo */
function focusBounds() {
  const st = R.st;
  /* privire de aproape (GL3D.focusOn): centrul e un punct al piesei, cu raza dată */
  if (R.focusOv) {
    const P = R.pieces.get(String(R.focusOv.pk));
    if (P) {
      const B = boundsOf(P.boxes), o = R.focusOv.off || [0, 0, 0];
      if (B) return { cx: B.cx + P.tgt.ex + o[0] * MM, cy: B.cy + P.tgt.ey + o[1] * MM, cz: B.cz + P.tgt.ez + o[2] * MM, rad: R.focusOv.rad * MM, size: (R.full && R.full.size) || B.size };
    }
  }
  if (st.iso && st.sel != null) {
    const P = R.pieces.get(String(st.sel));
    if (P) {
      const B = boundsOf(P.boxes);
      if (B) return { cx: B.cx + P.tgt.ex, cy: B.cy + P.tgt.ey, cz: B.cz + P.tgt.ez, rad: Math.max(B.rad, .12), size: B.size };
    }
  }
  /* D-295: explodat, camera cuprinde piesele acolo unde ajung, nu corpul întreg */
  if (st.explode > 0.01 && !R.asm && !R.room) {
    let X0 = 1e9, X1 = -1e9, Y0 = 1e9, Y1 = -1e9, Z0 = 1e9, Z1 = -1e9;
    for (const P of R.pieces.values()) for (const b of P.boxes || []) {
      for (const [x, z] of pcOf(b)) { X0 = Math.min(X0, x * MM + P.tgt.ex); X1 = Math.max(X1, x * MM + P.tgt.ex); Z0 = Math.min(Z0, z * MM + P.tgt.ez); Z1 = Math.max(Z1, z * MM + P.tgt.ez); }
      Y0 = Math.min(Y0, b.y0 * MM + P.tgt.ey); Y1 = Math.max(Y1, b.y1 * MM + P.tgt.ey);
    }
    if (X1 > X0) { const dx = X1 - X0, dy = Y1 - Y0, dz = Z1 - Z0; return { cx: (X0 + X1) / 2, cy: (Y0 + Y1) / 2, cz: (Z0 + Z1) / 2, rad: Math.hypot(dx, dy, dz) / 2, size: Math.max(dx, dy, dz) }; }
  }
  return R.full || { cx: 0, cy: 0, cz: 0, rad: .9, size: 1 };
}

const M4 = new THREE.Matrix4(), M4b = new THREE.Matrix4(), QI = new THREE.Quaternion(), V1 = new THREE.Vector3(), VS = new THREE.Vector3();
function step() {
  let moving = false;
  const f = (c, t, k) => { const d = t[k] - c[k]; if (Math.abs(d) > SNAP) { c[k] += d * EASE; moving = true; } else c[k] = t[k]; };
  for (const P of R.pieces.values()) {
    for (const m of P.meshes) {
      if (m.userData.prism) continue;
      const c = m.userData.cur, t = m.userData.tgt;
      for (const k of ["px", "py", "pz", "sx", "sy", "sz"]) f(c, t, k);
      applyRest(m, c);
    }
    for (const k of ["ex", "ey", "ez", "ang", "sl"]) f(P.cur, P.tgt, k);
    /* T(esplosione) · T(perno) · R(y) · T(−perno) · T(uscita cassetto) */
    const c = P.cur;
    const liftY = 0, liftAng = c.ang;
    let pkX = 0, pkZ = 0, pkAng = 0;
    if (P.pkt) {      /* U.17: ușa escamotabilă: faza 1 rotire (0–0,4), faza 2 mutare laterală (0,4–0,55), faza 3 retragere (0,55–1) */
      const K = P.pkt, p = Math.min(1, Math.max(0, c.ang));
      if (K.t === "pivot") { pkAng = (K.left ? -1 : 1) * Math.PI / 2 * Math.min(1, p / 0.4); pkX = K.dx * Math.min(1, Math.max(0, (p - 0.4) / 0.15)); pkZ = -K.E * Math.min(1, Math.max(0, (p - 0.55) / 0.45)); }
      else if (K.t === "slide") pkZ = -K.dz * p;
      else pkX = K.dx * p;
    }
    { const sd = P.slDir || [0, 1]; M4.makeTranslation(c.ex + sd[0] * c.sl + pkX, c.ey + liftY, c.ez + sd[1] * c.sl + pkZ); }
    if (pkAng && P.pkt) {
      const px = P.pkt.px * MM, pz = P.pkt.pz * MM;
      M4b.makeTranslation(px, 0, pz); M4.multiply(M4b);
      M4b.makeRotationY(pkAng); M4.multiply(M4b);
      M4b.makeTranslation(-px, 0, -pz); M4.multiply(M4b);
    } else
    if (liftAng && P.pivot && P.pivot.axis === "x") {      /* U.16: ușă basculantă — axa orizontală pe muchia de sus */
      const py = P.pivot.y * MM, pz = P.pivot.z * MM;
      M4b.makeTranslation(0, py, pz); M4.multiply(M4b);
      M4b.makeRotationX(liftAng); M4.multiply(M4b);
      M4b.makeTranslation(0, -py, -pz); M4.multiply(M4b);
      if (P.pivot.inner) {      /* clapa de jos: plierea pe rost, aplicată ÎNTÂI punctelor (după rotația exterioară în lanțul de matrici) */
        const iy = P.pivot.inner.y * MM, iz = P.pivot.inner.z * MM, fold = -liftAng * (Math.PI / Math.max(0.01, Math.abs(P.pivot.th || (Math.PI / 2))));
        M4b.makeTranslation(0, iy, iz); M4.multiply(M4b);
        M4b.makeRotationX(fold); M4.multiply(M4b);
        M4b.makeTranslation(0, -iy, -iz); M4.multiply(M4b);
      }
    } else if (c.ang && P.pivot && P.pivot.axis !== "x") {
      const px = P.pivot.x * MM, pz = P.pivot.z * MM;
      M4b.makeTranslation(px, 0, pz); M4.multiply(M4b);
      M4b.makeRotationY(c.ang); M4.multiply(M4b);
      M4b.makeTranslation(-px, 0, -pz); M4.multiply(M4b);
    }
    P.g.matrix.copy(M4); P.g.matrixWorldNeedsUpdate = true;
  }
  updateLinks();
  updatePistons();
  updateHalves();
  return moving;
}

/* pistoanele patului cu ladă: corpul pornește din prinderea de pe perete, tija ajunge la cea de pe somieră (D-208) */
const VQ = new THREE.Quaternion(), VU = new THREE.Vector3();
function updatePistons() {
  if (!R.pistons) return;
  for (const K of R.pistons) {
    VLA.set(K.a[0] * MM, K.a[1] * MM, K.a[2] * MM).applyMatrix4(K.P.g.matrix);
    VLB.set(K.b[0] * MM, K.b[1] * MM, K.b[2] * MM).applyMatrix4(K.A.g.matrix);
    const len = Math.max(VLA.distanceTo(VLB), 1e-5), lb = Math.min(K.Lb * MM, len * 0.85);
    VU.copy(VLA).sub(VLB).normalize(); VQ.setFromUnitVectors(UPY, VU);
    K.body.position.copy(VLB).addScaledVector(VU, lb / 2); K.body.quaternion.copy(VQ); K.body.scale.set(K.dB * MM, lb, K.dB * MM);
    K.rod.position.copy(VLB).addScaledVector(VU, lb + (len - lb) / 2); K.rod.quaternion.copy(VQ); K.rod.scale.set(K.dR * MM, len - lb, K.dR * MM);
  }
}
/* șina intermediară a glisierei merge cu jumătate din cursa sertarului: e copilul sertarului (care merge cu toată cursa), deci i se scade jumătate */
function updateHalves() {
  if (!R.halves) return;
  for (const H of R.halves) { const sd = H.P.slDir || [0, 1], k = H.hasD ? -0.5 * H.P.cur.sl : 0; H.m.position.set(H.base.x + sd[0] * k, H.base.y, H.base.z + sd[1] * k); }
}

/* legăturile balamalelor: între un punct al ușii (care se rotește) și unul al lateralului */
const VLA = new THREE.Vector3(), VLB = new THREE.Vector3();
function updateLinks() {
  if (!R.links) return;
  for (const L of R.links) {
    VLA.set(L.a[0] * MM, L.a[1] * MM, L.a[2] * MM).applyMatrix4(L.P.g.matrix);
    VLB.set(L.b[0] * MM, L.b[1] * MM, L.b[2] * MM).applyMatrix4(L.A.g.matrix);
    const len = Math.max(VLA.distanceTo(VLB), 1e-5);
    L.m.position.copy(VLA).add(VLB).multiplyScalar(0.5);
    L.m.scale.set((L.th || 3.2) * MM, (L.hh || 17) * MM, len);
    if (L.plane === "yz") L.m.rotation.set(Math.atan2(-(VLB.y - VLA.y), VLB.z - VLA.z), 0, 0);   /* U.16: brațul se mișcă în planul y–z */
    else L.m.rotation.set(0, Math.atan2(VLB.x - VLA.x, VLB.z - VLA.z), 0);
    if (L.ends) { const dy = ((L.hh || 17) / 2 + 1) * MM; L.ends[0].position.set(VLA.x, VLA.y - dy, VLA.z); L.ends[1].position.set(VLB.x, VLB.y - dy, VLB.z); }
  }
}

/* Pe telefon (canvas ≤ 560 px) bara de butoane 3D stă peste vârful mobilei. Aici se măsoară cât din
   partea de sus a canvasului o acoperă; stepCamera(true) coboară și micșorează imaginea cu atât,
   numai în vederea vie. Pozele pentru documente și clipurile nu trec prin asta (D-191). */
function measurePad() {
  if (!R || !R.canvas) return;
  R.padTop = 0;
  const cv = R.canvas;
  if ((cv.clientWidth || 0) > 560) return;
  const bar = cv.parentElement && cv.parentElement.querySelector(".vt-top");
  if (!bar || !bar.getClientRects().length) return;
  const pad = bar.getBoundingClientRect().bottom - cv.getBoundingClientRect().top + 6;
  if (pad > 0) R.padTop = pad;
}
/* CAMERĂ DE PLIMBARE (D-262): poziție + țintă + fov în mm (ebanist-walkcam.js), în loc de orbită. Fără R.walk, stepCamera urmează orbita ca înainte. */
const BASE_FOV = 34;
function walkNorm(cam) {
  if (cam == null) return null;
  const W = (typeof globalThis === "object" && globalThis.EBWalkCam) || null;
  if (W) return W.toViewer(cam);
  const ok = (a) => Array.isArray(a) && a.length === 3 && a.every(Number.isFinite);
  if (!cam || !ok(cam.eye) || !ok(cam.target)) throw new Error("walkcam: cameră invalidă");
  return { eye: cam.eye.slice(), target: cam.target.slice(), fov: Number.isFinite(cam.fov) ? cam.fov : 60, near: cam.near > 0 ? cam.near : 30, far: cam.far > 0 ? cam.far : 200000 };
}
function stepWalk() {
  const w = R.walk, cam = R.camera;
  if (cam.view && cam.view.enabled) cam.clearViewOffset();
  cam.fov = w.fov; cam.near = w.near * MM; cam.far = w.far * MM;
  cam.position.set(w.eye[0] * MM, w.eye[1] * MM, w.eye[2] * MM);
  cam.lookAt(w.target[0] * MM, w.target[1] * MM, w.target[2] * MM);
  cam.updateProjectionMatrix();
  if (R.room) fadeWalls();
  return false;
}
function stepCamera(live) {
  if (R.walk) return stepWalk();
  const V = (typeof VIEW === "object" && VIEW) || { yaw: .46, pitch: .3, zoom: 1 };
  const c = R.cam;
  const ty = V.yaw;
  const tp = Math.min(1.52, Math.max(-0.25, V.pitch));
  const tz = Math.min(8, Math.max(0.35, V.zoom));
  const B = focusBounds();
  let moving = false;
  const f = (a, b, k = 0.16) => { const d = b - a; if (Math.abs(d) > 1e-4) { moving = true; return a + d * k; } return b; };
  c.yaw = f(c.yaw, ty); c.pitch = f(c.pitch, tp); c.zoom = f(c.zoom, tz);
  c.cx = f(c.cx, B.cx, .14); c.cy = f(c.cy, B.cy, .14); c.cz = f(c.cz, B.cz, .14); c.rad = f(c.rad, B.rad || B.size, .14);
  const vf = R.camera.fov * Math.PI / 180;
  const hf = 2 * Math.atan(Math.tan(vf / 2) * R.camera.aspect);
  const cvH = R.canvas.clientHeight || 1, cvW = R.canvas.clientWidth || 1;
  const pad = live ? Math.min(R.padTop || 0, cvH * 0.35) : 0;
  const d = c.rad / Math.sin(Math.min(vf, hf) / 2) * 1.04 / c.zoom * (pad > 0 ? cvH / (cvH - pad) : 1);
  if (pad > 0) R.camera.setViewOffset(cvW, cvH, 0, -pad / 2, cvW, cvH);
  else if (R.camera.view && R.camera.view.enabled) R.camera.clearViewOffset();
  R.camera.position.set(
    c.cx + d * Math.sin(c.yaw) * Math.cos(c.pitch),
    c.cy + d * Math.sin(c.pitch),
    c.cz + d * Math.cos(c.yaw) * Math.cos(c.pitch));
  R.camera.lookAt(c.cx, c.cy, c.cz);
  const full = R.full || B;
  R.camera.near = Math.max(0.005, d - full.size * 2.2, 0.005);
  R.camera.far = d + full.size * 8;
  R.camera.updateProjectionMatrix();
  if (R.room) fadeWalls();
  return moving;
}

/* Calitatea de prezentare (modul Client): pe un telefon cu ≤ 4 GB limita de 1,25× făcea marginile
   zimțate și texturile moi tocmai unde le vede clientul. Aici se ridică la rezoluția ecranului (max 2×),
   cu umbre de 2048, iar dacă dispozitivul nu ține pasul (cadre > 36 ms în medie, 60 de cadre)
   se coboară singură: hi → mid (1,5×) → std. */
function dprCap() {
  const dev = window.devicePixelRatio || 1;
  if (LOST.low) return Math.min(dev, 1.25);
  if (R && R.q === "hi") return Math.min(dev, 2);
  if (R && R.q === "mid") return Math.min(dev, 1.5);
  return Math.min(dev, (navigator.deviceMemory && navigator.deviceMemory <= 4) ? 1.25 : 2);
}
function applyShadowRes() {
  const lowMem = navigator.deviceMemory && navigator.deviceMemory <= 4;
  const n = LOST.low ? 1024 : (R.q === "hi" || R.q === "mid") ? 2048 : (lowMem ? 1024 : 2048);
  if (R.key.shadow.mapSize.x === n) return;
  R.key.shadow.mapSize.set(n, n);
  if (R.key.shadow.map) { R.key.shadow.map.dispose(); R.key.shadow.map = null; }
}
function watchFrameTime() {
  if (R.q !== "hi" && R.q !== "mid") { R.lastT = 0; return; }
  const t = performance.now();
  if (R.lastT) {
    const dt = t - R.lastT;
    if (dt < 200) {
      R.dtAvg = R.dtAvg ? R.dtAvg * 0.9 + dt * 0.1 : dt; R.dtN = (R.dtN || 0) + 1;
      if (R.dtN > 60 && R.dtAvg > 36) { R.q = R.q === "hi" ? "mid" : "std"; R.dtN = 0; R.dtAvg = 0; applyShadowRes(); resize(); }
    }
  }
  R.lastT = t;
}
/* «Render» pe un dispozitiv care nu ține pasul: după ~90 de cadre continue la > 70 ms se oprește singur (stilul schematic revine) și aplicația e anunțată */
function watchRenderTime() {
  if (!R.st.render || navigator.webdriver) { R.rLastT = 0; R.rN = 0; return; }
  const t = performance.now();
  if (R.rLastT) {
    const dt = t - R.rLastT;
    if (dt < 400) {
      R.rAvg = R.rAvg ? R.rAvg * 0.9 + dt * 0.1 : dt; R.rN = (R.rN || 0) + 1;
      if (R.rN > 90 && R.rAvg > 70) { R.rN = 0; R.rAvg = 0; GL3D.set({ render: false }); window.dispatchEvent(new CustomEvent("gl3d-render-off", { detail: { reason: "slow" } })); }
    }
  }
  R.rLastT = t;
}
function resize() {
  if (!R) return;
  const el = R.canvas, w = el.clientWidth, h = el.clientHeight;
  if (!w || !h) return;      /* ascuns: desenul la 1 px pierdea imaginea până la următoarea redimensionare */
  R.renderer.setPixelRatio(dprCap());
  R.renderer.setSize(w, h, false);
  R.camera.aspect = w / h;
  measurePad();
  R.camera.updateProjectionMatrix();
  R.need = true; kick();
}

/* ============ MONTAJ ANIMAT (5.68.0) ==================================
   Mobila se montează singură, piesă cu piesă, din aceleași date ca distinta:
   ordinea vine din rolul piesei (bază, laterale, despărțitoare, rafturi, spate,
   sertare, uși), poziția de plecare din câmpul exploziei (D-136). Nu schimbă
   geometria, doar cât de departe e fiecare piesă în momentul t. */
const ASM_RANK = { base: 0, piedino: 1, gamba: 1, zoccolo: 1, fianco: 2, divisorio: 3, traversa: 4, traversa_cielo: 4, cielo: 5, ripiano: 6, asta: 6,
                   doga: 6, schienale: 7, cassetto_fondo: 8, cassetto_fianco: 8, cassetto_metallo: 8, cassetto_frontale: 9, frontale: 10, vetro: 10 };
function paintOverlay(g, W, H, o) {
  const font = "'Barlow Condensed', 'Arial Narrow', Arial, sans-serif";
  const lite = o.bg === "light", ink = lite ? "#14181d" : "#fff", shade = lite ? "255,255,255" : "0,0,0";
  if (o.title || o.sub) {
    const gr = g.createLinearGradient(0, 0, 0, H * 0.17); gr.addColorStop(0, "rgba(" + shade + ",.7)"); gr.addColorStop(1, "rgba(" + shade + ",0)");
    g.fillStyle = gr; g.fillRect(0, 0, W, H * 0.17);
    g.fillStyle = ink; g.textAlign = "center"; g.textBaseline = "alphabetic";
    if (o.title) { g.font = "700 " + Math.round(W * 0.07) + "px " + font; g.fillText(String(o.title).slice(0, 34), W / 2, H * 0.068); }
    if (o.sub) { g.font = "500 " + Math.round(W * 0.042) + "px " + font; g.globalAlpha = 0.85; g.fillText(String(o.sub).slice(0, 48), W / 2, H * 0.105); g.globalAlpha = 1; }
  }
  if (o.brand) {
    const gb = g.createLinearGradient(0, H * 0.88, 0, H); gb.addColorStop(0, "rgba(" + shade + ",0)"); gb.addColorStop(1, "rgba(" + shade + ",.75)");
    g.fillStyle = gb; g.fillRect(0, H * 0.88, W, H * 0.12);
    g.fillStyle = ink; g.textAlign = "center"; g.font = "700 " + Math.round(W * 0.052) + "px " + font;
    g.fillText(String(o.brand).slice(0, 30), W / 2, H * 0.953);
    g.globalAlpha = 0.75; g.font = "500 " + Math.round(W * 0.036) + "px " + font; g.fillText("ebanist.com", W / 2, H * 0.982); g.globalAlpha = 1;
  }
}
function asmItems(total) {
  const boxes = R.boxes || [], ex = explodeBoxes(boxes, 1), first = new Map();
  boxes.forEach((b, i) => { const k = String(b.pk); if (!first.has(k)) first.set(k, i); });
  const role = new Map();
  if (R.model && R.model.ops) R.model.ops.pieces.forEach(pc => role.set(String(pc.pk), pc.role));
  const list = [];
  for (const P of R.pieces.values()) {
    const i = first.get(P.pk); if (i == null) continue;
    const a = boxes[i], b = ex[i], r = role.get(P.pk) || a.role || "";
    const rank = ASM_RANK[r] != null ? ASM_RANK[r] : 5.5;
    list.push({ P, off: [(b.x0 - a.x0) * MM, (b.y0 - a.y0) * MM, (b.z0 - a.z0) * MM], rank, y: a.y0, x: a.x0, grp: a.grp || "" });
  }
  list.sort((p, q) => p.rank - q.rank || p.y - q.y || p.x - q.x);
  const n = Math.max(1, list.length), dur = Math.max(500, total * 0.32), stag = n > 1 ? (total - dur) / (n - 1) : 0;
  list.forEach((it, k) => { it.s = k * stag; it.d = dur; });
  return list;
}
/* ceasul animației: timpul real, sau unul virtual când se randează cadru cu cadru (offline) */
function nowT() { return R.manual ? R.vt : performance.now(); }
function asmTick() {
  const A = R.asm, t = nowT() - A.t0;
  for (const it of A.items) {
    const p = Math.min(1, Math.max(0, (t - it.s) / it.d)), e = 1 - Math.pow(1 - p, 3), k = (1 - e) * 1.25, P = it.P;
    P.g.visible = p > 0;
    P.cur.ex = P.tgt.ex = it.off[0] * k; P.cur.ey = P.tgt.ey = it.off[1] * k; P.cur.ez = P.tgt.ez = it.off[2] * k;
  }
  if (t >= A.total + 200) finishAsm(true);
}
function finishAsm(done) {
  const A = R.asm; if (!A) return;
  R.asm = null;
  Object.assign(R.st, A.prev.st); R.spin = A.prev.spin;
  setTargets(R.boxes);
  for (const P of R.pieces.values()) { P.cur.ex = P.cur.ey = P.cur.ez = 0; }
  applyState(); R.need = true; kick();
  A.resolve(!!done);
}

function frame() {
  R.raf = 0;
  if (R.lost) return;        /* fără context nu e pe ce desena; se reia la revenire (D-329) */
  if (R.manual) return;      /* randare cadru cu cadru: ceasul și desenul le conduce scriptul */
  /* giro lento, per il modo cliente: il mobile si presenta da solo */
  if (R.spin && typeof VIEW === "object") VIEW.yaw += 0.0035 * (R.asm ? 0.4 : 1);   /* în timpul montajului camera se rotește de 2,5× mai încet: nu ajunge pe spatele mobilei */
  if (R.asm) asmTick();
  const a = step(), b = stepCamera(true) || !!R.spin || !!R.asm;
  watchFrameTime(); watchRenderTime();
  tickFlames();
  try { renderScene(); }
  catch (e) {      /* un efect care nu merge pe placa asta nu lasă ecranul gol: întâi fără Render, apoi fără umbre (D-329) */
    if (R.renderer.getContext().isContextLost()) { R.lost = true; reviveSoon(2500); return; }   /* pierdut chiar în timpul desenului: nu efectul e de vină */
    console.warn("viewer3d:", e); R.renderer.setRenderTarget(null);
    if (R.st.render) { GL3D.set({ render: false }); window.dispatchEvent(new CustomEvent("gl3d-render-off", { detail: { reason: "device" } })); return; }
    if (R.renderer.shadowMap.enabled) { R.renderer.shadowMap.enabled = false; R.scene.traverse(o => { if (o.material) [].concat(o.material).forEach(m => { m.needsUpdate = true; }); }); kick(); return; }
  }
  R.need = false;
  if (a || b) kick();
  else if (flameAnimating() && !R.fT) R.fT = setTimeout(() => { R.fT = 0; if (R) { R.need = true; kick(); } }, 42);   /* flacăra: ~24 de cadre/s, numai cât se vede */
}
function kick() {
  if (!R) return;
  if (R.raf) cancelAnimationFrame(R.raf);
  R.raf = requestAnimationFrame(frame);
}

/* ============ 4. MODELLO: distinta + operazioni ====================== */
function computeModel(cfg, boxes, built) {
  let ops = null, G = null;
  try {
    if (typeof generateOperations === "function") {
      try { G = (typeof deriveCarcass === "function" && typeof carcassParams === "function") ? deriveCarcass(carcassParams(cfg, {})) : null; } catch (e) { G = null; }
      ops = generateOperations({ boxes, cfg, G });
    }
  } catch (e) { console.warn("ops:", e); ops = null; }
  const rows = (built && built.pieces) || [];
  const meta = {};
  if (ops) ops.pieces.forEach((p, i) => {
    const m = typeof matchOpsRow === "function" ? matchOpsRow(p, rows) : null;
    meta[String(p.pk)] = { n: p.n || i + 1, row: m ? m.row : null, exact: m ? m.exact : false, ops: p };
  });
  return { cfg, rows, ops, meta, G };
}

/* ============ 5. API PUBLIC ======================================== */
const GL3D = {
  ok: false,
  err: null,
  init(canvas) {
    try {
      const tmp = document.createElement("canvas");
      const g2 = tmp.getContext("webgl2");
      if (!g2) {
        const one = tmp.getContext("webgl") || tmp.getContext("experimental-webgl");
        throw new Error(one ? "WebGL1 only, WebGL2 needed" : "no WebGL");
      }
      try { const x = g2.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); } catch (e) {}   /* contextul de probă se eliberează */
      boot(canvas);
      this.ok = true;
    } catch (e) {
      this.err = String((e && e.message) || e).slice(0, 70);
      console.warn("WebGL non disponibile, resta SVG:", e);
      this.ok = false;
    }
    return this.ok;
  },
  /* întoarce true dacă s-a desenat. O piesă rămasă stricată din desenul dinainte se aruncă și se mai încearcă o dată; un corp nou care nu se
     poate construi golește vizorul și anunță (`gl3d-fail`), nu lasă pe ecran corpul dinainte sub numele lui (D-329). */
  render(cfg, opts) {
    if (!this.ok) return false;
    if (R.asm) finishAsm(false);
    const id = opts && opts.boxes ? "__room" : String((cfg && cfg.name) || "") + "|" + ((cfg && cfg.type) || "");
    let err = this._draw(cfg, opts);
    if (err) { this.wipe(); if (R.okId === id && R.okArgs) this._draw(R.okArgs[0], R.okArgs[1]); else { err = this._draw(cfg, opts); if (err) this.wipe(); } }
    if (!err) { R.okId = id; R.okArgs = [cfg, opts]; return true; }
    console.warn("viewer3d:", err);
    window.dispatchEvent(new CustomEvent("gl3d-fail", { detail: { name: (cfg && cfg.name) || "", why: String((err && err.message) || err).slice(0, 160), kept: R.okId === id } }));
    return false;
  },
  wipe() {
    if (!this.ok) return;
    for (const P of R.pieces.values()) { try { disposePiece(P); } catch (e) {} }
    R.pieces.clear(); R.sig = ""; R.boxes = []; R.model = null;
    try { if (R.dims) clearGroup(R.dims); } catch (e) {}
    R.need = true; kick();
  },
  _draw(cfg, opts) {
    try {
      opts = opts || {};
      let built = null;
      let boxes = opts.boxes ? opts.boxes.slice() : (built = buildModule(cfg)).boxes;
      if (opts.explode != null) R.st.explode = opts.explode;
      R.wallH = opts.room ? wallHeightOf(boxes) : 0;
      setLook(opts.room ? opts.look : null);
      setRoom(opts.room);
      R.cfg = cfg;
      boxes = setModel(boxes, cfg);
      const sig = JSON.stringify(boxes.map(b => [b.pk, b.role, Math.round(b.x0), Math.round(b.x1), Math.round(b.y0), Math.round(b.y1), Math.round(b.z0), Math.round(b.z1), keyOf(b, cfg)])) + "|" + cfg.handles + "|" + cfg.shelfType + "|" + JSON.stringify(cfg.hwSel || null) + "|" + (cfg.antiWarp || "") + "|" + (cfg.flute ? "f" + (cfg.fluteW || "") + "/" + (cfg.fluteP || "") : "") + "|" + (cfg.led || "") + (cfg.ledLen || "") + (cfg.ledSw || "") + "|" + hwProdSig() + "|" + [cfg.hngN, cfg.hngTop, cfg.hngBot, cfg.hngYs, boxes.map(b => b.hgs || "").join(";"), cfg.hooks, cfg.hookY, cfg.fluteBack, cfg.fluteDrawers, cfg.mirrorFrame, cfg.ledAt, cfg.cushionY, cfg.pullLow, cfg.hdlRef, cfg.hdlY, cfg.hdlX, cfg.hdlDir, cfg.hdsRef, cfg.hdsY].join(",") + "|" + boxes.map(b => b.hinge || b.nohandle || b.hy != null ? b.pk + (b.hinge || "") + (b.nohandle ? "-" : "") + (b.hy != null ? "@" + b.hy : "") : "").filter(Boolean).join(",") + "|" + JSON.stringify(boxes.map(b => b.cab || b.kb || b.dev ? [b.pk, b.cab || 0, b.kb || 0] : 0).filter(Boolean)) + "|" + (opts.boxes ? "" : JSON.stringify(cfg, (k, v) => k === "name" ? undefined : v));   /* D-329: orice alegere a corpului reface modelul (cantul schimbat pe o piesă nu ajungea în panoul ei) */
      if (sig !== R.sig) {
        R.sig = sig; R.hwStale = false;
        R.model = computeModel(cfg, boxes, built || { pieces: [] });
        buildHardware(R.model);
        buildDims(R.model);
        if (R.st.sel != null && !R.pieces.has(String(R.st.sel))) { R.st.sel = null; R.st.iso = false; }
      } else if (R.model) R.model.cfg = cfg;      /* numai numele s-a schimbat */
      if (R.hwStale) { R.hwStale = false; if (R.model) buildHardware(R.model); }   /* panourile în pantă și cele curbe se refac la fiecare desenare */
      R.boxes = boxes; R.luxOpen = null;
      /* luminile și decorul sunt podoabe: dacă unul nu se poate desena, mobila se vede oricum */
      try { setRoomLeds(opts.room ? opts.leds : null); } catch (e) { console.warn("viewer3d led:", e); }
      try { setDecor(opts.room ? opts.decor : null, opts.room ? opts.decorSel : null); } catch (e) { console.warn("viewer3d decor:", e); }
      updateBoundsAndLights(boxes);
      setTargets(boxes);
      applyState();
    } catch (e) { return e || new Error("?"); }
    /* anunțul e în afara lui try: o greșeală din panourile aplicației nu e o greșeală de desen */
    window.dispatchEvent(new CustomEvent("gl3d-model"));
    return null;
  },
  /* stato di visualizzazione: { explode, open, mode:'real'|'hw', hw, holes, edges } */
  set(p) {
    if (!this.ok) return;
    if (R.asm && !(p && Object.keys(p).every(k => k === "warm"))) finishAsm(false);
    const lux0 = !!R.st.lux;
    let q = p || {};
    if ("render" in q) {   /* stilul «Render» (D-267): se aplică înainte de restul, apoi nu mai intră în starea simplă */
      q = Object.assign({}, q); const want = !!q.render; delete q.render;
      const ok = setRenderStyle(want);
      if (want && !ok) window.dispatchEvent(new CustomEvent("gl3d-render-off", { detail: { reason: "device" } }));
    }
    Object.assign(R.st, q);
    if (R.boxes) setTargets(R.boxes);
    if (!!R.st.lux !== lux0) { luxBg(); if (R.model) buildHardware(R.model); }
    applyState();
  },
  get state() { return R ? Object.assign({}, R.st) : {}; },
  /* nomi di riga (`elemento`) da evidenziare in rosso; vuoto/null = niente */
  flag(names) {
    if (!this.ok) return;
    R.flag = names && names.length ? new Set(names.map(String)) : null;
    applyState();
  },
  select(pk, iso) {
    if (!this.ok) return;
    if (R.asm) finishAsm(false);
    R.st.sel = pk == null ? null : String(pk);
    R.st.iso = !!(iso && pk != null);
    applyState();
    window.dispatchEvent(new CustomEvent("gl3d-select", { detail: { pk: R.st.sel, iso: R.st.iso } }));
  },
  pick(clientX, clientY) {
    if (!this.ok) return null;
    const r = R.canvas.getBoundingClientRect();
    const v = new THREE.Vector2(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
    const rc = new THREE.Raycaster(); rc.setFromCamera(v, R.camera);
    const list = [];
    for (const P of R.pieces.values()) if (P.g.visible) P.meshes.forEach(m => { if (m.userData.key !== "__glass" && m.userData.key !== "__glassclear") list.push(m); });
    R.scene.updateMatrixWorld(true);
    const hit = rc.intersectObjects(list, false)[0];
    return hit ? hit.object.userData.pk : null;
  },
  /* la vista: 'front' | 'side' | 'top' | 'iso' | 'back' */
  view(name) {
    if (typeof VIEW !== "object") return;
    const V = { front: [0, .06], side: [Math.PI / 2, .06], back: [Math.PI, .08], top: [0, 1.5], iso: [.62, .38] }[name] || [.46, .3];
    VIEW.yaw = V[0]; VIEW.pitch = V[1]; VIEW.zoom = 1;
    R.need = true; kick();
  },
  /* D-269: decor și ambient fără refacerea modelului (editare pe loc din panou) */
  decor(list, sel) { if (!R || !R.room) return; setDecor(list, sel); kick(); },
  look(look) { if (!R || !R.room) return; setLook(look); kick(); },
  /* D-322: decorul tras cu degetul sau mouse-ul. Unde cade obiectul hotărăște EBDecor.dragTo (pur); aici sunt numai atingerea, raza și mutarea pe loc. */
  /* id-ul decorului de sub deget (null dacă e în spatele unei piese); `slop` = toleranța în px, pentru obiecte mici pe telefon */
  decorPick(cx, cy, slop) {
    if (!this.ok || !R.room || !R.decorG) return null;
    const at = [[0, 0]]; if (slop) for (const k of [.5, 1]) for (let a = 0; a < 8; a++) at.push([Math.cos(a * Math.PI / 4) * slop * k, Math.sin(a * Math.PI / 4) * slop * k]);
    const solid = decorSolids(); R.scene.updateMatrixWorld(true);
    for (const [dx, dy] of at) {
      const rc = decorRc(cx + dx, cy + dy), h = rc.intersectObject(R.decorG, true)[0]; if (!h) continue;
      const w = rc.intersectObjects(solid, false)[0]; if (w && w.distance < h.distance - .005) continue;
      let o = h.object; while (o && !(o.userData && o.userData.decorId)) o = o.parent;
      if (o) return o.userData.decorId;
    }
    return null;
  },
  /* raza prin pixel, în mm, și prima piesă pe care o atinge (pereții subțiați și sticla nu opresc); front = ușă sau front de sertar.
     `skip` (listă de id-uri) = raza se oprește și pe decorul care poate ține altceva, în afară de acestea (`dec` = id-ul lui, D-324) */
  decorRay(cx, cy, skip) {
    if (!this.ok || !R.room) return null;
    R.scene.updateMatrixWorld(true);
    const rc = decorRc(cx, cy), O = rc.ray.origin, D = rc.ray.direction, h = rc.intersectObjects(decorSolids(), false)[0];
    let hit = null;
    if (h) { const P = R.pieces.get(h.object.userData.pk), b = P && P.boxes && P.boxes[P.meshes.indexOf(h.object)]; hit = { x: h.point.x / MM, y: h.point.y / MM, z: h.point.z / MM, t: h.distance / MM, front: !!(b && b.kind === "f") }; }
    if (skip && R.decorG) {
      const G = R.decorG.children.filter(g => g.userData.holds && skip.indexOf(g.userData.decorId) < 0), q = rc.intersectObjects(G, true)[0];
      if (q && (!h || q.distance < h.distance)) { let g = q.object; while (!g.userData.decorId) g = g.parent; hit = { x: q.point.x / MM, y: q.point.y / MM, z: q.point.z / MM, t: q.distance / MM, front: false, dec: g.userData.decorId }; }
    }
    return { o: [O.x / MM, O.y / MM, O.z / MM], d: [D.x, D.y, D.z], hit };
  },
  /* un punct (mm) → pixeli de ecran */
  decorProject(x, y, z) {
    if (!this.ok) return null;
    const r = R.canvas.getBoundingClientRect(), v = new THREE.Vector3(x * MM, y * MM, z * MM); R.camera.updateMatrixWorld(); v.project(R.camera);
    return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height];
  },
  /* mută obiectele pe loc, fără să le reconstruiască: by = { id: [dx, dy, dz, rotire°, x, z] } în mm față de lista desenată (x, z = centrul de dinainte, în jurul căruia se rotește); conturul e verde cât e lipit de o suprafață */
  decorShift(by, snapped) {
    if (!R || !R.decorG) return;
    R.decorG.children.forEach(g => { const q = by[g.userData.decorId || g.userData.boxOf]; if (!q) return;
      const a = (q[3] || 0) * Math.PI / 180, ax = (q[4] || 0) * MM, az = (q[5] || 0) * MM, spin = v => { const x = v.x - ax, z = v.z - az; return v.set(ax + x * Math.cos(a) + z * Math.sin(a), v.y, az - x * Math.sin(a) + z * Math.cos(a)); };
      g.rotation.y = a;
      if (g.userData.boxOf) { if (!g.userData.p0) g.userData.p0 = g.position.clone(); spin(g.position.copy(g.userData.p0)).add(new THREE.Vector3(q[0] * MM, q[1] * MM, q[2] * MM)); g.material.color.setHex(snapped ? 0x2f9e5f : 0xe0a030); }
      else spin(g.position.set(0, 0, 0)).add(new THREE.Vector3(q[0] * MM, q[1] * MM, q[2] * MM)); });
    R.need = true; kick();
  },
  /* D-271: câte fâșii de ramă și câte sticle de ușă se desenează (audit: ușa cu ramă + sticlă în cameră, nu placă plină) */
  glassInfo() { let f = 0, g = 0; if (R && R.pieces) for (const P of R.pieces.values()) for (const b of P.boxes || []) { if (b.frameOf) f++; if (b.glassOf) g++; } return { frames: f, glass: g }; },
  decorInfo() { return R && R.decorG ? { n: R.decorG.children.filter(c => c.userData.decorId).length, sel: R.decorG.children.filter(c => c.userData.selBox).length } : { n: 0, sel: 0 }; },
  model() { return R ? R.model : null; },
  /* ieșirea din camera 3D: fără podea, cu umbra de contact la loc */
  /* D-332: corpul căruia îi aparține piesa atinsă în camera întreagă */
  modOf(pk) { const P = R && R.pieces.get(String(pk)), b = P && P.boxes[0]; return (b && b.rmMod) || null; },
  leaveRoom() { if (!R) return; setDecor(null); setLook(null); setRoom(null); R.st.mod = null; if (R.ceil) { R.scene.remove(R.ceil); R.ceil.material.dispose(); R.ceil = null; } R.contact.visible = true; R.need = true; kick(); },
  /* per le prove: podeaua și pereții camerei */
  roomInfo() { if (!R) return null; let walls = 0, faded = 0; for (const P of R.pieces.values()) for (const m of P.meshes) if (m.userData.wall) { walls++; if (m.material === WALL_FADE()) faded++; }
    return { room: !!R.room, floor: !!R.floor, walls, faded, contactHidden: R.contact ? !R.contact.visible : null }; },
  /* per le prove: cosa c'e nel gruppo delle cote */
  /* un tocco pe eticheta unei cote libere (numai cu cotele pornite): întoarce {y0,y1,h,col} sau null */
  pickGap(clientX, clientY) {
    if (!this.ok || !R.dims || !R.dims.visible) return null;
    const r = R.canvas.getBoundingClientRect();
    const v = new THREE.Vector2(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
    const rc = new THREE.Raycaster(); rc.setFromCamera(v, R.camera);
    R.scene.updateMatrixWorld(true);
    const hit = rc.intersectObjects(R.dims.children.filter(c => c.isSprite && c.userData.gap), false)[0];
    return hit ? hit.object.userData.gap : null;
  },
  /* "hi" = prezentare (modul Client), "std" = lucru; vezi dprCap() */
  quality(q) { if (!this.ok) return; R.q = q === "hi" ? "hi" : "std"; R.dtN = 0; R.dtAvg = 0; R.lastT = 0; applyShadowRes(); resize(); },
  qualityInfo() { return R ? { q: R.q || "std", dpr: R.renderer.getPixelRatio(), shadow: R.key.shadow.mapSize.x, aniso: ANISO } : null; },
  /* montajul animat; întoarce o promisiune (true = a ajuns la capăt, false = întreruptă) */
  assemble(o) {
    if (!this.ok || !R.model || !R.boxes) return Promise.resolve(false);
    if (R.asm) return R.asm.promise;
    o = o || {};
    const total = Math.max(1200, o.ms || 9000);
    const prev = { st: { explode: R.st.explode, open: R.st.open, sel: R.st.sel, iso: R.st.iso }, spin: R.spin };
    Object.assign(R.st, { explode: 0, open: 0, sel: null, iso: false });
    setTargets(R.boxes);
    let resolve; const promise = new Promise(r => { resolve = r; });
    R.asm = { t0: nowT(), total, items: asmItems(total), prev, resolve, promise };
    R.spin = true; R.need = true; kick();
    return promise;
  },
  stopAssemble() { if (R && R.asm) finishAsm(false); },
  asmInfo() { return R && R.asm ? { items: R.asm.items.length, order: R.asm.items.map(i => i.rank) } : null; },
  /* înregistrează montajul ca video vertical 720×1280 (MediaRecorder); întoarce {blob, mime, w, h} sau null dacă dispozitivul nu poate */
  async record(o) {
    o = o || {};
    if (!this.ok || typeof MediaRecorder === "undefined" || !R.canvas.captureStream) return null;
    const mime = ["video/mp4;codecs=avc1.42E01E", "video/mp4", "video/webm;codecs=vp9", "video/webm"].find(m => { try { return MediaRecorder.isTypeSupported(m); } catch (e) { return false; } });
    if (!mime) return null;
    const W = o.w || 720, H = o.h || 1280;
    /* fundal de studio (deschis) sau întunecat doar pe durata video-ului; apoi se revine la tema aplicației */
    if (o.bg === "light" || o.bg === "dark") {
      R.dark = o.bg === "dark"; R.scene.background = gradientBg(R.dark, !!R.st.lux, !!R.st.render);
      R.ground.material.opacity = R.dark ? .34 : .16; R.contact.material.opacity = R.dark ? .8 : .5; R.need = true;
    }
    R.renderer.setPixelRatio(1); R.renderer.setSize(W, H, false);
    R.camera.aspect = W / H; R.camera.updateProjectionMatrix(); R.need = true; kick();
    let rec, chunks = [], run = true, raf = 0;
    const yaw0 = (typeof VIEW === "object") ? VIEW.yaw : null;
    if (yaw0 != null) VIEW.yaw = o.yaw != null ? o.yaw : -0.3;   /* pornește din stânga-față: până la sfârșit ajunge în 3/4 dreapta */
    try {
      /* video cu titlu: se compune pe un canvas 2D (cadrul 3D + titlul sus, firma jos), care e ce se înregistrează */
      const out = document.createElement("canvas"); out.width = W; out.height = H;
      const g = out.getContext("2d");
      const paint = () => {
        if (!run) return;
        g.drawImage(R.canvas, 0, 0, W, H);
        paintOverlay(g, W, H, o);
        raf = requestAnimationFrame(paint);
      };
      paint();
      rec = new MediaRecorder(out.captureStream(30), { mimeType: mime, videoBitsPerSecond: 5000000 });
      rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
      const stopped = new Promise(r => { rec.onstop = r; });
      rec.start(250);
      await new Promise(r => setTimeout(r, 300));
      const ok = await this.assemble({ ms: o.ms || 9000 });
      if (ok && o.openEnd) { this.set({ open: true }); await new Promise(r => setTimeout(r, 2200)); }   /* cadrul de încheiere: ușile și sertarele se deschid */
      await new Promise(r => setTimeout(r, 700));
      rec.stop(); await stopped; run = false; cancelAnimationFrame(raf);
      return ok ? { blob: new Blob(chunks, { type: mime.split(";")[0] }), mime: mime.split(";")[0], w: W, h: H } : null;
    } finally { run = false; cancelAnimationFrame(raf); if (yaw0 != null) VIEW.yaw = yaw0; if (o.bg) this.theme(); resize(); }
  },
  focusInfo() { return R && R.focusOv ? { pk: R.focusOv.pk, rad: R.focusOv.rad, off: R.focusOv.off } : null; },
  /* Randare cadru cu cadru, cu ceas virtual (pentru clipuri fluide și pe mașini fără GPU): offlineBegin → offlineFrame × N → offlineEnd.
     Folosit de scripturile de clipuri; aplicația înregistrează în timp real cu record(). */
  offlineBegin(o) {
    o = o || {};
    const W = o.w || 1080, H = o.h || 1920;
    R.manual = true; R.vt = 0; R.off = { W, H, o, fps: o.fps || 30, n: 0 };
    R.renderer.setPixelRatio(1); R.renderer.setSize(W, H, false);
    R.camera.aspect = W / H; R.camera.updateProjectionMatrix();
    if (o.bg === "light" || o.bg === "dark") { R.dark = o.bg === "dark"; R.scene.background = gradientBg(R.dark, !!R.st.lux, !!R.st.render);
      R.ground.material.opacity = R.dark ? .34 : .16; R.contact.material.opacity = R.dark ? .8 : .5; }
    if (typeof VIEW === "object") { R.off.yaw0 = VIEW.yaw; VIEW.yaw = o.yaw != null ? o.yaw : -0.3; }
    R.off.out = document.createElement("canvas"); R.off.out.width = W; R.off.out.height = H;
    this.assemble({ ms: o.ms || 9000 });
    return { W, H };
  },
  offlineFrame(openNow) {
    const D = R.off; if (!D) return null;
    if (openNow && !R.st.open) { R.st.open = 1; setTargets(R.boxes); }
    R.vt += 1000 / D.fps; D.n++;
    if (R.asm) asmTick();
    step();
    if (R.spin && typeof VIEW === "object") VIEW.yaw += 0.0035 * 0.4 * (1000 / D.fps) / 16.67;
    stepCamera(); renderScene();
    const g = D.out.getContext("2d"), W = D.W, H = D.H, o = D.o;
    g.drawImage(R.canvas, 0, 0, W, H);
    paintOverlay(g, W, H, o);
    return { data: D.out.toDataURL("image/jpeg", 0.93), assembling: !!R.asm, t: R.vt };
  },
  offlineEnd() { if (!R || !R.off) return; const o = R.off.o; if (R.off.yaw0 != null && typeof VIEW === "object") VIEW.yaw = R.off.yaw0; R.manual = false; R.off = null; this.stopAssemble(); if (o && o.bg) this.theme(); resize(); },
  /* LED (D-157): starea lămpii și atingerea dimmerului */
  /* fibra din poze (5.77.0): care variante s-au cerut și care au sosit */
  grainInfo() { const o = {}; for (const k of Object.keys(GRAIN)) o[k] = GRAIN[k] ? !!(GRAIN[k].image && GRAIN[k].image.complete && GRAIN[k].image.naturalWidth > 0) : null; return o; },
  /* LED în camera 3D (benzile corpurilor din cameră): câte benzi, câte aprinse acum, câte lumini punctuale */
  roomLedInfo() { const L = R && R.rled; if (!L) return null; return { items: L.items.length, lit: L.items.filter(i => i.glow.visible).length, lights: L.items.reduce((n, i) => n + i.lights.length, 0), litLights: L.items.reduce((n, i) => n + i.lights.filter(l => l.visible && l.intensity > 0).length, 0) }; },
  ledInfo() { return R && R.led ? { on: !!R.st.ledOn, lights: R.led.lights.length, lit: R.led.lights.filter(l => l.visible && l.intensity > 0).length, mount: R.ledMount || null, strip: R.led.strip.length } : null; },
  pickHw(clientX, clientY) {
    if (!this.ok || !R.led || !R.led.dim) return null;
    const r = R.canvas.getBoundingClientRect();
    const v = new THREE.Vector2(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
    const rc = new THREE.Raycaster(); rc.setFromCamera(v, R.camera);
    const list = []; R.led.dim.parent && R.led.dim.parent.children.forEach(m => { if (m.userData.sw && m.visible) list.push(m); });
    R.scene.updateMatrixWorld(true);
    const hit = rc.intersectObjects(list, false)[0];
    return hit ? "leddim" : null;
  },
  /* stilul «Render»: profilul dispozitivului („full”/„lite”/„off”), starea și ce s-a construit (pentru UI și teste) */
  renderProfile() { return this.ok ? rProfile() : "off"; },
  renderInfo() { return R ? { on: !!R.st.render, profile: R.rprof || null, tex: RTEX.size, ceil: !!R.ceil, ceilVisible: !!(R.ceil && R.ceil.visible), floorHerringbone: !!(R.floor && R.floor.material.map && RSTYLE) } : null; },
  moodInfo() { return R ? { warm: !!R.st.warm, key: R.key.color.getHex(), exposure: R.renderer.toneMappingExposure } : null; },
  /* numerele pieselor în 3D (D-273): câte sunt desenate și câte se văd acum (pentru UI și teste) */
  numsInfo() { return R ? { on: !!R.st.nums, n: R.numSprites ? R.numSprites.length : 0, shown: R.numSprites ? R.numSprites.filter(sp => sp.visible).length : 0, list: R.numSprites ? R.numSprites.map(sp => sp.userData.n) : [] } : null; },
  dimsInfo() { return R && R.dims ? { visible: R.dims.visible, labels: R.dims.children.filter(c => c.isSprite).length, spec: R.dimSpec } : null; },
  snapshot() { if (!this.ok) return null; renderScene(); return R.canvas.toDataURL("image/png"); },
  theme() { if (!this.ok) return; R.dark = isDark(); R.scene.background = gradientBg(R.dark, !!R.st.lux, !!R.st.render);
    R.ground.material.opacity = R.dark ? .34 : .16; R.contact.material.opacity = R.dark ? .8 : .5; applyState(); },
  spin(on) { if (!this.ok) return; R.spin = !!on; kick(); },
  /* Una fotografia del mobile per un documento: stato dato, animazioni
     chiuse all'istante, dimensione fissa. Torna l'immagine e, per ogni pezzo,
     dove cade il suo centro nell'immagine (0..1) — per numerarlo.
     Il chiamante ridisegna poi quello che c'era prima. */
  capture(cfg, o) {
    if (!this.ok) return null;
    o = o || {};
    const prev = Object.assign({}, R.st), V = (typeof VIEW === "object") ? VIEW : null;
    const pv = V ? { yaw: V.yaw, pitch: V.pitch, zoom: V.zoom } : null;
    /* `style:"render"` = stilul «Render» (D-267), la calitate plină; fără `style` documentele rămân schematice, chiar dacă vizorul e pe Render */
    const renderWas = !!R.st.render; setRenderStyle(o.style === "render", true); applyMood();
    const spin = R.spin; R.spin = false;
    const walk0 = R.walk, fov0 = R.camera.fov, near0 = R.camera.near, far0 = R.camera.far;
    try {
      const walk = walkNorm(o.cam);   /* o.cam: {eye,target,fov} în mm; fără el, orbita ca înainte */
      /* numai materiale, fără corp și fără scenă = fotografia a ceea ce e deja pe ecran (camera întreagă, clipuri) */
      if (o.scene || (cfg && cfg.L != null)) this.render(cfg, Object.assign({}, o.scene, { explode: o.explode || 0 }));   /* o.scene: {boxes, room, leds, decor, look} = camera întreagă (D-296); fără el, corpul singur */
      Object.assign(R.st, { mode: o.mode || "real", hw: !!o.hw, holes: !!o.holes, open: !!o.open,
        sel: null, iso: false, dims: false, nums: !!o.nums, warm: !!o.warm, edges: o.edges !== false, explode: o.explode || 0 });
      if (o.led != null) R.st.ledOn = !!o.led;   /* clipuri și poze de prezentare: lumina aprinsă/stinsă și atmosfera caldă se cer explicit; documentele nu trec nimic = neschimbat */
      setTargets(R.boxes); applyState();
      if (V) { V.yaw = o.yaw != null ? o.yaw : .62; V.pitch = o.pitch != null ? o.pitch : .36; V.zoom = o.zoom || 1; }
      const w = o.w || 1200, h = o.h || 900;
      R.renderer.setPixelRatio(1); R.renderer.setSize(w, h, false);
      R.camera.aspect = w / h; R.camera.updateProjectionMatrix();
      /* tutto al bersaglio, subito: una foto non aspetta l'animazione */
      for (const P of R.pieces.values()) {
        Object.assign(P.cur, P.tgt);
        P.meshes.forEach(m => { if (!m.userData.prism) { m.userData.cur = Object.assign({}, m.userData.tgt); } });
      }
      /* o.focus: încadrează o singură piesă (pk), fără s-o selecteze în imagine */
      if (o.focus != null) R.st.sel = String(o.focus);
      const B = focusBounds(); R.st.sel = null;
      Object.assign(R.cam, { cx: B.cx, cy: B.cy, cz: B.cz, rad: B.rad || B.size });
      /* o.target [x,y,z] mm + o.rad mm: un punct anume (de ex. o balama), pentru fotografii de detaliu */
      if (o.target) Object.assign(R.cam, { cx: o.target[0] * MM, cy: o.target[1] * MM, cz: o.target[2] * MM, rad: (o.rad || 80) * MM });
      if (V) Object.assign(R.cam, { yaw: V.yaw, pitch: V.pitch, zoom: V.zoom });
      R.walk = walk;   /* fără o.cam, capture() e pe orbită chiar dacă setCam() e activ */
      if (!walk && walk0) { R.camera.fov = BASE_FOV; R.camera.updateProjectionMatrix(); }
      step(); stepCamera();
      R.scene.updateMatrixWorld(true);
      if (R.flames) R.flames.forEach(f => { f.grp.userData.u.uT.value = FLAME_T0; });   /* fotografia are flacăra într-un moment fix, același la fiecare randare */
      /* D-293: un material nou își compilează shaderul abia în primul desen, după onBeforeRender, deci cadrul acela are uniformele implicite
         (uEbRect = 1 punea benzi gri pe piesele în pantă). O fotografie e un singur cadru: dacă există materiale noi, se desenează o dată în gol. */
      let fresh = false;
      R.scene.traverse(o3 => { const m3 = o3.material; if (!fresh && o3.isMesh && m3 && m3.userData && m3.userData.tp && !m3.userData.shader) fresh = true; });
      if (fresh) renderScene();
      renderScene();
      let img;
      if (R.st.render && o.vignette !== false) {   /* vignetă ușoară, numai în Render: colțurile mai joase cu ~16 % */
        const cv = document.createElement("canvas"); cv.width = w; cv.height = h; const g = cv.getContext("2d");
        g.drawImage(R.canvas, 0, 0, w, h);
        const gr = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .38, w / 2, h / 2, Math.hypot(w, h) * .56);
        gr.addColorStop(0, "rgba(30,18,6,0)"); gr.addColorStop(1, "rgba(30,18,6," + (cine() ? ER().LIGHT_CINE.vignette : .16) + ")");
        g.fillStyle = gr; g.fillRect(0, 0, w, h); img = cv.toDataURL("image/jpeg", 0.92);
      } else img = R.canvas.toDataURL("image/jpeg", 0.92);
      const labels = [];
      const M = R.model, v = new THREE.Vector3();
      if (M && M.ops) M.ops.pieces.forEach(pc => {
        const P = R.pieces.get(String(pc.pk)); if (!P || !P.g.visible) return;
        v.set((pc.min[0] + pc.max[0]) / 2 * MM, (pc.min[1] + pc.max[1]) / 2 * MM, (pc.min[2] + pc.max[2]) / 2 * MM);
        v.applyMatrix4(P.g.matrixWorld).project(R.camera);
        labels.push({ pk: pc.pk, n: pc.n, role: pc.role, x: (v.x + 1) / 2, y: (1 - v.y) / 2 });
      });
      return { img, labels, w, h };
    } finally {
      Object.assign(R.st, prev); setRenderStyle(renderWas); R.spin = spin; applyMood();
      if (V && pv) Object.assign(V, pv);
      R.walk = walk0; if (o.cam != null || walk0) { R.camera.fov = fov0; R.camera.near = near0; R.camera.far = far0; R.camera.updateProjectionMatrix(); }
      resize();
    }
  },
  /* cameră de plimbare în randarea normală (nu doar în capture): setCam({eye,target,fov}) mm; setCam(null) revine la orbită (fov-ul de bază). */
  setCam(cam) {
    if (!this.ok) return;
    const w = walkNorm(cam);
    R.walk = w;
    if (!w) { R.camera.fov = BASE_FOV; R.camera.updateProjectionMatrix(); }
    R.need = true; kick();
  },
  /* apropie camera de o piesă: pk, raza vizată (mm) și o deplasare (mm) față de centrul piesei;
     focusOn(null) revine la corpul întreg. Folosit la capturi și la filme. */
  focusOn(pk, radMm, off) { if (!this.ok) return; R.focusOv = pk == null ? null : { pk: String(pk), rad: radMm || 150, off: off || [0, 0, 0] }; R.need = true; kick(); },
  /* pentru audit (teste și capturi): cutiile fiecărei piese în coordonate de lume (mm), în starea cerută: {open, explode}. Animațiile se
     închid pe loc, ca la capture(); starea de dinainte se reface. Întoarce [{pk, role, sub, grp, boxes:[8 colțuri × 3]}]. */
  worldBoxes(st) {
    if (!this.ok || !R.model) return null;
    st = st || {};
    const prev = Object.assign({}, R.st);
    try {
      Object.assign(R.st, { open: st.open ? 1 : 0, explode: st.explode || 0 });
      setTargets(R.boxes);
      for (const P of R.pieces.values()) Object.assign(P.cur, P.tgt);
      step();
      R.scene.updateMatrixWorld(true);
      const out = [], v = new THREE.Vector3();
      for (const P of R.pieces.values()) {
        const boxes = P.boxes.map(b => {
          const c = [];
          /* conturul în plan al cutiei (pcOf: ține seama de rotația aripii B și de formele neregulate), la cele două înălțimi */
          for (const [x, z] of pcOf(b)) for (const y of [b.y0, b.y1]) { v.set(x * MM, y * MM, z * MM).applyMatrix4(P.g.matrix); c.push([v.x / MM, v.y / MM, v.z / MM]); }
          return c;
        });
        out.push({ pk: P.pk, role: P.role, sub: P.sub || null, grp: P.grp || null, boxes });
      }
      return out;
    } finally {
      Object.assign(R.st, prev); setTargets(R.boxes);
      for (const P of R.pieces.values()) Object.assign(P.cur, P.tgt);
      step(); R.need = true; kick();
    }
  },
  /* câte corpuri de feronerie sunt în scenă (pentru teste: schimbarea materialului nu le pierde) */
  /* ținta de mișcare a unei piese (pentru teste): translația și unghiul la deschidere/explozie */
  /* D-338, lupa: zona din jurul punctului (x,y în px CSS pe pânză), randată de z ori mai aproape în `cv`; în aceeași clipă pânza se desenează la loc, deci nu clipește */
  loupe(cv, x, y, s, z) {
    if (!R || R.lost || R.manual || R.asm || !R.canvas.clientWidth) return false;
    const C = R.canvas, W = C.clientWidth, H = C.clientHeight, cam = R.camera, v = cam.view && cam.view.enabled ? Object.assign({}, cam.view) : null, k = C.width / W;
    try {
      cam.setViewOffset(W, H, x - W / (2 * z), (v ? v.offsetY : 0) + y - H / (2 * z), W / z, H / z); renderScene();
      const g = cv.getContext("2d"); g.fillStyle = "#777"; g.fillRect(0, 0, cv.width, cv.height);
      g.drawImage(C, (W - s) / 2 * k, (H - s) / 2 * k, s * k, s * k, 0, 0, cv.width, cv.height);
    } catch (e) { return false; }
    finally { if (v) cam.setViewOffset(v.fullWidth, v.fullHeight, v.offsetX, v.offsetY, v.width, v.height); else cam.clearViewOffset(); try { renderScene(); } catch (e) { kick(); } }
    return true;
  },
  tgtOf(pk) { const P = R && R.pieces.get(String(pk)); return P ? { ex: P.tgt.ex / MM, ey: P.tgt.ey / MM, ez: P.tgt.ez / MM, ang: P.tgt.ang, sl: P.tgt.sl / MM, sub: P.sub, grp: P.grp, pivot: P.pivot ? { ...P.pivot } : null } : null; },
  /* pentru teste: ce fel de plasă are fiecare piesă (prismă = contur propriu, altfel cutie unitate scalată) */
  meshKinds() { const o = []; if (R) for (const P of R.pieces.values()) o.push({ pk: P.pk, role: P.role, prism: P.meshes.map(m => !!m.userData.prism) }); return o; },
  /* D-208: pistoanele patului cu ladă — lungimea curentă (mm) între prinderea de pe perete și cea de pe somieră, ca în updatePistons */
  pistonInfo() { return (R && R.pistons || []).map(K => { VLA.set(K.a[0] * MM, K.a[1] * MM, K.a[2] * MM).applyMatrix4(K.P.g.matrix); VLB.set(K.b[0] * MM, K.b[1] * MM, K.b[2] * MM).applyMatrix4(K.A.g.matrix); return { len: Math.round(VLA.distanceTo(VLB) / MM * 10) / 10, rodEnd: K.rod.position.distanceTo(VLB) / MM + K.rod.scale.y / MM / 2 }; }); },
  /* D-209: doagele arcuite — câte cutii au geometrie bombată și cât de mult ies (mm) deasupra planului cutiei */
  archInfo() { let n = 0, mx = 0; if (R) for (const P of R.pieces.values()) for (const m of P.meshes) if (!m.userData.prism && m.geometry !== UNIT) { n++; m.geometry.computeBoundingBox(); mx = Math.max(mx, (m.geometry.boundingBox.max.y - 0.5) * m.scale.y / MM); } return { n, mx: Math.round(mx * 10) / 10 }; },
  hwCount() { let n = 0; if (R) for (const P of R.pieces.values()) n += P.hw.children.length; return n; },
  ssao(on) { SSAO.enabled = !!on; if (!on) SSAO.U.uAoOn.value = 0; if (R) { R.need = true; kick(); } },
  touch() { if (this.ok) { R.need = true; kick(); } },
  resize,
};

window.GL3D = GL3D;
if (typeof window.__gl3dReady === "function") window.__gl3dReady();

export { THREE, MM, buildPrism, buildVPrism, buildPrism3, isRectPC, pcOf, matKeyOf, boundsOf, explodeBoxes };
