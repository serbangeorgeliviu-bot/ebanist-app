/* Clipul „Da me siamo in 11” — peretele din EP04, refăcut pentru 12 locuri: două foi de 1800 × 780 × 27, una peste alta, și al doilea dulap de scaune.
 * Rabatarea, balamaua dintre foi, picioarele, scaunele și decorul NU sunt în aplicație: sunt desen (cotele în fold.py). Cote în mm, `verificat:false`. */
const E4 = require("../ep04-hidden-table/spec.cjs"), TOP = "blat_stejar_27";
const rip = y => ({ type: "ripiano", y, span: "full" });
exports.TABLE = { L: 1800, P: 780, T: 27, N: 2 };
exports.wall = () => {
  const s = E4.wall(); s.id = "wall12"; s.name = "Tavolo per dodici, 18 m²";
  const by = n => s.bodies.find(b => b.cfg.name.startsWith(n)).cfg;
  by("A3").P = 360;                                   // pachetul are 54 mm, nu 40: nișa se retrage
  const a5 = by("A5"); a5.name = "A5 Sedie"; a5.shelves = 0; a5.partitions = [rip(1100), rip(1850)];   // oglinda lui A1
  return s;
};
exports.table = () => {
  const s = E4.table(); s.id = "table12"; s.name = "Tavolo per dodici, i piani";
  const b = s.bodies[0], c = Object.assign({}, b.cfg, { L: 1800, P: 780, matBody: TOP, matFront: TOP, matBack: TOP });
  s.survey.walls[0].len = s.survey.walls[2].len = 4000;
  s.bodies = [0, 1].map(i => ({ cfg: Object.assign({}, c, { name: `C${i+1} Tavolo` }), at: { wall: "w1", from: 100 + i * 1900, lift: 720 } }));
  return s;
};
