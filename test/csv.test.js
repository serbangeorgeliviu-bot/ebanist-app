/* Import CSV/TSV (D-234): app/ebanist-csv.js — parser, mapare, validare. Rulează: node --test csv.test.js */
const test = require("node:test"), assert = require("node:assert"), fs = require("fs"), path = require("path");
const C = new Function(fs.readFileSync(path.join(__dirname, "../app/ebanist-csv.js"), "utf8") + "\nreturn globalThis.EBCsv;")();

test("num: punct sau virgulă zecimală, grupe, unitate; respinge e-notație, semn, text", () => {
  const ok = { "1200": 1200, "1200.5": 1200.5, "1200,5": 1200.5, "1 200,5": 1200.5, "1.200,5": 1200.5, "1,200.5": 1200.5, "600mm": 600, "0,25": 0.25, "720.125": 720.125 };
  for (const [k, v] of Object.entries(ok)) assert.strictEqual(C.num(k), v, k);
  for (const bad of ["1e3", "-5", "+5", "", "abc", "1,2,3", "12.5.6", "1.2.3,4", "NaN", "Infinity", "0x10", " "]) assert.ok(isNaN(C.num(bad)), bad);
  assert.ok(isNaN(C.num(null)) && isNaN(C.num(undefined)));
});

test("parse: delimitatori , ; tab, detectare automată și forțată", () => {
  assert.strictEqual(C.parse("a;b;c\n1;2;3").delim, ";");
  assert.strictEqual(C.parse("a\tb\tc\n1\t2\t3").delim, "\t");
  assert.strictEqual(C.parse("a,b,c\n1,2,3").delim, ",");
  /* virgula zecimală într-un fișier cu ; nu devine delimitator */
  const r = C.parse("L;l;n\n700,5;500,25;2\n600;400;1");
  assert.strictEqual(r.delim, ";"); assert.deepStrictEqual(r.rows[1], ["700,5", "500,25", "2"]);
  /* forțat */
  assert.deepStrictEqual(C.parse("a;b,c\n1;2,3", ",").rows[0], ["a;b", "c"]);
});

test("parse: ghilimele, \"\" în câmp, delimitator și rând nou în câmp citat, CRLF, BOM, rânduri goale, spații", () => {
  const r = C.parse('\uFEFFNume;Mat\r\n"Fianco; stg";"PAL ""18"" alb"\r\n\r\n  "Ripiano\nmare" ; x \r\n');
  assert.deepStrictEqual(r.rows, [["Nume", "Mat"], ["Fianco; stg", 'PAL "18" alb'], ["Ripiano\nmare", "x"]]);
  assert.deepStrictEqual(C.parse("a,b\n1,2").rows, [["a", "b"], ["1", "2"]]);
  assert.deepStrictEqual(C.parse("1;2;3").rows, [["1", "2", "3"]]);          /* fără rând nou final */
  assert.deepStrictEqual(C.parse("1;;3\n").rows, [["1", "", "3"]]);          /* celulă goală păstrată */
});

test("parse: limite și erori", () => {
  assert.strictEqual(C.parse("").error, "empty");
  assert.strictEqual(C.parse("  \n \n").error, "empty");
  assert.strictEqual(C.parse("x".repeat(C.MAX_CHARS + 1)).error, "big");
  const many = Array.from({ length: C.MAX_ROWS + 5 }, (_, i) => `a;${i}`).join("\n");
  assert.strictEqual(C.parse(many).error, "rows");
  assert.ok(C.parse(Array.from({ length: C.MAX_ROWS }, (_, i) => `a;${i}`).join("\n")).rows);
});

test("antet: recunoscut în 7 limbi + mapare automată; fără antet → formele vechi", () => {
  const h = C.parse("Piesa;Lungime;Lățime;Buc;Cant;Material\nFianco;700;500;2;2L;PAL");
  assert.ok(C.hasHeader(h.rows));
  const m = C.autoMap(h.rows, true);
  assert.deepStrictEqual([m.elemento, m.lung, m.larg, m.pz, m.bordo, m.materiale, m.modulo], [0, 1, 2, 3, 4, 5, -1]);
  for (const hdr of ["Pezzo;Lunghezza;Larghezza;Qtà", "Teil;Länge;Breite;Anzahl", "Pièce;Longueur;Largeur;Quantité", "Nazwa;Długość;Szerokość;Ilość", "Pieza;Largo;Ancho;Cantidad", "Name;Length;Width;Qty"]) {
    const rows = C.parse(hdr.replace(/Qtà/, "qta") + "\nx;100;50;2").rows;
    assert.ok(C.hasHeader(rows), hdr);
    const mm = C.autoMap(rows, true); assert.ok(C.mapOk(mm) && mm.pz === 3, hdr + JSON.stringify(mm));
  }
  const p5 = C.parse("Corp;Fianco;700;500;2;2L;PAL 18\n"); assert.ok(!C.hasHeader(p5.rows));
  assert.deepStrictEqual(C.autoMap(p5.rows, false), { modulo: 0, elemento: 1, lung: 2, larg: 3, pz: 4, bordo: 5, materiale: 6 });
  const p3 = C.parse("700;500;2\n600;400;1"); const m3 = C.autoMap(p3.rows, false);
  assert.deepStrictEqual([m3.lung, m3.larg, m3.pz, m3.modulo], [0, 1, 2, -1]);
  assert.ok(!C.mapOk(C.autoMap(C.parse("a;b\nc;d").rows, false)));
});

test("build: dimensiuni > 0, cantitate ≥ 1 întreagă, rânduri invalide raportate cu numărul rândului", () => {
  const rows = C.parse("L;l;n\n700,5;500;2\n0;500;1\n700;-3;1\n700;500;0\n700;500;1,5\n700;abc;1\n700;500;\n999999;500;1\n").rows;
  const b = C.build(rows, C.autoMap(rows, true), { header: true, defMat: "M" });
  assert.strictEqual(b.okCount, 2); assert.strictEqual(b.badCount, 6);
  assert.deepStrictEqual(b.items.map(i => i.line), [2, 3, 4, 5, 6, 7, 8, 9]);
  assert.deepStrictEqual(b.items.map(i => i.errors[0] || null), [null, "lung", "larg", "pz", "pz", "larg", null, "big"]);
  assert.strictEqual(b.items[0].piece.lung, 700.5);                         /* precizie completă, fără rotunjire */
  assert.strictEqual(b.items[6].piece.pz, 1);                               /* cantitate goală = 1 */
});

test("build: material și cant opționale; material necunoscut = avertisment + materialul implicit; cant ciudat = avertisment", () => {
  const rows = C.parse("a;b;c;d;e\nFianco;700;500;2;PAL ALB\nFianco;700;500;2;ZZZ\n").rows;
  const m = { modulo: -1, elemento: 0, lung: 1, larg: 2, pz: 3, bordo: -1, materiale: 4 };
  const res = x => (x === "PAL ALB" ? "Pal 18 Alb" : null);
  const b = C.build(rows, m, { header: true, defMat: "DEF", matResolve: res });
  assert.strictEqual(b.items[0].piece.materiale, "Pal 18 Alb");
  assert.strictEqual(b.items[1].piece.materiale, "DEF"); assert.deepStrictEqual(b.items[1].warnings, ["mat"]);
  const r2 = C.parse("700;500;1;2L+2C;\n700;500;1;oops;\n700;500;1;—;").rows;
  const b2 = C.build(r2, C.autoMap(r2, false), { defMat: "DEF" });
  assert.deepStrictEqual(b2.items.map(i => i.piece.bordo), ["2L+2C", "oops", ""]);
  assert.deepStrictEqual(b2.items.map(i => i.warnings), [[], ["bordo"], []]);
  assert.strictEqual(b2.items[0].piece.materiale, "DEF");                    /* fără coloană de material */
  assert.strictEqual(b2.items[0].piece.modulo, "Import");
});

test("sanitizare: fără < > și caractere de control; lungimi limitate; nu se execută nimic", () => {
  const evil = '<img src=x onerror=alert(1)>\u0007\u202E' + "A".repeat(500);
  const rows = [[evil, "700", "500", "1", "<b>2L</b>", "<script>x</script>"]];
  const b = C.build(rows, { modulo: -1, elemento: 0, lung: 1, larg: 2, pz: 3, bordo: 4, materiale: 5 }, { defMat: "D", matResolve: x => x });
  const p = b.items[0].piece;
  assert.ok(!/[<>\u0007\u202E]/.test(p.elemento + p.bordo + p.materiale + p.modulo));
  assert.ok(p.elemento.length <= 60 && p.materiale.length <= 80 && p.bordo.length <= 24);
  assert.strictEqual(C.clean("  a \n\t b  ", 10), "a b");
  assert.strictEqual(C.clean(null, 5), "");
});

test("coloane mapate manual: aceeași coloană pe lung și larg e respinsă; coloană în afara rândului = celulă goală", () => {
  assert.ok(!C.mapOk({ lung: 1, larg: 1 })); assert.ok(!C.mapOk({ lung: -1, larg: 2 })); assert.ok(C.mapOk({ lung: 0, larg: 1 }));
  const b = C.build([["700", "500"]], { modulo: -1, elemento: -1, lung: 0, larg: 1, pz: 7, bordo: 9, materiale: 8 }, { defMat: "D" });
  assert.strictEqual(b.okCount, 1); assert.strictEqual(b.items[0].piece.pz, 1);
});

test("dimensiuni ambigue «1.200» (=1,2 mm) primesc avertisment", () => {
  const b = C.build([["1.200", "500", "1"]], { lung: 0, larg: 1, pz: 2, modulo: -1, elemento: -1, bordo: -1, materiale: -1 }, { defMat: "D" });
  assert.strictEqual(b.items[0].piece.lung, 1.2); assert.deepStrictEqual(b.items[0].warnings, ["amb"]);
});

test("aleator: parse(join(rows)) readuce celulele, oricare delimitator și orice text", () => {
  let s = 12345; const rnd = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const alpha = ['a', 'b', ' ', ';', ',', '\t', '"', '\n', 'é', '1', '.'];
  for (let n = 0; n < 200; n++) {
    const d = [",", ";", "\t"][n % 3], R = 1 + (rnd() * 4 | 0), K = 2 + (rnd() * 3 | 0);
    const rows = Array.from({ length: R }, (_, r) => Array.from({ length: K }, (_, k) => (k === 0 ? "k" + r : "") + Array.from({ length: rnd() * 6 | 0 }, () => alpha[rnd() * alpha.length | 0]).join("").trim()));
    const text = rows.map(r => r.map(c => '"' + c.replace(/"/g, '""') + '"').join(d)).join("\n");
    const out = C.parse(text, d);
    assert.deepStrictEqual(out.rows, rows.map(r => r.map(c => c)), JSON.stringify(text));
  }
});

test("D-317: antetele scrise ca în aplicație se recunosc, cu diacritice, în 7 limbi", () => {
  for (const h of ["Piesă;Lungime (mm);Lățime (mm);Cantitate;Material", "Pièce;Longueur;Largeur;Quantité;Matériau", "Część;Długość;Szerokość;Ilość;Materiał", "Teil;Länge;Breite;Stück;Material", "Part;Length;Width;Quantity;Material", "Pezzo;Lunghezza;Larghezza;Quantità;Materiale", "Pieza;Longitud;Ancho;Cantidad;Material"]) {
    const m = C.autoMap([h.split(";"), ["a", "700", "500", "3", "x"]], true);
    assert.deepStrictEqual([m.elemento, m.lung, m.larg, m.pz, m.materiale], [0, 1, 2, 3, 4], h);
  }
});
