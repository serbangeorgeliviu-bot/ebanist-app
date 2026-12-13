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

root.EBCncWrite = { toCix: toCix, toTcn: toTcn };
})(typeof globalThis !== "undefined" ? globalThis : this);
