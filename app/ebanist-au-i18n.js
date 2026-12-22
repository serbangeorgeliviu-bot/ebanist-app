/* =====================================================================
   Ebanist — i messaggi delle verifiche di coerenza, nella lingua scelta.
   ---------------------------------------------------------------------
   Il nucleo (ebanist-core.js) scrive il PERCHE di ogni regola in romeno,
   ed e giusto che resti cosi: e puro, gira anche nei test, e i suoi testi
   sono la fonte. Ma la foglia di chiusura e la foglia di verifica li
   mostravano tali e quali anche a chi usa l'app in inglese, italiano o
   francese.

   Qui c'e la traduzione, indicizzata dal testo romeno ESATTO del nucleo.
   Niente codici nuovi nel nucleo, niente cote toccate. Le chiavi che
   finiscono con «: » sono prefissi: il nucleo ci attacca un dettaglio
   (i pezzi, il messaggio di errore) che si lascia com'e.

   test/au-i18n.test.js controlla che OGNI testo del nucleo abbia la sua
   traduzione in it, en, fr: una regola nuova senza traduzione non passa.
   ===================================================================== */
var AU_I18N = {
it: {
  /* --- chiusura del gabarito (Fase 2) --- */
  "Adâncimea recompusă din laterală (plus spatele, dacă e aplicat) nu dă adâncimea nominală a corpului.":
    "La profondità ricomposta dal fianco (più lo schienale, se applicato) non dà la profondità nominale del corpo.",
  "Adâncimea recompusă din bază/tavan nu dă adâncimea nominală: fie baza e prea scurtă, fie spatele nu se scade coerent.":
    "La profondità ricomposta da base/cielo non dà quella nominale: o la base è troppo corta, o lo schienale non viene sottratto in modo coerente.",
  "Lățimea recompusă din bază plus cele două laterale nu dă lățimea nominală.":
    "La larghezza ricomposta dalla base più i due fianchi non dà la larghezza nominale.",
  "Lățimea recompusă din traversele de tavan plus cele două laterale nu dă lățimea nominală.":
    "La larghezza ricomposta dalle traverse del cielo più i due fianchi non dà la larghezza nominale.",
  "Lățimea recompusă din spate nu dă lățimea nominală: spatele nu se potrivește între laterale.":
    "La larghezza ricomposta dallo schienale non dà quella nominale: lo schienale non entra giusto fra i fianchi.",
  "Înălțimea recompusă din laterală (plus picioarele) nu dă înălțimea nominală.":
    "L'altezza ricomposta dal fianco (più i piedini) non dà l'altezza nominale.",
  "Înălțimea recompusă dintr-o laterală (plus picioarele) nu dă înălțimea profilului în acel punct.":
    "L'altezza ricomposta da un fianco (più i piedini) non dà l'altezza del profilo in quel punto.",
  "Lungimea tavanului pe pantă nu dă ipotenuza (lungime × sec θ): tavanul nu se potrivește profilului.":
    "La lunghezza del cielo sulla pendenza non dà l'ipotenusa (lunghezza × sec θ): il cielo non segue il profilo.",
  "Înălțimea unui despărțitor (soclu + bază + înălțime + tavan) nu ajunge sub linia tavanului la poziția lui.":
    "L'altezza di un tramezzo (zoccolo + base + altezza + cielo) non arriva alla linea del cielo nella sua posizione.",
  "Despărțitorul trapezoidal iese în afara profilului tavanului.":
    "Il tramezzo trapezoidale esce dal profilo del cielo.",
  "Înălțimea recompusă dinăuntru (soclu + bază + lumina interioară + tavan) nu dă înălțimea nominală.":
    "L'altezza ricomposta dall'interno (zoccolo + base + luce interna + cielo) non dà l'altezza nominale.",
  "Distinta e generată înainte de controlul de închidere: piesele nu poartă grosimea lor. S-a folosit grosimea materialului rolului. Regenerează distinta.":
    "Distinta generata prima del controllo di chiusura: i pezzi non portano la loro grossezza. È stata usata quella del materiale del ruolo. Rigenera la distinta.",
  "Corp în afara echerului: lățimea nu se verifică, pentru că rândul bazei poartă dreptunghiul de debitare al unui trapez, nu lumina interioară. Adâncimea și înălțimea se verifică în continuare.":
    "Corpo fuori squadro: la larghezza non si verifica, perché la riga della base porta il rettangolo di sbozzo di un trapezio, non la luce interna. Profondità e altezza si verificano comunque.",
  /* --- invarianti per ruolo (Fase 3) --- */
  "Spate aplicat: laterala trebuie scurtata cu grosimea spatelui, altfel corpul iese mai adânc decât nominalul.":
    "Schienale applicato: il fianco va accorciato della grossezza dello schienale, altrimenti il corpo esce più profondo del nominale.",
  "Spate încastrat: laterala merge până la planul din spate, nu se scurtează.":
    "Schienale incassato: il fianco arriva fino al piano posteriore, non si accorcia.",
  "Spate încastrat: intră între laterale, deci e mai îngust cu două grosimi de laterală.":
    "Schienale incassato: entra fra i fianchi, quindi è più stretto di due grossezze di fianco.",
  "O poliță cade în afara golului sau peste alta: una dintre luminile interioare e nulă sau negativă.":
    "Un ripiano cade fuori dal vano o sopra un altro: una delle luci interne è nulla o negativa.",
  "Pila verticală — soclu, bază, polițe, tavan — nu închide înălțimea corpului.":
    "La pila verticale — zoccolo, base, ripiani, cielo — non chiude l'altezza del corpo.",
  "Ușile au cote absolute (x, y, l, h): se verifică în validateLayout, nu prin suma lățimilor.":
    "Le ante hanno quote assolute (x, y, l, h): si verificano nella disposizione, non con la somma delle larghezze.",
  "Ușa escamotabilă e mai lată decât deschiderea interioară a corpului.":
    "La porta a scomparsa è più larga dell'apertura interna del corpo.",
  "Ușile glisante se suprapun, nu se acostează: suma lățimilor e mai mare decât deschiderea, și e corect așa.":
    "Le ante scorrevoli si sovrappongono, non si accostano: la somma delle larghezze supera l'apertura, ed è giusto così.",
  "Ușa cu ramă și sticlă nu iese ca o piesă: ies montanții și traversele, late de 70 mm, nu cât ușa.":
    "L'anta a telaio e vetro non esce come un pezzo: escono montanti e traversi, larghi 70 mm, non quanto l'anta.",
  "Unitatea de colț: ușa acoperă numai deschiderea liberă; restul frontului e partea oarbă a colțului (o închide corpul vecin).": "Unità d'angolo: l'anta copre solo l'apertura libera; il resto del fronte è la parte cieca dell'angolo (la chiude il corpo vicino).",
  "Fronturile plus jocurile nu acoperă exact deschiderea: fie se ating, fie lasă un gol.":
    "Frontali più giochi non coprono esattamente l'apertura: o si toccano, o lasciano un vuoto.",
  "Sertarul e mai adânc decât lasă ghidajul ales: nu intră până la capăt.":
    "Il cassetto è più profondo di quanto permette la guida scelta: non entra fino in fondo.",
  "Polița e mai adâncă decât lasă retrasarea: ajunge la fața corpului.":
    "Il ripiano è più profondo di quanto permette l'arretramento: arriva al filo del corpo.",
  "Polița înclinată nu are adâncimea declarată: proiecția pantei nu e adâncimea poliței.":
    "Il ripiano inclinato non ha la profondità dichiarata: la proiezione della pendenza non è la profondità del ripiano.",
  "Polița nu are jocul declarat: fie freacă în laterale, fie joacă în gol.":
    "Il ripiano non ha il gioco dichiarato: o sfrega sui fianchi, o balla.",
  "Piese cu o cotă nulă, negativă sau mai mare decât placa: nu se pot tăia.":
    "Pezzi con una quota nulla, negativa o più grande del pannello: non si possono tagliare.",
  "Grosimea scrisă pe piesă nu e cea a materialului rolului: ":
    "La grossezza scritta sul pezzo non è quella del materiale del ruolo: ",
  "Grosimea fiecărei piese e cea a materialului alocat rolului ei.":
    "La grossezza di ogni pezzo è quella del materiale assegnato al suo ruolo.",
  "O grosime care nu apare în niciun material al proiectului nu vine dintr-un material: vine din cod.":
    "Una grossezza che non compare in nessun materiale del progetto non viene da un materiale: viene dal codice.",
  /* --- asserzioni (Fase 3, dati) --- */
  "Nu se pot citi cotele pentru verificare: ":
    "Impossibile leggere le quote per la verifica: ",
  "Falțul pentru spate trebuie să fie exact grosimea spatelui, altfel spatele iese din planul lateralei.":
    "La battuta per lo schienale deve essere esattamente la grossezza dello schienale, altrimenti lo schienale esce dal piano del fianco.",
  "Spatele e mai lung decât corpul: nu intră între laterale.":
    "Lo schienale è più lungo del corpo: non entra fra i fianchi.",
  "Ușile nu acoperă exact deschiderea: fie se ating între ele, fie lasă un gol pe o parte.":
    "Le ante non coprono esattamente l'apertura: o si toccano fra loro, o lasciano un vuoto da un lato.",
  "Ușa freacă zoccolo-ul, picioarele sau tavanul corpului: înălțimea ei nu se închide cu jocurile declarate.":
    "L'anta sfrega su zoccolo, piedini o cielo del corpo: la sua altezza non chiude con i giochi dichiarati.",
  "Joc zero între fronturi: la prima variație de umiditate ușile se blochează una în alta.":
    "Gioco zero fra i frontali: alla prima variazione di umidità le ante si bloccano l'una contro l'altra.",
  "Suprapunerea ușii e mai mare decât grosimea lateralei: ușa nu are pe ce să se așeze.":
    "La sovrapposizione dell'anta supera la grossezza del fianco: l'anta non ha dove appoggiare.",
  "Picioare și laterale până la pardoseală în același timp: corpul se sprijină pe laterale, iar picioarele nu ating solul.":
    "Piedini e fianchi fino a terra insieme: il corpo poggia sui fianchi e i piedini non toccano il pavimento.",
  "O cotă de găurire nu poate fi un interval („3–6 mm\"): mașina trebuie să primească un singur număr.":
    "Una quota di foratura non può essere un intervallo («3–6 mm»): la macchina deve ricevere un solo numero.",
  "O piesă are o cotă mai mare decât corpul din care provine: nu e legată de niciun gabarit.":
    "Un pezzo ha una quota più grande del corpo da cui viene: non è legato a nessun ingombro.",
  "O piesă e mai mare decât placa din care se debitează: nu se poate tăia.":
    "Un pezzo è più grande del pannello da cui si taglia: non si può tagliare.",
  "Aria netă amestecă materiale diferite: metrii pătrați trebuie raportați grupat pe material.":
    "L'area netta mescola materiali diversi: i metri quadri vanno riportati raggruppati per materiale.",
  "Cele două laterale sunt împreună mai groase decât lățimea corpului: nu mai rămâne lumină interioară.":
    "I due fianchi insieme sono più spessi della larghezza del corpo: non resta luce interna.",
  "Baza, tavanul și zoccolo-ul ocupă toată înălțimea corpului: nu mai rămâne nimic înăuntru.":
    "Base, cielo e zoccolo occupano tutta l'altezza del corpo: dentro non resta niente.",
  "Spatele ocupă toată adâncimea corpului: nu mai rămâne adâncime utilă.":
    "Lo schienale occupa tutta la profondità del corpo: non resta profondità utile.",
  "Retrasarea poliței depășește adâncimea utilă, sau jocul depășește lățimea: polița iese cu cotă negativă.":
    "L'arretramento del ripiano supera la profondità utile, o il gioco supera la larghezza: il ripiano esce con quota negativa.",
  "Jocurile declarate depășesc gabaritul: ușa iese cu cotă zero sau negativă.":
    "I giochi dichiarati superano l'ingombro: l'anta esce con quota zero o negativa.",
  "Tramezzii sunt împreună mai groși decât lumina interioară: nu mai rămâne nicio secțiune.":
    "I tramezzi insieme sono più spessi della luce interna: non resta nessuna sezione.",
  "Rezerva glisierei depășește adâncimea utilă: sertarul nu are unde să intre.":
    "La riserva della guida supera la profondità utile: il cassetto non ha dove entrare.",
  /* --- fonti delle asserzioni --- */
  "Jacquin rev.B — falț 18 mm, spate 19 mm": "Jacquin rev.B — battuta 18 mm, schienale 19 mm",
  "Jacquin rev.C — două uși de 495 cu rost de 4": "Jacquin rev.C — due ante da 495 con fuga di 4",
  "Jacquin rev.C — ușă 1993 pe corp 2078, zoccolo 79": "Jacquin rev.C — anta 1993 su corpo 2078, zoccolo 79",
  "Blum — joc minim de montaj": "Blum — gioco minimo di montaggio",
  "Blum CLIP top — suprapunere maximă": "Blum CLIP top — sovrapposizione massima",
  "regulă de montaj": "regola di montaggio",
  "Jacquin rev.C — prof. 12,5 mm, distanță de la cant 5,0 mm": "Jacquin rev.C — prof. 12,5 mm, distanza dal bordo 5,0 mm",
  "auditul v4.24": "audit v4.24",
  "format placă din setările proiectului": "formato pannello dalle impostazioni del progetto",
  "grosime derivată din material (v4.27)": "grossezza derivata dal materiale (v4.27)",
  "catalog glisiere (v4.27)": "catalogo guide (v4.27)"
},
en: {
  "Adâncimea recompusă din laterală (plus spatele, dacă e aplicat) nu dă adâncimea nominală a corpului.":
    "The depth rebuilt from the side (plus the back, if surface-mounted) does not give the nominal depth of the carcass.",
  "Adâncimea recompusă din bază/tavan nu dă adâncimea nominală: fie baza e prea scurtă, fie spatele nu se scade coerent.":
    "The depth rebuilt from the bottom/top does not give the nominal depth: either the bottom is too short or the back is not deducted consistently.",
  "Lățimea recompusă din bază plus cele două laterale nu dă lățimea nominală.":
    "The width rebuilt from the bottom plus the two sides does not give the nominal width.",
  "Lățimea recompusă din traversele de tavan plus cele două laterale nu dă lățimea nominală.":
    "The width rebuilt from the top rails plus the two sides does not give the nominal width.",
  "Lățimea recompusă din spate nu dă lățimea nominală: spatele nu se potrivește între laterale.":
    "The width rebuilt from the back does not give the nominal width: the back does not fit between the sides.",
  "Înălțimea recompusă din laterală (plus picioarele) nu dă înălțimea nominală.":
    "The height rebuilt from the side (plus the feet) does not give the nominal height.",
  "Înălțimea recompusă dintr-o laterală (plus picioarele) nu dă înălțimea profilului în acel punct.":
    "The height rebuilt from one side panel (plus feet) does not give the profile height at that point.",
  "Lungimea tavanului pe pantă nu dă ipotenuza (lungime × sec θ): tavanul nu se potrivește profilului.":
    "The length of the top along the slope does not give the hypotenuse (length × sec θ): the top does not follow the profile.",
  "Înălțimea unui despărțitor (soclu + bază + înălțime + tavan) nu ajunge sub linia tavanului la poziția lui.":
    "The height of a divider (plinth + bottom + height + top) does not reach the top line at its position.",
  "Despărțitorul trapezoidal iese în afara profilului tavanului.":
    "The trapezoidal divider sticks out of the top profile.",
  "Înălțimea recompusă dinăuntru (soclu + bază + lumina interioară + tavan) nu dă înălțimea nominală.":
    "The height rebuilt from inside (plinth + bottom + inner opening + top) does not give the nominal height.",
  "Distinta e generată înainte de controlul de închidere: piesele nu poartă grosimea lor. S-a folosit grosimea materialului rolului. Regenerează distinta.":
    "Cut list generated before the closure check: the parts do not carry their thickness. The thickness of the role's material was used. Regenerate the cut list.",
  "Corp în afara echerului: lățimea nu se verifică, pentru că rândul bazei poartă dreptunghiul de debitare al unui trapez, nu lumina interioară. Adâncimea și înălțimea se verifică în continuare.":
    "Body out of square: the width is not checked, because the base row carries the rough rectangle of a trapezoid, not the inner opening. Depth and height are still checked.",
  "Spate aplicat: laterala trebuie scurtata cu grosimea spatelui, altfel corpul iese mai adânc decât nominalul.":
    "Surface-mounted back: the side must be shortened by the back's thickness, otherwise the carcass comes out deeper than nominal.",
  "Spate încastrat: laterala merge până la planul din spate, nu se scurtează.":
    "Inset back: the side runs to the rear plane and is not shortened.",
  "Spate încastrat: intră între laterale, deci e mai îngust cu două grosimi de laterală.":
    "Inset back: it fits between the sides, so it is narrower by two side thicknesses.",
  "O poliță cade în afara golului sau peste alta: una dintre luminile interioare e nulă sau negativă.":
    "A shelf falls outside the opening or onto another one: one of the inner openings is zero or negative.",
  "Pila verticală — soclu, bază, polițe, tavan — nu închide înălțimea corpului.":
    "The vertical stack (plinth, bottom, shelves, top) does not add up to the carcass height.",
  "Ușile au cote absolute (x, y, l, h): se verifică în validateLayout, nu prin suma lățimilor.":
    "The doors have absolute positions (x, y, w, h): they are checked in the layout, not by summing their widths.",
  "Ușa escamotabilă e mai lată decât deschiderea interioară a corpului.":
    "The pocket door is wider than the internal opening of the unit.",
  "Ușile glisante se suprapun, nu se acostează: suma lățimilor e mai mare decât deschiderea, și e corect așa.":
    "Sliding doors overlap rather than meet: their widths add up to more than the opening, and that is correct.",
  "Ușa cu ramă și sticlă nu iese ca o piesă: ies montanții și traversele, late de 70 mm, nu cât ușa.":
    "A framed glass door is not one part: it is made of stiles and rails 70 mm wide, not a door-sized panel.",
  "Unitatea de colț: ușa acoperă numai deschiderea liberă; restul frontului e partea oarbă a colțului (o închide corpul vecin).": "Corner unit: the door covers only the free opening; the rest of the front is the blind part of the corner (closed by the neighbouring cabinet).",
  "Fronturile plus jocurile nu acoperă exact deschiderea: fie se ating, fie lasă un gol.":
    "Fronts plus gaps do not cover the opening exactly: either they touch or they leave a gap.",
  "Sertarul e mai adânc decât lasă ghidajul ales: nu intră până la capăt.":
    "The drawer is deeper than the chosen runner allows: it does not close fully.",
  "Polița e mai adâncă decât lasă retrasarea: ajunge la fața corpului.":
    "The shelf is deeper than the setback allows: it reaches the front edge of the carcass.",
  "Polița înclinată nu are adâncimea declarată: proiecția pantei nu e adâncimea poliței.": "The tilted shelf does not have the declared depth: the projection of its slope is not the shelf depth.",
  "Polița nu are jocul declarat: fie freacă în laterale, fie joacă în gol.":
    "The shelf does not have the declared clearance: either it rubs on the sides or it is loose.",
  "Piese cu o cotă nulă, negativă sau mai mare decât placa: nu se pot tăia.":
    "Parts with a zero or negative size, or larger than the board: they cannot be cut.",
  "Grosimea scrisă pe piesă nu e cea a materialului rolului: ":
    "The thickness written on the part is not that of the role's material: ",
  "Grosimea fiecărei piese e cea a materialului alocat rolului ei.":
    "Every part has the thickness of the material assigned to its role.",
  "O grosime care nu apare în niciun material al proiectului nu vine dintr-un material: vine din cod.":
    "A thickness that is not in any of the project's materials does not come from a material: it comes from the code.",
  "Nu se pot citi cotele pentru verificare: ":
    "The sizes cannot be read for checking: ",
  "Falțul pentru spate trebuie să fie exact grosimea spatelui, altfel spatele iese din planul lateralei.":
    "The rebate for the back must be exactly the back's thickness, otherwise the back sticks out of the side's plane.",
  "Spatele e mai lung decât corpul: nu intră între laterale.":
    "The back is longer than the carcass: it does not fit between the sides.",
  "Ușile nu acoperă exact deschiderea: fie se ating între ele, fie lasă un gol pe o parte.":
    "The doors do not cover the opening exactly: either they touch each other or they leave a gap on one side.",
  "Ușa freacă zoccolo-ul, picioarele sau tavanul corpului: înălțimea ei nu se închide cu jocurile declarate.":
    "The door rubs on the plinth, the feet or the top: its height does not add up with the declared gaps.",
  "Joc zero între fronturi: la prima variație de umiditate ușile se blochează una în alta.":
    "Zero gap between fronts: at the first change in humidity the doors jam against each other.",
  "Suprapunerea ușii e mai mare decât grosimea lateralei: ușa nu are pe ce să se așeze.":
    "The door overlay is larger than the side's thickness: the door has nothing to rest on.",
  "Picioare și laterale până la pardoseală în același timp: corpul se sprijină pe laterale, iar picioarele nu ating solul.":
    "Feet and full-height sides at the same time: the carcass stands on the sides and the feet do not touch the floor.",
  "O cotă de găurire nu poate fi un interval („3–6 mm\"): mașina trebuie să primească un singur număr.":
    "A drilling dimension cannot be a range (\"3–6 mm\"): the machine needs a single number.",
  "O piesă are o cotă mai mare decât corpul din care provine: nu e legată de niciun gabarit.":
    "A part has a size larger than the carcass it belongs to: it is not tied to any overall size.",
  "O piesă e mai mare decât placa din care se debitează: nu se poate tăia.":
    "A part is larger than the board it is cut from: it cannot be cut.",
  "Aria netă amestecă materiale diferite: metrii pătrați trebuie raportați grupat pe material.":
    "The net area mixes different materials: square metres must be reported per material.",
  "Cele două laterale sunt împreună mai groase decât lățimea corpului: nu mai rămâne lumină interioară.":
    "The two sides together are thicker than the carcass width: there is no inner opening left.",
  "Baza, tavanul și zoccolo-ul ocupă toată înălțimea corpului: nu mai rămâne nimic înăuntru.":
    "Bottom, top and plinth take up the whole carcass height: nothing is left inside.",
  "Spatele ocupă toată adâncimea corpului: nu mai rămâne adâncime utilă.":
    "The back takes up the whole carcass depth: no usable depth is left.",
  "Retrasarea poliței depășește adâncimea utilă, sau jocul depășește lățimea: polița iese cu cotă negativă.":
    "The shelf setback exceeds the usable depth, or the clearance exceeds the width: the shelf comes out with a negative size.",
  "Jocurile declarate depășesc gabaritul: ușa iese cu cotă zero sau negativă.":
    "The declared gaps exceed the overall size: the door comes out with a zero or negative size.",
  "Tramezzii sunt împreună mai groși decât lumina interioară: nu mai rămâne nicio secțiune.":
    "The dividers together are thicker than the inner opening: no section is left.",
  "Rezerva glisierei depășește adâncimea utilă: sertarul nu are unde să intre.":
    "The runner allowance exceeds the usable depth: the drawer has no room.",
  "Jacquin rev.B — falț 18 mm, spate 19 mm": "Jacquin rev.B: 18 mm rebate, 19 mm back",
  "Jacquin rev.C — două uși de 495 cu rost de 4": "Jacquin rev.C: two 495 doors with a 4 mm gap",
  "Jacquin rev.C — ușă 1993 pe corp 2078, zoccolo 79": "Jacquin rev.C: 1993 door on a 2078 carcass, 79 plinth",
  "Blum — joc minim de montaj": "Blum: minimum fitting gap",
  "Blum CLIP top — suprapunere maximă": "Blum CLIP top: maximum overlay",
  "regulă de montaj": "fitting rule",
  "Jacquin rev.C — prof. 12,5 mm, distanță de la cant 5,0 mm": "Jacquin rev.C: 12.5 mm deep, 5.0 mm from the edge",
  "auditul v4.24": "v4.24 audit",
  "format placă din setările proiectului": "board size from the project settings",
  "grosime derivată din material (v4.27)": "thickness from the material (v4.27)",
  "catalog glisiere (v4.27)": "runner catalogue (v4.27)"
},
fr: {
  "Adâncimea recompusă din laterală (plus spatele, dacă e aplicat) nu dă adâncimea nominală a corpului.":
    "La profondeur recomposée à partir du côté (plus le fond, s'il est rapporté) ne donne pas la profondeur nominale du caisson.",
  "Adâncimea recompusă din bază/tavan nu dă adâncimea nominală: fie baza e prea scurtă, fie spatele nu se scade coerent.":
    "La profondeur recomposée à partir du dessous/dessus ne donne pas la profondeur nominale : soit le dessous est trop court, soit le fond n'est pas déduit de façon cohérente.",
  "Lățimea recompusă din bază plus cele două laterale nu dă lățimea nominală.":
    "La largeur recomposée à partir du dessous et des deux côtés ne donne pas la largeur nominale.",
  "Lățimea recompusă din traversele de tavan plus cele două laterale nu dă lățimea nominală.":
    "La largeur recomposée à partir des traverses du dessus et des deux côtés ne donne pas la largeur nominale.",
  "Lățimea recompusă din spate nu dă lățimea nominală: spatele nu se potrivește între laterale.":
    "La largeur recomposée à partir du fond ne donne pas la largeur nominale : le fond ne s'ajuste pas entre les côtés.",
  "Înălțimea recompusă din laterală (plus picioarele) nu dă înălțimea nominală.":
    "La hauteur recomposée à partir du côté (plus les pieds) ne donne pas la hauteur nominale.",
  "Înălțimea recompusă dintr-o laterală (plus picioarele) nu dă înălțimea profilului în acel punct.":
    "La hauteur recomposée à partir d’un côté (plus les pieds) ne donne pas la hauteur du profil à cet endroit.",
  "Lungimea tavanului pe pantă nu dă ipotenuza (lungime × sec θ): tavanul nu se potrivește profilului.":
    "La longueur du dessus sur la pente ne donne pas l’hypoténuse (longueur × sec θ) : le dessus ne suit pas le profil.",
  "Înălțimea unui despărțitor (soclu + bază + înălțime + tavan) nu ajunge sub linia tavanului la poziția lui.":
    "La hauteur d’une séparation (socle + dessous + hauteur + dessus) n’atteint pas la ligne du dessus à sa position.",
  "Despărțitorul trapezoidal iese în afara profilului tavanului.":
    "La séparation trapézoïdale dépasse le profil du dessus.",
  "Înălțimea recompusă dinăuntru (soclu + bază + lumina interioară + tavan) nu dă înălțimea nominală.":
    "La hauteur recomposée de l'intérieur (socle + dessous + vide intérieur + dessus) ne donne pas la hauteur nominale.",
  "Distinta e generată înainte de controlul de închidere: piesele nu poartă grosimea lor. S-a folosit grosimea materialului rolului. Regenerează distinta.":
    "Fiche de débit générée avant le contrôle de fermeture : les pièces ne portent pas leur épaisseur. L'épaisseur du matériau du rôle a été utilisée. Régénérez la fiche de débit.",
  "Corp în afara echerului: lățimea nu se verifică, pentru că rândul bazei poartă dreptunghiul de debitare al unui trapez, nu lumina interioară. Adâncimea și înălțimea se verifică în continuare.":
    "Corps hors équerre : la largeur n'est pas vérifiée, car la ligne du dessous porte le rectangle d'ébauche d'un trapèze, pas le vide intérieur. La profondeur et la hauteur restent vérifiées.",
  "Spate aplicat: laterala trebuie scurtata cu grosimea spatelui, altfel corpul iese mai adânc decât nominalul.":
    "Fond rapporté : le côté doit être raccourci de l'épaisseur du fond, sinon le caisson sort plus profond que le nominal.",
  "Spate încastrat: laterala merge până la planul din spate, nu se scurtează.":
    "Fond encastré : le côté va jusqu'au plan arrière, il n'est pas raccourci.",
  "Spate încastrat: intră între laterale, deci e mai îngust cu două grosimi de laterală.":
    "Fond encastré : il entre entre les côtés, il est donc plus étroit de deux épaisseurs de côté.",
  "O poliță cade în afara golului sau peste alta: una dintre luminile interioare e nulă sau negativă.":
    "Une étagère tombe hors du vide ou sur une autre : un des vides intérieurs est nul ou négatif.",
  "Pila verticală — soclu, bază, polițe, tavan — nu închide înălțimea corpului.":
    "L'empilement vertical (socle, dessous, étagères, dessus) ne referme pas la hauteur du caisson.",
  "Ușile au cote absolute (x, y, l, h): se verifică în validateLayout, nu prin suma lățimilor.":
    "Les portes ont des cotes absolues (x, y, l, h) : elles se vérifient dans la disposition, pas par la somme des largeurs.",
  "Ușa escamotabilă e mai lată decât deschiderea interioară a corpului.":
    "La porte escamotable est plus large que l'ouverture intérieure du caisson.",
  "Ușile glisante se suprapun, nu se acostează: suma lățimilor e mai mare decât deschiderea, și e corect așa.":
    "Les portes coulissantes se chevauchent, elles ne se jouxtent pas : la somme des largeurs dépasse l'ouverture, et c'est normal.",
  "Ușa cu ramă și sticlă nu iese ca o piesă: ies montanții și traversele, late de 70 mm, nu cât ușa.":
    "La porte à cadre et verre n'est pas une pièce : elle donne des montants et traverses de 70 mm de large, pas un panneau de la taille de la porte.",
  "Unitatea de colț: ușa acoperă numai deschiderea liberă; restul frontului e partea oarbă a colțului (o închide corpul vecin).": "Élément d'angle : la porte ne couvre que l'ouverture libre ; le reste de la façade est la partie aveugle de l'angle (fermée par le caisson voisin).",
  "Fronturile plus jocurile nu acoperă exact deschiderea: fie se ating, fie lasă un gol.":
    "Les façades plus les jeux ne couvrent pas exactement l'ouverture : soit elles se touchent, soit elles laissent un vide.",
  "Sertarul e mai adânc decât lasă ghidajul ales: nu intră până la capăt.":
    "Le tiroir est plus profond que la coulisse choisie ne le permet : il ne rentre pas jusqu'au bout.",
  "Polița e mai adâncă decât lasă retrasarea: ajunge la fața corpului.":
    "L'étagère est plus profonde que le retrait ne le permet : elle arrive au nu du caisson.",
  "Polița înclinată nu are adâncimea declarată: proiecția pantei nu e adâncimea poliței.": "L'étagère inclinée n'a pas la profondeur déclarée : la projection de sa pente n'est pas la profondeur de l'étagère.",
  "Polița nu are jocul declarat: fie freacă în laterale, fie joacă în gol.":
    "L'étagère n'a pas le jeu déclaré : soit elle frotte sur les côtés, soit elle a du jeu.",
  "Piese cu o cotă nulă, negativă sau mai mare decât placa: nu se pot tăia.":
    "Pièces avec une cote nulle, négative ou plus grande que le panneau : elles ne peuvent pas être découpées.",
  "Grosimea scrisă pe piesă nu e cea a materialului rolului: ":
    "L'épaisseur écrite sur la pièce n'est pas celle du matériau du rôle : ",
  "Grosimea fiecărei piese e cea a materialului alocat rolului ei.":
    "L'épaisseur de chaque pièce est celle du matériau attribué à son rôle.",
  "O grosime care nu apare în niciun material al proiectului nu vine dintr-un material: vine din cod.":
    "Une épaisseur absente de tous les matériaux du projet ne vient pas d'un matériau : elle vient du code.",
  "Nu se pot citi cotele pentru verificare: ":
    "Impossible de lire les cotes pour la vérification : ",
  "Falțul pentru spate trebuie să fie exact grosimea spatelui, altfel spatele iese din planul lateralei.":
    "La feuillure du fond doit faire exactement l'épaisseur du fond, sinon le fond dépasse du plan du côté.",
  "Spatele e mai lung decât corpul: nu intră între laterale.":
    "Le fond est plus long que le caisson : il n'entre pas entre les côtés.",
  "Ușile nu acoperă exact deschiderea: fie se ating între ele, fie lasă un gol pe o parte.":
    "Les portes ne couvrent pas exactement l'ouverture : soit elles se touchent, soit elles laissent un vide d'un côté.",
  "Ușa freacă zoccolo-ul, picioarele sau tavanul corpului: înălțimea ei nu se închide cu jocurile declarate.":
    "La porte frotte sur le socle, les pieds ou le dessus : sa hauteur ne tombe pas juste avec les jeux déclarés.",
  "Joc zero între fronturi: la prima variație de umiditate ușile se blochează una în alta.":
    "Jeu nul entre façades : à la première variation d'humidité, les portes se bloquent l'une contre l'autre.",
  "Suprapunerea ușii e mai mare decât grosimea lateralei: ușa nu are pe ce să se așeze.":
    "Le recouvrement de la porte dépasse l'épaisseur du côté : la porte n'a pas d'appui.",
  "Picioare și laterale până la pardoseală în același timp: corpul se sprijină pe laterale, iar picioarele nu ating solul.":
    "Pieds et côtés jusqu'au sol en même temps : le caisson repose sur les côtés et les pieds ne touchent pas le sol.",
  "O cotă de găurire nu poate fi un interval („3–6 mm\"): mașina trebuie să primească un singur număr.":
    "Une cote de perçage ne peut pas être un intervalle (« 3–6 mm ») : la machine doit recevoir un seul nombre.",
  "O piesă are o cotă mai mare decât corpul din care provine: nu e legată de niciun gabarit.":
    "Une pièce a une cote plus grande que le caisson dont elle vient : elle n'est liée à aucun gabarit.",
  "O piesă e mai mare decât placa din care se debitează: nu se poate tăia.":
    "Une pièce est plus grande que le panneau dans lequel elle est débitée : elle ne peut pas être découpée.",
  "Aria netă amestecă materiale diferite: metrii pătrați trebuie raportați grupat pe material.":
    "La surface nette mélange des matériaux différents : les mètres carrés doivent être regroupés par matériau.",
  "Cele două laterale sunt împreună mai groase decât lățimea corpului: nu mai rămâne lumină interioară.":
    "Les deux côtés ensemble sont plus épais que la largeur du caisson : il ne reste aucun vide intérieur.",
  "Baza, tavanul și zoccolo-ul ocupă toată înălțimea corpului: nu mai rămâne nimic înăuntru.":
    "Dessous, dessus et socle occupent toute la hauteur du caisson : il ne reste rien à l'intérieur.",
  "Spatele ocupă toată adâncimea corpului: nu mai rămâne adâncime utilă.":
    "Le fond occupe toute la profondeur du caisson : il ne reste aucune profondeur utile.",
  "Retrasarea poliței depășește adâncimea utilă, sau jocul depășește lățimea: polița iese cu cotă negativă.":
    "Le retrait de l'étagère dépasse la profondeur utile, ou le jeu dépasse la largeur : l'étagère sort avec une cote négative.",
  "Jocurile declarate depășesc gabaritul: ușa iese cu cotă zero sau negativă.":
    "Les jeux déclarés dépassent le gabarit : la porte sort avec une cote nulle ou négative.",
  "Tramezzii sunt împreună mai groși decât lumina interioară: nu mai rămâne nicio secțiune.":
    "Les séparations ensemble sont plus épaisses que le vide intérieur : il ne reste aucune section.",
  "Rezerva glisierei depășește adâncimea utilă: sertarul nu are unde să intre.":
    "La réserve de la coulisse dépasse la profondeur utile : le tiroir n'a pas de place.",
  "Jacquin rev.B — falț 18 mm, spate 19 mm": "Jacquin rév.B : feuillure 18 mm, fond 19 mm",
  "Jacquin rev.C — două uși de 495 cu rost de 4": "Jacquin rév.C : deux portes de 495 avec un joint de 4",
  "Jacquin rev.C — ușă 1993 pe corp 2078, zoccolo 79": "Jacquin rév.C : porte 1993 sur caisson 2078, socle 79",
  "Blum — joc minim de montaj": "Blum : jeu minimal de montage",
  "Blum CLIP top — suprapunere maximă": "Blum CLIP top : recouvrement maximal",
  "regulă de montaj": "règle de montage",
  "Jacquin rev.C — prof. 12,5 mm, distanță de la cant 5,0 mm": "Jacquin rév.C : prof. 12,5 mm, à 5,0 mm du chant",
  "auditul v4.24": "audit v4.24",
  "format placă din setările proiectului": "format de panneau des réglages du projet",
  "grosime derivată din material (v4.27)": "épaisseur issue du matériau (v4.27)",
  "catalog glisiere (v4.27)": "catalogue coulisses (v4.27)"
},
de: {
  "Adâncimea recompusă din laterală (plus spatele, dacă e aplicat) nu dă adâncimea nominală a corpului.": "Die aus der Seitenwand (plus Rückwand, falls aufgesetzt) zurückgerechnete Tiefe ergibt nicht die Nenntiefe des Korpus.",
  "Adâncimea recompusă din bază/tavan nu dă adâncimea nominală: fie baza e prea scurtă, fie spatele nu se scade coerent.": "Die aus Boden/Deckel zurückgerechnete Tiefe ergibt nicht die Nenntiefe: Entweder ist der Boden zu kurz, oder die Rückwand wird nicht stimmig abgezogen.",
  "Lățimea recompusă din bază plus cele două laterale nu dă lățimea nominală.": "Die aus dem Boden plus den beiden Seitenwänden zurückgerechnete Breite ergibt nicht die Nennbreite.",
  "Lățimea recompusă din traversele de tavan plus cele două laterale nu dă lățimea nominală.": "Die aus den Deckelquerträgern plus den beiden Seitenwänden zurückgerechnete Breite ergibt nicht die Nennbreite.",
  "Lățimea recompusă din spate nu dă lățimea nominală: spatele nu se potrivește între laterale.": "Die aus der Rückwand zurückgerechnete Breite ergibt nicht die Nennbreite: Die Rückwand passt nicht zwischen die Seitenwände.",
  "Înălțimea recompusă din laterală (plus picioarele) nu dă înălțimea nominală.": "Die aus der Seitenwand (plus Füße) zurückgerechnete Höhe ergibt nicht die Nennhöhe.",
  "Înălțimea recompusă dintr-o laterală (plus picioarele) nu dă înălțimea profilului în acel punct.": "Die aus einer Seite (plus Füßen) zusammengesetzte Höhe ergibt an dieser Stelle nicht die Profilhöhe.",
  "Lungimea tavanului pe pantă nu dă ipotenuza (lungime × sec θ): tavanul nu se potrivește profilului.": "Die Länge des Deckels entlang der Schräge ergibt nicht die Hypotenuse (Länge × sec θ): der Deckel folgt dem Profil nicht.",
  "Înălțimea unui despărțitor (soclu + bază + înălțime + tavan) nu ajunge sub linia tavanului la poziția lui.": "Die Höhe einer Trennwand (Sockel + Boden + Höhe + Deckel) reicht an ihrer Stelle nicht bis zur Deckellinie.",
  "Despărțitorul trapezoidal iese în afara profilului tavanului.": "Die trapezförmige Trennwand ragt aus dem Deckelprofil.",
  "Înălțimea recompusă dinăuntru (soclu + bază + lumina interioară + tavan) nu dă înălțimea nominală.": "Die von innen zurückgerechnete Höhe (Sockel + Boden + lichte Innenhöhe + Deckel) ergibt nicht die Nennhöhe.",
  "Distinta e generată înainte de controlul de închidere: piesele nu poartă grosimea lor. S-a folosit grosimea materialului rolului. Regenerează distinta.": "Die Zuschnittliste wurde vor der Schließungsprüfung erzeugt: Die Teile tragen ihre Stärke nicht. Es wurde die Stärke des Rollenmaterials verwendet. Zuschnittliste neu erzeugen.",
  "Spate aplicat: laterala trebuie scurtata cu grosimea spatelui, altfel corpul iese mai adânc decât nominalul.": "Aufgesetzte Rückwand: Die Seitenwand muss um die Stärke der Rückwand gekürzt werden, sonst wird der Korpus tiefer als nominal.",
  "Corp în afara echerului: lățimea nu se verifică, pentru că rândul bazei poartă dreptunghiul de debitare al unui trapez, nu lumina interioară. Adâncimea și înălțimea se verifică în continuare.":
    "Korpus nicht rechtwinklig: Die Breite wird nicht geprüft, weil die Zeile des Bodens das Rohrechteck eines Trapezes enthält, nicht das Innenmaß. Tiefe und Höhe werden weiterhin geprüft.",
  "Spate încastrat: laterala merge până la planul din spate, nu se scurtează.": "Eingelassene Rückwand: Die Seitenwand läuft bis zur hinteren Ebene und wird nicht gekürzt.",
  "Spate încastrat: intră între laterale, deci e mai îngust cu două grosimi de laterală.": "Eingelassene Rückwand: Sie sitzt zwischen den Seitenwänden und ist daher um zwei Seitenwandstärken schmaler.",
  "O poliță cade în afara golului sau peste alta: una dintre luminile interioare e nulă sau negativă.": "Ein Boden liegt außerhalb der Öffnung oder auf einem anderen: Eine der lichten Innenhöhen ist null oder negativ.",
  "Pila verticală — soclu, bază, polițe, tavan — nu închide înălțimea corpului.": "Der senkrechte Stapel – Sockel, Boden, Einlegeböden, Deckel – ergibt nicht die Korpushöhe.",
  "Ușile au cote absolute (x, y, l, h): se verifică în validateLayout, nu prin suma lățimilor.": "Die Türen haben absolute Positionen (x, y, b, h): Sie werden im Layout geprüft, nicht über die Summe ihrer Breiten.",
  "Ușa escamotabilă e mai lată decât deschiderea interioară a corpului.": "Die Taschentür ist breiter als die Innenöffnung des Korpus.",
  "Ușile glisante se suprapun, nu se acostează: suma lățimilor e mai mare decât deschiderea, și e corect așa.": "Schiebetüren überlappen sich, statt aneinanderzustoßen: Ihre Breiten ergeben mehr als die Öffnung, und das ist richtig so.",
  "Ușa cu ramă și sticlă nu iese ca o piesă: ies montanții și traversele, late de 70 mm, nu cât ușa.": "Eine Rahmentür mit Glas ist kein einzelnes Teil: Sie besteht aus Rahmenstielen und Querhölzern von 70 mm Breite, nicht aus einer türgroßen Platte.",
  "Unitatea de colț: ușa acoperă numai deschiderea liberă; restul frontului e partea oarbă a colțului (o închide corpul vecin).": "Eckeinheit: Die Tür deckt nur die freie Öffnung ab; der Rest der Front ist der blinde Teil der Ecke (vom Nachbarkorpus geschlossen).",
  "Fronturile plus jocurile nu acoperă exact deschiderea: fie se ating, fie lasă un gol.": "Fronten plus Fugen decken die Öffnung nicht exakt ab: Entweder berühren sie sich, oder es bleibt eine Lücke.",
  "Sertarul e mai adânc decât lasă ghidajul ales: nu intră până la capăt.": "Die Schublade ist tiefer, als der gewählte Auszug zulässt: Sie schließt nicht ganz.",
  "Polița e mai adâncă decât lasă retrasarea: ajunge la fața corpului.": "Der Einlegeboden ist tiefer, als der Rücksprung zulässt: Er reicht bis zur Vorderkante des Korpus.",
  "Polița înclinată nu are adâncimea declarată: proiecția pantei nu e adâncimea poliței.": "Der geneigte Boden hat nicht die angegebene Tiefe: Die Projektion seiner Neigung ist nicht die Bodentiefe.",
  "Polița nu are jocul declarat: fie freacă în laterale, fie joacă în gol.": "Der Einlegeboden hat nicht das angegebene Spiel: Entweder schleift er an den Seitenwänden, oder er wackelt.",
  "Piese cu o cotă nulă, negativă sau mai mare decât placa: nu se pot tăia.": "Teile mit einem Maß von null, negativ oder größer als die Platte: Sie lassen sich nicht zuschneiden.",
  "Grosimea scrisă pe piesă nu e cea a materialului rolului: ": "Die am Teil angegebene Stärke ist nicht die des Rollenmaterials: ",
  "Grosimea fiecărei piese e cea a materialului alocat rolului ei.": "Jedes Teil hat die Stärke des seiner Rolle zugewiesenen Materials.",
  "O grosime care nu apare în niciun material al proiectului nu vine dintr-un material: vine din cod.": "Eine Stärke, die in keinem Material des Projekts vorkommt, stammt nicht aus einem Material: Sie kommt aus dem Code.",
  "Nu se pot citi cotele pentru verificare: ": "Die Maße können nicht zur Prüfung gelesen werden: ",
  "Falțul pentru spate trebuie să fie exact grosimea spatelui, altfel spatele iese din planul lateralei.": "Der Falz für die Rückwand muss genau der Stärke der Rückwand entsprechen, sonst steht die Rückwand aus der Ebene der Seitenwand heraus.",
  "Spatele e mai lung decât corpul: nu intră între laterale.": "Die Rückwand ist länger als der Korpus: Sie passt nicht zwischen die Seitenwände.",
  "Ușile nu acoperă exact deschiderea: fie se ating între ele, fie lasă un gol pe o parte.": "Die Türen decken die Öffnung nicht exakt ab: Entweder berühren sie sich gegenseitig, oder auf einer Seite bleibt eine Lücke.",
  "Ușa freacă zoccolo-ul, picioarele sau tavanul corpului: înălțimea ei nu se închide cu jocurile declarate.": "Die Tür schleift am Sockel, an den Füßen oder am Deckel des Korpus: Ihre Höhe geht mit den angegebenen Fugen nicht auf.",
  "Joc zero între fronturi: la prima variație de umiditate ușile se blochează una în alta.": "Null Fuge zwischen den Fronten: Bei der ersten Feuchtigkeitsschwankung klemmen die Türen ineinander.",
  "Suprapunerea ușii e mai mare decât grosimea lateralei: ușa nu are pe ce să se așeze.": "Der Türüberschlag ist größer als die Stärke der Seitenwand: Die Tür hat nichts, worauf sie aufliegt.",
  "Picioare și laterale până la pardoseală în același timp: corpul se sprijină pe laterale, iar picioarele nu ating solul.": "Füße und raumhohe Seitenwände gleichzeitig: Der Korpus steht auf den Seitenwänden, und die Füße berühren den Boden nicht.",
  "O cotă de găurire nu poate fi un interval („3–6 mm\"): mașina trebuie să primească un singur număr.": "Ein Bohrmaß darf kein Bereich sein („3–6 mm“): Die Maschine braucht eine einzige Zahl.",
  "O piesă are o cotă mai mare decât corpul din care provine: nu e legată de niciun gabarit.": "Ein Teil hat ein größeres Maß als der Korpus, zu dem es gehört: Es ist an kein Gesamtmaß gebunden.",
  "O piesă e mai mare decât placa din care se debitează: nu se poate tăia.": "Ein Teil ist größer als die Platte, aus der es zugeschnitten wird: Es lässt sich nicht zuschneiden.",
  "Aria netă amestecă materiale diferite: metrii pătrați trebuie raportați grupat pe material.": "Die Nettofläche mischt verschiedene Materialien: Quadratmeter müssen nach Material gruppiert ausgewiesen werden.",
  "Cele două laterale sunt împreună mai groase decât lățimea corpului: nu mai rămâne lumină interioară.": "Die beiden Seitenwände zusammen sind dicker als die Korpusbreite: Es bleibt keine lichte Innenbreite.",
  "Baza, tavanul și zoccolo-ul ocupă toată înălțimea corpului: nu mai rămâne nimic înăuntru.": "Boden, Deckel und Sockel füllen die ganze Korpushöhe aus: Im Inneren bleibt nichts übrig.",
  "Spatele ocupă toată adâncimea corpului: nu mai rămâne adâncime utilă.": "Die Rückwand nimmt die ganze Korpustiefe ein: Es bleibt keine nutzbare Tiefe.",
  "Retrasarea poliței depășește adâncimea utilă, sau jocul depășește lățimea: polița iese cu cotă negativă.": "Der Rücksprung des Einlegebodens übersteigt die nutzbare Tiefe, oder das Spiel übersteigt die Breite: Der Einlegeboden ergibt ein negatives Maß.",
  "Jocurile declarate depășesc gabaritul: ușa iese cu cotă zero sau negativă.": "Die angegebenen Fugen übersteigen das Gesamtmaß: Die Tür ergibt ein Maß von null oder negativ.",
  "Tramezzii sunt împreună mai groși decât lumina interioară: nu mai rămâne nicio secțiune.": "Die Trennwände zusammen sind dicker als die lichte Innenbreite: Es bleibt kein Fach übrig.",
  "Rezerva glisierei depășește adâncimea utilă: sertarul nu are unde să intre.": "Die Auszugsreserve übersteigt die nutzbare Tiefe: Die Schublade hat keinen Platz.",
  "Jacquin rev.B — falț 18 mm, spate 19 mm": "Jacquin Rev. B: Falz 18 mm, Rückwand 19 mm",
  "Jacquin rev.C — două uși de 495 cu rost de 4": "Jacquin Rev. C: zwei Türen à 495 mit 4 mm Fuge",
  "Jacquin rev.C — ușă 1993 pe corp 2078, zoccolo 79": "Jacquin Rev. C: Tür 1993 auf Korpus 2078, Sockel 79",
  "Blum — joc minim de montaj": "Blum: minimales Montagespiel",
  "Blum CLIP top — suprapunere maximă": "Blum CLIP top: maximaler Überschlag",
  "regulă de montaj": "Montageregel",
  "Jacquin rev.C — prof. 12,5 mm, distanță de la cant 5,0 mm": "Jacquin Rev. C: Tiefe 12,5 mm, 5,0 mm Abstand von der Kante",
  "auditul v4.24": "Audit v4.24",
  "format placă din setările proiectului": "Plattenformat aus den Projekteinstellungen",
  "grosime derivată din material (v4.27)": "Stärke aus dem Material abgeleitet (v4.27)",
  "catalog glisiere (v4.27)": "Auszugskatalog (v4.27)"
},
pl: {
  "Adâncimea recompusă din laterală (plus spatele, dacă e aplicat) nu dă adâncimea nominală a corpului.": "Głębokość odtworzona z boku (plus plecy, jeśli nakładane) nie daje nominalnej głębokości korpusu.",
  "Adâncimea recompusă din bază/tavan nu dă adâncimea nominală: fie baza e prea scurtă, fie spatele nu se scade coerent.": "Głębokość odtworzona z dna/wieńca nie daje głębokości nominalnej: albo dno jest za krótkie, albo plecy nie są odejmowane spójnie.",
  "Lățimea recompusă din bază plus cele două laterale nu dă lățimea nominală.": "Szerokość odtworzona z dna plus dwóch boków nie daje szerokości nominalnej.",
  "Lățimea recompusă din traversele de tavan plus cele două laterale nu dă lățimea nominală.": "Szerokość odtworzona z belek górnych plus dwóch boków nie daje szerokości nominalnej.",
  "Lățimea recompusă din spate nu dă lățimea nominală: spatele nu se potrivește între laterale.": "Szerokość odtworzona z pleców nie daje szerokości nominalnej: plecy nie pasują między boki.",
  "Înălțimea recompusă din laterală (plus picioarele) nu dă înălțimea nominală.": "Wysokość odtworzona z boku (plus nóżki) nie daje wysokości nominalnej.",
  "Înălțimea recompusă dintr-o laterală (plus picioarele) nu dă înălțimea profilului în acel punct.": "Wysokość złożona z jednego boku (plus nóżki) nie daje w tym miejscu wysokości profilu.",
  "Lungimea tavanului pe pantă nu dă ipotenuza (lungime × sec θ): tavanul nu se potrivește profilului.": "Długość wieńca wzdłuż spadku nie daje przeciwprostokątnej (długość × sec θ): wieniec nie pasuje do profilu.",
  "Înălțimea unui despărțitor (soclu + bază + înălțime + tavan) nu ajunge sub linia tavanului la poziția lui.": "Wysokość przegrody (cokół + dno + wysokość + wieniec) nie sięga w jej miejscu linii wieńca.",
  "Despărțitorul trapezoidal iese în afara profilului tavanului.": "Trapezowa przegroda wystaje poza profil wieńca.",
  "Înălțimea recompusă dinăuntru (soclu + bază + lumina interioară + tavan) nu dă înălțimea nominală.": "Wysokość odtworzona od wewnątrz (cokół + dno + światło wewnętrzne + wieniec) nie daje wysokości nominalnej.",
  "Distinta e generată înainte de controlul de închidere: piesele nu poartă grosimea lor. S-a folosit grosimea materialului rolului. Regenerează distinta.": "Lista formatek wygenerowana przed kontrolą zamknięcia: elementy nie niosą swojej grubości. Użyto grubości materiału roli. Wygeneruj listę ponownie.",
  "Spate aplicat: laterala trebuie scurtata cu grosimea spatelui, altfel corpul iese mai adânc decât nominalul.": "Plecy nakładane: bok trzeba skrócić o grubość pleców, inaczej korpus wyjdzie głębszy niż nominalny.",
  "Corp în afara echerului: lățimea nu se verifică, pentru că rândul bazei poartă dreptunghiul de debitare al unui trapez, nu lumina interioară. Adâncimea și înălțimea se verifică în continuare.":
    "Korpus poza kątem prostym: szerokość nie jest sprawdzana, bo wiersz dna zawiera prostokąt surowy trapezu, a nie światło wewnętrzne. Głębokość i wysokość są nadal sprawdzane.",
  "Spate încastrat: laterala merge până la planul din spate, nu se scurtează.": "Plecy wpuszczone: bok sięga do płaszczyzny tylnej i nie jest skracany.",
  "Spate încastrat: intră între laterale, deci e mai îngust cu două grosimi de laterală.": "Plecy wpuszczone: wchodzą między boki, więc są węższe o dwie grubości boku.",
  "O poliță cade în afara golului sau peste alta: una dintre luminile interioare e nulă sau negativă.": "Półka wypada poza otwór lub na inną: jedno ze świateł wewnętrznych jest zerowe lub ujemne.",
  "Pila verticală — soclu, bază, polițe, tavan — nu închide înălțimea corpului.": "Stos pionowy — cokół, dno, półki, wieniec — nie daje wysokości korpusu.",
  "Ușile au cote absolute (x, y, l, h): se verifică în validateLayout, nu prin suma lățimilor.": "Drzwi mają pozycje bezwzględne (x, y, sz, w): sprawdza się je w układzie, a nie sumą szerokości.",
  "Ușa escamotabilă e mai lată decât deschiderea interioară a corpului.": "Drzwi chowane są szersze niż wewnętrzny otwór korpusu.",
  "Ușile glisante se suprapun, nu se acostează: suma lățimilor e mai mare decât deschiderea, și e corect așa.": "Drzwi przesuwne nakładają się, nie stykają: suma ich szerokości jest większa niż otwór i tak ma być.",
  "Ușa cu ramă și sticlă nu iese ca o piesă: ies montanții și traversele, late de 70 mm, nu cât ușa.": "Drzwi ramowe ze szkłem nie są jednym elementem: składają się ze stojaków i poprzeczek szerokich na 70 mm, a nie z płyty wielkości drzwi.",
  "Unitatea de colț: ușa acoperă numai deschiderea liberă; restul frontului e partea oarbă a colțului (o închide corpul vecin).": "Narożnik: drzwi zakrywają tylko wolny otwór; reszta frontu to ślepa część narożnika (zamyka ją sąsiedni korpus).",
  "Fronturile plus jocurile nu acoperă exact deschiderea: fie se ating, fie lasă un gol.": "Fronty plus szczeliny nie pokrywają dokładnie otworu: albo się stykają, albo zostawiają lukę.",
  "Sertarul e mai adânc decât lasă ghidajul ales: nu intră până la capăt.": "Szuflada jest głębsza, niż pozwala wybrana prowadnica: nie zamyka się do końca.",
  "Polița e mai adâncă decât lasă retrasarea: ajunge la fața corpului.": "Półka jest głębsza, niż pozwala cofnięcie: sięga do przedniej krawędzi korpusu.",
  "Polița înclinată nu are adâncimea declarată: proiecția pantei nu e adâncimea poliței.": "Pochylona półka nie ma zadeklarowanej głębokości: rzut jej nachylenia nie jest głębokością półki.",
  "Polița nu are jocul declarat: fie freacă în laterale, fie joacă în gol.": "Półka nie ma zadeklarowanego luzu: albo ociera o boki, albo się lula.",
  "Piese cu o cotă nulă, negativă sau mai mare decât placa: nu se pot tăia.": "Elementy o wymiarze zerowym, ujemnym lub większym niż płyta: nie da się ich przyciąć.",
  "Grosimea scrisă pe piesă nu e cea a materialului rolului: ": "Grubość zapisana na elemencie nie jest grubością materiału roli: ",
  "Grosimea fiecărei piese e cea a materialului alocat rolului ei.": "Każdy element ma grubość materiału przypisanego jego roli.",
  "O grosime care nu apare în niciun material al proiectului nu vine dintr-un material: vine din cod.": "Grubość, której nie ma w żadnym materiale projektu, nie pochodzi z materiału: pochodzi z kodu.",
  "Nu se pot citi cotele pentru verificare: ": "Nie można odczytać wymiarów do sprawdzenia: ",
  "Falțul pentru spate trebuie să fie exact grosimea spatelui, altfel spatele iese din planul lateralei.": "Fałd pod plecy musi mieć dokładnie grubość pleców, inaczej plecy wystają z płaszczyzny boku.",
  "Spatele e mai lung decât corpul: nu intră între laterale.": "Plecy są dłuższe niż korpus: nie wchodzą między boki.",
  "Ușile nu acoperă exact deschiderea: fie se ating între ele, fie lasă un gol pe o parte.": "Drzwi nie pokrywają dokładnie otworu: albo stykają się ze sobą, albo zostawiają lukę po jednej stronie.",
  "Ușa freacă zoccolo-ul, picioarele sau tavanul corpului: înălțimea ei nu se închide cu jocurile declarate.": "Drzwi ocierają o cokół, nóżki lub wieniec korpusu: ich wysokość nie zgadza się z zadeklarowanymi szczelinami.",
  "Joc zero între fronturi: la prima variație de umiditate ușile se blochează una în alta.": "Zerowa szczelina między frontami: przy pierwszej zmianie wilgotności drzwi się zablokują.",
  "Suprapunerea ușii e mai mare decât grosimea lateralei: ușa nu are pe ce să se așeze.": "Nakładanie drzwi jest większe niż grubość boku: drzwi nie mają na czym się oprzeć.",
  "Picioare și laterale până la pardoseală în același timp: corpul se sprijină pe laterale, iar picioarele nu ating solul.": "Nóżki i boki na całą wysokość jednocześnie: korpus stoi na bokach, a nóżki nie dotykają podłogi.",
  "O cotă de găurire nu poate fi un interval („3–6 mm\"): mașina trebuie să primească un singur număr.": "Wymiar wiercenia nie może być przedziałem („3–6 mm”): maszyna potrzebuje jednej liczby.",
  "O piesă are o cotă mai mare decât corpul din care provine: nu e legată de niciun gabarit.": "Element ma wymiar większy niż korpus, do którego należy: nie jest powiązany z żadnym wymiarem gabarytowym.",
  "O piesă e mai mare decât placa din care se debitează: nu se poate tăia.": "Element jest większy niż płyta, z której się go przycina: nie da się go przyciąć.",
  "Aria netă amestecă materiale diferite: metrii pătrați trebuie raportați grupat pe material.": "Powierzchnia netto miesza różne materiały: metry kwadratowe trzeba podawać osobno dla każdego materiału.",
  "Cele două laterale sunt împreună mai groase decât lățimea corpului: nu mai rămâne lumină interioară.": "Dwa boki razem są grubsze niż szerokość korpusu: nie zostaje światło wewnętrzne.",
  "Baza, tavanul și zoccolo-ul ocupă toată înălțimea corpului: nu mai rămâne nimic înăuntru.": "Dno, wieniec i cokół zajmują całą wysokość korpusu: wewnątrz nie zostaje nic.",
  "Spatele ocupă toată adâncimea corpului: nu mai rămâne adâncime utilă.": "Plecy zajmują całą głębokość korpusu: nie zostaje użyteczna głębokość.",
  "Retrasarea poliței depășește adâncimea utilă, sau jocul depășește lățimea: polița iese cu cotă negativă.": "Cofnięcie półki przekracza głębokość użyteczną lub luz przekracza szerokość: półka wychodzi z wymiarem ujemnym.",
  "Jocurile declarate depășesc gabaritul: ușa iese cu cotă zero sau negativă.": "Zadeklarowane szczeliny przekraczają gabaryt: drzwi wychodzą z wymiarem zerowym lub ujemnym.",
  "Tramezzii sunt împreună mai groși decât lumina interioară: nu mai rămâne nicio secțiune.": "Przegrody razem są grubsze niż światło wewnętrzne: nie zostaje żadna sekcja.",
  "Rezerva glisierei depășește adâncimea utilă: sertarul nu are unde să intre.": "Zapas prowadnicy przekracza głębokość użyteczną: szuflada nie ma gdzie wejść.",
  "Jacquin rev.B — falț 18 mm, spate 19 mm": "Jacquin rev. B: fałd 18 mm, plecy 19 mm",
  "Jacquin rev.C — două uși de 495 cu rost de 4": "Jacquin rev. C: dwoje drzwi 495 ze szczeliną 4 mm",
  "Jacquin rev.C — ușă 1993 pe corp 2078, zoccolo 79": "Jacquin rev. C: drzwi 1993 na korpusie 2078, cokół 79",
  "Blum — joc minim de montaj": "Blum: minimalny luz montażowy",
  "Blum CLIP top — suprapunere maximă": "Blum CLIP top: maksymalne nakładanie",
  "regulă de montaj": "reguła montażu",
  "Jacquin rev.C — prof. 12,5 mm, distanță de la cant 5,0 mm": "Jacquin rev. C: głębokość 12,5 mm, 5,0 mm od krawędzi",
  "auditul v4.24": "audyt v4.24",
  "format placă din setările proiectului": "format płyty z ustawień projektu",
  "grosime derivată din material (v4.27)": "grubość wyprowadzona z materiału (v4.27)",
  "catalog glisiere (v4.27)": "katalog prowadnic (v4.27)"
},
es: {
  "Adâncimea recompusă din laterală (plus spatele, dacă e aplicat) nu dă adâncimea nominală a corpului.": "La profundidad reconstruida desde el lateral (más la trasera, si es aplicada) no da la profundidad nominal del cuerpo.",
  "Adâncimea recompusă din bază/tavan nu dă adâncimea nominală: fie baza e prea scurtă, fie spatele nu se scade coerent.": "La profundidad reconstruida desde base/techo no da la nominal: o la base es demasiado corta, o la trasera no se descuenta de forma coherente.",
  "Lățimea recompusă din bază plus cele două laterale nu dă lățimea nominală.": "El ancho reconstruido desde la base más los dos laterales no da el ancho nominal.",
  "Lățimea recompusă din traversele de tavan plus cele două laterale nu dă lățimea nominală.": "El ancho reconstruido desde los travesaños superiores más los dos laterales no da el ancho nominal.",
  "Lățimea recompusă din spate nu dă lățimea nominală: spatele nu se potrivește între laterale.": "El ancho reconstruido desde la trasera no da el nominal: la trasera no encaja entre los laterales.",
  "Înălțimea recompusă din laterală (plus picioarele) nu dă înălțimea nominală.": "La altura reconstruida desde el lateral (más las patas) no da la altura nominal.",
  "Înălțimea recompusă dintr-o laterală (plus picioarele) nu dă înălțimea profilului în acel punct.": "La altura recompuesta desde un lateral (más las patas) no da la altura del perfil en ese punto.",
  "Lungimea tavanului pe pantă nu dă ipotenuza (lungime × sec θ): tavanul nu se potrivește profilului.": "La longitud del techo en la pendiente no da la hipotenusa (longitud × sec θ): el techo no sigue el perfil.",
  "Înălțimea unui despărțitor (soclu + bază + înălțime + tavan) nu ajunge sub linia tavanului la poziția lui.": "La altura de un divisor (zócalo + base + altura + techo) no llega a la línea del techo en su posición.",
  "Despărțitorul trapezoidal iese în afara profilului tavanului.": "El divisor trapezoidal sobresale del perfil del techo.",
  "Înălțimea recompusă dinăuntru (soclu + bază + lumina interioară + tavan) nu dă înălțimea nominală.": "La altura reconstruida desde el interior (zócalo + base + luz interior + techo) no da la altura nominal.",
  "Distinta e generată înainte de controlul de închidere: piesele nu poartă grosimea lor. S-a folosit grosimea materialului rolului. Regenerează distinta.": "El despiece se generó antes de la comprobación de cierre: las piezas no llevan su grosor. Se usó el grosor del material del rol. Regenera el despiece.",
  "Spate aplicat: laterala trebuie scurtata cu grosimea spatelui, altfel corpul iese mai adânc decât nominalul.": "Trasera aplicada: el lateral debe acortarse en el grosor de la trasera; si no, el cuerpo sale más profundo que el nominal.",
  "Corp în afara echerului: lățimea nu se verifică, pentru că rândul bazei poartă dreptunghiul de debitare al unui trapez, nu lumina interioară. Adâncimea și înălțimea se verifică în continuare.":
    "Cuerpo fuera de escuadra: no se comprueba el ancho, porque la fila de la base lleva el rectángulo en bruto de un trapecio, no el hueco interior. La profundidad y la altura se siguen comprobando.",
  "Spate încastrat: laterala merge până la planul din spate, nu se scurtează.": "Trasera empotrada: el lateral llega hasta el plano trasero y no se acorta.",
  "Spate încastrat: intră între laterale, deci e mai îngust cu două grosimi de laterală.": "Trasera empotrada: entra entre los laterales, por lo que es más estrecha en dos grosores de lateral.",
  "O poliță cade în afara golului sau peste alta: una dintre luminile interioare e nulă sau negativă.": "Una balda cae fuera del hueco o sobre otra: una de las luces interiores es nula o negativa.",
  "Pila verticală — soclu, bază, polițe, tavan — nu închide înălțimea corpului.": "La pila vertical — zócalo, base, baldas, techo — no suma la altura del cuerpo.",
  "Ușile au cote absolute (x, y, l, h): se verifică în validateLayout, nu prin suma lățimilor.": "Las puertas tienen posiciones absolutas (x, y, an, al): se comprueban en el layout, no sumando sus anchos.",
  "Ușa escamotabilă e mai lată decât deschiderea interioară a corpului.": "La puerta escamoteable es más ancha que el hueco interior del módulo.",
  "Ușile glisante se suprapun, nu se acostează: suma lățimilor e mai mare decât deschiderea, și e corect așa.": "Las puertas correderas se solapan en lugar de juntarse: sus anchos suman más que el hueco, y es correcto.",
  "Ușa cu ramă și sticlă nu iese ca o piesă: ies montanții și traversele, late de 70 mm, nu cât ușa.": "Una puerta de marco con vidrio no es una sola pieza: se compone de montantes y travesaños de 70 mm de ancho, no de un panel del tamaño de la puerta.",
  "Unitatea de colț: ușa acoperă numai deschiderea liberă; restul frontului e partea oarbă a colțului (o închide corpul vecin).": "Unidad de esquina: la puerta cubre solo la abertura libre; el resto del frente es la parte ciega de la esquina (la cierra el mueble vecino).",
  "Fronturile plus jocurile nu acoperă exact deschiderea: fie se ating, fie lasă un gol.": "Frentes más juntas no cubren exactamente el hueco: o se tocan, o dejan un hueco.",
  "Sertarul e mai adânc decât lasă ghidajul ales: nu intră până la capăt.": "El cajón es más profundo de lo que permite la guía elegida: no cierra del todo.",
  "Polița e mai adâncă decât lasă retrasarea: ajunge la fața corpului.": "La balda es más profunda de lo que permite el retranqueo: llega al borde frontal del cuerpo.",
  "Polița înclinată nu are adâncimea declarată: proiecția pantei nu e adâncimea poliței.": "El estante inclinado no tiene la profundidad declarada: la proyección de su pendiente no es la profundidad del estante.",
  "Polița nu are jocul declarat: fie freacă în laterale, fie joacă în gol.": "La balda no tiene la holgura declarada: o roza con los laterales, o baila.",
  "Piese cu o cotă nulă, negativă sau mai mare decât placa: nu se pot tăia.": "Piezas con una medida nula, negativa o mayor que el tablero: no se pueden cortar.",
  "Grosimea scrisă pe piesă nu e cea a materialului rolului: ": "El grosor escrito en la pieza no es el del material del rol: ",
  "Grosimea fiecărei piese e cea a materialului alocat rolului ei.": "Cada pieza tiene el grosor del material asignado a su rol.",
  "O grosime care nu apare în niciun material al proiectului nu vine dintr-un material: vine din cod.": "Un grosor que no aparece en ningún material del proyecto no viene de un material: viene del código.",
  "Nu se pot citi cotele pentru verificare: ": "No se pueden leer las medidas para comprobarlas: ",
  "Falțul pentru spate trebuie să fie exact grosimea spatelui, altfel spatele iese din planul lateralei.": "El rebaje de la trasera debe ser exactamente el grosor de la trasera; si no, la trasera sobresale del plano del lateral.",
  "Spatele e mai lung decât corpul: nu intră între laterale.": "La trasera es más larga que el cuerpo: no cabe entre los laterales.",
  "Ușile nu acoperă exact deschiderea: fie se ating între ele, fie lasă un gol pe o parte.": "Las puertas no cubren exactamente el hueco: o se tocan entre sí, o dejan un hueco en un lado.",
  "Ușa freacă zoccolo-ul, picioarele sau tavanul corpului: înălțimea ei nu se închide cu jocurile declarate.": "La puerta roza el zócalo, las patas o el techo del cuerpo: su altura no cuadra con las juntas declaradas.",
  "Joc zero între fronturi: la prima variație de umiditate ușile se blochează una în alta.": "Junta cero entre frentes: al primer cambio de humedad las puertas se atascan entre sí.",
  "Suprapunerea ușii e mai mare decât grosimea lateralei: ușa nu are pe ce să se așeze.": "El solape de la puerta es mayor que el grosor del lateral: la puerta no tiene dónde apoyarse.",
  "Picioare și laterale până la pardoseală în același timp: corpul se sprijină pe laterale, iar picioarele nu ating solul.": "Patas y laterales hasta el suelo a la vez: el cuerpo se apoya en los laterales y las patas no tocan el suelo.",
  "O cotă de găurire nu poate fi un interval („3–6 mm\"): mașina trebuie să primească un singur număr.": "Una medida de taladrado no puede ser un intervalo («3–6 mm»): la máquina necesita un solo número.",
  "O piesă are o cotă mai mare decât corpul din care provine: nu e legată de niciun gabarit.": "Una pieza tiene una medida mayor que el cuerpo al que pertenece: no está ligada a ninguna medida general.",
  "O piesă e mai mare decât placa din care se debitează: nu se poate tăia.": "Una pieza es mayor que el tablero del que se corta: no se puede cortar.",
  "Aria netă amestecă materiale diferite: metrii pătrați trebuie raportați grupat pe material.": "La superficie neta mezcla materiales distintos: los metros cuadrados deben indicarse agrupados por material.",
  "Cele două laterale sunt împreună mai groase decât lățimea corpului: nu mai rămâne lumină interioară.": "Los dos laterales juntos son más gruesos que el ancho del cuerpo: no queda luz interior.",
  "Baza, tavanul și zoccolo-ul ocupă toată înălțimea corpului: nu mai rămâne nimic înăuntru.": "Base, techo y zócalo ocupan toda la altura del cuerpo: no queda nada dentro.",
  "Spatele ocupă toată adâncimea corpului: nu mai rămâne adâncime utilă.": "La trasera ocupa todo el fondo del cuerpo: no queda fondo útil.",
  "Retrasarea poliței depășește adâncimea utilă, sau jocul depășește lățimea: polița iese cu cotă negativă.": "El retranqueo de la balda supera el fondo útil, o la holgura supera el ancho: la balda sale con medida negativa.",
  "Jocurile declarate depășesc gabaritul: ușa iese cu cotă zero sau negativă.": "Las juntas declaradas superan la medida general: la puerta sale con medida nula o negativa.",
  "Tramezzii sunt împreună mai groși decât lumina interioară: nu mai rămâne nicio secțiune.": "Los divisores juntos son más gruesos que la luz interior: no queda ninguna sección.",
  "Rezerva glisierei depășește adâncimea utilă: sertarul nu are unde să intre.": "La reserva de la guía supera el fondo útil: el cajón no tiene dónde entrar.",
  "Jacquin rev.B — falț 18 mm, spate 19 mm": "Jacquin rev. B: rebaje 18 mm, trasera 19 mm",
  "Jacquin rev.C — două uși de 495 cu rost de 4": "Jacquin rev. C: dos puertas de 495 con junta de 4 mm",
  "Jacquin rev.C — ușă 1993 pe corp 2078, zoccolo 79": "Jacquin rev. C: puerta 1993 sobre cuerpo 2078, zócalo 79",
  "Blum — joc minim de montaj": "Blum: holgura mínima de montaje",
  "Blum CLIP top — suprapunere maximă": "Blum CLIP top: solape máximo",
  "regulă de montaj": "regla de montaje",
  "Jacquin rev.C — prof. 12,5 mm, distanță de la cant 5,0 mm": "Jacquin rev. C: profundidad 12,5 mm, 5,0 mm del borde",
  "auditul v4.24": "auditoría v4.24",
  "format placă din setările proiectului": "formato de tablero de los ajustes del proyecto",
  "grosime derivată din material (v4.27)": "grosor derivado del material (v4.27)",
  "catalog glisiere (v4.27)": "catálogo de guías (v4.27)"
}
};

/* 5.27.2 — erorile aruncate din index.html și din nucleu pe care utilizatorul le vede
   în toast: prefixe «Cote absolute: » etc., mesajele fixe și cele cu coadă dinamică.
   «{…}» = coada pe care codul o lipește după text (valoarea primită, numele). */
(function () {
  var R = [["Cote absolute: ","Quote assolute: ","Absolute dimensions: ","Cotes absolues : ","Absolute Maße: ","Wymiary bezwzględne: ","Medidas absolutas: "],["Spate / rinforzo / filler: ","Schienale / rinforzo / filler: ","Back / rail / filler: ","Dos / renfort / filler : ","Rückwand / Verstärkung / Filler: ","Tył / wzmocnienie / filler: ","Trasera / refuerzo / filler: "],["Pantă: ","Pendenza: ","Slope: ","Pente : ","Gefälle: ","Skos: ","Pendiente: "],["Blat: ","Piano: ","Worktop: ","Plan de travail : ","Arbeitsplatte: ","Blat: ","Encimera: "],["deriveCarcass: ","Corpo: ","Carcass: ","Caisson : ","Korpus: ","Korpus: ","Cuerpo: "],["nu se combină cu cotele absolute (despărțitoare, fronturi, sertare pe coloană, decupaje) în pasul 1","non si combina con le quote assolute (setti, frontali, cassetti in colonna, ritagli) nel passo 1","cannot be combined with absolute dimensions (dividers, fronts, column drawers, cut-outs) in step 1","ne se combine pas avec les cotes absolues (séparations, façades, tiroirs en colonne, découpes) à l'étape 1","lässt sich im Schritt 1 nicht mit absoluten Maßen kombinieren (Trennwände, Fronten, Spaltenschubladen, Ausschnitte)","nie łączy się z wymiarami bezwzględnymi (przegrody, fronty, szuflady w kolumnie, wycięcia) w kroku 1","no se combina con medidas absolutas (divisores, frentes, cajones en columna, recortes) en el paso 1"],["nu se combină cu unghiurile în plan (perete oblic) în pasul 1","non si combina con gli angoli in pianta (parete obliqua) nel passo 1","cannot be combined with plan angles (angled wall) in step 1","ne se combine pas avec les angles en plan (mur oblique) à l'étape 1","lässt sich im Schritt 1 nicht mit Winkeln im Grundriss kombinieren (schiefe Wand)","nie łączy się z kątami w rzucie (ściana skośna) w kroku 1","no se combina con ángulos en planta (pared oblicua) en el paso 1"],["panta nu se combină cu spatele aplicat; alege spate în cava sau încastrat","la pendenza non si combina con lo schienale applicato; scegli schienale in cava o incassato","the slope cannot be combined with an applied back; choose a grooved or inset back","la pente ne se combine pas avec un dos appliqué ; choisissez un dos en rainure ou encastré","das Gefälle lässt sich nicht mit aufgesetzter Rückwand kombinieren; wählen Sie eine genutete oder eingelassene Rückwand","skos nie łączy się z plecami nakładanymi; wybierz plecy w rowku lub wpuszczane","la pendiente no se combina con una trasera aplicada; elige trasera en ranura o encajada"],["panta nu se combină cu tavanul din două traverse","la pendenza non si combina con il cielo a due traverse","the slope cannot be combined with a two-rail top","la pente ne se combine pas avec un plafond à deux traverses","das Gefälle lässt sich nicht mit einem Boden aus zwei Traversen kombinieren","skos nie łączy się z wiórem z dwóch trawersów","la pendiente no se combina con un techo de dos travesaños"],["panta nu se combină cu treapta din perete","la pendenza non si combina con il gradino del muro","the slope cannot be combined with a wall step","la pente ne se combine pas avec la marche du mur","das Gefälle lässt sich nicht mit einer Wandstufe kombinieren","skos nie łączy się ze stopniem w ścianie","la pendiente no se combina con el escalón de la pared"],["panta nu se combină cu gola","la pendenza non si combina con la gola","the slope cannot be combined with gola","la pente ne se combine pas avec la gola","das Gefälle lässt sich nicht mit Gola kombinieren","skos nie łączy się z gola","la pendiente no se combina con la gola"],["alege materialul blatului — grosimea vine din material (D-41)","scegli il materiale del piano: lo spessore viene dal materiale (D-41)","choose the worktop material: the thickness comes from the material (D-41)","choisissez le matériau du plan de travail : l'épaisseur vient du matériau (D-41)","Material der Arbeitsplatte wählen: Die Stärke kommt vom Material (D-41)","wybierz materiał blatu: grubość wynika z materiału (D-41)","elige el material de la encimera: el grosor viene del material (D-41)"],["lungimea si adancimea trebuie sa fie pozitive","lunghezza e profondità devono essere positive","length and depth must be positive","la longueur et la profondeur doivent être positives","Länge und Tiefe müssen positiv sein","długość i głębokość muszą być dodatnie","la longitud y el fondo deben ser positivos"],["este suportată doar pe tipologia standard, nu pe '{…}","è supportata solo sul tipo standard, non su '{…}","is supported only on the standard type, not on '{…}","n'est prise en charge que sur le type standard, pas sur '{…}","wird nur beim Standardtyp unterstützt, nicht bei '{…}","jest obsługiwany tylko w typie standardowym, nie w '{…}","solo se admite en el tipo estándar, no en '{…}"],["sunt suportate doar pe tipologia standard, nu pe '{…}","sono supportate solo sul tipo standard, non su '{…}","are supported only on the standard type, not on '{…}","ne sont prises en charge que sur le type standard, pas sur '{…}","werden nur beim Standardtyp unterstützt, nicht bei '{…}","są obsługiwane tylko w typie standardowym, nie w '{…}","solo se admiten en el tipo estándar, no en '{…}"],["`top` trebuie să fie 'plin', 'traverse' sau 'none', primit {…}","`top` deve essere 'plin', 'traverse' o 'none', ricevuto {…}","`top` must be 'plin', 'traverse' or 'none', got {…}","`top` doit être 'plin', 'traverse' ou 'none', reçu {…}","`top` muss 'plin', 'traverse' oder 'none' sein, erhalten: {…}","`top` musi być 'plin', 'traverse' lub 'none', otrzymano {…}","`top` debe ser 'plin', 'traverse' o 'none', recibido {…}"],["înălțimea golului de sus trebuie să fie între 5 și 200 mm, primit {…}","l'altezza della gola in alto deve essere tra 5 e 200 mm, ricevuto {…}","the height of the top gola must be between 5 and 200 mm, got {…}","la hauteur de la gola du haut doit être entre 5 et 200 mm, reçu {…}","die Höhe der oberen Gola muss zwischen 5 und 200 mm liegen, erhalten: {…}","wysokość górnej gola musi mieścić się między 5 a 200 mm, otrzymano {…}","la altura de la gola superior debe estar entre 5 y 200 mm, recibido {…}"],["rostul golului C trebuie să fie între 5 și 200 mm, primit {…}","il giunto C della gola deve essere tra 5 e 200 mm, ricevuto {…}","the C gap of the gola must be between 5 and 200 mm, got {…}","le joint C de la gola doit être entre 5 et 200 mm, reçu {…}","die Fuge C der Gola muss zwischen 5 und 200 mm liegen, erhalten: {…}","szczelina C gola musi mieścić się między 5 a 200 mm, otrzymano {…}","la junta C de la gola debe estar entre 5 y 200 mm, recibido {…}"],["topProfile.axis trebuie să fie 'x' sau 'z', primit {…}","topProfile.axis deve essere 'x' o 'z', ricevuto {…}","topProfile.axis must be 'x' or 'z', got {…}","topProfile.axis doit être 'x' ou 'z', reçu {…}","topProfile.axis muss 'x' oder 'z' sein, erhalten: {…}","topProfile.axis musi być 'x' lub 'z', otrzymano {…}","topProfile.axis debe ser 'x' o 'z', recibido {…}"],["topProfile.h0 și h1 trebuie să fie > 0, primit {…}","topProfile.h0 e h1 devono essere > 0, ricevuto {…}","topProfile.h0 and h1 must be > 0, got {…}","topProfile.h0 et h1 doivent être > 0, reçu {…}","topProfile.h0 und h1 müssen > 0 sein, erhalten: {…}","topProfile.h0 i h1 muszą być > 0, otrzymano {…}","topProfile.h0 y h1 deben ser > 0, recibido {…}"],["traversa de tavan trebuie să aibă cel puțin 30 mm, primit {…}","la traversa del cielo deve essere di almeno 30 mm, ricevuto {…}","the top rail must be at least 30 mm, got {…}","la traverse du haut doit faire au moins 30 mm, reçu {…}","die obere Traverse muss mindestens 30 mm haben, erhalten: {…}","trawers górny musi mieć co najmniej 30 mm, otrzymano {…}","el travesaño superior debe tener al menos 30 mm, recibido {…}"]];
  var I = [["funzione sconosciuta: ","funcție necunoscută: ","funzione sconosciuta: ","unknown function: ","fonction inconnue : ","unbekannte Funktion: ","nieznana funkcja: ","función desconocida: "],["quota assente: ","cotă lipsă: ","quota assente: ","missing dimension: ","cote absente : ","Maß fehlt: ","brak wymiaru: ","medida ausente: "],["manca ) dopo {…}","lipsește ) după {…}","manca ) dopo {…}","missing ) after {…}",") manquante après {…}","fehlende ) nach {…}","brak ) po {…}","falta ) después de {…}"]];
  var LR = ["it", "en", "fr", "de", "pl", "es"], LI = ["ro", "it", "en", "fr", "de", "pl", "es"];
  R.forEach(function (r) { LR.forEach(function (l, i) { AU_I18N[l][r[0]] = r[i + 1]; }); });
  AU_I18N.ro = AU_I18N.ro || {};
  I.forEach(function (r) { LI.forEach(function (l, i) { AU_I18N[l][r[0]] = r[i + 1]; }); });
  /* it are deja cheile din I, dar nu și un tabel ro în rest: ro rămâne «așa cum e» pentru textele românești */
})();

/* 5.154.1 — mesajele fixe din validateLayout/validateFit (D-236). Cheile care încep cu «: » sunt
   cozi statice: eticheta din față (ex. «front 2») rămâne neschimbată, coada se traduce. */
(function () {
  var LN = ["it", "en", "fr", "de", "pl", "es"];
  var T = [["«Cassetti/sez.» nu se combină cu partiții la cote absolute: pune sertarele în `drawerBlocks`, pe coloană, la cotă", "«Cassetti/sez.» non si combina con i setti a quote assolute: metti i cassetti in `drawerBlocks`, in colonna, a quota", "«Cassetti/sez.» cannot be combined with absolute-dimension dividers: put the drawers in `drawerBlocks`, per column, at height", "«Cassetti/sez.» ne se combine pas avec des séparations à cotes absolues : mettez les tiroirs dans `drawerBlocks`, par colonne, à la cote", "«Cassetti/sez.» lässt sich nicht mit Trennwänden in absoluten Maßen kombinieren: Schubladen in `drawerBlocks` setzen, pro Spalte, auf Maß", "«Cassetti/sez.» nie łączy się z przegrodami o wymiarach bezwzględnych: umieść szuflady w `drawerBlocks`, w kolumnie, na wysokości", "«Cassetti/sez.» no se combina con divisores a medidas absolutas: pon los cajones en `drawerBlocks`, por columna, a cota"], ["«Cassetti/sez.» nu se combină cu `drawerBlocks`: scoate unul dintre ele", "«Cassetti/sez.» non si combina con `drawerBlocks`: toglierne uno", "«Cassetti/sez.» cannot be combined with `drawerBlocks`: remove one of them", "«Cassetti/sez.» ne se combine pas avec `drawerBlocks` : retirez l'un des deux", "«Cassetti/sez.» lässt sich nicht mit `drawerBlocks` kombinieren: eines von beiden entfernen", "«Cassetti/sez.» nie łączy się z `drawerBlocks`: usuń jedno z nich", "«Cassetti/sez.» no se combina con `drawerBlocks`: quita uno de los dos"], ["spate pe coloane: nu se combină cu panta sau cu treapta din perete (spatele ar trebui tăiat în două direcții)", "schienale a colonne: non si combina con la pendenza o con il gradino del muro (lo schienale andrebbe tagliato in due direzioni)", "column back: cannot be combined with the slope or the wall step (the back would have to be cut in two directions)", "dos en colonnes : ne se combine pas avec la pente ou la marche du mur (le dos devrait être coupé dans deux directions)", "Rückwand in Spalten: lässt sich nicht mit dem Gefälle oder der Wandstufe kombinieren (die Rückwand müsste in zwei Richtungen geschnitten werden)", "plecy w kolumnach: nie łączą się ze skosem ani ze stopniem w ścianie (plecy trzeba by ciąć w dwóch kierunkach)", "trasera en columnas: no se combina con la pendiente ni con el escalón de la pared (la trasera habría que cortarla en dos direcciones)"], ["spate: `backCols` nu conține nicio coloană validă", "schienale: `backCols` non contiene nessuna colonna valida", "back: `backCols` contains no valid column", "dos : `backCols` ne contient aucune colonne valide", "Rückwand: `backCols` enthält keine gültige Spalte", "plecy: `backCols` nie zawiera żadnej poprawnej kolumny", "trasera: `backCols` no contiene ninguna columna válida"], ["decupaj în spate: corpul nu are spate (Spate = Da)", "ritaglio nel schienale: il corpo non ha schienale (Schienale = Sì)", "back cut-out: the carcass has no back (Back = Yes)", "découpe dans le dos : le caisson n'a pas de dos (Dos = Oui)", "Ausschnitt in der Rückwand: der Korpus hat keine Rückwand (Rückwand = Ja)", "wycięcie w plecach: korpus nie ma pleców (Plecy = Tak)", "recorte en la trasera: el cuerpo no tiene trasera (Trasera = Sí)"], ["decupaj în spate: nu se combină cu panta sau cu treapta din perete (spatele e tăiat în două piese)", "ritaglio nel schienale: non si combina con la pendenza o con il gradino del muro (lo schienale è tagliato in due pezzi)", "back cut-out: cannot be combined with the slope or the wall step (the back is cut in two pieces)", "découpe dans le dos : ne se combine pas avec la pente ou la marche du mur (le dos est coupé en deux pièces)", "Ausschnitt in der Rückwand: lässt sich nicht mit dem Gefälle oder der Wandstufe kombinieren (die Rückwand ist in zwei Teile geschnitten)", "wycięcie w plecach: nie łączy się ze skosem ani ze stopniem w ścianie (plecy są cięte na dwie części)", "recorte en la trasera: no se combina con la pendiente ni con el escalón de la pared (la trasera está cortada en dos piezas)"], [": `vents` trebuie să fie o listă", ": `vents` deve essere una lista", ": `vents` must be a list", ": `vents` doit être une liste", ": `vents` muss eine Liste sein", ": `vents` musi być listą", ": `vents` debe ser una lista"], [": w și h trebuie să fie numere", ": w e h devono essere numeri", ": w and h must be numbers", ": w et h doivent être des nombres", ": w und h müssen Zahlen sein", ": w i h muszą być liczbami", ": w y h deben ser números"], [": x, y, w, h trebuie să fie numere", ": x, y, w, h devono essere numeri", ": x, y, w, h must be numbers", ": x, y, w, h doivent être des nombres", ": x, y, w, h müssen Zahlen sein", ": x, y, w, h muszą być liczbami", ": x, y, w, h deben ser números"], [": y (fața de jos, de la pardoseală) trebuie să fie număr", ": y (faccia inferiore, dal pavimento) deve essere un numero", ": y (bottom face, from the floor) must be a number", ": y (face du bas, à partir du sol) doit être un nombre", ": y (Unterkante, ab Boden) muss eine Zahl sein", ": y (dolna krawędź, od podłogi) musi być liczbą", ": y (cara inferior, desde el suelo) debe ser un número"], [": `cols` trebuie să fie o listă de coloane", ": `cols` deve essere una lista di colonne", ": `cols` must be a list of columns", ": `cols` doit être une liste de colonnes", ": `cols` muss eine Liste von Spalten sein", ": `cols` musi być listą kolumn", ": `cols` debe ser una lista de columnas"], [": nu există nicio coloană fără spate; dă `cols` ca să-l pui totuși", ": non c'è nessuna colonna senza schienale; passa `cols` per metterlo comunque", ": there is no column without a back; give `cols` to add it anyway", ": il n'y a aucune colonne sans dos ; donnez `cols` pour le poser quand même", ": es gibt keine Spalte ohne Rückwand; mit `cols` trotzdem setzen", ": nie ma kolumny bez pleców; podaj `cols`, aby mimo to je dodać", ": no hay ninguna columna sin trasera; da `cols` para ponerla igualmente"], [": `size` (cât se vede, mm) trebuie să fie număr", ": `size` (quanto si vede, mm) deve essere un numero", ": `size` (visible part, mm) must be a number", ": `size` (partie visible, mm) doit être un nombre", ": `size` (sichtbarer Teil, mm) muss eine Zahl sein", ": `size` (widoczna część, mm) musi być liczbą", ": `size` (parte visible, mm) debe ser un número"], [": `extend` (mm de prelungire spre alt corp, în stânga) trebuie să fie între 0 și 6000", ": `extend` (mm di prolungamento verso un altro corpo, a sinistra) deve essere tra 0 e 6000", ": `extend` (mm of extension towards another carcass, to the left) must be between 0 and 6000", ": `extend` (mm de prolongement vers un autre caisson, à gauche) doit être entre 0 et 6000", ": `extend` (mm Verlängerung zu einem anderen Korpus, nach links) muss zwischen 0 und 6000 liegen", ": `extend` (mm przedłużenia w stronę innego korpusu, w lewo) musi mieścić się między 0 a 6000", ": `extend` (mm de prolongación hacia otro cuerpo, a la izquierda) debe estar entre 0 y 6000"]];
  T.forEach(function (r) { LN.forEach(function (l, i) { AU_I18N[l][r[0]] = r[i + 1]; }); });
})();

var AU_PATS = [], AU_PATS_LN = [];
/* Lotul 2 din auditul 18.12.2026 (E-01): mesajele de eroare ale generatorului din index.html (throw new Error)
   au valori inserate, deci nu pot fi chei exacte. Prefixele merg ca chei «…: », restul prin tipare. */
(function () {
  var LN = ["it", "en", "fr", "de", "pl", "es"];
  var PFX = [["Birou: ", "Scrivania: ", "Desk: ", "Bureau : ", "Schreibtisch: ", "Biurko: ", "Escritorio: "], ["Masă: ", "Tavolo: ", "Table: ", "Table : ", "Tisch: ", "Stół: ", "Mesa: "], ["Pat: ", "Letto: ", "Bed: ", "Lit : ", "Bett: ", "Łóżko: ", "Cama: "], ["Pat daybed: ", "Letto daybed: ", "Daybed: ", "Lit daybed : ", "Daybed: ", "Daybed: ", "Daybed: "], ["Pat cu ladă: ", "Letto con contenitore: ", "Storage bed: ", "Lit coffre : ", "Bett mit Stauraum: ", "Łóżko ze skrzynią: ", "Cama con arcón: "], ["Cadru: ", "Telaio: ", "Frame: ", "Cadre : ", "Rahmen: ", "Rama: ", "Marco: "], ["Nișă: ", "Nicchia: ", "Niche: ", "Niche : ", "Nische: ", "Wnęka: ", "Hueco: "], ["Corp rotund: ", "Corpo rotondo: ", "Round unit: ", "Caisson rond : ", "Runder Korpus: ", "Korpus okrągły: ", "Cuerpo redondo: "], ["Corp racordat: ", "Corpo raccordato: ", "Curved-corner unit: ", "Caisson raccordé : ", "Korpus mit Rundung: ", "Korpus łączony: ", "Cuerpo curvo: "], ["Front în două piese: ", "Frontale in due pezzi: ", "Two-piece front: ", "Façade en deux pièces : ", "Zweiteilige Front: ", "Front dwuczęściowy: ", "Frente en dos piezas: "]];
  PFX.push(["Portsticlă: ", "Portabottiglie: ", "Wine rack: ", "Range-bouteilles : ", "Weinregal: ", "Stojak na wino: ", "Botellero: "]);
  var EX = [["raftul de tastatură", "il ripiano tastiera", "the keyboard shelf", "la tablette clavier", "die Tastaturablage", "półkę na klawiaturę", "la bandeja del teclado"], ["sertarul de sub blat", "il cassetto sotto il piano", "the drawer under the worktop", "le tiroir sous le plan", "die Schublade unter der Platte", "szufladę pod blatem", "el cajón bajo la encimera"], ["nu încap", "non c'è spazio", "do not fit", "ne tiennent pas", "passen nicht", "nie mieszczą się", "no caben"]];
  PFX.concat(EX).forEach(function (r) { LN.forEach(function (l, i) { AU_I18N[l][r[0]] = r[i + 1]; }); });
  /* [regex pe textul românesc după prefix, it, en, fr, de, pl, es]; $n = grupa n, tradusă ea însăși dacă e text */
  AU_PATS = [
    ["^sertare (\\d+): (.+)$", "cassetti $1: $2", "drawers $1: $2", "tiroirs $1 : $2", "Schubladen $1: $2", "szuflady $1: $2", "cajones $1: $2"],
    ["^fâșia de filler (.+) nu încape în placa de (\\d+×\\d+) mm$", "la striscia di filler $1 non entra nel pannello da $2 mm", "the filler strip $1 does not fit in the $2 mm panel", "la bande de filler $1 ne tient pas dans le panneau de $2 mm", "der Filler-Streifen $1 passt nicht in die Platte von $2 mm", "pasek fillera $1 nie mieści się w płycie $2 mm", "la tira de filler $1 no cabe en el tablero de $2 mm"],
    ["^rinforzo-ul se lovește de (.+) — alege altă înălțime sau altă coloană$", "il rinforzo urta contro $1 — scegli un'altra altezza o un'altra colonna", "the rail hits $1 — choose another height or another column", "le renfort heurte $1 — choisissez une autre hauteur ou une autre colonne", "die Verstärkung stößt an $1 — andere Höhe oder andere Spalte wählen", "wzmocnienie uderza w $1 — wybierz inną wysokość lub inną kolumnę", "el refuerzo choca con $1 — elige otra altura u otra columna"],
    ["^clapa de sus trebuie să aibă între (\\d+) și (\\d+) mm \\(acum (\\d+) mm, din (\\d+) mm\\)$", "la ribalta superiore deve essere tra $1 e $2 mm (ora $3 mm, su $4 mm)", "the top flap must be between $1 and $2 mm (now $3 mm, out of $4 mm)", "l'abattant du haut doit faire entre $1 et $2 mm (actuellement $3 mm, sur $4 mm)", "die obere Klappe muss zwischen $1 und $2 mm liegen (jetzt $3 mm, von $4 mm)", "górna klapa musi mieć od $1 do $2 mm (teraz $3 mm, z $4 mm)", "el abatible superior debe estar entre $1 y $2 mm (ahora $3 mm, de $4 mm)"],
    ["^lungime prea mică \\((\\d+) mm\\) pentru doage$", "lunghezza troppo piccola ($1 mm) per le doghe", "length too short ($1 mm) for slats", "longueur trop faible ($1 mm) pour des lattes", "Länge zu klein ($1 mm) für Lattenrost", "za mała długość ($1 mm) na listwy", "longitud demasiado pequeña ($1 mm) para los listones"],
    ["^daybed-ul nu se combină cu ladă ridicabilă$", "il daybed non si combina con il contenitore sollevabile", "the daybed cannot be combined with a lift-up storage box", "le daybed ne se combine pas avec un coffre relevable", "das Daybed lässt sich nicht mit einem aufklappbaren Bettkasten kombinieren", "daybed nie łączy się z podnoszoną skrzynią", "el daybed no se combina con un arcón elevable"],
    ["^ladă prea joasă \\((\\d+) mm\\): panoul de (\\d+) mm ocupă prea mult$", "contenitore troppo basso ($1 mm): il pannello da $2 mm occupa troppo", "storage box too low ($1 mm): the $2 mm panel takes up too much", "coffre trop bas ($1 mm) : le panneau de $2 mm prend trop de place", "Bettkasten zu niedrig ($1 mm): die Platte von $2 mm nimmt zu viel ein", "skrzynia za niska ($1 mm): płyta $2 mm zajmuje za dużo", "arcón demasiado bajo ($1 mm): el tablero de $2 mm ocupa demasiado"],
    ["^greutatea saltelei și a somierei trebuie să fie mai mare de 0$", "il peso del materasso e della rete deve essere maggiore di 0", "the weight of the mattress and base must be greater than 0", "le poids du matelas et du sommier doit être supérieur à 0", "das Gewicht von Matratze und Lattenrost muss größer als 0 sein", "ciężar materaca i stelaża musi być większy od 0", "el peso del colchón y del somier debe ser mayor que 0"],
    ["^patul e prea scurt pentru pistoane$", "il letto è troppo corto per i pistoni", "the bed is too short for the gas struts", "le lit est trop court pour les vérins", "das Bett ist zu kurz für die Gasdruckfedern", "łóżko jest za krótkie na siłowniki", "la cama es demasiado corta para los pistones"],
    ["^nu s-a găsit o geometrie de piston pentru acest pat$", "non è stata trovata una geometria del pistone per questo letto", "no strut geometry was found for this bed", "aucune géométrie de vérin trouvée pour ce lit", "für dieses Bett wurde keine Federgeometrie gefunden", "nie znaleziono geometrii siłownika dla tego łóżka", "no se encontró una geometría de pistón para esta cama"],
    ["^somiera și salteaua \\((\\d+) kg\\) cer pistoane peste 1500 N; folosește doage în loc de panou plin sau o saltea mai ușoară$", "rete e materasso ($1 kg) richiedono pistoni oltre 1500 N; usa le doghe al posto del pannello pieno o un materasso più leggero", "base and mattress ($1 kg) need struts above 1500 N; use slats instead of a solid panel, or a lighter mattress", "sommier et matelas ($1 kg) demandent des vérins de plus de 1500 N ; utilisez des lattes au lieu d'un panneau plein, ou un matelas plus léger", "Lattenrost und Matratze ($1 kg) erfordern Federn über 1500 N; Latten statt Vollplatte oder eine leichtere Matratze wählen", "stelaż i materac ($1 kg) wymagają siłowników powyżej 1500 N; użyj listew zamiast pełnej płyty lub lżejszego materaca", "somier y colchón ($1 kg) requieren pistones de más de 1500 N; usa listones en lugar de un tablero macizo, o un colchón más ligero"],
    ["^cu un panou de (\\d+) mm rămân doar (\\d+) mm pentru pereții cutiilor de sub pat$", "con un pannello da $1 mm restano solo $2 mm per le pareti dei cassoni sotto il letto", "with a $1 mm panel only $2 mm remain for the walls of the under-bed boxes", "avec un panneau de $1 mm il ne reste que $2 mm pour les parois des caisses sous le lit", "bei einer Platte von $1 mm bleiben nur $2 mm für die Wände der Bettkästen", "przy płycie $1 mm zostaje tylko $2 mm na ścianki skrzyń pod łóżkiem", "con un tablero de $1 mm solo quedan $2 mm para las paredes de las cajas bajo la cama"],
    ["^cutiile de sub pat ar fi mai puțin adânci de (\\d+) mm$", "i cassoni sotto il letto sarebbero meno profondi di $1 mm", "the under-bed boxes would be shallower than $1 mm", "les caisses sous le lit seraient moins profondes que $1 mm", "die Bettkästen wären weniger als $1 mm tief", "skrzynie pod łóżkiem byłyby płytsze niż $1 mm", "las cajas bajo la cama tendrían menos de $1 mm de fondo"],
    ["^(\\d+) cutii pe o latură ar fi mai scurte de (\\d+) mm \\(sunt (\\d+) mm\\)$", "$1 cassoni per lato sarebbero più corti di $2 mm (sono $3 mm)", "$1 boxes on one side would be shorter than $2 mm (they are $3 mm)", "$1 caisses d'un côté seraient plus courtes que $2 mm (elles font $3 mm)", "$1 Kästen pro Seite wären kürzer als $2 mm (sie sind $3 mm)", "$1 skrzynie po jednej stronie byłyby krótsze niż $2 mm (mają $3 mm)", "$1 cajas por lado serían más cortas de $2 mm (miden $3 mm)"],
    ["^sertarele laterale ar fi mai puțin adânci de (\\d+) mm$", "i cassetti laterali sarebbero meno profondi di $1 mm", "the side drawers would be shallower than $1 mm", "les tiroirs latéraux seraient moins profonds que $1 mm", "die seitlichen Schubladen wären weniger als $1 mm tief", "boczne szuflady byłyby płytsze niż $1 mm", "los cajones laterales tendrían menos de $1 mm de fondo"],
    ["^(\\d+) sertare? pe o latură ar fi mai înguste de (\\d+) mm \\(sunt (\\d+) mm\\)$", "$1 cassetti per lato sarebbero più stretti di $2 mm (sono $3 mm)", "$1 drawers on one side would be narrower than $2 mm (they are $3 mm)", "$1 tiroirs d'un côté seraient plus étroits que $2 mm (ils font $3 mm)", "$1 Schubladen pro Seite wären schmaler als $2 mm (sie sind $3 mm)", "$1 szuflady po jednej stronie byłyby węższe niż $2 mm (mają $3 mm)", "$1 cajones por lado serían más estrechos de $2 mm (miden $3 mm)"],
    ["^(\\d+) sertare? pe o latură ar fi mai larg de (\\d+) mm \\((\\d+) mm\\): alege mai multe sertare$", "$1 cassetti per lato sarebbero più larghi di $2 mm ($3 mm): scegli più cassetti", "$1 drawer(s) on one side would be wider than $2 mm ($3 mm): choose more drawers", "$1 tiroir(s) d'un côté seraient plus larges que $2 mm ($3 mm) : choisissez plus de tiroirs", "$1 Schublade(n) pro Seite wären breiter als $2 mm ($3 mm): mehr Schubladen wählen", "$1 szuflad(y) po jednej stronie byłyby szersze niż $2 mm ($3 mm): wybierz więcej szuflad", "$1 cajón(es) por lado serían más anchos de $2 mm ($3 mm): elige más cajones"],
    ["^înălțimea \\(H\\) trebuie să fie cel puțin 550 mm, ca spătarul să fie peste saltea$", "l'altezza (H) deve essere di almeno 550 mm, perché la spalliera stia sopra il materasso", "the height (H) must be at least 550 mm so that the backrest is above the mattress", "la hauteur (H) doit être d'au moins 550 mm pour que le dossier dépasse le matelas", "die Höhe (H) muss mindestens 550 mm betragen, damit die Rückenlehne über der Matratze liegt", "wysokość (H) musi wynosić co najmniej 550 mm, aby oparcie było nad materacem", "la altura (H) debe ser de al menos 550 mm para que el respaldo quede por encima del colchón"],
    ["^alege materialul șinelor — grosimea vine din material \\(D-41\\)$", "scegli il materiale delle guide: lo spessore viene dal materiale (D-41)", "choose the rail material: the thickness comes from the material (D-41)", "choisissez le matériau des rails : l'épaisseur vient du matériau (D-41)", "Material der Schienen wählen: Die Stärke kommt vom Material (D-41)", "wybierz materiał szyn: grubość wynika z materiału (D-41)", "elige el material de los rieles: el grosor viene del material (D-41)"],
    ["^alege materialul traverselor — grosimea vine din material \\(D-41\\)$", "scegli il materiale delle traverse: lo spessore viene dal materiale (D-41)", "choose the crossbar material: the thickness comes from the material (D-41)", "choisissez le matériau des traverses : l'épaisseur vient du matériau (D-41)", "Material der Traversen wählen: Die Stärke kommt vom Material (D-41)", "wybierz materiał trawersów: grubość wynika z materiału (D-41)", "elige el material de los travesaños: el grosor viene del material (D-41)"],
    ["^lungimea, adâncimea și înălțimea trebuie să fie pozitive$", "lunghezza, profondità e altezza devono essere positive", "length, depth and height must be positive", "la longueur, la profondeur et la hauteur doivent être positives", "Länge, Tiefe und Höhe müssen positiv sein", "długość, głębokość i wysokość muszą być dodatnie", "la longitud, el fondo y la altura deben ser positivos"],
    ["^lățimea, înălțimea și adâncimea trebuie să fie pozitive$", "larghezza, altezza e profondità devono essere positive", "width, height and depth must be positive", "la largeur, la hauteur et la profondeur doivent être positives", "Breite, Höhe und Tiefe müssen positiv sein", "szerokość, wysokość i głębokość muszą być dodatnie", "el ancho, la altura y el fondo deben ser positivos"],
    ["^traversele trebuie să aibă aceeași grosime ca șinele \\(([\\d.,]+) mm\\), nu ([\\d.,]+)$", "le traverse devono avere lo stesso spessore delle guide ($1 mm), non $2", "the crossbars must have the same thickness as the rails ($1 mm), not $2", "les traverses doivent avoir la même épaisseur que les rails ($1 mm), pas $2", "die Traversen müssen dieselbe Stärke wie die Schienen haben ($1 mm), nicht $2", "trawersy muszą mieć tę samą grubość co szyny ($1 mm), nie $2", "los travesaños deben tener el mismo grosor que los rieles ($1 mm), no $2"],
    ["^lățimea corpului cu sertare trebuie să fie între 300 și 800 mm$", "la larghezza del corpo con cassetti deve essere tra 300 e 800 mm", "the width of the drawer unit must be between 300 and 800 mm", "la largeur du caisson à tiroirs doit être entre 300 et 800 mm", "die Breite des Schubladenkorpus muss zwischen 300 und 800 mm liegen", "szerokość korpusu z szufladami musi mieścić się między 300 a 800 mm", "el ancho del cuerpo con cajones debe estar entre 300 y 800 mm"],
    ["^între corp\\(uri\\) și laterală rămân (\\d+) mm pentru genunchi, minimum 500 mm$", "tra corpo/i e fianco restano $1 mm per le ginocchia, minimo 500 mm", "between the unit(s) and the side panel only $1 mm remain for the knees, minimum 500 mm", "entre le(s) caisson(s) et le côté il reste $1 mm pour les genoux, minimum 500 mm", "zwischen Korpus/Korpussen und Seitenwand bleiben $1 mm für die Knie, mindestens 500 mm", "między korpusem(ami) a bokiem zostaje $1 mm na kolana, minimum 500 mm", "entre el/los cuerpo(s) y el lateral quedan $1 mm para las rodillas, mínimo 500 mm"],
    ["^corpul cu sertare ar fi mai scund de 300 mm$", "il corpo con cassetti sarebbe più basso di 300 mm", "the drawer unit would be lower than 300 mm", "le caisson à tiroirs serait plus bas que 300 mm", "der Schubladenkorpus wäre niedriger als 300 mm", "korpus z szufladami byłby niższy niż 300 mm", "el cuerpo con cajones sería más bajo de 300 mm"],
    ["^pe latura returului nu poate sta corp cu sertare$", "sul lato del ritorno non può stare un corpo con cassetti", "a drawer unit cannot go on the return side", "un caisson à tiroirs ne peut pas se trouver du côté du retour", "auf der Seite des Winkelschenkels kann kein Schubladenkorpus stehen", "po stronie zwrotu nie może stać korpus z szufladami", "en el lado del retorno no puede haber un cuerpo con cajones"],
    ["^lungimea returului trebuie să fie între 400 și 2000 mm$", "la lunghezza del ritorno deve essere tra 400 e 2000 mm", "the return length must be between 400 and 2000 mm", "la longueur du retour doit être entre 400 et 2000 mm", "die Länge des Winkelschenkels muss zwischen 400 und 2000 mm liegen", "długość zwrotu musi mieścić się między 400 a 2000 mm", "la longitud del retorno debe estar entre 400 y 2000 mm"],
    ["^lățimea returului trebuie să fie între 400 și 800 mm și cu 300 mm mai mică decât blatul$", "la larghezza del ritorno deve essere tra 400 e 800 mm e di 300 mm inferiore al piano", "the return width must be between 400 and 800 mm and 300 mm less than the worktop", "la largeur du retour doit être entre 400 et 800 mm et inférieure de 300 mm au plan", "die Breite des Winkelschenkels muss zwischen 400 und 800 mm liegen und 300 mm kleiner als die Platte sein", "szerokość zwrotu musi mieścić się między 400 a 800 mm i być o 300 mm mniejsza niż blat", "el ancho del retorno debe estar entre 400 y 800 mm y 300 mm menos que la encimera"],
    ["^trecerile de cabluri nu au loc pe acest blat$", "i passacavi non entrano su questo piano", "the cable grommets do not fit on this worktop", "les passe-câbles ne tiennent pas sur ce plan", "die Kabeldurchführungen passen nicht auf diese Platte", "przepusty kablowe nie mieszczą się na tym blacie", "los pasacables no caben en esta encimera"],
    ["^raftul de tastatură \\((\\d+) mm \\+ 2×(\\d+) mm glisiere\\) nu are loc între laterale \\((\\d+) mm\\)$", "il ripiano tastiera ($1 mm + 2×$2 mm guide) non entra tra i fianchi ($3 mm)", "the keyboard shelf ($1 mm + 2×$2 mm runners) does not fit between the sides ($3 mm)", "la tablette clavier ($1 mm + 2×$2 mm coulisses) ne tient pas entre les côtés ($3 mm)", "die Tastaturablage ($1 mm + 2×$2 mm Auszüge) passt nicht zwischen die Seiten ($3 mm)", "półka na klawiaturę ($1 mm + 2×$2 mm prowadnice) nie mieści się między bokami ($3 mm)", "la bandeja del teclado ($1 mm + 2×$2 mm guías) no cabe entre los laterales ($3 mm)"],
    ["^glisierele de (\\d+) mm sunt prea lungi pentru acest blat: raftul ar lovi spatele$", "le guide da $1 mm sono troppo lunghe per questo piano: il ripiano urterebbe lo schienale", "the $1 mm runners are too long for this worktop: the shelf would hit the back", "les coulisses de $1 mm sont trop longues pour ce plan : la tablette heurterait le dos", "die Auszüge von $1 mm sind für diese Platte zu lang: die Ablage würde an die Rückseite stoßen", "prowadnice $1 mm są za długie dla tego blatu: półka uderzałaby w tył", "las guías de $1 mm son demasiado largas para esta encimera: la bandeja chocaría con la trasera"],
    ["^raftul de sub blat trebuie să fie între 80 și (\\d+) mm de la podea \\(sub el rămân genunchii liberi\\)$", "il ripiano sotto il piano deve stare tra 80 e $1 mm da terra (sotto restano libere le ginocchia)", "the shelf under the worktop must be between 80 and $1 mm from the floor (the knees stay free below it)", "la tablette sous le plan doit être entre 80 et $1 mm du sol (les genoux restent libres dessous)", "die Ablage unter der Platte muss zwischen 80 und $1 mm über dem Boden liegen (darunter bleiben die Knie frei)", "półka pod blatem musi być między 80 a $1 mm od podłogi (pod nią kolana pozostają wolne)", "la balda bajo la encimera debe estar entre 80 y $1 mm del suelo (debajo quedan libres las rodillas)"],
    ["^panoul frontal blochează (raftul de tastatură|sertarul de sub blat) \\(se trag spre utilizator\\)$", "il pannello frontale blocca $1 (si estraggono verso l'utente)", "the front panel blocks $1 (they pull toward the user)", "le panneau frontal bloque $1 (ils se tirent vers l'utilisateur)", "die Frontblende blockiert $1 (sie werden zum Benutzer hin gezogen)", "panel czołowy blokuje $1 (wysuwa się ku użytkownikowi)", "el panel frontal bloquea $1 (se tiran hacia el usuario)"],
    ["^înălțimea panoului frontal trebuie să fie între 150 mm și (\\d+) mm$", "l'altezza del pannello frontale deve essere tra 150 mm e $1 mm", "the front panel height must be between 150 mm and $1 mm", "la hauteur du panneau frontal doit être entre 150 mm et $1 mm", "die Höhe der Frontblende muss zwischen 150 mm und $1 mm liegen", "wysokość panelu czołowego musi mieścić się między 150 a $1 mm", "la altura del panel frontal debe estar entre 150 mm y $1 mm"],
    ["^între laterale rămân (\\d+) mm; sertarul de sub blat are nevoie de minimum 380 mm$", "tra i fianchi restano $1 mm; il cassetto sotto il piano richiede almeno 380 mm", "$1 mm remain between the sides; the drawer under the worktop needs at least 380 mm", "il reste $1 mm entre les côtés ; le tiroir sous le plan demande au moins 380 mm", "zwischen den Seiten bleiben $1 mm; die Schublade unter der Platte braucht mindestens 380 mm", "między bokami zostaje $1 mm; szuflada pod blatem wymaga co najmniej 380 mm", "entre los laterales quedan $1 mm; el cajón bajo la encimera necesita al menos 380 mm"],
    ["^blatul e prea puțin adânc pentru sertarul de sub blat$", "il piano è troppo poco profondo per il cassetto sotto il piano", "the worktop is too shallow for the drawer under it", "le plan est trop peu profond pour le tiroir sous plan", "die Platte ist für die Schublade darunter zu wenig tief", "blat jest za płytki dla szuflady pod blatem", "la encimera es demasiado poco profunda para el cajón bajo ella"],
    ["^raza colțurilor de (\\d+) mm depășește jumătatea laturii mici \\(maximum (\\d+) mm\\)$", "il raggio degli angoli di $1 mm supera metà del lato corto (massimo $2 mm)", "the corner radius of $1 mm exceeds half the short side (maximum $2 mm)", "le rayon des angles de $1 mm dépasse la moitié du petit côté (maximum $2 mm)", "der Eckenradius von $1 mm überschreitet die halbe kurze Seite (maximal $2 mm)", "promień rogów $1 mm przekracza połowę krótszego boku (maksymalnie $2 mm)", "el radio de esquinas de $1 mm supera la mitad del lado corto (máximo $2 mm)"],
    ["^la raza de (\\d+) mm picioarele ies din blat \\(maximum (\\d+) mm cu picioarele la (\\d+) mm de margine\\)$", "con un raggio di $1 mm le gambe escono dal piano (massimo $2 mm con le gambe a $3 mm dal bordo)", "at a radius of $1 mm the legs stick out of the top (maximum $2 mm with the legs $3 mm from the edge)", "avec un rayon de $1 mm les pieds dépassent du plateau (maximum $2 mm avec les pieds à $3 mm du bord)", "bei einem Radius von $1 mm ragen die Beine aus der Platte (maximal $2 mm bei Beinen $3 mm vom Rand)", "przy promieniu $1 mm nogi wystają poza blat (maksymalnie $2 mm przy nogach $3 mm od krawędzi)", "con un radio de $1 mm las patas sobresalen del tablero (máximo $2 mm con las patas a $3 mm del borde)"],
    ["^glisierele de (\\d+) mm nu încap pe zarga lungă \\((\\d+) mm\\): masa trebuie să aibă cel puțin (\\d+) mm$", "le guide da $1 mm non entrano nella traversa lunga ($2 mm): il tavolo deve essere di almeno $3 mm", "the $1 mm runners do not fit on the long apron ($2 mm): the table must be at least $3 mm", "les coulisses de $1 mm ne tiennent pas sur la traverse longue ($2 mm) : la table doit faire au moins $3 mm", "die Auszüge von $1 mm passen nicht in die lange Zarge ($2 mm): der Tisch muss mindestens $3 mm haben", "prowadnice $1 mm nie mieszczą się w długiej zarzynie ($2 mm): stół musi mieć co najmniej $3 mm", "las guías de $1 mm no caben en el travesaño largo ($2 mm): la mesa debe medir al menos $3 mm"],
    ["^prea mică \\((\\d+)×(\\d+) mm\\): picioarele de (\\d+) mm și zargile nu încap; minim (\\d+) mm pe fiecare latură$", "troppo piccolo ($1×$2 mm): le gambe da $3 mm e le traverse non entrano; minimo $4 mm per lato", "too small ($1×$2 mm): the $3 mm legs and the aprons do not fit; minimum $4 mm on each side", "trop petite ($1×$2 mm) : les pieds de $3 mm et les traverses ne tiennent pas ; minimum $4 mm de chaque côté", "zu klein ($1×$2 mm): die Beine von $3 mm und die Zargen passen nicht; mindestens $4 mm pro Seite", "za mały ($1×$2 mm): nogi $3 mm i zarzyny się nie mieszczą; minimum $4 mm na każdym boku", "demasiado pequeña ($1×$2 mm): las patas de $3 mm y los travesaños no caben; mínimo $4 mm por lado"],
    ["^deschiderea în față trebuie să fie între ([\\d.,]+)° și ([\\d.,]+)° \\(acum ([\\d.,]+)°\\): sub ea nu se vede nimic, peste ea rafturile nu mai au pe ce se sprijini$", "l'apertura frontale deve essere tra $1° e $2° (ora $3°): sotto non si vede nulla, sopra i ripiani non hanno più appoggio", "the front opening must be between $1° and $2° (now $3°): below it nothing is visible, above it the shelves have nothing to rest on", "l'ouverture avant doit être entre $1° et $2° (actuellement $3°) : en dessous on ne voit rien, au-dessus les étagères n'ont plus d'appui", "die vordere Öffnung muss zwischen $1° und $2° liegen (jetzt $3°): darunter sieht man nichts, darüber haben die Böden keine Auflage mehr", "otwarcie z przodu musi mieścić się między $1° a $2° (teraz $3°): poniżej nic nie widać, powyżej półki nie mają oparcia", "la abertura frontal debe estar entre $1° y $2° (ahora $3°): por debajo no se ve nada, por encima las baldas no tienen apoyo"],
    ["^deschiderea în față trebuie să fie între 100 și (\\d+) mm \\(frontul drept are (\\d+) mm între raze\\); acum (\\d+) mm$", "l'apertura frontale deve essere tra 100 e $1 mm (il fronte dritto è di $2 mm fra i raggi); ora $3 mm", "the front opening must be between 100 and $1 mm (the straight front is $2 mm between the radii); now $3 mm", "l'ouverture avant doit être entre 100 et $1 mm (la façade droite fait $2 mm entre les rayons) ; actuellement $3 mm", "die vordere Öffnung muss zwischen 100 und $1 mm liegen (die gerade Front hat $2 mm zwischen den Radien); jetzt $3 mm", "otwarcie z przodu musi mieścić się między 100 a $1 mm (prosty front ma $2 mm między promieniami); teraz $3 mm", "la abertura frontal debe estar entre 100 y $1 mm (el frente recto mide $2 mm entre los radios); ahora $3 mm"],
    ["^ușa din deschidere și sertarele nu pot exista împreună; trebuie aleasă una$", "la porta nell'apertura e i cassetti non possono coesistere; va scelto uno dei due", "the door in the opening and the drawers cannot coexist; choose one", "la porte dans l'ouverture et les tiroirs ne peuvent pas coexister ; choisissez-en un", "Tür in der Öffnung und Schubladen können nicht zusammen bestehen; eines wählen", "drzwi w otwarciu i szuflady nie mogą współistnieć; wybierz jedno", "la puerta en la abertura y los cajones no pueden coexistir; elige uno"],
    ["^cu sertare în deschidere numărul de rafturi trebuie să fie 0 \\(un raft pe toată lățimea ar trece prin corpul cu sertare\\)$", "con i cassetti nell'apertura il numero di ripiani deve essere 0 (un ripiano a tutta larghezza attraverserebbe il corpo con cassetti)", "with drawers in the opening the number of shelves must be 0 (a full-width shelf would pass through the drawer unit)", "avec des tiroirs dans l'ouverture le nombre d'étagères doit être 0 (une étagère sur toute la largeur traverserait le caisson à tiroirs)", "mit Schubladen in der Öffnung muss die Anzahl der Böden 0 sein (ein durchgehender Boden würde durch den Schubladenkorpus führen)", "przy szufladach w otwarciu liczba półek musi wynosić 0 (półka na całej szerokości przechodziłaby przez korpus z szufladami)", "con cajones en la abertura el número de baldas debe ser 0 (una balda a todo el ancho atravesaría el cuerpo con cajones)"],
    ["^pentru sertare deschiderea trebuie să fie de cel puțin 254 mm \\(acum (\\d+) mm\\)$", "per i cassetti l'apertura deve essere di almeno 254 mm (ora $1 mm)", "for drawers the opening must be at least 254 mm (now $1 mm)", "pour des tiroirs l'ouverture doit faire au moins 254 mm (actuellement $1 mm)", "für Schubladen muss die Öffnung mindestens 254 mm betragen (jetzt $1 mm)", "dla szuflad otwarcie musi mieć co najmniej 254 mm (teraz $1 mm)", "para cajones la abertura debe ser de al menos 254 mm (ahora $1 mm)"],
    ["^pentru sertare adâncimea corpului trebuie să fie de cel puțin 290 mm$", "per i cassetti la profondità del corpo deve essere di almeno 290 mm", "for drawers the depth of the unit must be at least 290 mm", "pour des tiroirs la profondeur du caisson doit être d'au moins 290 mm", "für Schubladen muss die Tiefe des Korpus mindestens 290 mm betragen", "dla szuflad głębokość korpusu musi wynosić co najmniej 290 mm", "para cajones el fondo del cuerpo debe ser de al menos 290 mm"],
    ["^(\\d+) coloane de sticle cer cel puțin (\\d+) mm între laterale \\(sunt (\\d+) mm\\)$", "$1 colonne di bottiglie richiedono almeno $2 mm tra i fianchi (sono $3 mm)", "$1 columns of bottles need at least $2 mm between the sides ($3 mm available)", "$1 colonnes de bouteilles demandent au moins $2 mm entre les côtés ($3 mm disponibles)", "$1 Flaschenspalten brauchen mindestens $2 mm zwischen den Seiten ($3 mm vorhanden)", "$1 kolumn butelek wymaga co najmniej $2 mm między bokami (jest $3 mm)", "$1 columnas de botellas necesitan al menos $2 mm entre los laterales (hay $3 mm)"],
    ["^(\\d+) rânduri de sticle cer cel puțin (\\d+) mm înălțime liberă \\(sunt (\\d+) mm\\)$", "$1 file di bottiglie richiedono almeno $2 mm di altezza libera (sono $3 mm)", "$1 rows of bottles need at least $2 mm of clear height ($3 mm available)", "$1 rangées de bouteilles demandent au moins $2 mm de hauteur libre ($3 mm disponibles)", "$1 Flaschenreihen brauchen mindestens $2 mm lichte Höhe ($3 mm vorhanden)", "$1 rzędów butelek wymaga co najmniej $2 mm wolnej wysokości (jest $3 mm)", "$1 filas de botellas necesitan al menos $2 mm de altura libre (hay $3 mm)"],
    ["^adâncimea utilă de (\\d+) mm e sub minimul de (\\d+) mm pentru sticle$", "la profondità utile di $1 mm è sotto il minimo di $2 mm per le bottiglie", "the usable depth of $1 mm is below the $2 mm minimum for bottles", "la profondeur utile de $1 mm est inférieure au minimum de $2 mm pour des bouteilles", "die nutzbare Tiefe von $1 mm liegt unter dem Minimum von $2 mm für Flaschen", "użyteczna głębokość $1 mm jest poniżej minimum $2 mm dla butelek", "la profundidad útil de $1 mm está por debajo del mínimo de $2 mm para botellas"],
  ].map(function (r) { return { re: new RegExp(r[0]), t: r.slice(1) }; });
  AU_PATS_LN = LN;
})();

/* Il testo del nucleo nella lingua `lang`. Il romeno, e qualunque testo
   che non e nella tabella, passa com'e: meglio la frase originale che
   niente. Puro, per poterlo provare fuori dal browser. */
function auTx(s, lang) {
  if (!s || !lang) return s;
  var D = AU_I18N[lang];
  if (!D) return s;
  if (Object.prototype.hasOwnProperty.call(D, s)) return D[s];
  for (var k in D) {
    /* coadă statică după o etichetă: «front 2: `vents` …» (cheia începe cu «: ») */
    if (k.slice(0, 2) === ": " && k.slice(-2) !== ": " && s.length > k.length && s.slice(-k.length) === k)
      return s.slice(0, s.length - k.length) + D[k];
    if (k.slice(-2) === ": " && s.indexOf(k) === 0) return D[k] + auTx(s.slice(k.length), lang);
    if (k.slice(-3) === "{…}" && s.indexOf(k.slice(0, -3)) === 0)
      return D[k].replace("{…}", s.slice(k.length - 3));
  }
  /* mesaje cu valori inserate (index.html, throw new Error): tipare pe textul românesc */
  var pi = AU_PATS_LN.indexOf(lang);
  if (pi >= 0) for (var j = 0; j < AU_PATS.length; j++) {
    var m = AU_PATS[j].re.exec(s);
    if (m) return AU_PATS[j].t[pi].replace(/\$(\d)/g, function (x, n) { return auTx(m[+n], lang); });
  }
  /* mai multe mesaje lipite cu « · »: fiecare se traduce separat */
  if (s.indexOf(" · ") > 0) return s.split(" · ").map(function (x) { return auTx(x, lang); }).join(" · ");
  return s;
}

if (typeof module !== "undefined" && module.exports) module.exports = { AU_I18N: AU_I18N, auTx: auTx };
