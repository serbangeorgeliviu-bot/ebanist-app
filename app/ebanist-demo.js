/* Ebanist — FAZA T: proiectele demo («Proiecte demo» în lista de proiecte). PUR: fără DOM, fără stare.
 *
 * Cele trei fișiere living/kitchen/bedroom din app/demo se produc cu `node tools/showcase-build.cjs` (specificațiile din tools/showcase/specs): corpurile trec prin generateInto, blatul prin wtApply,
 * bucătăria prin EBKitchenUI.apply, poziția prin layout() — nicio piesă scrisă de mână. Aici: lista, copia și regula limitei gratuite.
 *
 *   EBDemo.list()                         → [{ id, file, feat:[etichete tehnice, ca în catalog] }]
 *   EBDemo.get(id)                        → intrarea sau null
 *   EBDemo.prepare(json, o)               → copia care se adaugă în state.projects:  o = { lang, uid, names:[nume existente], today }
 *   EBDemo.prepareCollection(json, o)     → (D-266) lista proiectelor unei colecții demo, cu `coll`/`folder`; existingAll(projects, id) → toate copiile ei
 *   EBDemo.existing(projects, id)         → copia neatinsă (cu steagul `showcase`) a aceluiași demo, dacă există — se redeschide, nu se dublează
 *   EBDemo.clientTry(p, corpuri, dulapul exemplului) → modul Client se deschide fără Pro (D-305); semnătura, trimiterea și PDF-ul rămân Pro
 *   EBDemo.counts(p)                      → true dacă proiectul intră în limita celor gratuite (nu e o copie demo neatinsă)
 *
 * REGULA LIMITEI GRATUITE (D-55: gratuit = 1 proiect): copia poartă `showcase:<id>` și NU se numără în limită (ca exemplul de pornire, `demo`): materialul e al nostru și nu trebuie
 * să ia locul primului proiect al utilizatorului. Steagul cade când copia se redenumește sau se duplică (atunci e proiectul lui și se numără, cu zidul obișnuit). Exportul
 * documentelor rămâne Pro (proGate neschimbat): demo-ul se vede și se rotește gratuit, nu se scoate în fabrică gratuit. Reîncărcarea unui demo neatins îl redeschide.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.EBDemo = factory();
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";
  var LIST = [
    { id: "living", file: "demo/living.json", feat: ["AVENTOS SERVO-DRIVE", "Häfele E-Drive", "TV lift", "WingLine", "TIP-ON", "Legrabox", "LED"] },
    { id: "kitchen", file: "demo/kitchen.json", feat: ["Carousel corner", "AVENTOS SERVO-DRIVE", "Gola", "Legrabox", "Ceramic 45°", "LED"] },
    { id: "bedroom", file: "demo/bedroom.json", feat: ["TopLine L", "WingLine", "Lift-up bed", "TIP-ON", "Keyboard shelf", "LED"] },
    /* o COLECȚIE (D-266): un singur fișier cu 12 proiecte (câte unul pe cameră), fiecare cu `folder`; la deschidere se adaugă copia întregii colecții */
    /* `rooms` = camerele cu episod PUBLICAT (D-276): numai ele apar în aplicație; fișierul le ține pe toate 12. La fiecare episod nou se adaugă un id aici (în ordinea turului). */
    { id: "calma", file: "demo/calma-materica.json", collection: true, feat: [], rooms: ["hol", "living", "sufragerie", "bucatarie", "spalatorie", "birou", "bar"] }
  ];

  /* Numele corpurilor din demo-uri (cheile `configs`/`layout`, `gen`/`modulo` din piese) sunt scrise o dată în fișierele JSON; la încărcare se traduc în limba aplicației.
   * Ordinea limbilor: ro, it, en, fr, de, pl, es. Cheia = numele din JSON fără sufixul de cotă (« 1.4 ↑», « 1 A»), care se păstrează ca atare. Fără intrare = numele rămâne cum e. */
  var LANGS = ["ro", "it", "en", "fr", "de", "pl", "es"];
  var BN = {
    "S1 Raft deschis": ["S1 Raft deschis", "S1 Scaffale aperto", "S1 Open shelves", "S1 Étagères ouvertes", "S1 Offenes Regal", "S1 Regał otwarty", "S1 Estantería abierta"],
    "S2 Sertare": ["S2 Sertare", "S2 Cassetti", "S2 Drawers", "S2 Tiroirs", "S2 Schubladen", "S2 Szuflady", "S2 Cajones"],
    "S3 Vitrină": ["S3 Vitrină", "S3 Vetrina", "S3 Display cabinet", "S3 Vitrine", "S3 Vitrine", "S3 Witryna", "S3 Vitrina"],
    "S4 Clapă sus": ["S4 Clapă sus", "S4 Ribalta alta", "S4 Top flap", "S4 Abattant haut", "S4 Klappe oben", "S4 Klapa górna", "S4 Abatible superior"],
    "C1 Lambriu": ["C1 Lambriu", "C1 Boiserie", "C1 Wall paneling", "C1 Lambris", "C1 Wandpaneel", "C1 Boazeria", "C1 Panelado"],
    "C2 Console doors": ["C2 Consolă cu uși", "C2 Consolle con ante", "C2 Console doors", "C2 Console à portes", "C2 Konsole mit Türen", "C2 Konsola z drzwiami", "C2 Consola con puertas"],
    "C3 TV lift": ["C3 Lift TV", "C3 Alza-TV", "C3 TV lift", "C3 Lift TV", "C3 TV-Lift", "C3 Winda TV", "C3 Elevador TV"],
    "C4 Console drawers": ["C4 Consolă cu sertare", "C4 Consolle con cassetti", "C4 Console drawers", "C4 Console à tiroirs", "C4 Konsole mit Schubladen", "C4 Konsola z szufladami", "C4 Consola con cajones"],
    "C5 Clapă stânga": ["C5 Clapă stânga", "C5 Ribalta sinistra", "C5 Flap left", "C5 Abattant gauche", "C5 Klappe links", "C5 Klapa lewa", "C5 Abatible izquierdo"],
    "C6 Clapă dreapta": ["C6 Clapă dreapta", "C6 Ribalta destra", "C6 Flap right", "C6 Abattant droit", "C6 Klappe rechts", "C6 Klapa prawa", "C6 Abatible derecho"],
    "D1 Sertare": ["D1 Sertare", "D1 Cassetti", "D1 Drawers", "D1 Tiroirs", "D1 Schubladen", "D1 Szuflady", "D1 Cajones"],
    "D2 Bar uși pliante": ["D2 Bar uși pliante", "D2 Bar ante pieghevoli", "D2 Bar folding doors", "D2 Bar portes pliantes", "D2 Bar Falttüren", "D2 Bar drzwi składane", "D2 Bar puertas plegables"],
    "D3 Free flap": ["D3 Free flap", "D3 Free flap", "D3 Free flap", "D3 Free flap", "D3 Free flap", "D3 Free flap", "D3 Free flap"],
    "D4 Raft deschis": ["D4 Raft deschis", "D4 Scaffale aperto", "D4 Open shelves", "D4 Étagères ouvertes", "D4 Offenes Regal", "D4 Regał otwarty", "D4 Estantería abierta"],
    "R1 Desk": ["R1 Birou", "R1 Scrivania", "R1 Desk", "R1 Bureau", "R1 Schreibtisch", "R1 Biurko", "R1 Escritorio"],
    "B1 Headboard slats": ["B1 Lamele tăblie", "B1 Doghe testiera", "B1 Headboard slats", "B1 Lattes de tête de lit", "B1 Kopfteil-Lamellen", "B1 Listwy wezgłowia", "B1 Lamas del cabecero"],
    "B2 Bed lift-up": ["B2 Pat cu ladă ridicabilă", "B2 Letto contenitore", "B2 Bed lift-up", "B2 Lit coffre relevable", "B2 Bett mit Hubmechanik", "B2 Łóżko z pojemnikiem", "B2 Cama con canapé abatible"],
    "B3 Nightstand left": ["B3 Noptieră stânga", "B3 Comodino sinistro", "B3 Nightstand left", "B3 Chevet gauche", "B3 Nachttisch links", "B3 Szafka nocna lewa", "B3 Mesita izquierda"],
    "B4 Nightstand right": ["B4 Noptieră dreapta", "B4 Comodino destro", "B4 Nightstand right", "B4 Chevet droit", "B4 Nachttisch rechts", "B4 Szafka nocna prawa", "B4 Mesita derecha"],
    "B5 Light shelf": ["B5 Raft luminos", "B5 Mensola luminosa", "B5 Light shelf", "B5 Étagère lumineuse", "B5 Leuchtregal", "B5 Półka podświetlana", "B5 Estante luminoso"],
    "D1 Desk": ["D1 Birou", "D1 Scrivania", "D1 Desk", "D1 Bureau", "D1 Schreibtisch", "D1 Biurko", "D1 Escritorio"],
    "D2 Desk wall unit": ["D2 Pensilă birou", "D2 Pensile scrivania", "D2 Desk wall unit", "D2 Meuble haut bureau", "D2 Hängeschrank Schreibtisch", "D2 Szafka wisząca biurka", "D2 Mueble alto escritorio"],
    "D3 Oval shelf": ["D3 Raft oval", "D3 Mensola ovale", "D3 Oval shelf", "D3 Étagère ovale", "D3 Ovales Regal", "D3 Półka owalna", "D3 Estante oval"],
    "W1 Sliding wardrobe": ["W1 Dulap cu uși glisante", "W1 Armadio scorrevole", "W1 Sliding wardrobe", "W1 Armoire coulissante", "W1 Schiebetürschrank", "W1 Szafa przesuwna", "W1 Armario corredero"],
    "W2 Folding-door dressing": ["W2 Dressing cu uși pliante", "W2 Cabina armadio ante pieghevoli", "W2 Folding-door dressing", "W2 Dressing portes pliantes", "W2 Ankleide Falttüren", "W2 Garderoba drzwi składane", "W2 Vestidor puertas plegables"],
    "W3 Open shelves": ["W3 Rafturi deschise", "W3 Scaffali aperti", "W3 Open shelves", "W3 Étagères ouvertes", "W3 Offene Regale", "W3 Regały otwarte", "W3 Estantes abiertos"],
    "Base unit drawer + doors": ["Bază sertar + uși", "Base cassetto + ante", "Base unit drawer + doors", "Meuble bas tiroir + portes", "Unterschrank Schublade + Türen", "Szafka dolna szuflada + drzwi", "Bajo cajón + puertas"],
    "Base unit with drawers": ["Bază cu sertare", "Base con cassetti", "Base unit with drawers", "Meuble bas à tiroirs", "Unterschrank mit Schubladen", "Szafka dolna z szufladami", "Bajo con cajones"],
    "Blind corner wall unit": ["Pensilă colț mort", "Pensile angolo cieco", "Blind corner wall unit", "Haut d'angle aveugle", "Hängeschrank Blindecke", "Szafka wisząca narożna ślepa", "Alto de esquina ciego"],
    "Dishwasher niche": ["Nișă mașină de spălat vase", "Nicchia lavastoviglie", "Dishwasher niche", "Niche lave-vaisselle", "Nische Geschirrspüler", "Wnęka zmywarki", "Hueco lavavajillas"],
    "Glass-door wall unit": ["Pensilă cu uși de sticlă", "Pensile con ante in vetro", "Glass-door wall unit", "Haut vitré", "Hängeschrank Glastüren", "Szafka wisząca ze szkłem", "Alto con puertas de cristal"],
    "Hob base unit (drawers)": ["Bază plită (sertare)", "Base piano cottura (cassetti)", "Hob base unit (drawers)", "Meuble bas plaque (tiroirs)", "Unterschrank Kochfeld (Schubladen)", "Szafka pod płytę (szuflady)", "Bajo placa (cajones)"],
    "Hood space (chimney)": ["Loc hotă (horn)", "Spazio cappa (camino)", "Hood space (chimney)", "Emplacement hotte (cheminée)", "Platz Dunstabzug (Kamin)", "Miejsce na okap (komin)", "Espacio campana (chimenea)"],
    "Integrated fridge tall unit": ["Coloană frigider încorporat", "Colonna frigo integrato", "Integrated fridge tall unit", "Colonne frigo intégré", "Hochschrank Einbaukühlschrank", "Zabudowa lodówki", "Columna frigorífico integrado"],
    "Island doors": ["Insulă uși", "Isola ante", "Island doors", "Îlot portes", "Insel Türen", "Wyspa drzwi", "Isla puertas"],
    "Island drawers": ["Insulă sertare", "Isola cassetti", "Island drawers", "Îlot tiroirs", "Insel Schubladen", "Wyspa szuflady", "Isla cajones"],
    "Island open": ["Insulă deschisă", "Isola aperta", "Island open", "Îlot ouvert", "Insel offen", "Wyspa otwarta", "Isla abierta"],
    "Island worktop": ["Blat insulă", "Piano isola", "Island worktop", "Plan de travail îlot", "Insel-Arbeitsplatte", "Blat wyspy", "Encimera isla"],
    "Kitchen worktop": ["Blat bucătărie", "Piano cucina", "Kitchen worktop", "Plan de travail cuisine", "Küchenarbeitsplatte", "Blat kuchenny", "Encimera cocina"],
    "L-shaped corner (carousel)": ["Colț în L (carusel)", "Angolo a L (carosello)", "L-shaped corner (carousel)", "Angle en L (carrousel)", "L-Eckschrank (Karussell)", "Narożnik L (karuzela)", "Esquina en L (carrusel)"],
    "Open base unit": ["Bază deschisă", "Base aperta", "Open base unit", "Meuble bas ouvert", "Offener Unterschrank", "Szafka dolna otwarta", "Bajo abierto"],
    "Open wall unit": ["Pensilă deschisă", "Pensile aperto", "Open wall unit", "Haut ouvert", "Offener Hängeschrank", "Szafka wisząca otwarta", "Alto abierto"],
    "Oven tall unit (+ microwave)": ["Coloană cuptor (+ microunde)", "Colonna forno (+ microonde)", "Oven tall unit (+ microwave)", "Colonne four (+ micro-ondes)", "Hochschrank Backofen (+ Mikrowelle)", "Zabudowa piekarnika (+ mikrofala)", "Columna horno (+ microondas)"],
    "Pantry tall unit": ["Coloană cămară", "Colonna dispensa", "Pantry tall unit", "Colonne garde-manger", "Vorratsschrank", "Szafa spiżarniana", "Columna despensa"],
    "Pull-out pantry": ["Cămară extractibilă", "Dispensa estraibile", "Pull-out pantry", "Garde-manger coulissant", "Auszug-Vorratsschrank", "Spiżarnia wysuwana", "Despensa extraíble"],
    "Sink base unit": ["Bază chiuvetă", "Base lavello", "Sink base unit", "Meuble bas évier", "Spülenunterschrank", "Szafka pod zlewem", "Bajo fregadero"],
    "Wall unit with doors": ["Pensilă cu uși", "Pensile con ante", "Wall unit with doors", "Haut à portes", "Hängeschrank mit Türen", "Szafka wisząca z drzwiami", "Alto con puertas"]
  };
  /* D-310: numele din colecția Calma Materica, fără codul din față («K01 », «H03a »), care rămâne același în toate limbile. */
  var CN = {
    "Appliance niche": ["Nișă aparate", "Nicchia elettrodomestici", "Appliance niche", "Niche électroménager", "Gerätenische", "Wnęka na sprzęt", "Hueco electrodomésticos"],
    "Bar counter": ["Blat bar", "Piano bar", "Bar counter", "Plan de bar", "Bar-Arbeitsplatte", "Blat baru", "Encimera del bar"],
    "Base": ["Bază", "Base", "Base", "Meuble bas", "Unterschrank", "Szafka dolna", "Bajo"],
    "Basket drawers": ["Sertare cu coșuri", "Cassetti con cesti", "Basket drawers", "Tiroirs à paniers", "Schubladen mit Körben", "Szuflady z koszami", "Cajones con cestos"],
    "Bed": ["Pat", "Letto", "Bed", "Lit", "Bett", "Łóżko", "Cama"],
    "Bench + cabinet": ["Bancă + dulap", "Panca + armadio", "Bench + cabinet", "Banc + armoire", "Bank + Schrank", "Ławka + szafa", "Banco + armario"],
    "Bench": ["Bancă", "Panca", "Bench", "Banc", "Bank", "Ławka", "Banco"],
    "Bookcase": ["Bibliotecă", "Libreria", "Bookcase", "Bibliothèque", "Bücherregal", "Regał na książki", "Librería"],
    "Bookcase left": ["Bibliotecă stânga", "Libreria sinistra", "Bookcase left", "Bibliothèque gauche", "Bücherregal links", "Regał na książki lewy", "Librería izquierda"],
    "Bookcase right": ["Bibliotecă dreapta", "Libreria destra", "Bookcase right", "Bibliothèque droite", "Bücherregal rechts", "Regał na książki prawy", "Librería derecha"],
    "Cabinet": ["Dulap", "Armadio", "Cabinet", "Armoire", "Schrank", "Szafa", "Armario"],
    "Cabinet left": ["Dulap stânga", "Armadio sinistro", "Cabinet left", "Armoire gauche", "Schrank links", "Szafa lewa", "Armario izquierdo"],
    "Cabinet right": ["Dulap dreapta", "Armadio destro", "Cabinet right", "Armoire droite", "Schrank rechts", "Szafa prawa", "Armario derecho"],
    "Centre island": ["Insulă centru", "Isola centrale", "Centre island", "Îlot central", "Insel Mitte", "Wyspa środek", "Isla central"],
    "Centre vanity": ["Bază lavoar centru", "Mobile lavabo centrale", "Centre vanity", "Meuble vasque central", "Waschtischunterschrank Mitte", "Szafka umywalkowa środkowa", "Mueble de lavabo central"],
    "Coat cabinet": ["Dulap haine", "Armadio cappotti", "Coat cabinet", "Armoire à manteaux", "Garderobenschrank", "Szafa na płaszcze", "Armario para abrigos"],
    "Column": ["Coloană", "Colonna", "Column", "Colonne", "Hochschrank", "Słupek", "Columna"],
    "Console": ["Consolă", "Consolle", "Console", "Console", "Konsole", "Konsola", "Consola"],
    "Console top": ["Blat consolă", "Piano consolle", "Console top", "Plateau de console", "Konsolenplatte", "Blat konsoli", "Tablero de consola"],
    "Daybed back": ["Spătar daybed", "Schienale daybed", "Daybed back", "Dossier de banquette", "Daybed-Rückenlehne", "Oparcie leżanki", "Respaldo del diván"],
    "Daybed drawers": ["Sertare daybed", "Cassetti daybed", "Daybed drawers", "Tiroirs de banquette", "Daybed-Schubladen", "Szuflady leżanki", "Cajones del diván"],
    "Daybed head": ["Capăt daybed", "Testata daybed", "Daybed head", "Tête de banquette", "Daybed-Kopfteil", "Zagłówek leżanki", "Cabecero del diván"],
    "Desk": ["Birou", "Scrivania", "Desk", "Bureau", "Schreibtisch", "Biurko", "Escritorio"],
    "Desk pedestal": ["Corp cu sertare birou", "Cassettiera scrivania", "Desk pedestal", "Caisson de bureau", "Schreibtisch-Container", "Kontener biurka", "Cajonera del escritorio"],
    "Desk travertine": ["Birou travertin", "Scrivania travertino", "Desk travertine", "Bureau travertin", "Schreibtisch Travertin", "Biurko trawertyn", "Escritorio travertino"],
    "Desk walnut": ["Birou nuc", "Scrivania noce", "Desk walnut", "Bureau noyer", "Schreibtisch Nussbaum", "Biurko orzech", "Escritorio nogal"],
    "Dining table": ["Masă dining", "Tavolo da pranzo", "Dining table", "Table à manger", "Esstisch", "Stół jadalniany", "Mesa de comedor"],
    "Drawer island": ["Insulă cu sertare", "Isola con cassetti", "Drawer island", "Îlot à tiroirs", "Insel mit Schubladen", "Wyspa z szufladami", "Isla con cajones"],
    "Dressing bench": ["Bancă dressing", "Panca cabina armadio", "Dressing bench", "Banc de dressing", "Ankleidebank", "Ławka do garderoby", "Banco de vestidor"],
    "End panel left": ["Panou capăt stânga", "Fianco terminale sinistro", "End panel left", "Joue gauche", "Abschlusswange links", "Panel boczny lewy", "Costado final izquierdo"],
    "End panel right": ["Panou capăt dreapta", "Fianco terminale destro", "End panel right", "Joue droite", "Abschlusswange rechts", "Panel boczny prawy", "Costado final derecho"],
    "Flat cabinet": ["Dulap uși netede", "Armadio liscio", "Flat cabinet", "Armoire lisse", "Schrank glatt", "Szafa gładka", "Armario liso"],
    "Floating shelf": ["Raft suspendat", "Mensola sospesa", "Floating shelf", "Étagère suspendue", "Schwebendes Regal", "Półka wisząca", "Estante flotante"],
    "Fluted cabinet": ["Dulap uși canelate", "Armadio cannettato", "Fluted cabinet", "Armoire cannelée", "Schrank geriffelt", "Szafa ryflowana", "Armario acanalado"],
    "Fluted panel": ["Panou canelat", "Pannello cannettato", "Fluted panel", "Panneau cannelé", "Geriffeltes Paneel", "Panel ryflowany", "Panel acanalado"],
    "Folding worktop": ["Blat împăturit rufe", "Piano piega biancheria", "Folding worktop", "Plan de pliage", "Wäschefalttisch", "Blat do składania prania", "Encimera para doblar ropa"],
    "Frame left": ["Ramă stânga", "Cornice sinistra", "Frame left", "Cadre gauche", "Rahmen links", "Rama lewa", "Marco izquierdo"],
    "Frame right": ["Ramă dreapta", "Cornice destra", "Frame right", "Cadre droit", "Rahmen rechts", "Rama prawa", "Marco derecho"],
    "Hangers": ["Umerașe", "Appendiabiti", "Hangers", "Penderie", "Kleiderstange", "Wieszaki", "Perchero"],
    "Hob niche": ["Nișă plită", "Nicchia piano cottura", "Hob niche", "Niche plaque", "Kochfeldnische", "Wnęka na płytę", "Hueco placa"],
    "Hood niche": ["Nișă hotă", "Nicchia cappa", "Hood niche", "Niche hotte", "Nische Dunstabzug", "Wnęka na okap", "Hueco campana"],
    "Integrated fridge": ["Frigider încorporat", "Frigo integrato", "Integrated fridge", "Frigo intégré", "Einbaukühlschrank", "Lodówka do zabudowy", "Frigorífico integrado"],
    "Island end": ["Capăt insulă", "Terminale isola", "Island end", "Bout d'îlot", "Inselabschluss", "Koniec wyspy", "Extremo de isla"],
    "Island top": ["Placă insulă", "Top isola", "Island top", "Plateau d'îlot", "Inselplatte", "Płyta wyspy", "Tablero de isla"],
    "Jewelry": ["Bijuterii", "Gioielli", "Jewelry", "Bijoux", "Schmuck", "Biżuteria", "Joyero"],
    "Jewelry island": ["Insulă bijuterii", "Isola gioielli", "Jewelry island", "Îlot à bijoux", "Schmuckinsel", "Wyspa na biżuterię", "Isla joyero"],
    "King bed": ["Pat king size", "Letto king size", "King bed", "Lit king size", "Kingsize-Bett", "Łóżko king size", "Cama king size"],
    "Left upper cabinet": ["Corp superior stânga", "Pensile sinistro", "Left upper cabinet", "Meuble haut gauche", "Oberschrank links", "Szafka górna lewa", "Mueble alto izquierdo"],
    "Right upper cabinet": ["Corp superior dreapta", "Pensile destro", "Right upper cabinet", "Meuble haut droit", "Oberschrank rechts", "Szafka górna prawa", "Mueble alto derecho"],
    "Library base": ["Bază bibliotecă", "Base libreria", "Library base", "Bas de bibliothèque", "Bibliothek-Unterschrank", "Szafka dolna biblioteki", "Bajo de librería"],
    "Library ledge": ["Blat bibliotecă", "Piano libreria", "Library ledge", "Tablette de bibliothèque", "Bibliothek-Ablage", "Blat biblioteki", "Repisa de librería"],
    "Linen column": ["Coloană lenjerie", "Colonna biancheria", "Linen column", "Colonne à linge", "Wäsche-Hochschrank", "Słupek na pościel", "Columna para ropa blanca"],
    "Linen drawers": ["Sertare lenjerie", "Cassetti biancheria", "Linen drawers", "Tiroirs à linge", "Wäscheschubladen", "Szuflady na pościel", "Cajones para ropa blanca"],
    "Mirror": ["Oglindă", "Specchio", "Mirror", "Miroir", "Spiegel", "Lustro", "Espejo"],
    "Mirror panel": ["Panou oglindă", "Pannello specchio", "Mirror panel", "Panneau miroir", "Spiegelpaneel", "Panel lustrzany", "Panel de espejo"],
    "Niche back": ["Spate nișă", "Fondo nicchia", "Niche back", "Fond de niche", "Nischenrückwand", "Tył wnęki", "Fondo del nicho"],
    "Niche backsplash": ["Placare nișă", "Paraschizzi nicchia", "Niche backsplash", "Crédence de niche", "Nischenrückwand Stein", "Okładzina wnęki", "Salpicadero del nicho"],
    "Niche head": ["Partea de sus a nișei", "Cielino nicchia", "Niche head", "Dessus de niche", "Nischensturz", "Góra wnęki", "Dintel del nicho"],
    "Niche worktop": ["Blat nișă", "Piano nicchia", "Niche worktop", "Plan de niche", "Nischen-Arbeitsplatte", "Blat wnęki", "Encimera del nicho"],
    "Nightstand left": ["Noptieră stânga", "Comodino sinistro", "Nightstand left", "Chevet gauche", "Nachttisch links", "Szafka nocna lewa", "Mesita izquierda"],
    "Nightstand right": ["Noptieră dreapta", "Comodino destro", "Nightstand right", "Chevet droit", "Nachttisch rechts", "Szafka nocna prawa", "Mesita derecha"],
    "Oven and espresso": ["Cuptor și espressor", "Forno e macchina caffè", "Oven and espresso", "Four et machine à café", "Backofen und Kaffeemaschine", "Piekarnik i ekspres", "Horno y cafetera"],
    "Pantry": ["Cămară", "Dispensa", "Pantry", "Garde-manger", "Vorratsschrank", "Spiżarnia", "Despensa"],
    "Planter": ["Jardinieră", "Fioriera", "Planter", "Jardinière", "Pflanzkübel", "Donica", "Jardinera"],
    "Return doors": ["Retur cu uși", "Penisola con ante", "Return doors", "Retour à portes", "Seitenteil mit Türen", "Przystawka z drzwiami", "Ala con puertas"],
    "Return drawers": ["Retur cu sertare", "Penisola con cassetti", "Return drawers", "Retour à tiroirs", "Seitenteil mit Schubladen", "Przystawka z szufladami", "Ala con cajones"],
    "Return top": ["Blat retur", "Piano penisola", "Return top", "Plateau du retour", "Platte Seitenteil", "Blat przystawki", "Tablero del ala"],
    "Reveal left": ["Glaf stânga", "Spalletta sinistra", "Reveal left", "Ébrasement gauche", "Laibung links", "Glif lewy", "Jamba izquierda"],
    "Reveal right": ["Glaf dreapta", "Spalletta destra", "Reveal right", "Ébrasement droit", "Laibung rechts", "Glif prawy", "Jamba derecha"],
    "Shelf top": ["Raft sus", "Mensola alta", "Shelf top", "Étagère haute", "Regalboden oben", "Półka górna", "Estante superior"],
    "Shelf middle": ["Raft mijloc", "Mensola centrale", "Shelf middle", "Étagère du milieu", "Regalboden Mitte", "Półka środkowa", "Estante central"],
    "Shelf bottom": ["Raft jos", "Mensola bassa", "Shelf bottom", "Étagère basse", "Regalboden unten", "Półka dolna", "Estante inferior"],
    "Shelf divider": ["Despărțitor rafturi", "Divisorio mensole", "Shelf divider", "Séparateur d'étagère", "Regaltrenner", "Przegroda półek", "Separador de estantes"],
    "Shoe cabinet": ["Pantofar", "Scarpiera", "Shoe cabinet", "Meuble à chaussures", "Schuhschrank", "Szafka na buty", "Zapatero"],
    "Shoes": ["Pantofi", "Scarpe", "Shoes", "Chaussures", "Schuhe", "Buty", "Zapatos"],
    "Sideboard": ["Bufet", "Credenza", "Sideboard", "Buffet", "Sideboard", "Komoda", "Aparador"],
    "Sideboard door narrow": ["Bufet ușă îngustă", "Credenza anta stretta", "Sideboard door narrow", "Buffet porte étroite", "Sideboard Tür schmal", "Komoda wąskie drzwi", "Aparador puerta estrecha"],
    "Sideboard door wide": ["Bufet ușă lată", "Credenza anta larga", "Sideboard door wide", "Buffet porte large", "Sideboard Tür breit", "Komoda szerokie drzwi", "Aparador puerta ancha"],
    "Sideboard worktop": ["Blat bufet", "Piano credenza", "Sideboard worktop", "Plan de buffet", "Sideboard-Platte", "Blat komody", "Encimera del aparador"],
    "Sink base": ["Bază chiuvetă", "Base lavello", "Sink base", "Meuble bas évier", "Spülenunterschrank", "Szafka pod zlewem", "Bajo fregadero"],
    "Sink island": ["Insulă chiuvetă", "Isola lavello", "Sink island", "Îlot évier", "Spüleninsel", "Wyspa ze zlewem", "Isla fregadero"],
    "Splashback": ["Placare perete", "Paraschizzi", "Splashback", "Crédence", "Spritzschutz", "Okładzina ściany", "Salpicadero"],
    "Travertine backsplash": ["Placare travertin", "Paraschizzi travertino", "Travertine backsplash", "Crédence travertin", "Rückwand Travertin", "Okładzina trawertyn", "Salpicadero travertino"],
    "Travertine panel": ["Panou travertin", "Pannello travertino", "Travertine panel", "Panneau travertin", "Travertinpaneel", "Panel trawertynowy", "Panel de travertino"],
    "Travertine top": ["Blat travertin", "Piano travertino", "Travertine top", "Plateau travertin", "Travertinplatte", "Blat trawertynowy", "Tablero de travertino"],
    "Trousers": ["Pantaloni", "Pantaloni", "Trousers", "Pantalons", "Hosen", "Spodnie", "Pantalones"],
    "Under desk": ["Sub birou", "Sotto scrivania", "Under desk", "Sous le bureau", "Unter dem Schreibtisch", "Pod biurkiem", "Bajo el escritorio"],
    "Under sink": ["Sub chiuvetă", "Sottolavello", "Under sink", "Sous évier", "Unter der Spüle", "Pod zlewem", "Bajo el fregadero"],
    "Upper": ["Corp superior", "Pensile", "Upper", "Meuble haut", "Oberschrank", "Szafka górna", "Mueble alto"],
    "Vanity left": ["Bază lavoar stânga", "Mobile lavabo sinistro", "Vanity left", "Meuble vasque gauche", "Waschtischunterschrank links", "Szafka umywalkowa lewa", "Mueble de lavabo izquierdo"],
    "Vanity right": ["Bază lavoar dreapta", "Mobile lavabo destro", "Vanity right", "Meuble vasque droit", "Waschtischunterschrank rechts", "Szafka umywalkowa prawa", "Mueble de lavabo derecho"],
    "Vitrine": ["Vitrină", "Vetrina", "Vitrine", "Vitrine", "Vitrine", "Witryna", "Vitrina"],
    "Vitrine left": ["Vitrină stânga", "Vetrina sinistra", "Vitrine left", "Vitrine gauche", "Vitrine links", "Witryna lewa", "Vitrina izquierda"],
    "Vitrine right": ["Vitrină dreapta", "Vetrina destra", "Vitrine right", "Vitrine droite", "Vitrine rechts", "Witryna prawa", "Vitrina derecha"],
    "Walnut shelf": ["Raft nuc", "Mensola noce", "Walnut shelf", "Étagère noyer", "Regalboden Nussbaum", "Półka orzechowa", "Estante de nogal"],
    "Waterfall left": ["Cascadă stânga", "Cascata sinistra", "Waterfall left", "Chute gauche", "Wange links", "Bok lewy", "Cascada izquierda"],
    "Waterfall right": ["Cascadă dreapta", "Cascata destra", "Waterfall right", "Chute droite", "Wange rechts", "Bok prawy", "Cascada derecha"],
    "Wine cabinet": ["Dulap vinuri", "Cantinetta", "Wine cabinet", "Cave à vin", "Weinschrank", "Szafka na wino", "Vinoteca"],
    "Worktop": ["Blat", "Piano", "Worktop", "Plan de travail", "Arbeitsplatte", "Blat", "Encimera"],
    "waterfall L": ["cascadă sx", "cascata sx", "waterfall L", "chute G", "Wange li", "bok L", "cascada izq"],
    "waterfall R": ["cascadă dx", "cascata dx", "waterfall R", "chute D", "Wange re", "bok P", "cascada der"]
  };
  function calmaName(canon, lang) {
    var i = LANGS.indexOf(lang), m = /^((?:[A-Z]\d+[a-z]? )?)(.+?)((?: \d+)?(?: B)?)$/.exec(canon); if (i < 0) i = 2;
    if (!m) return canon;
    var row = CN[m[2]] || BN[m[2]]; return row ? m[1] + row[i] + m[3] : canon;
  }
  /* numele tradus al unui corp; sufixul de cotă («1.4 ↑», «1 A») și literele A/B ale corpurilor în două părți rămân neschimbate */
  function bodyName(canon, lang) {
    var i = LANGS.indexOf(lang); if (i < 0) i = 2;
    var row = BN[canon], suf = "", m;
    if (!row && (m = /^(.+?)( \d+(?:\.\d+)?(?: [AB])?(?: ↑)?)$/.exec(canon))) { row = BN[m[1]]; suf = m[2]; }
    if (!row && (m = /^(.+) ([AB])$/.exec(canon)) && BN[m[1]]) { row = BN[m[1]]; suf = " " + m[2]; }
    return row ? row[i] + suf : canon;
  }
  /* numele apar întregi și în chei (`configs`, `layout`), în `gen`/`modulo`, în blat (`name`, `names`, `mods`) și în semnătura blatului (`sig`, text JSON):
   * o singură trecere peste toate cheile și textele, cele mai lungi nume întâi, deci „X A” se înlocuiește înaintea lui „X” */
  function renameBodies(p, lang, nameOf) {
    nameOf = nameOf || bodyName;
    var names = {};
    Object.keys(p.configs || {}).forEach(function (k) { names[k] = 1; });
    (p.pieces || []).forEach(function (x) { if (x.gen) names[x.gen] = 1; if (x.modulo) names[x.modulo] = 1; });
    (p.worktops || []).forEach(function (w) { if (w.name) names[w.name] = 1; (w.names || []).forEach(function (n) { names[n] = 1; });
      if (w.wfLbl) Object.keys(w.wfLbl).forEach(function (k) { if (w.wfLbl[k]) names[w.wfLbl[k]] = 1; }); });
    var map = {}, used = {}, list = Object.keys(names).sort(function (a, b) { return b.length - a.length; });
    list.forEach(function (k) { var n = nameOf(k, lang); if (n !== k) { if (used[n]) return; used[n] = 1; map[k] = n; } });
    var keys = Object.keys(map); if (!keys.length) return map;
    var re = new RegExp(keys.map(function (k) { return k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }).join("|"), "g");
    function sub(str) { return str.indexOf(" ") < 0 && str.length < 3 ? str : str.replace(re, function (m) { return map[m]; }); }
    function walk(o) {
      if (Array.isArray(o)) { for (var i = 0; i < o.length; i++) { if (typeof o[i] === "string") o[i] = sub(o[i]); else walk(o[i]); } return; }
      if (!o || typeof o !== "object") return;
      /* dacă o cheie se schimbă, toate se scriu din nou, în ordine: un nume la fel în ambele limbi nu trece înaintea celorlalte */
      var ks = Object.keys(o), chg = ks.some(function (k) { return sub(k) !== k; });
      ks.forEach(function (k) {
        var v = o[k], nk = sub(k);
        if (chg) { delete o[k]; o[nk] = v; }
        if (typeof v === "string") o[nk] = sub(v); else walk(v);
      });
    }
    walk(p); return map;
  }
  /* D-332: numele proiectelor demo și ale dosarelor, ca schimbarea limbii să le poată traduce fără rețea. Aceleași ca în app/demo/*.json (verificat în showcase.test.js). */
  var PN = {
    living: ["Living — peretele TV", "Soggiorno — parete TV", "Living room — TV wall", "Salon — mur TV", "Wohnzimmer — TV-Wand", "Salon — ściana TV", "Salón — pared TV"],
    kitchen: ["Bucătărie — insulă și coloane", "Cucina — isola e colonne", "Kitchen — island and tall units", "Cuisine — îlot et colonnes", "Küche — Insel und Hochschränke", "Kuchnia — wyspa i zabudowa", "Cocina — isla y columnas"],
    bedroom: ["Dormitor și dressing", "Camera da letto e cabina armadio", "Bedroom and walk-in wardrobe", "Chambre et dressing", "Schlafzimmer und Ankleide", "Sypialnia i garderoba", "Dormitorio y vestidor"]
  };
  var RN = {   /* camera din Calma → [numele proiectului, numele dosarului, locul din tur] */
    hol: [["Hol de intrare — Calma Materica", "Ingresso — Calma Materica", "Entrance hall — Calma Materica", "Hall d'entrée — Calma Materica", "Eingangshalle — Calma Materica", "Przedpokój — Calma Materica", "Recibidor — Calma Materica"], ["Hol", "Ingresso", "Entrance hall", "Entrée", "Eingang", "Przedpokój", "Recibidor"], 1],
    living: [["Living — Calma Materica", "Soggiorno — Calma Materica", "Living room — Calma Materica", "Salon — Calma Materica", "Wohnzimmer — Calma Materica", "Salon — Calma Materica", "Salón — Calma Materica"], ["Living", "Soggiorno", "Living room", "Salon", "Wohnzimmer", "Salon", "Salón"], 2],
    sufragerie: [["Sufragerie — Calma Materica", "Sala da pranzo — Calma Materica", "Dining room — Calma Materica", "Salle à manger — Calma Materica", "Esszimmer — Calma Materica", "Jadalnia — Calma Materica", "Comedor — Calma Materica"], ["Sufragerie", "Sala da pranzo", "Dining room", "Salle à manger", "Esszimmer", "Jadalnia", "Comedor"], 3],
    bucatarie: [["Bucătărie cu insulă — Calma Materica", "Cucina con isola — Calma Materica", "Kitchen with island — Calma Materica", "Cuisine avec îlot — Calma Materica", "Küche mit Insel — Calma Materica", "Kuchnia z wyspą — Calma Materica", "Cocina con isla — Calma Materica"], ["Bucătărie", "Cucina", "Kitchen", "Cuisine", "Küche", "Kuchnia", "Cocina"], 4],
    spalatorie: [["Spălătorie — Calma Materica", "Lavanderia — Calma Materica", "Laundry room — Calma Materica", "Buanderie — Calma Materica", "Hauswirtschaftsraum — Calma Materica", "Pralnia — Calma Materica", "Lavadero — Calma Materica"], ["Spălătorie", "Lavanderia", "Laundry room", "Buanderie", "Hauswirtschaftsraum", "Pralnia", "Lavadero"], 5],
    birou: [["Birou și bibliotecă — Calma Materica", "Studio e libreria — Calma Materica", "Home office and library — Calma Materica", "Bureau et bibliothèque — Calma Materica", "Arbeitszimmer und Bibliothek — Calma Materica", "Gabinet i biblioteka — Calma Materica", "Despacho y biblioteca — Calma Materica"], ["Birou", "Studio", "Home office", "Bureau", "Arbeitszimmer", "Gabinet", "Despacho"], 6],
    bar: [["Bar și cramă — Calma Materica", "Bar e cantina — Calma Materica", "Bar and wine room — Calma Materica", "Bar et cave à vins — Calma Materica", "Bar und Weinkeller — Calma Materica", "Bar i piwniczka na wino — Calma Materica", "Bar y bodega — Calma Materica"], ["Bar și vinuri", "Bar e cantina", "Bar & wine", "Bar et cave à vins", "Bar und Weinkeller", "Bar i wina", "Bar y bodega"], 7],
    dormitor: [["Dormitor matrimonial — Calma Materica", "Camera matrimoniale — Calma Materica", "Master bedroom — Calma Materica", "Chambre parentale — Calma Materica", "Elternschlafzimmer — Calma Materica", "Sypialnia główna — Calma Materica", "Dormitorio principal — Calma Materica"], ["Dormitor", "Camera matrimoniale", "Master bedroom", "Chambre parentale", "Elternschlafzimmer", "Sypialnia główna", "Dormitorio principal"], 8],
    dressing: [["Walk-in closet — Calma Materica", "Cabina armadio — Calma Materica", "Walk-in closet — Calma Materica", "Dressing — Calma Materica", "Ankleidezimmer — Calma Materica", "Garderoba walk-in — Calma Materica", "Vestidor — Calma Materica"], ["Walk-in closet", "Cabina armadio", "Walk-in closet", "Dressing", "Ankleidezimmer", "Garderoba", "Vestidor"], 9],
    baie: [["Baie matrimonială — Calma Materica", "Bagno padronale — Calma Materica", "Master bathroom — Calma Materica", "Salle de bain parentale — Calma Materica", "Hauptbadezimmer — Calma Materica", "Łazienka główna — Calma Materica", "Baño principal — Calma Materica"], ["Baie", "Bagno", "Bathroom", "Salle de bain", "Badezimmer", "Łazienka", "Baño"], 10],
    oaspeti: [["Cameră oaspeți — Calma Materica", "Camera ospiti — Calma Materica", "Guest room — Calma Materica", "Chambre d'amis — Calma Materica", "Gästezimmer — Calma Materica", "Pokój gościnny — Calma Materica", "Habitación de invitados — Calma Materica"], ["Cameră oaspeți", "Camera ospiti", "Guest room", "Chambre d'amis", "Gästezimmer", "Pokój gościnny", "Habitación de invitados"], 11],
    terasa: [["Lounge terasă — Calma Materica", "Lounge terrazza — Calma Materica", "Terrace lounge — Calma Materica", "Salon de terrasse — Calma Materica", "Terrassen-Lounge — Calma Materica", "Lounge na tarasie — Calma Materica", "Lounge de terraza — Calma Materica"], ["Terasă", "Terrazza", "Terrace", "Terrasse", "Terrasse", "Taras", "Terraza"], 12]
  };
  /* numele din `rows` scris în orice limbă, cu sau fără « (2)» la coadă → același nume în limba cerută; altfel null (l-a scris omul) */
  function inLang(name, rows, lang) {
    var i = LANGS.indexOf(lang), m = /^(.*?)( \(\d+\))?$/.exec(String(name || "")); if (i < 0) i = 2;
    for (var r = 0; r < rows.length; r++) if (rows[r].indexOf(m[1]) >= 0) return rows[r][i] + (m[2] || "");
    return null;
  }
  /* numele unui corp demo, în orice limbă ar fi scris → numele din fișier. Limba de plecare e cea în care se recunosc cele mai multe corpuri. */
  function canonOf(p, calma) {
    var T = {}, k, best = -1, src = 0, names = Object.keys(p.configs || {});
    if (calma) for (k in CN) T[k] = CN[k]; for (k in BN) if (!T[k]) T[k] = BN[k];   /* în Calma, numele ei au prioritate (calmaName) */
    var keys = Object.keys(T), cols = LANGS.map(function (_, i) { var o = {}; keys.forEach(function (c) { if (!o[T[c][i]]) o[T[c][i]] = c; }); return o; });
    function split(n, has) {
      var q = calma ? /^((?:[A-Z]\d+[a-z]? )?)(.+?)((?: \d+)?(?: B)?)$/.exec(n) : null, m;
      if (q && has(q[2])) return [q[1], q[2], q[3]];
      if (has(n)) return ["", n, ""];
      if ((m = /^(.+?)( \d+(?:\.\d+)?(?: [AB])?(?: ↑)?)$/.exec(n)) && has(m[1])) return ["", m[1], m[2]];
      if ((m = /^(.+)( [AB])$/.exec(n)) && has(m[1])) return ["", m[1], m[2]];
      return null;
    }
    cols.forEach(function (o, i) { var c = names.filter(function (n) { return split(n, function (x) { return !!o[x]; }); }).length; if (c > best) { best = c; src = i; } });
    return function (n) {
      var o = cols[src], r = split(n, function (x) { return !!o[x]; }); if (r) return r[0] + o[r[1]] + r[2];
      r = split(n, function (x) { return !!T[x]; }); return r ? n : null;
    };
  }
  /* D-332: copia demo (`showcase`) trece în limba cerută: proiect, colecție, dosar, corpuri. Ce a redenumit omul rămâne. Un proiect cu ofertă, recepție sau comandă nu se atinge:
   * numele corpurilor sunt chei și în ce s-a semnat sau tipărit. → harta { corp vechi: corp nou } sau null dacă nu s-a schimbat nimic */
  function relang(p, lang) {
    if (!p || !p.showcase || LANGS.indexOf(lang) < 0) return null;
    if ((p.offers && p.offers.length) || (p.site && p.site.receipt)) return null;
    var calma = p.showcase === "calma", before = JSON.stringify([p.name, p.coll, p.folder]), canon = canonOf(p, calma), to = calma ? calmaName : bodyName;
    var own = { name: p.name, client: p.client, notes: p.notes, coll: p.coll, folder: p.folder };
    var map = renameBodies(p, lang, function (n) { var c = canon(n); return c == null ? n : to(c, lang); });
    Object.keys(own).forEach(function (k) { if (own[k] !== undefined) p[k] = own[k]; });
    var ids = Object.keys(RN), n = inLang(p.name, calma ? ids.map(function (k) { return RN[k][0]; }) : [PN[p.showcase] || []], lang); if (n) p.name = n;
    if (p.folder && RN[p.folder.id]) { n = inLang(p.folder.name, [RN[p.folder.id][1]], lang); if (n) p.folder.name = n; }
    return Object.keys(map).length || JSON.stringify([p.name, p.coll, p.folder]) !== before ? map : null;
  }
  function list() { return LIST.map(function (d) { var o = { id: d.id, file: d.file, feat: d.feat.slice() }; if (d.collection) { o.collection = true; o.rooms = d.rooms.slice(); } return o; }); }
  function get(id) { for (var i = 0; i < LIST.length; i++) if (LIST[i].id === id) return list()[i]; return null; }
  function nameFor(json, lang) { var n = json && json.names; return (n && (n[lang] || n.en || n.ro)) || (json && json.name) || "Demo"; }
  function prepare(json, o, nameOf) {
    o = o || {};
    var uid = typeof o.uid === "function" ? o.uid : function () { return "d" + Math.random().toString(36).slice(2, 11); };
    var p = JSON.parse(JSON.stringify(json));
    var base = nameFor(json, o.lang || "en"), name = base, taken = o.names || [], n = 2;
    while (taken.indexOf(name) >= 0) name = base + " (" + (n++) + ")";
    p.id = uid(); p.name = name; p.client = ""; p.date = o.today || p.date;
    (p.pieces || []).forEach(function (x) { x.id = uid(); x.done = 0; });
    p.showcase = json.showcase || null; delete p.names; delete p.demo;
    renameBodies(p, o.lang || "en", nameOf);
    return p;
  }
  /* COLECȚIA demo (D-266): json = { id, showcase, coll:{id,names}, projects:[{names, room:{id,ord,names}, …proiect}] } → lista proiectelor de adăugat, în ordinea turului,
   * fiecare cu `coll` și `folder` în limba cerută și cu steagul `showcase` (nu intră în limita gratuită). Numele corpurilor se traduc cu `calmaName` (D-310). */
  function prepareCollection(json, o) {
    o = o || {}; var lang = o.lang || "en", taken = (o.names || []).slice(), out = [];
    var cn = nameFor(json.coll, lang);
    (json.projects || []).forEach(function (src) {
      if (o.rooms && src.room && o.rooms.indexOf(src.room.id) < 0) return;
      var p = prepare(Object.assign({}, src, { showcase: json.showcase }), { lang: lang, uid: o.uid, names: taken, today: o.today }, calmaName);
      taken.push(p.name);
      p.coll = { id: json.coll.id, name: cn };
      delete p.room;
      if (src.room) p.demoOrd = src.room.ord;
      if (src.room) p.folder = { id: src.room.id, name: nameFor(src.room, lang), ord: src.room.ord };
      out.push(p);
    });
    return out;
  }
  /* camerele publicate după ultima copie pe care o are omul (`demoOrd` = locul din tur, nu se schimbă la mutare): una ștearsă de el nu revine */
  function newRooms(json, have, o) {
    var last = 0; (have || []).forEach(function (p) { if (p && +p.demoOrd > last) last = +p.demoOrd; });
    if (!last) return [];
    var cn = have[0].coll && have[0].coll.name;
    return prepareCollection(json, o).filter(function (p) { return p.demoOrd > last; }).map(function (p) { if (cn) p.coll.name = cn; return p; });
  }
  /* toate copiile neatinse ale colecției (cele care mai există) */
  function existingAll(projects, id) { return (projects || []).filter(function (p) { return p && p.showcase === id; }); }
  function existing(projects, id) { for (var i = 0; i < (projects || []).length; i++) if (projects[i].showcase === id) return projects[i]; return null; }
  function counts(p) { return !(p && (p.demo || p.showcase)); }
  /* D-305: modul Client se încearcă gratuit pe un proiect demo: o copie `showcase` cu corpuri, sau exemplul de pornire cât timp are numai
     dulapul lui, la cotele lui (`unit` = { names, L, H, P }). Un corp al omului pus în exemplu îl face lucrarea lui: rămâne Pro. */
  function clientTry(p, mods, unit) {
    if (!p || !mods || !mods.length) return false;
    if (p.showcase) return true;
    var c = p.demo && !p.orSeeded && mods.length === 1 && unit && unit.names.indexOf(mods[0]) >= 0 && (p.configs || {})[mods[0]];
    return !!c && +c.L === +unit.L && +c.H === +unit.H && +c.P === +unit.P;
  }
  return { clientTry: clientTry, list: list, get: get, prepare: prepare, prepareCollection: prepareCollection, existingAll: existingAll, newRooms: newRooms, existing: existing, counts: counts, nameFor: nameFor, bodyName: bodyName, relang: relang, renameBodies: renameBodies, PN: PN, RN: RN };
});
