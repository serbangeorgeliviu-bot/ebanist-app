/* ebanist-partrev.js — eticheta e încă valabilă? (pur, fără DOM; 5.185.0, D-278)
   O etichetă arată piesa de la tipărire și nu se schimbă în tăcere (D-145, D-160). Aici se compară piesa din etichetă cu
   aceeași piesă din proiectul de pe dispozitiv, ca omul să afle ÎNAINTE de burghiu că desenul s-a mutat.
   - `sigPart(pc,row)`: semnătura piesei: cote, material, cant, contur, toate operațiile (0,1 mm). Fără note, id-uri, bucăți sau preț.
   - `snapSig(pieces)`: semnătura unei comenzi Atelier, din instantaneul ei; aceeași funcție pe instantaneul vechi și pe cel de acum.
   - `tail`/`parseTail`: coada codului QR al piesei `<proiect>.<semnătură>.<minute>.<rând>`, lipită după câmpul „omise": un cititor
     vechi citește `0.abc…` ca 0, deci codul nou se deschide și în aplicația veche.
   Ce nu se poate compara se spune („partial"); niciodată nu se declară „la fel" fără dovadă. */
(function (root) {
  "use strict";
  var r1 = function (v) { return Math.round(+v * 10) / 10 + 0; };
  var norm = function (s) { return String(s == null ? "" : s).replace(/[\r\n]+/g, " ").trim().slice(0, 80).trim(); };
  /* 53 de biți, deterministă */
  function hash(str) {
    var a = 0xdeadbeef, b = 0x41c6ce57, i, c;
    for (i = 0; i < str.length; i++) { c = str.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
    a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
    b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
    return 4294967296 * (2097151 & b) + (a >>> 0);
  }
  var h36 = function (str, n) { return (hash(str) % Math.pow(36, n)).toString(36); };
  /* JSON cu cheile ordonate (serverul le poate reordona), numere la 0,1 mm, fără câmpurile care nu sunt geometrie */
  var SKIP = { id: 1, note: 1, hw: 1, ver: 1 };
  function canon(v) {
    if (typeof v === "number") return String(r1(v));
    if (Array.isArray(v)) return "[" + v.map(canon).join(",") + "]";
    if (v && typeof v === "object") return "{" + Object.keys(v).filter(function (k) { return !SKIP[k] && k.charAt(0) !== "_" && v[k] !== undefined; }).sort().map(function (k) { return k + ":" + canon(v[k]); }).join(",") + "}";
    return JSON.stringify(v == null ? null : v);
  }
  /* operația → {prof, pos}: același profil în alt loc = gaură mutată; null = nu se poate scrie compact (contur, frezare) */
  function flat(o) {
    if (o.type === "drill" && isFinite(+o.dia) && isFinite(+o.depth)) {
      var e = o.face < 5, a = e ? o.u : o.x, b = e ? o.z : o.y;
      if (!isFinite(+a) || !isFinite(+b)) return null;
      return { prof: ["d", o.face, r1(o.dia), r1(o.depth), o.through ? 1 : 0].join(","), pos: [r1(a), r1(b)], face: +o.face, dia: r1(o.dia) };
    }
    if (o.type === "groove" && o.from && o.to && isFinite(+o.width) && isFinite(+o.depth))
      return { prof: ["g", o.face, r1(o.width), r1(o.depth)].join(","), pos: [r1(o.from.x), r1(o.from.y), r1(o.to.x), r1(o.to.y)], face: +o.face, dia: null };
    return null;
  }
  function split(pc) {
    var f = [], other = [];
    ((pc && pc.operations) || []).forEach(function (o) { var q = flat(o); if (q) f.push(q); else other.push(canon(o)); });
    return { f: f, other: other };
  }
  var key = function (q) { return q.prof + "@" + q.pos.join("/"); };
  function sigPart(pc, row) {
    row = row || {}; var s = split(pc);
    return h36([r1(pc.length), r1(pc.width), r1(pc.thickness), norm(row.materiale || row.material), norm(row.bordo),
      canon(pc.outline || null), canon(pc.cut || null), s.f.map(key).sort().join(";"), s.other.sort().join(";")].join("|"), 8);
  }
  function snapSig(pieces) {
    return hash((pieces || []).map(function (x) {
      return [norm(x.modulo), norm(x.elemento), +x.lung || 0, +x.larg || 0, x.pz, norm(x.material), norm(x.bordo), norm(x.note), x.part ? sigPart(x.part, x) : "-"].concat((x.parts || []).map(function (q) { return sigPart(q, x) + ":" + (q.copies || []).join(","); })).join("|");
    }).join("\n")).toString(36);
  }
  var pid = function (id) { return h36("p:" + String(id), 6); };
  function tail(o) { return [pid(o.id), o.sig, Math.floor(o.now / 60000).toString(36), (+o.ri || 0).toString(36)].join("."); }
  function parseTail(s) {
    var m = /^\d*\.([0-9a-z]{1,6})\.([0-9a-z]{1,8})\.([0-9a-z]{1,7})\.([0-9a-z]{1,4})$/.exec(String(s || ""));
    return m ? { pid: m[1], sig: m[2], at: parseInt(m[3], 36) * 60000, ri: parseInt(m[4], 36) } : null;
  }
  /* proiectul etichetei: după id (etichete noi), altfel după nume, numai dacă e unul singur; altfel null */
  function findProject(list, o) {
    list = list || [];
    if (o.id != null) return list.filter(function (p) { return p.id === o.id; })[0] || null;
    if (o.pid) return list.filter(function (p) { return pid(p.id) === o.pid; })[0] || null;
    var n = norm(o.name), c = n ? list.filter(function (p) { return norm(p.name) === n; }) : [];
    return c.length === 1 ? c[0] : null;
  }

  function diff(lab, cur, omitted) {
    var out = [], lp = lab.pc, cp = cur.pc, lr = lab.row, cr = cur.row;
    var a = [r1(lp.length), r1(lp.width), r1(lp.thickness)], b = [r1(cp.length), r1(cp.width), r1(cp.thickness)];
    if (a.join() !== b.join()) out.push({ k: "size", a: a, b: b });
    if (norm(lr.materiale) !== norm(cr.materiale)) out.push({ k: "mat", a: norm(lr.materiale), b: norm(cr.materiale) });
    if (norm(lr.bordo) !== norm(cr.bordo)) out.push({ k: "edge", a: norm(lr.bordo), b: norm(cr.bordo) });
    var L = split(lp), C = split(cp);
    /* codul spune câte operații a lăsat pe dinafară; dacă lipsesc găuri, poziția lor nu se poate compara una câte una */
    if (omitted > 0 && !L.f.length && C.f.length) return { changes: out, holes: false };
    var left = C.f.slice(), only = [];
    L.f.forEach(function (q) { var i = -1; left.some(function (z, j) { if (key(z) === key(q)) { i = j; return true; } return false; }); if (i >= 0) left.splice(i, 1); else only.push(q); });
    only.forEach(function (q) {
      var best = -1, bd = Infinity;
      left.forEach(function (z, j) { if (z.prof !== q.prof) return; var d = 0; z.pos.forEach(function (v, k) { d += Math.abs(v - q.pos[k]); }); if (d < bd) { bd = d; best = j; } });
      if (best >= 0) out.push({ k: "moved", face: q.face, dia: q.dia, a: q.pos, b: left.splice(best, 1)[0].pos });
      else out.push({ k: "gone", face: q.face, dia: q.dia, a: q.pos });
    });
    left.forEach(function (z) { out.push({ k: "added", face: z.face, dia: z.dia, b: z.pos }); });
    return { changes: out, holes: true, other: C.other.length };
  }

  /* `lab` = {pc,row,omitted,sig,ri}; `rows` = [{row,pc|null,ri}] din proiect → {state:"same"|"changed"|"gone"|"partial", changes} */
  function check(lab, rows) {
    var c = rows.filter(function (x) { return norm(x.row.modulo) === norm(lab.row.modulo) && norm(x.row.elemento) === norm(lab.row.elemento); });
    if (!c.length) return { state: "gone", changes: [] };
    var sig = lab.sig || null;
    if (sig && c.some(function (x) { return x.pc && sigPart(x.pc, x.row) === sig; })) return { state: "same", changes: [] };
    var res = c.map(function (x) {
      if (!x.pc || !lab.pc) {
        var s = function (u, v) { return [r1(u), r1(v)].sort(function (m, n) { return m - n; }).join(); };
        var L = lab.row.lung != null ? lab.row.lung : lab.pc && lab.pc.length, W = lab.row.larg != null ? lab.row.larg : lab.pc && lab.pc.width;
        return s(L, W) === s(x.row.lung, x.row.larg) ? { state: "partial", changes: [] } : { state: "changed", changes: [{ k: "size", a: [r1(L), r1(W)], b: [r1(x.row.lung), r1(x.row.larg)] }] };
      }
      var d = diff(lab, x, lab.omitted || 0);
      if (d.changes.length || sig) return { state: "changed", changes: d.changes };          /* semnătură diferită fără listă: contur, frezare sau găuri lăsate pe dinafară */
      return { state: d.holes && !(lab.omitted > 0) && !d.other ? "same" : "partial", changes: [] };
    });
    var same = res.filter(function (x) { return x.state === "same"; })[0]; if (same) return same;
    /* un rând poate avea mai multe piese fizice (ușa stângă și cea dreaptă): se arată cea mai apropiată de etichetă */
    var mine = c.map(function (x, j) { return j; }), one = c.every(function (x) { return x.ri === c[0].ri; });
    if (!one) mine = mine.filter(function (j) { return c[j].ri === lab.ri; });
    var far = function (r) { return r.changes.reduce(function (t, h) { return t + (h.k === "moved" ? h.a.reduce(function (d, v, i) { return d + Math.abs(v - h.b[i]); }, 0) : 1000); }, 0); };
    if (mine.length) return mine.map(function (j) { return res[j]; }).sort(function (u, v) { return (u.changes.length || 99) - (v.changes.length || 99) || far(u) - far(v); })[0];
    /* mai multe piese cu același nume și niciuna la fel: nu se ghicește care */
    return res.some(function (x) { return x.state === "partial"; }) ? { state: "partial", changes: [] } : { state: "changed", changes: [] };
  }

  /* câte feluri de piese fizice are rândul etichetei (ușa stângă și cea dreaptă au aceleași cote, dar alte găuri) */
  function twins(lab, rows) {
    var seen = {};
    rows.forEach(function (x) { if (x.pc && x.ri === lab.ri && norm(x.row.elemento) === norm(lab.row.elemento)) seen[sigPart(x.pc, x.row)] = 1; });
    return Object.keys(seen).length;
  }

  root.EBPartRev = { twins: twins, sigPart: sigPart, snapSig: snapSig, pid: pid, tail: tail, parseTail: parseTail, findProject: findProject, check: check, norm: norm };

  /* textele, 7 limbi */
  root.PARTREV_I18N = {
    ro: { pvTwin: "Rândul acesta are {n} piese cu găuri diferite, de exemplu laterala stângă și cea dreaptă. Aici vezi una singură: verifică partea înainte să găurești.", pvPick: "Rândul are piese cu găuri diferite. Alege bucata scrisă pe etichetă, de exemplu 2/2.", pvRowDone: "„Gata” se trece pentru tot rândul: {n} bucăți.", pvOldOrder: "Comanda e făcută înainte de fișele separate: lateralele, ușile și celelalte perechi au primit codul piesei (P). Creează comanda din nou ca să aibă și ele cod de comandă.", pvChanged: "Atenție: desenul s-a schimbat față de etichetă", pvChangedSub: "Mai jos e piesa veche, cea de pe etichetă. Verifică înainte să tai sau să găurești.", pvGone: "Piesa asta nu mai e în proiect", pvGoneSub: "A fost scoasă sau redenumită după tipărirea etichetei.", pvSame: "La fel ca în proiectul de pe acest dispozitiv", pvPartial: "Nu pot compara găurile cu proiectul", pvPartialSub: "Cotele, dacă nu scrie altfel, sunt aceleași. Verifică găurile în proiect.", pvNoProj: "Proiectul nu e pe acest dispozitiv: nu pot spune dacă desenul s-a schimbat.", pvAt: "Etichetă tipărită: {d}", pvSize: "Cote", pvMat: "Material", pvEdge: "Cant", pvMoved: "mutat", pvAdded: "nou", pvRemoved: "scos", pvGroove: "Canal", pvOther: "S-au schimbat operații care nu încap pe etichetă.", pvMore: "și încă {n}", pvUnver: "Comanda nu a putut fi comparată cu proiectul: etichetele deschid desenul de acum, nu comanda. Conectează-te la internet și în cont, apoi tipărește din nou." },
    en: { pvTwin: "This row has {n} parts with different drilling, such as a left and a right side. You see only one here: check the side before you drill.", pvPick: "The parts in this row have different drilling. Pick the one written on the label, for example 2/2.", pvRowDone: "“Done” covers the whole row: {n} pieces.", pvOldOrder: "This order was made before separate sheets: sides, doors and other pairs got the part code (P). Create the order again to give them order codes too.", pvChanged: "Careful: the drawing has changed since this label", pvChangedSub: "Below is the old part, as on the label. Check before you cut or drill.", pvGone: "This part is no longer in the project", pvGoneSub: "It was removed or renamed after the label was printed.", pvSame: "Matches the project on this device", pvPartial: "Can't compare the drilling with the project", pvPartialSub: "Sizes are the same unless stated. Check the drilling in the project.", pvNoProj: "The project is not on this device: I can't tell if the drawing has changed.", pvAt: "Label printed: {d}", pvSize: "Size", pvMat: "Material", pvEdge: "Edge", pvMoved: "moved", pvAdded: "new", pvRemoved: "removed", pvGroove: "Groove", pvOther: "Operations that don't fit on the label have changed.", pvMore: "and {n} more", pvUnver: "The order could not be compared with the project: the labels open the current drawing, not the order. Go online and sign in, then print again." },
    it: { pvTwin: "Questa riga ha {n} pezzi con fori diversi, per esempio fianco sinistro e destro. Qui ne vedi uno solo: controlla il lato prima di forare.", pvPick: "I pezzi di questa riga hanno fori diversi. Scegli quello scritto sull'etichetta, per esempio 2/2.", pvRowDone: "«Fatto» vale per tutta la riga: {n} pezzi.", pvOldOrder: "L'ordine è stato creato prima delle schede separate: fianchi, ante e altre coppie hanno ricevuto il codice del pezzo (P). Crea di nuovo l'ordine per avere anche per loro il codice d'ordine.", pvChanged: "Attenzione: il disegno è cambiato rispetto all'etichetta", pvChangedSub: "Sotto c'è il pezzo vecchio, quello dell'etichetta. Controlla prima di tagliare o forare.", pvGone: "Questo pezzo non è più nel progetto", pvGoneSub: "È stato tolto o rinominato dopo la stampa dell'etichetta.", pvSame: "Uguale al progetto su questo dispositivo", pvPartial: "Non posso confrontare i fori con il progetto", pvPartialSub: "Le misure sono le stesse, salvo dove indicato. Controlla i fori nel progetto.", pvNoProj: "Il progetto non è su questo dispositivo: non posso dire se il disegno è cambiato.", pvAt: "Etichetta stampata: {d}", pvSize: "Misure", pvMat: "Materiale", pvEdge: "Bordo", pvMoved: "spostato", pvAdded: "nuovo", pvRemoved: "tolto", pvGroove: "Canale", pvOther: "Sono cambiate lavorazioni che non stanno sull'etichetta.", pvMore: "e altri {n}", pvUnver: "Non è stato possibile confrontare l'ordine con il progetto: le etichette aprono il disegno attuale, non l'ordine. Collegati a internet e all'account, poi ristampa." },
    fr: { pvTwin: "Cette ligne a {n} pièces avec des perçages différents, par exemple côté gauche et côté droit. Une seule est affichée ici : vérifiez le côté avant de percer.", pvPick: "Les pièces de cette ligne ont des perçages différents. Choisissez celle indiquée sur l'étiquette, par exemple 2/2.", pvRowDone: "« Terminé » vaut pour toute la ligne : {n} pièces.", pvOldOrder: "Cette commande date d'avant les fiches séparées : côtés, portes et autres paires ont reçu le code de la pièce (P). Recréez la commande pour qu'ils aient aussi un code de commande.", pvChanged: "Attention : le dessin a changé depuis cette étiquette", pvChangedSub: "Ci-dessous, l'ancienne pièce, celle de l'étiquette. Vérifiez avant de couper ou de percer.", pvGone: "Cette pièce n'est plus dans le projet", pvGoneSub: "Elle a été retirée ou renommée après l'impression de l'étiquette.", pvSame: "Identique au projet sur cet appareil", pvPartial: "Impossible de comparer les perçages avec le projet", pvPartialSub: "Les cotes sont les mêmes, sauf indication contraire. Vérifiez les perçages dans le projet.", pvNoProj: "Le projet n'est pas sur cet appareil : impossible de dire si le dessin a changé.", pvAt: "Étiquette imprimée : {d}", pvSize: "Cotes", pvMat: "Matériau", pvEdge: "Chant", pvMoved: "déplacé", pvAdded: "nouveau", pvRemoved: "retiré", pvGroove: "Rainure", pvOther: "Des opérations qui ne tiennent pas sur l'étiquette ont changé.", pvMore: "et {n} de plus", pvUnver: "La commande n'a pas pu être comparée au projet : les étiquettes ouvrent le dessin actuel, pas la commande. Connectez-vous à Internet et à votre compte, puis réimprimez." },
    de: { pvTwin: "Diese Zeile hat {n} Teile mit unterschiedlichen Bohrungen, zum Beispiel linke und rechte Seite. Hier wird nur eines gezeigt: Seite vor dem Bohren prüfen.", pvPick: "Die Teile dieser Zeile haben unterschiedliche Bohrungen. Wählen Sie das Teil vom Etikett, zum Beispiel 2/2.", pvRowDone: "„Fertig“ gilt für die ganze Zeile: {n} Stück.", pvOldOrder: "Dieser Auftrag stammt aus der Zeit vor den getrennten Blättern: Seiten, Türen und andere Paare haben den Teilecode (P) erhalten. Legen Sie den Auftrag neu an, damit auch sie Auftragscodes bekommen.", pvChanged: "Achtung: Die Zeichnung hat sich seit diesem Etikett geändert", pvChangedSub: "Unten steht das alte Teil, wie auf dem Etikett. Vor dem Sägen oder Bohren prüfen.", pvGone: "Dieses Teil ist nicht mehr im Projekt", pvGoneSub: "Es wurde nach dem Druck des Etiketts entfernt oder umbenannt.", pvSame: "Stimmt mit dem Projekt auf diesem Gerät überein", pvPartial: "Bohrungen können nicht mit dem Projekt verglichen werden", pvPartialSub: "Die Maße sind gleich, sofern nicht anders angegeben. Bohrungen im Projekt prüfen.", pvNoProj: "Das Projekt ist nicht auf diesem Gerät: Ob sich die Zeichnung geändert hat, lässt sich nicht sagen.", pvAt: "Etikett gedruckt: {d}", pvSize: "Maße", pvMat: "Material", pvEdge: "Kante", pvMoved: "verschoben", pvAdded: "neu", pvRemoved: "entfernt", pvGroove: "Nut", pvOther: "Bearbeitungen, die nicht auf das Etikett passen, haben sich geändert.", pvMore: "und {n} weitere", pvUnver: "Der Auftrag konnte nicht mit dem Projekt verglichen werden: Die Etiketten öffnen die aktuelle Zeichnung, nicht den Auftrag. Online gehen, anmelden und erneut drucken." },
    pl: { pvTwin: "Ten wiersz ma {n} elementy z różnymi otworami, na przykład lewy i prawy bok. Tu widać tylko jeden: sprawdź stronę przed wierceniem.", pvPick: "Elementy w tym wierszu mają różne otwory. Wybierz ten zapisany na etykiecie, na przykład 2/2.", pvRowDone: "„Gotowe” dotyczy całego wiersza: {n} szt.", pvOldOrder: "To zamówienie powstało przed osobnymi kartami: boki, drzwi i inne pary dostały kod elementu (P). Utwórz zamówienie ponownie, aby one też miały kod zamówienia.", pvChanged: "Uwaga: rysunek zmienił się od wydruku tej etykiety", pvChangedSub: "Poniżej jest stary element, taki jak na etykiecie. Sprawdź przed cięciem lub wierceniem.", pvGone: "Tego elementu nie ma już w projekcie", pvGoneSub: "Usunięto go lub zmieniono mu nazwę po wydrukowaniu etykiety.", pvSame: "Zgodny z projektem na tym urządzeniu", pvPartial: "Nie mogę porównać otworów z projektem", pvPartialSub: "Wymiary są takie same, o ile nie podano inaczej. Sprawdź otwory w projekcie.", pvNoProj: "Projektu nie ma na tym urządzeniu: nie wiadomo, czy rysunek się zmienił.", pvAt: "Etykieta wydrukowana: {d}", pvSize: "Wymiary", pvMat: "Materiał", pvEdge: "Okleina", pvMoved: "przesunięty", pvAdded: "nowy", pvRemoved: "usunięty", pvGroove: "Rowek", pvOther: "Zmieniły się operacje, które nie mieszczą się na etykiecie.", pvMore: "i jeszcze {n}", pvUnver: "Nie udało się porównać zamówienia z projektem: etykiety otwierają bieżący rysunek, a nie zamówienie. Połącz się z internetem, zaloguj i wydrukuj ponownie." },
    es: { pvTwin: "Esta fila tiene {n} piezas con taladros distintos, por ejemplo lateral izquierdo y derecho. Aquí solo ves una: comprueba el lado antes de taladrar.", pvPick: "Las piezas de esta fila tienen taladros distintos. Elige la que indica la etiqueta, por ejemplo 2/2.", pvRowDone: "«Hecho» vale para toda la fila: {n} piezas.", pvOldOrder: "Este pedido es anterior a las fichas separadas: laterales, puertas y otras parejas llevan el código de pieza (P). Crea el pedido de nuevo para que también tengan código de pedido.", pvChanged: "Atención: el dibujo ha cambiado desde esta etiqueta", pvChangedSub: "Abajo está la pieza antigua, la de la etiqueta. Comprueba antes de cortar o taladrar.", pvGone: "Esta pieza ya no está en el proyecto", pvGoneSub: "Se quitó o se renombró después de imprimir la etiqueta.", pvSame: "Coincide con el proyecto de este dispositivo", pvPartial: "No puedo comparar los taladros con el proyecto", pvPartialSub: "Las medidas son las mismas, salvo que se indique. Comprueba los taladros en el proyecto.", pvNoProj: "El proyecto no está en este dispositivo: no puedo saber si el dibujo ha cambiado.", pvAt: "Etiqueta impresa: {d}", pvSize: "Medidas", pvMat: "Material", pvEdge: "Canto", pvMoved: "movido", pvAdded: "nuevo", pvRemoved: "quitado", pvGroove: "Ranura", pvOther: "Han cambiado operaciones que no caben en la etiqueta.", pvMore: "y {n} más", pvUnver: "No se pudo comparar el pedido con el proyecto: las etiquetas abren el dibujo actual, no el pedido. Conéctate a internet y a tu cuenta, y vuelve a imprimir." }
  };
})(typeof globalThis !== "undefined" ? globalThis : this);
