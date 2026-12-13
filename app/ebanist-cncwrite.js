/* ebanist-cncwrite.js — scriitor de fișiere de mașină din Modelul de Operații (pur, fără DOM). D-211 / S.2.
   NU e legat de interfață și NU trece prin `assertExportable` (D-44): e o bibliotecă de încercat în teste și în simulator.
   Scrie numai ce s-a văzut în fișiere reale (vezi Ebanist-CIX-Format-Observat-v1.md și Ebanist-TCN-Format-Observat-v1.md):
     • numai GĂURI (`type:"drill"`) pe fața 5 (fața mare de sus în Modelul de Operații) — `.cix` SIDE=0, `.tcn` fața 1;
     • tot restul (caneluri, găuri pe canturi/fața 6, buzunare) NU se scrie: ajunge în `skipped` cu motiv.
   Valori dedese din exemple, nu din documentație: gaură străpunsă = TTP=1 la `.cix` / #1001=1 și Z=−grosime la `.tcn`.
   Rotunjire la 0,1 mm numai aici, la emitere (regula folderului). Determinist: aceeași piesă → același text.
   toCix(piece), toTcn(piece) → { text, written, skipped:[{id,why}], warnings:[string] }                                         */
(function (root) {
"use strict";
function r1(v) { return Math.round(v * 10) / 10; }
function f(v) { var s = String(r1(v)); return s === "-0" ? "0" : s; }
function split(piece) {
  var w = [], sk = [];
  (piece.operations || []).forEach(function (o) {
    if (o.type === "drill" && o.face === 5 && isFinite(o.x) && isFinite(o.y) && isFinite(o.dia) && isFinite(o.depth)) w.push(o);
    else sk.push({ id: o.id || null, why: o.type !== "drill" ? "operație „" + o.type + "” nescrisă (format neobservat)" : "gaură pe fața " + o.face + " nescrisă (doar fața 5)" });
  });
  return { w: w, sk: sk };
}
function valid(piece) { return piece && isFinite(piece.length) && isFinite(piece.width) && isFinite(piece.thickness); }
function depthOf(o, piece) { return o.through ? piece.thickness : o.depth; }
var DEDUCED = "străpungere dedusă din exemple (TTP=1 / #1001=1), neconfirmată în documentația producătorului";

function toCix(piece) {
  if (!valid(piece)) return { text: "", written: 0, skipped: [], warnings: ["piesă fără dimensiuni"] };
  var s = split(piece), t = "", warnings = [], th = false;
  t += "BEGIN ID CID3\n\tREL= 5.0\nEND ID\n\nBEGIN MAINDATA\n\tLPX=" + f(piece.length) + "\n\tLPY=" + f(piece.width) + "\n\tLPZ=" + f(piece.thickness) + "\n\tORLST=\"1\"\nEND MAINDATA\n\nBEGIN VB\n\tVBLINE=\"\"\nEND VB\n\n";
  s.w.forEach(function (o) {
    if (o.through) th = true;
    t += "BEGIN MACRO\n\tNAME=BG\n\tPARAM,NAME=SIDE,VALUE=0\n\tPARAM,NAME=X,VALUE=" + f(o.x) + "\n\tPARAM,NAME=Y,VALUE=" + f(o.y) + "\n\tPARAM,NAME=Z,VALUE=0\n\tPARAM,NAME=DP,VALUE=" + f(depthOf(o, piece)) +
         "\n\tPARAM,NAME=DIA,VALUE=" + f(o.dia) + "\n\tPARAM,NAME=RTY,VALUE=rpNO\n\tPARAM,NAME=AZ,VALUE=0\n\tPARAM,NAME=AR,VALUE=0\n\tPARAM,NAME=CKA,VALUE=azrNO\n\tPARAM,NAME=TTP,VALUE=" + (o.through ? 1 : 0) +
         "\n\tPARAM,NAME=TCL,VALUE=0\n\tPARAM,NAME=LAY,VALUE=\"Drilling\"\nEND MACRO\n\n";
  });
  if (th) warnings.push(DEDUCED);
  if (s.sk.length) warnings.push(s.sk.length + " operații nescrise");
  return { text: t, written: s.w.length, skipped: s.sk, warnings: warnings };
}

/* Din PLAN (ebanist-cncplan.js): găuri + traseele frezelor, în ordinea programului. Scrie numai forme văzute în cele 70 de `.cix` PolyBoard:
   BG SIDE=0; ROUT cu SIDE=0, Z=0, THR=NO, TTP=103, TCL=1, DP, strat „Groove”/„Inner Tooling”, apoi START_POINT / LINE_EP / ENDPATH.
   Alegeri ale noastre (neobservate ca atare, de verificat pe Rover): traseul e al AXEI sculei (CRC=0, TIN/TOU=0, DIA = scula din plan), deci nu depindem
   de sensul compensării; contururile de nesting au stratul „Outline” (numele stratului e text liber); trecerea prin material = DP = grosime + 0,8 cu THR=NO.
   NU se scriu: fața 6, găuri/lamele pe canturi (SIDE 1–4 neobservat), scule lipsă din profil. */
var LAYER = { slot: "Groove", groove: "Groove", gola: "Groove", cutout: "Inner Tooling", inner: "Inner Tooling", file: "Inner Tooling", contour: "Outline" };
/* opts (ambele implicit false = comportamentul de dinainte):
   • face6 — operațiile fazei 2 (fața 6, după întoarcere) se scriu într-un AL DOILEA program `text6`, tot cu SIDE=0 (formă observată), pe piesa întoarsă;
     axa de întoarcere (Y → W−Y) e convenția planificatorului, nu a mașinii; programul 2 nu e legat de primul decât prin nume;
   • edges — găuri pe cant ca `BG` cu SIDE=1..4 (fața din Modelul de Operații): IPOTEZĂ; valorile SIDE 1–4, sensul X/Y/Z și Z față de fața de jos nu apar în niciun fișier văzut. */
function toCixPlan(S, opts) {
  opts = opts || {};
  if (!S || !S.ok || !S.panel) return { text: "", written: 0, skipped: [], warnings: ["plan fără piesă"] };
  var P = S.panel, t = "", w = 0, sk = [], warnings = [], th = false, outline = false, t6 = "", w6 = 0, edgeW = 0;
  var HDR = "BEGIN ID CID3\n\tREL= 5.0\nEND ID\n\nBEGIN MAINDATA\n\tLPX=" + f(P.L) + "\n\tLPY=" + f(P.W) + "\n\tLPZ=" + f(P.T) + "\n\tORLST=\"1\"\nEND MAINDATA\n\nBEGIN VB\n\tVBLINE=\"\"\nEND VB\n\n";
  t = HDR;
  (S.jobs || []).forEach(function (j) {
    var id = "op" + j.op, to6 = false, b = "", fl = function () { if (to6) { t6 += b; w6++; } else { t += b; w++; } };
    if (j.missing) { sk.push({ id: id, why: "fără sculă în profil" }); return; }
    if (j.setup !== 1) {
      if (!opts.face6) { sk.push({ id: id, why: "fața 6 (după întoarcere) nescrisă" }); return; }
      if (j.kind === "ebore" || j.kind === "eslot") { sk.push({ id: id, why: "operație pe cant nescrisă (SIDE 1–4 neobservat)" }); return; }
      to6 = true; if (!t6) t6 = HDR;
    }
    if (j.kind === "ebore" && opts.edges && j.face >= 1 && j.face <= 4 && j.setup === 1) {
      b += "BEGIN MACRO\n\tNAME=BG\n\tPARAM,NAME=SIDE,VALUE=" + j.face + "\n\tPARAM,NAME=X,VALUE=" + f(j.mouth[0]) + "\n\tPARAM,NAME=Y,VALUE=" + f(j.mouth[1]) + "\n\tPARAM,NAME=Z,VALUE=" + f(j.z + P.T) + "\n\tPARAM,NAME=DP,VALUE=" + f(j.depth) +
           "\n\tPARAM,NAME=DIA,VALUE=" + f(j.dia) + "\n\tPARAM,NAME=RTY,VALUE=rpNO\n\tPARAM,NAME=AZ,VALUE=0\n\tPARAM,NAME=AR,VALUE=0\n\tPARAM,NAME=CKA,VALUE=azrNO\n\tPARAM,NAME=TTP,VALUE=0\n\tPARAM,NAME=TCL,VALUE=0\n\tPARAM,NAME=LAY,VALUE=\"Drilling\"\nEND MACRO\n\n";
      edgeW++; fl(); return;
    }
    if (j.kind === "ebore" || j.kind === "eslot") { sk.push({ id: id, why: "operație pe cant nescrisă (SIDE 1–4 neobservat)" }); return; }
    if (j.kind === "bore") {
      if (j.through) th = true;
      b += "BEGIN MACRO\n\tNAME=BG\n\tPARAM,NAME=SIDE,VALUE=0\n\tPARAM,NAME=X,VALUE=" + f(j.x) + "\n\tPARAM,NAME=Y,VALUE=" + f(j.y) + "\n\tPARAM,NAME=Z,VALUE=0\n\tPARAM,NAME=DP,VALUE=" + f(j.through ? P.T : j.depth) +
           "\n\tPARAM,NAME=DIA,VALUE=" + f(j.dia) + "\n\tPARAM,NAME=RTY,VALUE=rpNO\n\tPARAM,NAME=AZ,VALUE=0\n\tPARAM,NAME=AR,VALUE=0\n\tPARAM,NAME=CKA,VALUE=azrNO\n\tPARAM,NAME=TTP,VALUE=" + (j.through ? 1 : 0) +
           "\n\tPARAM,NAME=TCL,VALUE=0\n\tPARAM,NAME=LAY,VALUE=\"Drilling\"\nEND MACRO\n\n";
      fl(); return;
    }
    if (j.kind === "route" && j.strokes) {
      var lay = LAYER[j.label] || "Inner Tooling"; if (lay === "Outline") outline = true;
      j.strokes.forEach(function (pts) {
        if (!pts || pts.length < 2) return;
        b += "BEGIN MACRO\n\tNAME=ROUT\n\tPARAM,NAME=SIDE,VALUE=0\n\tPARAM,NAME=Z,VALUE=0\n\tPARAM,NAME=DP,VALUE=" + f(j.depth) + "\n\tPARAM,NAME=ZS,VALUE=0\n\tPARAM,NAME=ZE,VALUE=0\n\tPARAM,NAME=THR,VALUE=NO\n\tPARAM,NAME=TTP,VALUE=103\n\tPARAM,NAME=TCL,VALUE=1\n\tPARAM,NAME=CRC,VALUE=0\n\tPARAM,NAME=TIN,VALUE=0\n\tPARAM,NAME=AIN,VALUE=0\n\tPARAM,NAME=TOU,VALUE=0\n\tPARAM,NAME=AOU,VALUE=0\n\tPARAM,NAME=DIA,VALUE=" + f(j.toolDia) + "\n\tPARAM,NAME=LAY,VALUE=\"" + lay + "\"\nEND MACRO\n\n";
        b += "BEGIN MACRO\n\tNAME=START_POINT\n\tPARAM,NAME=X,VALUE=" + f(pts[0][0]) + "\n\tPARAM,NAME=Y,VALUE=" + f(pts[0][1]) + "\n\tPARAM,NAME=Z,VALUE=0\nEND MACRO\n\n";
        for (var i = 1; i < pts.length; i++) b += "BEGIN MACRO\n\tNAME=LINE_EP\n\tPARAM,NAME=XE,VALUE=" + f(pts[i][0]) + "\n\tPARAM,NAME=YE,VALUE=" + f(pts[i][1]) + "\n\tPARAM,NAME=ZS,VALUE=0\n\tPARAM,NAME=ZE,VALUE=0\nEND MACRO\n\n";
        b += "BEGIN MACRO\n\tNAME=ENDPATH\nEND MACRO\n\n";
      });
      if (j.through) th = true;
      fl(); return;
    }
    sk.push({ id: id, why: "operație „" + j.kind + "” nescrisă" });
  });
  warnings.push("traseele sunt ale axei sculei (CRC=0), cu DIA din profilul mașinii; neverificat pe mașină");
  if (th) warnings.push(DEDUCED);
  if (outline) warnings.push("stratul „Outline” pentru conturul pieselor e ales de noi (neobservat în fișiere reale)");
  if (S.jobs.some(function (j) { return j.tabs > 0; })) warnings.push("punțile (tabs) NU sunt scrise: conturul din .cix e continuu pe toată grosimea, piesele se desprind; fixează-le sau taie cu punțile din programul postprocesorului");
  if (edgeW) warnings.push("IPOTEZĂ: " + edgeW + " găuri pe cant scrise ca BG cu SIDE 1–4 (X/Y = gura găurii pe cant, Z = înălțimea de la fața de jos); convenția nu apare în niciun fișier văzut — de confruntat cu un fișier real înainte de mașină");
  if (w6) warnings.push("fața 6: " + w6 + " operații în programul al doilea (`text6`), SIDE=0 pe piesa întoarsă; axa de întoarcere (Y → W−Y) e a planificatorului, neconfirmată pe mașină");
  if (sk.length) warnings.push(sk.length + " operații nescrise");
  return { text: t, written: w, text6: w6 ? t6 : "", written6: w6, skipped: sk, warnings: warnings };
}

function toTcn(piece) {
  if (!valid(piece)) return { text: "", written: 0, skipped: [], warnings: ["piesă fără dimensiuni"] };
  var s = split(piece), warnings = [], th = false, i = 0;
  var t = "TPA\\ALBATROS\\EDICAD\\02.00:4:r0w0h0\r\n$=[part=" + String(piece.role || "piesa").replace(/[\r\n\]]/g, " ") + "]\r\n::SIDE=1;\r\n::UNm DL=" + f(piece.length) + " DH=" + f(piece.width) + " DS=" + f(piece.thickness) +
          "\r\nEXE{\r\n#0=0\r\n#1=0\r\n#2=0\r\n#3=0\r\n#4=0\r\n}EXE\r\nSIDE#1{\r\n";
  s.w.forEach(function (o) {
    if (o.through) th = true;
    t += "W#81{ ::WTp WS=" + (++i) + " #8015=0 #201=1 #203=1 #1=" + f(o.x) + " #2=" + f(o.y) + " #3=-" + f(depthOf(o, piece)) + " #1002=" + f(o.dia) + " #1001=" + (o.through ? 1 : 0) + " }W\r\n";
  });
  t += "}SIDE\r\n";
  if (th) warnings.push(DEDUCED);
  if (s.sk.length) warnings.push(s.sk.length + " operații nescrise");
  return { text: t, written: s.w.length, skipped: s.sk, warnings: warnings };
}

root.EBCncWrite = { toCix: toCix, toTcn: toTcn, toCixPlan: toCixPlan };
})(typeof globalThis !== "undefined" ? globalThis : this);
