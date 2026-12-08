/* =====================================================================
   Ebanist — Bază sub lavoar: DATE (D-200)
   ---------------------------------------------------------------------
   Nicio cotă de aici nu vine de la un producător de lavoare sau de sifoane:
   sunt valori de pornire ale meseriașului, de înlocuit cu cele MĂSURATE pe
   șantier (evacuarea din perete, adâncimea sifonului). Toate sunt marcate
   `est: true`; aplicația le arată ca estimări și nu le trece în fișe de mașină.
   Lista lavoarelor e a TIPULUI de montaj, nu a unui model de catalog.
   ===================================================================== */
(function (root) {
"use strict";
root.VANITY_DATA = {
  /* tipul de montaj decide blatul corpului (D-72): `plin` = capac întreg (castron pe blat,
     se găurește pe șantier pentru ventil), `traverse` = două traverse și lavoarul intră în blat. */
  basins: [
    { id: "bol",       top: "plin",     H: 550, P: 460, W: 600, est: true },   // castron pe blat
    { id: "incastrat", top: "traverse", H: 700, P: 480, W: 800, est: true },   // încastrat sub/în blat
    { id: "integrat",  top: "traverse", H: 700, P: 480, W: 800, est: true }    // blat cu lavoar integrat
  ],
  layouts: ["doors", "drawer", "side"],
  /* scurgerea (evacuarea) din perete: deschiderea din spate; `yFromTop` = cât sub fața de jos a blatului începe de sus, la nivelul sifonului */
  waste: { w: 200, h: 200, yFromTop: 40, est: true },
  /* cât coboară sifonul sub fața de jos a blatului, până la punctul lui cel mai de jos */
  trapDrop: { bol: 230, incastrat: 250, integrat: 250, est: true },
  clearance: 20,        // aer între sifon și capacul sertarului
  drawerMin: 90,        // un sertar mai jos de atât nu are sens
  sinkColMin: 250,      // coloana sifonului, lumina interioară, minimum
  sinkColDefault: 400,
  wMin: 400, wMax: 1400,
  /* dulapul cu oglindă, suspendat deasupra lavoarului (D-202): valori de pornire și limite ale meseriașului, nu date de producător */
  mirror: { W: 600, H: 700, P: 150, wMin: 300, wMax: 1400, hMin: 300, hMax: 1000, pMin: 100, pMax: 300,
            shelvesMax: 4, secMin: 120, door1Max: 600, door1Auto: 450, est: true },
  /* coloana de baie, în picioare sau suspendată (D-203): tot valori de pornire ale meseriașului, `est` */
  column: { W: 350, H: 1800, P: 300, wMin: 250, wMax: 600, hMin: 1200, hMax: 2400, pMin: 200, pMax: 450, plinth: 100,
            lowH: 700, lowMin: 300, upMin: 400, secMin: 150, doorHMax: 1500, shelvesMax: 6, drawerMin: 90, drawersMax: 4, est: true }
};
})(typeof window !== "undefined" ? window : globalThis);
