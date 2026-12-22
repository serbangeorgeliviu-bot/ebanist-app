/* Ebanist — cameră de plimbare pentru vizita ghidată (D-262). Partea PURĂ: fără DOM, fără three.js, fără eval; milimetri.
 *
 * Camera de plimbare e o poziție + o țintă + un câmp vizual (`{eye:[x,y,z], target:[x,y,z], fov}`), nu orbita în jurul corpului. O vizită e o
 * listă de TASTE `[{t, eye, target, fov, ease?}]` (t în secunde, strict crescător). `sample(keys, t)` dă camera la momentul t:
 *   - „catmull” (implicit): poziția și ținta pe o curbă Catmull-Rom (tangente cu pași inegali), deci traseul nu se oprește la fiecare tastă;
 *   - „smoothstep”: interpolare liniară cu easing 3u²−2u³ în fiecare segment (pornește și se oprește blând la fiecare tastă);
 *   - „linear”.
 *   Câmpul vizual folosește mereu smoothstep între taste (nu depășește valorile tastelor). Easing-ul se poate cere pe segment (`ease` pe tasta de start)
 *   sau pentru tot traseul (`opts.ease`). Fără aleator, fără timp real: același input → aceeași cameră, bit cu bit.
 * `toViewer(cam)` o transformă în parametrii vizualizatorului (`GL3D.capture(cfg, {cam})` / `GL3D.setCam`); fără `cam` întoarce `null` și vizualizatorul
 * rămâne pe orbită, exact ca înainte. `matView`/`matProj` sunt matricele (coloană-major, ca în three.js) pentru cine vrea să proiecteze puncte.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.EBWalkCam = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var FOV_MIN = 20, FOV_MAX = 110, FOV_DEFAULT = 60;
  var NEAR_MM = 30, FAR_MM = 200000;     /* planurile de tăiere ale vizitei: 3 cm … 200 m (convenție, nu din sursă) */
  var MIN_DIST = 1;                      /* eye și target trebuie să difere cu cel puțin 1 mm */

  function isNum(x) { return typeof x === "number" && isFinite(x); }
  function isV3(a) { return Array.isArray(a) && a.length === 3 && isNum(a[0]) && isNum(a[1]) && isNum(a[2]); }
  function dist(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); }

  /* ---------------------------------------------------------------- validare */
  /* Întoarce { ok, errors:[{i, code}] }. Coduri: keys | t | order | eye | target | fov | same. */
  function validate(keys) {
    var errors = [];
    if (!Array.isArray(keys) || !keys.length) return { ok: false, errors: [{ i: -1, code: "keys" }] };
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (!k || typeof k !== "object") { errors.push({ i: i, code: "keys" }); continue; }
      if (!isNum(k.t)) errors.push({ i: i, code: "t" });
      else if (i > 0 && keys[i - 1] && isNum(keys[i - 1].t) && !(k.t > keys[i - 1].t)) errors.push({ i: i, code: "order" });
      if (!isV3(k.eye)) errors.push({ i: i, code: "eye" });
      if (!isV3(k.target)) errors.push({ i: i, code: "target" });
      if (!isNum(k.fov) || k.fov < FOV_MIN || k.fov > FOV_MAX) errors.push({ i: i, code: "fov" });
      if (isV3(k.eye) && isV3(k.target) && dist(k.eye, k.target) < MIN_DIST) errors.push({ i: i, code: "same" });
    }
    return { ok: errors.length === 0, errors: errors };
  }

  /* o cameră singură (fără t): același control, pentru `cam` dat direct vizualizatorului */
  function validateCam(cam) {
    var errors = [];
    if (!cam || typeof cam !== "object") return { ok: false, errors: [{ i: 0, code: "keys" }] };
    if (!isV3(cam.eye)) errors.push({ i: 0, code: "eye" });
    if (!isV3(cam.target)) errors.push({ i: 0, code: "target" });
    if (cam.fov != null && (!isNum(cam.fov) || cam.fov < FOV_MIN || cam.fov > FOV_MAX)) errors.push({ i: 0, code: "fov" });
    if (isV3(cam.eye) && isV3(cam.target) && dist(cam.eye, cam.target) < MIN_DIST) errors.push({ i: 0, code: "same" });
    return { ok: errors.length === 0, errors: errors };
  }

  /* ---------------------------------------------------------------- easing */
  function smoothstep(u) { u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function lerp3(a, b, u) { return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)]; }

  /* Hermite cubic pe un segment [ta,tb] cu tangentele ma, mb (mm/s) */
  function hermite(p0, p1, m0, m1, u, dt) {
    var u2 = u * u, u3 = u2 * u;
    var h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2;
    return h00 * p0 + h10 * dt * m0 + h01 * p1 + h11 * dt * m1;
  }
  /* tangenta Catmull-Rom (diferență centrală cu pași inegali; la capete, diferență unilaterală) */
  function tangent(keys, i, field, c) {
    var n = keys.length, a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1);
    var dt = keys[b].t - keys[a].t;
    return dt > 0 ? (keys[b][field][c] - keys[a][field][c]) / dt : 0;
  }
  function catmull(keys, i, field, u) {
    var A = keys[i], B = keys[i + 1], dt = B.t - A.t, out = [0, 0, 0];
    for (var c = 0; c < 3; c++) out[c] = hermite(A[field][c], B[field][c], tangent(keys, i, field, c), tangent(keys, i + 1, field, c), u, dt);
    return out;
  }

  /* ---------------------------------------------------------------- sample */
  /* Camera la momentul t (t în afara traseului → prima / ultima tastă). Întoarce { eye, target, fov }. */
  function sample(keys, t, opts) {
    var v = validate(keys);
    if (!v.ok) throw new Error("walkcam: taste invalide (" + v.errors[0].code + " la " + v.errors[0].i + ")");
    var n = keys.length;
    if (n === 1 || t <= keys[0].t) return { eye: keys[0].eye.slice(), target: keys[0].target.slice(), fov: keys[0].fov };
    if (t >= keys[n - 1].t) { var L = keys[n - 1]; return { eye: L.eye.slice(), target: L.target.slice(), fov: L.fov }; }
    var i = 0;
    while (i < n - 2 && t >= keys[i + 1].t) i++;
    var A = keys[i], B = keys[i + 1];
    var u = (t - A.t) / (B.t - A.t);
    var mode = (A.ease || (opts && opts.ease) || "catmull");
    var eye, target;
    if (mode === "catmull") { eye = catmull(keys, i, "eye", u); target = catmull(keys, i, "target", u); }
    else { var w = mode === "linear" ? u : smoothstep(u); eye = lerp3(A.eye, B.eye, w); target = lerp3(A.target, B.target, w); }
    return { eye: eye, target: target, fov: lerp(A.fov, B.fov, mode === "linear" ? u : smoothstep(u)) };
  }

  /* Cadrele unei vizite: t = t0, t0+1/fps, … până la ultima tastă inclusiv (ultimul cadru cade exact pe ultima tastă). */
  function frames(keys, fps, opts) {
    var v = validate(keys);
    if (!v.ok) throw new Error("walkcam: taste invalide (" + v.errors[0].code + " la " + v.errors[0].i + ")");
    if (!isNum(fps) || fps <= 0) throw new Error("walkcam: fps invalid");
    var t0 = keys[0].t, t1 = keys[keys.length - 1].t, N = Math.max(1, Math.round((t1 - t0) * fps)), out = [];
    for (var f = 0; f <= N; f++) { var t = f === N ? t1 : t0 + f / fps; var s = sample(keys, t, opts); s.t = t; out.push(s); }
    return out;
  }

  /* ---------------------------------------------------------------- matrice (coloană-major, ca three.js) */
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function norm(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }

  /* view = lookAt(eye → target), sus = +Y (y în sus, ca în scenă); privire verticală → sus = −Z, ca să nu degenereze */
  function matView(eye, target, up) {
    var z = norm(sub(eye, target)), u = up || [0, 1, 0];
    if (Math.abs(dot(z, norm(u))) > 0.99999) u = [0, 0, -1];
    var x = norm(cross(u, z)), y = cross(z, x);
    return [x[0], y[0], z[0], 0,
            x[1], y[1], z[1], 0,
            x[2], y[2], z[2], 0,
            -dot(x, eye), -dot(y, eye), -dot(z, eye), 1];
  }
  /* proiecție perspectivă; fov vertical în grade, adâncime NDC −1..1 (WebGL) */
  function matProj(fovDeg, aspect, near, far) {
    var f = 1 / Math.tan(fovDeg * Math.PI / 360), nf = 1 / (near - far);
    return [f / aspect, 0, 0, 0,
            0, f, 0, 0,
            0, 0, (far + near) * nf, -1,
            0, 0, 2 * far * near * nf, 0];
  }
  function mul4(a, b) {   /* a·b, coloană-major */
    var o = new Array(16);
    for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) {
      var s = 0; for (var k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k];
      o[c * 4 + r] = s;
    }
    return o;
  }
  /* punct (mm) → NDC [x, y, z] cu matricea proj·view; w ≤ 0 → null (în spatele camerei) */
  function project(p, view, proj) {
    var m = mul4(proj, view), x = p[0], y = p[1], z = p[2];
    var X = m[0] * x + m[4] * y + m[8] * z + m[12], Y = m[1] * x + m[5] * y + m[9] * z + m[13];
    var Z = m[2] * x + m[6] * y + m[10] * z + m[14], W = m[3] * x + m[7] * y + m[11] * z + m[15];
    return W > 0 ? [X / W, Y / W, Z / W] : null;
  }

  /* ---------------------------------------------------------------- spre vizualizator */
  /* `cam` = {eye, target, fov?, near?, far?} (mm). Fără cam (null/undefined) → null: orbita rămâne neschimbată.
     Cu cam invalid → eroare (o vizită greșită nu trebuie să cadă în tăcere pe orbită). */
  function toViewer(cam) {
    if (cam == null) return null;
    var v = validateCam(cam);
    if (!v.ok) throw new Error("walkcam: cameră invalidă (" + v.errors[0].code + ")");
    var near = isNum(cam.near) && cam.near > 0 ? cam.near : NEAR_MM;
    var far = isNum(cam.far) && cam.far > near ? cam.far : FAR_MM;
    return { eye: cam.eye.slice(), target: cam.target.slice(), fov: cam.fov == null ? FOV_DEFAULT : cam.fov, near: near, far: far };
  }

  return {
    FOV_MIN: FOV_MIN, FOV_MAX: FOV_MAX, FOV_DEFAULT: FOV_DEFAULT, NEAR_MM: NEAR_MM, FAR_MM: FAR_MM,
    validate: validate, validateCam: validateCam, sample: sample, frames: frames, toViewer: toViewer,
    matView: matView, matProj: matProj, mul4: mul4, project: project, smoothstep: smoothstep
  };
});
