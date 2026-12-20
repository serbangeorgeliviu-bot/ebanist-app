/* ebanist-glassshelf.js — rafturile de sticlă ale vitrinei, geometrie și reguli PURE (D-258).
   ---------------------------------------------------------------------
   `cfg.shelfMat` = id-ul unei sticle din catalogul `materials-glass.json` (cele cu `uso:"ripiano"`). Rafturile din secțiunile de rafturi ale unei
   vitrine (`front:"vetro"`) se fac din sticlă în loc de panou: rânduri-accesoriu (se comandă la sticlar, nu se taie din placă, fără cant),
   sprijinite pe 4 suporți tip pin. Grosimea vine din catalog (nu se scrie aici); poziția pe înălțime e a rafturilor de panou, neschimbată.

     idOf(cfg)              → id-ul sticlei sau null (id necunoscut = null)
     blocker(o)             → motivul pentru care sticla NU se aplică (sau null)
     dims(secW, intD, play) → { lung, larg } mm întregi (în jos): lățimea ca la raftul mobil, adâncimea = adâncimea utilă − jocul din față/spate
     pins(nShelves)        → numărul de pini (4 pe raft)
   Toate cotele de aici (joc, pin) sunt estimări (`est`) până se măsoară pe o vitrină reală. */
(function (root) {
"use strict";

var IDS = ["vetro_chiaro_8", "vetro_fume_8"];
var DEPTH_GAP = { mm: 3, est: true };            // sticla stă cu 3 mm mai scurtă decât adâncimea utilă (dilatare, ușa)
var PIN = { perShelf: 4, d: 5, len: 16, est: true };   // pin Ø5 × 16 (accesoriu), câte 4 pe raft

function idOf(cfg) {
  var v = cfg && cfg.shelfMat;
  return typeof v === "string" && IDS.indexOf(v) >= 0 ? v : null;
}

/* de ce nu se aplică. Ordinea = prioritatea mesajului. Sticla stă pe pini: cere rafturi mobile, drepte, în vitrină. */
function blocker(o) {
  o = o || {};
  if (o.front !== "vetro") return "front";
  if (o.type && o.type !== "standard") return "type";
  if (o.fixed) return "fixed";
  if (o.tilt) return "tilt";
  if (o.ang) return "ang";
  if (o.layout) return "layout";
  return null;
}

function dims(secW, intD, play) {
  return { lung: Math.floor(secW - play), larg: Math.floor(intD - DEPTH_GAP.mm) };
}
function pins(n) { return n * PIN.perShelf; }

root.EBGlassShelf = { IDS: IDS, DEPTH_GAP: DEPTH_GAP, PIN: PIN, idOf: idOf, blocker: blocker, dims: dims, pins: pins };
})(typeof globalThis !== "undefined" ? globalThis : this);
