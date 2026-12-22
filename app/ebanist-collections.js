/* Ebanist — COLECȚII DE PROIECTE (D-266): proiect mare → foldere (câte unul pe cameră) → proiectele camerelor. PUR: fără DOM, fără stare, fără localStorage.
 *
 * Doar ORGANIZARE. Geometria, distinta, devizul și documentele unui proiect nu știu de colecție: un proiect din colecție se deschide și se calculează exact ca unul obișnuit.
 *
 * MODELUL (câmpuri pe proiect, nu obiecte în `state`; un proiect fără ele = ca înainte):
 *   p.coll   = { id, name }              colecția (proiectul mare) din care face parte
 *   p.folder = { id, name, ord }         folderul din colecție (numai împreună cu `coll`); `ord` = ordinea în care se arată (ordinea turului la demo)
 * Colecțiile și folderele NU au înregistrare proprie: ele rezultă din proiectele care le poartă. De aceea supraviețuiesc singure backup-ului (proiectele se salvează întregi),
 * sincronizării și partajării, fără să atingă `EBBackup.build`/`doRestore` (D-111), și un folder rămas fără proiecte dispare (nu rămâne un container gol de care nu mai are cine să țină cont).
 *
 *   EBColl.collOf(p) / folderOf(p)          → { id, name[, ord] } sau null (câmp stricat = null)
 *   EBColl.group(projects)                  → { items:[ {type:"proj", p} | {type:"coll", id, name, loose:[p], folders:[{id,name,ord,projects:[p]}], projects:[p]} ] }
 *                                              în ordinea listei: colecția stă la locul primului ei proiect; proiectele fără colecție rămân cum erau
 *   EBColl.summary(coll, pcsOf)             → { rooms, projects, pieces } (pcsOf(p) = numărul de piese; dat de aplicație, ca să nu depindă de calcul aici)
 *   EBColl.moveTo(projects, p, dest, o)     → pune proiectul în colecție/folder; dest = { coll:{id?,name}|null, folder:{id?,name}|null }; o.uid = generator de id
 *   EBColl.removeFrom(p)                    → scoate proiectul din colecție (și din folder)
 *   EBColl.renameColl(projects, id, name)   → redenumește colecția pe toate proiectele ei; renameFolder(projects, collId, folderId, name) la fel
 *   EBColl.ungroup(projects, collId)        → toate proiectele colecției ies, nu se șterge niciunul
 *   EBColl.newCollection(projects, name, ids, o) / newFolder(projects, collId, name, ids, o) → creează din proiecte alese (un container gol nu există)
 *   EBColl.names(projects)                  → { colls:[{id,name}], folders:{collId:[{id,name}]} } pentru selectoare
 *   EBColl.clean(p)                         → normalizează câmpurile (la intrare din afară): strică ⇒ șterse, `folder` fără `coll` ⇒ șters
 *
 * LIMITA GRATUITĂ (D-55): nu se atinge aici. O copie demo își păstrează steagul `showcase` oricât s-ar muta între foldere (reorganizarea nu schimbă exemplul);
 * steagul cade numai la redenumire/duplicare, ca la orice demo (aplicația). */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.EBColl = factory();
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";
  var MAXN = 80;

  function str(s) { return String(s == null ? "" : s).replace(/[\u0000-\u001F\u007F\u202A-\u202E\u2066-\u2069]/g, " ").replace(/\s+/g, " ").trim().slice(0, MAXN); }
  function isObj(o) { return !!o && typeof o === "object" && !Array.isArray(o); }
  function idOk(s) { return typeof s === "string" && /^[A-Za-z0-9_-]{1,64}$/.test(s); }
  function slug(name) {
    var s = String(name == null ? "" : name).normalize ? String(name).normalize("NFKD").replace(/[\u0300-\u036f]/g, "") : String(name);
    s = s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);
    return s;
  }

  function collOf(p) {
    var c = p && p.coll;
    if (!isObj(c) || !idOk(c.id)) return null;
    var name = str(c.name); if (!name) return null;
    return { id: c.id, name: name };
  }
  function folderOf(p) {
    if (!collOf(p)) return null;
    var f = p.folder;
    if (!isObj(f) || !idOk(f.id)) return null;
    var name = str(f.name); if (!name) return null;
    var ord = typeof f.ord === "number" && isFinite(f.ord) ? f.ord : 1e6;
    return { id: f.id, name: name, ord: ord };
  }

  function clean(p) {
    if (!p || typeof p !== "object") return p;
    var c = collOf(p);
    if (!c) { delete p.coll; delete p.folder; return p; }
    p.coll = c;
    var f = folderOf(p);
    if (f) p.folder = { id: f.id, name: f.name, ord: f.ord }; else delete p.folder;
    return p;
  }

  function byOrd(a, b) { return a.ord - b.ord || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0); }

  function group(projects) {
    var items = [], byId = {};
    (projects || []).forEach(function (p) {
      var c = collOf(p);
      if (!c) { items.push({ type: "proj", p: p }); return; }
      var g = byId[c.id];
      if (!g) { g = byId[c.id] = { type: "coll", id: c.id, name: c.name, loose: [], folders: [], projects: [] }; items.push(g); }
      g.projects.push(p);
      var f = folderOf(p);
      if (!f) { g.loose.push(p); return; }
      var fo = null; for (var i = 0; i < g.folders.length; i++) if (g.folders[i].id === f.id) { fo = g.folders[i]; break; }
      if (!fo) { fo = { id: f.id, name: f.name, ord: f.ord, projects: [] }; g.folders.push(fo); }
      fo.projects.push(p);
    });
    items.forEach(function (g) { if (g.type === "coll") g.folders.sort(byOrd); });
    return { items: items };
  }

  function summary(coll, pcsOf) {
    var pieces = 0;
    (coll.projects || []).forEach(function (p) { pieces += (pcsOf ? +pcsOf(p) : 0) || 0; });
    return { rooms: (coll.folders || []).length || (coll.projects || []).length, projects: (coll.projects || []).length, pieces: pieces };
  }

  function collections(projects) {
    var seen = {}, out = [];
    (projects || []).forEach(function (p) { var c = collOf(p); if (c && !seen[c.id]) { seen[c.id] = 1; out.push(c); } });
    return out;
  }
  function foldersOf(projects, collId) {
    var seen = {}, out = [];
    (projects || []).forEach(function (p) {
      var c = collOf(p), f = folderOf(p);
      if (c && c.id === collId && f && !seen[f.id]) { seen[f.id] = 1; out.push(f); }
    });
    return out.sort(byOrd);
  }
  function names(projects) {
    var o = { colls: collections(projects), folders: {} };
    o.colls.forEach(function (c) { o.folders[c.id] = foldersOf(projects, c.id).map(function (f) { return { id: f.id, name: f.name }; }); });
    return o;
  }

  function mkId(prefix, name, taken, o) {
    var base = prefix + (slug(name) ? "-" + slug(name) : ""), id = base, n = 2;
    while (taken[id]) id = base + "-" + (n++);
    if (o && typeof o.uid === "function" && !slug(name)) { id = prefix + "-" + String(o.uid()).replace(/[^A-Za-z0-9_-]/g, "").slice(0, 24); }
    return id;
  }

  /* destinația: colecție existentă (id) sau nouă (name); folder existent (id) sau nou (name) în acea colecție.
   * Un nume deja folosit în colecție duce la folderul existent (nu dublează). Întoarce { ok, reason? }. */
  function moveTo(projects, p, dest, o) {
    dest = dest || {};
    if (!p) return { ok: false, reason: "noproject" };
    if (!dest.coll) { removeFrom(p); return { ok: true }; }
    var coll = null;
    if (dest.coll.id) { var cs = collections(projects); for (var i = 0; i < cs.length; i++) if (cs[i].id === dest.coll.id) coll = cs[i]; }
    if (!coll) {
      var cn = str(dest.coll.name); if (!cn) return { ok: false, reason: "name" };
      var cs2 = collections(projects), byName = null;
      cs2.forEach(function (c) { if (c.name.toLowerCase() === cn.toLowerCase()) byName = c; });
      if (byName) coll = byName;
      else { var taken = {}; cs2.forEach(function (c) { taken[c.id] = 1; }); coll = { id: mkId("c", cn, taken, o), name: cn }; }
    }
    var folder = null;
    if (dest.folder) {
      var fl = foldersOf(projects, coll.id), fname = str(dest.folder.name);
      if (dest.folder.id) fl.forEach(function (f) { if (f.id === dest.folder.id) folder = f; });
      if (!folder && fname) fl.forEach(function (f) { if (f.name.toLowerCase() === fname.toLowerCase()) folder = f; });
      if (!folder) {
        if (!fname) return { ok: false, reason: "name" };
        var ft = {}, mx = 0; fl.forEach(function (f) { ft[f.id] = 1; if (f.ord < 1e6 && f.ord > mx) mx = f.ord; });
        folder = { id: mkId("f", fname, ft, o), name: fname, ord: mx + 1 };
      }
    }
    p.coll = { id: coll.id, name: coll.name };
    if (folder) p.folder = { id: folder.id, name: folder.name, ord: folder.ord }; else delete p.folder;
    return { ok: true };
  }

  function removeFrom(p) { if (p) { delete p.coll; delete p.folder; } return p; }

  function renameColl(projects, id, name) {
    var n = str(name); if (!n) return 0;
    var k = 0; (projects || []).forEach(function (p) { var c = collOf(p); if (c && c.id === id) { p.coll = { id: c.id, name: n }; k++; } });
    return k;
  }
  function renameFolder(projects, collId, folderId, name) {
    var n = str(name); if (!n) return 0;
    var k = 0;
    (projects || []).forEach(function (p) {
      var c = collOf(p), f = folderOf(p);
      if (c && f && c.id === collId && f.id === folderId) { p.folder = { id: f.id, name: n, ord: f.ord }; k++; }
    });
    return k;
  }
  function ungroup(projects, collId) {
    var k = 0; (projects || []).forEach(function (p) { var c = collOf(p); if (c && c.id === collId) { removeFrom(p); k++; } });
    return k;
  }

  /* colecție nouă din proiecte alese (id-urile proiectelor); fără niciun proiect nu se creează nimic */
  function newCollection(projects, name, ids, o) {
    var picked = (projects || []).filter(function (p) { return (ids || []).indexOf(p.id) >= 0; });
    if (!picked.length) return { ok: false, reason: "empty" };
    var n = str(name); if (!n) return { ok: false, reason: "name" };
    var r = null;
    picked.forEach(function (p, i) { var x = moveTo(projects, p, { coll: i === 0 ? { name: n } : { id: collOf(picked[0]).id, name: n } }, o); if (!x.ok) r = x; });
    return r || { ok: true, id: collOf(picked[0]).id };
  }
  /* folder nou în colecție din proiecte alese (trebuie să fie ale colecției) */
  function newFolder(projects, collId, name, ids, o) {
    var coll = null; collections(projects).forEach(function (c) { if (c.id === collId) coll = c; });
    if (!coll) return { ok: false, reason: "nocoll" };
    var picked = (projects || []).filter(function (p) { var c = collOf(p); return c && c.id === collId && (ids || []).indexOf(p.id) >= 0; });
    if (!picked.length) return { ok: false, reason: "empty" };
    var n = str(name); if (!n) return { ok: false, reason: "name" };
    var r = null;
    picked.forEach(function (p) { var x = moveTo(projects, p, { coll: { id: collId }, folder: { name: n } }, o); if (!x.ok) r = x; });
    return r || { ok: true };
  }

  return { collOf: collOf, folderOf: folderOf, clean: clean, group: group, summary: summary, collections: collections, foldersOf: foldersOf, names: names,
    moveTo: moveTo, removeFrom: removeFrom, renameColl: renameColl, renameFolder: renameFolder, ungroup: ungroup, newCollection: newCollection, newFolder: newFolder, str: str, slug: slug };
});
