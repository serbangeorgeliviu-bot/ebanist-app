/* Ebanist — generatore del Modello di Operazioni (Fase 2B.1).
 *
 * Ogni pezzo, con i suoi fori. Non per la macchina ancora — per l'occhio:
 * il falegname deve poter aprire un fianco e vedere dove vanno le basette
 * delle cerniere, gli eccentrici, i reggipiani, le guide. Il file macchina
 * verra dopo, dallo stesso modello, quando Centro Legno manda il profilo.
 *
 * La specifica e `01-arhitectura/Ebanist-Model-Operatii-v1.md`. Qui ce n'e il
 * sottoinsieme che non dipende dalla macchina: forature, cave, e le regole di
 * pre-flight V1, V2, V4, V5 che si possono controllare senza profilo.
 *
 * COME FUNZIONA. La ferramenta e un'ISTANZA nello spazio del mobile (una
 * cerniera sta a quella quota, su quell'anta, contro quel fianco). Ogni
 * istanza genera fori in coordinate MONDO. Poi ogni foro si porta nel sistema
 * del pezzo che attraversa: faccia 5/6/1-4, X lungo la lunghezza, Y lungo la
 * larghezza. Togli la cerniera e spariscono la tazza, i tasselli e i fori
 * della basetta — come vuole la specifica (§2.4).
 *
 * Regole, le stesse del nucleo:
 *   - millimetri, precisione piena dentro, arrotondamento a 0,1 mm in uscita;
 *   - PURO: entrano scatole, configurazione e cote derivate; esce il modello;
 *   - deterministico: stesso mobile, stessi fori, stessi id;
 *   - le cote di ferramenta sono DATI (HW_DRILL), visibili e marcate
 *     `verificat:false` finche non sono controllate su catalogo e su un pezzo
 *     vero. Un numero di foratura non verificato non va in macchina.
 *
 * Gira nel browser (<script src>) e in Node (require).
 */
(function (root) {
"use strict";

/* --- LE COTE DI FERRAMENTA ------------------------------------------------
   Valori di catalogo correnti (Blum, Häfele), non misurati su un pezzo del
   laboratorio. Per questo `verificat:false`: la scheda di officina li stampa
   con l'avviso, e l'esportatore macchina non li usera finche non diventano
   `true` — la stessa regola dei golden (D-46). */
var HW_DRILL = {
  verificat: false,
  sys32: { front: 37, pitch: 32 },                         // prima fila dal filo anteriore
  hinge: { cup_dia: 35, dowel_dia: 8, dowel_depth: 11,     // Blum 45/9,5
           dowel_spacing: 45, dowel_offset: 9.5,
           plate_dia: 5, plate_depth: 13, plate_spacing: 32,
           plate_front: 37, dowels: true,   // plate_front = linia găurilor placuței față de față; dowels = dornuri INSERTA/knock-in găurite în ușă
           tb: [3, 7],     // distanța de găurire TB (muchia ușii → muchia cupei), Blum KA-150 2022/23 p.75: 3–7 mm
           /* Placuța CLIP cruciformă de oțel 173L6100 (0 mm, 8,5 mm înălțime): contur 57 (adâncime) × 53 (înălțime pe perete), găuri la 37 mm de față
              și 32 mm între ele. Sursa: Blum, catalog 2022/2023 KA-150, p. 147 (planning: cotele 57 și 53). Aceeași valoare din catalog pentru 175H7100
              (zinc) e 68 × 44: placuța se schimbă, banda se recalculează din `plate`. */
           plate: { L: 53, D: 57, H: 8.5, art: "173L6100", src: "Blum KA-150 2022/23 p.147", verificat: true },
           /* D-113: marginile din jurul placuței sunt ale noastre, nu ale Blum: hole_gap = distanța liberă între gaura suportului și gaura placuței
              (punte de 3 mm între două Ø5), aria = aer sub placuță. */
           shelf_band: { hole_gap: 8, web: 3, aria: 5, verificat: false } },
  minifix: { cam_dia: 15, cam_depth_16: 12.5, cam_depth_19: 13.5, // Häfele Minifix 15
             /* [grosimea de la care merge carcasa, axa A, adâncimea X], carcase fără ramă: Häfele UK Technology 2023, p. 7.13–7.14
                (files.hafele.co.uk/CatalogFiles/www/23T7-13.pdf, 23T7-14.pdf). La 19 mm catalogul scrie 14,0; rămâne 13,5, cota măsurată pe piese (D-169). */
             housings: [[12, 6, 9.5], [13, 6.5, 11], [15, 7.5, 12], [16, 8, 12.5], [18, 9, 13.5], [19, 9.5, 13.5], [23, 11.5, 16.5], [26, 13, 18], [29, 14.5, 19.5], [34, 17, 22.5]],
             cam_dist: 34, bolt_dia: 5, bolt_depth: 11,
             shank_dia: 8, end_dist: 50, mid_over: 700 },
  dowel: { dia: 8, len: 35, face_depth: 12, offset: 32 },
  /* Alte tipuri de imbinare (alese prin articolul `conn` al corpului). Date de
     catalog generice, verificat:false: se confirma pe o piesa inainte sa mearga
     in masina. end = distanta primei fixari de capete, pitch = pasul maxim. */
  joints: {
    confirmat: { through_dia: 7, pilot_dia: 5, pilot_depth: 50, end: 50, mid_over: 700,
                 screw_len: 50, head_dia: 10.5, head_h: 3.5 },        // șurub 7×50: capul și lungimea, ca să se deseneze din date (3D = fișa piesei)
    dowel:     { dia: 8, len: 35, face_depth: 12, end: 50, pitch: 128 },
    biscuit:   { len: 56, thk: 4, depth: 12.5, depth_face: 12.5, end: 60, pitch: 200, body: { len: 56, thk: 4 } }, // Lamello #20 (23 mm de lamela)
    domino:    { len: 22, thk: 8, depth: 25, depth_face: 15, end: 50, pitch: 128, body: { len: 22, thk: 8 } },  // Festool DF500 8x40 (tenon 8×22×40): 25 + 15 = 40; adancimile NU sunt din fisa
    /* Lamello Clamex P-14, fisa Lamello Clamex P-14/10 Flexus (02/22): freza P-System
       Ø100.4×7×22, canal de 14 mm adancime, 9.8 mm inalt, ~69.6 mm lung (coarda); conector
       64×13.5×9.7; de la capat min. 37 mm, pas max. 300 mm; panou min. 18 mm. */
    clamex:    { len: 69.6, thk: 9.8, depth: 14, depth_face: 14, end: 50, pitch: 300, src: "Lamello Clamex P-14/10 Flexus, 02/22",
                 body: { len: 64, thk: 9.7 } },           // conectorul 64×13,5×9,7; canalul îl depășește cu jocul de montaj
    /* Familia Lamello P-System (D-134): aceeași freză Ø 100,4 × 7 × Ø 22, deci aceeași formă de canal; lungimea canalului e coarda frezei la adâncimea ei,
       2·√(d·(100,4−d)): 14 mm → 69,6; 10 mm → 60,1. Cotele elementelor: Lamello P-System brochure (EN), „Technical data". `depth` = în muchia piesei E,
       `depth_face` = în fața piesei F; `len_face` = coarda de pe față (altfel `len`). `body` = elementul din E, `body_f` = cel din F (altfel același).
       `h` = înălțimea elementului pe axa îmbinării. Poziția canalelor pe piesă (capăt, pas) nu e din broșură: `verificat:false`. */
    tenso:     { len: 69.6, thk: 9.8, depth: 14, depth_face: 14, end: 50, pitch: 300, src: "Lamello P-System brochure: Tenso P-14 66×27×9.7",
                 body: { len: 66, thk: 9.7, h: 13.5 }, note: "Lamello Tenso P-14", verificat: false },
    bisco:     { len: 69.6, thk: 9.8, depth: 14, depth_face: 14, end: 50, pitch: 300, src: "Lamello P-System brochure: Bisco P-14 65×27×7",
                 body: { len: 65, thk: 7, h: 13.5 }, note: "Lamello Bisco P-14", verificat: false },
    /* Festool conectori D8 (D-139): KV D8/50 (colț) și MSV D8/25 (panou central). Date din fișele Festool 203166/203167 (adâncime de frezare în piesa laterală 15 mm,
       în piesa de bază 28 mm, bușon Ø 15 în piesa de bază, panou 18–28 mm) și din fișierul STEP oficial (ancora transversală la 18,8 mm de muchia piesei de bază,
       lungimea ei 15,4 mm; capul ei la nivelul feței). Canalele sunt cele ale tenonului D8 (grosime 8, lățime 22). Adâncimea bușonului (15,8) e din STEP, nu din fișă. */
    /* Lamello Cabineo (D-140), din broșura Lamello Drilling System, „Technical information – Machining Cabineo” (p. 32): buzunar de trei găuri Ø 15 suprapuse la 11,2 mm
       în fața piesei E (adâncime 11 mm, la 3,6 mm de capătul ei), șurub Ø 5 care intră în fața piesei F pe lungimea X (8 la Cabineo 8, 12 la Cabineo 12), cu axa la 5 mm de
       fața lui E; elementul 33,8 × 16,5 × 10,8. Poziția pe piesă (capăt, pas) nu e din broșură: `verificat:false`. */
    /* Lamello Divario P-18 (D-141), din broșura P-System, „Technical information – Overview of connectors + grooves (1:1)”, p. 74: canal P-System de ~78 mm lungime și 8 mm
       adâncime în fața piesei F (grosime ≥ 18 mm), două găuri Ø 8 la 32 mm una de alta, adânci de 10 mm, în muchia piesei E (introdusă prin culisare). Elementele: în canal 58 × 16 × 9,7,
       cu găuri 72 × 17 × 8. Canalul trebuie să iasă la muchia din față a lui F ca să culiseze E: poziția pe piesă nu e din broșură și NU e impusă aici (`verificat:false`). */
    divario:   { len: 78, thk: 9.8, depth: 8, hole_dia: 8, hole_depth: 10, hole_pitch: 32, body: { l: 58, w: 16, h: 9.7 }, end: 60, pitch: 300,
                 src: "Lamello P-System brochure p. 74, Divario P-18", note: "Lamello Divario P-18", verificat: false },
    cabineo:   { dia: 15, depth: 11, n: 3, step: 11.2, from_end: 3.6, scr_dia: 5, scr_depth: 8, axis: 5, body: { l: 33.8, w: 16.5, h: 10.8 }, end: 50, pitch: 250,
                 src: "Lamello Drilling System brochure, Technical information – Cabineo", note: "Lamello Cabineo 8", verificat: false },
    /* Lamello Invis Mx2 (D-140), același document, „Machining Invis Mx2” (p. 46): două găuri Ø 12 pe aceeași axă: 37 mm în muchia piesei E (conectorul Ø 12 × 35), 32 mm în F la
       știftul de 30 mm și 14 mm la știftul de 14 mm; axa la 9–15 mm de fața vizibilă (mijlocul panoului, limitat la acest interval). */
    invis:     { dia: 12, e_depth: 37, f_depth: 32, e_len: 35, stud: 30, axis_min: 9, axis_max: 15, end: 50, pitch: 250,
                 src: "Lamello Drilling System brochure, Technical information – Invis Mx2", note: "Lamello Invis Mx2 (știft 30)", verificat: false },
    kv:        { len: 22, thk: 8, face_depth: 15, edge_depth: 28, bore_dia: 15, bore_depth: 15.8, bore_x: 18.8, end: 50, pitch: 128, t_min: 18, t_max: 28,
                 src: "Festool 203166 KV D8/50, STEP 2019-05-20", note: "Festool KV D8/50", verificat: false },
    variants: {
      lam_divario_p18:    { note: "Lamello Divario P-18" },
      lam_cabineo_8:      { scr_depth: 8,  note: "Lamello Cabineo 8" },
      lam_cabineo_12:     { scr_depth: 12, note: "Lamello Cabineo 12" },
      lam_invis_mx2_30:   { f_depth: 32, stud: 30, note: "Lamello Invis Mx2 (știft 30)" },
      lam_invis_mx2_14:   { f_depth: 14, stud: 14, note: "Lamello Invis Mx2 (știft 14)" },
      /* Festool DOMINO (D-138): tenoane din manualul Festool (grosime × lungime; codurile din lista de piese a manualului) și din fișele de produs
         (lățimea: 4 → 17, 5 → 18,8, 8 → 22, 10 → 23,9, XL 14 → 27,9 mm; celelalte lățimi sunt interpolate: `verificat:false`). Canalul are lățimea
         tenonului (setarea „strâns”) și grosimea tenonului (diametrul frezei); adâncimea totală = lungimea tenonului, cu cât intră în fața piesei F limitat
         la grosimea ei minus 4 mm (la 8×40 în 19 mm: 15 + 25, ca până acum). */
      /* lamele clasice Lamello (cotele publice: #0 47×15, #10 53×19, #20 56×23, grosime 4); adâncimea canalului = jumătate din lățimea lamelei + 1 mm, ca la #20 */
      lam_biscuit_0:      { len: 47, thk: 4, depth: 8.5, depth_face: 8.5, body: { len: 47, thk: 4 }, note: "Lamello #0", verificat: false },
      lam_biscuit_10:     { len: 53, thk: 4, depth: 10.5, depth_face: 10.5, body: { len: 53, thk: 4 }, note: "Lamello #10", verificat: false },
      fes_kv_d8_50:       { note: "Festool KV D8/50" },
      fes_msv_d8_25:      { note: "Festool MSV D8/25" },
      fes_domino_4x20:    { len: 17,   thk: 4,  tenon_len: 20,  body: { len: 17,   thk: 4 },  note: "Festool Domino 4×20", verificat: false },
      fes_domino_5x30:    { len: 18.8, thk: 5,  tenon_len: 30,  body: { len: 18.8, thk: 5 },  note: "Festool Domino 5×30" },
      fes_domino_6x40:    { len: 20,   thk: 6,  tenon_len: 40,  body: { len: 20,   thk: 6 },  note: "Festool Domino 6×40", verificat: false },
      fes_domino_8x50:    { len: 22,   thk: 8,  tenon_len: 50,  body: { len: 22,   thk: 8 },  note: "Festool Domino 8×50" },
      fes_domino_10x50:   { len: 23.9, thk: 10, tenon_len: 50,  body: { len: 23.9, thk: 10 }, note: "Festool Domino 10×50" },
      fes_domino_xl_8x80:   { len: 22,   thk: 8,  tenon_len: 80,  body: { len: 22,   thk: 8 },  note: "Festool Domino XL 8×80", verificat: false },
      fes_domino_xl_10x80:  { len: 23.9, thk: 10, tenon_len: 80,  body: { len: 23.9, thk: 10 }, note: "Festool Domino XL 10×80" },
      fes_domino_xl_12x100: { len: 26,   thk: 12, tenon_len: 100, body: { len: 26,   thk: 12 }, note: "Festool Domino XL 12×100", verificat: false },
      fes_domino_xl_14x100: { len: 27.9, thk: 14, tenon_len: 100, body: { len: 27.9, thk: 14 }, note: "Festool Domino XL 14×100" },
      fes_domino_xl_14x140: { len: 27.9, thk: 14, tenon_len: 140, body: { len: 27.9, thk: 14 }, note: "Festool Domino XL 14×140" },
      lam_clamex:         { note: "Lamello Clamex P-14", body: { len: 64, thk: 9.7, h: 13.5 } },
      lam_clamex_p10:     { len: 60.1, depth: 10, depth_face: 10, end: 40, src: "Lamello P-System brochure: Clamex P-10 52×19×9.7", note: "Lamello Clamex P-10",
                            body: { len: 52, thk: 9.7, h: 9.5 }, verificat: false },
      lam_clamex_medius:  { len: 69.6, len_face: 60.1, depth: 14, depth_face: 10, src: "Lamello P-System brochure: Clamex P-14/10 Medius 64×13.5 + 52×7.5", note: "Lamello Clamex P-14/10 Medius",
                            body: { len: 64, thk: 9.7, h: 13.5 }, body_f: { len: 52, thk: 9.7, h: 7.5 }, verificat: false },
      lam_clamex_flexus:  { len: 69.6, len_face: 60.1, depth: 14, depth_face: 10, src: "Lamello P-System brochure: Clamex P-14/10 Flexus 64×13.5 + 52×7.5", note: "Lamello Clamex P-14/10 Flexus",
                            body: { len: 64, thk: 9.7, h: 13.5 }, body_f: { len: 52, thk: 9.7, h: 7.5 }, verificat: false },
      lam_clamex_cnc:     { src: "Lamello P-System brochure: Clamex P-14 CNC 64×13.5×9.7", note: "Lamello Clamex P-14 CNC", body: { len: 64, thk: 9.7, h: 13.5 }, verificat: false },
      lam_tenso_p14:      { note: "Lamello Tenso P-14" },
      lam_tenso_p10:      { len: 60.1, depth: 10, depth_face: 10, end: 40, src: "Lamello P-System brochure: Tenso P-10 52×19×9.7", note: "Lamello Tenso P-10",
                            body: { len: 52, thk: 9.7, h: 9.5 } },
      lam_bisco_p14:      { note: "Lamello Bisco P-14" },
      lam_bisco_p10:      { len: 60.1, depth: 10, depth_face: 10, end: 40, src: "Lamello P-System brochure: Bisco P-10 52×19×7", note: "Lamello Bisco P-10",
                            body: { len: 52, thk: 7, h: 9.5 } }
    }
  },
  pin: { dia: 5, depth: 12, drop: 6, extra: 1,            // reggipiano: +-1 foro di regolazione
         out: 9,                                          // cât iese tija în afara feței panoului (3D)
         plate: { from: 1, to: 9, y0: 2, y1: 3.5, zhalf: 5 } },   // plăcuța pe care stă raftul, față de axa tijei (3D)
  slide: { dia: 5, depth: 13, positions: [37, 261, 453], lift: 0,
    head_dia: 7, head_h: 1.6,                          // capul șurubului de fixare, pentru 3D (șuruburile stau în găurile din fișă)
    /* pozitiile de fixare pe lateral, de la fata dulapului, dupa lungimea nominala NL,
       din fisele producatorului (nu din memorie). Fara serie sau fara NL in tabel:
       `positions` de mai sus, ca inainte. Randul vertical nu e in aceste fise. */
    /* seriile noi din catalogul Blum folosesc pozițiile seriei vechi de același fel (MOVENTO confirmat pe catalog 2022/23, p. 419; TANDEM din fișa 2013);
       la TANDEM 19 mm catalogul nu dă poziții pe NL fără echivoc, deci rămân cele ale TANDEM-ului, cu marcajul `approx` */
    alias: { blums_movento_blumotion_s: "blum_movento", blums_movento_tipon_blumotion: "blum_movento", blums_movento_tipon: "blum_movento",
             blums_tandem_locking: "blum_tandem", blums_tandem_hook_peg: "blum_tandem", blums_tandem19_locking: "blum_tandem", blums_tandem19_hook_peg: "blum_tandem" },
    series: {
      blum_movento: { src: "Blum MOVENTO 760H, Attachment of runners (BLUMOTION S / TIP-ON), brosura tehnica",
        front: [18, 37, 69],
        nl: [[250, 270, [197]], [300, 350, [261]], [380, 600, [243, 261, 293]]] },
      blum_tandem: { src: "Blum TANDEM plus BLUMOTION 563H, Panel application (instalare, 2013): NL in inci → mm",
        front: [37],
        nlExact: { 229: [133, 229], 305: [165, 261], 381: [165, 357], 457: [261, 453], 533: [261, 517] } }
    } },
  handle: { dia: 5, interaxis: 128, from_edge: 40, from_top: 60, tall_y: 1050, min_edge: 20,
            edgeRecWeb: 4 /* D-221: material minim rămas sub locașul profilului îngropat în cant; alegere de practică, nemăsurată */ },
  /* gola frezată (D-89): priza pe spatele muchiei de sus a frontului, la 45°. Date generice, de verificat. */
  golaFresata: { w: 20, d: 12, ang: 45, verificat: false },
  /* front cu decupaj în rază (D-117): colțul de la muchia de deschidere rotunjit în loc de mâner.
     `rDef` = raza implicită, `rMin` = raza minimă a frezei, `grip` = golul minim de priză al degetului, măsurat pe diagonala colțului
     față de un vecin în unghi drept: R·(√2−1). `autoTop` = de la ce cotă (de la pardoseală) a muchiei de sus colțul trece pe jos,
     fiindcă sus nu se mai ajunge cu mâna. Date generice, de verificat pe mostră. */
  raza: { rDef: 60, rMin: 10, grip: 15, autoTop: 1400, verificat: false },
  /* canalul profilului anti-curbare (U.6, D-76): pe fata dinapoi a usii, pe toata
     inaltimea, paralel cu marginea libera. Date de profil generic, de verificat
     pe un profil real inainte sa mearga in masina. */
  antiwarp: { groove_w: 10, groove_d: 9, from_free_edge: 45, end_margin: 30 },
  /* canalul benzii LED neon flex 6×6 (D-157): pe fața de dedesubt a tavanului, paralel cu muchia din față. Lățimea și adâncimea sunt ale
     benzii (Emuca 5220220: „groove 6 mm wide × 6 mm deep”); `from_front` = distanța de la fața din față a panoului până la muchia
     canalului, „la vreo 4 cm” după Liviu (lucrarea Cetinic). Nemăsurat pe piesă: verificat rămâne false. */
  led: { w: 6, d: 6, from_front: 40, verificat: false,
         /* dimmerul Loox (833.89.133) pe lateralul din dreapta, în nișă: 40 mm de față, 60 mm sub tavan, Ø 20 — DOAR pentru desenul 3D
            (poziția după fotografiile de la Cetinic, Ø nemăsurat); nu produce gaură în operații până nu se măsoară */
         sw: { from_front: 40, below_top: 60, dia: 20, verificat: false },
         /* senzor pe ușă Häfele 833.89.059: „recess mounted, Ø 13 mm × 28 mm adânc” (fișa Häfele via hardwarehut); stă în muchia din față a
            lateralului, la `below_top` de tavan. Poziția e aleasă, nu din producător → verificat:false; fără operație de găurire până la măsurare. */
         door: { dia: 13, depth: 28, below_top: 60, verificat: false },
         /* piciorul lateral al canalului în L (5.78.0): pe fața dinăuntru a lateralului din dreapta, vertical, de la tavan până la întrerupător
            (`below_top` + jumătate din Ø întrerupătorului + `past`), pentru cablul întrerupătorului. Producătorii (Häfele, Emuca) nu dau
            nicio distanță de la muchie; 30 mm = alegerea mea de practică, în spatele ușii. Nemăsurat: verificat:false. */
         side: { from_front: 30, past: 10, verificat: false } },
  /* balamaua dintre două foi ale unui pachet pliant (U.9, D-87): cupa pe fața dinapoi a
     foii din stânga, la marginea ei din dreapta; placa pe fața dinapoi a foii vecine, la
     `plate_from_edge` de margine. Date de catalog generice, de verificat pe un sistem real. */
  fold: { cup_dia: 35, cup_depth: 12.5, dist_cant: 5, plate_from_edge: 37, plate_spacing: 32, plate_dia: 5, plate_depth: 13 }
};

/* VERIFICAT PE PIESE REALE (20.11.2026, Liviu, proiectul mic Cetinic): toate cotele din Scheda Misure, secțiunea A (A1 balamala Blum, A2 Minifix/dorn/Confirmat,
   A3 glisiere de sertar, A4 mâner cu 2 găuri și suport de raft) s-au potrivit pe piesele făcute în atelier, iar mobilierul s-a asamblat. Steagul global
   `HW_DRILL.verificat` rămâne false: tot ce nu era pe fișă (Lamello, Festool, gola, raza, anti-curbare, LED, blat, pat, masă, balamale și glisiere alte mărci)
   NU e verificat. Verificarea e pe instanța de feronerie (`hwVerified`): numai familiile de mai jos, în varianta implicită. */
var VERIFIED_HW = { cerniera: 1, minifix: 1, tassello: 1, confirmat: 1, guida: 1, reggipiano: 1, maniglia: 1 };
function hwVerified(h) {
  if (!h || !VERIFIED_HW[h.type]) return false;
  if (h.type === "cerniera") return !h.g && !h.hingeChosen;      // balamaua Blum implicită; cele alese din catalog (alte mărci/modele) rămân de verificat
  if (h.type === "guida") return !h.slideApprox;                  // poziții din tabelul producătorului, nu aproximate
  if (h.type === "maniglia") return !!(h.knob || (h.hm && h.hm.t === "bar") || !h.hm);   // mâner cu 2 găuri sau buton; încastrat și pe muchie nu erau pe fișă
  return true;
}

/* tipul de imbinare al corpului: din articolul `conn` ales pe corp (cfg.hwSel.conn),
   altfel din cel implicit din setari (root.jointDefaultId); necunoscut = minifix */
var JOINT_OF_ID = { haf_minifix: "minifix", haf_rafix: "minifix", gen_confirmat: "confirmat",
                    gen_dowel: "dowel", gen_biscuit: "biscuit", lam_biscuit_0: "biscuit", lam_biscuit_10: "biscuit", fes_domino: "domino", lam_clamex: "clamex",
                    lam_divario_p18: "divario",
                    lam_cabineo_8: "cabineo", lam_cabineo_12: "cabineo", lam_invis_mx2_30: "invis", lam_invis_mx2_14: "invis",
                    fes_kv_d8_50: "kv", fes_msv_d8_25: "kv",
                    fes_domino_4x20: "domino", fes_domino_5x30: "domino", fes_domino_6x40: "domino", fes_domino_8x50: "domino", fes_domino_10x50: "domino",
                    fes_domino_xl_8x80: "domino", fes_domino_xl_10x80: "domino", fes_domino_xl_12x100: "domino", fes_domino_xl_14x100: "domino", fes_domino_xl_14x140: "domino",
                    lam_clamex_p10: "clamex", lam_clamex_medius: "clamex", lam_clamex_flexus: "clamex", lam_clamex_cnc: "clamex",
                    lam_tenso_p14: "tenso", lam_tenso_p10: "tenso", lam_bisco_p14: "bisco", lam_bisco_p10: "bisco" };
/* familia «îmbinări demontabile / fără unealtă» (ebanist-open.js, date din documente oficiale): tipurile housing / plug / nodrill și variantele pe articol;
   haf_rafix primește geometria din sursă (Ø20, adâncimea X și axa A după grosime) în locul aproximării cu Minifix. Fără EBOpen încărcat, rămâne ca înainte. */
var OPEN_KINDS = {};
if (root.EBOpen && root.EBOpen.joints && root.EBOpenData) {
  var xj = root.EBOpen.joints(), xk;
  for (xk in xj.kinds) { HW_DRILL.joints[xk] = xj.kinds[xk]; OPEN_KINDS[xk] = 1; }
  for (xk in xj.variants) HW_DRILL.joints.variants[xk] = xj.variants[xk];
  for (xk in xj.ofId) JOINT_OF_ID[xk] = xj.ofId[xk];
}
/* datele unei îmbinări, cu varianta ei (după articolul din catalog) peste cele ale familiei */
function jointData(kind, id) {
  var base = HW_DRILL.joints[kind], v = HW_DRILL.joints.variants && HW_DRILL.joints.variants[id], o = {}, k;
  for (k in base) o[k] = base[k];
  if (v) for (k in v) o[k] = v[k];
  return o;
}
/* D-299 — placa cea mai subțire în care intră, fără s-o străpungă, partea îmbinării din fața piesei F; null = nu se știe sau se adaptează singură (tenoanele DOMINO) */
var JOINT_WEB = 1, JOINT_HW = /^(minifix|tassello|biscuit|domino|clamex|tenso|bisco|kv|cabineo|invis|divario|housing|plug)$/;
function jointMinT(id) {
  var kind = JOINT_OF_ID[id]; if (!kind || kind === "confirmat" || OPEN_KINDS[kind]) return null;
  var J = jointData(kind, id); if (J.tenon_len) return null;
  if (kind === "kv") return J.t_min;
  var d = kind === "invis" ? J.f_depth : kind === "cabineo" ? Math.max(J.scr_depth, J.depth) : kind === "divario" ? J.depth : J.depth_face != null ? J.depth_face : J.face_depth;
  return d > 0 ? d + JOINT_WEB : null;
}
function jointId(input) {
  var cfg = (input && input.cfg) || {}, id = cfg.hwSel && cfg.hwSel.conn;
  if (!id && typeof root.jointDefaultId === "function") id = root.jointDefaultId();
  return id;
}
function jointKind(input) { return JOINT_OF_ID[jointId(input)] || "minifix"; }

var ORDER = ["fianco", "divisorio", "base", "cielo", "base_cielo", "traversa_cielo", "blat", "ripiano", "portabottiglie_o", "portabottiglie_v", "raft_tast", "raft_sub", "somiera_pan", "somiera_lat", "somiera_cap", "cutie_fond", "cutie_front", "cutie_lat", "schienale", "zoccolo", "traversa", "traversa_spate",
  "frontale", "cassetto_frontale", "cassetto_fianco", "cassetto_fondo", "rama_montant", "rama_traversa", "rama_camp", "contur", "filler"];
var R1 = function (v) { return Math.round(v * 10) / 10; };   // 0,1 mm, UNA volta, in uscita
var AX = ["x", "y", "z"];

/* ------------------------------------------------------------------------ */
/* I PEZZI FISICI: le scatole con lo stesso `pk` sono un pezzo solo (un fianco
   intagliato a L sono due scatole). Si tengono solo i pannelli: il vetro, le
   parti metalliche del cassetto e la ferramenta non si forano qui. */
var PANEL_ROLES = { fianco: 1, base: 1, cielo: 1, base_cielo: 1, traversa_cielo: 1, blat: 1, schienale: 1, ripiano: 1, portabottiglie_o: 1, portabottiglie_v: 1,
  frontale: 1, divisorio: 1, zoccolo: 1, traversa: 1, cassetto_frontale: 1,
  cassetto_fianco: 1, cassetto_fondo: 1,
  /* boiserie cu rame (D-97, D-100): ramele sunt panouri, panoul din câmp intră în canal */
  rama_montant: 1, rama_traversa: 1, rama_camp: 1,
  /* piesa cu contur liber (D-101): conturul exact e pe cutia ei (`cont`), cutiile sunt triunghiuri pentru 3D */
  contur: 1,
  /* rinforzo în spate și filler (D-103): panouri ca toate celelalte */
  traversa_spate: 1, filler: 1, raft_tast: 1, raft_sub: 1, somiera_lat: 1, somiera_cap: 1, somiera_pan: 1, cutie_front: 1, cutie_lat: 1, cutie_fond: 1 };

function isRect(b) {
  if (!b.pc) return true;
  /* blat de masă cu colțuri rotunjite (D-260): poligonul e doar plasa 3D, piesa se taie dreaptă (dreptunghiul circumscris) */
  if (b.rr) return true;
  if (b.pc.length !== 4) return false;
  var q = b.pc;
  return Math.abs(q[0][0] - q[3][0]) < 0.5 && Math.abs(q[1][0] - q[2][0]) < 0.5;
}

function physicalPieces(boxes) {
  var map = {}, order = [];
  for (var i = 0; i < boxes.length; i++) {
    var b = boxes[i];
    if (!b || b.pk == null || !PANEL_ROLES[b.role] || b.kind === "g" || b.kind === "m") continue;
    var k = String(b.pk);
    if (!map[k]) { map[k] = { pk: b.pk, role: b.role, boxes: [], sub: b.sub || null, grp: b.grp || null, wing: b.wing || null, hinge: b.hinge || null, nohandle: !!b.nohandle, hy: b.hy != null ? b.hy : null, hgs: b.hgs || null, aw: !!b.aw, fold: b.fold || null, slideSys: (b.slide && b.slide.sys) || (b.pocket && b.pocket.sys) || (b.fold && b.fold.wing) || null, curved: false, sloped: false, dim: null, edgeH: null }; order.push(k); }
    map[k].boxes.push(b);
    if (!isRect(b)) map[k].curved = true;
    /* panou pe pantă (D-86): conturul în planul vertical și, la tavanul înclinat, dimensiunile reale
       (lungime pe pantă, lățime, grosime), fiindcă cutia de gabarit nu le mai dă. */
    /* D-256: ripiano inclinato — `vp` e doar plasa 3D; piesa taie dreapta, cu dimensiunile ei reale (`dim`) */
    if (b.tilt) { map[k].tilt = b.tilt; if (b.dim) map[k].dim = b.dim; }
    else if (b.vp) { map[k].sloped = true; if (b.dim) map[k].dim = b.dim; if (!map[k].vpPts) { map[k].vpPts = b.vp.pts; map[k].vpAx = b.vp.ax === "x" ? 2 : 0; } }
    if (b.rr) map[k].rr = b.rr;
    if (b.edgeH) map[k].edgeH = b.edgeH;
    if (b.cont) map[k].cont = b.cont;
    if (b.kb) map[k].kb = b.kb;
    if (b.tbl) map[k].tbl = b.tbl;
    if (b.lift) map[k].lift = b.lift;
    if (b.cab) map[k].cab = b.cab;
    if (b.dev) map[k].dev = b.dev;     /* fâșie curbă (D-117): se taie dreaptă, găurile se spun pe lungimea desfășurată */
  }
  return order.map(function (k) {
    var p = map[k], mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
    p.boxes.forEach(function (b) {
      var lo = [b.x0, b.y0, b.z0], hi = [b.x1, b.y1, b.z1];
      for (var a = 0; a < 3; a++) { mn[a] = Math.min(mn[a], lo[a]); mx[a] = Math.max(mx[a], hi[a]); }
    });
    p.min = mn; p.max = mx;
    p.ext = [mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]];
    /* l'asse della grossezza e il piu corto: e cosi per ogni pannello, salvo
       una striscia piu stretta della sua grossezza (18 x 15 in un pannello da
       18): li il piu corto e la larghezza. Allora decide il ruolo, tabella
       ROLE_AXES del nucleo, purche l'asse indicato non sia il piu lungo. */
    var t = 0; for (var a2 = 1; a2 < 3; a2++) if (p.ext[a2] < p.ext[t]) t = a2;
    var ra = typeof axesFor === "function" ? axesFor(p.role) : null;
    var ta = ra ? { L: 0, H: 1, P: 2 }[ra.sp] : null;
    if (ta != null && ta !== t && !p.curved && p.ext[ta] <= 40) {
      var longest = 0; for (var a3 = 1; a3 < 3; a3++) if (p.ext[a3] > p.ext[longest]) longest = a3;
      if (ta !== longest) t = ta;
    }
    if (p.dim) t = 1;          /* tavan sau raft înclinat: la un corp îngust gabaritul e mai scurt pe x decât pe înălțimea pantei */
    p.tAx = t; p.T = p.ext[t];
    p.holes = []; p.grooves = []; p.mills = []; p.slots = [];
    return p;
  });
}

/* il punto e DENTRO il materiale del pezzo (una delle sue scatole)? */
function inside(p, w, eps) {
  eps = eps == null ? 0.01 : eps;
  for (var i = 0; i < p.boxes.length; i++) {
    var b = p.boxes[i];
    if (w[0] >= b.x0 - eps && w[0] <= b.x1 + eps && w[1] >= b.y0 - eps && w[1] <= b.y1 + eps &&
        w[2] >= b.z0 - eps && w[2] <= b.z1 + eps) return true;
  }
  return false;
}
function boxAt(p, w) {
  for (var i = 0; i < p.boxes.length; i++) {
    var b = p.boxes[i];
    if (w[0] >= b.x0 - 0.5 && w[0] <= b.x1 + 0.5 && w[1] >= b.y0 - 0.5 && w[1] <= b.y1 + 0.5 &&
        w[2] >= b.z0 - 0.5 && w[2] <= b.z1 + 0.5) return b;
  }
  return null;
}

/* Un foro in coordinate mondo: entra dalla faccia del pezzo perpendicolare ad
   `ax`, dal lato `side` (+1 = la faccia al valore massimo, si fora verso il
   basso dell'asse; -1 = quella al minimo). `at` = centro sulla superficie. */
function hole(p, ax, side, at, dia, depth, hw, note, through) {
  if (!p) return;
  var w = at.slice();
  p.holes.push({ ax: ax, side: side, w: w, dia: dia, depth: through ? (p.dev ? p.dev.t : p.ext[ax]) : depth,
                 through: !!through, hw: hw || null, note: note || "" });
}

/* D-89 — mânerul după modelul lui (catalog, `hm`): găuri trecute la interax, o gaură pentru buton,
   locaș la freză pentru mânerul încastrat, găuri de fixare pe spate pentru mânerul pe muchie.
   Cotele modelelor sunt date de catalog generice (chk), de verificat pe articolul real. */
function handleOf(cfg, kind) {
  var m = root.handleModel ? root.handleModel(cfg, kind) : null;
  if (m) return m;
  var knob = !!(root.handleIsKnob && root.handleIsKnob(cfg));
  return { id: "gen_man", t: knob ? "knob" : "bar", ia: knob ? 0 : HW_DRILL.handle.interaxis, L: knob ? 30 : HW_DRILL.handle.interaxis + 44, knob: knob };
}
function handleLen(m) { return m.t === "flushR" ? m.d : (m.L || m.ia || 0); }
function placeHandle(out, D, m, o) {
  var hid = "hw_" + out.hw.length, zF = D.max[2], zB = D.min[2], t = m.t, ia = m.ia || 0;
  var ax = o.vertical ? 1 : 0, len = handleLen(m), room = D.ext[ax] - 40;
  if (len > room) out.warnings.push({ piece: D.pk, k: "opsHandleFit" });
  var inst = { id: hid, type: "maniglia", catalog: m.id, piece: D.pk, w: [o.x, o.y, zF], vertical: !!o.vertical,
               ia: ia, knob: !!m.knob, hm: m, T: zF - zB };
  if (m.knob) {
    hole(D, 2, 1, [o.x, o.y, zF], HW_DRILL.handle.dia, 0, hid, "pomello", true);
    inst.note = "Pomello";
  } else if (t === "flush" || t === "flushR") {
    var Lf = t === "flushR" ? m.d : m.L, Wf = t === "flushR" ? m.d : (m.W || 40);
    D.mills.push({ ax: 2, side: 1, c: [o.x, o.y, zF], du: o.vertical ? Wf : Lf, dv: o.vertical ? Lf : Wf,
                   r: Wf / 2, depth: m.depth || 12, through: false, note: "locaș mâner încastrat" });
    inst.note = "Maniglia a incasso " + Lf + (t === "flush" ? "×" + Wf : "") + " mm";
  } else if (t === "edge") {
    /* pe muchia de sus (sertar, ușă joasă) sau pe muchia liberă (ușă înaltă); șuruburi din spate */
    var top = !o.vertical || D.max[1] < 1100, a = Math.max(10, len / 2 - 25);
    if (top) {
      var cx = o.vertical && o.freeX != null ? o.freeX - o.freeS * (len / 2 + 30) : o.x, yt = D.max[1];
      cx = Math.max(D.min[0] + len / 2 + 5, Math.min(D.max[0] - len / 2 - 5, cx));
      hole(D, 2, -1, [cx - a, yt - 10, zB], 3, 8, hid, "vite maniglia a bordo");
      hole(D, 2, -1, [cx + a, yt - 10, zB], 3, 8, hid, "vite maniglia a bordo");
      inst.w = [cx, yt, zF]; inst.vertical = false; inst.edge = { n: 1, s: 1, at: yt };
    } else {
      var xe = o.freeX;
      hole(D, 2, -1, [xe - o.freeS * 10, o.y - a, zB], 3, 8, hid, "vite maniglia a bordo");
      hole(D, 2, -1, [xe - o.freeS * 10, o.y + a, zB], 3, 8, hid, "vite maniglia a bordo");
      inst.w = [xe, o.y, zF]; inst.vertical = true; inst.edge = { n: 0, s: o.freeS, at: xe };
    }
    inst.note = "Maniglia a filo bordo " + len + " mm";
  } else if (t === "edgeRec") {
    /* D-221 — profil îngropat în cant: locaș la freză pe fața ușii, deschis spre muchie (W de la muchie spre interior, `depth` de la față).
       Pe muchia de sus (sertar, ușă joasă) sau pe muchia liberă (ușă înaltă), ca mânerul pe muchie. Cotele (W, depth, raza frezei) sunt
       estimări generice, nu ale unui profil anume: rămân neverificate (`hwVerified` = false) până se măsoară profilul cumpărat. */
    var Wr = m.W || 30, dr = m.depth || 10, rr = m.r != null ? m.r : 3, lowR = !!(o.low && o.vertical && o.freeX != null), topR = !lowR && (!o.vertical || D.max[1] < 1100);
    if (zF - zB - dr < HW_DRILL.handle.edgeRecWeb) out.warnings.push({ piece: D.pk, k: "opsHandleFit" });
    if (topR) {
      var cxr = o.vertical && o.freeX != null ? o.freeX - o.freeS * (len / 2 + 30) : o.x, ytr = D.max[1];
      cxr = Math.max(D.min[0] + len / 2 + 5, Math.min(D.max[0] - len / 2 - 5, cxr));
      D.mills.push({ ax: 2, side: 1, c: [cxr, ytr - Wr / 2, zF], du: len, dv: Wr, r: rr, depth: dr, through: false, hw: hid, note: "locaș profil în cant" });
      inst.w = [cxr, ytr, zF]; inst.vertical = false; inst.edge = { n: 1, s: 1, at: ytr };
    } else {
      var xr = o.freeX;
      if (lowR) o.y = D.min[1] + len / 2;   /* D-292: `cfg.pullLow` — profilul vertical pe muchia liberă, de la marginea de jos (ușile de sus ale bibliotecii) */
      D.mills.push({ ax: 2, side: 1, c: [xr - o.freeS * Wr / 2, o.y, zF], du: Wr, dv: len, r: rr, depth: dr, through: false, hw: hid, note: "locaș profil în cant" });
      inst.w = [xr, o.y, zF]; inst.vertical = true; inst.edge = { n: 0, s: o.freeS, at: xr };
    }
    inst.note = "Maniglia a profilo incassata nel bordo " + len + " mm";
  } else {
    var p1 = [o.x, o.y, zF], p2 = [o.x, o.y, zF]; p1[ax] -= ia / 2; p2[ax] += ia / 2;
    hole(D, 2, 1, p1, HW_DRILL.handle.dia, 0, hid, "maniglia", true);
    hole(D, 2, 1, p2, HW_DRILL.handle.dia, 0, hid, "maniglia", true);
    inst.note = "Maniglia " + ia + " mm";
  }
  out.hw.push(inst);
}
/* D-307: pozițiile cupelor pe o ușă: cele alese de om (corp sau ușă) ori cele automate */
function hingePick(cfg, D, h, nH, eo) {
  if (root.hingeLayout) return root.hingeLayout(h, nH, eo, root.hingeOpt(cfg, D.hgs));
  return { ys: root.positionsHinges ? root.positionsHinges(h, nH, eo) : [eo, h - eo], custom: false, bad: false };
}
/* D-298 — poziția mânerului aleasă de om. Uși: `hdlRef` (top | bottom | center față de ușă, base = de la baza corpului) + `hdlY` până la centrul
   mânerului, `hdlX` de la muchia liberă la gaura cea mai apropiată, `hdlDir` (v | h); `fronts[].hy` = înălțimea centrului pentru o singură ușă, în
   cotele corpului. Sertare: `hdsRef` (top | center) + `hdsY`. Câmpurile lipsă rămân automate, separat. O poziție care nu are loc (gaura la sub
   15 mm de muchie, peste cupa balamalei) nu se mută pe ascuns: rămâne cea automată și se spune (`opsHandlePos`). */
var HPOS_EDGE = 15, HPOS_WEB = 3;
function handlePosFits(D, m, x, y, vertical, topD, frameW) {
  var pocket = m.t === "flush" || m.t === "flushR", half = m.knob ? 0 : pocket ? handleLen(m) / 2 : (m.ia || 0) / 2;
  var hw = pocket ? (m.t === "flushR" ? m.d : (m.W || 40)) / 2 : 0, dx = vertical ? hw : half, dy = vertical ? half : hw;
  if (x - dx < D.min[0] + HPOS_EDGE || x + dx > D.max[0] - HPOS_EDGE || y - dy < D.min[1] + HPOS_EDGE || y + dy > topD - HPOS_EDGE) return false;
  /* ușă cu ramă (vitrină, Shaker): găurile numai pe ramă, nu pe sticlă sau pe panoul subțire */
  if (frameW && (pocket || [-1, 1].some(function (s) {
    var hx = x + s * dx, hy = y + s * dy;
    return Math.min(hx - D.min[0], D.max[0] - hx, hy - D.min[1], topD - hy) > frameW - HPOS_EDGE;
  }))) return false;
  var r = pocket ? 0 : HW_DRILL.handle.dia / 2;
  return !D.holes.some(function (h) {
    if (h.ax !== 2) return false;
    var need = h.dia / 2 + r + HPOS_WEB, px, py;
    if (pocket) { px = Math.max(x - dx, Math.min(x + dx, h.w[0])); py = Math.max(y - dy, Math.min(y + dy, h.w[1])); return Math.hypot(h.w[0] - px, h.w[1] - py) < need; }
    return [-1, 1].some(function (s) { return Math.hypot(h.w[0] - (x + s * dx), h.w[1] - (y + s * dy)) < need; });
  });
}
/* ușă: mânerul pe partea liberă, la înălțimea obișnuită; `cfg` aduce poziția aleasă */
function doorHandle(out, D, m, freeRight, topD, low, cfg) {
  /* span: cât ocupă pe înălțime la așezare; bara și butonul ca până acum (interaxul), restul lungimea lor */
  var len = m.knob ? HW_DRILL.handle.interaxis : (m.ia || handleLen(m)), fe = (m.t === "flush" || m.t === "flushR") ? Math.max(HW_DRILL.handle.from_edge, (m.t === "flushR" ? m.d : (m.W || 40)) / 2 + 20) : HW_DRILL.handle.from_edge;
  var ox = freeRight ? D.max[0] - fe : D.min[0] + fe;
  topD = topD != null ? topD : D.max[1];
  cfg = cfg || {};
  var ref = ["top", "bottom", "center", "base"].indexOf(cfg.hdlRef) >= 0 && (cfg.hdlRef === "center" || +cfg.hdlY > 0) ? cfg.hdlRef : null;
  var hy = D.hy != null && isFinite(+D.hy) ? +D.hy : null, ex = +cfg.hdlX > 0 ? +cfg.hdlX : null, dir = cfg.hdlDir === "v" || cfg.hdlDir === "h" ? cfg.hdlDir : null;
  if (ref || hy != null || ex != null || dir) {
    var fw = cfg.front === "vetro" || cfg.front === "shaker" ? Math.max(45, Math.min(120, +cfg.frameW || 70)) : 0;
    if (fw && !(D.ext[1] > 300 && D.ext[0] > 250 && D.ext[0] - 2 * fw >= 60 && D.ext[1] - 2 * fw >= 60)) fw = 0;   /* aceeași regulă ca în buildModule: fără loc de câmp, ușa rămâne plină */
    var small = m.t === "bar" && topD - D.min[1] < len + 2 * HW_DRILL.handle.min_edge && D.ext[0] >= len + fe + HW_DRILL.handle.min_edge;
    var vert = dir ? dir === "v" : !small, lv = vert ? len : 0, fs = freeRight ? 1 : -1, fx = freeRight ? D.max[0] : D.min[0];
    var pocketL = m.t === "flush" || m.t === "flushR", lh = m.knob ? 0 : pocketL ? handleLen(m) : (m.ia || 0);
    var px = fx - fs * ((ex != null ? ex : vert || !pocketL ? fe : 40) + (vert ? 0 : lh / 2));
    var py = hy != null ? hy : ref === "top" ? topD - +cfg.hdlY : ref === "bottom" ? D.min[1] + +cfg.hdlY : ref === "center" ? (D.min[1] + topD) / 2 : ref === "base" ? +cfg.hdlY
      : small && !vert ? (D.min[1] + topD) / 2 : topD < 1100 ? topD - HW_DRILL.handle.from_top - lv / 2 : D.min[1] > 1300 ? D.min[1] + HW_DRILL.handle.from_top + lv / 2
      : Math.max(D.min[1] + 60 + lv / 2, Math.min(topD - 60 - lv / 2, HW_DRILL.handle.tall_y));
    if (m.t !== "edge" && m.t !== "edgeRec" && handlePosFits(D, m, px, py, vert, topD, fw)) {
      placeHandle(out, D, m, { vertical: vert, x: px, y: py, freeX: fx, freeS: fs });
      out.hw[out.hw.length - 1].e = Math.abs(fx - px) - (vert ? 0 : lh / 2);
      return;
    }
    out.warnings.push({ piece: D.pk, k: "opsHandlePos" });
  }
  /* ușă mai joasă decât interaxul pe verticală (ușiță deasupra sertarelor): mânerul se pune culcat, altfel găurile ies din piesă */
  if (m.t === "bar" && topD - D.min[1] < len + 2 * HW_DRILL.handle.min_edge && D.ext[0] >= len + fe + HW_DRILL.handle.min_edge)
    return placeHandle(out, D, m, { vertical: false, x: freeRight ? D.max[0] - fe - len / 2 : D.min[0] + fe + len / 2, y: (D.min[1] + topD) / 2 });
  var yc = topD < 1100 ? topD - HW_DRILL.handle.from_top - len / 2
         : D.min[1] > 1300 ? D.min[1] + HW_DRILL.handle.from_top + len / 2
         : Math.max(D.min[1] + 60 + len / 2, Math.min(topD - 60 - len / 2, HW_DRILL.handle.tall_y));
  /* ușă joasă: nicio gaură a mânerului nu iese din ușă (D-103). Mânerul se mută în sus/jos cât să rămână `min_edge` de muchii;
     dacă nu încape deloc, se centrează și `opsHandleFit` avertizează. */
  { var lo = D.min[1] + HW_DRILL.handle.min_edge + len / 2, hi = topD - HW_DRILL.handle.min_edge - len / 2;
    yc = lo <= hi ? Math.max(lo, Math.min(hi, yc)) : (D.min[1] + topD) / 2; }
  placeHandle(out, D, m, { vertical: true, low: !!low, x: ox, y: yc, freeX: freeRight ? D.max[0] : D.min[0], freeS: freeRight ? 1 : -1 });
}

/* un foro sulla stessa faccia che si sovrapporrebbe a questo? */
function clash(p, ax, side, w, dia, web) {   // web = puntea minimă între două găuri (implicit 0,5 mm)
  for (var i = 0; i < p.holes.length; i++) {
    var h = p.holes[i];
    if (h.ax !== ax || (h.side !== side && !h.through)) continue;
    var d2 = 0;
    for (var a = 0; a < 3; a++) if (a !== ax) d2 += (h.w[a] - w[a]) * (h.w[a] - w[a]);
    if (Math.sqrt(d2) < (h.dia + dia) / 2 + (web == null ? 0.5 : web)) return true;
  }
  return false;
}

/* o gaură oarbă de pe fața opusă, neconcentrică, pe care aceasta ar atinge-o în grosimea piesei? (cea concentrică devine una trecută, în localize) */
function clashBehind(p, ax, side, w, dia, depth) {
  return p.holes.some(function (h) {
    if (h.ax !== ax || h.side === side || h.through || h.depth + depth < p.ext[ax] - 0.5) return false;
    var d2 = 0; for (var a = 0; a < 3; a++) if (a !== ax) d2 += (h.w[a] - w[a]) * (h.w[a] - w[a]);
    return d2 > 0.01 && Math.sqrt(d2) < (h.dia + dia) / 2 + 1.5;
  });
}

/* gaura glisierei încape în panou (cel puțin 3 mm de material până la muchie) și nu taie o gaură de îmbinare a lui, din cant sau din față?
   Celelalte găuri de glisieră nu contează: șuruburile din cele două fețe ale unui despărțitor se văd în localize. */
function slideHoleFits(p, side, w) {
  var S = HW_DRILL.slide, r = S.dia / 2, a;
  for (a = 1; a < 3; a++) if (w[a] < p.min[a] + 5.5 || w[a] > p.max[a] - 5.5) return false;
  var x0 = side > 0 ? p.max[0] - S.depth : p.min[0], x1 = side > 0 ? p.max[0] : p.min[0] + S.depth;
  return !p.holes.some(function (h) {
    if (/guida/.test(h.note)) return false;
    var lo = [], hi = [], hr = h.dia / 2;
    for (a = 0; a < 3; a++) {
      if (a !== h.ax) { lo[a] = h.w[a] - hr; hi[a] = h.w[a] + hr; }
      else { lo[a] = h.side > 0 ? p.max[a] - h.depth : p.min[a]; hi[a] = h.side > 0 ? p.max[a] : p.min[a] + h.depth; }
    }
    if (hi[0] <= x0 || lo[0] >= x1) return false;
    if (h.ax === 0) return Math.hypot(h.w[1] - w[1], h.w[2] - w[2]) < hr + r + 1.5;
    return w[1] + r + 1.5 > lo[1] && w[1] - r - 1.5 < hi[1] && w[2] + r + 1.5 > lo[2] && w[2] - r - 1.5 < hi[2];
  });
}

/* ------------------------------------------------------------------------ */
/* Il pannello VERTICALE (fianco o tramezzo) piu vicino a `x`, nella direzione
   `dir` (-1 = a sinistra, la sua faccia destra; +1 = a destra, la sua faccia
   sinistra), che copre la quota y e la profondita z. */
function panelBeside(pcs, x, dir, y, z, tol) {
  tol = tol == null ? 30 : tol;
  var best = null, bd = 1e9;
  for (var i = 0; i < pcs.length; i++) {
    var p = pcs[i];
    if (p.tAx !== 0 || (p.role !== "fianco" && p.role !== "divisorio")) continue;
    var face = dir < 0 ? p.max[0] : p.min[0];
    var d = dir < 0 ? x - face : face - x;
    /* un pannello a oltre `tol` dal bordo non e quello contro cui lavora la
       cerniera: la basetta andrebbe forata su un fianco lontano. Meglio
       nessun pannello (avviso opsNoHingePanel) che un foro sul pezzo sbagliato. */
    if (d < -tol || d > tol || d > bd) continue;
    if (!inside(p, [(p.min[0] + p.max[0]) / 2, y, z], 0.5)) continue;
    best = p; bd = d;
  }
  return best;
}

/* Le posizioni di una giunzione lungo la sua lunghezza [a,b]: due a
   `end_dist` dai capi, una in mezzo oltre `mid_over`. */
function jointPositions(a, b) {
  var M = HW_DRILL.minifix, out = [], span = b - a;
  /* sub 2×end_dist + 30 cele doua pozitii ar cadea una peste alta (sau la mai putin
     de un diametru de excentric): o singura fixare, la mijloc (de ex. traversa de 100 mm) */
  if (span < 2 * M.end_dist + 30) return [(a + b) / 2];
  out.push(b - M.end_dist); if (span > M.mid_over) out.push((a + b) / 2); out.push(a + M.end_dist);
  return out;
}
/* Pozitii echidistante, cu pasul maxim `pitch`: de la `end` de capete, cel putin doua
   (una la mijloc daca nu incap doua). */
function evenPositions(a, b, end, pitch, minSpan) {
  var span = b - a;
  if (span < 2 * end + (minSpan || 30)) return [(a + b) / 2];
  var n = Math.max(2, Math.ceil((span - 2 * end) / pitch) + 1), out = [];
  for (var i = 0; i < n; i++) out.push(a + end + (span - 2 * end) * i / (n - 1));
  return out;
}
/* pozitiile de fixare ale ghidajului, de la fata dulapului: seria din fisele
   producatorului dupa NL; cea mai apropiata NL din tabel daca nu e una exacta */
function slidePositions(cfg, nl) {
  var S = HW_DRILL.slide, id = typeof root.slideGuidaId === "function" ? root.slideGuidaId(cfg) : null, ser = id && (S.series[id] || S.series[S.alias[id]]);
  if (!ser) return { list: S.positions, src: null, approx: false };
  if (ser.nl) {
    var row = null;
    ser.nl.forEach(function (r) { if (nl >= r[0] - 0.5 && nl <= r[1] + 0.5) row = r; });
    var approx = !row;
    if (!row) row = nl < ser.nl[0][0] ? ser.nl[0] : ser.nl[ser.nl.length - 1];
    return { list: ser.front.concat(row[2]).sort(function (a, b) { return a - b; }), src: ser.src, approx: approx };
  }
  var best = null, bd = 1e9;
  Object.keys(ser.nlExact).forEach(function (k) { var d = Math.abs(+k - nl); if (d < bd) { bd = d; best = +k; } });
  return { list: ser.front.concat(ser.nlExact[best]), src: ser.src, approx: bd > 12 };
}

/* canal drept in fata unei piese: centrul `at`, axa lunga `la`, lungime, grosime, adancime */
function slot(p, ax, side, at, la, len, thk, depth, hw, note) {
  if (!p) return;
  p.slots.push({ ax: ax, side: side, w: at.slice(), la: la, len: len, thk: thk, depth: depth, hw: hw || null, note: note || "" });
}

/* adâncimea carcasei Minifix după grosimea piesei: carcasa cea mai mare care încape, coborâtă cât axa ei (A) să cadă pe axa tijei, la mijlocul grosimii
   (25 mm: carcasa de 23, 16,5 + 1 = 17,5). Înainte: 12,5 sub 19 mm și 13,5 de la 19 în sus, și la 25 mm, unde axa tijei e la 12,5. */
function camDepth(T) {
  var L = HW_DRILL.minifix.housings, h = L[0];
  L.forEach(function (x) { if (T >= x[0] - 0.05) h = x; });
  return Math.round((h[2] + Math.max(0, (T || 19) / 2 - h[1])) * 10) / 10;
}

/* Una giunzione di testa: il pezzo `E` (che arriva col suo bordo) contro la
   faccia del pezzo `F`. Minifix + tassello a ogni posizione.
   eAx = l'asse lungo cui E arriva su F (la normale della faccia di F);
   eSide = +1 se il bordo di E che tocca F e al massimo di eAx.
   sAx = l'asse lungo cui si distribuiscono le posizioni.
   camAx/camSide = la faccia di E dove sta la tazza dell'eccentrico. */
function joint(E, F, eAx, eSide, sAx, lo, hi, camAx, camSide, out) {
  var kind = out.joint || "minifix";
  if (kind !== "minifix") return jointOther(kind, E, F, eAx, eSide, sAx, lo, hi, camAx, out, camSide);
  var M = HW_DRILL.minifix, D = HW_DRILL.dowel;
  var edge = eSide > 0 ? E.max[eAx] : E.min[eAx];
  var mid = (E.min[camAx] + E.max[camAx]) / 2;          // meta grossezza di E
  var camD = camDepth(E.T);
  var inward = -eSide;
  var pos = jointPositions(lo, hi), c = (lo + hi) / 2, dowelAt = [];   /* dowelAt: dornurile deja puse pe această îmbinare (D-176: la span 130–172 mm cele două dornuri ajungeau unul peste altul, V5) */
  pos.forEach(function (s, i) {
    var id = out.hw.length;
    var inst = { id: "hw_" + id, type: "minifix", catalog: "haf_minifix", piece: E.pk, against: F.pk,
                 w: null, note: "Minifix 15 + perno" };
    var p = [0, 0, 0]; p[eAx] = edge; p[camAx] = mid; p[sAx] = s;
    /* bullone nella faccia di F, gambo nel bordo di E, tazza sulla faccia di E */
    hole(F, eAx, -eSide, p.slice(), M.bolt_dia, M.bolt_depth, inst.id, "perno minifix");
    hole(E, eAx, eSide, p.slice(), M.shank_dia, M.cam_dist, inst.id, "gambo minifix");
    var cam = p.slice(); cam[eAx] = edge + inward * M.cam_dist;
    cam[camAx] = camSide > 0 ? E.max[camAx] : E.min[camAx];
    hole(E, camAx, camSide, cam, M.cam_dia, camD, inst.id, "eccentrico minifix");
    inst.w = cam; inst.dir = { ax: camAx, side: camSide }; inst.edge = p.slice(); inst.eAx = eAx; inst.eSide = eSide;
    out.hw.push(inst);
    /* tassello verso il centro della giunzione */
    var sd = s + (s > c ? -D.offset : D.offset);
    if (sd <= lo + 8 || sd >= hi - 8) return;
    if (dowelAt.some(function (z) { return Math.abs(z - sd) < D.dia + 2; })) return;
    /* la deschideri de 122–142 mm, 32 mm de la un șurub cade peste celălalt: un singur diblu, la mijloc */
    if (pos.some(function (z) { return Math.abs(z - sd) < D.dia + 2; })) { if (dowelAt.length) return; sd = c; }
    dowelAt.push(sd);
    var did = "hw_" + out.hw.length;
    var q = p.slice(); q[sAx] = sd;
    hole(F, eAx, -eSide, q.slice(), D.dia, D.face_depth, did, "tassello");
    hole(E, eAx, eSide, q.slice(), D.dia, D.len - D.face_depth, did, "tassello");
    out.hw.push({ id: did, type: "tassello", catalog: "tassello_8x35", piece: E.pk, against: F.pk,
                  w: q, eAx: eAx, eSide: eSide, note: "Tassello Ø8×35" });
  });
}


/* confirmat / tasel / lamelle / domino: aceeasi geometrie de capat (E vine cu
   muchia pe fata lui F), alt fel de legatura. Pozitia pe grosimea lui E: la mijloc. */
function jointOther(kind, E, F, eAx, eSide, sAx, lo, hi, camAx, out, camSide) {
  var J = jointData(kind, out.jointId), edge = eSide > 0 ? E.max[eAx] : E.min[eAx];
  if (OPEN_KINDS[kind]) return root.EBOpen.opsJoint(kind, J, { E: E, F: F, eAx: eAx, eSide: eSide, sAx: sAx, lo: lo, hi: hi, camAx: camAx, camSide: camSide, out: out, hole: hole, even: evenPositions,
    pos: jointPositions2, legacyB: HW_DRILL.minifix.cam_dist });
  if (J.tenon_len) {   /* tenon cu lungime dată: în fața piesei F intră cel mult grosimea ei minus 4 mm (și cel mult jumătate), restul în muchia lui E */
    var df = Math.min(J.tenon_len / 2, Math.max(8, Math.floor((F.T || 19) - 4)));
    J = Object.assign({}, J, { depth_face: df, depth: J.tenon_len - df });
  }
  var mid = (E.min[camAx] + E.max[camAx]) / 2;
  var pos = kind === "confirmat" ? jointPositions2(lo, hi, J.end, J.mid_over) : evenPositions(lo, hi, J.end, J.pitch, kind === "dowel" ? 30 : Math.max(J.len, J.len_face || 0));
  pos.forEach(function (s) {
    var id = "hw_" + out.hw.length, p = [0, 0, 0]; p[eAx] = edge; p[camAx] = mid; p[sAx] = s;
    if (kind === "confirmat") {
      /* surubul trece prin fata exterioara a lui F si intra in muchia lui E */
      hole(F, eAx, eSide, p.slice(), J.through_dia, 0, id, "confirmat", true);
      hole(E, eAx, eSide, p.slice(), J.pilot_dia, J.pilot_depth, id, "pilot confirmat");
      out.hw.push({ id: id, type: "confirmat", catalog: "gen_confirmat", piece: E.pk, against: F.pk, w: p.slice(), eAx: eAx, eSide: eSide, sAx: sAx, camAx: camAx, note: "Confirmat 7×50" });
    } else if (kind === "dowel") {
      hole(F, eAx, -eSide, p.slice(), J.dia, J.face_depth, id, "tassello");
      hole(E, eAx, eSide, p.slice(), J.dia, J.len - J.face_depth, id, "tassello");
      out.hw.push({ id: id, type: "tassello", catalog: "gen_dowel", piece: E.pk, against: F.pk, w: p.slice(), eAx: eAx, eSide: eSide, note: "Tassello Ø8×35" });
    } else if (kind === "divario") {
      /* canalul P-System în fața lui F și două găuri Ø 8 la 32 mm în muchia lui E, la mijlocul grosimii lui E (D-141) */
      slot(F, eAx, -eSide, p.slice(), sAx, J.len, J.thk, J.depth, id, "canal divario");
      [-1, 1].forEach(function (k) { var hp = p.slice(); hp[sAx] = p[sAx] + k * J.hole_pitch / 2; hole(E, eAx, eSide, hp, J.hole_dia, J.hole_depth, id, "foro divario"); });
      out.hw.push({ id: id, type: "divario", catalog: out.jointId || "lam_divario_p18", piece: E.pk, against: F.pk, w: p.slice(), eAx: eAx, eSide: eSide, sAx: sAx, camAx: camAx, note: J.note });
    } else if (kind === "cabineo") {
      /* buzunarul în fața lui E (trei găuri Ø 15 la 11,2 mm, prima la 3,6 mm de capăt) și șurubul Ø 5 în fața lui F, cu axa la 5 mm de fața lui E (D-140) */
      var face = E.min[camAx];
      for (var q = 0; q < J.n; q++) { var cp = p.slice(); cp[eAx] = edge - eSide * (J.from_end + J.dia / 2 + q * J.step); cp[camAx] = face; hole(E, camAx, -1, cp, J.dia, J.depth, id, "foro connettore"); }
      var sp = p.slice(); sp[camAx] = face + J.axis;
      hole(F, eAx, -eSide, sp, J.scr_dia, J.scr_depth, id, "foro vite");
      out.hw.push({ id: id, type: "cabineo", catalog: out.jointId || "lam_cabineo_8", piece: E.pk, against: F.pk, w: p.slice(), eAx: eAx, eSide: eSide, sAx: sAx, camAx: camAx, camSide: -1, face: face, note: J.note });
    } else if (kind === "invis") {
      /* două găuri Ø 12 pe aceeași axă: 37 mm în muchia lui E, 32/14 mm în fața lui F; axa la 9–15 mm de fața lui E (D-140) */
      var ip = p.slice(); ip[camAx] = E.min[camAx] + Math.max(J.axis_min, Math.min(J.axis_max, (E.T || 19) / 2));
      hole(E, eAx, eSide, ip.slice(), J.dia, J.e_depth, id, "foro invis");
      hole(F, eAx, -eSide, ip.slice(), J.dia, J.f_depth, id, "foro invis");
      out.hw.push({ id: id, type: "invis", catalog: out.jointId || "lam_invis_mx2_30", piece: E.pk, against: F.pk, w: ip.slice(), eAx: eAx, eSide: eSide, sAx: sAx, camAx: camAx, stud: J.stud, note: J.note });
    } else if (kind === "kv") {
      /* conector Festool D8: canal de tenon D8 în fața lui F (15 mm), canal în muchia lui E (28 mm) și bușon Ø 15 în fața lui E, la bore_x de muchie (D-139) */
      var T = E.T || 19;
      if (T < J.t_min - 0.01 || T > J.t_max + 0.01) out.warnings.push({ piece: E.pk, k: "opsKvThick" });
      slot(F, eAx, -eSide, p.slice(), sAx, J.len, J.thk, J.face_depth, id, "canal domino");
      slot(E, eAx, eSide, p.slice(), sAx, J.len, J.thk, J.edge_depth, id, "canal domino");
      var bp = p.slice(); bp[eAx] = edge - eSide * J.bore_x; bp[camAx] = E.min[camAx];      // fața lui E cu valoare mică pe axa grosimii
      hole(E, camAx, -1, bp, J.bore_dia, J.bore_depth, id, "foro connettore");
      out.hw.push({ id: id, type: "kv", catalog: out.jointId || "fes_kv_d8_50", piece: E.pk, against: F.pk, w: p.slice(), eAx: eAx, eSide: eSide, sAx: sAx, camAx: camAx, camSide: -1, T: T,
                    note: J.note });
    } else {
      var nm = { biscuit: "lamella", clamex: "clamex", tenso: "tenso", bisco: "bisco" }[kind] || "domino";
      var cat = kind === "biscuit" ? (out.jointId || "gen_biscuit") : kind === "domino" ? (out.jointId || "fes_domino") : (out.jointId || "lam_clamex");
      slot(F, eAx, -eSide, p.slice(), sAx, J.len_face || J.len, J.thk, J.depth_face, id, "canal " + nm);
      slot(E, eAx, eSide, p.slice(), sAx, J.len, J.thk, J.depth, id, "canal " + nm);
      out.hw.push({ id: id, type: kind, catalog: cat, piece: E.pk, against: F.pk, w: p.slice(), eAx: eAx, eSide: eSide, sAx: sAx, camAx: camAx,
                    note: J.note || (kind === "biscuit" ? "Lamello #20" : "Festool Domino 8×40") });
    }
  });
}
function jointPositions2(a, b, end, over) {
  var span = b - a;
  if (span < 2 * end + 30) return [(a + b) / 2];
  var o = [b - end]; if (span > over) o.push((a + b) / 2); o.push(a + end); return o;
}

/* ------------------------------------------------------------------------ */
/* Corpul de colț (angolare): aripa B e construită ca un corp de sine stătător (lățime L2) și apoi rotită/oglindită în plan
   (`rot` pe fiecare cutie). Tot ce știe modelul de operații despre fronturi, balamale, mânere, glisiere și suporturi de raft
   presupune fața corpului pe +z, deci aripa B se calculează în cadrul ei LOCAL (cutiile originale, `loc`) și abia apoi
   referințele în lume (`_w`, `_ax`, `_side`, min/max) trec prin aceeași transformare ca cutiile (D-103). Coordonatele pe fața 5 (x, y)
   rămân cele ale corpului de sine stătător, adică exact ce se debitează. */
function wingXform(rot) {
  var int = rot.k !== "ext", dx = !!rot.dx, sx = int ? 1 : -1, sz = int ? (dx ? -1 : 1) : (dx ? 1 : -1);
  return {
    /* (x, y, z) local -> lume: int dx [L−z, zA+x] · int sx [z, zA+x] · ext dx [L+z, −x] · ext sx [−z, −x] */
    pt: function (w) { return [(dx ? rot.L : 0) + sz * w[2], w[1], (int ? rot.zA : 0) + sx * w[0]]; },
    perm: [2, 1, 0], sign: [sx, 1, sz]
  };
}
/* Corpuri compuse (D-118): un birou cu corp de sertare. Fiecare corp (cutiile cu `body` + `loc`) se calculează în cadrul LUI local,
   cu cfg și G proprii, apoi tot ce are coordonate în lume se mută cu `off`. Restul cutiilor (blatul, laterala, spatele) merg ca
   înainte. Fixarea corpului de blat nu e în model (nu se găurește între corpuri). */
function generateBodies(input) {
  var boxes0 = input.boxes, isBody = function (b) { return b && b.body && b.loc; };
  var main = boxes0.filter(function (b) { return !isBody(b); });
  var res = generate({ boxes: main, cfg: input.cfg, G: input.G });
  var ids = {}, order = [];
  boxes0.forEach(function (b) { if (isBody(b)) { if (!ids[b.body.id]) { ids[b.body.id] = []; order.push(b.body.id); } ids[b.body.id].push(b); } });
  var shift3 = function (a, off) { return [a[0] + off[0], a[1] + off[1], a[2] + off[2]]; };
  var is3 = function (a) { return Array.isArray(a) && a.length === 3 && a.every(function (v) { return typeof v === "number"; }); };
  order.forEach(function (id) {
    var bs = ids[id], body = bs[0].body, off = body.off, xf = body.xf || null;
    /* rotire în plan cu ±90° în jurul lui y (D-121): a>0: (x,z) -> (z+ox, −x+oz); a<0: (x,z) -> (−z+ox, x+oz). Axa locală i devine
       perm[i] în lume, cu semnul sign[i] (ca la aripa B a corpului de colț). Corpul rotit își marchează feroneria cu `wing:"B"`: viewer-ul nu o
       desenează (nu desen greșit); găurile din fișa piesei sunt corecte. */
    var perm = [2, 1, 0], sign = xf ? (xf.a > 0 ? [-1, 1, 1] : [1, 1, -1]) : null;
    var pt = xf ? function (w) { return xf.a > 0 ? [w[2] + xf.ox, w[1], -w[0] + xf.oz] : [-w[2] + xf.ox, w[1], w[0] + xf.oz]; } : function (w) { return shift3(w, off); };
    var box2 = function (lo, hi) { var A = pt(lo), B = pt(hi); return [[Math.min(A[0], B[0]), Math.min(A[1], B[1]), Math.min(A[2], B[2])], [Math.max(A[0], B[0]), Math.max(A[1], B[1]), Math.max(A[2], B[2])]]; };
    var locals = bs.map(function (b) { var o = {}; for (var k in b.loc) o[k] = b.loc[k]; o.pk = b.pk; if (b.grp) o.grp = b.grp; return o; });
    var G = null;
    try { if (root.deriveCarcass && root.carcassParams) G = root.deriveCarcass(root.carcassParams(body.cfg, {})); } catch (e) { G = null; }
    var r = generate({ boxes: locals, cfg: body.cfg, G: G });
    var base = res.hw.length, rid = function (x) { var m = /^hw_(\d+)$/.exec(String(x || "")); return m ? "hw_" + (+m[1] + base) : x; };
    r.hw.forEach(function (h) {
      h.id = rid(h.id); h.body = id;
      for (var k in h) if (is3(h[k])) h[k] = pt(h[k]);
      if (xf) {
        h.wing = "B";
        if (h.dir) h.dir = { ax: perm[h.dir.ax], side: h.dir.side * sign[h.dir.ax] };
        if (h.eAx != null) { var le = h.eAx; h.eAx = perm[le]; if (h.eSide != null) h.eSide = h.eSide * sign[le]; }
        if (h.sAx != null) h.sAx = perm[h.sAx];
        if (h.camAx != null) h.camAx = perm[h.camAx];
      }
    });
    r.pieces.forEach(function (p) {
      p.body = id; var mm = box2(p.min, p.max); p.min = mm[0]; p.max = mm[1];
      p.operations.forEach(function (o) {
        if (o.hw) o.hw = rid(o.hw);
        if (o._w) { o._w = pt(o._w); if (xf) { var la = o._ax; o._side = o._side * sign[la]; o._ax = perm[la]; } }
        if (o._lo && o._hi) { var q2 = box2(o._lo, o._hi); o._lo = q2[0]; o._hi = q2[1]; }
      });
    });
    res.hw = res.hw.concat(r.hw); res.pieces = res.pieces.concat(r.pieces); res.warnings = res.warnings.concat(r.warnings);
  });
  res.pieces.sort(function (a, b) {
    var ka = typeof a.pk === "number" ? a.pk : 1e9, kb = typeof b.pk === "number" ? b.pk : 1e9;
    return (ORDER.indexOf(a.role) - ORDER.indexOf(b.role)) || (ka - kb) || (String(a.pk) < String(b.pk) ? -1 : 1);
  });
  res.pieces.forEach(function (p, i) { p.n = i + 1; });
  return res;
}
function generate(input) {
  var boxes0 = (input && input.boxes) || [];
  if (boxes0.some(function (b) { return b && b.body && b.loc; })) return generateBodies(input);
  if (!boxes0.some(function (b) { return b && b.wing === "B" && b.loc && b.rot; })) return generate1(input);
  var cfg0 = (input && input.cfg) || {};
  var isB = function (b) { return b && b.wing === "B" && b.loc && b.rot; };
  var rot = boxes0.filter(isB)[0].rot, X = wingXform(rot);
  var A = boxes0.filter(function (b) { return !isB(b); });
  var Bl = boxes0.filter(isB).map(function (b) { var o = {}; for (var k in b.loc) o[k] = b.loc[k]; o.pk = b.pk; o.grp = b.grp; o.wing = "B"; return o; });
  var cfgB = {}; for (var k in cfg0) cfgB[k] = cfg0[k]; cfgB.L = Math.max(300, +cfg0.L2 || 900);
  var ra = generate1({ boxes: A, cfg: cfg0, G: input.G }), rb = generate1({ boxes: Bl, cfg: cfgB, G: input.G });
  var off = ra.hw.length;
  var rid = function (id) { var m = /^hw_(\d+)$/.exec(String(id || "")); return m ? "hw_" + (+m[1] + off) : id; };
  rb.hw.forEach(function (h) { h.id = rid(h.id); h.wing = "B"; ["w", "seat", "plate"].forEach(function (k) { if (h[k]) h[k] = X.pt(h[k]); }); });
  rb.pieces.forEach(function (p) {
    p.wing = "B"; p.frame = "B-local";
    var lo = X.pt(p.min), hi = X.pt(p.max);
    p.min = [Math.min(lo[0], hi[0]), Math.min(lo[1], hi[1]), Math.min(lo[2], hi[2])];
    p.max = [Math.max(lo[0], hi[0]), Math.max(lo[1], hi[1]), Math.max(lo[2], hi[2])];
    p.operations.forEach(function (o) {
      if (o.hw) o.hw = rid(o.hw);
      if (o._w) { o._w = X.pt(o._w); o._side = o._side * X.sign[o._ax]; o._ax = X.perm[o._ax]; }
      if (o._lo && o._hi) { var l2 = X.pt(o._lo), h2 = X.pt(o._hi); o._lo = [Math.min(l2[0], h2[0]), Math.min(l2[1], h2[1]), Math.min(l2[2], h2[2])]; o._hi = [Math.max(l2[0], h2[0]), Math.max(l2[1], h2[1]), Math.max(l2[2], h2[2])]; }
    });
  });
  var out = { schema_version: ra.schema_version, units: ra.units, verificat: ra.verificat, joint: ra.joint, jointId: ra.jointId,
              pieces: ra.pieces.concat(rb.pieces), hw: ra.hw.concat(rb.hw), warnings: ra.warnings.concat(rb.warnings) };
  out.pieces.sort(function (a, b) {
    var ka = typeof a.pk === "number" ? a.pk : 1e9, kb = typeof b.pk === "number" ? b.pk : 1e9;
    return (ORDER.indexOf(a.role) - ORDER.indexOf(b.role)) || (ka - kb) || (String(a.pk) < String(b.pk) ? -1 : 1);
  });
  out.pieces.forEach(function (p, i) { p.n = i + 1; });
  return out;
}
function generate1(input) {
  var boxes = (input && input.boxes) || [], cfg = (input && input.cfg) || {}, G = input && input.G;
  var out = { schema_version: "1.0", units: "mm", verificat: HW_DRILL.verificat,
              pieces: [], hw: [], warnings: [], joint: jointKind(input), jointId: JOINT_OF_ID[jointId(input)] ? jointId(input) : null };
  var pcs = physicalPieces(boxes);
  if (!pcs.length) return out;
  /* D-256: ripiano inclinato — nu intra în găurire (fără suporți verificați): se scoate din `pcs` cât se găurește, apoi se pune la loc în listă */
  var tiltPcs = pcs.filter(function (p) { return p.tilt; });
  if (tiltPcs.length) {
    pcs = pcs.filter(function (p) { return !p.tilt; });
    tiltPcs.forEach(function (p) { out.warnings.push({ piece: p.pk, k: "opsTiltNoDrill" }); });
  }
  /* D-257: portsticla — separatoarele și despărțitoarele nu se găuresc (îmbinarea e de stabilit pe piesa reală): ies din `pcs` cât se găurește, apoi se pun la loc */
  var winePcs = pcs.filter(function (p) { return p.role === "portabottiglie_o" || p.role === "portabottiglie_v"; });
  if (winePcs.length) {
    pcs = pcs.filter(function (p) { return p.role !== "portabottiglie_o" && p.role !== "portabottiglie_v"; });
    out.warnings.push({ piece: winePcs[0].pk, k: "opsWineNoDrill" });
  }
  /* D-258: rafturile de sticlă (cutii «g», nu panouri) nu se găuresc: găurile pinilor în laterale nu se generează, cotele nu sunt din sursă */
  var glassShelf = boxes.filter(function (b) { return b && b.role === "ripiano_vetro"; });
  if (glassShelf.length) out.warnings.push({ piece: glassShelf[0].pk, k: "opsGlassNoDrill" });
  /* D-260: blatul mesei cu colțuri rotunjite se taie drept; raza (frezare pe contur) nu e în operații */
  pcs.forEach(function (p) { if (p.rr) out.warnings.push({ piece: p.pk, k: "opsTableRoundNote" }); });
  var byRole = function (r) { return pcs.filter(function (p) { return p.role === r; }); };
  var H = HW_DRILL;
  /* găurirea balamalei alese (ebanist-hinges.js, prin `hingeGeom(cfg)` din aplicație): cupă, dornuri, placuță. Fără alegere, cea din HW_DRILL. */
  var HG = H.hinge, HGM = null, HGM_NOTED = {}, HGM_FIT = {};
  if (root.hingeGeom) { var hg = root.hingeGeom(cfg); if (hg) { HG = Object.assign({}, H.hinge, hg); if (hg.noGeom) out.warnings.push({ piece: null, k: "opsHingeNoGeom" });
    /* balamale de la alte mărci (ebanist-hinges-more.js): ce nu e în datele producătorului NU se completează cu cotele Blum — se sare și se spune */
    if (hg.more) { HGM = hg; HG.plate = Object.assign({}, H.hinge.plate, hg.plate || {}); } } }
  /* push = niente maniglia; un profilo gola scelto in catalogo, nemmeno: in
     tutti e due i casi il frontale non ha fori di maniglia; neanche con la raza (D-117) */
  var hingeSel = (cfg.handles === "push" || cfg.handles === "gola" || cfg.handles === "raza") ? "push"
    : (root.handleIsProfile && root.handleIsProfile(cfg)) ? "profilo" : "maniglia";

  /* --- 1. giunzioni della cassa: base/cielo/ripiani fissi fra i verticali -- */
  var horiz = pcs.filter(function (p) {
    return p.tAx === 1 && !p.curved && !p.sloped && (p.role === "base" || p.role === "cielo" || p.role === "base_cielo" ||
           p.role === "traversa_cielo" || (p.role === "ripiano" && cfg.shelfType === "fisso"));
  });
  horiz.forEach(function (E) {
    var yMid = (E.min[1] + E.max[1]) / 2;
    [-1, 1].forEach(function (end) {
      var edgeX = end < 0 ? E.min[0] : E.max[0];
      var F = null;
      for (var i = 0; i < pcs.length; i++) {
        var q = pcs[i];
        if (q === E || q.tAx !== 0 || (q.role !== "fianco" && q.role !== "divisorio")) continue;
        var face = end < 0 ? q.max[0] : q.min[0];
        if (Math.abs(face - edgeX) > 0.6) continue;
        if (!inside(q, [(q.min[0] + q.max[0]) / 2, yMid, (E.min[2] + E.max[2]) / 2], 0.5)) continue;
        F = q; break;
      }
      if (!F) return;
      /* la profondita comune ai due pezzi, sulla scatola del fianco che la
         base tocca davvero (un fianco a L ne ha due) */
      var fb = boxAt(F, [(F.min[0] + F.max[0]) / 2, yMid, (E.min[2] + E.max[2]) / 2]) || F;
      var lo = Math.max(E.min[2], fb.z0 != null ? fb.z0 : F.min[2]), hi = Math.min(E.max[2], fb.z1 != null ? fb.z1 : F.max[2]);
      /* la tazza sulla faccia nascosta: la base da sotto, il cielo da sopra */
      var camSide = (E.role === "cielo" || E.role === "traversa_cielo") ? 1 : -1;
      joint(E, F, 0, end, 2, lo, hi, 1, camSide, out);
    });
  });

  /* --- 2. i tramezzi fra base e cielo ------------------------------------- */
  byRole("divisorio").forEach(function (E) {
    if (E.tAx !== 0) return;
    var xMid = (E.min[0] + E.max[0]) / 2;
    [-1, 1].forEach(function (end) {
      var edgeY = end < 0 ? E.min[1] : E.max[1];
      var F = null;
      for (var i = 0; i < pcs.length; i++) {
        var q = pcs[i];
        if (q === E || q.tAx !== 1 || q.sloped || !(q.role === "base" || q.role === "cielo" || q.role === "base_cielo" ||
            (q.role === "ripiano" && cfg.shelfType === "fisso"))) continue;
        var face = end < 0 ? q.max[1] : q.min[1];
        if (Math.abs(face - edgeY) > 0.6) continue;
        if (!inside(q, [xMid, (q.min[1] + q.max[1]) / 2, (E.min[2] + E.max[2]) / 2], 0.5)) continue;
        F = q; break;
      }
      if (!F) return;
      var eb = boxAt(E, [xMid, edgeY - end * 1, (E.min[2] + E.max[2]) / 2]) || E;
      var lo = Math.max(F.min[2], eb.z0 != null ? eb.z0 : E.min[2]), hi = Math.min(F.max[2], eb.z1 != null ? eb.z1 : E.max[2]);
      joint(E, F, 1, end, 2, lo, hi, 0, 1, out);
    });
  });

  /* --- 2b. tavanul din doua traverse (D-72): tramezzul urca pana la ele si se
         prinde de amandoua, fata si spate. Cu cielo plin il gaseste bucla de sus. */
  byRole("divisorio").forEach(function (E) {
    if (E.tAx !== 0) return;
    var xMid = (E.min[0] + E.max[0]) / 2;
    pcs.forEach(function (q) {
      if (q.role !== "traversa_cielo" || q.tAx !== 1) return;
      if (Math.abs(q.min[1] - E.max[1]) > 0.6) return;
      if (xMid < q.min[0] - 0.5 || xMid > q.max[0] + 0.5) return;
      var lo = Math.max(q.min[2], E.min[2]), hi = Math.min(q.max[2], E.max[2]);
      if (hi - lo < 20) return;
      joint(E, q, 1, 1, 2, lo, hi, 0, 1, out);
    });
  });

  /* --- 2c. rinforzo (D-103): traversa din spate se prinde cu câte un minifix de laterala sau despărțitorul de la fiecare capăt;
         piesa e prea îngustă (100 mm) pentru mai mult de o fixare pe capăt. Tazza stă pe fața dinspre perete, ascunsă. */
  byRole("traversa_spate").forEach(function (E) {
    if (E.tAx !== 2) return;
    var yMid = (E.min[1] + E.max[1]) / 2, zMid = (E.min[2] + E.max[2]) / 2;
    [-1, 1].forEach(function (end) {
      var edgeX = end < 0 ? E.min[0] : E.max[0], F = null;
      for (var i = 0; i < pcs.length; i++) {
        var q = pcs[i];
        if (q === E || q.tAx !== 0 || (q.role !== "fianco" && q.role !== "divisorio")) continue;
        var face = end < 0 ? q.max[0] : q.min[0];
        if (Math.abs(face - edgeX) > 0.6) continue;
        if (!inside(q, [(q.min[0] + q.max[0]) / 2, yMid, zMid], 0.5)) continue;
        F = q; break;
      }
      if (!F) { out.warnings.push({ piece: E.pk, k: "opsNoRailPanel" }); return; }
      joint(E, F, 0, end, 1, E.min[1], E.max[1], 2, -1, out);
    });
  });

  /* --- 2d. Keku (prindere filler): femela pe cielo sau pe lateralul corpului, masculul pe fața dinapoi a fillerului; fiecare
         plăcuță are 2 găuri la 32 mm între ele, linia găurilor la 37 mm de muchie (fișa producătorului). Pe cielo/lateral cei 37 mm
         se măsoară de la muchia din față. Ø2 × 10 mm (cotă din atelier). Dacă sub poziția unui Keku nu e panou, se spune. */
  byRole("filler").forEach(function (F) {
    var K = root.KEKU; if (!K || !root.kekuPos) return;
    var tA = F.tAx, ax = [0, 1, 2].filter(function (a) { return a !== tA; });
    var lenAx = F.ext[ax[0]] >= F.ext[ax[1]] ? ax[0] : ax[1], widAx = lenAx === ax[0] ? ax[1] : ax[0];
    /* filler mai îngust decât linia găurilor (37 mm de muchie + 6 mm): masculul ar cădea în afara piesei (V1); nicio prindere Keku, cu avertisment */
    if (F.ext[widAx] < K.front + 6) { out.warnings.push({ piece: F.pk, k: "opsKekuNarrow" }); return; }
    var L = F.ext[lenAx], pos = root.kekuPos(L), half = K.hole_pitch / 2, plate = K.plate_len / 2;
    var panels = pcs.filter(function (q) { return q !== F; });
    var find = function (pred) { for (var i = 0; i < panels.length; i++) if (pred(panels[i])) return panels[i]; return null; };
    var sideF = 0, Q = null, fem = null, male = null;   // fem / male: { p, ax, side, base: [x,y,z] (cu lenAx de completat) }
    var covers = function (q, c) { return q.min[lenAx] <= c - plate + 0.5 && q.max[lenAx] >= c + plate - 0.5; };
    var ok = true;
    pos.forEach(function (d, idx) {
      var c = F.min[lenAx] + d, id = "keku_" + out.hw.length + "_" + idx, pF = null, pM = null, M = null, FM = null;
      if (tA === 2 && widAx === 1) {
        /* filler de sus: femela pe fața de sus a cielo-ului, masculul pe fața dinapoi, la 37 mm de muchia de jos */
        Q = find(function (q) { return q.tAx === 1 && Math.abs(q.max[1] - F.min[1]) < 1.2 && covers(q, c); });
        FM = Q && { p: Q, ax: 1, side: 1, at: function (u) { var w = [0, 0, 0]; w[lenAx] = u; w[1] = Q.max[1]; w[2] = Q.max[2] - K.front; return w; } };
        M = { p: F, ax: 2, side: -1, at: function (u) { var w = [0, 0, 0]; w[lenAx] = u; w[1] = F.min[1] + K.front; w[2] = F.min[2]; return w; } };
      } else if (tA === 2 && widAx === 0) {
        /* filler lateral: femela pe fața exterioară a laterală, masculul pe fața dinapoi, la 37 mm de muchia spre corp */
        var right = !find(function (q) { return q.tAx === 0 && Math.abs(q.min[0] - F.max[0]) < 1.2 && covers(q, c); });
        Q = find(function (q) { return q.tAx === 0 && (right ? Math.abs(q.max[0] - F.min[0]) < 1.2 : Math.abs(q.min[0] - F.max[0]) < 1.2) && covers(q, c); });
        FM = Q && { p: Q, ax: 0, side: right ? 1 : -1, at: function (u) { var w = [0, 0, 0]; w[lenAx] = u; w[0] = right ? Q.max[0] : Q.min[0]; w[2] = Q.max[2] - K.front; return w; } };
        M = { p: F, ax: 2, side: -1, at: function (u) { var w = [0, 0, 0]; w[lenAx] = u; w[0] = right ? F.min[0] + K.front : F.max[0] - K.front; w[2] = F.min[2]; return w; } };
      } else if (tA === 0) {
        /* capac lateral: femela pe fața de sus a cielo-ului, la 37 mm de fața interioară a capacului; masculul pe fața interioară, la 37 mm de muchia de jos */
        var left = !!find(function (q) { return q.tAx === 1 && Math.abs(q.min[0] - F.max[0]) < 1.2 && Math.abs(q.max[1] - F.min[1]) < 1.2 && covers(q, c); });
        Q = find(function (q) { return q.tAx === 1 && (left ? Math.abs(q.min[0] - F.max[0]) < 1.2 : Math.abs(q.max[0] - F.min[0]) < 1.2) && Math.abs(q.max[1] - F.min[1]) < 1.2 && covers(q, c); });
        FM = Q && { p: Q, ax: 1, side: 1, at: function (u) { var w = [0, 0, 0]; w[lenAx] = u; w[1] = Q.max[1]; w[0] = left ? F.max[0] + K.front : F.min[0] - K.front; return w; } };
        M = { p: F, ax: 0, side: left ? 1 : -1, at: function (u) { var w = [0, 0, 0]; w[lenAx] = u; w[1] = F.min[1] + K.front; w[0] = left ? F.max[0] : F.min[0]; return w; } };
      } else return;
      [c - half, c + half].forEach(function (u) {
        hole(M.p, M.ax, M.side, M.at(u), K.hole_dia, K.hole_depth, id, "keku mascul");
        if (FM) hole(FM.p, FM.ax, FM.side, FM.at(u), K.hole_dia, K.hole_depth, id, "keku femela");
      });
      if (!FM) ok = false;
    });
    if (!ok) out.warnings.push({ piece: F.pk, k: "opsKekuNoPanel" });
  });

  /* --- 3b. tavan înclinat (D-86): îmbinările cu un panou înclinat sau cu muchie oblică nu se găuresc
         în pasul 1. Piesa iese în model fără operații pe muchia oblică, cu avertisment: cotele cer
         o piesă reală (bevel) înainte să meargă în mașină. */
  pcs.forEach(function (p) { if (p.sloped && p.role !== "frontale") out.warnings.push({ piece: p.pk, k: "opsSlope" }); });

  /* --- 4. ante: cerniere (tazza + tasselli sull'anta, basetta sul fianco) e
         maniglie. Il lato cerniera e quello scritto sull'anta (`fronts[].hinge`);
         se non c'e, prima meta a sinistra, seconda a destra. */
  /* U.16: ușa basculantă nu are cupă de balama, iar găurile mecanismului (pe lateral și pe ușă) NU se generează: cotele din desenele
     producătorilor nu sunt încă confruntate cu un produs real (sensul unor cote a fost citit din imagine). Se spune, nu se inventează. */
  /* D-297: panoul frontal fix nu are balamale, cupe sau mâner; prinderea lui (lipire, șuruburi din spate, conectori) o alege atelierul: se spune, nu se inventează */
  pcs.forEach(function (p) { if (p.role === "frontale" && p.sub === "fixfront") out.warnings.push({ piece: p.pk, k: "opsFixedNoDrill" }); });
  pcs.forEach(function (p) { if (p.role === "frontale" && p.sub === "lift") out.warnings.push({ piece: p.pk, k: "opsLiftNoDrill" }); });
  /* push / acționare electrică / suspendare alese explicit pe corp (ebanist-open.js): instanțe pentru 3D, găurile TIP-ON și Tipmatic, avertismente */
  if (root.EBOpen && root.EBOpen.opsDevices && cfg.hwSel && (cfg.hwSel.push || cfg.hwSel.pushd || cfg.hwSel.susp)) root.EBOpen.opsDevices(out, { pcs: pcs, cfg: cfg, hole: hole, HW_DRILL: H });
  /* U.17: unități de colț / scoase / mecanisme de mișcare (cfg.cu): găurile mecanismelor, ale cărucioarelor și ale frontului legat NU se generează
     (sursele nu dau cota și muchia de referință complete); cufront / flap nu primesc nici cupe de balama, nici mâner */
  if (cfg && cfg.cu) out.warnings.push({ piece: null, k: "opsCornerNoDrill" });
  /* U.17: sisteme glisante / escamotabile / aripă din catalog — găurile de carucioare, ghidaje și balamale NU se generează: cotele din documentele producătorilor
     sunt citite din desene, fără reper confirmat al muchiei. Se spune, nu se inventează. */
  pcs.forEach(function (p) { if (p.role === "frontale" && p.slideSys) out.warnings.push({ piece: p.pk, k: "opsSlideNoDrill" }); });
  var doors = pcs.filter(function (p) { return p.role === "frontale" && p.sub === "door" && p.tAx === 2; });
  var rows = {};
  doors.forEach(function (d) { var k = Math.round(d.min[1]) + "|" + Math.round(d.max[1]); (rows[k] = rows[k] || []).push(d); });
  Object.keys(rows).sort().forEach(function (k) {
    var ds = rows[k].slice().sort(function (a, b) { return a.min[0] - b.min[0]; }), n = ds.length;
    ds.forEach(function (D, i) {
      if (D.curved) { out.warnings.push({ piece: D.pk, k: "opsCurved" }); return; }
      var hingeLeft = D.hinge === "left" ? true : D.hinge === "right" ? false : (n === 1 ? true : i < n / 2);
      D.hingeLeft = hingeLeft;      /* o ține 4d (front cu rază): colțul rotunjit e de partea opusă balamalelor */
      var hEdge = hingeLeft ? D.min[0] : D.max[0], inw = hingeLeft ? 1 : -1;
      /* ușă trapezoidală (D-86, pasul 2): balamalele se așază pe înălțimea muchiei mai scunde, ca să rămână în contur */
      var h = D.edgeH ? Math.min(D.edgeH[0], D.edgeH[1]) : D.ext[1], topD = D.min[1] + h, nH = root.hingeCountFor ? root.hingeCountFor(cfg, h, D.ext[0]) : root.hingeCount ? root.hingeCount(h) : (h < 900 ? 2 : h < 1600 ? 3 : h < 2000 ? 4 : 5);
      if (HGM && root.EBHingesMore) {
        /* verificările producătorului: grosimea, înălțimea, lățimea și greutatea ușii față de graficele lui (greutatea din densitatea materialului, ca la mecanismele de ridicare) */
        var dens = root.hingeDensity ? root.hingeDensity(cfg) : null, kgD = dens ? root.EBHingesMore.doorKg(h, D.ext[0], D.T, dens) : 0;
        root.EBHingesMore.fit(HGM.hwId, { th: D.T, h: h, w: D.ext[0], kg: kgD }).forEach(function (w) {
          var k = "opsHinge" + { th: "Th", h: "H", w: "W", kg: "Kg" }[w.k]; if (HGM_FIT[k + D.pk]) return; HGM_FIT[k + D.pk] = 1;
          out.warnings.push({ piece: D.pk, k: k, v: w.v, lo: w.lo == null ? "—" : w.lo, hi: w.hi == null ? "—" : w.hi, n: w.n });
        });
      }
      var eo = (G && G.in && G.in.edge_offset) || 100;
      var HL = hingePick(cfg, D, h, nH, eo), ys = HL.ys;
      if (HL.bad) out.warnings.push({ piece: D.pk, k: "opsHingePos" });
      else if (HL.custom && ys.length < nH) out.warnings.push({ piece: D.pk, k: "opsHingeFew", v: ys.length, n: nH });
      var distCant = (G && G.foratura && G.foratura.dist_cant) || 5, cupD = (G && G.foratura && G.foratura.prof) || 12.5;
      if (HG.tb && (distCant < HG.tb[0] || distCant > HG.tb[1])) out.warnings.push({ piece: D.pk, k: "opsHingeTB", tb: distCant });
      /* adâncimea cupei: a balamalei, unde sursa o dă; unde dă numai minimul, cea mai mare dintre minim și setarea proiectului */
      if (HGM) { if (HGM.cup_depth != null) cupD = HGM.cup_depth; else if (HGM.cup_depth_min != null) cupD = Math.max(cupD, HGM.cup_depth_min); }
      /* ușă prea joasă: cupa și tasealele balamalei ies din piesă, rămân la sub 3 mm de muchie sau se ating cu ale balamalei vecine (A3 audit 14.11): se spune, nu se mută nimic */
      var hreach = Math.max(HG.cup_dia / 2, HG.dowels === false ? 0 : HG.dowel_spacing / 2 + HG.dowel_dia / 2);
      if (ys.some(function (yy, i) { return yy - hreach < 2.99 || yy + hreach > h - 2.99 || (i && Math.abs(yy - ys[i - 1]) < 2 * hreach + 2.99); })) out.warnings.push({ piece: D.pk, k: "opsHingeShort" });
      var cx = hEdge + inw * (distCant + HG.cup_dia / 2), zIn = D.min[2];
      var P = panelBeside(pcs, hEdge + inw * 1, hingeLeft ? -1 : 1, D.min[1] + h / 2, zIn - 30, 30);
      if (!P) out.warnings.push({ piece: D.pk, k: "opsNoHingePanel" });
      var noHoles = !!(HGM && HGM.noDrill);   /* sticlă, cadru de aluminiu, tăietură specială: nicio gaură de balama în panou */
      if (HGM && root.EBHingesMore) root.EBHingesMore.opsNotes(HGM).forEach(function (k) { if (!HGM_NOTED[k]) { HGM_NOTED[k] = 1; out.warnings.push({ piece: D.pk, k: k }); } });
      ys.forEach(function (yy) {
        var y = D.min[1] + yy, id = "hw_" + out.hw.length;
        if (!noHoles) hole(D, 2, -1, [cx, y, zIn], HG.cup_dia, cupD, id, "tazza cerniera");
        if (HG.dowels !== false && !noHoles) {
          var dxw = cx + inw * HG.dowel_offset;
          hole(D, 2, -1, [dxw, y - HG.dowel_spacing / 2, zIn], HG.dowel_dia, HG.dowel_depth, id, "tassello cerniera");
          hole(D, 2, -1, [dxw, y + HG.dowel_spacing / 2, zIn], HG.dowel_dia, HG.dowel_depth, id, "tassello cerniera");
        }
        var inst = { id: id, type: "cerniera", catalog: "blum_71b3550", piece: D.pk, against: P ? P.pk : null,
                     w: [cx, y, zIn], hingeLeft: hingeLeft, note: "Cerniera + basetta" };
        if (hg) inst.hingeChosen = true;
        if (HGM) inst.g = Object.assign({}, HGM.d3, { plateLine: HG.plate_front, platePitch: HG.plate_spacing, plateHoles: !!HGM.plateHoles, dowels: !!(HGM.dowels && !noHoles) });   /* desenul 3D: numai cotele din date + cele efective */
        if (P) {
          var fx = hingeLeft ? P.max[0] : P.min[0], zp = zIn - HG.plate_front, hor = HG.plate && HG.plate.kind === "horizontal", pd = hingeLeft ? 1 : -1;
          /* linia placuței se măsoară de la fața dinapoi a ușii (= fața corpului la ușa aplicată), nu de la muchia panoului: un despărțitor stă retras (20 mm)
             față de laterale, iar pe el balamaua ar cădea la 57 mm de ușă */
          /* placuța cruciformă: două găuri pe verticală (y ± pas/2) la `plate_front` de față; cea orizontală: două găuri pe adâncime, la același y */
          if (!HGM || HGM.plateHoles) {
            [0, 1].forEach(function (k) {
              var pw = hor ? [fx, y, zp - k * HG.plate_spacing] : [fx, y + (k - 0.5) * HG.plate_spacing, zp], m = HG.plate_dia / 2 + 3;
              /* despărțitorul se oprește sub traversă sau sub bază: gaura care ar cădea pe muchia lui nu se dă, se spune */
              if (pw[1] < P.min[1] + m || pw[1] > P.max[1] - m || pw[2] < P.min[2] + m || pw[2] > P.max[2] - m) { out.warnings.push({ piece: P.pk, k: "opsPlateOut" }); return; }
              hole(P, 0, pd, pw, HG.plate_dia, HG.plate_depth, id, "basetta cerniera");
            });
          }
          inst.plate = [fx, y, zp];
        }
        out.hw.push(inst);
      });
      if (D.aw) {
        var A = H.antiwarp, fx0 = hingeLeft ? D.max[0] - A.from_free_edge : D.min[0] + A.from_free_edge;
        if (D.ext[1] > 2 * A.end_margin + 50 && D.T > A.groove_d + 3) {
          D.grooves.push({ lo: [fx0 - A.groove_w / 2, D.min[1] + A.end_margin, D.min[2]],
                           hi: [fx0 + A.groove_w / 2, D.max[1] - A.end_margin, D.min[2] + A.groove_d],
                           note: "canal profil anti-curbare" });
        } else out.warnings.push({ piece: D.pk, k: "opsAwThin" });
      }
      if (hingeSel === "maniglia" && !D.nohandle) doorHandle(out, D, handleOf(cfg, "door"), hingeLeft, topD, cfg.pullLow, cfg);
    });
  });

  /* --- 4a. LED (D-157): canal 6×6 sub tavan, pe toată lățimea lui. Numai la „sub plafon”: la lungimea introdusă nu știm pe ce panou
         stă banda, deci nu se emite nimic (nu se ghicește). Tavanul de tip traversă nu are față de dedesubt întreagă: avertisment. */
  /* benzi LED verticale pe lateralele corpului (D-182): cfg.ledRuns = [{on:"left"|"right", len?}], canal 6×6 pe fața exterioară a lateralului, lângă muchia din față;
     lungimea implicită = lungimea lateralului − 80 mm. Pe lângă (nu în loc de) „led:top”. */
  if (cfg && Array.isArray(cfg.ledRuns) && cfg.ledRuns.length) {
    var LGv = H.led, sidesV = pcs.filter(function (q) { return q.role === "fianco" && q.tAx === 0; }).sort(function (a, b) { return a.min[0] - b.min[0]; });
    cfg.ledRuns.forEach(function (r) {
      if (r && r.on === "under") {   /* D-264: corp suspendat — lumina de sub corp, pe muchia din față a bazei (fără soclu); aceeași instanță `ledh`, deci același desen în cameră */
        var bs = pcs.filter(function (q) { return q.role === "base" && q.tAx === 1 && !q.tbl && !q.sloped && !q.curved; }).sort(function (a2, b2) { return a2.min[1] - b2.min[1]; })[0];
        if (!bs) return;
        var lnU = +r.len > 0 ? +r.len : bs.max[0] - bs.min[0] - 40, xmU = (bs.min[0] + bs.max[0]) / 2;
        if (!(lnU > 0) || lnU > bs.max[0] - bs.min[0] + 1e-6) return;
        out.hw.push({ id: "hw_" + out.hw.length, type: "ledh", catalog: "emu_5220220", piece: bs.pk, w: [xmU, bs.min[1], bs.max[2] - 30], x0: xmU - lnU / 2, x1: xmU + lnU / 2, len: lnU, note: "Bandă LED 6×6 sub corp suspendat" });
        return;
      }
      if (r && r.on === "plinth") {   /* bandă orizontală sub corp, pe fața soclului (lumina de la podea); fără canal: banda se lipește */
        var zs = pcs.filter(function (q) { return q.role === "zoccolo"; })[0];
        if (!zs) return;
        var lnP = +r.len > 0 ? +r.len : zs.max[0] - zs.min[0] - 40, xm = (zs.min[0] + zs.max[0]) / 2;
        if (!(lnP > 0) || lnP > zs.max[0] - zs.min[0] + 1e-6) return;
        out.hw.push({ id: "hw_" + out.hw.length, type: "ledh", catalog: "emu_5220220", piece: zs.pk, w: [xm, zs.min[1] + 8, zs.max[2]], x0: xm - lnP / 2, x1: xm + lnP / 2, len: lnP, note: "Bandă LED 6×6 sub corp" });
        return;
      }
      var sd = r && r.on === "left" ? sidesV[0] : r && r.on === "right" ? sidesV[sidesV.length - 1] : null;
      if (!sd || !(sd.T > LGv.d + 3)) return;
      var lf = r.on === "left", y0 = sd.min[1] + 60, ln = +r.len > 0 ? +r.len : sd.max[1] - sd.min[1] - 80, y1 = y0 + ln;
      if (!(ln > 0) || y1 > sd.max[1]) return;
      var zHi = sd.max[2] - LGv.from_front, xa = lf ? sd.min[0] : sd.max[0] - LGv.d, xc = lf ? sd.min[0] + LGv.d / 2 : sd.max[0] - LGv.d / 2;
      sd.grooves.push({ lo: [xa, y0, zHi - LGv.w], hi: [xa + LGv.d, y1, zHi], note: "canal bandă LED 6×6 vertical" });
      out.hw.push({ id: "hw_" + out.hw.length, type: "ledv", catalog: "emu_5220220", piece: sd.pk, w: [xc, y0, zHi - LGv.w / 2], y0: y0, y1: y1, len: ln, side: lf ? -1 : 1, note: "Bandă LED 6×6 vertical" });
    });
  }
  if (cfg && cfg.led === "top") {
    var LG = H.led, ledTop = pcs.filter(function (q) { return q.role === "cielo" && q.tAx === 1 && !q.tbl && !q.sloped && !q.curved; })[0];
    /* D-264: `ledAt` = cota (mm de la pardoseală) a feței de JOS a unui raft; banda LED stă sub acel raft (corp înalt, dulăpior de sus peste nișă), nu sub tavan.
       Fără `ledAt` = banda sub cielo ca înainte. Un raft la cota aceea care nu există = niciun canal + avertisment `opsLedNoTop`. */
    if (cfg.ledAt > 0) ledTop = pcs.filter(function (q) { return q.role === "ripiano" && q.tAx === 1 && !q.tbl && !q.sloped && !q.curved && Math.abs(q.min[1] - cfg.ledAt) < 1.5; })
      .sort(function (a2, b2) { return (b2.max[0] - b2.min[0]) - (a2.max[0] - a2.min[0]); })[0];
    if (ledTop && ledTop.T > LG.d + 3) {
      var zHi = ledTop.max[2] - LG.from_front;
      ledTop.grooves.push({ lo: [ledTop.min[0], ledTop.min[1], zHi - LG.w], hi: [ledTop.max[0], ledTop.min[1] + LG.d, zHi],
                            note: "canal bandă LED 6×6" });
      /* instanțele din spațiu, pentru 3D (banda aprinsă/stinsă) și pentru lista de feronerie */
      out.hw.push({ id: "hw_" + out.hw.length, type: "led", catalog: "emu_5220220", piece: ledTop.pk,
                    w: [(ledTop.min[0] + ledTop.max[0]) / 2, ledTop.min[1], zHi - LG.w / 2], x0: ledTop.min[0], x1: ledTop.max[0],
                    len: ledTop.max[0] - ledTop.min[0], note: "Bandă LED 6×6" });
      var ledSide = pcs.filter(function (q) { return q.role === "fianco" && q.tAx === 0; }).sort(function (a, b) { return b.min[0] - a.min[0]; })[0];
      /* piciorul lateral al L-ului: canal vertical pe fața dinăuntru a lateralului, de la tavan până sub întrerupător */
      if (ledSide && ledSide.T > LG.d + 3) {
        var swR = (cfg.ledSw === "door" ? LG.door.dia : LG.sw.dia) / 2, sideZ = ledSide.max[2] - LG.side.from_front;
        var yTop = ledTop.min[1], yBot = yTop - LG.sw.below_top - swR - LG.side.past;
        ledSide.grooves.push({ lo: [ledSide.min[0], yBot, sideZ - LG.w], hi: [ledSide.min[0] + LG.d, yTop, sideZ],
                               note: "canal bandă LED lateral 6×6" });
      }
      if (ledSide && cfg.ledSw === "door") out.hw.push({ id: "hw_" + out.hw.length, type: "leddoor", catalog: "haf_833_89_059", piece: ledSide.pk,
                    w: [(ledSide.min[0] + ledSide.max[0]) / 2, ledTop.min[1] - LG.door.below_top, ledSide.max[2]], dia: LG.door.dia, depth: LG.door.depth, note: "Senzor pe ușă Loox" });
      else if (ledSide) out.hw.push({ id: "hw_" + out.hw.length, type: "leddim", catalog: "haf_833_89_133", piece: ledSide.pk,
                    w: [ledSide.min[0], ledTop.min[1] - LG.sw.below_top, ledTop.max[2] - LG.sw.from_front], dir: -1,
                    dia: LG.sw.dia, mount: cfg.ledSw === "hidden" ? "hidden" : "visible", note: "Dimmer Loox" });
    } else out.warnings.push({ piece: ledTop ? ledTop.pk : null, k: "opsLedNoTop" });
  }

  /* --- 4b. pachete pliante (U.9, D-87): balamale între foi și mâner pe foaia liberă.
         Foile nu se prind de lateral: atârnă pe șină, deci nu au bază pe flanc. */
  var packs = {};
  pcs.forEach(function (p) {
    if (p.role === "frontale" && p.sub === "fold" && p.fold && p.tAx === 2) (packs[p.fold.i] = packs[p.fold.i] || []).push(p);
  });
  Object.keys(packs).sort(function (a, b) { return a - b; }).forEach(function (pi) {
    var ls = packs[pi].slice().sort(function (a, b) { return a.min[0] - b.min[0]; });
    var F = H.fold, eo = (G && G.in && G.in.edge_offset) || 100;
    for (var j = 0; j < ls.length - 1 && !ls[0].fold.wing; j++) {   /* U.17: la sistemele „wing” balamalele centrale sunt ale sistemului (nu se găuresc cupe generice) */
      var A = ls[j], B = ls[j + 1];
      var h = A.ext[1], nH = root.hingeCount ? root.hingeCount(h) : (h < 900 ? 2 : h < 1600 ? 3 : h < 2000 ? 4 : 5);
      var HL = hingePick(cfg, A, h, nH, eo), ys = HL.ys;
      if (HL.bad && !j) out.warnings.push({ piece: A.pk, k: "opsHingePos" });
      var cx = A.max[0] - (F.dist_cant + F.cup_dia / 2), zA = A.min[2], zB = B.min[2];
      ys.forEach(function (yy) {
        var y = A.min[1] + yy, id = "hw_" + out.hw.length;
        hole(A, 2, -1, [cx, y, zA], F.cup_dia, F.cup_depth, id, "tazza cerniera pliante");
        var px = B.min[0] + F.plate_from_edge;
        hole(B, 2, -1, [px, y - F.plate_spacing / 2, zB], F.plate_dia, F.plate_depth, id, "basetta cerniera pliante");
        hole(B, 2, -1, [px, y + F.plate_spacing / 2, zB], F.plate_dia, F.plate_depth, id, "basetta cerniera pliante");
        out.hw.push({ id: id, type: "cerniera_pliante", catalog: "blum_71b3550", piece: A.pk, against: B.pk,
                      w: [cx, y, zA], plate: [px, y, zB], note: "Cerniera tra le ante (pacchetto)" });
      });
    }
    /* mânerul stă pe foaia de la capătul liber al pachetului */
    var stackLeft = ls[0].hinge === "left", D = stackLeft ? ls[ls.length - 1] : ls[0];
    if (hingeSel === "maniglia" && D && !D.nohandle) doorHandle(out, D, handleOf(cfg, "door"), stackLeft, undefined, cfg.pullLow, cfg);
  });

  /* --- 4c. gola frezată (D-89): canal pe spatele muchiei de sus, pe fiecare front --- */
  if (cfg.handles === "gola" && cfg.golaType === "fresata") {
    var GF = H.golaFresata;
    pcs.forEach(function (p) {
      var isF = (p.role === "frontale" && (p.sub === "door" || p.sub === "fold")) || (p.role === "cassetto_frontale" && p.sub === "drawer");
      if (!isF || p.tAx !== 2 || p.sloped) return;
      p.grooves.push({ lo: [p.min[0], p.max[1] - GF.w, p.min[2]], hi: [p.max[0], p.max[1], p.min[2] + GF.d], note: "gola fresata 45°" });
      out.hw.push({ id: "hw_" + out.hw.length, type: "gola_fresata", catalog: null, piece: p.pk,
                    w: [(p.min[0] + p.max[0]) / 2, p.max[1], p.max[2]], x0: p.min[0], x1: p.max[0], zB: p.min[2], d: GF.d, note: "Gola fresata" });
    });
  }

  /* --- 4d. front cu decupaj în rază (D-117): colțul rotunjit ca operație de contur pe piesa fizică, nu piesă cu altă formă.
         Distinta rămâne la cota finită; rotunjirea apare în ops, în foaia piesei, în DXF și în CSV. --- */
  if (cfg.handles === "raza") {
    var RZ = H.raza, rReq = +cfg.razaR > 0 ? +cfg.razaR : RZ.rDef, mode = cfg.razaCorner || "auto";
    pcs.forEach(function (p) {
      var isD = p.role === "frontale" && p.sub === "door", isDr = p.role === "cassetto_frontale" && p.sub === "drawer";
      if (!(isD || isDr) || p.tAx !== 2 || p.sloped || p.curved || p.cont || p.fold) return;
      var x0 = p.min[0], x1 = p.max[0], y0 = p.min[1], y1 = p.max[1], z = p.min[2], w = x1 - x0, h = y1 - y0;
      if (rReq < RZ.rMin - 1e-9) { out.warnings.push({ piece: p.pk, k: "opsRazaSmall" }); return; }
      if (rReq > Math.min(w, h) / 2 + 1e-9) { out.warnings.push({ piece: p.pk, k: "opsRazaBig" }); return; }
      if (rReq * (Math.SQRT2 - 1) < RZ.grip - 1e-9) out.warnings.push({ piece: p.pk, k: "opsRazaGrip" });
      /* sus sau jos: „auto” = jos când muchia de sus e prea sus ca să ajungi cu mâna */
      var end = mode === "top" || mode === "bottom" || mode === "both" ? mode : (y1 > RZ.autoTop ? "bottom" : "top");
      /* de partea muchiei de deschidere: opusul balamalelor; un sertar are ambele colțuri */
      var sides = isDr || p.hingeLeft == null ? ["L", "R"] : (p.hingeLeft ? ["R"] : ["L"]);
      var want = {};
      sides.forEach(function (sd) {
        if (end === "top" || end === "both") want["T" + sd] = 1;
        if (end === "bottom" || end === "both") want["B" + sd] = 1;
      });
      /* conturul antiorar în planul x,y; sfert de cerc = bulge tan(22,5°) */
      var bg = Math.tan(Math.PI / 8), r = rReq, pts = [];
      var cor = [["BL", x0, y0], ["BR", x1, y0], ["TR", x1, y1], ["TL", x0, y1]];
      /* ordinea antiorară BL→BR→TR→TL; la un colț rotunjit: punct de intrare cu bulge pozitiv (arc convex antiorar), apoi punct de ieșire */
      cor.forEach(function (c) {
        if (want[c[0]]) {
          var inP, outP;
          if (c[0] === "BL") { inP = [x0, y0 + r]; outP = [x0 + r, y0]; }
          else if (c[0] === "BR") { inP = [x1 - r, y0]; outP = [x1, y0 + r]; }
          else if (c[0] === "TR") { inP = [x1, y1 - r]; outP = [x1 - r, y1]; }
          else { inP = [x0 + r, y1]; outP = [x0, y1 - r]; }
          pts.push([inP[0], inP[1], z, bg]); pts.push([outP[0], outP[1], z, 0]);
        } else pts.push([c[1], c[2], z, 0]);
      });
      if (!Object.keys(want).length) return;
      p.cont = { pts: pts, ccw: true, note: "colț în rază" };
      p.razaR = r;
    });
  }

  /* --- 5. cassetti: frontale (maniglia) e guide sui pannelli di fianco ----- */
  var grps = {}, moWarned = false, slideWarned = {};
  boxes.forEach(function (b) { if (b && b.grp) (grps[b.grp] = grps[b.grp] || []).push(b); });
  Object.keys(grps).sort().forEach(function (g) {
    var bs = grps[g], fr = null, body = bs.filter(function (b) { return b.sub === "dbox"; });
    for (var i = 0; i < pcs.length; i++) if (pcs[i].grp === g && pcs[i].role === "cassetto_frontale") { fr = pcs[i]; break; }
    if (fr && hingeSel === "maniglia" && fr.sub === "drawer") {
      var hmS = handleOf(cfg, "drawer"), lenS = handleLen(hmS);
      var yc = fr.ext[1] > 250 && !(cfg.drwFrame > 0) ? fr.max[1] - H.handle.from_top : (fr.min[1] + fr.max[1]) / 2;
      /* D-294: pe un front cu ramă frezată mânerul stă în mijlocul câmpului, nu pe ramă */
      if (hmS.t === "edge" || hmS.t === "edgeRec") yc = fr.max[1];
      var ys = cfg.hdsRef === "center" ? (fr.min[1] + fr.max[1]) / 2 : cfg.hdsRef === "top" && +cfg.hdsY > 0 ? fr.max[1] - +cfg.hdsY : null;   /* D-298 */
      if (ys != null) {
        if (hmS.t !== "edge" && hmS.t !== "edgeRec" && handlePosFits(fr, hmS, (fr.min[0] + fr.max[0]) / 2, ys, false, fr.max[1])) yc = ys;
        else out.warnings.push({ piece: fr.pk, k: "opsHandlePos" });
      }
      placeHandle(out, fr, hmS, { vertical: false, x: (fr.min[0] + fr.max[0]) / 2, y: yc });
    }
    if (!body.length) return;
    var x0 = 1e9, x1 = -1e9, y0 = 1e9, z0 = 1e9, z1 = -1e9;
    body.forEach(function (b) { x0 = Math.min(x0, b.x0); x1 = Math.max(x1, b.x1); y0 = Math.min(y0, b.y0); z0 = Math.min(z0, b.z0); z1 = Math.max(z1, b.z1); });
    var y = y0 + H.slide.lift, nl = z1 - z0;
    /* pozițiile glisierei se măsoară de la fața dinapoi a frontalului (= fața corpului la frontalul aplicat), aceeași în stânga și în dreapta: un despărțitor
       stă retras față de laterală, iar sertarul interior stă retras cu totul */
    var zRef = fr && fr.tAx === 2 ? fr.min[2] : z1;
    /* glisierele din ebanist-drawers-more.js (Hettich, GRASS, Häfele UM, Accuride): cotele găurilor sunt pe desen, fără reper în text/tabel — nu se
       generează găuri (nici pozițiile Blum implicite), se avertizează o dată; glisiera se desenează în 3D oricum */
    var gidM = typeof root.slideGuidaId === "function" ? root.slideGuidaId(cfg) : null, polM = root.EBDrawersMore && gidM ? root.EBDrawersMore.holePolicy(gidM) : null;
    var spos = polM ? { list: [], src: null, approx: false } : slidePositions(cfg, nl);
    if (polM && !moWarned) { moWarned = true; out.warnings.push({ piece: null, k: polM.key, g: polM.g }); }
    [-1, 1].forEach(function (side) {
      var P = panelBeside(pcs, side < 0 ? x0 : x1, side, y + 10, (z0 + z1) / 2, 60);
      if (!P) return;
      var fx = side < 0 ? P.max[0] : P.min[0], id = "hw_" + out.hw.length;
      spos.list.forEach(function (d) {
        if (d > nl - 10) return;
        var gw = [fx, y, zRef - d], gs = side < 0 ? 1 : -1;
        /* o gaură pe muchia panoului (despărțitorul e retras și începe la fața bazei) sau peste tija, diblul ori excentricul unei îmbinări nu se dă: se spune */
        if (!slideHoleFits(P, gs, gw)) { if (!slideWarned[P.pk]) { slideWarned[P.pk] = 1; out.warnings.push({ piece: P.pk, k: "opsSlideHole" }); } return; }
        hole(P, 0, gs, gw, H.slide.dia, H.slide.depth, id, "guida cassetto");
      });
      out.hw.push({ id: id, type: "guida", catalog: polM ? gidM : "blum_tandem", piece: P.pk, w: [fx, y, z1], len: nl,
                    side: side, note: "Guida cassetto NL " + Math.round(nl), slideSrc: spos.src, slideApprox: spos.approx });
    });
  });

  /* --- 3. reggipiani sotto i ripiani regolabili ----------------------------
         DOPO cerniere e guide: stanno sulla stessa fila del sistema 32, e un
         foro di reggipiano che cade sopra un foro di basetta non si fa. Il
         foro di regolazione si salta; se e occupato quello principale, il
         ripiano poggia su quello di regolazione e lo si dice. */
  var pins = [];
  if (cfg.shelfType !== "fisso") byRole("ripiano").forEach(function (S) {
    if (S.tAx !== 1 || S.curved) return;
    var y = S.min[1] - H.pin.drop, set = [];
    [-1, 1].forEach(function (side) {
      var x = side < 0 ? S.min[0] : S.max[0];
      var P = panelBeside(pcs, x, side, y, (S.min[2] + S.max[2]) / 2, 6);
      if (!P) return;
      var fx = side < 0 ? P.max[0] : P.min[0];
      var zs = [P.max[2] - H.sys32.front, S.min[2] + H.sys32.front];
      zs.forEach(function (z) {
        var id = "hw_" + out.hw.length, sd = side < 0 ? 1 : -1, ok = {}, w = [fx, y, z];
        if (clash(P, 0, sd, w, H.pin.dia, H.hinge.shelf_band.web)) out.warnings.push({ piece: P.pk, k: "opsPinMoved" });
        else { hole(P, 0, sd, w, H.pin.dia, H.pin.depth, id, "reggipiano"); ok[0] = 1; }
        var inst = { id: id, type: "reggipiano", catalog: "haf_sup", piece: P.pk, w: w,
                     /* `seat`: gaura în care stă de fapt suportul (3D = fișa piesei); null = nicio gaură liberă */
                     seat: null, dir: { ax: 0, side: sd }, note: "Reggipiano Ø5" };
        out.hw.push(inst); set.push({ P: P, sd: sd, w: w, id: id, ok: ok, inst: inst });
      });
    });
    pins.push(set);
  });
  /* găurile de reglare vin după toate găurile principale: nu iau locul suportului altui raft și nu ating, prin grosime, o gaură de pe fața cealaltă */
  pins.forEach(function (set) {
    set.forEach(function (q) {
      for (var k = -H.pin.extra; k <= H.pin.extra; k++) {
        var w = [q.w[0], q.w[1] + k * H.sys32.pitch, q.w[2]];
        if (!k || clash(q.P, 0, q.sd, w, H.pin.dia, H.hinge.shelf_band.web) || clashBehind(q.P, 0, q.sd, w, H.pin.dia, H.pin.depth)) continue;
        hole(q.P, 0, q.sd, w, H.pin.dia, H.pin.depth, q.id, "reggipiano (regolazione)"); q.ok[k] = 1;
      }
    });
    /* cele patru suporturi stau la aceeași înălțime: dacă gaura principală lipsește la un colț, tot raftul coboară pe rândul de reglare, nu numai colțul acela */
    var all = [0, -1, 1].filter(function (k) { return set.every(function (q) { return q.ok[k]; }); })[0];
    /* niciun rând comun (gaura principală lipsește la un colț, iar cele de reglare la altul): raftul nu poate sta drept, se spune; colțul fără gaură rămâne fără suport */
    if (all == null && set.length && set.some(function (q) { return !q.ok[0]; })) out.warnings.push({ piece: set.filter(function (q) { return !q.ok[0]; })[0].P.pk, k: "opsPinUneven" });
    set.forEach(function (q) { var k = all != null ? all : q.ok[0] ? 0 : null; q.inst.seat = k === null ? null : [q.w[0], q.w[1] + k * H.sys32.pitch, q.w[2]]; });
  });

  /* --- 3c. raft peste o balama (blocant, ca un invariant): placuța balamalei stă la 37 mm de față, pe peretele lateral,
         cu corpul de 53 mm pe înălțime (±26,5 mm față de axa balamalei) și găurile la ±16 mm; un raft care ajunge la față, la aceeași înălțime, o lovește (brațul balamalei trece prin
         raft), iar gaura lui de suport (6 mm sub raft) cade la 15–17 mm de gaura placuței. Nu mutăm nimic: cota raftului
         e a utilizatorului (D-56). Se spune care raft, care balame și la ce cotă ar sta liber, în sus sau în jos.
         Raftul cu fundul la b e liber față de o placuță la y când b >= y + 30 (16 gaură + 6 drop + 8 între găuri)
         sau b + grosime <= y - 31,5 (26,5 jumătate de placuță + 5 aer). */
  var SH_UP = (HG.plate && HG.plate.kind === "horizontal" ? 0 : HG.plate_spacing / 2) + H.pin.drop + H.hinge.shelf_band.hole_gap, SH_DN = HG.plate.L / 2 + H.hinge.shelf_band.aria;
  byRole("ripiano").forEach(function (S) {
    if (S.tAx !== 1 || S.curved) return;
    var t = S.max[1] - S.min[1], hits = [];
    out.hw.forEach(function (hw) {
      if (hw.type !== "cerniera" || !hw.plate) return;
      if (Math.abs(S.min[0] - hw.plate[0]) > 6 && Math.abs(S.max[0] - hw.plate[0]) > 6) return;   // ca la suporți (panelBeside, 6 mm): raftul din rafturi egale are un joc de montaj față de perete
      if (S.max[2] < hw.plate[2] - 10) return;
      hits.push({ id: hw.id, y: hw.plate[1] });
    });
    var bad = function (b) { return hits.filter(function (h) { return b < h.y + SH_UP && b + t > h.y - SH_DN; }); };
    var first = bad(S.min[1]);
    if (!first.length) return;
    var up = S.min[1], dn = S.min[1], i, c;
    for (i = 0; i < 20 && (c = bad(up)).length; i++) up = Math.ceil(Math.max.apply(null, c.map(function (h) { return h.y + SH_UP; })));
    for (i = 0; i < 20 && (c = bad(dn)).length; i++) dn = Math.floor(Math.min.apply(null, c.map(function (h) { return h.y - SH_DN - t; })));
    out.warnings.push({ piece: S.pk, k: "opsShelfVsHinge", blocking: true, y: S.min[1], t: t,
                        hinges: first.map(function (h) { return h.id; }), hy: first.map(function (h) { return h.y; }),
                        up: bad(up).length ? null : up, down: bad(dn).length ? null : dn });
  });

  /* --- 6. cave: lo schienale in cava entra nei pezzi intorno. La cava e
         esattamente dove la sua scatola si sovrappone a un altro pezzo. ----- */
  byRole("schienale").forEach(function (B) {
    B.boxes.forEach(function (bb) {
      pcs.forEach(function (q) {
        if (q === B || q.role === "schienale") return;
        q.boxes.forEach(function (qb) {
          var lo = [Math.max(bb.x0, qb.x0), Math.max(bb.y0, qb.y0), Math.max(bb.z0, qb.z0)];
          var hi = [Math.min(bb.x1, qb.x1), Math.min(bb.y1, qb.y1), Math.min(bb.z1, qb.z1)];
          if (hi[0] - lo[0] < 0.05 || hi[1] - lo[1] < 0.05 || hi[2] - lo[2] < 0.05) return;
          q.grooves.push({ lo: lo, hi: hi, note: "cava schienale" });
        });
      });
    });
  });

  /* --- 6b. blatul (U.8, D-73): decupajele la freza, trecute prin placa, si
         locasurile rotunde pentru suruburile de imbinare, pe dedesubt. Pozitiile
         vin calculate in cfg (`cutouts`, `pockets`), in cotele locale ale piesei:
         x de la capatul din stanga, y de la muchia din fata. Cotele locasurilor
         sunt date nevalidate (WORKTOP_DEFAULTS.bolt, verificat:false). */
  byRole("blat").forEach(function (q) {
    /* panoul de cascadă (D-259) stă vertical (grosimea pe x): nu se găurește, se spune */
    if (q.tAx !== 1) { out.warnings.push({ piece: q.pk, k: "opsWaterfallNoDrill" }); return; }
    var zFront = q.max[2];
    (cfg.pockets || []).forEach(function (k) {
      hole(q, 1, -1, [q.min[0] + k.x, q.min[1], zFront - k.y], k.dia, Math.max(1, q.T - (k.rest || 0)), null, "buzunar bulon blat");
    });
    (cfg.cutouts || []).forEach(function (c) {
      q.mills.push({ ax: 1, side: 1, c: [q.min[0] + c.x + c.w / 2, q.max[1], zFront - c.y - c.d / 2],
                     du: c.w, dv: c.d, r: c.r || 0, through: true, depth: q.T,
                     note: c.kind === "hob" ? "decupaj plită" : c.kind === "sink" ? "decupaj chiuvetă" : "decupaj blat" });
    });
  });

  /* --- 6c. decupajele din spate și grilele din uși (D-103): găuri trecute prin placă, la freză. Grila e o cutie
         `sub:"vent"` pe aceeași piesă cu ușa (dreptunghiul ei e gaura); decupajul din spate vine din cfg, în cotele lumii. */
  var byPk = {}; pcs.forEach(function (q) { byPk[String(q.pk)] = q; });
  boxes.forEach(function (b) {
    if (!b || b.sub !== "vent" || b.pk == null) return;
    var D = byPk[String(b.pk)]; if (!D) return;
    D.mills.push({ ax: 2, side: 1, uAx: 0, c: [(b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, D.max[2]], du: b.x1 - b.x0, dv: b.y1 - b.y0,
                   r: 0, through: true, depth: D.T, note: "grilă de aerisire" });
  });
  (cfg.backCutouts || []).forEach(function (c) {
    if (!c || !(c.w > 0 && c.h > 0)) return;
    var cx = +c.x + c.w / 2, cy = +c.y + c.h / 2, B = null;
    byRole("schienale").forEach(function (q) {
      if (!B && q.boxes.some(function (bb) { return cx >= bb.x0 - 0.5 && cx <= bb.x1 + 0.5 && cy >= bb.y0 - 0.5 && cy <= bb.y1 + 0.5; })) B = q;
    });
    /* spatele are gaura și în cutii (3D); freza o ia din cota cfg, pe fața cea mare */
    if (!B) { var any = byRole("schienale"); B = any.filter(function (q) { return cx >= q.min[0] - 0.5 && cx <= q.max[0] + 0.5 && cy >= q.min[1] - 0.5 && cy <= q.max[1] + 0.5; })[0]; }
    if (!B) return;
    B.mills.push({ ax: 2, side: 1, uAx: 0, c: [cx, cy, B.max[2]], du: +c.w, dv: +c.h, r: 0, through: true, depth: B.T, note: "decupaj spate" });
  });

  /* --- 6b. canalele ramei (D-100): panoul din câmp intră în montanți și traverse; canalul e exact unde cutia panoului se
         suprapune cu cutia ramei, pe MARGINEA ramei (fețele 1–4), nu pe fața mare ca la cava spatelui. ----------- */
  byRole("rama_camp").forEach(function (Pn) {
    /* canalul urmează dreptunghiul panoului ÎNTREG (o gaură de priză lângă margine nu întrerupe canalul din ramă) */
    var hull = null; Pn.boxes.forEach(function (b0) { if (b0.ph) hull = b0.ph; });
    [hull ? { x0: hull[0], x1: hull[1], y0: hull[2], y1: hull[3], z0: hull[4], z1: hull[5] }
          : { x0: Pn.min[0], x1: Pn.max[0], y0: Pn.min[1], y1: Pn.max[1], z0: Pn.min[2], z1: Pn.max[2] }].forEach(function (pb) {
      pcs.forEach(function (q) {
        if (q === Pn || (q.role !== "rama_montant" && q.role !== "rama_traversa")) return;
        q.boxes.forEach(function (qb) {
          var lo = [Math.max(pb.x0, qb.x0), Math.max(pb.y0, qb.y0), Math.max(pb.z0, qb.z0)];
          var hi = [Math.min(pb.x1, qb.x1), Math.min(pb.y1, qb.y1), Math.min(pb.z1, qb.z1)];
          var ext = [hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]];
          if (ext[0] < 0.05 || ext[1] < 0.05 || ext[2] < 0.05) return;
          var t2 = q.tAx, oth = [0, 1, 2].filter(function (a) { return a !== t2; });
          /* adâncimea canalului = axa de pe lățimea ramei pe care suprapunerea e mai mică; lungimea = cealaltă */
          var e = ext[oth[0]] <= ext[oth[1]] ? oth[0] : oth[1], la = e === oth[0] ? oth[1] : oth[0];
          var lq = [qb.x0, qb.y0, qb.z0], hq = [qb.x1, qb.y1, qb.z1];
          var side = Math.abs(hi[e] - hq[e]) < 0.05 ? 1 : -1;   // marginea ramei dinspre câmp
          slot(q, e, side, [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], la, ext[la], ext[t2], ext[e], "canal rama", "canal panou câmp");
        });
      });
    });
  });

  /* un panou cu gaură se desparte în mai multe cutii 3D: canalul din ramă trebuie să rămână UNUL, nu bucăți.
     Canalele ramei de pe aceeași margine, de aceeași grosime și adâncime, care se ating pe lungime, se unesc. */
  pcs.forEach(function (q) {
    if (q.role !== "rama_montant" && q.role !== "rama_traversa") return;
    var rest = q.slots.filter(function (h) { return h.hw !== "canal rama"; }), mine = q.slots.filter(function (h) { return h.hw === "canal rama"; });
    var merged = [];
    mine.sort(function (a, b) { return a.ax - b.ax || a.side - b.side || a.la - b.la || a.w[a.la] - a.len / 2 - (b.w[b.la] - b.len / 2); });
    mine.forEach(function (h) {
      var m = merged[merged.length - 1];
      if (m && m.ax === h.ax && m.side === h.side && m.la === h.la && Math.abs(m.thk - h.thk) < 0.05 && Math.abs(m.depth - h.depth) < 0.05 &&
          [0, 1, 2].every(function (a) { return a === h.la || Math.abs(m.w[a] - h.w[a]) < 0.05; }) &&
          Math.abs((h.w[h.la] - h.len / 2) - (m.w[m.la] + m.len / 2)) < 0.05) {
        var lo = m.w[m.la] - m.len / 2, hi = h.w[h.la] + h.len / 2;
        m.len = hi - lo; m.w[m.la] = (lo + hi) / 2;
      } else merged.push(h);
    });
    q.slots = rest.concat(merged);
  });

  /* --- 6d. birou (D-117): blatul stă PE laterale, spatele între ele. Aceeași îmbinare ca la corp (`joint`, tipul ales de proiect),
     nu una nouă: lateralul vine cu muchia de sus sub blat, cu cupa pe fața dinspre interior (ascunsă); spatele vine cu muchia pe
     fața interioară a fiecărui lateral și sub blat, cupa pe fața dinspre perete. Cotele sunt ale pieselor, niciuna din text. */
  if (cfg.type === "scrivania") {
    var dTops = byRole("cielo").filter(function (q) { return q.tAx === 1 && !q.tbl; }), dTop = dTops.filter(function (q) { return q.min[2] < 1; })[0] || dTops[0],
        dRetTop = dTops.filter(function (q) { return q !== dTop; })[0] || null;
    var dSides = byRole("fianco").filter(function (q) { return q.tAx === 0; }), dBacks = byRole("schienale");
    if (dTop && dTop.tAx === 1) {
      var xm = (dTop.min[0] + dTop.max[0]) / 2;
      var topOf = function (q) {
        var cx = (q.min[0] + q.max[0]) / 2, cz = (q.min[2] + q.max[2]) / 2;
        return dTops.filter(function (T) { return cx >= T.min[0] - 0.6 && cx <= T.max[0] + 0.6 && cz >= T.min[2] - 0.6 && cz <= T.max[2] + 0.6; })[0] || null;
      };
      /* lateralul vine cu muchia de sus sub fiecare blat pe care îl atinge (principal și retur), pe porțiunea comună */
      dSides.forEach(function (S) {
        var left = (S.min[0] + S.max[0]) / 2 < xm;
        dTops.forEach(function (T) {
          if (Math.abs(S.max[1] - T.min[1]) > 0.6) return;
          var sx = (S.min[0] + S.max[0]) / 2; if (sx < T.min[0] - 0.6 || sx > T.max[0] + 0.6) return;
          var lo = Math.max(S.min[2], T.min[2]), hi = Math.min(S.max[2], T.max[2]); if (hi - lo < 100) return;
          joint(S, T, 1, 1, 2, lo, hi, 0, left ? 1 : -1, out);
        });
      });
      /* spatele, panoul frontal și panoul de capăt al returului (D-122, D-123): fiecare între laterale și sub blatul lui */
      dBacks.filter(function (dBack) { return dBack.tAx === 2; }).forEach(function (dBack) {
        var bz = (dBack.min[2] + dBack.max[2]) / 2;
        dSides.forEach(function (S) {
          var left = (S.min[0] + S.max[0]) / 2 < xm, edge = left ? dBack.min[0] : dBack.max[0], face = left ? S.max[0] : S.min[0];
          if (Math.abs(edge - face) > 0.6 || bz < S.min[2] - 0.6 || bz > S.max[2] + 0.6) return;
          joint(dBack, S, 0, left ? -1 : 1, 1, dBack.min[1], dBack.max[1], 2, -1, out);
        });
        var BT = topOf(dBack);
        /* panoul e prins pe trei laturi: la confirmat și la carcasele mari, găurile de sus stau cu 40 mm mai departe de colț, altfel le taie pe cele din lateral */
        var cr = out.joint === "confirmat" || out.joint === "housing" ? 40 : 0;
        if (BT && Math.abs(dBack.max[1] - BT.min[1]) <= 0.6) joint(dBack, BT, 1, 1, 0, dBack.min[0] + cr, dBack.max[0] - cr, 2, -1, out);
      });
      /* raft sub blat (D-124): între laterale, cupa pe dedesubt; la corpurile cu sertare nu se găurește spre corp (nu e în model) */
      byRole("raft_sub").forEach(function (R) {
        dSides.forEach(function (S) {
          var left = (S.min[0] + S.max[0]) / 2 < xm, edge = left ? R.min[0] : R.max[0], face = left ? S.max[0] : S.min[0];
          if (Math.abs(edge - face) > 0.6 || R.max[1] > S.max[1] + 0.6) return;
          joint(R, S, 0, left ? -1 : 1, 2, R.min[2], R.max[2], 1, -1, out);
        });
      });
      /* retur lipit (D-123): muchia din spate a returului vine pe fața din față a blatului principal; îmbinarea aleasă în proiect, cupa pe dedesubt */
      if (dRetTop && Math.abs(dRetTop.min[2] - dTop.max[2]) <= 0.6)
        joint(dRetTop, dTop, 2, -1, 0, dRetTop.min[0], dRetTop.max[0], 1, -1, out);
      /* trecere de cabluri (D-118): gaură Ø60 prin blat, cu burghiul; poziția vine din piesă */
      (dTop.cab || []).forEach(function (c) {
        hole(dTop, 1, 1, [c.x, dTop.max[1], c.z], c.d, 0, null, "trecere cabluri", true);
      });
      /* raft culisant pentru tastatură (D-118): fiecare glisieră se prinde pe muchia raftului și pe fața de jos a blatului, cu două
         șuruburi la distanța `b1` din fișa Hettich KA 3434. Diametrul, adâncimea și poziția pe glisieră NU sunt confirmate (`verificat:false`). */
      var tray = byRole("raft_tast")[0];
      if (tray && tray.kb) {
        var K = tray.kb, ym = (tray.min[1] + tray.max[1]) / 2;
        [0, 1].forEach(function (i) {
          var x = K.xs[i], edgeX = i === 0 ? tray.min[0] : tray.max[0], id = "hw_" + out.hw.length, ws = [];
          [-1, 1].forEach(function (sgn) {
            var z = K.z + sgn * K.b1 / 2;
            hole(dTop, 1, -1, [x, dTop.min[1], z], 3.5, 10, id, "fixare glisieră tastatură");
            hole(tray, 0, i === 0 ? -1 : 1, [edgeX, ym, z], 3.5, 10, id, "fixare glisieră tastatură");
            ws.push([x, dTop.min[1], z]);
          });
          out.hw.push({ id: id, type: "guida_tast", catalog: "hettich_ka3434_" + K.nl, piece: tray.pk, against: dTop.pk,
                        w: [x, dTop.min[1], K.z], note: "Hettich KA 3434 NL" + K.nl + (K.approx ? " (b1 interpolat)" : "") });
        });
      }
    }
  }

  /* --- 6e. corpuri rotunde (D-117): rotund, oval, raccordato. Fundul, tavanul și rafturile stau în fâșie și se prind de ea cu
     îmbinarea aleasă în proiect. Modelul de operații cunoaște numai găuri paralele cu o axă, deci prinderile cad acolo unde
     direcția radială E o axă: rotund/oval în punctele cardinale (stânga, față, dreapta; în spate e tăietura fâșiei), iar la
     raccordato pe porțiunile drepte (laterale și front), la distanțele obișnuite. Fâșia în tronsoane nu se găurește. */
  if (cfg.type === "tondo" || cfg.type === "raccordato") {
    var bands = byRole("fianco").filter(function (q) { return q.dev; }), bandP = bands[0];
    if (bandP && bandP.dev.nSeg > 1) out.warnings.push({ piece: bandP.pk, k: "opsBandSeg" });
    else if (bandP) {
      var dvB = bandP.dev;
      /* D-171: cu deschidere în față, la rotund/oval fâșia e un singur arc (frontul cade în deschidere, deci fără prindere pe față), iar la racordat sunt două fâșii,
         L și R: fiecare prindere merge pe fâșia pe care cade */
      var bandL = bands.filter(function (q) { return q.dev.which === "L"; })[0], bandR = bands.filter(function (q) { return q.dev.which === "R"; })[0];
      pcs.filter(function (q) { return q.tAx === 1 && (q.role === "base" || q.role === "cielo" || q.role === "ripiano"); }).forEach(function (E) {
        var camS = E.role === "cielo" ? 1 : -1, ecx = (E.min[0] + E.max[0]) / 2, ecz = (E.min[2] + E.max[2]) / 2;
        var fix = function (strip, eAx, eSide, sAx, lo, hi) {
          var n0 = strip.holes.length;
          joint(E, strip, eAx, eSide, sAx, lo, hi, 1, camS, out);
          /* confirmat/trecut: intrarea e pe fața EXTERIOARĂ a fâșiei, nu pe cea interioară (unde ajunge muchia plăcii) */
          for (var i = n0; i < strip.holes.length; i++) {
            var hh = strip.holes[i];
            if (hh.through) hh.w[eAx] = hh.side > 0 ? strip.max[eAx] : strip.min[eAx];
          }
        };
        if (dvB.k === "ell") {
          fix(bandP, 0, -1, 2, ecz - 1, ecz + 1); fix(bandP, 0, 1, 2, ecz - 1, ecz + 1);
          if (!dvB.open) fix(bandP, 2, 1, 0, ecx - 1, ecx + 1);
        } else if (dvB.open && bandL && bandR) {
          var sz0o = E.min[2], sz1o = dvB.P - dvB.r, cutL = dvB.L / 2 - dvB.open / 2, cutR = dvB.L / 2 + dvB.open / 2;
          if (sz1o - sz0o > 30) { fix(bandL, 0, -1, 2, sz0o, sz1o); fix(bandR, 0, 1, 2, sz0o, sz1o); }
          /* frontul rămas e scurt (deschiderea mare): sub ~190 mm cele două îmbinări ale unei plăci ar avea dornurile la câțiva mm unul de altul (V5); fără prindere pe front, placa se ține de lateral */
          if (cutL - dvB.r >= 190) fix(bandL, 2, 1, 0, dvB.r, cutL);
          if (dvB.L - dvB.r - cutR >= 190) fix(bandR, 2, 1, 0, cutR, dvB.L - dvB.r);
        } else {
          var sz0 = E.min[2], sz1 = dvB.P - dvB.r;
          if (sz1 - sz0 > 30) { fix(bandP, 0, -1, 2, sz0, sz1); fix(bandP, 0, 1, 2, sz0, sz1); }
          if (dvB.L - 2 * dvB.r > 30) fix(bandP, 2, 1, 0, dvB.r, dvB.L - dvB.r);
        }
      });
    }
  }

  /* --- 6f. masă extensibilă (D-119): cadrul e fix, cele două jumătăți de blat glisează pe glisierele fixate de zargile lungi. Fiecare glisieră
     se prinde de zargă cu trei șuruburi pe lungimea de montaj și de fiecare jumătate de blat printr-un unghi de montaj (trei șuruburi).
     Catalogul Häfele (9.22) dă lungimea de montaj și a unghiului, NU poziția găurilor: tot ce e aici e ipoteză, `verificat:false`. */
  if (cfg.type === "tavolo") {
    var halves = byRole("cielo").filter(function (q) { return q.tbl; });
    var longR = byRole("traversa").filter(function (q) { return q.ext[0] > q.ext[2]; });
    if (halves.length === 2 && longR.length === 2) {
      var X = halves[0].tbl, zmid = (halves[0].min[2] + halves[0].max[2]) / 2, r4 = 4;
      longR.forEach(function (R) {
        var low = (R.min[2] + R.max[2]) / 2 < zmid, innerZ = low ? R.max[2] : R.min[2], inw = low ? 1 : -1;
        var id = "hw_" + out.hw.length, cxR = (R.min[0] + R.max[0]) / 2;
        [-1, 0, 1].forEach(function (k) { hole(R, 2, inw, [cxR + k * (X.nl / 2 - 40), R.max[1] - 15, innerZ], r4, 10, id, "fixare glisieră masă"); });
        halves.forEach(function (Hf) {
          var cxH = (Hf.min[0] + Hf.max[0]) / 2, zz = innerZ + inw * 10;
          [-1, 0, 1].forEach(function (k) { hole(Hf, 1, -1, [cxH + k * (X.ang / 2 - 30), Hf.min[1], zz], r4, 10, id, "fixare unghi glisieră masă"); });
        });
        out.hw.push({ id: id, type: "guida_tav", catalog: X.id, piece: R.pk, against: halves[0].pk, w: [cxR, R.max[1] - 15, innerZ],
                      note: "Häfele " + X.id.replace(/^haf_/, "").replace(/_/g, ".") + " (lungime de montaj " + X.nl + " mm)" });
      });
    }
  }

  /* --- 6g. scatole sotto il letto (D-120): ogni scatola (grp BX…) = fondo pieno + frontale, retro e due fianchi sopra. Fianchi e retro/frontale
     si uniscono con spine (una a meta altezza); i quattro lati si fissano al fondo con confirmat da sotto. Le rotelle non si forano: il catalogo
     non dice la piastra. Le quote di foratura sono generiche, `verificat:false`. */
  if (cfg.type === "letto") {
    var gids = {}; pcs.forEach(function (q) { if (q.grp && /^BX/.test(q.grp) && (q.role === "cutie_front" || q.role === "cutie_lat" || q.role === "cutie_fond")) (gids[q.grp] = gids[q.grp] || []).push(q); });
    Object.keys(gids).forEach(function (g) {
      var P0 = gids[g], bot = P0.filter(function (q) { return q.role === "cutie_fond"; })[0];
      var fr = P0.filter(function (q) { return q.sub === "frontale"; })[0], bk = P0.filter(function (q) { return q.sub === "retro"; })[0];
      var sd = P0.filter(function (q) { return q.role === "cutie_lat"; });
      if (!bot || !fr || !bk) return;
      var fixBottom = function (E, sAx, camAx) {
        var n0 = bot.holes.length;
        jointOther("confirmat", E, bot, 1, -1, sAx, E.min[sAx], E.max[sAx], camAx, out);
        for (var i = n0; i < bot.holes.length; i++) { var hh = bot.holes[i]; if (hh.through) hh.w[1] = hh.side > 0 ? bot.max[1] : bot.min[1]; }
      };
      sd.forEach(function (S) {
        [fr, bk].forEach(function (F) {
          var lowEnd = S.min[0] - F.max[0], highEnd = F.min[0] - S.max[0];
          if (Math.abs(lowEnd) < 0.6) jointOther("dowel", S, F, 0, -1, 1, S.min[1], S.max[1], 2, out);
          else if (Math.abs(highEnd) < 0.6) jointOther("dowel", S, F, 0, 1, 1, S.min[1], S.max[1], 2, out);
        });
        fixBottom(S, 0, 2);
      });
      fixBottom(fr, 2, 0); fixBottom(bk, 2, 0);
    });
  }

  /* --- 6h. masa fixă (D-124): colțarele de fixare a blatului, câte unul la fiecare ~350 mm de zargă (același număr ca în deviz: max(2, rotunjit(lungime/350))).
     Fiecare colțar are un șurub în fața interioară a zargii și unul în fața de jos a blatului, la 15 mm de zargă. Șurubul dublu M8 al plăcii de picior
     se montează pe DIAGONALA colțului piciorului: modelul cunoaște numai găuri paralele cu o axă, deci nu e în el (se face cu șablonul, la montaj).
     Diametrele și adâncimile sunt generice (`verificat:false`). */
  if (cfg.type === "tavolo") {
    var tTop = byRole("cielo").filter(function (q) { return !q.tbl; })[0], tRails = byRole("traversa");
    if (tTop && tTop.tAx === 1 && !byRole("cielo").some(function (q) { return q.tbl; }) && tRails.length) {
      var tcx = (tTop.min[0] + tTop.max[0]) / 2, tcz = (tTop.min[2] + tTop.max[2]) / 2, tDepth = Math.min(12, tTop.T - 8);
      tRails.forEach(function (R) {
        var long = R.ext[0] > R.ext[2], ax = long ? 2 : 0, along = long ? 0 : 2, len = R.ext[along];
        var mid = long ? tcz : tcx, rc = (R.min[ax] + R.max[ax]) / 2, inw = rc < mid ? 1 : -1, face = inw > 0 ? R.max[ax] : R.min[ax];
        var n = Math.max(2, Math.round(len / 350));
        for (var i = 0; i < n; i++) {
          var sPos = R.min[along] + len * (i + 0.5) / n, id = "hw_" + out.hw.length, wr = [0, R.max[1] - 15, 0], wt = [0, tTop.min[1], 0];
          wr[ax] = face; wr[along] = sPos; wt[ax] = face + inw * 15; wt[along] = sPos;
          hole(R, ax, inw, wr, 3.5, Math.min(15, R.ext[ax] - 3), id, "fixare colțar blat");
          hole(tTop, 1, -1, wt, 3.5, tDepth, id, "fixare colțar blat");
          out.hw.push({ id: id, type: "colt_blat", catalog: "gen_topclip", piece: R.pk, against: tTop.pk, w: wr.slice(), note: "Colțar 30×30 pentru blat" });
        }
      });
    }
  }

  /* --- 6i. pat (D-124): feroneria din catalog și din fișa de montaj. Perechile de feronerie de pat (4): jumătatea cu fantă pe fața interioară a tăbliilor,
     cârligul pe capătul fiecărei sponde, ambele la mijlocul înălțimii sponzii; consolele traversei centrale (2) la capetele ei; piciorul de
     mijloc sub traversă (1 sau 2); suporturile de doagă (2 pe doagă pe sponde, 1 pe doagă pe traversă). Găurile sunt generice, `verificat:false`:
     catalogul nu dă distanța dintre șuruburi, doar articolele. */
  if (cfg.type === "letto") {
    var bHead = pcs.filter(function (q) { return q.sub === "testiera"; })[0], bFoot = pcs.filter(function (q) { return q.sub === "pediera"; })[0];
    var bSides = byRole("fianco").filter(function (q) { return q.tAx === 0; }), bTrav = byRole("traversa")[0];
    var bSlats = boxes.filter(function (q) { return q.role === "doga"; }).sort(function (x, y2) { return x.z0 - y2.z0; });
    var bcx = bHead ? (bHead.min[0] + bHead.max[0]) / 2 : 0;
    if (bHead && bFoot) {
      /* feroneria se pune pe suprapunerea dintre sponda și tăblie pe înălțime (pediera e mai joasă decât sponda ridicată de sertare): două șuruburi la
         distanța maximă de 2×`d` în jurul mijlocului suprapunerii, unul dacă suprapunerea e prea mică */
      var pairHw = function (E, F, eAx, eSide, xw, d0, type, catalog, note) {
        var lo = Math.max(E.min[1], F.min[1]), hi = Math.min(E.max[1], F.max[1]), ym = (lo + hi) / 2, d = Math.min(d0, (hi - lo) / 2 - 15);
        if (hi - lo < 30) { out.warnings.push({ piece: E.pk, k: "opsBedFit" }); return; }
        var ys = d >= 10 ? [ym - d, ym + d] : [ym];
        var id = "hw_" + out.hw.length, faceF = eSide < 0 ? F.max[eAx] : F.min[eAx];
        ys.forEach(function (y) {
          var wE = [xw, y, eSide < 0 ? E.min[eAx] : E.max[eAx]], wF = [xw, y, faceF];
          hole(E, eAx, eSide, wE, 4, 15, id, note); hole(F, eAx, -eSide, wF, 4, 12, id, note);
        });
        out.hw.push({ id: id, type: type, catalog: catalog, piece: E.pk, against: F.pk, w: [xw, ym, faceF], note: note });
      };
      bSides.forEach(function (S) {
        var x = (S.min[0] + S.max[0]) / 2;
        pairHw(S, bHead, 2, -1, x, 30, "beschlag_pat", "gen_bedfit", "feronerie sponda-tăblie");
        pairHw(S, bFoot, 2, 1, x, 30, "beschlag_pat", "gen_bedfit", "feronerie sponda-tăblie");
      });
      var lfRails = byRole("somiera_lat"), lfCaps = byRole("somiera_cap"), lfPan = byRole("somiera_pan")[0], liftOn = lfRails.length > 0 && !!lfRails[0].lift;
      if (bTrav && bTrav.tAx === 0 && !liftOn) {
        pairHw(bTrav, bHead, 2, -1, bcx, 25, "consola_trav", "gen_bedtrav", "consolă traversă centrală");
        pairHw(bTrav, bFoot, 2, 1, bcx, 25, "consola_trav", "gen_bedtrav", "consolă traversă centrală");
        var nF = cfg.L >= 1400 ? 2 : 1;
        for (var fi = 1; fi <= nF; fi++) {
          var idf = "hw_" + out.hw.length, zf = bTrav.min[2] + (bTrav.max[2] - bTrav.min[2]) * fi / (nF + 1), wf = [bcx, bTrav.min[1], zf];
          hole(bTrav, 1, -1, wf, 10, 25, idf, "piciorul de mijloc");
          out.hw.push({ id: idf, type: "picior_pat", catalog: "gen_bedfoot", piece: bTrav.pk, against: null, w: wf, note: "Picior reglabil de mijloc" });
        }
        bSlats.forEach(function (sl) {
          var idc = "hw_" + out.hw.length, zc2 = (sl.z0 + sl.z1) / 2;
          [-15, 15].forEach(function (d) { hole(bTrav, 1, 1, [bcx, bTrav.max[1], zc2 + d], 3, 10, idc, "suport doagă la centru"); });
          out.hw.push({ id: idc, type: "suport_doga", catalog: "gen_slathold2", piece: bTrav.pk, against: null, w: [bcx, bTrav.max[1], zc2], note: "Suport de doagă (centru)" });
        });
      }
      var slatRails = liftOn ? lfRails.filter(function (R) { return Math.abs((R.min[0] + R.max[0]) / 2 - bcx) > 5; }) : bSides;
      slatRails.forEach(function (S) {
        var left = (S.min[0] + S.max[0]) / 2 < bcx, inw = left ? 1 : -1, face = left ? S.max[0] : S.min[0];
        bSlats.forEach(function (sl) {
          var ids = "hw_" + out.hw.length, zc3 = (sl.z0 + sl.z1) / 2, ys = sl.y0 - 10;
          if (ys < S.min[1] + 5) return;
          [-15, 15].forEach(function (d) { hole(S, 0, inw, [face, ys, zc3 + d], 3, 10, ids, "suport doagă lateral"); });
          out.hw.push({ id: ids, type: "suport_doga", catalog: "gen_slathold", piece: S.pk, against: null, w: [face, ys, zc3], note: "Suport de doagă (sponda)" });
        });
      });
      /* somiera ridicabilă (D-126): suporturile de doagă din mijloc stau pe traversa somierei; cadrul se îmbină cu îmbinarea aleasă în proiect; fundul ladei se
         prinde de tăblii; balamalele la cap (câte 3 șuruburi pe somieră și pe tăblia de cap); prinderile pistoanelor pe longeron și pe peretele ladei. Cotele
         prinderilor și ale balamalelor vin din calcul (ebanist-lift.js), șuruburile sunt generice, `verificat:false`. */
      if (liftOn) {
        var LI = lfRails[0].lift, bcz = bTrav;
        if (bTrav && bTrav.tAx === 0) bSlats.forEach(function (sl) {
          var idc = "hw_" + out.hw.length, zc2 = (sl.z0 + sl.z1) / 2;
          [-15, 15].forEach(function (d) { hole(bTrav, 1, 1, [bcx, bTrav.max[1], zc2 + d], 3, 10, idc, "suport doagă la centru"); });
          out.hw.push({ id: idc, type: "suport_doga", catalog: "gen_slathold2", piece: bTrav.pk, against: null, w: [bcx, bTrav.max[1], zc2], note: "Suport de doagă (centru)" });
        });
        var capsZ = lfCaps.slice().sort(function (a, b) { return a.min[2] - b.min[2]; }), headCap = capsZ[0], footCap = capsZ[capsZ.length - 1];
        var sideRails = lfRails.filter(function (R) { return Math.abs((R.min[0] + R.max[0]) / 2 - bcx) > 5; });
        capsZ.forEach(function (C) {
          sideRails.forEach(function (R) {
            var left = (R.min[0] + R.max[0]) / 2 < bcx, edge = left ? C.min[0] : C.max[0], face = left ? R.max[0] : R.min[0];
            if (Math.abs(edge - face) > 0.6) return;
            joint(C, R, 0, left ? -1 : 1, 1, C.min[1], C.max[1], 2, C === headCap ? -1 : 1, out);
          });
        });
        if (bTrav && headCap && footCap) {
          [[headCap, -1], [footCap, 1]].forEach(function (e) {
            var C = e[0], lo = Math.max(bTrav.min[1], C.min[1]), hi = Math.min(bTrav.max[1], C.max[1]), touch = e[1] < 0 ? Math.abs(bTrav.min[2] - C.max[2]) : Math.abs(bTrav.max[2] - C.min[2]);
            if (hi - lo >= 40 && touch <= 0.6) joint(bTrav, C, 2, e[1], 1, lo, hi, 0, 1, out);
          });
        }
        /* fundul ladei de tăbliile de cap și de picioare (de lateralele ladei se ocupă îmbinarea obișnuită a bazei) */
        var botP = byRole("base")[0];
        if (botP && botP.tAx === 1) {
          if (Math.abs(botP.min[2] - bHead.max[2]) <= 0.6) joint(botP, bHead, 2, -1, 0, botP.min[0], botP.max[0], 1, -1, out);
          if (Math.abs(botP.max[2] - bFoot.min[2]) <= 0.6) joint(botP, bFoot, 2, 1, 0, botP.min[0], botP.max[0], 1, -1, out);
        }
        /* panoul plin se prinde de longeroane și de nervură cu șuruburi din sus, la ~250 mm */
        if (lfPan) {
          lfRails.forEach(function (R) {
            var n = Math.max(2, Math.round((R.max[2] - R.min[2]) / 250)), x = (R.min[0] + R.max[0]) / 2;
            for (var i = 0; i < n; i++) {
              var z = R.min[2] + 25 + (R.max[2] - R.min[2] - 50) * i / (n - 1), idp = "hw_" + out.hw.length;
              hole(lfPan, 1, 1, [x, lfPan.max[1], z], 4, 0, idp, "șurub panou somieră", true);
              hole(R, 1, 1, [x, R.max[1], z], 3, 25, idp, "șurub panou somieră");
              out.hw.push({ id: idp, type: "surub_somiera", catalog: "gen_screw", piece: R.pk, against: lfPan.pk, w: [x, R.max[1], z], note: "Șurub 4×40" });
            }
          });
        }
        /* balamalele: 2, la L/4 și 3L/4; frunza pe somieră (capul de sus al traversei de cap sau panoul), frunza pe fața tăbliei de cap deasupra planului somierei */
        var hingeT = lfPan || headCap;
        if (hingeT && bHead) {
          [0.25, 0.75].forEach(function (f) {
            var xh = bHead.min[0] + (bHead.max[0] - bHead.min[0]) * f, idh = "hw_" + out.hw.length, zl = lfPan ? hingeT.min[2] + 25 : (hingeT.min[2] + hingeT.max[2]) / 2;
            [-25, 0, 25].forEach(function (dx) {
              hole(hingeT, 1, 1, [xh + dx, hingeT.max[1], zl], 3.5, Math.min(12, hingeT.T - 6), idh, "balama somieră");
              hole(bHead, 2, 1, [xh + dx, LI.topY + 25, bHead.max[2]], 3.5, 12, idh, "balama somieră");
            });
            out.hw.push({ id: idh, type: "balama_somiera", catalog: "gen_liftHinge", piece: hingeT.pk, against: bHead.pk, w: [xh, LI.topY, bHead.max[2]], note: "Balama pentru somieră" });
          });
        }
        /* pistoanele: câte unul pe lateral; suport cu două șuruburi pe longeron (A) și pe peretele ladei (B), pe fața interioară */
        var walls = byRole("fianco");
        sideRails.forEach(function (R) {
          var left = (R.min[0] + R.max[0]) / 2 < bcx, inw = left ? 1 : -1, face = left ? R.max[0] : R.min[0];
          var W = walls.filter(function (q) { return ((q.min[0] + q.max[0]) / 2 < bcx) === left; })[0];
          var zA = LI.hingeZ + LI.A.z, yA = LI.topY - LI.A.depth, zB = LI.hingeZ + LI.B.z, yB = LI.topY - LI.B.depth, ids = "hw_" + out.hw.length;
          [-15, 15].forEach(function (d) {
            hole(R, 0, inw, [face, yA, zA + d], 5, 12, ids, "suport piston pe somieră");
            if (W) hole(W, 0, inw, [face, yB, zB + d], 5, 12, ids, "suport piston pe peretele ladei");
          });
          out.hw.push({ id: ids, type: "piston_pat", catalog: "gas_" + LI.F, piece: R.pk, against: W ? W.pk : null, w: [face, yB, zB], note: "Piston cu gaz " + LI.F + " N" });
        });
      }
    }
  }

  /* D-299: o gaură oarbă de îmbinare mai adâncă decât placa ar ieși pe fața cealaltă. Găurile acelei îmbinări nu se generează, pe niciuna dintre piese, și se spune
     (ca la «nodrill»): nu se scurtează singure, fiindcă elementul are lungimea lui. Ceilalți conectori ai corpului rămân. */
  var thin = {};
  out.hw.forEach(function (h) { if (JOINT_HW.test(h.type)) thin[h.id] = null; });
  pcs.forEach(function (p) {
    if (!(p.T > 0) || p.curved) return;
    p.holes.concat(p.slots).forEach(function (h) {
      if (h.through || h.ax !== p.tAx || !(h.hw in thin) || p.T - h.depth >= JOINT_WEB - 0.01) return;
      if (!thin[h.hw]) { thin[h.hw] = { v: h.depth, hi: p.T }; out.warnings.push({ piece: p.pk, k: "opsJointThin", v: h.depth, hi: p.T }); }
    });
  });
  if (Object.keys(thin).some(function (k) { return thin[k]; })) {
    pcs.forEach(function (p) { ["holes", "slots"].forEach(function (k) { p[k] = p[k].filter(function (h) { return !thin[h.hw]; }); }); });
    out.hw.forEach(function (h) { if (thin[h.id]) h.noDrill = true; });
  }

  /* șuruburi, bolțuri sau dibluri care vin din cele două fețe ale unui despărțitor în același loc: împreună sunt mai lungi decât grosimea lui
     (bolț 11 + 11, diblu 12 + 12, șurub de glisieră 13 + 13 în 19 mm). Găurile rămân unde cere feroneria; se spune, o dată pe piesă. */
  pcs.forEach(function (p) {
    var L = p.curved ? [] : p.holes.filter(function (h) { return h.ax === p.tAx && /^(perno|tassello|guida|confirmat|foro invis|foro vite)/.test(h.note) && !/cerniera/.test(h.note); });
    if (L.some(function (a, i) { return L.slice(i + 1).some(function (b) {
      if (a.side === b.side || a.depth + b.depth < p.T + 0.5) return false;
      var d2 = 0; for (var k = 0; k < 3; k++) if (k !== a.ax) d2 += (a.w[k] - b.w[k]) * (a.w[k] - b.w[k]);
      return Math.sqrt(d2) < (a.dia + b.dia) / 2 + 1;
    }); })) out.warnings.push({ piece: p.pk, k: "opsBothSides" });
  });

  /* --- 7. nel sistema del pezzo, con le regole di pre-flight -------------- */
  /* l'ordine del foglio: prima la cassa, poi l'interno, poi i frontali —
     lo stesso ordine in cui si monta. Il numero del pezzo e la sua
     posizione qui: uguale nel 3D, nell'elenco e sulla scheda. */
  out.pieces = pcs.concat(tiltPcs, winePcs).map(function (p) { return localize(p); }).sort(function (a, b) {
    var ka = typeof a.pk === "number" ? a.pk : 1e9, kb = typeof b.pk === "number" ? b.pk : 1e9;
    return (ORDER.indexOf(a.role) - ORDER.indexOf(b.role)) || (ka - kb) || (String(a.pk) < String(b.pk) ? -1 : 1);
  });
  out.pieces.forEach(function (p, i) { p.n = i + 1; });
  /* per operație: verificată numai dacă instanța ei de feronerie e din familiile verificate; modelul e `verificat` numai dacă nu are nimic neverificat */
  var vById = {}, allV = HW_DRILL.verificat === true;
  out.hw.forEach(function (h) { vById[h.id] = hwVerified(h); });
  out.pieces.forEach(function (p) { (p.operations || []).forEach(function (o) { if (o.hw) o.ver = !!vById[o.hw]; }); });
  if (!allV) out.verificat = out.hw.length > 0 &&
    out.pieces.every(function (p) { return (p.operations || []).every(function (o) { return o.type === "contour" || o.ver === true; }); });
  return out;
}

/* ------------------------------------------------------------------------ */
/* Dal mondo al pezzo. Faccia 5 = la faccia con piu fori (e quella che sta in
   alto in macchina); a parita, quella al valore massimo. X corre lungo la
   lunghezza, Y lungo la larghezza, orientati in modo che guardando la faccia
   5 X vada a destra e Y in alto. */
/* Fâșia curbă (D-117) se taie ca o bandă dreaptă `len` × `h` × `t`. Poziția unui punct din lume pe bandă: lungimea
   desfășurată măsurată pe pielea exterioară, de la capătul din spate, în sensul acelor de ceasornic văzut de sus; vezi din
   interior, x crește spre dreapta. Rotund/oval: exactă în cele patru puncte cardinale (sferturile sunt egale prin simetrie),
   iar la cerc oriunde. Raccordato: exactă pe porțiunile drepte (laterale și front). */
/* lungimea arcului de elipsă între două faze (0 = spate, π/2 = dreapta, π = față), Simpson; aceeași formulă ca `ellArc` din index.html */
function ellArc(a, b, u0, u1) {
  var n = 240, h = (u1 - u0) / n, f = function (u) { return Math.sqrt(a * a * Math.cos(u) * Math.cos(u) + b * b * Math.sin(u) * Math.sin(u)); }, q = f(u0) + f(u1);
  for (var i = 1; i < n; i++) q += f(u0 + i * h) * (i % 2 ? 4 : 2);
  return q * h / 3;
}
function devX(dv, w) {
  var a = dv.L / 2, b = dv.P / 2;
  if (dv.k === "ell") {
    var ph = Math.atan2((w[0] - a) / a, -(w[2] - b) / b);
    if (ph < 0) ph += 2 * Math.PI;
    if (dv.open) {                       // arc cu capetele la marginile deschiderii din față: se măsoară de la marginea din stânga a deschiderii (faza π + jumătate)
      var phS = Math.PI + dv.open * Math.PI / 360, u = ph - phS;
      if (u < 0) u += 2 * Math.PI;
      return ellArc(a, b, phS, phS + u);
    }
    return dv.len * ph / (2 * Math.PI);
  }
  var zz = w[2], lim = dv.P - dv.r;
  if (dv.open) {                         // racordat cu deschidere: două fâșii, ambele măsurate de la spate pe lateral, în jurul colțului, pe front până la margine
    if (zz <= lim + 0.01) return zz;
    return dv.side + dv.arc + (dv.which === "L" ? (w[0] - dv.r) : (dv.L - dv.r - w[0]));
  }
  if (zz <= lim + 0.01) return w[0] < a ? zz : dv.side + dv.arc + dv.front + dv.arc + (lim - zz);
  return dv.side + dv.arc + (w[0] - dv.r);
}
function localize(p) {
  var t = p.tAx, others = [0, 1, 2].filter(function (a) { return a !== t; });
  /* la lunghezza e la cota maggiore delle due in faccia */
  var aL = p.ext[others[0]] >= p.ext[others[1]] ? others[0] : others[1];
  var aW = aL === others[0] ? others[1] : others[0];
  var cnt = { "1": 0, "-1": 0 };
  p.holes.forEach(function (h) { if (h.ax === t && !h.through) cnt[String(h.side)]++; });
  p.grooves.forEach(function (g) { var s = Math.abs(g.hi[t] - p.max[t]) < 0.05 ? 1 : -1; cnt[String(s)]++; });
  var s5 = cnt["-1"] > cnt["1"] ? -1 : 1;
  /* normale uscente dalla faccia 5, e il verso di Y che rende la terna destra */
  var n = [0, 0, 0]; n[t] = s5;
  var eL = [0, 0, 0]; eL[aL] = 1;
  var eW = [0, 0, 0]; eW[aW] = 1;
  var cr = [eL[1] * eW[2] - eL[2] * eW[1], eL[2] * eW[0] - eL[0] * eW[2], eL[0] * eW[1] - eL[1] * eW[0]];
  var flipY = (cr[0] * n[0] + cr[1] * n[1] + cr[2] * n[2]) < 0;
  var Lp = p.ext[aL], Wp = p.ext[aW], T = p.ext[t];
  /* `dim` = [de-a lungul lui x, de-a lungul lui z, grosime]: la un tavan înclinat mai adânc decât lat, lungimea feței e pe z */
  if (p.dim) { Lp = p.dim[aL === 0 ? 0 : 1]; Wp = p.dim[aL === 0 ? 1 : 0]; T = p.dim[2]; }
  var dv = p.dev || null;
  if (dv) { Lp = dv.len; Wp = dv.h; T = dv.t; }
  /* panou pe pantă: gabaritul e proiecția, piesa se măsoară pe pantă (560 în plan = 750,7 pe placă) */
  var kL = p.dim ? Lp / p.ext[aL] : 1, kW = p.dim ? Wp / p.ext[aW] : 1;
  var X = dv ? function (w) { return devX(dv, w); } : function (w) { return (w[aL] - p.min[aL]) * kL; };
  var Y = dv ? function (w) { return w[1] - p.min[1]; } : function (w) { return (flipY ? p.max[aW] - w[aW] : w[aW] - p.min[aW]) * kW; };
  var Z6 = function (w) { return s5 > 0 ? w[t] - p.min[t] : p.max[t] - w[t]; };  // distanza dalla faccia 6

  /* contur pe pantă (ușa trapezoidală, D-86): punctele din planul vertical, în coordonatele feței 5 */
  var poly = null, polyHoles = [];
  /* numai dacă profilul e în planul feței (laterală, ușă, spate); la un despărțitor tăiat pieziș în grosime sau la tavanul înclinat
     profilul e secțiunea, iar fața rămâne dreptunghi. q = [orizontala, înălțimea], oricare ar fi latura lungă. */
  if (p.vpPts && p.vpPts.length >= 3 && p.vpAx === t) poly = p.vpPts.map(function (q) {
    var w = [0, 0, 0]; w[t === 0 ? 2 : 0] = q[0]; w[1] = q[1]; return [X(w), Y(w)];
  });
  /* tăietura de sus: unghiul față de lățime și față de înălțime */
  var cut = null;
  if (poly && p.vpPts) {
    var C0 = p.vpPts[2], D0 = p.vpPts[3];
    var topL = Math.abs(C0[1] - D0[1]), topW = Math.abs(C0[0] - D0[0]);
    var fromW = Math.atan2(topL, topW) * 180 / Math.PI;
    cut = { h0: R1(D0[1] - p.min[1]), h1: R1(C0[1] - p.min[1]),
            deg: R1(fromW), degSide: R1(90 - fromW) };
  }
  var ops = [], k = 0, warns = [];
  var push = function (o) { o.id = "op_" + String(++k).padStart(3, "0"); ops.push(o); };
  p.holes.forEach(function (h) {
    var o = { type: "drill", dia: h.dia, depth: R1(h.depth), through: h.through, hw: h.hw, note: h.note };
    if (dv) {
      /* fâșia curbă: toate găurile se dau pe fața 5 = fața interioară, pe lungimea desfășurată */
      o.face = 5; o.x = R1(X(h.w)); o.y = R1(Y(h.w));
    } else if (h.ax === t) {
      o.face = h.through ? 5 : (h.side === s5 ? 5 : 6);
      o.x = R1(X(h.w)); o.y = R1(Y(h.w));
    } else {
      /* sul bordo: faccia 1 = Y 0, 3 = Y max, 4 = X 0, 2 = X max */
      var atMax = h.side > 0;
      if (h.ax === aL) { o.face = atMax ? 2 : 4; o.u = R1(Y(h.w)); }
      else { var yMax = flipY ? !atMax : atMax; o.face = yMax ? 3 : 1; o.u = R1(X(h.w)); }
      o.z = R1(Z6(h.w)); o.x = R1(X(h.w)); o.y = R1(Y(h.w));
    }
    o._w = h.w; o._ax = h.ax; o._side = h.side;
    push(o);
  });
  (p.slots || []).forEach(function (h) {
    var o = { type: "slot", len: R1(h.len), thk: R1(h.thk), depth: R1(h.depth), hw: h.hw, note: h.note };
    if (dv) {
      o.face = 5; o.x = R1(X(h.w)); o.y = R1(Y(h.w)); o.ori = "Y";
    } else if (h.ax === t) {
      o.face = h.side === s5 ? 5 : 6; o.x = R1(X(h.w)); o.y = R1(Y(h.w)); o.ori = h.la === aL ? "X" : "Y";
    } else {
      var atMax = h.side > 0;
      if (h.ax === aL) { o.face = atMax ? 2 : 4; o.u = R1(Y(h.w)); }
      else { var yMax = flipY ? !atMax : atMax; o.face = yMax ? 3 : 1; o.u = R1(X(h.w)); }
      o.z = R1(Z6(h.w)); o.x = R1(X(h.w)); o.y = R1(Y(h.w));
    }
    push(o);
  });
  /* i fori da due facce opposte nello stesso punto si toccano: su un
     tramezzo i reggipiani delle due sezioni diventano UN foro passante. */
  for (var i = 0; i < ops.length; i++) for (var j = i + 1; j < ops.length; j++) {
    var a = ops[i], b = ops[j];
    if (!a || !b || a.face > 6 || a.x == null || a.type !== "drill" || b.type !== "drill") continue;
    if ((a.face === 5 && b.face === 6 || a.face === 6 && b.face === 5) && a.dia === b.dia &&
        Math.abs(a.x - b.x) < 0.05 && Math.abs(a.y - b.y) < 0.05 && a.depth + b.depth >= T - 2) {
      a.through = true; a.face = 5; a.depth = R1(T); a.note = a.note + " (passante, due lati)"; ops[j] = null;
    }
  }
  ops = ops.filter(Boolean);
  p.grooves.forEach(function (g) {
    var s = Math.abs(g.hi[t] - p.max[t]) < 0.05 ? 1 : -1;
    var face = s === s5 ? 5 : 6, dep = g.hi[t] - g.lo[t];
    var dl = g.hi[aL] - g.lo[aL], dw = g.hi[aW] - g.lo[aW];
    var along = dl >= dw ? aL : aW, across = along === aL ? aW : aL;
    var mid = (g.lo[across] + g.hi[across]) / 2;
    var a0 = g.lo.slice(), a1 = g.hi.slice(); a0[across] = mid; a1[across] = mid;
    push({ type: "groove", face: face, from: { x: R1(X(a0)), y: R1(Y(a0)) }, to: { x: R1(X(a1)), y: R1(Y(a1)) },
           width: R1(g.hi[across] - g.lo[across]), depth: R1(dep), note: g.note, _lo: g.lo, _hi: g.hi });
  });

  /* i decupaje la freza: dreptunghi cu colturi rotunjite, centrat in `c`;
     `du` merge pe axa 0 a modulului, `dv` pe axa 2 */
  (p.mills || []).forEach(function (m) {
    /* `uAx` = axa lumii pe care merge `du` (implicit 0 = x, ca la blat; 0 și la spate/uși, unde dv merge pe y, nu pe z) */
    var uA = m.uAx != null ? m.uAx : 0;
    var wX = aL === uA ? m.du : m.dv, dY = aL === uA ? m.dv : m.du;
    var mo = { type: "mill", shape: "rect", face: m.through ? 5 : (m.side === s5 ? 5 : 6),
           x: R1(X(m.c)), y: R1(Y(m.c)), w: R1(wX), d: R1(dY), r: R1(m.r), depth: R1(m.depth),
           through: !!m.through, note: m.note };
    if (m.hw) mo.hw = m.hw;          // D-221: locașul profilului în cant poartă mânerul lui, ca să urmeze „neverificat”
    push(mo);
  });

  /* il contorno: le scatole del pezzo nel sistema della faccia 5 */
  var rects = dv ? [{ x0: 0, x1: R1(Lp), y0: 0, y1: R1(Wp) }] : p.boxes.map(function (b) {
    var lo = [b.x0, b.y0, b.z0], hi = [b.x1, b.y1, b.z1];
    var xa = X(lo), xb = X(hi), ya = Y(lo), yb = Y(hi);
    return { x0: R1(Math.min(xa, xb)), x1: R1(Math.max(xa, xb)), y0: R1(Math.min(ya, yb)), y1: R1(Math.max(ya, yb)) };
  });
  /* piesa cu contur liber (D-101): conturul exact (linii și arce) în sistemul feței 5, ca operație „contour”;
     desenul primește poligonul aplatizat, gabaritul rămâne dreptunghiul de bază */
  if (p.cont && p.cont.pts && p.cont.pts.length >= 2 && root.EBContour) {
    var mp = p.cont.pts.map(function (q) { return [X([q[0], q[1], q[2]]), Y([q[0], q[1], q[2]]), +q[3] || 0]; });
    var sa = 0; for (var qi = 0; qi < mp.length; qi++) { var qa = mp[qi], qb = mp[(qi + 1) % mp.length]; sa += qa[0] * qb[1] - qb[0] * qa[1]; }
    var mirrored = (p.cont.ccw ? sa < 0 : sa > 0);       // conturul era antiorar în planul lui; după aducerea pe fața 5 își schimbă sensul dacă transformarea e o oglindire
    mp = mp.map(function (q) { return [R1(q[0]), R1(q[1]), mirrored ? -q[2] : q[2]]; });
    poly = root.EBContour.flatten(mp, 0.2).map(function (q) { return [R1(q[0]), R1(q[1])]; });
    rects = [{ x0: 0, x1: R1(Lp), y0: 0, y1: R1(Wp) }];
    push({ type: "contour", face: 5, closed: true, pts: mp, perim: R1(root.EBContour.perimeter(mp)), note: p.cont.note || "contur liber" });
    /* v2 (D-102): găurile și decupajele interioare, canalele. Un cerc de până la `drillMax` se burghiază (trecut, fața 5);
       restul se frezează ca contur interior (același sens al bulge-ului ca la exterior, oglindit împreună cu el). */
    var flipB = function (b) { return mirrored ? -(+b || 0) : (+b || 0); };
    (p.cont.holes || []).forEach(function (h) {
      if (h.circle && h.circle.d <= root.EBContour.HOLE.drillMax + 1e-9) {
        push({ type: "drill", face: 5, x: R1(X(h.circle.c)), y: R1(Y(h.circle.c)), dia: R1(h.circle.d), depth: R1(T), through: true, hw: null, note: "gaură în contur" });
      } else {
        var hp = h.pts.map(function (q) { return [R1(X(q)), R1(Y(q)), flipB(q[3])]; });
        push({ type: "contour", face: 5, closed: true, inner: true, through: true, pts: hp, perim: R1(root.EBContour.perimeter(hp)), note: "decupaj interior" });
        polyHoles.push(root.EBContour.flatten(hp, 0.2).map(function (q) { return [R1(q[0]), R1(q[1])]; }));
      }
    });
    (p.cont.grooves || []).forEach(function (g) {
      push({ type: "groove", face: g.back ? 6 : 5, from: { x: R1(X(g.a)), y: R1(Y(g.a)) }, to: { x: R1(X(g.b)), y: R1(Y(g.b)) }, width: R1(g.w), depth: R1(g.d), note: "canal în contur" });
    });
  }

  /* --- pre-flight: V1 dentro il contorno, V2 distanza dal bordo, V4
         profondita, V5 sovrapposizioni. Le altre regole vogliono il profilo
         della macchina, e non si inventano. */
  var inR = function (x, y) { return rects.some(function (r) { return x >= r.x0 - 0.05 && x <= r.x1 + 0.05 && y >= r.y0 - 0.05 && y <= r.y1 + 0.05; }); };
  ops.forEach(function (o) {
    if (o.type !== "drill") return;
    if (o.face === 5 || o.face === 6) {
      var r = o.dia / 2;
      if (!inR(o.x, o.y)) warns.push({ rule: "V1", level: "error", op: o.id });
      else if (!(inR(o.x - r - 3, o.y) && inR(o.x + r + 3, o.y) && inR(o.x, o.y - r - 3) && inR(o.x, o.y + r + 3)))
        warns.push({ rule: "V2", level: "warn", op: o.id });
      if (!o.through && o.depth > T - 2 + 0.05) warns.push({ rule: "V4", level: "error", op: o.id });
    } else {
      if (o.z - o.dia / 2 < -0.05 || o.z + o.dia / 2 > T + 0.05) warns.push({ rule: "V3", level: "error", op: o.id });
    }
  });
  for (var a2 = 0; a2 < ops.length; a2++) for (var b2 = a2 + 1; b2 < ops.length; b2++) {
    var A = ops[a2], B = ops[b2];
    if (A.type !== "drill" || B.type !== "drill" || A.face !== B.face || A.face > 6 || A.face < 5) continue;
    if (Math.hypot(A.x - B.x, A.y - B.y) < (A.dia + B.dia) / 2 - 0.05) warns.push({ rule: "V5", level: "error", op: A.id + "/" + B.id });
  }
  var both = ops.some(function (o) { return o.face === 5 && !o.through; }) && ops.some(function (o) { return o.face === 6; });
  if (both) warns.push({ rule: "V12", level: "info", op: null });

  var res = {
    pk: p.pk, role: p.role, sub: p.sub, grp: p.grp, wing: p.wing, curved: p.curved,
    length: R1(Lp), width: R1(Wp), thickness: R1(T),
    axes: { lung: AX[aL], larg: AX[aW], sp: AX[t], face5: s5, flipY: flipY },
    min: p.min.slice(), max: p.max.slice(), outline: rects,
    operations: ops, preflight: warns
  };
  if (poly) { res.poly = poly; res.cut = cut; if (polyHoles.length) res.polyHoles = polyHoles; }
  if (p.hgs) res.hgs = p.hgs.slice();
  if (p.tilt) res.tilt = { deg: p.tilt.deg };
  if (p.sloped) res.sloped = true;      /* panou pe pantă (D-86): numai când e cazul, ca modelul vechi să rămână identic */
  return res;
}

/* La riga di distinta di un pezzo fisico: stesso ruolo, stesse due cote a
   un millimetro. Se non si trova (un pezzo spezzato in tronconi, un
   trapezio) si prende la prima riga del ruolo e lo si dice. */
function matchRow(piece, rows) {
  var a = [piece.length, piece.width].sort(function (x, y) { return y - x; });
  var same = (rows || []).filter(function (r) {
    if (!r) return false;
    if (r.role === piece.role) return true;
    /* base e cielo in una riga sola */
    return r.role === "base_cielo" && (piece.role === "base" || piece.role === "cielo");
  });
  for (var i = 0; i < same.length; i++) {
    var b = [+same[i].lung || 0, +same[i].larg || 0].sort(function (x, y) { return y - x; });
    if (Math.abs(a[0] - b[0]) <= 2.5 && Math.abs(a[1] - b[1]) <= 2.5) return { row: same[i], exact: true };
  }
  return same.length ? { row: same[0], exact: false } : null;
}

/* Toate piesele deodată (D-280): două rânduri cu cote la fel sau la 1–2 mm („Ripiano mobile sez.1” și „sez.3”) își împart
   piesele — cea mai apropiată cotă, cât timp rândul mai are bucăți libere. Una câte una, toate cădeau pe primul rând. */
function matchRows(pieces, rows) {
  var left = new Map(); (rows || []).forEach(function (r) { if (r) left.set(r, +r.pz || 1); });
  var srt = function (x, y) { return [+x || 0, +y || 0].sort(function (u, v) { return v - u; }); };
  return (pieces || []).map(function (p) {
    var a = srt(p.length, p.width), best = null, bd = 1e9;
    left.forEach(function (n, r) {
      if (r.role !== p.role && !(r.role === "base_cielo" && (p.role === "base" || p.role === "cielo"))) return;
      var b = srt(r.lung, r.larg), d0 = Math.abs(a[0] - b[0]), d1 = Math.abs(a[1] - b[1]);
      if (d0 > 2.5 || d1 > 2.5) return;
      var d = Math.round((d0 + d1) * 10) + (n > 0 ? 0 : 1000) + (String(p.hgs || "") === String(r.hgs || "") ? 0 : 500);   /* D-307: uși egale, balamale la altă înălțime = rânduri diferite */
      if (d < bd) { bd = d; best = r; }
    });
    if (!best) return matchRow(p, rows);
    left.set(best, left.get(best) - 1);
    return { row: best, exact: true };
  });
}

/* ------------------------------------------------------------------------ */
/* COTE DE LUMINA PE 3D: dai pezzi fisici (stesso `pieces` di generate), le tre
   cote esterne del corpo e, colonna per colonna, le luci libere fra base,
   ripiani e cielo. Niente cote scritte a mano: tutto da min/max dei pezzi, cosi
   il 3D mostra quello che la distinta taglia. */
var DIM_EXT = { fianco: 1, base: 1, cielo: 1, base_cielo: 1, schienale: 1, ripiano: 1, divisorio: 1,
  zoccolo: 1, traversa_cielo: 1, traversa: 1 };
var DIM_HOR = { base: 1, cielo: 1, base_cielo: 1, ripiano: 1, traversa_cielo: 1 };
function dimensionSpec(pieces, opts) {
  var minGap = (opts && opts.minGap) || 20;
  var ps = (pieces || []).filter(function (p) { return p && p.min && p.max && DIM_EXT[p.role]; });
  if (!ps.length) return null;
  var lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], a, i;
  ps.forEach(function (p) { for (a = 0; a < 3; a++) { lo[a] = Math.min(lo[a], p.min[a]); hi[a] = Math.max(hi[a], p.max[a]); } });
  var H = hi[1] - lo[1];
  /* i pezzi verticali che chiudono una colonna: fianchi e tramezzi alti quasi quanto il corpo */
  var vert = ps.filter(function (p) {
    return (p.role === "fianco" || p.role === "divisorio") && p.max[1] - p.min[1] > 0.6 * H &&
      Math.abs((p.max[0] - p.min[0]) - (p.thickness || 0)) < 1;
  }).sort(function (x, y) { return x.min[0] - y.min[0]; });
  var hor = ps.filter(function (p) { return DIM_HOR[p.role] && Math.abs((p.max[1] - p.min[1]) - (p.thickness || 0)) < 1; });
  var gaps = [];
  for (i = 0; i + 1 < vert.length; i++) {
    var cl = vert[i].max[0], ch = vert[i + 1].min[0];
    if (ch - cl < 40) continue;
    var stack = hor.filter(function (p) { return p.min[0] < ch - 1 && p.max[0] > cl + 1; })
      .sort(function (x, y) { return x.min[1] - y.min[1]; });
    for (var j = 0; j + 1 < stack.length; j++) {
      var g0 = stack[j].max[1], g1 = stack[j + 1].min[1];
      if (g1 - g0 >= minGap) gaps.push({ x: (cl + ch) / 2, y0: g0, y1: g1, h: Math.round((g1 - g0) * 10) / 10, col: i });
    }
  }
  return { min: lo, max: hi, L: Math.round((hi[0] - lo[0]) * 10) / 10, H: Math.round(H * 10) / 10,
           P: Math.round((hi[2] - lo[2]) * 10) / 10, gaps: gaps };
}


/* --- DXF PER PIESĂ, PE STRATURI DE OPERAȚIE (2B.6, D-106) --------------------
   Un DXF R12 (ASCII, fără handle-uri: îl deschide orice CAD/CAM) cu piesa văzută
   de pe fața 5, origine jos-stânga. Straturi:
     CONTUR            conturul piesei (și DECUPAJ pentru decupajele interioare)
     SISTEM32_D5       găuri Ø5 (Sistem 32: rânduri de reggipiani / balamale)
     OALA_D35          oale de balama Ø35
     FORO_D<Ø>         orice alt burghiu pe fața 5 (cu _F6 pe fața 6)
     CANAL_SPATE       canalele de spate (contur al canalului, lățimea reală)
     CANAL_LAMELA      canale de lamelă / domino / clamex
     FREZA             decupaje la freză (blat)
   Orice strat care vine dintr-o operație de feronerie (`hw`) poartă sufixul
   _NEVERIF cât timp HW_DRILL.verificat e false (D-48), iar fișierul are antet de
   avertizare: cotele nu merg în mașină nemarcate. Găurile pe canturi (fețele 1–4)
   nu se văd în plan: sunt numărate în antet. Cotele se rotunjesc la 0,1 mm numai aici. */
/* Antetul fișierului DXF (comentarii 999), în limba interfeței. ASCII pur: un DXF R12
   nu garantează diacritice. Implicit (fără limbă) = româna, ca până acum. Numele
   straturilor rămân neschimbate: sunt identificatori pentru CAD/CAM, nu text. */
var DXF_TXT = {
  ro: { f6: "Straturile *_F6 sunt pe fata 6: desenate prin piesa, privind tot de pe fata 5. Intoarce piesa inainte de prelucrare.",
        part: "piesa", size: "Piesa {l} x {w} x {t} mm, vazuta de pe fata 5, origine jos-stanga, cote la 0,1 mm",
        unver: "ATENTIE: cotele de feronerie (HW_DRILL) NU sunt verificate pe o piesa reala. Straturile *_NEVERIF nu merg in masina.",
        edge: "{n} operatii pe canturi (fetele 1-4) nu apar in plan: vezi CSV-ul de gaurire." },
  it: { f6: "I layer *_F6 stanno sulla faccia 6: disegnati in trasparenza, sempre visti dalla faccia 5. Girare il pezzo prima di lavorarli.",
        part: "pezzo", size: "Pezzo {l} x {w} x {t} mm, visto dalla faccia 5, origine in basso a sinistra, quote a 0,1 mm",
        unver: "ATTENZIONE: le quote della ferramenta (HW_DRILL) NON sono verificate su un pezzo reale. I layer *_NEVERIF non vanno in macchina.",
        edge: "{n} lavorazioni sui bordi (facce 1-4) non compaiono nel disegno: vedi il CSV di foratura." },
  en: { f6: "Layers *_F6 are on face 6: drawn through the part, still seen from face 5. Turn the part over before machining them.",
        part: "part", size: "Part {l} x {w} x {t} mm, seen from face 5, origin bottom-left, dimensions to 0.1 mm",
        unver: "WARNING: hardware dimensions (HW_DRILL) are NOT verified on a real part. Layers *_NEVERIF must not go to the machine.",
        edge: "{n} edge operations (faces 1-4) are not shown in the drawing: see the drilling CSV." },
  fr: { f6: "Les calques *_F6 sont sur la face 6 : dessines par transparence, toujours vus de la face 5. Retourner la piece avant usinage.",
        part: "piece", size: "Piece {l} x {w} x {t} mm, vue de la face 5, origine en bas a gauche, cotes a 0,1 mm",
        unver: "ATTENTION : les cotes de quincaillerie (HW_DRILL) ne sont PAS verifiees sur une piece reelle. Les calques *_NEVERIF ne vont pas en machine.",
        edge: "{n} operations sur les chants (faces 1-4) ne figurent pas sur le plan : voir le CSV de percage." },
  de: { f6: "Layer *_F6 liegen auf Flaeche 6: durch das Teil gezeichnet, weiterhin von Flaeche 5 gesehen. Teil vor der Bearbeitung wenden.",
        part: "Teil", size: "Teil {l} x {w} x {t} mm, von Flaeche 5 gesehen, Ursprung unten links, Masse auf 0,1 mm",
        unver: "ACHTUNG: Die Beschlagmasse (HW_DRILL) sind an keinem echten Teil verifiziert. Layer *_NEVERIF gehen nicht an die Maschine.",
        edge: "{n} Kantenbearbeitungen (Flaechen 1-4) erscheinen nicht im Plan: siehe Bohr-CSV." },
  pl: { f6: "Warstwy *_F6 sa na stronie 6: narysowane przez element, nadal widok od strony 5. Obrocic element przed obrobka.",
        part: "element", size: "Element {l} x {w} x {t} mm, widok od strony 5, poczatek w lewym dolnym rogu, wymiary co 0,1 mm",
        unver: "UWAGA: wymiary okuc (HW_DRILL) NIE sa zweryfikowane na prawdziwym elemencie. Warstwy *_NEVERIF nie ida na maszyne.",
        edge: "{n} operacji na krawedziach (strony 1-4) nie ma na rysunku: patrz CSV wiercenia." },
  es: { f6: "Las capas *_F6 estan en la cara 6: dibujadas a traves de la pieza, vistas siempre desde la cara 5. Dar la vuelta a la pieza antes de mecanizar.",
        part: "pieza", size: "Pieza {l} x {w} x {t} mm, vista desde la cara 5, origen abajo a la izquierda, medidas a 0,1 mm",
        unver: "ATENCION: las medidas de herrajes (HW_DRILL) NO estan verificadas en una pieza real. Las capas *_NEVERIF no van a la maquina.",
        edge: "{n} operaciones en los cantos (caras 1-4) no aparecen en el plano: ver el CSV de taladrado." }
};

function dxfForPiece(pc, opts) {
  opts = opts || {};
  var f = function (v) { return (Math.round(v * 10) / 10).toFixed(1); };
  var unver = HW_DRILL.verificat === false;
  var out = [], layers = {}, body = [], edgeN = 0;
  var g = function (code, val) { body.push(String(code), String(val)); };
  var L = function (name, color) { layers[name] = color || 7; return name; };
  var verif = function (o, base) { var nv = unver && o.ver !== true && !!o.hw; return L(base + (nv ? "_NEVERIF" : ""), nv ? 1 : 7); };
  var circle = function (layer, x, y, r) { g(0, "CIRCLE"); g(8, layer); g(10, f(x)); g(20, f(y)); g(30, "0.0"); g(40, f(r)); };
  var line = function (layer, a, b) { g(0, "LINE"); g(8, layer); g(10, f(a[0])); g(20, f(a[1])); g(30, "0.0"); g(11, f(b[0])); g(21, f(b[1])); g(31, "0.0"); };
  var poly = function (layer, pts, closed) {
    g(0, "POLYLINE"); g(8, layer); g(66, 1); g(70, closed ? 1 : 0);
    pts.forEach(function (q) { g(0, "VERTEX"); g(8, layer); g(10, f(q[0])); g(20, f(q[1])); g(30, "0.0"); if (q[2]) g(42, (Math.round(q[2] * 1e6) / 1e6).toString()); });
    g(0, "SEQEND"); g(8, layer);
  };
  var rect = function (layer, x0, y0, x1, y1) { poly(layer, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], true); };

  /* conturul: piesa liberă (contur/poly) sau dreptunghiurile pieselor-cutie */
  var cont = (pc.operations || []).filter(function (o) { return o.type === "contour" && !o.inner; })[0];
  if (cont) poly(L("CONTUR", 3), cont.pts, true);
  else if (pc.poly) poly(L("CONTUR", 3), pc.poly, true);
  else (pc.outline || []).forEach(function (r) { rect(L("CONTUR", 3), r.x0, r.y0, r.x1, r.y1); });

  (pc.operations || []).forEach(function (o) {
    if (o.type === "contour") { if (o.inner) poly(L("DECUPAJ", 5), o.pts, true); return; }
    var f6 = o.face === 6 ? "_F6" : "";
    if (o.face != null && o.face < 5) { edgeN++; return; }
    if (o.type === "drill") {
      var base = o.dia === 35 ? "OALA_D35" : o.dia === 5 ? "SISTEM32_D5" : "FORO_D" + String(o.dia).replace(".", "_");
      circle(verif(o, base + f6), o.x, o.y, o.dia / 2);
    } else if (o.type === "slot") {
      var hx = (o.ori === "Y" ? o.thk : o.len) / 2, hy = (o.ori === "Y" ? o.len : o.thk) / 2;
      rect(verif(o, "CANAL_LAMELA" + f6), o.x - hx, o.y - hy, o.x + hx, o.y + hy);
    } else if (o.type === "groove") {
      var ax = o.from.x, ay = o.from.y, bx = o.to.x, by = o.to.y, dx = bx - ax, dy = by - ay, ln = Math.hypot(dx, dy) || 1, hw = (o.width || 0) / 2;
      var nx = -dy / ln * hw, ny = dx / ln * hw;
      poly(verif(o, "CANAL_SPATE" + f6), [[ax + nx, ay + ny], [bx + nx, by + ny], [bx - nx, by - ny], [ax - nx, ay - ny]], true);
    } else if (o.type === "mill") {
      rect(verif(o, "FREZA" + f6), o.x - o.w / 2, o.y - o.d / 2, o.x + o.w / 2, o.y + o.d / 2);
    }
  });

  var X = DXF_TXT[opts.lang] || DXF_TXT.ro;
  var head = ["Ebanist " + (opts.ver || "") + " — " + (opts.name || (X.part + " " + pc.pk)),
    X.size.replace("{l}", f(pc.length)).replace("{w}", f(pc.width)).replace("{t}", f(pc.thickness))];
  if (unver && (pc.operations || []).some(function (o) { return o.hw && o.ver !== true; })) head.push(X.unver);
  if (Object.keys(layers).some(function (n) { return /_F6/.test(n); })) head.push(X.f6);
  if (edgeN) head.push(X.edge.replace("{n}", edgeN));
  head.forEach(function (h) { out.push("999", h); });
  out.push("0", "SECTION", "2", "HEADER", "9", "$ACADVER", "1", "AC1009", "9", "$INSUNITS", "70", "4", "0", "ENDSEC");
  var names = Object.keys(layers);
  out.push("0", "SECTION", "2", "TABLES", "0", "TABLE", "2", "LTYPE", "70", "1", "0", "LTYPE", "2", "CONTINUOUS", "70", "0", "3", "Solid line", "72", "65", "73", "0", "40", "0.0", "0", "ENDTAB");
  out.push("0", "TABLE", "2", "LAYER", "70", String(names.length));
  names.forEach(function (n) { out.push("0", "LAYER", "2", n, "70", "0", "62", String(layers[n]), "6", "CONTINUOUS"); });
  out.push("0", "ENDTAB", "0", "ENDSEC", "0", "SECTION", "2", "ENTITIES");
  return out.concat(body, ["0", "ENDSEC", "0", "EOF"]).join("\n") + "\n";
}

var API = { HW_DRILL: HW_DRILL, dxfForPiece: dxfForPiece, slidePositions: slidePositions, generateOperations: generate, matchOpsRow: matchRow, matchOpsRows: matchRows, dimensionSpec: dimensionSpec, jointMinT: jointMinT };
if (typeof module !== "undefined" && module.exports) module.exports = API;
for (var k in API) if (Object.prototype.hasOwnProperty.call(API, k)) root[k] = API[k];

})(typeof globalThis !== "undefined" ? globalThis : this);
