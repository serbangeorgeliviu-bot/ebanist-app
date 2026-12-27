/* D-312 — etichete pe rolă termică, 100 × 50 mm, una pe pagină. Partea pură: mărimea codului QR, a literei și stilul paginii.
   De ce 100 × 50: codul piesei (QR până la v14, 73 de module) iese cu 0,5 mm pe modul, adică exact 4 puncte la 203 dpi (8 puncte/mm);
   pe coala A4 are 0,28 mm. Totul e negru: hârtia termică nu are griuri. */
(function (root) {
  "use strict";
  var W = 100, H = 50, DOT = 0.125, QMAX = 40, PAD = 3;
  /* `mod` = modulele codului cu tot cu marginea lui de 1; latura e un număr întreg de puncte pe modul, altfel imprimanta rotunjește inegal */
  function qrBox(mod) {
    var d = Math.min(6, Math.floor(QMAX / (mod * DOT) + 1e-9));
    return { dots: d, mm: mod * d * DOT, ok: d >= 3 };
  }
  function modulesOf(svg) { var m = /viewBox="0 0 (\d+) /.exec(String(svg || "")); return m ? +m[1] : 0; }
  /* litera (pt) la care `len` caractere încap pe `mm`; `em` = lățimea medie a literei */
  function fitPt(len, mm, max, min, em) { return Math.max(min, Math.min(max, Math.floor(mm / (Math.max(1, len) * em * 0.3528) * 2) / 2)); }
  function textW(qmm) { return W - 2 * PAD - (qmm ? qmm + 2.5 : 0); }
  var CSS = "@page{size:" + W + "mm " + H + "mm;margin:0;@bottom-right{content:none}}" +
    "#printArea .lr{box-sizing:border-box;position:relative;width:" + W + "mm;height:" + H + "mm;padding:2.5mm " + PAD + "mm;overflow:hidden;break-after:page;page-break-after:always;color:#000;display:flex;flex-direction:column;justify-content:space-between}" +
    "#printArea .lr.last{break-after:auto;page-break-after:auto}" +
    "#printArea .lr>div:not(.qr):not(.qk){width:var(--tw)}" +
    "#printArea .lr .l1{font-size:8.5pt;line-height:1.15;max-height:2.35em;overflow:hidden}" +
    "#printArea .lr .l2{font-weight:700;line-height:1.1;max-height:2.25em;overflow:hidden}" +
    "#printArea .lr .dim{font-weight:700;font-family:'Barlow Condensed',Arial;line-height:1;white-space:nowrap}" +
    "#printArea .lr .l-hinge{font-size:9pt;font-weight:600;line-height:1.1;color:#000}" +
    "#printArea .lr .l3{display:flex;justify-content:space-between;align-items:flex-end;gap:1.5mm;font-size:8pt;line-height:1.2}" +
    "#printArea .lr .l3 span{min-width:0;overflow:hidden}#printArea .lr svg{display:block;flex:none}" +
    "#printArea .lr .qr{position:absolute;right:" + PAD + "mm;top:3mm}#printArea .lr .qr svg{width:100%;height:100%}" +
    "#printArea .lr .qk{position:absolute;right:" + PAD + "mm;text-align:center;font-size:8pt;font-weight:700;line-height:1}" +
    "#printArea .lr .l3 [stroke='#3e6b0a']{stroke:#000}#printArea .lr .l3 [stroke='#bbb']{stroke:#000;stroke-dasharray:1.5 2.5}#printArea .lr .l3 circle{fill:#000}" +
    /* filigranul probei gratuite stă pe text, nu pe cod: un cod acoperit nu se mai citește */
    "#printArea .wm-diag{left:0;right:44mm;top:40%;font-size:15pt;letter-spacing:1px;color:#000;opacity:.25}#printArea .wm-foot{left:0;right:44mm;bottom:.3mm;font-size:4.5pt;color:#000;opacity:1}";
  var T = {
    it: { btn: "Etichette su rotolo 100 × 50", hint: "Rotolo: stampante termica da 4 pollici, etichette 100 × 50 mm. Nella finestra di stampa scegli il formato 100 × 50 mm, senza margini, scala 100 %.", pc: "Le etichette su rotolo si stampano da computer: apri ebanist.com/app sul PC collegato alla stampante termica." },
    ro: { btn: "Etichete pe rolă 100 × 50", hint: "Rolă: imprimantă termică de 4 inch, etichete de 100 × 50 mm. În fereastra de tipărire alege hârtia de 100 × 50 mm, fără margini, scara 100 %.", pc: "Etichetele pe rolă se tipăresc de pe calculator: deschide ebanist.com/app pe PC-ul legat la imprimanta termică." },
    en: { btn: "Roll labels 100 × 50", hint: "Roll: 4-inch thermal printer, 100 × 50 mm labels. In the print window choose 100 × 50 mm paper, no margins, scale 100%.", pc: "Roll labels are printed from a computer: open ebanist.com/app on the PC connected to the thermal printer." },
    fr: { btn: "Étiquettes en rouleau 100 × 50", hint: "Rouleau : imprimante thermique 4 pouces, étiquettes de 100 × 50 mm. Dans la fenêtre d’impression, choisissez le format 100 × 50 mm, sans marges, échelle 100 %.", pc: "Les étiquettes en rouleau s’impriment depuis un ordinateur : ouvrez ebanist.com/app sur le PC relié à l’imprimante thermique." },
    de: { btn: "Rollenetiketten 100 × 50", hint: "Rolle: 4-Zoll-Thermodrucker, Etiketten 100 × 50 mm. Im Druckfenster Papier 100 × 50 mm wählen, ohne Ränder, Skalierung 100 %.", pc: "Rollenetiketten werden am Computer gedruckt: Öffnen Sie ebanist.com/app auf dem PC, der mit dem Thermodrucker verbunden ist." },
    pl: { btn: "Etykiety z rolki 100 × 50", hint: "Rolka: drukarka termiczna 4 cale, etykiety 100 × 50 mm. W oknie drukowania wybierz papier 100 × 50 mm, bez marginesów, skala 100%.", pc: "Etykiety z rolki drukuje się z komputera: otwórz ebanist.com/app na komputerze podłączonym do drukarki termicznej." },
    es: { btn: "Etiquetas en rollo 100 × 50", hint: "Rollo: impresora térmica de 4 pulgadas, etiquetas de 100 × 50 mm. En la ventana de impresión elige papel de 100 × 50 mm, sin márgenes, escala 100 %.", pc: "Las etiquetas en rollo se imprimen desde un ordenador: abre ebanist.com/app en el PC conectado a la impresora térmica." }
  };
  function t(lang, k) { return (T[lang] || T.en)[k] || T.en[k]; }
  root.EBLabelRoll = { W: W, H: H, DOT: DOT, qrBox: qrBox, modulesOf: modulesOf, fitPt: fitPt, textW: textW, CSS: CSS, T: T, t: t };
})(typeof globalThis !== "undefined" ? globalThis : this);
