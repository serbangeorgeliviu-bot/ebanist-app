/* ebanist-sync.js — deciziile de sincronizare a unui proiect între dispozitive (pur, fără DOM și fără rețea; 5.81.0).
   Aceeași regulă ca până acum (câștigă updated_at-ul mai recent), cu o schimbare: când ambele părți s-au schimbat de la ultima sincronizare,
   versiunea locală NU se suprascrie în tăcere: rămâne ca o copie de conflict, iar cea de pe server se aplică (nimic nu se pierde, D-39). */
(function (root) {
  "use strict";
  var t = function (s) { var d = new Date(s || 0).getTime(); return isNaN(d) ? 0 : d; };
  var same = function (a, b) { return JSON.stringify(a) === JSON.stringify(b); };

  /* trimiterea unui proiect: `snap` = JSON-ul local de acum, `meta` = ce știm de la ultima sincronizare a lui, `remote` = rândul de pe server sau null.
     noop: nimic de trimis · push: se urcă · conflict: și serverul s-a schimbat de la ultima sincronizare, cu local schimbat */
  function decidePush(o) {
    var meta = o.meta || {}, remote = o.remote;
    if (meta.lastSyncedSnapshot === o.snap) return "noop";
    if (remote && meta.lastRemoteUpdatedAt && remote.updated_at !== meta.lastRemoteUpdatedAt && t(remote.updated_at) > t(meta.updatedAt)) {
      return remote.data && same(remote.data, JSON.parse(o.snap)) ? "same" : "conflict";
    }
    return "push";
  }

  /* aducerea unui rând de pe server: `local` = proiectul de aici sau null, `meta` = metadatele lui sau undefined, `remote` = {updated_at, data}
     noop · pull (se preia) · same (conținut identic: se notează doar metadatele) · conflict (și local s-a schimbat de la ultima sincronizare) */
  function decidePull(o) {
    var meta = o.meta, remote = o.remote, local = o.local;
    var newer = !meta || t(remote.updated_at) > t(meta.lastRemoteUpdatedAt);
    if (!newer) return "noop";
    if (!local) return "pull";
    if (same(local, remote.data)) return "same";
    var changed = !meta || JSON.stringify(local) !== meta.lastSyncedSnapshot;
    return changed ? "conflict" : "pull";
  }

  /* rândurile de pe server care merită descărcate: nu sunt în coada de ștergeri și sunt mai noi decât ce știm (listă ușoară: id + updated_at) */
  function needed(list, metaById, deleted) {
    var del = {}; (deleted || []).forEach(function (i) { del[i] = 1; });
    return (list || []).filter(function (r) { var m = metaById[r.id]; return r && r.id && !del[r.id] && (!m || t(r.updated_at) > t(m.lastRemoteUpdatedAt)); })
      .map(function (r) { return r.id; });
  }

  /* copia de conflict: același proiect, alt id, numele cu sufixul dat; fără istoric de sincronizare */
  function conflictCopy(local, id, suffix) {
    var c = JSON.parse(JSON.stringify(local));
    c.id = id; c.name = String(local.name || "") + " (" + suffix + ")";
    return c;
  }

  /* proiecte șterse pe alt dispozitiv: ce se scoate de aici. Se scoate numai un proiect sincronizat înainte (are metadate), absent acum de pe server
     și NEmodificat local de la ultima sincronizare (altfel rămâne și se urcă din nou: munca ta nu se pierde). Plase de siguranță, fiindcă „absent" poate
     însemna și o listă goală din cauza unei sesiuni expirate: lista goală sau plină până la limita paginii nu șterge nimic, iar dacă s-ar scoate mai mult de
     jumătate din proiectele sincronizate (minimum 2) se presupune o greșeală și nu se șterge nimic. */
  var PAGE = 1000;
  function remoteDeletions(o) {
    var list = o.list, projects = o.projects || [], meta = o.metaById || {};
    if (!Array.isArray(list) || list.length === 0 || list.length >= PAGE) return [];
    var onServer = {}; list.forEach(function (r) { if (r && r.id) onServer[r.id] = 1; });
    var del = {}; (o.deleted || []).forEach(function (i) { del[i] = 1; });
    var synced = projects.filter(function (p) { return meta[p.id] && meta[p.id].lastSyncedSnapshot && !meta[p.id].denied; });
    var gone = synced.filter(function (p) { return !onServer[p.id] && !del[p.id] && JSON.stringify(p) === meta[p.id].lastSyncedSnapshot; })
      .map(function (p) { return p.id; });
    return gone.length > Math.max(2, Math.floor(synced.length / 2)) ? [] : gone;
  }

  /* două file ale aceleiași aplicații (D-320): `base` = ultima stare comună, `ours` = fila asta, `theirs` = ce a salvat cealaltă.
     Pe proiect: schimbat numai acolo → se ia; schimbat numai aici → rămâne; schimbat în amândouă → rămâne al nostru, al lor vine ca o copie
     (`copy(p)`). Șters acolo și neatins aici → pleacă; șters aici, dar schimbat acolo → revine. Setările, la fel, pe cheie.
     Obiectele neatinse rămân ACELEAȘI (ecranele deschise țin referințe la ele). Limba și proiectul activ sunt ale filei. */
  function mergeTabs(base, ours, theirs, copy) {
    var J = JSON.stringify, by = function (a) { var m = {}; (a || []).forEach(function (p) { if (p && p.id) m[p.id] = p; }); return m; };
    var B = by(base.projects), O = by(ours.projects), T = by(theirs.projects), out = [], copies = [], changed = false;
    var add = (theirs.projects || []).filter(function (p) { return p && p.id && !O[p.id] && (!B[p.id] || J(B[p.id]) !== J(p)); });
    (ours.projects || []).forEach(function (p) {
      var b = B[p.id], th = T[p.id], jo = J(p), jb = b ? J(b) : null;
      if (!th) { if (b && jb === jo) { changed = true; return; } out.push(p); return; }
      var jt = J(th);
      if (jt === jo || jt === jb) { out.push(p); return; }
      changed = true;
      if (jo === jb) { out.push(th); return; }
      var c = copy(th); copies.push(c); out.push(p, c);
    });
    if (add.length) { changed = true; out = add.concat(out); }
    var pick = function (b, o, th, skip) {
      var set = {};
      Object.keys(th || {}).forEach(function (k) { if (skip[k]) return; var jt = J(th[k]), jb = J((b || {})[k]), jo = J((o || {})[k]); if (jt !== jo && jt !== jb && jo === jb) set[k] = th[k]; });
      return set;
    };
    var set = pick(base, ours, theirs, { projects: 1, settings: 1, activeId: 1, lang: 1 }), st = pick(base.settings, ours.settings, theirs.settings, {});
    if (Object.keys(st).length) set.settings = Object.assign({}, ours.settings, st);
    return { projects: out, set: set, copies: copies, changed: changed || Object.keys(set).length > 0 };
  }

  root.EBSync = { mergeTabs: mergeTabs, decidePush: decidePush, decidePull: decidePull, needed: needed, conflictCopy: conflictCopy, remoteDeletions: remoteDeletions };
})(typeof globalThis !== "undefined" ? globalThis : this);
