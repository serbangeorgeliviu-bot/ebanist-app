# Ebanist — jurnal de versiuni

Formatul: ce s-a schimbat pentru cine folosește aplicația, nu lista de
commit-uri. Versiunile mai vechi de 4.25.0 se citesc din istoricul git.

## 5.238.1 — 2 ianuarie 2027

**Cantități mari, proiecte stricate, telefon culcat (D-342).**

- Planul de tăiere și «Documente» nu se mai blochează la multe bucăți. La 2000 de bucăți identice se așteptau 5–7 secunde, iar la 9999 aplicația îngheța. Planul rezultat este același.
- Un fișier de proiect cu date stricate nu mai lasă ecrane moarte și nu mai blochează pagina: partea stricată se scoate, restul se deschide.
- Cu telefonul culcat, 3D-ul se vede: antetul derulează cu pagina, bara de jos e pe un rând.
- Fără internet, după o actualizare, rămân literele aplicației și comenzile Atelier.

**Plan de tăiere tipărit, setări, nume lungi (D-341).**

- Pe planul de tăiere tipărit apar iar hașurile: roșu la zonele de defect, gri la rest. Pe ecran se vedeau, pe hârtie lipseau.
- O setare de preț sau de cotă stricată nu mai blochează fila «Documente»: revine la valoarea implicită, celelalte rămân.
- Pe telefon, numele lungi ale corpurilor și ale materialelor trec pe rândul următor, nu se mai taie.

**Site:** opt pagini alunecau lateral pe telefoane de 320 px; acum încap. `/favicon.ico` răspunde.

## 5.238.0 — 2 ianuarie 2027

**Obstacolele din Releveu au și material (D-340).** Sub «Culoare» alegi din ce e făcut: lemn, vopsit, plastic, aluminiu, oțel, cupru, sticlă, beton sau piatră, numai ce are sens pentru tipul respectiv. Se vede în «Camera în 3D», cu sau fără o culoare aleasă; o ușă de sticlă lasă să se vadă prin ea. «Evidențiază» arată în continuare culorile de tip. Distinta și devizul nu se schimbă.

## 5.237.1 — 1 ianuarie 2027

**Ecranul deschis rămâne deschis pe telefoane lente (D-339).** Dacă închideai o foaie și deschideai imediat alt ecran sau altă foaie, pe un telefon foarte lent te puteai trezi înapoi în Proiecte. Datele nu se pierdeau. Butonul «Înapoi» merge ca înainte.

## 5.237.0 — 1 ianuarie 2027

**Lupă în plan și în 3D (D-338).** Butonul «Lupă» e în Releveu, în «Camera în 3D» și în bara vederii 3D. O ferestruică rotundă urmează mouse-ul și arată de trei ori mai mare ce e sub el; 3D-ul e desenat din nou mai aproape, deci rămâne clar. Pe telefon ții apăsat, apoi muți degetul. Vederea, selecția și proiectul nu se schimbă.

## 5.236.0 — 1 ianuarie 2027

**Ușile și ferestrele camerei au canaturi, sens de deschidere și culoare (D-337).**

- În Releveu, la o ușă sau o fereastră alegi unul sau două canaturi, cu lățimi diferite dacă e cazul, balamaua și deschiderea: spre cameră, spre afară, glisantă, fixă. Aplicația propune după lățime; nimic nu se schimbă până nu alegi. Planul desenează fiecare canat cu arcul lui.
- În «Camera în 3D», ușile și ferestrele se deschid și se închid cu «Deschide ușile și sertarele», și fără mobilă.
- «Se deschide tot?» verifică și canaturile lor: mobilă, decor, calorifer, stâlp, perete, altă ușă. Ce nu are deschiderea aleasă e spus ca neverificat.
- Fiecare obstacol poate avea o culoare, pe plan și în 3D. «Evidențiază» le colorează pe toate, numai pe ecran.

Numai prezentare și avertismente: distinta, devizul și găurirea nu se schimbă, iar releveele vechi arată ca înainte.

## 5.235.1 — 1 ianuarie 2027

**Două detalii de finisaj (D-336).**

- Pe telefon, numele din bara de jos apar întregi. «Documente», «Proiectează» sau «Documentos» se tăiau cu «…», în mai multe limbi.
- Obiectele de decor își păstrează mărimea exactă după restaurare sau import.

## 5.235.0 — 1 ianuarie 2027

**Munca salvată nu se mai pierde la repornire, limba aleasă rămâne (D-335).**

- **Cu memoria browserului plină, ultimele modificări se puteau pierde.** Aplicația le salva în a doua memorie, dar la următoarea pornire punea înapoi starea veche. Acum pornește cu cea nouă.
- Limba aleasă în aplicație rămâne. Cine intrase de pe site revenea, la fiecare reîncărcare, la limba din link.
- După schimbarea limbii se traduc și listele din Constructor: sertare, uși glisante, lamele, profilul anti-curbare. Cotele din formular rămân.
- Pe cote care nu se pot construi, «În camera ta», desenul și elaboratul spun de ce. Înainte butonul nu făcea nimic, iar documentul gratuit se putea consuma degeaba.
- La șabloanele STL, o cotă cu prea multe cifre îngheța aplicația. Acum valoarea se aduce între limite, în câmp.

**Site, optimizatorul de debitare.** Peste 500 de bucăți pe un rând erau tăiate la 500 fără să se spună; acum merg până la 2000, iar peste se spune. Rândurile care nu se pot citi sunt arătate. După o listă greșită nu mai rămân cifrele de dinainte. Cotele cu zecimale apar întregi, iar numerele sunt scrise ca în limba paginii.

## 5.234.2 — 1 ianuarie 2027

**Catalog, în italiană:** secțiunea Blum se numește «Guide e cassetti Blum»; titlul avea un cuvânt românesc.

## 5.234.1 — 1 ianuarie 2027

**Glisierele și sertarele Blum din Catalog, în limba aplicației.** Titlurile listei apăreau în engleză în toate limbile, iar câteva în română. Traducerile existau deja în fișe; lista nu le folosea. Căutarea merge acum și în limba aplicației, iar numele din catalogul Blum se găsesc în continuare.

## 5.234.0 — 1 ianuarie 2027

**Numele din proiectele demo urmează limba aplicației (D-333).** Proiectul, dosarele, corpurile și exemplul de pornire se traduc la schimbarea limbii și la pornire, și pentru demo-urile deja încărcate. Numele scrise de om rămân. Termenul intern „verificat:false” nu mai apare în texte. Un demo cu ofertă, recepție sau comandă Atelier nu se atinge.

**Deschizi, modifici și arăți un proiect dintr-o atingere (D-332).**

- Proiectul la care lucrezi stă primul pe ecran; uneltele sunt imediat sub el. Fiecare card are «Deschide în 3D» și «Arată clientului». Atingerea cardului deschide mobila; înainte deschidea lista de piese.
- În camera întreagă atingi un corp și apare «Modifică corpul», cu numele și gabaritul lui. Înainte se alegea o singură scândură, iar restul camerei devenea transparent, ca și cum proiectul ar fi dispărut.
- Clientul vede întâi toată camera, nu un singur corp.
- De la șase proiecte în sus le cauți după nume sau client. Miniatura arată corpul cel mai mare, nu o nișă goală.
- Pe laptop, vederea 3D e mai înaltă: lista de piese nu se mai deschide singură peste ea.

**Cotele și calculele, verificate câmp cu câmp (D-331).**

- **Grosimea lamei de 3,2 mm se salva ca 3.** Planul de tăiere ieșea cu 0,2 mm mai puțin la fiecare tăietură. Uită-te o dată în Setări, la lamă, și scrie din nou valoarea ta. Lama 0 devenea 4, iar ora de manoperă 0 devenea 35.
- Cotele cu zecimale se păstrează: un soclu de 99,5 mm rămânea 99.
- O valoare în afara limitelor se corectează în câmp, cu mesaj. Înainte câmpul arăta una și corpul folosea alta.
- O cotă cu prea multe cifre (o greșeală de tastare) îngheța aplicația la masă, boiserie și lambriu.
- De la o piesă cu contur la un dulap, adâncimea rămânea grosimea plăcii.
- **Corpul lângă un perete oblic.** Cu sertare sau despărțitoare ieșeau piese greșite; acum e control roșu, cu soluții. Cu uși simple era blocat degeaba; acum trece.
- Traversele de 60 și 61 mm ale unei boiserii își primesc fiecare eticheta ei.
- **Procesul-verbal semnat nu se mai schimbă** când bifezi montaj sau verificări după semnare. O bifă pusă după ce clientul a semnat în casetă nu mai șterge semnătura.

**Site.** Pagina «nu există» e în 7 limbi, cu drumul înapoi; tabelele din politica de confidențialitate încap pe telefon; titlurile paginilor «Funcții» și «Proiecte» nu mai intră sub meniu.

## 5.233.0 — 1 ianuarie 2027

**Camera goală în 3D, găurile lângă desen, obstacole cu nume (D-330).** Trei lucruri cerute de un utilizator din Italia.

- «Camera în 3D» se deschide și fără nicio mobilă așezată: pereți, uși, ferestre, nișe, coloane și restul obstacolelor, la cotele din releveu. Înainte scria numai «nicio mobilă așezată». Sub desen scrie ce obstacole n-au perete sau cote și la care adâncimea e presupusă.
- Desenul mărit al piesei păstrează tabelul «Cote și găuri» lângă el. Un rând atins duce desenul la gaura lui, o gaură atinsă își aprinde rândul, iar lângă găuri scrie diametrul, adâncimea și poziția, unde au loc.
- La obstacole se pot alege și ușă, fereastră, nișă și coloană, cu adâncime. La «Altele» se scrie ce este, iar numele apare pe plan.

## 5.232.0 — 31 decembrie 2026

**Vizorul 3D arată mereu ce ai deschis (D-329).** Ecranul 3D putea rămâne gol sau putea arăta mobila altui proiect.

- Când telefonul oprea grafica 3D (memorie puțină, aplicația lăsată în fundal), ecranul rămânea gol până la repornire. Acum se reface singur. Dacă dispozitivul nu mai poate, apare desenul simplu.
- «Proiectează» arată corpurile proiectului deschis, nu pe ale celui dinainte. Înainte, «Generează» putea pune mobila unui proiect în altul.
- Se pot alege toate corpurile proiectului, și cele neașezate în Releveu. Sub cameră scrie ce corpuri lipsesc din ea și de ce.
- O cotă schimbată, un tip ales sau un corp nou se văd imediat, chiar dacă pe ecran era camera întreagă.
- În camera întreagă, «Deschide» deschide ușile și sertarele, iar Feronerie, Găuri, Cote, Numere, Montaj și Video trec pe un corp. Înainte butoanele se aprindeau fără efect.
- Panoul de cant al piesei arată alegerea nouă după fiecare atingere.
- **Un corp deschis singur e exact corpul salvat.** Nișele de mașină de spălat vase și de hotă se deschideau ca dulapuri obișnuite, benzile LED de pe laterale, aparatele încastrate și materialul propriu al rafturilor sau al soclului dispăreau, iar «Generează» le pierdea din proiect. Dacă ai regenerat un astfel de corp într-o versiune mai veche, verifică-l.
- Pe telefoane lente, o foaie deschisă imediat după închiderea alteia se putea închide singură. Nu se mai întâmplă, iar «Înapoi» merge ca înainte.
- Pe semnal slab, catalogul de materiale se încarcă mai repede. Pornită fără rețea și fără date salvate, aplicația îl cere din nou singură când revine rețeaua; înainte, 3D-ul rămânea gol până la reîncărcare.
- Pe calculator, «La circular» ocupă tot ecranul. Înainte se deschidea pe jumătate în afara lui, fără butonul ✕ și fără prima cotă.
- Un corp care nu se poate construi nu mai lasă pe ecran corpul dinainte și nu mai ascunde lista de corpuri.

## 5.231.1 — 30 decembrie 2026

**Ușile rigate nu mai cer o placă în plus (D-328).** Rigatura se frezează pe ușa deja tăiată, dar planul de tăiere o punea pe o placă a ei, iar placa ajungea și în comanda către furnizor.

- Reparat în plan, sumar, comanda de plăci, costul «pe plăci întregi», zonele de defect, documentele de atelier și prețul Atelier. La fel pentru rama frezată pe sertare.
- Lista de piese și costul la m² rămân ca înainte. O comandă de plăci tipărită deja pentru o mobilă cu uși rigate trebuie verificată.

## 5.231.0 — 29 decembrie 2026

**Decorul urmează și dulapurile, și rafturile (D-327).** Când muți, rotești, ridici sau redimensionezi un corp, ce stă pe el și pe rafturile lui merge cu el, ca la pat.

- Un raft mutat sau un corp mai înalt duce obiectele la înălțimea nouă. Dacă se schimbă numărul de rafturi, obiectele trec pe cel mai apropiat.
- Decorul de pe blat urmează blatul, nu corpurile de sub el.
- Pe un corp rotit liber, obiectele se așază pe raftul rotit, nu în colțurile din jurul lui.

## 5.230.0 — 29 decembrie 2026

**Exporturile exemplului, gratuite (D-326).** Pe proiectul-exemplu neatins (sau o copie demo), CSV-ul, video-ul 3D, șabloanele de găurire, trimiterea și documentele nu mai deschid ecranul Pro: nu e lucrarea omului și nu are valoare de fabrică.

- Aceeași regulă ca la modul Client pe demo (D-305, `EBDemo.clientTry`); documentele tipărite păstrează filigranul și nu consumă proba gratuită.
- Imediat ce în proiect intră un corp al omului, orice export cere Pro, ca înainte. Prețurile și ofertele nu se schimbă.
- Pe 30 de zile, ecranul Pro la «export» a apărut de 268 de ori și a dus la 2 cumpărări.

## 5.229.0 — 29 decembrie 2026

**Salteaua și perna urmează patul (D-325).** Când muți patul în Releveu, îl rotești, îl treci pe alt perete sau îi schimbi mărimea, decorul de pe el merge cu el.

- Salteaua ia și mărimea nouă a patului. Dacă patul se șterge, decorul coboară pe pardoseală; dacă e numai scos din cameră, îl urmează când e pus la loc.

## 5.228.0 — 29 decembrie 2026

**Decorul stă și pe alt decor (D-324).** O vază trasă pe măsuța de cafea rămâne pe ea.

- Pot ține alte obiecte: măsuța de cafea, masa rustică, teancul de cărți, canapeaua și scaunele (pe șezut), mașina de spălat și uscătorul. Perna se întoarce singură după scaun sau canapea.
- **Patul** ține și el obiecte. Obiect nou de decor, «Saltea»: se așază singură pe pat, la mărimea lui, iar perna stă pe ea, cu spatele la tăblie. Salteaua nu intră în distinctă sau deviz.
- Ce stă pe ele merge cu ele la mutare, rotire și schimbarea mărimii; dacă masa se șterge, obiectele coboară pe suprafața pe care stătea ea.
- Scaunele, canapeaua și lampadarele stau ele însele numai pe pardoseală.
- Reparat: de la 5.222.0, nucleul aplicației se descărca de două ori la pornire (revizia cerută de pagină rămăsese 5.213.0). 20 de fișiere de teste care nu erau rulate automat, printre care cel al decorului, sunt acum în CI.

## 5.227.0 — 29 decembrie 2026

**Primul corp al omului, în doi pași (D-323).** Pe proiectul-exemplu neatins, cardul nu mai trimite la «Distinta» unui dulap care nu e al omului, ci la un corp nou.

- Butonul «Pasul 1: fă-l pe al tău, pune dimensiunile tale» deschide Constructorul cu un nume gata pus (nu mai rămâne «Generează» fără efect pe un nume gol) și cu câmpul de lățime selectat.
- Eveniment anonim nou `first_gen` (o dată pe dispozitiv): primul corp generat din Constructor, și într-un exemplu. `first_project` nu-l vedea, deci pâlnia subestima cine își face ceva.

## 5.226.0 — 29 decembrie 2026

**Decorul se trage direct în 3D (D-322).** În camera 3D și în Constructor, cu panoul «Decor» deschis, un obiect se mută cu degetul sau cu mouse-ul.

- Lângă un raft, un blat, fundul unui corp sau pardoseală se lipește singur; conturul e verde când stă pe ceva, galben cât e în aer. La eliberare cade pe suprafața de sub el.
- Unde nu încape (raftul de deasupra e prea jos) sau ar ajunge într-un corp, se întoarce de unde a plecat, cu mesaj.
- Scaunele, canapeaua și lampadarele rămân pe pardoseală, în fața mobilei. Un grup se mută împreună.
- În afara obiectelor, gestul rotește camera; al doilea deget face zoom și lasă obiectul la loc. Covorul, perdeaua și vitrajul se trag după ce au fost atinse o dată.
- Pe telefon, panoul «Decor» nu mai are o bandă goală jos.

## 5.225.1 — 28 decembrie 2026

**Mărimea textului în aplicația Android: alegerea se vede pe orice WebView și se aplică sigur (D-321).** Unele WebView-uri nu raportează atingerea cu degetul, iar câmpul rămânea ascuns. Mărimea nouă se aplică după ce închizi Setările, cu o fereastră nouă: schimbată pe cea deschisă, WebView-ul rămânea uneori la cea veche. În browser, ca înainte.

## 5.225.0 — 28 decembrie 2026

**Mărimea textului și în aplicația din Play (D-321).** De la versiunea Android 1.5.0 (versionCode 13), Setări → «Mărimea textului»: normală, mare, foarte mare, ca în browser. Se mărește pagina întreagă și se reașază; documentele tipărite rămân la fel. Pe o versiune Android mai veche alegerea nu apare.

## 5.224.0 — 28 decembrie 2026

**Ce se strică la folosire obișnuită (D-320).** Verificat după o listă de 19 situații (două file, semnal slab, telefon pliat, parolă goală…).

- **Două file sau ferestre:** cine salva ultimul ștergea munca celeilalte. Acum modificările se unesc, pe proiect; același proiect schimbat în amândouă = o copie, nimic pierdut. Pro plătit într-o filă se vede imediat și în cealaltă.
- **Cont:** câmp gol, parolă din spații, cont existent, parolă greșită, fără rețea: mesaj clar în cele 7 limbi (înainte tăcere, engleză sau un «verifică emailul» fals). A doua apăsare nu mai trimite a doua cerere. După ștergerea contului, un cont nou primește din nou proiectele de pe dispozitiv.
- **Semnal slab:** cererile au termen; o sincronizare agățată nu mai blochează următoarele; o comandă retrimisă, dar deja ajunsă, apare trimisă.
- **Plata pe web:** adresa contului se completează singură la Stripe.
- **Date:** ziua e cea din calendarul omului, nu cea UTC (după miezul nopții ieșea cea de ieri).
- **Ecran:** numele fără spații nu mai lățesc pagina; pe telefonul desfăcut butonul «+» nu mai iese din ecran; atingerea dublă pe «Salvează» face un singur proiect.
- **Mărimea textului** (Setări, pe telefon, în browser): normală, mare, foarte mare.
- **Limbă:** un telefon în arabă, olandeză sau portugheză pornește în engleză, nu în italiană.

## 5.223.0 — 28 decembrie 2026

**Program de tăiere pe zile (D-319).** În «Debitare», butonul «Program pe zile».

- Spui câte plăci tai pe zi; lucrarea se împarte pe zile, cu plăci întregi, în ordinea planului de debitare. Orice placă se poate muta în altă zi.
- La fiecare zi: câte plăci și piese, câte piese la cant (cu metri), câte la găurit și ce corpuri au toate piesele tăiate.
- «La circular» pornește pe ziua aleasă; marcajele celorlalte zile rămân.
- Programul se tipărește, fiecare zi pe pagina ei, și se deschide și din «Foi pe stație».
- Pro, ca «La circular». Cotele, piesele și planul de debitare nu se schimbă.

## 5.222.0 — 27 decembrie 2026

**Greșelile găsite la scrierea ghidurilor (D-317).**

- Un link din ghiduri sau de pe o etichetă, deschis cu aplicația pornită, nu mai e luat drept «Înapoi»: două la rând scoteau omul din aplicație.
- **Deviz, comandă, pașaport:** mecanismul de ridicare ales pe corp (`cfg.lift`), unitatea și alimentatorul lui apăreau cu articolul și prețul implicit. Acum e articolul ales. Devizele vechi cu uși care se ridică își schimbă prețul la redeschidere.
- **Fișa de montaj (tipărită, A3, dosar tehnic):** un sistem glisant sau pliant are toate codurile lui, cu cantitatea fiecăruia; la fel lateralele de sertar, senzorul LED și alimentatoarele.
- **Constructor:** «Bară umerașe» și «Rafturi» bat conținutul pe secțiuni rămas de la modelul dinainte; balamalele se aleg și la uși puse la cotă; corpul de pornire are numele în limba aplicației; sub camera 3D stau totalurile proiectului; sarcina raftului nu se mai scrie sub 200 mm.
- **Import CSV:** antete cu diacritice și «Cantitate»; numărul arătat e de bucăți.
- **Pe telefon:** bifele au mărimea lor; «Arată pe plan» arată planul; la «Izolează» se vede piesa; etichetele câmpurilor nu se mai suprapun.
- **Planșa A3:** cotele mici stau pe un rând al lor, fără suprapuneri. **Catalog:** materialele proprii sunt primele.
- **Foaia de închidere** dinaintea PDF-ului și CSV-ului avea titlul funcției «Se deschide tot?»; are iar titlul ei. **«Trimite CSV»** trece și el prin ea.
- **Stoc:** resturile puse în stoc din planul unui proiect nu se mai scad din același plan (cereau mai puține plăci noi) și nu se dublează la a doua apăsare.
- **«Vedere explodată»** în camera întreagă trece singură pe un corp.
- **Texte:** Gratuit/Pro corectate («În camera ta» și AR se văd gratuit), RoomScan e în probe, nume de ecrane, germana cu «Sie», franceza cu «vous».

## Site — imaginile ghidurilor «Proiectează», 28 decembrie 2026

- Cele 20 de ghiduri de la «Proiectează» au ieșit fără imagini și clipuri; acum le au, iar construcția se oprește dacă un ghid rămâne fără.
## Site — pagina «Proiecte» (D-318), 28 decembrie 2026

- **/projects/**, în 7 limbi: Nancy și Calma Materica pe larg, cele șase camere Calma și cele trei demo-uri, fiecare cu numărul de corpuri și de piese și cu «Deschide în 3D», apoi dulapul de baie construit pe șantier.
- «Proiecte» din meniu duce acolo; pe prima pagină, sub ultimele proiecte, e butonul «Toate proiectele».

## Site — 27 decembrie 2026

**Prima pagină scurtată la jumătate (D-316).** Rămân: proiectele, blogul, „Un corp. Cinci foi.”, ecranele, categoriile ca plăci mici spre ghiduri, cazul real, clipurile cu rețelele sociale, prețul (tabelul Gratuit/Pro pliat), întrebările. Funcțiile pe larg, documentele, „pentru cine” și lucrările sunt pe pagina nouă `/features/`, în 7 limbi. Linkurile vechi (`/#features`, `/#work`, `/#sheets`…) duc la locul nou.

## 5.221.0 — 27 decembrie 2026

**«How to» (D-315).** Pe site, `/howto/` explică fiecare funcție din «Toate funcțiile», pe categorii, în 7 limbi, cu imagini și clipuri scoase din aplicație. În aplicație: «?» lângă fiecare funcție și linkul din Ajutor. Butonul «Încearcă în aplicație» de pe site deschide funcția prin `#fn=<buton>`.

**Reparat:** «Toate funcțiile», deschisă înainte de prima intrare în Proiectează, nu arăta Corpurile mele, Bază sub lavoar, Dulap cu oglindă, Coloană de baie și Decor.

## 5.220.0 — 27 decembrie 2026

**Simplu / Complet în Proiectează (D-314).** Simplu arată 14 câmpuri la un dulap, plus cele trei materiale, în loc de 99. Un câmp cu altă valoare decât cea de pornire se vede și în Simplu, iar valorile ascunse rămân în corp: distinta e aceeași. Pornesc pe Simplu numai instalările noi; cine folosește deja aplicația rămâne pe Complet. Alegerea e a dispozitivului.

## 5.219.0 — 27 decembrie 2026

**Toate funcțiile, pe categorii (D-313).** Buton nou sus: funcțiile cu buton propriu, în șase categorii colorate, cu căutare; numele vin de pe butoanele adevărate, iar atingerea deschide ecranul și pornește funcția. Aceleași șase culori pe ecranul Proiecte și în Documente. Lista de piese începe strânsă la proiectele cu peste 6 corpuri, cu buton «Deschide / Strânge toate corpurile». Corpurile de sub vederea 3D stau pe un singur rând derulabil. Pe telefon îngust, Ajutorul e în «Toate funcțiile».

**Site.** Prima pagină: funcțiile pe aceleași șase categorii, în locul listei de noutăți din toamnă. Blog: filtru Ghiduri / Noutăți și desene pentru articolele fără fotografie.

## 5.218.0 — 27 decembrie 2026

**Etichete pe rolă termică, 100 × 50 mm (D-312).** Buton nou în «Documente», grupa atelierului, și în «Foi pe postazione»: aceleași piese, numere și coduri ca pe coala A4, una pe pagină. Codul QR are 4–6 puncte întregi pe modul la 203 dpi (0,5 mm sau mai mult; pe A4, 0,28 mm); cotele, până la 28 pt; totul negru. În aplicația Android butonul spune că se tipărește de pe calculator. Eticheta A4 e neschimbată.

## 5.217.0 — 27 decembrie 2026

**Nume pentru cititorul de ecran (D-311, N-10).** Un câmp cu eticheta deasupra e legat singur de ea (`ebanist-a11y.js`), și în foile desenate mai târziu; butoanele-pictogramă din Listă, filtrul de furnizor și câmpurile din rânduri au nume, în 7 limbi. Nimic nu se schimbă pe ecran, în afară de indicația de pe butoanele din Listă.

**Fundalul camerei schematice (N-08)** e cald și neutru, nu verde. Un corp singur și modul Render rămân ca înainte.

## 5.216.0 — 27 decembrie 2026

**Demo-ul Calma Materica în limba aplicației (D-310, N-09).** Numele corpurilor și ale blaturilor (122 de nume, 7 limbi) se traduc la încărcare; codul din față («K01») rămâne. Piesele, cotele, așezarea și prețul sunt identice în toate limbile. Reparat pe drum: la traducere, un corp cu nume la fel în două limbi sărea la începutul listei (și în demo-ul «Living»). Copiile deja încărcate își păstrează numele.

## 5.215.0 — 27 decembrie 2026

**Documentele stau sus în fila «Documente» (D-309, N-03).** Grupele de documente vin imediat sub totaluri, înaintea tabelelor de materiale, feronerie și costuri: pe un telefon de 390 × 844, «PDF listă» e la 534 px de sus, în loc de 3096. Titlul paginii e același cu al filei; Ajutorul trimitea la «Rezumat» și acum trimite la «Documente». Aceleași butoane, aceleași documente.

## 5.214.0 — 27 decembrie 2026

**Seara e seară și la fereastră (D-308, N-07).** În Render cu lumina de seară, peretele vitrat arată amurgul (cer albastru închis, orizont cald, grădina în siluetă, două lumini la terasă), în locul priveliștii de zi, iar perdelele nu mai par luminate din spate. Schimbarea zi/seară se face pe loc. Randările de zi și vederea schematică sunt identice bit cu bit cu cele dinainte; piesele, distinta și prețul nu se ating.

## 5.213.0 — 27 decembrie 2026

**Balamale la înălțimea aleasă, greutatea ușii, cât ține raftul (D-307).** Trei cereri ale unui client care probează aplicația, toate direct în «Proiectează».

- Balamale: câte pe ușă, prima de sus, prima de jos sau înălțimile exacte; la «Cote absolute», separat pe fiecare ușă. Găurile, placuțele, 3D-ul, fișa de montaj, eticheta, șabloanele și devizul le urmează, iar controlul «raft peste balama» se face pe pozițiile noi. Cel puțin 40 mm până la marginea ușii și 80 mm între cupe; ce nu are loc nu se mută pe ascuns: rămâne poziția automată și se spune.
- Greutatea fiecărei uși e scrisă mereu lângă balamalele ei și în titlul grupului. La balamalele Blum se arată și numărul din graficul lor (până la 22 kg, ușă de 600 mm). E o recomandare: numărul din deviz nu se schimbă singur.
- Densitatea (kg/m³) se poate scrie la fiecare material din catalog; gol = valoarea orientativă de până acum. O folosesc greutatea ușii, mecanismele de ridicare, ușile glisante, sfaturile tehnice și fișa de montaj.
- Raft: scrii câte kg pui pe el și vezi dacă ține, cât se îndoaie, ce grosime ar trebui sau la ce distanță un reazem. Fără cifră se vede cât ține. Orientativ: raft rezemat la capete, săgeată de cel mult 1/300, fără curgerea în timp a plăcii. Sfatul tehnic despre rafturi folosește greutatea scrisă, în locul celor 150 kg/m² presupuse.

Câmpurile goale dau exact piesele și găurile de dinainte. Asistentul AI cunoaște câmpurile noi.

## 5.212.0 — 27 decembrie 2026

**Schița «Cum arată» din modul Client vine din model (D-306, N-11).** Schița ghicea frontul din numărul de uși și sertare: punea mereu sertarele sub uși, iar la corpurile cu cote absolute (bucătării) nu arăta și nu număra nimic. Acum schița și lista «Ce include» se citesc din cutiile lui `buildModule`, aceleași cu 3D-ul: fronturi la cota lor, sertare interioare ascunse de uși și trecute separat, uși cu sticlă, oglindă, tavan înclinat, rafturi deschise, mânerele din Modelul de Operații. Distinta, prețul și geometria nu se ating.

## 5.211.0 — 27 decembrie 2026

**Modul Client gratuit pe proiectele demo (D-305).** Pe copiile demo și pe exemplul de pornire neatins, modul Client se deschide fără Pro: 3D, finisaje, feronerie, extra și preț. În locul butonului «Acceptă și semnează» se spune ce aduce Pro, cu «Vezi Pro». Semnătura, trimiterea propunerii și PDF-ul ofertei cer în continuare Pro, pe orice drum. Pe un proiect al omului nimic nu se schimbă, dar ecranul Pro are acum «Încearcă gratuit pe un proiect demo», care deschide direct o bucătărie. Pe demo scena pornește cu toată compoziția.

## 5.210.0 — 27 decembrie 2026

**Ore lucrate pe etapă (D-304).** Buton nou în Piese și în Sumar. Șapte etape: birou, debitare, cant, găurire, asamblare, montaj la client, refăcut. Cronometru (unul singur pe dispozitiv; pornit la altă etapă sau alt proiect, îl oprește și îl notează pe cel dinainte) sau ore adăugate de mână. Foaia compară manopera lucrată cu cea din deviz. Opțional, o estimare pe etape, care ajunge în deviz numai la buton. Sub un minut nu se notează; peste 10 ore se întreabă, nu se scrie. Nu intră pe documente, în distinctă sau în deviz; fără nume de oameni. «Duplică» copiază estimarea, nu orele.

## 5.209.0 — 27 decembrie 2026

**Schimbă materialul în tot proiectul (D-303).** Buton nou în Piese; la fel se deschide atingând un material din catalog în Sumar (înainte, atingerea schimba numai numele de pe rânduri, nu și corpul). Alegi materialul de acum, cel nou și unde: peste tot, fronturi și soclu, sau restul corpului. Foaia arată costul înainte și după și, la altă grosime, fiecare cotă nouă. Totul se încearcă pe o copie; ce se vede e ce se scrie. Un corp care ar deschide un control roșu nou nu se schimbă și se spune de ce; cele cu piese bifate ca tăiate sunt lăsate deoparte până le bifezi. Materialul pus de mână pe o piesă rămâne. La cote noi se salvează întâi o copie de siguranță; «Anulează» pune totul la loc. Blatul și cadrul din Releveu sunt cuprinse. Setările și ofertele semnate nu se schimbă.

**Reparat:** două stiluri din 5.208.0 se suprapuneau cu lista din foaia de închidere și îi stricau așezarea.

## 5.208.0 — 26 decembrie 2026

**Se deschide tot? (D-302).** Buton nou în Releveu, sub plan, și în «Camera în 3D»: cu ușile și sertarele deschise complet, aplicația spune ce lovește alt corp, un perete sau un obiect de decor (scaun, masă, plantă), unde rămâne o trecere sub minimul ales (implicit 900 mm) și cât mai rămâne cu sertarul scos, și ce corpuri nu se pot deschide în același timp. Fiecare rând are «Arată pe plan»; «Vezi deschis în 3D» deschide camera cu totul deschis. E orientativ și nu blochează nimic: sertarele sunt socotite cu ieșire completă, decorul la mărimea lui aproximativă; mânerele, ușa camerei și tavanul nu sunt verificate. Reparat în plan: ușile care se ridică erau socotite ca uși cu balamale laterale, iar cursa sertarului era o estimare din adâncimea corpului; acum e lungimea casei. Distinta, găurile și devizul nu se schimbă.

## 5.207.0 — 26 decembrie 2026

**Barul în colecția demo «Calma Materica» (D-276).** Episodul 7 e publicat: camera apare în «Proiecte demo».

## 5.206.0 — 26 decembrie 2026

**Barul și crama «Calma Materica» din episodul 7 (D-301).** Camera barului din colecția demo e refăcută după clipuri: două vitrine de vin cu uși din profil negru și sticlă, rastel din doage, nișă de travertin cu polițe luminate, blat cu chiuvetă și insulă cu «cascadă», 9 sertare și panouri rigate (camera apare în aplicație când se publică episodul). Pentru asta, opțiuni noi pe corp, toate opționale și cu cote estimate: rastel din doage (`slatAt`, `slatPitch`), LED pe fețele interioare (`ledInner`), sertar de bar cu organizator (`drwInsert: "bar"`), pe blatul folosit ca panou nume de rând, rigaturi și LED dedesubt. Deocamdată nu au câmpuri în «Proiectează». Se văd în aplicație: trei obiecte de decor noi (sticle de vin, sticle de băuturi, scaun de bar cu picioare închise), iar în camera 3D ușile din profil de aluminiu își păstrează rama. Corpurile fără aceste opțiuni au distinta de dinainte.

## 5.205.0 — 26 decembrie 2026

**Corpurile mele (D-300).** Un corp reglat o dată se pune în orice proiect. Se salvează din «Proiectează» («Salvează corpul», fostul «Tip nou») sau din «Piese», cu semnul de carte de lângă numele corpului. «Corpurile mele» le arată pe toate, cu mărimea și materialul: «Pune în proiect» (cu nume liber și aceleași verificări ca «Generează lista»), «Deschide în Proiectează», «Redenumește», «Șterge». Corpul își poartă materialele și articolele de feronerie proprii: dacă le-ai șters, revin; dacă materialul nu se mai găsește deloc, aplicația o spune și nu pune altul în loc. Biblioteca se salvează într-un fișier și se adaugă pe alt aparat; la adăugare nimic nu se rescrie. Tipurile proprii salvate până acum sunt aici, neschimbate. În banda de tipuri, ultimele patru corpuri salvate stau acum primele, nu după tipurile aplicației. Reparat: după ce alegeai un tip salvat, o schimbare de feronerie în Constructor putea modifica și tipul salvat. Pe telefon, în «Piese», numele corpului se citește întreg.

## 5.204.0 — 26 decembrie 2026

**Un conector mai lung decât placa nu o mai străpunge (D-299).** Lamello Invis Mx2 cu știft de 30 mm primea o gaură de 32 mm în fața plăcii, oricât de subțire era aceasta: într-un lateral de 19 mm ieșea pe partea cealaltă, fără avertisment. Acum, când partea din față a unei îmbinări nu încape în placă, găurile ei nu se generează, iar aplicația spune de ce; selectorul de feronerie o arată la «nu se potrivește». Regula e pentru toți conectorii, nu numai pentru Invis: pe plăci de 12 mm cad la fel dornul de 35 mm, DOMINO 8×40, lamela #20 și Clamex P-14. Știftul de 14 mm merge de la 16 mm în sus. **Dacă ai găurit deja după o fișă cu Invis Mx2 de 30 mm, verifică piesele.** Cotele și lista de debitare nu se schimbă.

## 5.203.0 — 26 decembrie 2026

**Mânerele stau unde alegi tu (D-298).** În «Proiectează», la «Mânere», alegi înălțimea mânerului la uși (de la marginea de sus sau de jos a ușii, la mijloc ori de la pardoseală), distanța găurii de la muchia de deschidere și direcția (vertical sau orizontal); la sertare, distanța de la marginea de sus ori la mijloc. În «Cote la cotă» fiecare ușă poate avea înălțimea ei. Găurile, fișa piesei, fișa de montaj și 3D-ul urmează poziția aleasă. Câmpurile goale lasă poziția automată, ca până acum. Dacă poziția nu are loc (iese din front, prea aproape de margine, peste o balama, pe sticla sau panoul unei uși cu ramă), aplicația o spune și păstrează poziția automată. **Desenul mărit se rotește**, câte un sfert de tură, din butonul ⟳ sau tasta R. Lista de debitare nu se schimbă.

## 5.202.0 — 26 decembrie 2026

**Panou frontal fix (D-297).** Un front la cote exacte poate fi acum panou fix, nu numai ușă: „Fix (nu se deschide)” în lista balamalei, sau cerut în rândul AI. Are rândul lui în distinctă («Panou fix»), cu aceleași cote și același cant ca o ușă, dar fără balamale, cupe, mâner, push sau profil anti-curbare; în 3D și în cameră rămâne închis și nu lovește nimic. Fișa de montaj îl spune separat. Găurile de prindere nu se generează: prinderea se alege în atelier, iar aplicația avertizează. Rândul AI păstrează acum și «fără mâner» pe o ușă anume (până acum îl pierdea). În demo-ul «Calma Materica», panourile de travertin din living și din hol sunt acum fixe: devizul nu mai cuprinde 19 balamale care nu existau. Un corp fără panou fix are distinta de dinainte; proiectele salvate și copiile demo-ului nu se schimbă singure.

## 5.201.0 — 26 decembrie 2026

**Ecranul Proiecte începe cu proiectul la care lucrezi, mare, în 3D (D-296).** Imaginea e a proiectului, făcută pe aparat și ținută numai în memorie; pe aparatele slabe rămâne desenul simplu. «Deschide în 3D» arată toată camera. «Proiect nou» și «Proiecte demo» stau primele, celelalte unelte pe un rând. «Bun venit» deschide o bucătărie exemplu în 3D, iar la o instalare nouă exemplul e chiar un dulap cu 2 uși, generat, cu 3D, găuri și documente; exemplele deja existente nu se schimbă. Filele alunecă din partea lor, iar cifrele cresc la deschidere, numai dacă telefonul nu cere mișcare redusă. Pe telefoanele mici, ecranul Proiectează lasă mai mult loc formularului, iar butoanele se ating mai ușor. Distinta și cotele nu se schimbă.

## 5.200.1 — 25 decembrie 2026

**Desenul mărit al piesei umple tot ecranul (D-295).** În 5.200.0 folosea numai jumătatea de sus, iar piesa și cotele se tăiau la mărire. Măsurile piesei, respectiv ale plăcii, rămân acum scrise sus oricât ai mări. Distinta și cotele nu se schimbă.

## 5.200.0 — 25 decembrie 2026

**Vederea explodată separă toate piesele, ușile vecine se deschid amândouă, desenele se măresc (D-295).** Spatele, baza și tavanul se desprind, iar sertarele se desfac în fronturi, laterale și fund; camera cuprinde singură mobila explodată. Două uși cu balamalele pe aceeași parte nu se mai blochează una pe alta la «Deschide». Planul de tăiere și desenul piesei se deschid pe tot ecranul: rotiță, două degete sau +/−. Distinta și cotele nu se schimbă.

## 5.199.0 — 25 decembrie 2026

**Fronturi clasice (D-294).** Ușa cu ramă poate avea panou bombat (rând «Bugna riportata anta», cu cote), iar sertarele la vedere o ramă frezată (rând de lucrare «Fresatura telaio cassetto»). Butoanele rotunde se desenează și în camera 3D, iar panoul ușii cu ramă se deschide odată cu ușa; ușile cu ramă de pe pereții laterali își arată corect rama. Decor nou: pardoseală în șah și douăsprezece obiecte clasice (aplice, hortensii, rame foto, felinar, sfeșnice, coroniță, plantă curgătoare, lavandă, tablou, cărți deschise la culoare, masă rustică, scaun cu spătar în X), numai desen; în Ambient, «Oglinzi care reflectă camera» (stilul Render). Reparat: o placă verticală de sub fronturi (mască de soclu) nu mai e semnalată ca ciocnire; LED-ul de sub rafturile unui corp lat nu mai oprește exportul. Fișierul unui proiect (JSON) își poartă materialele proprii: importat pe alt dispozitiv, nu mai apare plin de controale roșii «fără material»; un material pe care îl ai deja nu se rescrie. Un proiect fără aceste opțiuni iese cu aceeași distinctă.

## 5.198.0 — 25 decembrie 2026

**Uși lângă sertare la vedere, fără control roșu fals (D-293).** Un corp cu uși pe unele secțiuni și sertare la vedere pe altele era oprit la export, deși cotele erau bune: controlul cerea ca ușile singure să acopere toată lățimea. Acum numără și coloana de sertare. Distinta nu se schimbă. În 3D, ușile în pantă și cele curbe își păstrează mânerele, mânerul se mută imediat când schimbi partea balamalelor, iar imaginile corpurilor în pantă nu mai au benzi gri.

## 5.197.0 — 25 decembrie 2026

**Biroul în colecția demo «Calma Materica» (D-276).** Episodul 6 e publicat: camera apare în «Proiecte demo».

## 5.196.0 — 25 decembrie 2026

**Biroul din clipurile episodului 6 (D-292).** Pernă de banchetă până la 200 mm, penar de nuc și caiete în sertarul biroului, montanți rotunjiți pe piedestal, glisiere laterale cu bile la sertarele din lemn, mânerul ușilor de sus așezat jos; decor nou: scaun rotativ, lampă, tavă de birou și șină de lumini. Toate sunt opționale: un proiect fără ele iese cu aceeași distinctă.

## 5.195.0 — 24 decembrie 2026

**Spălătoria în colecția demo «Calma Materica» (D-276).** Episodul 5 e publicat: camera apare în «Proiecte demo».

## 5.194.0 — 24 decembrie 2026

**Spălătoria din clipurile episodului 5 (D-291).** Decorul are mașină de spălat, uscător, chiuvetă, prosoape, borcane, coș împletit, mătură pe perete, bară de uscare cu umerașe și ramură de măslin; sunt numai desen și nu intră în distinctă. Material nou de blat: placă de travertin deschis de 20 mm (culoare estimată din cadre). Pentru proiectele de prezentare: rufe împăturite în sertar și ușile închise când se deschide un singur sertar în randare; încă fără buton în Constructor. Camera nu apare încă în «Proiecte demo» (după publicarea episodului). Proiectele existente nu se schimbă.

## 5.193.0 — 24 decembrie 2026

**Bucătăria în colecția demo «Calma Materica» (D-276).** Episodul 4 e publicat: camera apare lângă hol, living și sufragerie în «Proiecte demo».

## 5.192.0 — 24 decembrie 2026

**Bucătăria din clipuri: decor și travertin (D-290).** Decorul are cuptor și espressor încorporate, plită, hotă, chiuvetă, baterie, tocător, veselă, scaune de bar și o lustră liniară lungă; sunt numai desen și nu intră în distinctă. Materiale noi de blat: travertin de 60 mm și placă de travertin taupe de 20 mm (culori și grosimi estimate din cadre, neconfruntate cu mostre). Pentru proiectele de prezentare: organizator în sertarul de sus (rând-accesoriu, cutie antracit) și deschiderea unui singur sertar în randare; încă fără buton în Constructor. Proiectele existente nu se schimbă.

## Server — întrebarea la anulare (aplicația rămâne 5.191.0)

**„De ce ai oprit abonamentul?” (D-289).** Cine oprește abonamentul Pro cumpărat pe web primește un singur mesaj scurt, în limba lui, la care răspunde cu o cifră. Nu îl primește cine a primit deja „Cum merge?”, și-a primit banii înapoi sau are încă Pro. Pagina de confidențialitate spune asta.

## 5.191.0 — 23 decembrie 2026

**8 picioare de la 1800 mm lățime (D-287).** Patru în față și patru în spate, egal distanțate; între 900 și 1799 mm rămân 6. Se văd în deviz, comandă, 3D, fișa de montaj și, la corpurile pe picioare, în distinctă. `GEOM_VERSION` 7: un proiect vechi arată diferența și se schimbă numai la acceptare (D-39).

## Server — 23 decembrie 2026 (aplicația rămâne 5.190.0)

**Un e-mail după plată, „Cum merge cu Ebanist?” (D-285).** Cine a cumpărat Pro pe web primește, la cinci zile după plată, un singur mesaj de la George, în limba lui (în română, dacă adresa de facturare e din România), la care poate răspunde direct. Nu îl primește cine a anulat sau și-a primit banii înapoi. Pagina de confidențialitate spune ce date se folosesc.

## 5.190.0 — 23 decembrie 2026

**Placa se îndreaptă înainte de debitare, iar corpurile late stau pe 6 picioare (D-284).**
- **Îndreptarea plăcii:** planul de tăiere scoate întâi 10 mm de pe fiecare latură a plăcii noi. Marginea plăcii întregi poate fi ciupită până la 10 mm, iar dimensiunea ei poate varia cu ±5 mm (fișa Egger Eurodekor). Se schimbă din Setări → Panou și debitare; 0 = ca înainte.
- Cotele tăierilor pornesc de la marginea îndreptată. Resturile din stoc nu se îndreaptă din nou.
- O piesă care are nevoie de toată placa rămâne în plan, pe o placă neîndreptată, cu avertisment.
- O piesă care oricum se taie în două se împarte după placa îndreptată (2780 mm, nu 2800).
- Unele proiecte pot cere o placă în plus; comanda și devizul pe plăci întregi arată numărul nou.
- **Picioare:** de la 900 mm lățime, 6 în loc de 4: trei în față, trei în spate. Se văd în distinctă, deviz, comandă, 3D și fișa de montaj.
- `GEOM_VERSION` 6: într-un proiect vechi, bara de recalculare arată diferența; picioarele nu se schimbă singure (D-39). Planul de tăiere folosește îndreptarea imediat.

## 5.189.0 — 23 decembrie 2026

**Mulțumirea pentru cine plătește (D-283).** Până acum, după plată apărea numai „Pro activ ✓”, două secunde.
- La activarea Pro (web și Google Play) se deschide o dată un mesaj de la George: mulțumire, ce poți face acum, adresa la care îi scrii. În cele 7 limbi.
- Cine are deja Pro plătit îl vede o dată, la următoarea deschidere.
- La reînnoire (abonament nou sau dată mutată) apare un mesaj scurt, fără fereastră.
- Codurile Pro oferite gratuit nu primesc mesajul.

## 5.188.0 — 23 decembrie 2026

**Audit complet pe șase zone: găuri, cote, calcule, feronerie, interfață, documente (D-282).** Fiecare zonă a fost verificată separat, apoi toate împreună, cu simulări care refac corpul din distinctă și potrivesc găurile pereche.

Cote și găuri:
- **Spate aplicat:** fișa lateralei dădea adâncimea întreagă, iar găurile cădeau prea în spate cu grosimea spatelui față de bază. Acum e ca în distinctă.
- **Despărțitor retras:** glisierele și plăcuțele balamalelor cădeau cu 20 mm decalat față de lateral.
- **Spatele sertarelor Blum:** TANDEMBOX antaro 69/84/116/199 mm, LEGRABOX C 148 și F 212, după catalogul Blum KA-150.
- **Rafturi, Minifix, diblu, mâner:** suporturile raftului stau la aceeași înălțime; adâncimea carcasei Minifix urmează grosimea plăcii; o gaură fără loc nu se mai dă, se spune.
- **Fișa piesei (A4):** muchia cu cant e desenată la locul ei; colțurile în L și pantele au cotele reale; ce nu încape în tabel apare ca „+N”, nu dispare.
- **Sertare din lemn:** avertisment când laterala e mai groasă decât admite glisiera Blum (16 mm la TANDEM și MOVENTO, 19 mm la TANDEM 19). Cota nu se schimbă.
- **Corp din placă de 25 mm cu sertare din lemn pe glisiere ascunse:** caseta ar ieși mai lată decât golul. Sertarul nu mai apare în distinctă, iar aplicația spune de ce; merg un sistem cu laterale metalice sau glisiere laterale.

Calcule:
- Îmbinările din deviz, comandă și montaj sunt cele găurite, nu 4 pe piesă.
- Decorul cu direcție e respectat în planul de tăiere și la CNC; același material scris în două limbi e o singură grupă; planul merge și peste 400 de plăci.
- Un corp duplicat e corp propriu; piesa adăugată de mână, fibra și bifa rămân la regenerare.

Limbă:
- Toate ecranele, erorile, materialele, feroneria, operațiile, datele, numele de fișiere și CSV-ul ies în limba aleasă. CSV-ul se reimportă identic din orice limbă.
- Pagina Pro spunea „două luni gratuite” la planul anual; la prețurile de acum sunt peste trei.
- Traducerile nu au fost citite de vorbitori nativi.

- `GEOM_VERSION` 5: un proiect vechi atins de schimbări arată bara de recalculare; nimic nu se schimbă singur (D-39).
- Audituri noi: `audit-mates`, `audit-build`, `audit-calc`, `audit-lang` (în `test/`).

---

## 5.187.0 — 23 decembrie 2026

**Audit: găuri, coduri QR și etichete față de piesa care se taie (D-280).** Un audit nou (`test/audit-codes.cjs`) compară, pe toate tipologiile, distinta, modelul, eticheta, codul QR, CSV-ul și DXF-ul fiecărei piese. A găsit și s-au reparat:
- **Sertare cu laterale metalice** (LEGRABOX, TANDEMBOX antaro, Matrix și celelalte sisteme cu datele date pentru 16 mm): fundul și spatele apăreau în distinctă la grosimea corpului (18/19 mm). Acum sunt din PAL alb de 16 mm, cum cere producătorul.
- **Birou:** panoul posterior apărea din HDF de 3 mm, deși se găurește ca unul din placa structurii. **Masă:** traversele cadrului, la fel, la altă grosime decât cea din model. Acum sunt din placa structurii.
- **Pat:** când frontul are altă grosime decât corpul, sponzile și fundul se calculează acum cu grosimea reală a tăbliilor.
- **Uși mai late decât înalte:** textul „⌀35: …” de pe etichetă, CSV-ul, fișa de montaj și numărul de balamale din deviz luau lățimea drept înălțime. Găurile din fișa piesei erau corecte.
- **Corp în pantă:** despărțitorul e trecut acum la muchia lui lungă, nu la cota din mijlocul grosimii (ieșea scurt cu câțiva milimetri).
- **Piese tăiate în bucăți** (laterală peste lungimea plăcii): eticheta primei bucăți purta găurile piesei întregi, iar a doua nu avea niciuna. Acum fiecare bucată are găurile ei; o gaură care cade pe tăietură e declarată ca lipsă.
- **Uși cu sticlă și Shaker:** eticheta montantului purta datele ușii montate, nu ale montantului.
- **Rafturi aproape egale în secțiuni diferite:** toate fișele mergeau la primul rând.
- **Sertare din lemn pe glisiere sub sertar** (TANDEM, MOVENTO, Actro 5D, Dynapro; D-281): producătorul dă golul minus 42 mm (49 la TANDEM 19) ca lățime **interioară** a sertarului, iar aplicația o lua drept exterioară. Fața, spatele și fundul ieșeau mai înguste cu două grosimi de laterală (32–38 mm). La fel la rafturile extractibile. Glisierele laterale (cu bile, cu role) erau corecte.
- **Sertare în spatele ușii:** casa pierdea încă 8 mm, deși glisierele stau pe aceiași pereți. Numai frontalul interior lasă joc la ușă.
- Un proiect vechi atins de schimbări arată bara de recalculare; nimic nu se schimbă singur (D-39). `GEOM_VERSION` 4. Cele 10 distincte de referință cu sertare din lemn au cota nouă, numai pe față/spate și fund.
- Test: `node --test partcut.test.js drawerwidth.test.js` și `npm run audit-codes`.

---

## 5.186.0 — 23 decembrie 2026

**Fișe separate pentru piesele-pereche la comenzile Atelier (D-279).** Lateralele stânga/dreapta, Base/Cielo și ușile stau pe un singur rând ×2, dar au găuri diferite.
- Comanda păstrează fișa fiecărei piese, iar eticheta (1/2, 2/2) deschide exact piesa ei. Piesele la fel rămân cu un singur cod pe rând.
- Codul de pe documentele de tăiere e al rândului: la perechi, aplicația cere bucata de pe etichetă, nu arată una la întâmplare.
- „Gata" se trece în continuare pentru tot rândul; acum scrie asta sub buton.
- O comandă făcută înainte de 5.186 nu are fișele separate: perechile primesc codul piesei (P), cu găurile corecte, și un mesaj că merită refăcută comanda.
- **Reparat:** la scanarea unei comenzi Atelier, comparația cu desenul (5.185) nu apărea pe ecranul comenzii, numai în fișa piesei.
- **Reparat:** la corpul de colț, aripile A și B împărțeau aceleași piese; la ușile cu sticlă, montanții ușii a doua luau fișa primei uși.
- Server: migrarea `20261223_job_snapshot_parts.sql` (aditivă).
- Test: `node --test atelier.test.js` + blocul e2e «Perechi Atelier».

---

## 5.185.0 — 23 decembrie 2026

**Eticheta veche te anunță dacă desenul s-a schimbat (D-278).** Întrebare primită pe LinkedIn: tipăresc eticheta, mut o gaură cu 10 mm și scanez eticheta veche. Ce văd?
- **La scanare**, fișa piesei se compară cu proiectul de pe dispozitiv: verde dacă e la fel; roșu dacă s-a schimbat, cu fiecare diferență (gaura mutată, de unde și unde; găuri noi sau scoase; cote, material, cant); roșu dacă piesa nu mai e în proiect. Dacă proiectul nu e pe dispozitiv, se spune asta, cu data tipăririi.
- Merge și cu etichetele tipărite înainte, după numele proiectului, fără data tipăririi.
- **Reparat (comenzi Atelier):** o gaură mutată, un material sau un cant schimbat nu făceau comanda „schimbată", iar etichetele noi deschideau găurile vechi. Acum se compară tot ce arată fișa. Comenzile existente se verifică o dată, cu instantaneul de pe server.
- **Reparat (perechi):** un rând cu ×2 avea pe ambele etichete găurile primei piese: laterala stângă, Base, ușa stângă (precizat la 5.186.0: nu numai ușile). Acum fiecare etichetă poartă găurile piesei ei. La comenzile Atelier și la etichetele vechi rămâne o singură fișă pe rând, iar aplicația avertizează.
- Test: `node --test partrev.test.js` + blocul e2e «Etichetă».

---

## 5.184.0 — 23 decembrie 2026

**«Fibră continuă»: fronturile vecine se taie din aceeași fâșie, în ordine (D-277).** Cerere venită dintr-un comentariu pe LinkedIn: trei fronturi de sertar una lângă alta, cu fibra orizontală peste toate.
- **Debitare → Fibră continuă** (Pro, ca planul de tăiere): alegi piesele în ordine, cum stau pe mobilă (una lângă alta / una peste alta) și direcția fibrei; previzualizarea arată fronturile numerotate 1, 2, 3 cu fibra peste ele.
- **Planul de tăiere** ține setul într-o singură fâșie, neîntoarsă, cu numai lama între piese. Fiecare piesă poartă locul ei (A1, A2, A3) pe schemă, la «La circular», în distinctă și pe etichetă.
- Se spune câte panouri în plus cere, când fâșia nu încape pe coală (piesele se taie atunci separat, cu fibra blocată) și când setul nu mai e complet fiindcă piesele s-au schimbat.
- Setul se regăsește după regenerarea corpului. Cotele pieselor nu se ating. Un proiect fără seturi are același plan ca înainte.
- **Limite:** nesting-ul din fila CNC nu ține cont de seturi (o spune pe ecran); modelul 3D nu desenează fibra continuă peste fronturi.
- Test: `node --test grain.test.js` + blocul e2e «Fibră continuă».

---

## 5.183.0 — 22 decembrie 2026

**«Calma Materica — Riviera 2027» ajunge la utilizatori, cu o cameră pe episod (D-276).** Prima publicare a versiunilor 5.165–5.182 împreună cu 5.163–5.164 de pe `main` (cele două intrări din serie cu numerele 5.163.0 și 5.164.0 sunt renumerotate 5.164.6 și 5.164.7).
- În «Proiecte demo», colecția are numai camerele cu episod publicat: Hol, Living, Sufragerie (`rooms` în `ebanist-demo.js`). La un episod nou se adaugă un id acolo.
- Cine are deja colecția primește camera nouă singur, la pornire sau la redeschidere (`demoOrd`, `EBDemo.newRooms`); o cameră ștearsă de el nu revine.
- Pagina `/serie/calma-materica` deschide colecția.
- Test: `node --test collections.test.js showcase.test.js`.

---

## 5.182.0 — 22 decembrie 2026

**«Lumină cinematică» în stilul Render și rame de nuc late, D-275.** Opțional: un proiect fără opțiune arată și are distinta ca înainte.
- **Camera în 3D → Decor → Ambient:** buton nou «Lumină cinematică» (`p.look.grade`): lumină mai contrastată și mai caldă, nuc mai închis, vene de travertin mai apăsate, banda LED din vitrine vizibilă (desenată retrasă), lumină pe peretele de sub corpurile suspendate, pahare și perdele translucide, priveliște de terasă în spatele peretelui vitrat.
- **Material nou** «Nuc închis 36 mm (2×18)» (culoare și format estimate, neverificate).
- Demo «Calma Materica»: vitrinele sufrageriei au carcasa de 36 mm (piesele și distinta sunt de 36 mm), scaunele au altă nuanță.

## 5.181.0 — 22 decembrie 2026

**Sufragerie «Calma Materica»: proiectul este identic cu clipul episodului 3, D-274.** Toate opțiunile sunt noi și opționale: un corp fără ele dă aceeași distinctă ca înainte.
- **Ușă din profil de aluminiu cu sticlă limpede** (Constructor, la «Telaio + vetro»: bronz închis sau negru): profil 20 mm și mâner-profil ca accesorii (estimări), ușile stau între laterale, deasupra sertarului. Balamalele rămân cele din deviz; găurirea cadrului nu se generează.
- **Portsticlă pe jumătate, cu lise festonate**, compatibilă cu sertarul de jos la ușa de aluminiu; **rafturi la cote date** și rafturi lângă portsticlă.
- **Placă de perete (alzatina)** la blat, din materialul blatului; material nou «blat din nuc masiv 40 mm».
- **Decor nou:** pahare de vin, pahare, decantor, sticle culcate, farfurii, scaun cu cadru de lemn, lustră scurtă, perdea, perete vitrat (7 limbi).
- Demo «Calma Materica»: sufrageria refăcută (vitrine 1000 mm, bufet suspendat 4 × 780 cu uși riflate și gola, blat și perete de travertin, poliță de nuc, masă de stejar).

## 5.180.0 — 21 decembrie 2026

**Mărunțișuri.** Numele panourilor de cascadă ale unui blat pot fi date în altă limbă (`wfLbl`, opțional, fără interfață): demo-urile bucătărie și bar au «waterfall L/R» în loc de «cascadă sx/dx». Fără `wfLbl` numele rămâne cel de dinainte. Demo-ul Dormitor: banca de dressing la piciorul patului (ușile ei băteau în pat). Distinta, devizul și geometria neatinse.

## 5.179.0 — 21 decembrie 2026

**Numerele pieselor în vederea 3D, D-273.** Butonul nou «Numere piese» din bara vizorului 3D desenează pe fiecare piesă numărul din lista de piese, foaia de montaj și etichete (cerc verde, ca pe foaia A3). Numerele sunt copiii grupului piesei: urmează «Vedere explodată», ușile și sertarele deschise, iar cutiile sertarelor poartă numărul frontalului. Utile la montaj: privești modelul explodat și vezi ce număr are fiecare panou, fără să cauți în foaie.
- Doar desen: nimic nu intră în piese, distinctă, deviz sau geometrie; documentele (`GL3D.capture`) rămân neutre, numerele apar numai la cerere (`o.nums`).
- `GL3D.set({nums:true})`, `GL3D.numsInfo()` pentru clipuri și teste; nume de buton în 7 limbi, Noutăți 5.179.0.
- Teste: `test/nums3d.test.js`.

## 5.178.0 — 21 decembrie 2026

**Sufragerie «Calma Materica» (episodul 3): aplicația se potrivește cu metapromptul, D-271.** Numai desen; distinta și devizul unui proiect existent nu se schimbă.
- **Uși cu ramă în camera 3D:** în «Camera în 3D» cutiile nu mai au `role`/`sub`, ci `rmRole`, deci ușile `vetro` (vitrine) și `shaker` rămâneau plăci pline, iar sticla era îngropată. `expandGlassFrames` (viewer3d.js) recunoaște acum și ușa din cameră: ramă din patru fâșii cu sticla/panoul în ea, transparentă în Render și în vederea normală; sticla rafturilor și LED-ul de sus se văd prin ea.
- **Decor: «scaun tapițat» (`chair`) și «lustră liniară» (`pendant`)**, 7 limbi; lustra are tijele până la tavanul de 2700 mm (estimare la alt tavan). 15 tipuri în catalog.
- **Masă:** picioarele cilindrice riflate au 16 caneluri, adâncime 7 % din diametru (erau 12 × 4,5 %), vizibile în Render. Cotele nu se schimbă; blatul rămâne dreptunghiul L×P în distinctă.
- **Spec lux `sufragerie-calma`:** blat stejar masiv 40 mm (`blat_stejar_40`), rama vitrinelor 45 mm (`frameW`), caneluri și pe fața sertarelor bufetului (`fluteDrawers`), 8 scaune, lustră, vază și bol pe masă, obiecte în vitrine și pe bufet (`decor`).
- Noutăți 5.178.0 în 7 limbi. Teste: `test/decor.test.js` (+1), e2e «Ușă de sticlă în cameră».

## 5.177.0 — 21 decembrie 2026

**Render și Decor mai aproape de clipuri, D-272 (etapa 3).** Numai prezentare: geometria, distinta, devizul și `deriveCarcass` neatinse; un proiect fără decor dă aceeași distinctă ca înainte.
- **Travertin cu vene ondulate** (`EBRender.travertine`, v3): vene care se unduiesc (deformare de domeniu), straturi la trei frecvențe, pori alungiți moi; variație între plăci (`variant`) și intensitate reglabilă (`look.vein` 0–2, cursor «Vene» în Ambient). Determinist, periodic.
- **Flacără de bioetanol** (`fiamma`): limbi de foc cu degrade și halou, animată (~24 fps, se oprește sub `prefers-reduced-motion`, în capturi și teste) sau statică (`look.flame` = `anim`/`still`).
- **Decor mai detaliat, tot procedural, fără biblioteci:** vază și boluri strunjite (profil rotit, `lathe`), cărți cu cotor colorat, rând de cărți (tip nou `bookrow`), ramură cu frunze, plantă cu ghiveci și frunze în spirală, perne moi, canapea cu cusături, picioare și soclu. O plasă îmbinată pe material pentru fiecare obiect.
- **Cadre:** planta și pernele din prim-plan sunt la scară mai mică; holul are un cadru mai strâns.
- **Telefon:** panoul Decor e o foaie jos, pliabilă (mică / mijlocie / mare), cu mâner tras cu degetul, care lasă 3D-ul vizibil.
- Teste: `decor.test.js`, `render.test.js` (+ vene, variante, cusătură, profiluri, flacără).

## 5.176.0 — 21 decembrie 2026

**Decor și ambient editabile, Render peste tot, D-269 (etapa 2).** Tot ce se vedea numai în clipuri e acum în aplicație, pentru orice proiect.
- **Panou «Decor»** în Constructor (`ebanist-decor.js` pur + `-ui` + `-i18n`, 7 limbi): 13 tipuri (vază, ramură în vază, cărți, bol, obiect ceramic, canapea cu 3 locuri, măsuță, covor, plantă, lampă de podea și de masă, perne, pătură), 12 culori, lipire pe raft/blat/podea, mutare pe axe cu pas (10/50/100/250 mm), rotire, scalare 0,5–1,5, duplicare, ștergere, grupuri, anulare. Date în `p.decor`; intră în backup, duplicare și sincronizare, igienizat la import (D-252).
- **Ambient** (`p.look`): tip și ton de pardoseală (spic, drept, gresie, beton, mochetă), culoare pereți și tavan, lumină de zi sau de seară, intensitate LED, partea ferestrei, LED sub rafturi, presetări «Riviera caldă», «Neutru», «Seară».
- **Render peste tot** unde apare 3D-ul: Constructor, camera 3D (chip-uri Render și Decor) și modul Client (numai stilul; «În camera ta» și fișa piesei rămân ca înainte). Alegerea se păstrează în proiect.
- Decorul nu intră în distinctă, ofertă sau geometrie: doar rânduri informative `est:1`, fără piese de tăiat; `deriveCarcass` neatins. Un proiect fără `decor`/`look` e identic cu cel de dinainte.
- Ajutor: subiect nou «Decor și ambient» în 7 limbi; Noutăți 5.176.0.
- Teste: `test/decor.test.js` (17), `test/render.test.js` (+3), blocul e2e «Decor și ambient (D-269)».

## 5.175.0 — 21 decembrie 2026

**Render mai aproape de clipuri, D-268 (etapa 1).** Același stil «Render», dar travertinul, nucul, lumina și LED-ul urmează cadrele clipurilor Veo (living, hol), măsurate pe cadre (culori medii și deviație). Numai prezentare: geometria, cotele, distinta și devizul neatinse; un corp fără opțiunile noi = ca înainte.
- **Travertin fin** (`EBRender.travertine`, v2): benzi orizontale paralele, subtile, ton bej cald, contrast ≤ 7 % din medie, pori mici rari; fără vene groase ondulate. Tile 950 mm. Determinist, periodic.
- **Nuc închis**: culoarea catalogului se trage către nucul din clip (`PALETTE.walnut`, amestec 0,85); lamelele (caneluri) primesc umbră (`receiveShadow`) și se opresc sub rostul întunecat de sub blat (dispar «dinții» negri); rostul e bronz-brun, nu negru; ocluzia de ecran mai moale în Render.
- **Catalog (D-42): atributul `visual`** (`travertine` | `walnut` | `matte` | `none`) pe materialele din `app/data/*.json`, pasat prin `matFromCatalog`/`matToCatalog`; Render îl citește înaintea regulii vechi. Materiale noi selectabile: «Stejar afumat (rif. clip)» `gen_rovere_fumo_18` și «Travertin deschis, lamele (rif. clip)» `gen_travertino_lamelle_18`; referințele vechi rămân rezolvabile. Holul din seria de clipuri folosește materialele din clip.
- **Lumină**: lumina ferestrei din stânga (SpotLight fără umbre, gradient pe pereți), vignetă ușoară la capture, LED sub corp = bandă continuă caldă pe podea (fără pete de lumini punctuale), oglindă cu reflexie neutră caldă, pernă de bancă rotunjită, din țesătură crem (`pillowGeom`).
- **LED sub fiecare raft** (`cfg.ledShelves`, Constructor → «LED sub fiecare raft»): un rând-accesoriu «Striscia LED» (rafturi × lățime interioară), banda se desenează în Render pe corpurile deschise; fără opțiune = distinta de dinainte. Bibliotecile din living o au, ca în clip.
- Teste: `test/render.test.js` (travertin v2, `visual`, catalog, `ledShelves`).

## 5.174.0 — 21 decembrie 2026

**Render fotorealist în vederea 3D, D-267.** Stil opțional «Render» în vizualizator, numai prezentare: geometria, cotele, distinta și devizul nu știu de el; stilul schematic rămâne cel implicit și neatins. Țintă: aspectul clipurilor Veo «Calma Materica» (aceeași familie vizuală, nu fotorealism perfect).
- `app/ebanist-render.js` (pur, `EBRender`, fără aleator, fără `eval`): paletă și lumini, profilul dispozitivului (`off`/`lite`/`full`), clasificarea materialelor din catalog (travertin, nuc, mat greige), texturi procedurale deterministe și repetabile: parchet de stejar în spic, travertin cu straturi și pori, tencuială.
- `viewer3d.js`, cârlige mici: materiale `renderMaterial` (travertin triplanar, nuc și mat desaturate, pereți din tencuială, LED emisiv), pardoseală în spic, tavan alb vizibil numai când camera e în cameră, lumină cheie caldă din stânga + ambient, fundal cald, LED care luminează cu adevărat (halou, lumină punctuală, reflexie pe pardoseală sub bază), muchiile ascunse, lamelele rigaturilor fără SSAO (fără moiré).
- Buton **Render** în bara vederii 3D; `GL3D.set({render:true})`, `GL3D.capture(cfg,{style:"render"})` (fără `style` un capture rămâne schematic), `GL3D.renderProfile()`, `GL3D.renderInfo()`.
- Dispozitiv slab: profil `lite` (texturi 512) sau `off` (rămâne schematicul, cu mesaj); revenire automată la schematic dacă timpul de cadru depășește 70 ms vreme îndelungată.
- Gratuit: previzualizarea pe ecran; exportul de imagine rămâne sub `proGate` existent.
- Ajutor: subiect nou «Render» în 7 limbi; intrare în Noutăți în 7 limbi; 5 chei I18N în 7 limbi.
- Instrument: `social/lux/render-still.cjs` (capturi schematic/render, cameră liberă). Teste: `test/render.test.js`, blocul e2e «Render fotorealist».

## 5.173.0 — 21 decembrie 2026

**Colecții de proiecte: proiect mare → foldere → proiectele camerelor, D-266.** Organizare nouă în lista de proiecte, pentru lucrări cu multe camere (o casă întreagă). Numai organizare: geometria, distinta, devizul și documentele unui proiect nu știu de colecție; un proiect din colecție se deschide și se calculează ca oricare altul.
- Model: două câmpuri pe proiect, `coll {id, name}` și `folder {id, name, ord}`; colecțiile și folderele rezultă din proiecte (nu există container gol: un folder rămas fără proiecte dispare). Un proiect fără câmpurile noi = ca înainte. Fiindcă stau pe proiect, supraviețuiesc singure backup-ului, restaurării, importului/exportului JSON și sincronizării (fără modificări în `EBBackup.build`/`doRestore`); `EBSanitize.project` le curăță la intrare (id simplu, nume text, folder fără colecție șters).
- `app/ebanist-collections.js` (pur, `EBColl`) + `ebanist-collections-i18n.js` (7 limbi): grupare în ordinea listei, ordinea folderelor (`ord`, ordinea turului la demo), rezumat (camere, proiecte, piese), mutare, redenumire colecție/folder, desfacere, colecție/folder nou din proiecte alese.
- Lista de proiecte: vedere arborescentă pliabilă (antet de colecție cu număr de camere și piese, foldere cu numele camerei, carduri compacte); butoane «Mută într-un folder…» pe fiecare proiect, «Colecție nouă» în bara de sus, «Folder nou», «Redenumește», «Desface colecția» pe antet. Ce a închis omul se ține local (`ebanist_coll_ui`), nu intră în backup. Proiectele fără colecție rămân ca înainte.
- **Demo nou «Calma Materica — Riviera 2027»** în «Proiecte demo»: cele 12 camere (hol, living, sufragerie, bucătărie, spălătorie, birou, bar și vinuri, dormitor, walk-in closet, baie, cameră oaspeți, terasă), fiecare în folderul ei, în ordinea turului. Un singur fișier `app/demo/calma-materica.json`, produs de `node tools/calma-build.cjs` din specificațiile `social/lux/specs/*-calma.cjs` (aceleași controale ca la demo-urile existente, instantaneu în `test/golden/calma.json`). Copiile poartă `showcase` și nu intră în limita gratuită; redeschiderea nu le dublează. Mutarea între foldere nu scoate steagul (e reorganizare, nu schimbarea exemplului); redenumirea și duplicarea îl scot, ca la orice demo.
- Duplicarea unui proiect îi păstrează folderul; ștergerea ultimului proiect dintr-un folder scoate folderul.
- Ajutor: subiect nou «Colecții» în 7 limbi; intrare în Noutăți în 7 limbi.
- Teste: `test/collections.test.js`, `showcase.test.js` actualizat (4 demo-uri), blocul e2e «Colecții».
## 5.172.0 — 21 decembrie 2026

**Peretele media din living = peretele media din Ebanist, D-265.** Clipurile episodului 2 arată un panou de travertin cu televizor pe perete și un șemineu pe bioetanol într-o nișă; ele nu existau în aplicație. Acum există, opționale (fără câmpurile noi distinta e cea de dinainte, amprentă în `media.test.js`).
- `ebanist-media.js` (pur, `EBMedia`): `tv` (diagonală 32–86 inch, 16:9, centrat, `tvY` de la fața de jos a corpului, implicit 600) și `fireplace` (+ `fireW` 600–2000, implicit 1300; `fireH` 200–600, implicit 330): nișa e golul lăsat între fronturile unui corp `standard` cu cote absolute (D-56); în ea se pun căptușeala de bronz (3 plăci), arzătorul și flacăra. Rânduri-accesoriu «Televisore a muro», «Caminetto a bioetanolo», «Rivestimento nicchia camino» cu `est:1`, fără găuri, `verificat:false`; ce nu are loc = avertisment `mediaUnsupported` (`range`, `overlap`, `nofront`, `noback`, `blocked`, `shallow`), nu piesă mutată. Televizorul e decor de proiectare; arzătorul și distanțele de siguranță se verifică cu aparatul real.
- Constructor: 5 câmpuri (televizor, înălțime TV, șemineu, lățime și înălțime nișă), 15 chei I18N în 7 limbi, `EL_I18N`/`ACC_I18N`, schema AI. Intrare în Noutăți în 7 limbi.
- `viewer3d.js`: materiale noi `__tv` (sticlă neagră) și `__flame` (emisivă, schematic); căptușeala în bronz.
- Catalog: mâner profil îngropat bronz închis 300 mm (`gen_edgerec300_bronze`, finisaj `__bronzedk`, est), cel din clipul A. Materiale noi, culori eșantionate din cadrele clipului A (est): `gen_noce_scuro_18` (#5F4331), `gen_sand_greige_18` (#B3A894), `gen_travertino_pannello_18` (#CBBBA0, grană piatră) și blatul `blat_travertin_warm_45` (#D8CEBC, 45 mm).
- `reveal` 10–40 mm (EBMedia): bandă închisă pe muchia de sus a fronturilor de sus (rostul întunecat de sub blat din clipul C), fără rând în distinctă; `nofront`/`range` = avertisment.
- Specificația `living-calma` refăcută după clipurile Veo: peretele media are 5300 mm (dulap 1000 + bibliotecă 700 + panou 1900 + bibliotecă 700 + dulap 1000), baza 6 × 883, blat travertin 45 mm, LED sub bază, mâner bronz pe dulapurile înalte, panoul de travertin cu nișă și TV de 58". Neacoperit: halou luminos în spatele panoului, LED sub fiecare raft în biblioteci (modelul are o bandă sub tavan), venele travertinului ca textură în 3D, parchetul în spic și pereții camerei. Clipul B contrazice clipul A (dulapul stâng până în pardoseală); modelul urmează A + C.
- Teste: `test/media.test.js`.

---

## 5.171.1 — 21 decembrie 2026

Textele de ajutor de la «Detalii de hol» și «Rigaturi pe ușă» nu mai citează în română/engleză/franceză/germană/poloneză/spaniolă numele italienești ale rândurilor din distinctă («Gancio appendiabiti», «Rigatura anta»), ci numele tradus din fiecare limbă. Italiana rămâne neschimbată.

## 5.171.0 — 21 decembrie 2026

**Holul din video = holul din Ebanist, D-264.** Mobila din Setul 8 (hol) trebuie să fie ca în imaginea de referință; ce lipsea din model s-a adăugat, fiecare cu test. Toate sunt opționale: fără câmpurile noi distinta e cea de dinainte (amprentă în `hall.test.js`).
- `ebanist-hall.js` (pur, `EBHall`): `hooks`/`hookY` (cârlige de haine, rând «Gancio appendiabiti», cutii de bronz pe spate), `fluteBack` (spate rigat, rând de lucrare + `flb` pentru 3D), `fluteDrawers` (rigaturi pe fața sertarelor, cu `flute`), `mirrorFrame` (ramă de bronz pe ușa-oglindă: 2 rânduri de bare pe ușă, 6–60 mm). Ce nu are loc = avertisment `hallUnsupported`, nu piesă mutată. Dimensiunile cârligelor și ale ramei sunt `est`.
- Pernă pe raft de șezut într-un corp înalt: `cushionY` (cota feței raftului); fără `cushionY` perna rămâne pe corpuri joase (D-261).
- `ebanist-ops.js`: `ledAt` (banda LED sub raftul de la acea cotă, nu sub tavan) și `ledRuns [{on:"under"}]` (lumina de sub un corp suspendat).
- Blat: `edgeMitre` `front`|`all` pune `bevel` 45° în rândul blatului (dată, 3D rămâne placa dreaptă); materiale noi `blat_travertin_45` (travertin honed 45 mm, #EAE4DA, fără cant) și `specchio_6` (oglindă 6 mm); mâner îngropat vertical `gen_edgerec1000_bronze` (est).
- `viewer3d.js`/`index.html`: rigarea e a corpului din cameră (`rmFl`), nu a camerei; `flute:0` rămâne plat și în modul lux; rigaturi și pe sertare și pe spate; cârligele și rama în bronz; cuscino în cameră în material textil.
- Constructor: câmpuri pentru cârlige, înălțime, spate rigat, rigaturi pe sertare, ramă oglindă; 15 chei I18N în 7 limbi, `EL_I18N`/`ACC_I18N`, schema AI. Intrare în Noutăți în 7 limbi.
- Specificația `hol-calma` refăcută după imagine (0 abateri blocante). Neacoperit: clapetele basculante ale pantofarului (apar ca sertare extractibile), mitra desenată în 3D.
- Teste: `test/hall.test.js` (12), `edgerec.test.js` actualizat.

---

## 5.170.0 — 20 decembrie 2026

**Rigaturi pe uși în Constructor, D-263.** Pe un corp `standard`, formularul are acum «Rigaturi pe ușă (frezate)» (Fără / Cu rigaturi pe uși) cu lățimea canalului (3–40 mm, implicit 12) și pasul (canal + 4 … 200 mm, implicit 30). Aceleași câmpuri `flute`/`fluteW`/`fluteP` ca din «Din poză» (D-227), deci distinta rămâne cea de dinainte: rândul de lucrare «Rigatura anta (n×w/pas)», cota ușii neatinsă.
- `viewer3d.js`: cu `cfg.flute` ușile pline se desenează cu lamele (semi-cilindri, rază = (pas − canal)/2, la fiecare pas) și fără modul lux; semnătura modelului include rigaturile ca pieselor să se refacă la schimbare. Fără `cfg.flute`, modul lux rămâne 22 / 11 mm, neschimbat.
- `index.html`: `fluteFromForm` (limite ca în `addFlute`), rând + câmpuri de dimensiuni, 6 chei I18N în 7 limbi. Intrare în Noutăți în 7 limbi.
- Teste: blocul e2e «Rigaturi pe uși din Constructor» (formular, limite, distinta identică fără flute, 3D determinist).

---

## 5.169.0 — 20 decembrie 2026

**Cameră de plimbare în vizualizatorul 3D, D-262.** Pentru vizita ghidată a casei: `GL3D.capture(cfg, {cam:{eye:[x,y,z], target:[x,y,z], fov}})` (mm) și `GL3D.setCam(cam | null)` pun camera într-un punct, cu ținta și câmpul vizual date, în loc de orbită. Nu se schimbă nimic din ce vede utilizatorul: fără `cam` orbita e cea de dinainte (aceeași imagine, pixel cu pixel, verificată pe 5.168.0).
- `ebanist-walkcam.js` (pur, `EBWalkCam`): `validate` (taste `{t, eye, target, fov}` strict crescătoare în `t`, fov 20–110, `eye` ≠ `target` cu cel puțin 1 mm, fără NaN), `sample(keys, t)` (traseu Catmull-Rom cu tangente pentru pași inegali, sau `smoothstep` / `linear`, pe segment prin `ease` sau global; fov cu smoothstep), `frames(keys, fps)`, `matView` / `matProj` / `project` (coloană-major), `toViewer(cam)` (fără `cam` → `null` = orbita; `cam` invalid → eroare, nu cădere tăcută pe orbită). Determinist, fără `eval`, fără timp real.
- `viewer3d.js`: `stepCamera` are o singură ramură nouă, `if (R.walk) return stepWalk()`; formula orbitei e neatinsă. `capture()` fără `cam` rămâne pe orbită (chiar dacă `setCam` e activ) și reface starea și fov-ul de bază (34°) la sfârșit. Planurile de tăiere ale camerei de plimbare: 30 mm … 200 m (convenție).
- Fără text nou în interfață, deci fără chei I18N și fără intrare în Noutăți. Teste: `cd test && node --test walkcam.test.js` + blocul e2e «Cameră de plimbare».

---

## 5.168.0 — 20 decembrie 2026

**Pernă tapițată pe bancă, D-261.** `cfg.cushion` = 1 pe un corp `standard` jos (≤ 600 mm, pe pardoseală, fără pantă): rând-accesoriu «Cuscino imbottito» (L × 70 × P, bouclé, `est`) și o cutie 3D așezată pe corp. Pentru Setul 6 (bancă tapițată).
- `ebanist-cushion.js` (pur, `EBCushion`): `check` (motivul pentru care perna nu se pune: `type` | `hang` | `slope` | `high`), `row`, `box`. `addCushion` în `buildModule` (index.html).
- Perna **nu se taie din placă**, nu are cant, nu are preț în catalog (se comandă la tapițer) și **nu atinge** piesele corpului, închiderea, găurirea, devizul. În 3D e o cutie fără rând de piesă (`kind:"m"`, rol `cuscino`, pk 9100, ca aparatele din nișe), de la H la H + 70, deci nu se suprapune cu nimic; viewerul o desenează cu material de țesătură (`__fabric`). Ops o ignoră (nu e rol de panou).
- Un corp nepotrivit (alt tip decât `standard`, suspendat, cu pantă, mai înalt de 600 mm) **nu primește pernă**: avertisment `cushionUnsupported`, nicio cotă mutată. Cele 70 mm și limita de 600 mm sunt convenții (`est`), nu din sursă.
- Fără `cushion` distinta e cea de dinainte (hash pe cinci configurații, calculat pe 5.167.0).
- Texte în 7 limbi (`I18N`, `EL_I18N`, `ACC_I18N`, schema AI, Noutăți). Test: `node --test cushion.test.js`.

---

## 5.167.0 — 20 decembrie 2026

**Masă cu colțuri rotunjite și picioare cilindrice, D-260.** Pe `type:"tavolo"` (D-52/D-119): `cfg.tableR` (rază colțuri, mm, 0 … jumătatea laturii mici) și `cfg.legShape` = `round` | `fluted` cu `cfg.legD` (Ø picior, 40–120, implicit 70). Pentru Setul 5 (masă 2600×1100×750, r = 150).
- `ebanist-table.js` (pur, `EBTable`): `fit` (raza maximă = min(L, P)/2; cu picioarele la 60 mm de margine, picioarele trebuie să rămână în blat), `topPoly` (contur cu arce, 10 segmente/colț), `legPoly` (cerc, 24 de laturi; riflat 96 cu caneluri, număr și adâncime = **estimări de vizualizare**, `est`).
- **Distinta nu se schimbă:** blatul rămâne piesa dreptunghiulară L×P (planul de tăiere folosește dreptunghiul circumscris), raza e un rând-accesoriu «Raggio angoli» (R×R, 4 buc.) ca notă; rotunjirea se face după tăiere. Piciorul cilindric = rând-accesoriu «Gamba cilindrica» / «Gamba cilindrica riflata» (lemn masiv, înălțime = H − grosimea blatului, Ø); poziția picioarelor (60 mm de margine) neschimbată; scaunul de feronerie al picioarelor pătrate nu e remodelat pentru picior rotund.
- 3D: cutia blatului primește contur poligonal (`pc`) cu `rr`, picioarele contur circular; viewerul le desenează ca prisme. În `ebanist-ops.js` `rr` ține piesa **dreaptă** (nu `curved`) și ridică nota `opsTableRoundNote` (nicio operație).
- Raza prea mare sau picioare care ies din blat = **eroare** cu maximul (nu piesă mutată), tradusă prin `AU_PATS`. Cu `tableExt` raza se ignoră cu avertisment `wTableRoundUnsup_ext` (blatul în două jumătăți rămâne drept).
- Fără câmpurile noi distinta e cea de dinainte (hash pe patru configurații, calculat pe 5.166.0).
- Texte în 7 limbi (`I18N`, `EL_I18N`, `ACC_I18N`, schema AI, Noutăți). Test: `node --test table.test.js`.

---

## 5.166.0 — 20 decembrie 2026

**Blat cu laterale în cascadă (waterfall) și surplus pentru scaune, D-259.** În cardul «Blat» din Releveu: «Cascadă (laterale verticale)» (`wt.waterfall` = `sx` | `dx` | `both`) și «Surplus pentru scaune (mm)» (`wt.overhang`, latura `wt.overhangSide` = `back` implicit | `front`). Pentru Setul 4 (bucătărie cu insulă, blat de travertin).
- `ebanist-worktop.js` (pur): la capătul liber al lanțului de blat (`sx` = începutul primului segment, `dx` = sfârșitul ultimului) un panou vertical de aceeași grosime, mitrat la 45° cu placa, de la pardoseală. Panoul stă **în afara corpului**: placa se lungește cu grosimea lui (fața exterioară a panoului în plan cu capătul plăcii); nu are loc pe perete = **eroare** cu cotele, nu piesă mutată. Capătul cu cascadă nu are cant.
- Surplusul: în spate mută începutul plăcii spre perete și adâncește placa (nu are loc = eroare), în față adâncește placa; peste `WORKTOP_DEFAULTS.overhang.max` = 300 mm (**estimare**, `verificat:false`) = avertisment «fără console». Cu oricare din ele blatul ține cont de distanța corpului față de perete (insulă): segmentul poartă `off`, adâncimea nu mai include acea distanță.
- Distinta: panoul = rând «Blat cascadă» (rol `blat`, lungime = înălțimea corpului + grosimea plăcii, adică muchia lungă a mitrei, adâncimea plăcii, `bevel:{top:45}`), placa își poartă `bevel:{start|end:45}` ca date, fără să-și schimbe cotele. Grosimea vine din materialul blatului (D-41).
- 3D: panoul = o cutie de la pardoseală până sub placă, grosimea pe x (mitra nu se desenează). Găurire: **nu se generează**; avertisment `opsWaterfallNoDrill`.
- Fără `waterfall`/`overhang` rezultatul funcției și piesele blatului sunt cele de dinainte (hash pe șase intrări, calculat pe 5.165.0); blatul existent rămâne «la zi» (amprenta nu se schimbă).
- Texte în 7 limbi (`ebanist-kitchen-i18n.js`, `I18N`, `EL_I18N`, Noutăți).
- Test: `node --test waterfall.test.js`.

---

## 5.165.0 — 20 decembrie 2026

**Rafturi de sticlă în vitrine, D-258.** În dialogul corpului, la ușile ramă + sticlă (`front:"vetro"`), «Rafturi din sticlă» (`cfg.shelfMat` = `vetro_chiaro_8` | `vetro_fume_8`): aceleași rafturi, la **aceleași înălțimi**, devin sticlă pe pini.
- Catalog: `app/data/materials-glass.json` primește două sticle securizate de 8 mm (clară, fumurie; `uso:"ripiano"`, fără cant, fără preț — se completează de la sticlar). **Grosimea vine din catalog** (3D și rând), nu din cod.
- `app/ebanist-glassshelf.js` (pur): id-urile permise, regulile de aplicare, lățimea = ca la raftul mobil (`floor(secW − joc)`), adâncimea = adâncimea utilă − 3 mm (**estimare**), 4 pini pe raft (Ø5 × 16, **estimare**).
- Distinta: rând-accesoriu «Ripiano vetro» (comandat la sticlar, fără cant, fără `sp`, nu intră în m² de panouri) și «Reggipiano ripiano vetro» (4 pe raft, accesoriu). Fără `shelfMat` distinta e identică cu cea de dinainte (hash pe cinci configurații, la fel ca la portsticlă).
- Nu se aplică (avertisment `shelfGlassUnsupported`, rafturile rămân din panou): alt front decât `vetro`, alt tip decât `standard`, rafturi fixe (sticla stă pe pini), rafturi înclinate, pereți înclinați, cote absolute, sticlă lipsă din catalog. Un id necunoscut se ignoră.
- 3D: cutii semitransparente «g» (rol `ripiano_vetro`) de grosimea din catalog; închiderea și invarianții trec.
- Găurire: **nu se generează** (nici pentru sticlă, nici găurile pinilor în laterale — cotele nu sunt din sursă); avertisment `opsGlassNoDrill`; nu se numără `reggipiano`.
- `CFG_CARRY`, schema AI (enum), `EL_I18N` și `ACC_I18N` (6 limbi), 7 limbi în `I18N`; `ebanist-glassshelf.js` în `sw.js`.
- Test: `node --test glassshelf.test.js`.

---

## 5.164.7 — 20 decembrie 2026

**Portsticlă / rastel de vin, D-257.** În dialogul corpului, «Portsticlă: coloane» și «Portsticlă: rânduri» (câmpuri `cfg.wineCols`, `cfg.wineRows`; ambele > 0): jos în interior, pe toată lățimea secțiunii, o grilă de celule pentru sticle culcate; rafturile `cfg.shelves` stau deasupra ei. Pentru Setul 5 (sufragerie), corpul B04.
- `app/ebanist-wine.js` (pur): celulă = diametrul sticlei 80 mm + joc 4 mm (**estimări**, `BOTTLE_D`, `JOC`), separator orizontal deasupra fiecărui rând, `(cols − 1) · rows` despărțitoare verticale; pozițiile sunt relative (de la baza interioară și fața stângă), grosimea e a materialului rafturilor (D-41).
- Distinta: rânduri «Separatore portabottiglie» (rol nou `portabottiglie_o`) și «Divisorio portabottiglie» (`portabottiglie_v`), panouri cu cant pe muchia din față (`1L`); intră în numărul de piese. Fără `wineCols`/`wineRows` distinta e identică cu cea de dinainte (hash pe cinci configurații).
- O grilă care nu încape (lățime, înălțime sau adâncime sub 250 mm, **estimare**) = **eroare** cu cotele necesare, nu piesă mutată. Alt tip decât `standard`, pereți înclinați, bară de umerașe, cote absolute, tavan înclinat, mai multe secțiuni sau sertare în corp: avertisment `wineRackUnsupported`, portsticla se ignoră.
- 3D: o cutie pe piesă (pk propriu), cotele cutiilor = ale rândurilor.
- Găurire: **nu se generează** (îmbinarea nu e verificată); avertisment `opsWineNoDrill`, piesele rămân în listă.
- `CFG_CARRY`, schema AI, `EL_I18N` (6 limbi), 7 limbi în `I18N`, mesajele de eroare în `AU_PATS`; `ebanist-wine.js` în `sw.js`.
- Test: `node --test wine.test.js`.

---

## 5.164.6 — 20 decembrie 2026

**Raft înclinat (scarpieră), D-256.** În dialogul corpului, «Raft înclinat (°)» (0 = rafturi drepte, 5–30°) și «Opritor (mm)» (0–60, implicit 25): marginea din față a rafturilor e mai joasă, cu un opritor în față.
- `app/ebanist-tilt.js` (pur): adâncimea pe pantă = d / cos θ, ridicarea = d · tan θ, pasul minim = ridicare + 60 mm (**estimare**, `TILT_MIN_CLEAR`), cele patru colțuri în planul (y, z).
- Distinta: rânduri «Ripiano inclinato» (lățimea poliței drepte, `larg` = panta, fixe), «Fermo ripiano inclinato» (opritor, accesoriu) și «Listello di sostegno» (2 liste 20 × 20 pe raft, accesoriu, **estimare**). Rafturile se numără ca panouri, opritorul și listele ca accesorii; fără `shelfTilt` distinta e identică cu cea de dinainte.
- Un pas sub minim dă avertisment (`shelfTiltClear`), nimic nu se mută; un corp prea scund pierde rafturile cu `shMissing`. Pereți înclinați, bară de umerașe, cote absolute, tavan înclinat sau alt tip decât `standard`: avertisment `shelfTiltUnsupported`, rafturile rămân drepte.
- Închidere: regulă nouă **I6t** (`larg · cos θ` = adâncimea poliței, ±1 mm); rafturile înclinate ies din I6/I7.
- 3D: cutia rafturilor poartă `tilt` + profilul `vp` (aceeași prismă ca ușa de pantă, D-86); lista și opritorul au același `pk` cu raftul.
- Găurire: **nu se generează** găuri pentru rafturile înclinate (suporții nu sunt verificați); avertisment `opsTiltNoDrill`; nu se numără `reggipiano`.
- Câmpuri noi în `CFG_CARRY`, în schema AI și în `EL_I18N` (6 limbi); 7 limbi în `I18N`.
- Test: `node --test tilt.test.js`.

---

## 5.164.5 — pagini de serie (D-262)

- `ebanist.com/<limbă>/serie/atelier` și `/serie/calma-materica` (7 limbi): video, trei puncte și un buton care deschide proiectul-exemplu fără cont.
- Aplicația acceptă `?demo=kitchen|living|bedroom`; copia nu atinge proiectele utilizatorului și nu intră în limita gratuită.

## 5.164.4 — 22 decembrie 2026

**Sursa clipului ajunge până în aplicație (D-262).** Cine vine pe site dintr-un link cu `utm_source` (ex. `?utm_source=tiktok&utm_campaign=bio`) păstrează sursa și campania pe butoanele către aplicație, în loc de `site`. Fără parametru, linkurile rămân `utm_source=site`. Nu se scrie niciun cookie.

---

## 5.164.3 — 22 decembrie 2026

**Retenția, măsurată fără identificator (D-262; fără schimbări vizibile).** Pâlnia anonimă primește `first_open` (prima deschidere a dispozitivului) și `ret_d1`/`ret_d7`/`ret_d30` (prima întoarcere după cel puțin 1, 7, 30 de zile, o singură dată fiecare). Data primei deschideri stă numai în dispozitiv; nu pleacă niciun id persistent. Dispozitivele care aveau deja proiecte nu se numără ca prime deschideri. Rezumatul serverului are `retention` pe sursă, cu procentele de întoarcere. Respectă «Statistici anonime».
- Test: `cd test && node --test funnel.test.mjs`.

---

## 5.164.2 — 22 decembrie 2026

**Linkuri cu sursă în ce iese din aplicație (D-262).**
- **Filigranul documentelor gratuite** e acum un link real: «ebanist.com — versiune gratuită» deschide `ebanist.com` cu `utm_source=doc`, deci rămâne apăsabil în PDF-ul salvat din browser. Textul tipărit nu se schimbă.
- **JPG-ul «În camera ta»** primește, numai în versiunea gratuită, o semnătură discretă «ebanist.com» în colțul din dreapta jos. Pro: imagine curată, ca până acum.
- **Invitația la proiect partajat** adaugă pe rândul al doilea linkul de instalare (`ebanist.com/app/`, cu sursă), ca persoana invitată să poată deschide aplicația direct.
- Pentru cei care deschid linkurile, sursa intră în pâlnia anonimă (`src`, D-262).

---

## 5.164.1 — 22 decembrie 2026

**Invitație de evaluare după un proiect terminat (D-259).** Când regulile din 5.163.1 spun că e momentul, aplicația arată un card mic, nu dialogul Google direct: «Proiect terminat. Mulțumim că folosești Ebanist!» + «Evaluează» / «Nu acum».
- «Evaluează» deschide pagina aplicației în Play (`rateStore`, sigur; dialogul Google are cotă și poate să nu apară); «Nu acum» închide. Se închide singur după 45 s. Cererea se numără la afișare, deci nu revine înainte de 30 de zile.
- Aceeași invitație pentru toți: fără «îți place?», fără recompensă (politica Play). Textele în 7 limbi.
- Eveniment nou în pâlnie: `rv_yes` (clientul și serverul). Se compară cu `rv_ask`.
- Test: `node --test review.test.js funnel.test.mjs`.

---

## 5.164.0 — 22 decembrie 2026

**Măsurare pentru creștere (D-262; fără schimbări vizibile pentru utilizator).** Pâlnia anonimă (D-104) primește trei evenimente noi, o singură dată pe dispozitiv: `first_project` (primul proiect creat, importat sau din CSV), `first_3d` (primul 3D afișat) și `first_doc` (primul document tipărit). `open` și acestea poartă acum `src`, categoria primei vizite, din `utm_source` (direct, tiktok, instagram, youtube, facebook, site, play, app, other), ținută minte la prima vizită; nu pleacă adresa, parametrii sau vreun id. Rezumatul serverului are `bySrc`. Butoanele site-ului către aplicație poartă `utm_source=site`.
- Respectă «Statistici anonime» din Setări și nu trimite din modul atelier sau din browsere automate.
- Test: `cd test && node --test funnel.test.mjs`.

---

## Site — 21 decembrie 2026 (fără versiune nouă de aplicație, D-257)

**Instagram și Facebook pe site, trei articole noi în blog, poze în blog și pe prima pagină.**
- Butoane Instagram (`@ebanistapp`) și Facebook în antet (de la 700 px în sus), în hero, în secțiunea de social și în subsolul fiecărei pagini; `INSTAGRAM_URL`/`FACEBOOK_URL` în `site.config.json`, `sameAs` în datele structurate.
- Articole noi (în toate cele 7 limbi): «Noutăți în Ebanist: 21 noiembrie – 21 decembrie 2026» (cu animația fișei de montaj), «Mobilier de baie: bază, oglindă, coloană», «Proiectează mobilă dintr-o poză, cu AI-ul tău». Ghidurile pot avea acum poză sau videoclip (`cover`, `video`) și apar cu miniatură în blog.
- Prima pagină: secțiune nouă «Din blog» cu ultimele trei articole.
- Secțiune «În acțiune» pe prima pagină, cu trei clipuri din repo (episodul 1 «Ebanist de la zero», fișa de montaj, bucătăria), fără clipuri generate.
- Test: `cd test && node run.js` (pagina comisă la zi).

---

## 5.163.1 — 21 decembrie 2026

**Cererea de recenzie în Google Play vine mai devreme (D-258) și pagina din Play primește capturi de tabletă.** Pe Play: 3 cereri de recenzie și zero recenzii, pentru că cei mai mulți utilizatori deschid aplicația o singură dată.
- Regulile din `ebanist-review.js`: cel puțin 30 de minute de la prima pornire (nu o zi), 1 sesiune (nu 2), **2 momente bune** (nu 1), 30 de zile între cereri (nu 45), cel mult 5 în viață (nu 4). Niciodată după ecranul Pro în aceeași sesiune.
- Dacă momentul pică când o foaie e deschisă sau aplicația e în fundal, cererea se reîncearcă la 20 s, de cel mult 6 ori (înainte se pierdea).
- Pagina Play: capturi de tabletă 7" și 10" (5 ecrane, 1920×1200, `TABLET=1 node android/tools/store-capture.cjs`), descrierile încep cu «gratuit, fără limită de timp», listare nouă `es-419` (America Latină).
- Fără intrare în Noutăți: nu schimbă ce vede utilizatorul, ci când e rugat să evalueze.
- Test: `node --test review.test.js play-listing.test.mjs`.

---

## 5.163.0 — 21 decembrie 2026

**Conectare cu Google și Apple (D-256).** În foaia Cont, deasupra emailului și parolei, apar «Continuă cu Google» și «Continuă cu Apple».
- Butoanele se arată **numai pentru furnizorii activați în Supabase** (aplicația citește `/auth/v1/settings`): până se activează, nu se vede nimic nou, fără erori. Offline rămân emailul și parola.
- Același email confirmat = același cont Supabase, deci aceleași proiecte; `/api/pro-account` leagă Pro după adresa confirmată, ca până acum. Apple cu «ascunde emailul» dă o adresă `privaterelay`: un mesaj o dată pe dispozitiv spune că Pro plătit pe site nu se leagă singur.
- Android: WebView-ul nu poate arăta paginile Google (`disallowed_useragent`); linkul iese în browser (`shouldOverrideUrlLoading`, neschimbat) și întoarcerea pe `ebanist.com/app/` redeschide aplicația prin App Link. Nu cere `.aab` nou.
- Modul nou `app/ebanist-auth.js` (pur, în service worker); texte în `AUTH_I18N`, 7 limbi; intrare în Noutăți.
- Test: `node --test auth.test.js`.

---

## 5.162.1 — 20 decembrie 2026

**Contorul de feronerie nu mai numără proiectele demo (D-255).** Numai telemetrie, nimic nou pentru utilizator.
- `hwUseReport` ocolește proiectele `demo` / `showcase` (exemplul de pornire și demo-urile din galerie): ele aduceau aceleași articole (Hettich, LED Häfele/Emuca, mecanismul Blum cu Servo) în sute de sesiuni, fără ca cineva să fi proiectat ceva.
- Test: `node --test funnel.test.mjs`.

---

## 5.162.0 — 19 decembrie 2026

**Audit traduceri: nume rămase în română în toate limbile (D-254).**
- Conectorii Festool KV D8/50 și MSV D8/25 și glisiera Hettich Actro 5D aveau în nume cuvinte românești („colț, conector DOMINO”, „sertar din lemn”) în toate cele 7 limbi; acum numele urmează limba aplicației.
- „Panou de completare” (piesă scrisă în cod, fără intrare în `EL_I18N`) e tradus în 6 limbi; cheia din proiectele existente rămâne neschimbată.
- Numele Grass Nova Pro nu mai conține „și” românesc.
- **Test nou (e2e):** fiecare nume de piesă din `add("…")` are intrare în `EL_I18N` în toate limbile.

## 5.161.1 — 19 decembrie 2026 (include 5.159.2–5.159.9, audit UI/UX)

**Audit A-01, B-01 (bifa), C-02, C-03.** Pe ecran îngust (≤ 600 px) foaia Pro pune butoanele de cumpărare imediat după text (era la ~2,2 ecrane sub margine; acum la ~410 px pe 360×640). Tema întunecată: `--faint` #7b8573 → #8d9784 (≥ 4,5:1). Textele de avertisment folosesc `--warn-t` (#8a5a00 pe light, auriul pe dark; era 2,0:1 pe alb). Bifa piesei făcute are zonă de atingere de 44 px (ținta vizuală rămâne 26 px).

## Server — 19 decembrie 2026 (scanare de secrete, fără versiune nouă de aplicație)

**Scanare de secrete în tot istoricul (D-250).** `gitleaks.yml` rulează la fiecare push pe `main`, la PR și săptămânal; `.gitleaks.toml` exclude fixture-urile din `test/`, cheia publică de verificare a licenței și cheia publicabilă Supabase. Repo-ul e public, deci un secret scăpat aici ar fi public. O scanare locală a istoricului după șabloane (`sk_live_`, `whsec_`, chei private PEM, `service_role`, `AKIA…`) n-a găsit decât texte de test și placeholdere. GitHub secret scanning + push protection nu se pot porni din sesiune (setări de repo blocate de proxy): le pornește Liviu din Settings → Code security.

## 5.161.0 — 19 decembrie 2026 (ștergerea contului, D-249)

**Utilizatorul își poate șterge singur contul.** Buton nou „Șterge contul” în foaia Cont (7 limbi, cu confirmare). Funcția `delete_my_account()` din Supabase (SECURITY DEFINER, doar `authenticated`) șterge datele din cloud ale utilizatorului curent și contul; fără cheie de serviciu în Netlify. Înainte, ștergerea unui utilizator cu proiecte ar fi eșuat din cauza cheilor străine NO ACTION/RESTRICT, iar singura cale era un e-mail către noi. Proiectele create de el se șterg (cu membri, revizii, comentarii, invitații); atelierele lui se șterg numai dacă nu au alți membri (altfel eroarea `atelier-has-members`, nimic nu se șterge); ce a făcut în proiectele altora (comentarii, invitații) se șterge, `added_by` trece pe membrul adăugat. Datele de pe dispozitiv rămân; abonamentul Pro nu se atinge. Pagina `/stergere-cont.html` menționează calea din aplicație. Migrația `20261219_delete_my_account.sql` e aplicată în producție. Teste: `delete-account.test.mjs` (Postgres local cu aceleași chei străine ca în producție).

## 5.160.0 — 18 decembrie 2026 (jeton de licență, faza b)

**Aplicația verifică jetonul semnat al licenței (D-248, faza b din trei).** La activare și la reverificare, licența Stripe păstrează `token` din `/api/pro`, iar aplicația îi verifică semnătura (ES256, WebCrypto, cheia publică din `config/license-keys.js`) și scrie rezultatul în `lic.tok` (`valid`/`expired`/`invalid`/`unknown-kid`/`none`). **Doar înregistrează: nimeni nu e refuzat**, `proFrom()` nu citește jetonul, nimic nu se schimbă pentru utilizatori; verificarea e asincronă și orice eroare se ignoră. Play (`kind:"play"`) rămâne neatins. Faza c (aplicarea) vine abia după ce vedem că jetoanele ajung peste tot. Teste: `license-token.test.mjs` (valid, expirat, payload falsificat, altă cheie, `kid` necunoscut, gunoi; licență cu jeton invalid rămâne Pro).

## Server — 18 decembrie 2026 (jeton de licență, faza a, fără versiune nouă de aplicație)

**Jeton de licență semnat de server (D-248, faza a din trei).** `/api/pro` adaugă, la un răspuns „activ”, câmpul `token` (ECDSA P-256, valabil min(30 de zile, sfârșitul perioadei plătite + 14 zile); conține un hash al codului, nu codul). **Aplicația îl ignoră încă**: nimic nu se schimbă pentru utilizatori, iar fără cheia din Netlify răspunsul e exact cel de dinainte. Cheia privată: `LICENSE_SIGNING_KEY` (Netlify, secret); cea publică: `app/config/license-keys.js`. Teste: `license-token.test.mjs` (verificare cu WebCrypto, falsificare, expirare, fără jeton la stări ne-active).

## Server — 18 decembrie 2026 (monitorizare, fără versiune nouă de aplicație)

**Monitorizare de disponibilitate cu alertă (D-247).** `uptime.yml` verifică din ~10 în ~10 minute site-ul, aplicația, `/sw.js`, funcțiile `/api/pro`, `/api/pro-account`, `/api/ai`, `/api/funnel`, Supabase (auth și API/bază) și certificatul TLS (alertă cu 14 zile înainte). Numai GET, numai adrese publice, fără secrete. La cădere deschide un Issue cu eticheta `uptime`; la revenire îl închide singur. Script: `tools/uptime-check.sh`.

## Server — 18 decembrie 2026 (securitatea codului, fără versiune nouă de aplicație)

**CodeQL, `npm audit` și Dependabot (D-246).** `codeql.yml` (JavaScript, inclusiv scripturile din `app/index.html`, plus workflow-urile; `security-extended`; la push pe `main`, la PR și luni), `audit.yml` (`npm audit --audit-level=high` pe rădăcină și pe `test/`; la schimbare de lockfile, la PR și luni), `dependabot.yml` (săptămânal, max 3 PR-uri pe ecosistem). Rădăcina are acum `package-lock.json`: fără el audit nu rula, iar Netlify instala versiuni nefixate. Audit local: 0 vulnerabilități în ambele pachete.

## Server — 18 decembrie 2026 (Supabase, fără versiune nouă de aplicație)

**Performanță RLS și indexuri (D-244).** Migrația `20261218_rls_performance.sql`, aplicată în producție: `auth.uid()` evaluat o dată pe interogare, politicile numai pentru `authenticated`, 16 indexuri pe chei străine. Nimeni nu vede sau scrie altceva decât înainte; `share-rls.test.mjs` rulează și cu ea.

## Server — 18 decembrie 2026 (fără versiune nouă de aplicație)

**Limite de cereri pe funcțiile Netlify (D-243).** Nimic nu se schimbă pentru cine folosește aplicația normal.
- **`/api/ai`:** 120 cereri/oră pe IP (înainte de verificarea licenței, ca un cod inventat să nu poată bate Stripe), 60/oră și 300/zi pe cod Pro, plafon global 3000/zi (peste el, răspuns 503 «busy»: factura Anthropic nu mai crește). Valorile se schimbă din Netlify: `AI_PER_IP_HOUR`, `AI_PER_CODE_HOUR`, `AI_PER_CODE_DAY`, `AI_GLOBAL_DAY`.
- **`/api/funnel` (POST):** 120 evenimente/oră pe IP (`FUNNEL_PER_IP_HOUR`). **`/ar` (upload):** 20/oră pe IP, 5000/zi în total.
- `netlify/functions/_limit.js`: numărătoare în memoria instanței **și** în Netlify Blobs; dacă Blobs cade, rămâne cea din memorie. Cheile sunt hash-uri, nu IP-uri sau coduri în clar.
- Teste: `limit.test.mjs` (nou) și 4 cazuri în `ai-proxy.test.mjs`.

## 5.159.8 — 19 decembrie 2026

**Audit F-06: foaia piesei A4/A3.** Notele de jos (verificare găurire, dimensiuni) se rup pe rânduri în loc să fie tăiate cu «…»; scara stă în titlul vederii («Față 5 · 1:15»), nu peste lanțul de cote; numele operațiilor au mai mult loc. `audit-a3`: 1506 foi, 0 abateri.

## 5.159.7 — 19 decembrie 2026

**Audit F-04 și F-08: numerotare și paginare.**
- **Fișa de montaj** are o coloană «Etich.» cu numărul etichetei fiecărei piese (`#012`, sau `#010–011` pentru mai multe bucăți), calculat din aceeași listă ca etichetele (`labelRows`). Numărul de montaj («Piese 9») rămâne; cele două se leagă acum.
- **Distinta tipărită:** titlul corpului nu mai rămâne singur la sfârșit de pagină (`break-after:avoid`), coloanele au lățimi fixe identice în toate corpurile, pagina arată «x / y» (Chrome 131+).
- **Neschimbat, de decis:** F-05 (uși cu vitrină: montajul arată ușa întreagă, distinta cadrul și sticla) și L×l inversat în montaj (montajul sortează cotele descrescător, intenționat) rămân deschise.

## 5.159.6 — 19 decembrie 2026

**Etichete numai pentru piesele tăiate din placă (D-253, audit F-10).** Accesoriile (bară, bandă LED, sticlă) nu mai primesc etichetă; numărul din «#009/103» coincide cu «piese» din distinta și pașaport. CSV neschimbat (are propria opțiune «fără accesorii»). Teste: bloc e2e «F-10».

## 5.159.5 — 19 decembrie 2026

**Audit 18.12.2026, Lotul 4 (parțial): documente și mesaje.**
- **Cote rotunjite în mesaje** (F-07): «Raftul de la 1395.8333333333333 mm lovește balamalele…» devine «1395.8 mm»; orice număr din avertismentele de găurire și foaia de închidere se afișează la 0,1 mm. Valorile din model rămân neschimbate.
- Rămân (cer decizie sau tâmplar): F-09 (furnizorul «Centro Legno» din catalog e fixat de un test de regresie; se schimbă numai la decizia lui Liviu), F-04/F-05 (numerotarea pieselor între etichetă/montaj/plan), F-06, F-08, F-10, G-03, G-06, G-07.
- Teste: blocul e2e «Audit 18.12.2026, Lotul 4».

## 5.159.4 — 19 decembrie 2026

**Audit 18.12.2026, Lotul 3 (parțial): citibilitate pe telefon și accesibilitate.**
- **Lista de debitare la 360 px** (I-01): numele piesei și materialul se rup pe maximum două rânduri, nu se mai taie.
- **Contrast** (C-01): `--faint` pe tema deschisă de la 2,7–3,1:1 la ≥ 4,4:1.
- **Foile sunt dialoguri** (J-01): `role="dialog"`, `aria-modal`, nume din titlu, focusul intră în foaie la deschidere.
- **Butoane ✕** (B-02): cele 7 cu `aria-label="x"` au nume tradus («Șterge»), iar «Close» nu mai e fix în engleză.
- Rămân pentru un lot următor, fiind sensibile la aspect: I-02, A-01/A-02, B-01, C-02/C-03.

## 5.159.3 — 19 decembrie 2026

**Audit 18.12.2026, Lotul 2: date și traduceri.**
- **Backup-ul cu proiecte invalide nu mai golește aplicația** (H-01): dacă toate proiectele dintr-un fișier cad la igienizare, restaurarea se oprește cu «Fișier invalid», fără să atingă starea.
- **Importul spune ce a omis** (H-02): un proiect cu piese toate invalide e respins; dacă o parte intră, mesajul arată «k din n piese» (cote invalide sau peste 5000).
- **Starea coruptă se repară la pornire** (H-03): proiect `null`, `pieces` șir sau piesă `null` nu mai lasă aplicația albă.
- **Mesajele din generator** (Birou, Masă, Pat, Cadru, Nișă, corpuri rotunde/racordate, front în două piese) se traduc în toate limbile prin tipare (E-01).
- **Nume de elemente**: «Blat», «Anta curva (rotund)», «Anta (racordato)» au traduceri în toate limbile (E-02).
- **Italiană cu diacritice** în 19 texte (è, più, già, può, finché) și «Ritaglio» în loc de «Decupaj» (E-03).
- **Butonul de limbă** e tradus (E-06); **data și ora** din backup și oferte urmează limba aplicației (E-07).
- **Selectoare sigure** (`CSS.escape`) pentru id-urile din releveu (J-07); testul `sanitize.test.js` nu mai dă fals pozitiv.
- Teste: blocul e2e «Audit 18.12.2026, Lotul 2». Neatins: geometria, distinta, golden-urile.

## 5.159.2 — 18 decembrie 2026

**Audit 18.12.2026, Lotul 1: exporturile cu blat, dimensiunile, piesele care nu încap, limitele.**
- **Blatul nu mai blochează distinta.** Un proiect cu blat (de exemplu demo Bucătărie) afișa în foaia de închidere «?×?×?» și nu putea exporta distinta PDF, CSV sau pachetul de laborator. Blatul apare acum ca rând propriu (L×P), fără verificarea carcasei, iar exportul trece.
- **Fără «undefined»/«NaN» în dimensiuni.** Oferta și fișa de parcurs scriu blatul ca L×P (`cfgDimsTxt`), iar corpurile ca L×H×P, în listele de module, Sumar și devizul clientului.
- **Planul de tăiere nu mai omite piese în tăcere.** O piesă mai mare decât placa (ex. blat de 4199 mm pe placă de 3200 mm) apare acum într-un cadru roșu din documentul tipărit, în 7 limbi, cu piesa și placa.
- **Piesă manuală:** cantitatea trebuie să fie număr întreg ≥ 1; −2, 0 sau 1,5 nu se mai salvează.
- **Setări în limite:** placa (100–10 000 mm), lama (0–20 mm), prețuri ≥ 0, TVA 0–100 %, adaos 0–1000 %, manoperă 0–1000 %, pierderi 0–100 %; în afara lor nu se salvează nimic și câmpul e indicat.
- Teste: blocul e2e «Audit 18.12.2026, Lotul 1». Neatins: geometria, distinta pe corpuri, golden-urile.

## 5.159.1 — 18 decembrie 2026

**Ajutor: «Importă scan» în subiectul Releveu (D-242).** Un pas nou în Ajutor și pe `/help/`, în 7 limbi: scanezi cu RoomScan, apeși **Importă scan**, apoi măsori din nou cotele critice cu telemetrul. Testul de etichete din Ajutor citește acum și textele Releveului. Fără schimbări de comportament; capturile de ecran rămân cele din 5.156.0 (planul nu s-a schimbat).

## 5.159.0 — 18 decembrie 2026

**Scanare de cameră cu LiDAR: aplicația iPad RoomScan și «Importă scan» în Releveu (D-242).**
- **Ebanist:** buton nou **Importă scan** (în Releveu și pe ecranul gol). Citește fișierul `ebanist-scan` v1 și face din el pereți cu lungime și unghi interior, înălțimea camerei și uși/ferestre ca goluri («vano») pe pereți. Cere confirmare înainte să înlocuiască pereții existenți (se poate anula). Avertismente pentru contur deschis, pereți nelegați, înălțimi diferite, goluri prea departe de un perete.
- **Modul pur** `app/ebanist-scan.js` (`EBScan`): înlănțuie segmentele de perete, intersectează dreptele vecine, orientează conturul ca la DXF, așază golurile pe cel mai apropiat perete. `p.survey` păstrează aceeași formă; `ebanist-survey.js`, distinta și devizul neatinse.
- **Aplicația** `ios/RoomScan` (SwiftUI + Apple RoomPlan, iPad/iPhone cu LiDAR): scanezi, apeși Gata, trimiți fișierul JSON în Fișiere. Proiect XcodeGen, instrucțiuni în `ios/RoomScan/README.md`; `exemplu-camera.json` pentru încercare fără scan. **Codul Swift nu a fost compilat încă** (fără Mac în mediul de lucru).
- **Teste:** `scan.test.js` (9, camere sintetice zgomotoase, rotite, amestecate), e2e «releveu: scanul RoomScan…».

## 5.158.0 — 18 decembrie 2026

**Săgeata nordului pe planul de releveu (D-241).** Câmp opțional nou `p.survey.north` (grade, sens orar față de sus); fără el, planul e cel de dinainte.
- Sub plan, câmpul «Nord»: numărul de grade desenează săgeata în colțul planului; golit, săgeata dispare și cheia se șterge.
- Nu atinge `ebanist-survey.js`, distinta, geometria sau devizul. Proiectele existente se deschid identic.
- **Teste:** `survey-view.test.js` (25), e2e «Releveu redesenat».

## 5.157.0 — 18 decembrie 2026

**Pozele apar pe plan, la punctul măsurat (D-240).** Numai prezentare, ca la 5.156.0: `p.survey.photos` și pozele din IndexedDB neatinse.
- **Insignă cu aparat și număr** lângă peretele sau obstacolul care are poze (`EBSurveyView.draw(..., {photos})`, pur). Atingi insigna → se selectează punctul în listă și se deschide prima poză.
- Legendă: apare «Poze în acest punct» numai când există poze. Pozele de înălțime rămân pe rândul Înălțimi (nu au loc pe plan).
- **Teste:** `survey-view.test.js` (24), e2e «Releveu redesenat».

## 5.156.0 — 18 decembrie 2026

**Releveu redesenat: plan tehnic, pași cu progres, ecran gol care învață (D-239).** Numai prezentare: `p.survey`, `ebanist-survey.js`, distinta, geometria și devizul nu se ating; proiectele vechi se deschid identic.
- **Plan tehnic** (`app/ebanist-survey-view.js`, pur): pereți cu grosime și hașură, cote în afara conturului cu linii de cotă, unghiul real la fiecare colț (pătrat la 90°, arc și grade evidențiate la ≠ 90°), pereți numerotați în cercuri, grilă fină, scară grafică, săgeată cu sensul măsurării, simboluri pentru priză, întrerupător, țeavă, calorifer, gol și grindă, diagonale măsurate. Contur neînchis: vectorul roșu cu valoarea în mm și legenda. Culori din variabilele temei (întunecat/luminos), contrast AA.
- **Selecție în două sensuri:** atingi un perete sau un obstacol în plan → rândul lui se luminează și se derulează la el; focus într-un rând → se evidențiază în plan.
- **Ecran gol care învață:** cei 5 pași, un desen-exemplu, ce obții la final, „Începe releveul”, „Încarcă o cameră exemplu”, import DXF.
- **Pași cu progres:** Pereți, Înălțimi, Obstacole, Din releveu în proiect, fiecare cu stare (de făcut, incomplet, complet, atenție). Cardurile avansate (Mobilă în cameră, Blat, Cadru) se deblochează cu contur închis și o înălțime; ce e deja lucrat nu se ascunde niciodată. Asistentul AI e acum într-un card închis sub flux.
- **Câmpuri de teren:** mari pe telefon, etichete cu unități, validare în loc (roșu + mesajul exact), Enter merge la câmpul următor (ca înainte).
- **Teste:** `survey-view.test.js` (23), blocul e2e „Releveu redesenat”. Texte noi în `ebanist-survey-view-i18n.js`, 7 limbi.

## 5.155.1 — 18 decembrie 2026

**Reducerea abonamentului anual, spusă corect (D-238).** Eticheta butonului anual spunea «două luni gratis»; la 9 €/lună și 79 €/an reducerea e de peste trei luni (108 € → 79 €). Textul e corectat în aplicație și pe site, în toate cele 7 limbi.

## 5.155.0 — 18 decembrie 2026

**«Trece pe ușă?» verifică tot drumul (D-237).** Ecranul de transport verifica doar golul unei uși, fără cotituri și fără lift.
- **Traseu:** coridor sau scară în L (lățimile celor două tronsoane + înălțimea liberă) și lift (cabină + ușă), opționale, în `<details>`; fără câmpuri completate, ecranul arată ce arăta.
- **Verdict pe corp:** trece asamblat / doar în kit plat (cea mai mare piesă din distinctă + 25 mm estimat) / nu trece și unde se oprește (ușă, cotitură, lift). Cotitura e calculată numeric, pe traseul optim al dreptunghiului în colț; o bară subțire dă formula clasică a scării.
- **Joc de manevră:** 30 mm pe parte, estimare, editabil (0–200). Nicio cotă a corpurilor nu se schimbă; nu intră în distinctă, deviz sau 3D.
- `app/ebanist-transport.js` (pur) + `ebanist-transport-i18n.js` (7 limbi); `cd test && node --test transport.test.js`.

## 5.154.1 — 17 decembrie 2026

**Import mai sigur, stocare mai rezistentă, mesaje traduse (D-231).** Rezultat al unui audit tehnic și de securitate, verificat punct cu punct pe cod.
- **Import (XSS), completează 5.154.0:** `EBImport.sanitizeProject` rămâne pe proiectul JSON; în plus `app/ebanist-sanitize.js` (pur) curăță datele externe la graniță: proiect importat, restaurare backup, proiect sau setări primite de la server. Șirurile suspecte de HTML/atribute sunt neutralizate, numerele pieselor trebuie să fie finite, imaginile (`sig`, logo, poze) numai `data:image/png|jpeg|webp|gif;base64`, cheile `__proto__`/`constructor` se elimină. Datele normale rămân identice (testat pe proiectele demo și pe un proiect real). În `index.html` au primit `esc()` valorile numerice și id-urile interpolate în atribute.
- **Stocare:** `EBStore` nu mai rămâne «stricat» definitiv după timeout-uri IndexedDB; reîncearcă după 30 s. `EBStore.isQuota` recunoaște `QuotaExceededError`; scrierea în IndexedDB reîncearcă de 3 ori (2/5/15 s), în afară de cota plină.
- **Traduceri:** mesajele fixe din `validateLayout`/`validateFit` (șase întregi și nouă cozi după etichetă) apar în limba aleasă. Cele cu numere în mijloc rămân în română.
- **Teste:** `sanitize.test.js`, `store-retry.test.js`, `layout-i18n.test.js`.

## 5.154.0 — 17 decembrie 2026

**Import JSON verificat, indicator «fără semnal» (D-235).**
- Proiectul JSON din afară trece prin `EBImport.sanitizeProject` înainte de `state`: chei de prototip scoase, cote nenumerice/absurde refuzate, câmpuri-șir mereu prezente (un fișier fără `materiale` bloca randarea listei). Cotele valide rămân neatinse. Backup-ul propriu nu trece pe aici.
- Chip «Fără semnal» (`ebanist-offline.js`) numai offline: ce e salvat local, câte proiecte așteaptă sincronizarea (cu cont), avertisment dacă salvarea locală cade, copie rapidă JSON.
- **Test:** `cd test && node --test import.test.js offline.test.js`.

## 5.153.0 — 17 decembrie 2026

**Import rapid CSV/TSV cu mapare de coloane (D-234).** «Importă» acceptă acum și `.tsv`/`.txt`; fișierul nu mai creează direct un proiect, ci deschide o foaie de verificare.
- **Parser robust** (`app/ebanist-csv.js`, pur): delimitator `,` `;` sau tab (detectat; se poate forța), ghilimele, `""`, rând nou în câmp citat, CRLF, BOM, spații; cote cu punct sau virgulă zecimală («700,5», «1 200,5», «1.200,5», «600mm») la precizie completă, fără rotunjire; limite 2 MB / 5000 de rânduri.
- **Mapare:** antetul se recunoaște în 7 limbi (Lungime/Length/Länge/Longueur/…); fără antet se ghicesc cele două formate vechi. Poți schimba fiecare coloană (Corp, Piesă, Lungime, Lățime, Cantitate, Cant, Material) și bifa «Primul rând este antetul».
- **Validare înainte de aplicare:** lungime și lățime > 0, cantitate număr întreg ≥ 1; rândurile respinse apar cu numărul rândului și motivul; avertismente (nu blocaje) pentru material necunoscut (se folosește cel implicit), cant neobișnuit, cotă ambiguă tip «1.200». Textul din fișier se curăță (fără `<>`, control, lungimi limitate) și se afișează numai prin `textContent`.
- **Destinație:** proiectul curent (cu undo) sau proiect nou. Proiectul nou respectă limita planului gratuit (1 proiect): mesaj clar, butonul oprit, nimic creat; implicit se alege proiectul curent când limita e atinsă.
- Teste: `cd test && node --test csv.test.js` + blocul e2e «Import CSV/TSV».
- Intern: motivul `saw` («La circular», 5.151.0) lipsea din lista închisă a pâlniei (`WHY`, client și server); adăugat în `ebanist-funnel.js` și `netlify/functions/_funnel.js` (`funnel.test.mjs` a prins-o la rularea completă).

## 5.152.0 — 17 decembrie 2026

**Zone de defect pe coală (D-233): zonele proaste ale plăcii nu mai primesc piese.** În Debitare, butonul nou «Zone de defect» (Pro) deschide editorul: alegi materialul și coala (toate sau numai coala n), desenezi dreptunghiul cu degetul pe schema colii sau scrii x, y, lățime, înălțime (virgulă sau punct), cu o notă scurtă.
- **Algoritmul** tratează zona ca regiune interzisă: se decupează din coală cu tăieturi muchie–muchie (lama se respectă; goluri ≤ lama se absorb), orientarea fibrei și cotele finite rămân neschimbate. Fără defecte planul e identic bit cu bit cu cel de dinainte (verificat pe 400 de cazuri aleatoare).
- **Avertismente clare** în Debitare: piese care nu mai încap din cauza defectului (separate de cele prea mari pentru coală), foi noi în plus față de planul fără defecte, coli nefolosite. Zona apare hașurată pe schema de tăiere și pe harta din «La circular».
- **Date:** `p.defects=[{id,mat,sheet,x,y,w,h,note}]` pe proiect; nu atinge piesele, distinta sau `deriveCarcass()`; «Duplică» nu le copiază; textul e curățat, maximum 200 de zone. Fără UI pentru resturile din stoc (modulul pur le acceptă).
- Cod: `app/ebanist-defects.js` (pur) + `ebanist-defects-i18n.js` (7 limbi); `ebanist-nest.js` primește un al șaselea argument opțional (`defects`), fără efect asupra uneltelor publice. Teste: `cd test && node --test defects.test.js` + blocul e2e «Zone de defect».

## 5.151.0 — 17 decembrie 2026

**«La circular» (D-232): tăierea pe rând, fără să atingi ecranul cu mâinile pline de rumeguș.** În Debitare, butonul nou «La circular» (Pro) deschide un ecran întreg, negru, cu cota uriașă a piesei curente.
- **Ordinea tăierilor:** piesele vin una după alta, în ordinea în care le eliberează tăierile din planul de debitare (același plan ca în Debitare: aceeași lamă, aceleași resturi din stoc). Pe ecran: «Piesa 8 din 24 · Panou 2 din 5», materialul, elementul, cota de tăiat (cu cota finită alături când compensarea de cant o schimbă), cantul, fibra, «rotită în panou» și o hartă mică a panoului cu piesa curentă.
- **Butoane mari (≥ 84 px):** «Înapoi», «Marcat tăiat» (marchează și trece la următoarea netăiată; a doua atingere anulează) și «Următoarea piesă». Progres clar: «X / Y piese tăiate». Tastele ← → și Enter merg la fel; ecranul rămâne aprins cât e deschis.
- **Starea stă pe proiect** (`p.saw`: ce e tăiat + piesa curentă): rămâne după închidere și repornire; nu atinge piesele, cotele sau `deriveCarcass()`. O piesă ștearsă sau cu altă cotă pierde marcajul; «Reia de la capăt» șterge marcajele (cu confirmare). «Duplică» nu o copiază.
- **Citire vocală, opțională** (`speechSynthesis`, în limba aplicației): comutator Pornit/Oprit; citește cota la fiecare piesă. Fără TTS pe dispozitiv (sau pe mut) ecranul merge la fel, în tăcere, iar comutatorul e dezactivat.
- Cod: `app/ebanist-saw.js` (pur) + `ebanist-saw-i18n.js` (7 limbi); `ebanist-nest.js` expune acum și ordinea pieselor pe panou (`seq`), fără să schimbe planul. Teste: `cd test && node --test saw.test.js` + blocul e2e «La circular».

## 5.150.0 — 17 decembrie 2026

**Traduceri coerente cu limba aleasă (D-230).** Verificare pe toate ecranele, în cele 7 limbi: ce nu urma limba a fost reparat.
- **Modul Șantier:** toate textele erau în engleză, în orice limbă; citea limba dintr-un loc greșit (`window.state`, care nu există). Acum urmează limba aplicației.
- **Bara 3D:** tooltip-urile «Vista esplosa», «Ante aperte», «Fronte/Lato/Alto», «Realta aumentata» și butonul de ieșire din modul cameră erau în italiană peste tot.
- **Exemplul Scrivania/Libreria:** numele modulelor și al pieselor («Pannello Top/Mensola», «Piano Scrivania», «Cassettiera Scrivania», «Libreria»…) apar în limba aleasă.
- **Proiecte demo:** etichetele «Carousel corner», «TV lift», «Lift-up bed», «Keyboard shelf», «Ceramic 45°» sunt traduse.
- **Test:** blocul e2e «Traduceri (D-230)».

## 5.149.1 — 17 decembrie 2026

**Sfaturi tehnice: butoanele pe toată lățimea, unul sub altul.** «Păstrăm cum e» și «Aplicăm sfatul» (D-229) ocupă acum tot rândul, fiecare de cel puțin 44 px înălțime: mai ușor de atins cu degetul, fără să încapă sau nu două pe linie după lățimea ecranului. Fără altă schimbare.

## 5.149.0 — 17 decembrie 2026

**«Dintr-o poză»: întrebările AI-ului au răspunsuri selectabile și aplicabile.** O întrebare poate fi `{ "q", "options": [{ "label", "set": [...] }] }`; `set` = schimbările (`body` după nume cu `cfg`/`opts`/`at`/`K`, `worktop`, `room.height`). Atingi o variantă: se aplică peste răspunsul original (copie, în ordinea întrebărilor) și răspunsul trece din nou prin aceeași verificare (cote, încăpere, suprapuneri, A9); atingi din nou = anulezi. Întrebările simple rămân text. Cererea cere AI-ului variante aplicabile, prima = ce a construit deja. **Traduceri:** «Specchio anta» și «Rigatura anta (n×l/pas)» se traduc acum în cele 6 limbi, la fel «Profilo gola J» (lipsea din D-89).

## 5.148.1 — 17 decembrie 2026

**Sfaturile tehnice au acum două butoane directe (D-229).** În foaia «Consigli tecnici», fiecare sfat se poate închide pe loc:
- **«Păstrăm cum e»**: aplicația reține decizia pe proiect (`adviceKeep`), sfatul nu mai numără în insignă și trece în grupul «Păstrate cum sunt», de unde îl readuci cu «Reanalizează». Dacă măsurile corpului se schimbă, e altă situație și sfatul reapare.
- **«Aplicăm sfatul»**: o modificare concretă a corpului, scrisă sub sfat («→ Adaugă un montant: 0 → 1»). Soluția e **încercată întâi pe o copie** (ca la controalele roșii, D-147): se oferă numai dacă scoate sfatul fără să deschidă un control roșu sau alte sfaturi. Backup înainte, apoi regenerarea corpului.
  - raft lung: grosime mai mare din același decor, ori un montant în plus; bară lungă: un montant în plus; ușă înaltă: profilul anti-curbare; ușă grea: o ușă în plus (mai ușoare).
  - un sfat fără soluție sigură (de ex. blatul) are «Păstrăm» și «Deschide în Generator».
- Sfatul de ușă înaltă dispare și când profilul anti-curbare e deja în corp (adăugat de mână sau din buton).
- **Nu se schimbă:** niciun proiect existent până nu apeși «Aplicăm»; sfaturile rămân consultative, nu blochează exportul.
- **Test:** `cd test && node --test advice.test.js` + blocul e2e «Consilier tehnic».

## 5.148.0 — 17 decembrie 2026

**«Dintr-o poză» cunoaște aparatele, ușile rigate, oglinda și LED-ul (D-227).**
- **Corpuri de aparate:** un corp poate fi `{ "unit": "t_oven", "opts": {…}, "cfg": {nume, materiale}, "at": {…} }`. Unitățile (`t_oven`, `t_fridge`, `t_fridgefz`, `t_washer`, `n_dw`, `n_washer`, `n_cool`, `n_range`, `b_hobdr`, `b_hoboven`, `b_oven`, `b_sink`, `w_hood`, `w_hoodspace`) vin din modulul Bucătărie (D-143, `buildUnit`): nișa are mărimea reală a aparatului, cotele nu le scrie AI-ul. Cererea listează unitățile și idurile aparatelor din catalog; un id necunoscut = eroare copiabilă.
- **Câmpuri noi în schema AI** (și pentru Asistentul AI): `mirror` (oglindă pe uși, D-202), `led`/`ledLen` (bandă LED, D-157), `flute`/`fluteW`/`fluteP` — **ușă rigată** (D-227): rând de lucrare «Rigatura anta» cu numărul de canale pe fiecare ușă plină; cota ușii nu se schimbă, rigarea se face la CNC sau la freză. Profilele de aluminiu de pe muchia sertarelor = `handles:"gola"` cu `golaType:"J"` (existent), spus acum în cerere.
- Fără aceste câmpuri, distinta e cea de dinainte.

## 5.147.0 — 16 decembrie 2026

**«Dintr-o poză»: blatul și coloanele la tavan.** Câmp opțional `worktop` (`mat` din lista de materiale de blat din cerere): după corpuri, aplicația calculează blatul cu același `wtCompute`/`wtApply` ca în Cameră, numai peste corpurile joase (sub 1100 mm); un id necunoscut = avertisment, fără blat. Cererea cere coloanelor înalte înălțimea de tavan.
**Reparat:** ușa Shaker pe un corp fără spate lua grosimea 0 și pica auditul I10 (D-210); panoul își ia acum materialul și grosimea lui din materialul spatelui.

## 5.146.1 — 16 decembrie 2026

**«Dintr-o poză»: o regulă în plus, prinsă înainte de export.** Un corp „standard" mai adânc decât lat și decât înalt (de ex. dulap superior 514 × 520 × 600) e respins de auditul A9. Verificarea din «Dintr-o poză» îl prinde acum în pasul gratuit, cu soluția în textul pentru AI (se unesc vecinii într-un corp mai lat), iar cererea spune regula de la început. Găsit la proba cu o poză de șifonier.

## 5.146.0 — 16 decembrie 2026

**„Din poză, cu AI-ul tău” (D-226).** Idee a lui Liviu: cine are deja ChatGPT, Claude sau Gemini nu are nevoie de cheia noastră.
- Buton nou «Dintr-o poză» pe ecranul Proiecte. Omul pune lățimea, înălțimea și adâncimea; aplicația scrie cererea (schema Constructorului, idurile materialelor din catalogul lui, regulile de plasare) și o copiază. El o dă AI-ului lui împreună cu poza și lipește răspunsul înapoi.
- Răspunsul trece prin **aceeași poartă ca Asistentul AI** (`aiNormCfg`): câmp necunoscut, enum greșit sau număr în afara intervalului = scos, cu avertisment. Nu există o a doua validare. În plus: corpurile trebuie să încapă pe perete și sub tavan, două corpuri nu au voie să ocupe același volum (eroare, nu piesă mutată).
- Erorile se pot copia ca text gata de lipit în chatul AI-ului („Copiază erorile pentru AI”), ca să trimită varianta corectată. Verificarea e gratuită; **«Construiește în proiect» e Pro** (`proGate("photo")`) și creează un proiect cu corpurile generate prin `generateInto` și plasate pe perete.
- Poza nu trece pe la noi; nu există apel către server și nici cost. Nu depinde de licența Play: merge la fel pe Android.
- Textele în 7 limbi (`ebanist-photoai-i18n.js`); pâlnia de conversie are motivul nou `photo` (`WHY`, în aplicație și pe server).
- **Nu se schimbă:** niciun proiect existent; Asistentul AI cu cheie proprie rămâne cum era.
- **Test:** `cd test && node --test photoai.test.js` + blocul e2e „Din poză”.

---

## 5.145.0 — 15 decembrie 2026

**Calculator de pante și previzualizare rost (D-224, D-225).** Din clipul @rozrys_pl („Skosy / pochylenia”, „Planer”): pante dedicate și rostul vizibil din sumar.
- Buton nou «Pante și sub scară» în Constructor. Introduci direcția pantei, lățimea/adâncimea și cele două înălțimi măsurate; primești unghiul, diferența, mm pe metru și înălțimile la 0/25/50/75/100 % din lungimea pantei (două exemple: sub scară, mansardă). **Nicio formulă de piese:** `app/ebanist-slope.js` (pur) doar calculează unghiul și verifică limitele (`TOPPROFILE`: diferență ≥ 20 mm, ≤ 60°); «Aplică în Constructor» completează aceleași câmpuri ca până acum (`bSlope`, `bSlopeH0/H1`), iar `deriveCarcass` rămâne singurul care calculează piesele (D-86).
- Sumarul proiectului are un grup nou «Rost de debitare (previzualizare)»: pe fiecare material, numărul de plăci și randamentul (aceleași `nest()` și `panelSvg()` ca în ecranul Rost); **gratuit:** cifrele; **Pro:** desenul primei plăci; buton spre planul complet (D-55).
- Textele în 7 limbi (`ebanist-slope-i18n.js`, chei `sn*` în `ebanist-drawcalc-i18n.js`). **Nu se schimbă:** niciun proiect existent, nicio piesă.
- **Test:** `cd test && node --test slope.test.js` + blocul e2e „Pante și previzualizare rost”.

## 5.144.0 — 15 decembrie 2026

**Calculator de sertare (D-222).** Idee din clipul @rozrys_pl („Kalkulator szuflad”): ai deja corpurile și vrei doar piesele sertarelor.
- Buton nou „Calculator de sertare” pe ecranul Proiecte. Pe fiecare corp: lățime, adâncime, sistem (Blum LEGRABOX/TANDEMBOX, Häfele Matrix, Hettich, GRASS, sertar din lemn) și grupuri «N sertare la înălțimea X» (cod de înălțime la metal, înălțimea frontului în mm la lemn). Mai multe corpuri în aceeași listă.
- **Nicio formulă nouă:** `app/ebanist-drawcalc.js` (pur) construiește un corp `standard` fără uși prin `buildModule` și citește piesele sertarelor din rândurile lui. Cotele sunt deci cele din proiect (`drawerPlan`, un singur loc de cotă); testul compară fundul și spatele cu un corp real.
- Rezultat: lista de piese însumată (fund, spate, față/spate și laterale la lemn; fronturile la cerere), suprafață, cant, numărul de plăci și randamentul. **Gratuit:** cifrele; **Pro:** planul de tăiere desenat și CSV-ul (D-55). „Adaugă piesele în proiect” le pune ca piese libere, într-un modul „Sertare calculator”.
- Un corp prea puțin adânc, un cod de înălțime inexistent sau un front prea jos dau motivul, nu piese ghicite.
- Textele în 7 limbi (`ebanist-drawcalc-i18n.js`). **Nu se schimbă:** niciun proiect existent.
- **Test:** `cd test && node --test drawcalc.test.js` + blocul e2e „Calculator de sertare”.

## 5.143.0 — 15 decembrie 2026

**Mâner cu profil îngropat în cant (D-221).** Idee din clipul „aluminum1”: ușa sau sertarul are un profil de aluminiu îngropat în cantul de sus (sau în muchia liberă a unei uși înalte), fără șuruburi pe față.
- Tip nou de mâner în catalog, `hm.t:"edgeRec"`: trei articole generice (`gen_edgerec200_black`, `gen_edgerec200_bronze`, `gen_edgerec400_alu`), marcate estimate (`est:1`). Se aleg ca orice mâner, la „Feronerie corp → Mâner” (uși) sau „Mâner sertare”.
- **Găurire:** un locaș la freză pe fața ușii/frontului, deschis spre muchie (`mill`, notă „locaș profil în cant”): lățime 30 mm de la muchie, adâncime 10 mm de la față, rază 3 mm, lungimea profilului. Pe sertar și ușă joasă stă la muchia de sus; pe ușă înaltă, la muchia liberă. Dacă sub locaș rămân sub 4 mm de material, avertisment `opsHandleFit`. Apare în fișa piesei, CSV, DXF (strat FREZA) și în planificatorul CNC ca orice locaș.
- **3D:** profilul se desenează la muchie, cu locașul închis la culoare și banda profilului pe cant. Montaj: rând nou în fișa de montaj (`ms21r`), în 7 limbi.
- **Neverificat:** lățimea, adâncimea și raza sunt estimări generice, nu ale unui profil anume; mânerul rămâne `verificat:false` (`hwVerified` nu-l acoperă). De măsurat pe profilul cumpărat înainte de tăiere. Cantul trece peste locaș: de întrebat atelierul dacă se cantuiește înainte sau după frezare.
- **Nu se schimbă:** niciun proiect existent (fără acest mâner distinta, găurile și 3D-ul sunt cele de dinainte).
- **Test:** `cd test && node --test edgerec.test.js`; e2e „Mânere (D-89)” acoperă și noul tip.

## 5.142.0 — 13 decembrie 2026

**Export `.cix` cu ipoteze: canturi + fața 6 (D-220).**
- Comutator opțional în fila CNC (implicit oprit = exportul de dinainte). Pornit: operațiile de pe fața 6 ies într-un al doilea program `_fata6.cix` (SIDE=0 pe piesa întoarsă, Y → W−Y, convenția planificatorului); găurile de pe cant ies ca `BG` cu `SIDE` 1–4 (X/Y = gura pe cant, Z = înălțimea de la fața de jos).
- **Ipoteze, neobservate în niciun fișier real:** valorile `SIDE` 1–4 și sensul X/Y/Z. Fiecare export poartă avertisment; de confruntat cu un fișier real de la Rover. Lamelele de pe cant rămân nescrise.

---

## 5.141.0 — 13 decembrie 2026

**Cititoare `.mpr` (Homag woodWOP) și `.xxl` (SCM Xilog) pentru simulator (D-219).**
- `EBCncRead.parseMpr` / `parseXxl` (și `parseAuto`) citesc găuri, contururi (linie + arc) și canale în același model ca `.cix`; simulatorul din `tools/cncsim` deschide acum și `.mpr`/`.xxl`. Nu se vede nimic nou în aplicație (fără intrare în Noutăți).
- Verificat pe 103 `.mpr` + 98 `.xxl` publice (PolyBoard): toate se citesc fără erori; găurile coincid între `.mpr` și `.xxl` până la o oglindire a feței a doua (convenția diferă). Adâncimea traseelor nu se interpretează din aceste formate.

## 5.140.0 — 13 decembrie 2026

**Simulator CNC: verificări de coliziune de bază (D-218).**
- Planificatorul avertizează: scula peste o clemă/ventuză definită în profil (`clamps`, x,y,l,a,h; listă goală = nu se verifică), tăiere prin placă mai adâncă decât `spoil` (implicit 3 mm), traseu la peste 20 mm în afara mesei, piesă mică (sub ~150 mm) fără punți.
- Câmpuri noi în cardul Mașină: „Sacrificiu max”, „Piesă mică sub”, lista de cleme.
- Nu e CSG: scula e un cilindru, panoul un bloc; portscula și axul nu se verifică. Valorile implicite (3 mm, 150 mm) sunt ipoteze.

## 5.139.0 — 13 decembrie 2026

**Simulator CNC: punți (tabs) și ordinea de tăiere (D-217).**
- Opțiune „Punți” la nesting-ul pe panou: conturul fiecărei piese rămâne netăiat pe înălțimea punții (implicit 3 mm, lățime 10 mm) la mijlocul celor 2 laturi cele mai lungi; planificatorul ridică freza cu rampe de 3 mm, segmentele-punte sunt marcate în program și numărate.
- Contururile se taie de la piesa mică la cea mare (înainte: cel mai apropiat vecin).
- Punțile NU sunt scrise în `.cix` (conturul din fișier e continuu): exportul avertizează. Mărimea și poziția sunt ipoteze, neverificate pe mașină.

## 5.138.0 — 13 decembrie 2026

**Nesting CNC: mai puține panouri, cu bancă de probă (D-216).**
- `EBCncNest` încearcă 6 ordini de sortare × 2 reguli (primul panou care încape / cel mai strâns) și păstrează varianta cu cele mai puține panouri, apoi cu cel mai gol panou cât mai gol; determinist.
- Banc de probă `test/bench-nest.js` (5 loturi sintetice, PRNG cu sămânță): 64 de panouri, ca ghilotina de ferăstrău din aplicație (înainte 65); minim teoretic 58 (fibra și piesele lungi). Nu e o comparație cu OptiNest/bSolid.

## 5.137.0 — 13 decembrie 2026

**Simulator CNC: profilul Biesse Rover B FT și `.cix` mai complet (D-215).**
- Profilul implicit al filei CNC e Biesse Rover B FT 2231 (masă 3100×2205×250 mm, electrovreteno 1.000–24.000 rpm, magazie 16 locuri, rapid 85 m/min X/Y, 35 m/min Z); preset separat Rover B FT HD (128 m/min). Fiecare valoare își arată sursa; schimbul de sculă, avansurile de lucru și timpul de întoarcere nu sunt publicate și rămân ipoteze etichetate.
- Avertismente noi: magazie plină și panou mai mare decât masa.
- `.cix`-ul exportat (pe piesă sau pe panou) conține acum găurile fața 5 și traseele axei sculei (canale, gola, decupări, contur) în forma ROUT observată în exemplele PolyBoard; cantul (SIDE 1–4) și fața 6 nu se scriu, cu motiv afișat. Nimic nu e verificat pe o mașină reală.

## 5.136.0 — 13 decembrie 2026

**Simulator CNC: nesting pe panou întreg (D-214).**
- Mod „Panouri (nesting)” în fila CNC: piesele proiectului se așază pe panouri întregi (dimensiune și freză de tăiere editabile), MaxRects cu rost = Ø freză + 2 mm, margine 10 mm, rotire de 90° numai fără fibră; panouri separate pe material și grosime.
- Fiecare panou trece prin planificator: găurile, canalele, lamelele și buzunarele fața 5 la poziția lor, apoi conturul fiecărei piese; se văd așezarea (SVG), gradul de utilizare, timpul și simularea 3D a panoului întreg.
- Limite asumate: numai piese dreptunghiulare, fără punți (tabs); operațiile pe cant sau fața 6 nu sunt pe panou (numărate și semnalate); exportul `.cix` rămâne pe piesă.

---

## 5.135.0 — 13 decembrie 2026

**Simulator CNC: filă proprie, planificator de lucrare și profil de mașină (D-213).**
- **Filă „CNC” în meniul din stânga** (numai cu licența Enterprise), nu foaie ascunsă în Genera: piese, scule folosite, program pe pași (click = salt în timp), profil de mașină și vederea 3D pe un singur ecran.
- Planificator nou (`ebanist-cncplan.js`, pur): sculă după diametrul găurii (burghiu exact; altfel frezare elicoidală cu freză mai mică; altfel avertisment), burghie orizontale pentru găuri pe cant, freze pentru canale și buzunare cu treceri laterale și pe adâncime, **gola cu freza profilată**, disc pentru lamele, întoarcerea piesei pentru fața de jos; ordine pe sculă, schimbări de sculă cu magazie (sau bloc de burghie fără schimb), timp pe segment.
- Vederea 3D arată magazia, scula în cap, schimbarea (ridicare, depunere, preluare), găurile pe cant, canalele și golea, trasee și timpul real; viteza simulării 1×–100×, avans %, camere iso/sus/față/urmărire/magazie.
- Profil de mașină editabil (rapid, avans, turații, timp de schimb, scule active), salvat local. **Toate valorile sunt ipoteze** până se setează pe o mașină reală.
- Exportul `.cix`/`.tcn` rămâne numai pentru găurile feței mari.

---

## 5.134.0 — 13 decembrie 2026

**Simulator CNC în 3D, pentru licența Enterprise (D-212).**
- Buton „Simulator CNC” în Genera, vizibil numai cu licență Enterprise. Foaia are un **tabel cu toate piesele proiectului** (corp, piesă, cote, găuri, operații nescrise) și o vedere 3D detaliată.
- Se simulează fișierul `.cix` pe care l-ar scrie Ebanist, **citit înapoi** (scriitor → cititor → simulare), nu un desen separat. Descărcare `.cix` sau `.tcn` pe piesă și zip cu toate piesele; exportul trece prin `assertExportable` (D-44).
- Vederea 3D (`app/cncview.js`, același three.js local): burghie și freză cu canale elicoidale care se rotesc, piuliță, motor de spindle, papuc de aspirație, portal și cap care urmează scula, masă cu rețea de vid, găuri deschise în panou (perete și fund), trasee pictate pe față, așchii, camere Izometric / Sus / Față / Scula.
- `tools/cncsim` (pagina de reclamă, gratuită, neindexată) folosește aceeași vedere și acceptă mai multe fișiere deodată, cu tabel de piese.
- **Neverificat pe mașină:** originea, fața, sensul lui Z și diametrul frezei de traseu (16 mm) sunt presupuse; canelurile, găurile pe canturi și pe fața de jos nu se scriu.
- Teste: `cd test && node --test cncwrite.test.js cncsim.test.js cncread.test.js` + blocul e2e „Simulator CNC”.

---

## 5.133.0 — 13 decembrie 2026

**Cod Enterprise (D-211), numai în straturi interne.**
- `/api/pro` recunoaște coduri `ent_…` (lista `ENTERPRISE_CODES` din Netlify) și răspunde cu planul „enterprise”; `EBLicense.isEnterprise` cere Pro activ plus acest plan. Un cod Enterprise dă și Pro; nimic nu se schimbă pentru ceilalți utilizatori.
- Nicio funcție vizibilă nouă încă: exportul de fișiere mașină așteaptă verificarea pe o mașină reală.
- Teste: `cd test && node --test license.test.js pro-fn.test.mjs`.

---

## 5.132.0 — 11 decembrie 2026

**Uși Shaker: ramă + panou plin (D-210).**
- Front nou „Ramă + panou (Shaker)” în Constructor: fiecare ușă iese din 2 montanți, 2 traverse și un panou plin pus în canalul ramei. Toate sunt rânduri în distinctă, cu cota finită; montanții și traversele au cant, panoul nu.
- **Lățimea ramei** se alege (45–120 mm, implicit 70). Același câmp merge acum și la ușa cu ramă + sticlă; fără câmp, 70 mm ca înainte.
- Panoul vine din **materialul spatelui** (grosimea din rol, D-41) și intră 8 mm în canal pe fiecare latură (convenție de atelier, `SHAKER_GROOVE`, de confirmat pe prima ușă făcută).
- Dacă câmpul liber ar rămâne sub 60 mm (sau ușa e prea mică), ușa rămâne plină și apare un avertisment; la ușa cu sticlă tăcerea de dinainte devine același avertisment.
- Balamalele se numără pe montant, ca la ușa cu sticlă. Mecanismele de ridicare și ușile glisante nu se aplică (ca la sticlă); selectorul de feronerie știe.
- 3D: ramă și panou desenate separat, panoul îngropat în ramă și urmând ușa la deschidere. Asistentul AI știe `shaker` și `frameW`.
- **Neschimbat:** o ușă plină, o ușă cu sticlă fără `frameW` și proiectele vechi dau aceeași distinctă. Găurile de balama pe montant nu sunt încă generate pentru ușa cu ramă (`verificat:false`, ca la sticlă).
- Teste: `cd test && node --test shaker.test.js`.

---

## 5.131.0 — 9 decembrie 2026

**Pat: glisierele sertarelor laterale și doage arcuite în 3D (D-209).**
- **Sertarele laterale** (D-121) arată acum glisierele: șina corpului, alergătorul și clema de pe sertar, rolele; se mișcă la „Deschide”. Corpurile sunt rotite ±90°, deci desenul glisierei se face în cadrul local al corpului și se mapează în lume. Mânerele și șuruburile din găuri ale acestor sertare nu se desenează încă.
- **Doagele** sunt desenate ca lamele de fag arcuite: bombate parabolic în sus, 0,65 % din lungime (cel mult 10 mm), capetele rămân în planul din distinctă. E numai aspect: cotele, selecția și numărul rămân cele din distinctă; panoul plin nu se bombează.
- Formele glisierelor sunt de referință (`verificat:false`); nu intră în distinctă, deviz sau găuri.
- Teste: blocul e2e „pat (D-209)”.

---

## 5.130.0 — 9 decembrie 2026

**Pat cu ladă ridicabilă: mecanismul desenat în 3D (D-208).**
- Patul cu ladă pe pistoane arată acum: cele două **pistoane cu gaz** (corp Ø20 pe peretele ladei, tijă Ø8 pe somieră), care se lungesc la „Deschide” din pozițiile reale ale prinderilor (calculul D-126); **consolele de oțel** de pe perete și de pe somieră, cu bolț; **două balamale grele** la cap (foaie fixă pe tăblie, foaie mobilă pe traversa de cap, bolț); **suporturile de doagă** la ambele capete ale fiecărei doage (cu doage, nu cu panou).
- **Cutiile de sub pat** arată patru rotile (talpă, furcă, roată Ø30), la înălțimea din model.
- Modelul „cu piston” e cel al sistemelor Richelieu Kangaroo / Rockler (pistoane cu gaz pe console de oțel, deschidere ~60°), dar **formele sunt de referință**: cataloagele dau doar coduri și sarcini, nu desene cotate. Tot ce e desenat aici e `verificat:false`, nu intră în distinctă, deviz sau găuri; geometria exactă așteaptă instrucțiunile de montaj sau un STEP de la furnizor.
- Nu s-a atins: feroneria sertarelor laterale (glisierele) încă nu se desenează; doagele sunt tot cutii drepte (nu arcuite).
- Teste: blocul e2e „pat cu ladă (D-208)”.

---

## 5.129.1 — 9 decembrie 2026

**Pat: sertarele laterale și cutiile pe rotile se deschid în 3D (D-207).**
- **Sertare laterale:** la „Deschide” nu se mișca nimic. Două cauze. Corpurile sunt rotite ±90° și sertarul aluneca pe direcția veche (spre picioare), unde îl oprea un obstacol. În plus, corpul moștenea din formular „bară de haine” (`secMode`), deci un sertar de 300 mm primea o bară și un rând de suporți în distinctă. Acum ies lateral, spre exteriorul patului, iar bara și suporții dispar din distinctă și din feronerie.
- **Cutii pe rotile:** glisau spre picioare și se loveau între ele (19 mm). Acum ies lateral, fiecare spre latura ei.
- **„Pat” din lista „Tip corp”:** cotele de dulap (1000×2200×600) se înlocuiesc cu cele ale patului (1660×950×2060). Cu 600 mm adâncime sertarele nu aveau loc și 3D-ul rămânea pe corpul de dinainte.
- **Eroarea de la „Generează” rămâne scrisă sub desen** (nu doar în mesajul care dispare), ca să se vadă de ce 3D-ul nu s-a schimbat.
- Audit pe pat (închis, deschis, explodat, găuri, distinctă): fără erori de găurire și fără avertismente; singurele suprapuneri în starea închisă sunt de 3–5 mm (spatele și fundul în canal), normale. **Nu se desenează încă** feroneria sertarelor laterale în 3D (glisiere, rotile): corpurile sunt rotite și desenul presupune fața pe +z (D-103).
- Teste: `cd test && node --test bed-3d-open.test.js` (5 teste) + blocul e2e „Pat”.

---

## 5.129.0 — 9 decembrie 2026

**Cant pe piesă, direct din 3D (D-206).**
- În Studio, când atingi o piesă în 3D, sub numele ei apare „Cant”: câte laturi lungi și câte scurte au cant (0, 1 sau 2), plus „Toate”, „Fără” și „Implicit”. Distinta, metrii de cant, prețul și cota de tăiere se refac pe loc.
- Alegerea e pe **rolul** piesei și se aplică tuturor pieselor acelui rol din corp (toți montanții, toate rafturile…). Câștigă peste regula implicită și peste cantul sigilat (D-201); „Implicit” o șterge.
- Cu un singur cant lung se cantuiește latura din față, ca până acum. Nu se poate alege *care* latură (față sau spate): modelul păstrează numărul de laturi, nu poziția lor.
- Materialele fără cant și accesoriile nu primesc panoul. Un corp fără alegere = distinta de dinainte.
- Idee din clipul unui plugin SketchUp (click pe piesă → cant pe laturi). Test: `cd test && node --test edgeov.test.js` (7 teste).
## 5.128.0 — 9 decembrie 2026

**Sistem de agățare pe perete la corpurile suspendate (baie și bucătărie), cu 3D detaliat (D-204).**
- Dialogurile „Bază sub lavoar”, „Dulap cu oglindă” și „Coloană de baie” au câmpul „Sistem de agățare pe perete” (catalogul existent: Hettich SAH, Häfele, Camar) și sarcina prevăzută (kg, conținut + lavoar). Alegerea scrie aceleași câmpuri ca în Constructor (`hwSel.susp`, `hwSel.suprail`, `suspKg`), deci verificările de capacitate și avertismentele sunt cele existente. Fără alegere, corpul e ca înainte.
- 3D-ul agățătorului și al șinei, mult mai detaliat: corpul agățătorului lipit de lateral cu brațul orizontal sub tavan, limba de agățare care intră în șină, șurubul de reglaj în înălțime, siguranța contra ridicării, șuruburile de prindere; șina de perete cu buza de agățare și capetele șuruburilor în găurile oblongi Ø6,5; la SAH 500 placa de perete de 118 mm cu două șuruburi la pasul de 48 mm.
- **Ce e din sursă și ce nu:** din surse vin înălțimea de 118 (SAH 500) și 148 mm (Camar 816), pasul de 48 mm, profilul șinei (68 mm înălțime, 1,75 mm grosime) și Ø6,5. Grosimea tablei agățătorului, brațul, limba, șuruburile, lungimea găurilor oblongi și buza șinei sunt **schematice** (`est`), toate `verificat:false`. Planșa de cote din PDF-ul producătorului (Hettich SAH 500) nu a putut fi descărcată; cota de 42 mm a profilului șinei nu e folosită în 3D (nu se știe care e axa ei).
- În Constructor, când „Suport” = suspendat (orice corp standard, deci și bucătăria), apare imediat dedesubt „Sistem de agățare pe perete”: alegi sistemul (Hettich SAH, Häfele, Camar), șina se alege singură. Panoul Feronerie rămâne neschimbat. 3D-ul are variante pe familie: SAH 130 cu cele două dibluri Ø10 la pasul de 32 mm (din foaia de montaj Hettich), SAH 305 cu discul Ø30 × 11,5 din spate.
- **Găurirea laterală pentru SAH 215/216 (și 215/216 AHS):** trei găuri Ø10 × 12,5, pas 32, pe fața interioară a fiecărui lateral, cu axa la 5 mm în spatele spatelui; prima la 72 mm sub tavan. Se generează numai dacă spatele e retras cel puțin 16 mm de muchia din spate (altfel avertisment, fără găuri), iar 3D-ul desenează cele trei dibluri. Sursa e o **copie neoficială** a paginii 8.6.3 din catalogul Hettich (toolz4you.com), citită din desen: toate cotele sunt `verificat:false`, de confirmat pe o piesă. Pentru SAH 130, 500, 305 și Camar rămâne avertismentul „fără găurire”: sursele găsite nu dau adâncimea sau muchia de referință.
- Feroneria (balamale, sertare, mânere) a corpurilor de baie se alege ca la orice corp, din panoul Feronerie; dialogul o amintește.
- Test: `cd test && node --test susp3d.test.js` (7 teste) + blocul e2e „Agățare baie”.

---

## 5.127.0 — 8 decembrie 2026

**Coloană de baie (D-203).**
- În Generator: butonul „+ Coloană de baie”. O coloană îngustă și înaltă, pe soclu sau suspendată, cu patru soluții: două uși (jos și sus), o ușă jos și rafturi deschise sus, sertare jos și ușă sus, sau o singură ușă (numai unde coloana nu depășește înălțimea maximă a unei uși).
- Un raft fix la cota de despărțire (zona de jos, 700 mm implicit) și rafturi egale deasupra, la cote absolute (D-56). Cantul sigilat (D-201) e implicit.
- Ce nu are loc e eroare: lățime 250–600 mm, înălțime 1200–2400 mm, adâncime 200–450 mm, o ușă mai înaltă de 1500 mm, o zonă de jos sub 300 mm sau care lasă sub 400 mm deasupra, o secțiune între rafturi sub 150 mm, sertare sub 90 mm. Adâncimea de 300 mm și limitele sunt **estimări**.
- Fixarea de perete (antirăsturnare) nu intră în distinctă: dialogul o amintește.
- Test: `cd test && node --test vanity.test.js` (60 de teste).

---

## 5.126.0 — 8 decembrie 2026

**Dulap suspendat cu oglindă și LED (D-202).**
- În Generator, lângă „+ Bază sub lavoar”: butonul „+ Dulap cu oglindă”. Alegi lățimea, înălțimea, adâncimea, uși (automat: una sub 450 mm, altfel două), rafturile egale, banda LED sus cu întrerupătorul (senzor pe ușă, dimmer la vedere sau îngropat) și cantul sigilat.
- Oglinda argintată de 4 mm apare în distinctă ca rând-accesoriu «Specchio anta», câte unul pe fiecare ușă, **de aceeași mărime cu ușa**: se comandă la sticlar, nu se taie din placă. Cota se confirmă cu sticlarul; nu scădem rosturi.
- Ce nu are loc e eroare: lățime 300–1400 mm, înălțime 300–1000 mm, adâncime 100–300 mm, o secțiune între rafturi sub 120 mm, o singură ușă pe peste 600 mm. Adâncimea de 150 mm e o **estimare** până bifezi „măsurat”.
- Înălțimea de montaj de la pardoseală nu intră în distinctă: se trasează pe perete. Un corp făcut fără butonul nou rămâne exact ce era.
- Test: `cd test && node --test vanity.test.js` (47 de teste).

---

## 5.125.0 — 8 decembrie 2026

**Cant ABS sigilat pe baza sub lavoar (D-201).**
- Baza sub lavoar vine acum cu „Cant sigilat (ABS, 2 mm) pe toate muchiile” bifat: panourile expuse la umezeală (laterale, bază, capac, traverse, rafturi, divizor, soclu) primesc cant pe **toate patru muchiile** (`2L+2C`), nu doar pe fața vizibilă. Spatele nu primește cant. Se poate debifa.
- Cantul se vede în distinctă, deviz (metri de cant) și etichete, prin `cfg.edgeSeal="wet"`, fără piese noi; un corp făcut fără baza sub lavoar rămâne exact ce era.
- Fiancurile aveau deja 4 muchii; câștigul e la bază, capac, traverse, rafturi, divizor și soclu. Fără recomandare de adeziv sau grosime a cantului: nu sunt din sursă.
- Teste: `cd test && node --test vanity.test.js` (31 de teste).

---

## 5.124.0 — 8 decembrie 2026

**Bază sub lavoar pentru baie (D-200).**
- În Generator, lângă bara de tipuri: butonul „+ Bază sub lavoar”. Alegi montajul lavoarului (castron pe blat → capac plin; încastrat sau blat cu lavoar integrat → două traverse, D-72) și fronturile: două uși cu sifonul liber, un sertar **sub** sifon (cu uși sau gol deasupra), sau o coloană pentru sifon lângă o coloană de sertare.
- Corpul primește deschiderea din spate pentru evacuare (`backCutouts`, D-103); sertarul urcă numai până sub sifon (aer 20 mm). Dacă țeava ar lovi sertarul, sifonul nu lasă 90 mm pentru sertar sau evacuarea iese din coloana sifonului, **eroare**, nu piesă mutată.
- Cotele sifonului (250 mm sub blat) și poziția evacuării sunt **estimări** (`est`), nu date de producător; avertismentul rămâne până bifezi „măsurate pe șantier”. Găurile deschiderii nu intră în fișe de mașină.
- Un corp făcut fără butonul nou (inclusiv „Mobile bagno”) rămâne exact ce era. Modul nou nu calculează piese: dă cote absolute motorului existent.
- Test nou: `cd test && node --test vanity.test.js` (26 de teste).

---

## 5.123.0 — 4 decembrie 2026

**Prețul glisierei estimate urmează lungimea (D-199).**
- La glisierele cu preț estimat (`est:1`), devizul înmulțește prețul cu un factor de lungime: 0,75 la 250 mm, 1 la 450 mm, 1,25 la 650 mm. Lungimea nominală se ia din adâncimea corpului minus ~60 mm.
- Un preț scris de utilizator în Catalog (`hwOvr`) și articolele cu preț de catalog nu se ating.
- Nicio schimbare de geometrie sau de distinctă. Testele: `cd test && node --test price-hint.test.js`.

---

## 5.122.0 — 3 decembrie 2026

**Prețuri estimate pentru feroneria nouă din documente oficiale (D-198).**
- Articolele generate din cataloagele producătorilor (balamale Hettich/Salice/Grass/Häfele, sisteme de sertar, push și suspendare, uși glisante și escamotabile, unități de colț) intrau cu preț 0, deci devizul ieșea sub preț. Acum fiecare are un preț **orientativ**, pe clasă de articol, în euro **cu TVA**, marcat „estimat” (`est:1`).
- Cifrele sunt clase de piață din listări publice ale distribuitorilor (Würth, Ostermann, Blazic, Galaxus, Gamma Fittings, Quest Hardware, Rockler, SFS), citite pe 3.12.2026; nu sunt prețuri de listă ale producătorilor. Modulul pur `ebanist-price-hint.js`, aplicat o singură dată la încărcarea catalogului.
- Un preț existent, un articol propriu (Catalog) sau prețul scris de utilizator nu se ating; prețul din Catalog câștigă mereu.
- Nicio schimbare de geometrie, de distinctă sau de 3D. Test nou: `cd test && node --test price-hint.test.js`.

---

## 5.121.0 — 27 noiembrie 2026

**Navigare: cinci file în loc de șapte (D-197).**
- Bara de jos: **Proiecte, Releveu, Proiectează, Piese, Documente** (limita Apple HIG: cel mult cinci). „Proiectează” = Generator + Bucătărie; „Piese” = Listă + Debitare; „Documente” = vechiul Rezumat.
- Bucătăria și Debitarea rămân aceleași vederi (`v-kitchen`, `v-nest`, `setView("kitchen")` etc.); se ajunge la ele printr-un **selector segmentat** în capul paginii (Generator | Bucătărie, Listă | Debitare). Fila părinte rămâne aprinsă (`NAV_TAB`). Etichetele selectorului sunt cele vechi (`navBuild`, `navKitchenSeg`, `navList`, `navNest`); trei etichete noi de filă (`navDesign`, `navParts`, `navDocs`), în 7 limbi.
- Titlul paginii Rezumat rămâne „Rezumat”; fila se numește „Documente” (conține și exporturile).
- Nicio funcție scoasă sau mutată în proiect. Nicio schimbare de calcul, de distinctă, de preț sau de 3D.
- Testele de navigare din e2e merg prin `setView(...)`, deci nu depind de butoanele barei; bloc nou „Navigarea — cinci file”.

---

## 5.120.1 — 27 noiembrie 2026

**Română: „Noutăți”, nu „Novități”.**
- Titlul foii cu ce s-a schimbat la fiecare actualizare, în română, e acum „Noutăți” (la cererea lui Liviu, 27.11: cuvântul corect). Schimbat în aplicație, în comentarii, în testul `whatsnew.test.js` și în documentele programului.
- Celelalte limbi nu se schimbă („Novità” în italiană e corect).
- Nicio schimbare de calcul, de distinctă, de preț sau de 3D.

---

## 5.120.0 — 26 noiembrie 2026

**Interfață: miniatura proiectului, ținte de 44 px, listă grupată, glisare pe card (D-195).**
- **Miniatura**: cardul fiecărui proiect arată desenul izometric al primului corp care se poate desena (`projThumb`, același desen ca la pașii de montaj); fără corpuri desenabile, o iconiță. Iconițe lângă piese, corpuri, m² și ml.
- **Glisare spre stânga pe card** (numai atingere): Duplică și Șterge. Folosesc aceleași acțiuni ca din editorul proiectului: limita proiectului gratuit, dialogul de confirmare și „Anulează” rămân. Atingerea imediat după glisare nu deschide proiectul.
- **Ținte de atingere de 44 px**: butoanele mici (iconițe, unelte 3D, „Mobilier”, „Piesă simplă”, bifa din Listă de 26 px) au zonă de atingere extinsă, fără să-și schimbe desenul. Auditul pe telefon găsise 73 de ținte sub 44 px în Generator.
- **Rezumat**: acțiunile de export sunt o listă grupată cu săgeți (un rând pe acțiune), ca în Setările unui telefon, în loc de butoane în grilă.
- Titlul „Proiecte” e mare (28 px); celelalte titluri rămân compacte, ca să nu mănânce din ecranul Generatorului.
- Nicio schimbare de calcul, de distinctă, de preț sau de 3D.

---

## 5.119.1 — 26 noiembrie 2026

**Fișa de montaj pas cu pas, pentru toate tipurile de corp (D-194).**
- Fișa nouă (faze, piese numerotate, „Ai nevoie de”, pictograme) acoperă acum și **masa, patul (inclusiv ladă ridicabilă), biroul, rafturile rotunde/ovale/racordate, nișele, blaturile, lambriul, boiseria și conturul**, plus corpurile fără configurație (piese făcute de mână). Până acum aveau o listă simplă de pași, fără tabelul de feronerie și fără imagini.
- Corpurile fără operații pe model primesc fișa completă: copertă cu imagini (unde există operații), lista pieselor numerotată, tabelul de feronerie (același cod ca la dulapuri, `mHwTable`), scule, pași, cote de control și lista de verificare.
- **Biroul** are pași proprii: cadru, treceri de cablu, blat, corp cu sertare, raft de tastatură; blatul, traversele și raftul de tastatură au etichete proprii în imaginile pașilor.
- Masa și patul: pașii existenți, grupați în faze (Cadrul, Blatul, Somiera și lamelele, Mecanismul de ridicare, Așezarea la locul ei), cu «2 persoane» când corpul trece de 25 kg.
- Faza finală se numește „Finisaj și control” în toate limbile. Cinci chei de fază și cinci texte de birou, în 7 limbi.
- Reparat: titlul blatului arăta „4199×undefined×1”; acum afișează doar cotele care există.
- Nicio schimbare de calcul, de distinctă sau de preț.

---

## 5.119.0 — 26 noiembrie 2026

**Fișa de montaj, pas cu pas (D-194).**
- Pașii unui corp sunt grupați în **faze** cu titlu: Pregătire, Premontaj pe laterale, Carcasa, Așezarea la locul ei, Interior, Sertare, Uși, Mânere și finisaj. O fază fără pași nu apare. Numerotarea pașilor continuă peste faze.
- Fiecare pas cu imagine spune **ce piese** folosește, cu numerele din lista de piese (`Piese 1, 2, 5–6`), luate din modelul de operații, nu scrise în text (D-51).
- „**Ai nevoie de**”: cantitatea și articolul de feronerie la pașii care o folosesc (conectori, plăcuțe de balama, glisiere, suporți de raft, balamale, mânere). Cantitățile sunt cele din deviz.
- Pictograme: **2 persoane** (corp greu), **fixează în perete** (corp înalt sau suspendat), **fără forță** (excentrici, carcasa).
- Imagini mai mari (44 mm), cu imagine nouă la spate și la ridicarea corpului. Treisprezece chei noi în cele 7 limbi.
- Nicio schimbare de calcul, de distinctă sau de preț. Tabelele (piese, feronerie, scule, control) rămân neschimbate.
- Teste: blocul e2e al fișei de montaj (faze, piese, feronerie, «2 persoane», numerotare).

---

## 5.118.0 — 26 noiembrie 2026

**Interfață: bara de jos pe telefon, bara 3D, „Pasul următor” pe cardul proiectului (D-193).**
- Pe telefoane înguste (≤ 420 px) bara de jos are font și spațiere mai mici și etichete tăiate cu „…” dacă nu încap (cele șapte file se atingeau: „Bucătărie”/„Generator”, „Debitare”/„Rezumat”).
- Pe telefon, bara de unelte 3D se estompează la margine și are loc la capăt: arată că defilează (a opta iconiță era tăiată).
- Cardul proiectului are un rând „Pasul următor”, calculat numai din ce se vede deja pe card (piese, piese bifate): fără piese → Generator; piese nebifate → Listă; unele bifate → Listă; toate bifate → Rezumat. Doar duce utilizatorul acolo; nu schimbă proiectul. Patru chei noi în toate cele 7 limbi (`nsStart`, `nsDocs`, `nsLeft`, `nsDone`).
- Butonul „Trimite” din Rezumat (trimite fișierul CSV) se numește „Trimite CSV”, în toate limbile.
- Nicio schimbare de calcul, de distinctă, de preț sau de 3D. Capturi înainte de modificare: telefon 390 px și tabletă 820 px, pe proiectul „Exemplu”.

---

## 5.114.1 — 27 noiembrie 2026

**Ajutor: subiect nou „Modul Șantier pe telefon”**, în cele 7 limbi, în aplicație și pe `/help/`: cum se deschide, ce face fiecare dintre cele patru intrări (Releveu, Poză, Montaj, Recepție), că o recepție cu corpuri nemontate iese ca parțială și că procesul-verbal tipărit urmează regulile Pro (o probă gratuită). Câmpurile de cotă din Releveu aveau deja tastatură numerică (`inputmode`), deci nu s-a schimbat nimic acolo. Fără schimbări de calcul.

---

## 5.114.0 — 27 noiembrie 2026

**Modul Șantier pe telefon (D-192).** Un card „Șantier” sus în Proiecte deschide un ecran complet, cu butoane de cel puțin 56 px, făcut pentru mănuși și lumină slabă, care merge fără semnal. Patru intrări: **Releveu** (deschide tab-ul existent), **Poză** (camera se deschide direct și poza se leagă de proiect), **Montaj** (lista corpurilor proiectului, fiecare cu un buton mare „Montat”; a doua atingere anulează; progres „N din M”) și **Recepție** (cele 7 verificări din fișa de montaj, defecte cu text liber, numele clientului și semnătura cu degetul). După semnare se poate tipări procesul-verbal, cu corpurile montate, verificările, defectele și semnătura; dacă nu toate corpurile sunt montate, recepția se semnează tot și iese ca **recepție parțială**, scrisă în document. Montajul bifat și recepția sunt pe ecran, gratuite; procesul-verbal tipărit trece prin poarta documentelor, ca orice altceva (D-55). Datele stau într-un câmp nou, opțional, `p.site`, pe proiect (un proiect fără el rămâne ca până acum); se sincronizează cu proiectul și intră în backup, iar „Duplică proiectul” nu le copiază. Nu schimbă distinta, geometria sau devizul. Semnătura e locală, nu e semnare la distanță. Specificația: `ebanist-hq/06-design/MOD-SANTIER-v1.md`.

---

## 5.113.4 — 27 noiembrie 2026

**Butoane mai ușor de atins pe ecran tactil.** Butoanele din antet (Client, Ajutor, Cont, Setări), „X”-ul foilor, butoanele cu iconiță, „X”-ul din selectorul 3D și cele din modul Client au acum zonă de atingere de cel puțin 44 × 44 px pe telefon și tabletă, fără să se vadă mai mari. Butoanele barei 3D (34 px) rămân ca până acum, pentru că stau într-un container derulabil. Imaginile din documentele tipărite (semnătură, siglă) au `alt` gol, ca cititoarele de ecran să nu le citească. Fără schimbări de calcul.

---

## 5.113.3 — 26 noiembrie 2026

**Generator pe telefon: mobila nu mai stă sub bara de butoane 3D.** Pe ecrane înguste (canvas ≤ 560 px) bara de sus acoperea vârful mobilei. Vederea 3D măsoară acum cât din partea de sus o acoperă bara, coboară imaginea și o micșorează cu atât, numai în vederea vie. Pozele pentru documente, JPG-ul, clipurile și fișa piesei nu trec prin asta și rămân neschimbate. `audit3d`: 110 + 126 de configurații, 0 suprapuneri noi peste 1 mm. Fără schimbări de calcul.

---

## 5.113.2 — 26 noiembrie 2026

**Bara de jos pe telefon: etichetele nu se mai ating.** Cu șapte taburi, la 390 px „Bucătărie” și „Generator” se citeau lipite. Sub 430 px, etichetele au acum 10 px (9 px sub 360 px) și, dacă un cuvânt tot nu încape (de exemplu „Konfigurator” în germană, „Podsumowanie” în poloneză), se scurtează cu „…” în loc să se suprapună peste vecin. Verificat în cele 7 limbi la 360, 390 și 430 px. Fără schimbări de calcul.

---

## 5.113.1 — 25 noiembrie 2026

**„Tips & Tricks”: încă cinci sfaturi** (duplică proiectul înainte de o încercare riscantă, controalele roșii cu soluții, sugestiile de feronerie care nu se aplică singure, „Tipărește tot”, ce poate face versiunea gratuită), în cele 7 limbi, în aplicație și pe `/help/`. Fără schimbări de calcul.

---

## 5.113.0 — 25 noiembrie 2026

**Ajutor: subiect nou „Tips & Tricks”.**
- Ideea vine de la un utilizator: o secțiune cu sfaturi mici care economisesc timp. E ultimul subiect din foaia „Ajutor” a aplicației și, din aceeași sursă (`ebanist-help.js`, D-109), din `/help/` pe site, în toate cele 7 limbi.
- Cinci sfaturi: duplicarea unui corp, vederea explodată pentru a verifica pozițiile din distinta de debitare, fișa piesei (cote, cant, găuri) și QR-ul de pe etichetă, „Cota de tăiere minus cantul”, „În camera ta”.
- Nicio schimbare de calcul, de distinctă sau de preț. Etichetele de butoane din text sunt verificate de `node --test help.test.js`.

---

## 5.112.0 — 25 noiembrie 2026

**Bucătărie: picioare reglabile rotunde în 3D și soclu prins cu clipsuri (D-190).**
- Setare nouă în Bucătărie, „Soclu”: „Picioare reglabile + soclu cu clipsuri”. Corpurile standard pe soclu (baze, pensile) stau pe **patru picioare rotunde ø50** desenate în 3D, ascunse în spatele soclului; soclul rămâne o fâșie continuă din PAL.
- **Clipsurile soclului** intră în deviz (categoria „Fixare soclu”, Häfele din catalog) și în fișa de montaj, după aceeași regulă ca fâșia de pe cadrul de nivelare: lungime / 600 mm + 1, minimum 2 (`SOC_FRAME`, `verificat:false`). Cele 4 picioare erau deja în deviz; acum se și văd.
- **Distinta pieselor nu se schimbă** (același soclu, aceleași cote); fără setare, bucătăria e cea de dinainte.
- Teste: `cd test && node --test kitchen.test.js` (blocul „Picioare reglabile rotunde…”) și blocul e2e „Bucătărie: picioare reglabile rotunde + soclu clipsat” din `node run.js`.

---

## 5.111.0 — 25 noiembrie 2026

**Bucătărie: extractibil îngust cu coșuri și eroare când sertarul nu încape pe lățime.**
- **Baza extractibilă (cargo)** merge acum de la **150 mm** (înainte 250–300) și are un câmp nou, „Extractibil din catalog”: coșurile Kesseböhmer de 150 mm (side runner și Dispensa Junior Slim 150) la 150 mm, Peka Pinello Cargo la 200 și 300 mm. Corpul primește unitatea din catalogul de extractibile (coșurile se văd în 3D, nu se taie, se cumpără), cu un front pe cadru în loc de sertarul simplu. Fără alegere, corpul e cel de dinainte (sertar simplu + nota către producător).
- **Eroare nouă, blocantă:** dacă lățimea unui corp cu sertar e prea mică pentru sertar (de exemplu 150–220 mm cu glisierele Tandem), „Aplică” se oprește cu „Lățimea … mm e prea îngustă: sertarul nu încape…”. Înainte corpul ieșea fără sertar și fără front, doar cu un avertisment pe care bucătăria nu-l arăta. Minimul vine din sistemul de sertar ales, nu dintr-un număr scris în cod.
- Cotele extractibilelor rămân `verificat:false` (din documentele producătorilor, vezi U.17); găurile lor nu se generează.
- Teste: `cd test && node --test kitchen.test.js` (blocurile „Sertar prea lat…” și „Extractibil îngust din catalog…”).

---

## 5.110.1 — 25 noiembrie 2026

**Fișa de montaj: materialele în limba documentului, fără cuvinte din altă limbă.**
- Finisajul corpului, al frontalelor și al spatelui se afișează acum tradus (înainte rămânea în italiană în toate limbile) și fără grosimea dublată („HDF Alb 3mm 3 mm”).
- Codul articolului Minifix nu mai conține cuvântul „boulon” (era franțuzesc într-un document italian); rămâne numai codul Häfele 262.26.033.

---

## 5.110.0 — 25 noiembrie 2026

**„Tipărește tot” și decupajele la toupie (D-187, etapa A).**
- **Buton „Tipărește tot”** în „Foi pe postazione” (Pro): dosarul întreg al proiectului într-o singură tipărire, în ordinea atelierului — fișa de parcurs, comanda, planul de tăiere, etichetele, foaia toupie (dacă are lucru), foaia cantului (dacă are), fișele de găurire pe pagini A4 peisaj (pagină CSS numită, restul pe pagina implicită), fișa de montaj, procesul-verbal. Documentele se iau de la aceleași generatoare ca butoanele (mecanismul `PRINT_CAPTURE`, ca la Order Rail); un corp care nu se închide oprește tipărirea cu un mesaj. Numai Pro: captura ocolește documentul de probă gratuit.
- **Decupajele (scasso)** — de exemplu prizele din suportul lambriului sau al boiseriei — apăreau doar pe etichetă (✂); acum sunt și pe foaia toupie (lungime × lățime, poziția x/y și muchia de referință) și în traseul etichetei. Ce e deja în operațiile piesei (frezări, contururi) nu se dublează.
- Boiseria cu panou încastrat dădea deja canale (slot) la toupie; lambriul și boiseria fără decupaje nu au prelucrări de toupie, și foaia o spune.
- Teste: blocul „Foi pe postazione” din `cd test && node run.js`.

---

## 5.109.0 — 25 noiembrie 2026

**Fișa de parcurs (D-187, etapa A).** În „Foi pe postazione”, primul card: o pagină pe proiect, cu un rând pentru fiecare postazione care are lucru (toupie, foratură și bordatrice dispar când nu au) — număr de piese sau de fișe, foile ei, și casete goale *Început / Gata / Inițiale*, plus cinci linii pentru probleme, reluări, note. Antet cu proiect, client, termen (dacă e setat), numărul de piese și corpurile cu cote. Document de probă gratuit sau Pro, ca restul.
- Teste: blocul „Foi pe postazione” din `cd test && node run.js`.

---

## 5.108.0 — 24 noiembrie 2026

**„Foi pe postazione”: hârtie întâi, fără cont și fără scanare (D-187, etapa A, punctul 2).**
- **Buton nou „Foi pe postazione”** (în grupul „Tăiere și furnizor”): un ecran cu cele 7 postazioni în ordinea în care trece piesa — Magazie (lista de comandă), Sezionatrice (planul de tăiere și etichetele), Toupie, Bordatrice (foaia cantului), Foratură (câte o fișă A4 pentru fiecare piesă cu găuri), Asamblare (fișa de montaj), Expediție (proces-verbal de predare). Fiecare buton trece prin porțile documentului respectiv (document de probă gratuit, Pro). Postazioni fără lucru (ex. toupie când nu sunt canale) se arată „nimic de făcut aici”, fără buton.
- **Foaia toupie** (nouă): piesele cu canale, locașuri sau frezări, cu cote (lungime × lățime × adâncime) și fața.
- **Același cod rX** pe etichetă, pe planul de tăiere, pe foaia cantului, pe foaia toupie și pe fișele de găurire (colțul de sus), ca o piesă să se regăsească pe hârtie; înainte eticheta purta doar numărul de ordine din serie.
- Avertismentul „nicio comandă legată” de pe planul de tăiere apare numai cu modulul Atelier activ (pe hârtie nu are sens).
- **Paginile juridice** (`termeni.html`, `rambursare.html`): „documente de fabricație” și echivalentele, ca în aplicație.
- Teste: `cd test && node run.js` (blocul „Foi pe postazione”) și `node --test atelier.test.js`.

---

## 5.107.0 — 24 noiembrie 2026

**Atelierul Dolceacqua pornește pe hârtie: etichete cu traseu, postazioni aliniate, nume clare (D-187).**
- **Eticheta** arată traseul piesei prin atelier (ex. Tăiere › Cant › Găurire › Montaj, în limba aplicației), calculat din cant, găuri și canale/frezări; accesoriile nu au traseu. Sub codul QR, o literă: **P** (fișa piesei, fără cont), **E** (comandă Atelier, cere cont), **T** (datele piesei ca text).
- **Postazioni:** apar *toupie* și *foratura* (necesită valorile noi din `atelier_station`, migrarea `20261124_atelier_stations.sql`, aplicată în producție); *cnc* și *verniciatura* rămân valide, dar nu se mai oferă la invitații, iar în panou apar doar dacă au evenimente.
- **Proiect schimbat după comanda Atelier:** la tipărirea etichetelor se spune că QR-urile de comandă nu se tipăresc (înainte treceau în tăcere la codul propriu).
- **Redenumire:** „documente de atelier / workshop documents / documents d'atelier / documenti di laboratorio / Werkstattunterlagen / dokumenty warsztatowe / documentos de taller” → „documente de fabricație” și echivalentele (ro, en, fr, it, de, pl, es). Paginile juridice (`termeni`, `rambursare`) nu s-au schimbat.
- Teste: `cd test && node --test atelier.test.js`.

---

## 5.106.0 — 23 noiembrie 2026

**Contul se vede: cine a plătit află că se poate regăsi cu e-mailul și parola (D-186).** Continuarea lui D-185.
- **Ecranul Pro (numai pe web):** fără cont, un bloc „Ai plătit deja Pro? Autentifică-te…” cu butonul „Conectează-te sau creează cont” (deschide fereastra Cont); cu cont, „Conectat ca …” și „Verifică din nou din cont”, care cheamă `proFromAccount(true)` și spune ce s-a întâmplat (activat / nimic găsit / confirmă întâi e-mailul / fără rețea). Pe Android blocul nu apare;
- **Fereastra Cont:** rând nou care spune ce aduce contul (proiecte, catalog, stoc pe orice dispozitiv; Pro pe site cu aceeași adresă; în aplicația Android, Pro îl gestionează Google Play);
- **Ecranul „Bun venit”:** a patra linie, „Creează un cont ca să ai proiectele (și Pro) pe orice dispozitiv”;
- textele în toate cele 7 limbi (`I18N`, `AUTH_I18N`); în Noutăți: intrarea 5.106.0;
- test: `node --test pro-account.test.mjs`.

---

## 5.105.0 — 23 noiembrie 2026

**Pro legat de cont, pe web (D-185).** Cine intră cu e-mail și parolă nu mai copiază codul `sub_…` pe fiecare dispozitiv.
- funcție nouă `/api/pro-account` (`netlify/functions/pro-account.js`): primește jetonul sesiunii Supabase, află de la Supabase adresa contului și caută la Stripe abonamentele active ale lui Ebanist Pro (și Founders nerambursat) plătite cu acea adresă (`codesFor`, aceeași căutare ca „Primește codul pe e-mail”);
- **numai adresa confirmată** a contului; adresa nu vine din cerere; 6 cereri pe oră pe cont; fără tabel nou și fără nimic păstrat (abonamentul rămâne la Stripe);
- aplicația (`proFromAccount`) o cheamă după autentificare și la fiecare pornire cu cont, numai dacă dispozitivul nu e Pro, nu e aplicația Android și e rețea; verifică fiecare cod prin `/api/pro` și activează licența ca la un cod lipit (`kind:"stripe"`), cu mesajul „Pro activat din contul tău ✓” în 7 limbi;
- adresa contului diferită de cea a plății → nu se găsește nimic, rămâne codul lipit; pe Android decide numai Play (D-54);
- în Noutăți: intrarea 5.105.0, în 7 limbi;
- test: `node --test pro-account.test.mjs` (9).

---

## 5.104.0 — 23 noiembrie 2026

**Pagina „Noutăți” în aplicație (D-184).** La cererea unui utilizator: „Unde găsesc descrierea a ce s-a făcut la fiecare actualizare?”
- foaie nouă, deschisă din butonul **?** (primul rând din Ajutor, „Noutăți · versiunea …”) sau cu `#news`; lista versiunilor 5.95.0–5.104.0, cea mai nouă deschisă, cu data scrisă în limba aplicației; la sfârșit, link spre blog pentru restul;
- textele sunt în `app/ebanist-whatsnew.js` (pur, 7 limbi, în cuvintele utilizatorului); telemetria și reparațiile interne nu intră;
- regulă: o versiune care schimbă ce vede sau ce poate face utilizatorul adaugă o intrare, în toate cele 7 limbi, odată cu CHANGELOG.md; `whatsnew.test.js` verifică limbile, ordinea și că fiecare intrare e în CHANGELOG;
- test: `node --test whatsnew.test.js`.

---

## 5.103.0 — 23 noiembrie 2026

**„Deschide ușile și sertarele” direct în „Camera în 3D” (D-183).**
- butonul e acum în fereastra camerei 3D (înainte exista numai sub planul de la releveu, ca „Ante aperte”); se aplică tuturor corpurilor deodată, ușilor și sertarelor, iar corpurile care se lovesc sunt semnalate ca înainte;
- textul butonului e în toate cele 7 limbi (`room3dOpenAll`).

## 5.102.0 — 23 noiembrie 2026

**„Camera în 3D” arată mânerele și conturul real al pieselor; bandă LED sub corp (D-182).**
- mânerele bară (cu tije) apar în camera 3D, în finisajul din catalog (alamă/auriu, inox, negru), pe uși și pe sertare;
- piesele cu contur liber (rafturi cu colț rotunjit, panouri) se desenează cu forma lor exactă, nu cu dreptunghiul lor;
- `ledRuns: [{on:"plinth"}]`: bandă LED orizontală sub corp, pe fața soclului (rând „Striscia LED”, lumină pe podea în 3D); fără soclu nu se emite nimic.

## 5.101.0 — 23 noiembrie 2026

**Benzi LED verticale, uși fără mâner, mânere aurii, oglindă (D-182).**
- `ledRuns` pe corp: bandă LED 6×6 verticală pe lateralul stâng sau drept (canal în piesă, rând „Striscia LED” pe bandă, lumină în „Camera în 3D”), pe lângă „led: sub plafon”;
- `fronts[].handle = "none"`: o ușă fără mâner (uși de sus cu apăsare); celelalte uși ale corpului își păstrează mânerul;
- două mânere bară alamă/auriu (192 și 384 mm), generice, marcate estimare (`chk`, `est`), în 7 limbi;
- oglindă argintată 4 mm ca material (`specchio_4`, fișier nou `data/materials-glass.json`), desenată în 3D cu textura `mirror`;
- rafturile cu colț rotunjit și panourile riflate se fac cu piesele cu contur existente (contur liber și canale), fără funcții noi.

## 5.100.0 — 22 noiembrie 2026

**Butonul „Evaluează Ebanist în Google Play" se vede (D-181).**
- Exista din 5.19.0, dar stătea în grupul pliat „Abonament" din Setări; acum e în „App și aspect", lângă „Sugerează o funcție", cu o stea;
- Apare numai în aplicația Android (are nevoie de puntea nativă `rateStore`) și deschide pagina din Play; textul spune unde se evaluează, în toate cele 7 limbi;
- Pâlnia primește evenimentul anonim `rv_btn`, ca să vedem câți îl apasă, separat de `rv_ask` (cererea automată);
- Numai web: aplicația Android încarcă ebanist.com, deci nu cere o versiune nouă în Play.

---

## 5.99.0 — 22 noiembrie 2026

**Un document de probă gratuit, cu filigran (D-180).**
- Cine nu e Pro poate tipări o singură dată, pe dispozitiv, un document la alegere (distinctă PDF, fișă de montaj, elaborat tehnic, foaia de montaj A3, etichete, comandă, pașaport, proces-verbal, documentele atelierului). Iese cu filigranul „versiune gratuită", iar după tipărire se oferă Pro;
- CSV, JPG, STL, DXF, pachetele și trimiterile rămân Pro, fiecare cu poarta lui; după probă, orice document cere Pro ca până acum;
- Pâlnia primește evenimentul anonim `doc_sample` (motivul documentului), ca să vedem dacă proba aduce plăți.

---

## 5.98.3 — 22 noiembrie 2026

**Lista pieselor din Constructor, grupată pe funcție.**
- Cu 8 piese sau mai multe, lista „Piese” are antete: Corp, Rafturi și despărțitori, Uși și fronturi, Sertare, Altele, fiecare cu numărul pieselor. În grup, ordinea din distinctă rămâne; numerotarea pieselor e neschimbată. Textele sunt în 7 limbi.
- Numai afișare în panou: distinta, găurirea, 3D-ul și exporturile nu se schimbă.

---

## 5.98.2 — 21 noiembrie 2026

**Ecranul „Bun venit”: trei rânduri cu pictogramă în loc de un bloc de text.**
- Cele trei idei (generează, documente de atelier, poza camerei) sunt carduri cu pictograma într-un chenar auriu. Textele și butoanele sunt neschimbate, în toate cele 7 limbi.
- Numai CSS; distinta, găurirea și 3D-ul nu se schimbă.

---

## 5.98.1 — 21 noiembrie 2026

**Telefon: bara 3D într-un singur rând și antet cu mai mult loc pentru numele proiectului.**
- Sub 560 px, butoanele din bara de sus a 3D-ului nu mai trec pe două rânduri peste mobilier: stau într-un singur rând care se derulează, cu margine estompată. Pe ecrane mari, neschimbat.
- Sub 420 px, antetul are marginile și golurile mai mici, deci numele proiectului se taie mai târziu.
- Numai CSS; distinta, găurirea și 3D-ul nu se schimbă.

---

## 5.98.0 — 20 noiembrie 2026

**Telemetrie Play: de ce nu se vede ecranul Pro sau de ce nu se termină plata (D-179).** Numai pentru noi, nu schimbă nimic pentru utilizator.
- `pw_unavail` poartă acum și **codul numeric Play** (`rc`: BillingResponseCode, listă închisă). Eveniment nou, `pw_fail`: «cumpără» n-a ajuns la plată, cu `code` (`canceled` / `error` / `unavailable`) și `rc`. Rezumatul `/api/funnel` are `byRc` și `byFail`; `byCode` rămâne cum era.
- Unește liniile de lucru: versiunile 5.95.0–5.95.2 din această linie (comutatorul «Statistici anonime», clape inegale, lovituri în Camera 3D, sertare în Racordat, corecții de găurire din fuzz) intră pe lângă 5.95.0/5.96.0 (Modul Client), care aveau același număr.
- Test: `node --test funnel.test.mjs`.

---

## 5.97.0 — 20 noiembrie 2026

**Modul Client: poze, camera întreagă, extra la preț, propunerea trimisă (D-178).**
- **Poze pe orice articol.** În Catalog, butonul „Foto” apare acum la **orice** material și la articolul ales în fiecare categorie de feronerie, nu doar la cele proprii (poza stă în `settings.photos`, local, intră în backup cu setările; 360 px JPEG). La client, finisajul cu poză o arată în swatch și într-o bandă mare a alegerii curente; feroneria cu poză, o miniatură.
- **Scena întreagă.** Butonul nou din bara 3D: **„În camera ta”** când proiectul are releveu cu corpuri așezate, altfel **„Toată compoziția”** (corpurile alăturate pe un perete, într-o cameră de prezentare). Folosește aceeași construcție ca „Camera în 3D”, cu finisajele, feroneria și extra alese de client; proiectul se înlocuiește în memorie numai cât durează randarea și se pune la loc, nimic nu se salvează.
- **Extra la preț separat:** LED, un raft în plus, un sertar în plus, ca bife cu „+ €”. Se oferă numai ce se aplică corpului, nu deschide niciun control roșu nou (încercat pe copie, ca la soluții) și costă > 0. Pe corpuri cu cote absolute / blocuri de sertare / fronturi proprii nu se oferă raft sau sertar. La semnare intră în proiect prin `generateInto` și apar pe PDF-ul ofertei.
- **Trimiterea propunerii:** butonul „Trimite propunerea” compune o imagine (JPG, 1080 px: mobilierul în 3D, finisajele, prețurile, totalul) și o dă foii de partajare a telefonului; fără foaie, o descarcă. E o **propunere**, nu o ofertă acceptată, deci fără semnătură. Semnarea la distanță cere server și o decizie juridică și nu e în această versiune.
- Test: `node --test present.test.js` (19) + blocul «Modo cliente» din `run.js`.

---

## 5.96.0 — 20 noiembrie 2026

**Modul Client: clientul alege și feroneria (D-177).**
- Secțiunea **Feronerie** în prezentare: balamale, glisiere de sertare și mânere, cu marcă și nume din catalog, fără cod de articol. Alegerea scrie în `cfg.hwSel` (același câmp ca în Constructor), iar prețul se recalculează prin același `projectCosts`.
- Se oferă numai ce **nu mută nicio cotă** (încercat pe o copie: distinta cu alegerea = distinta de dinainte), are preț în catalog, nu e exclus de regulile de potrivire ale corpului și are un nume scurt, fără cod. Balamalele încastrate nu se schimbă cu cele aplicate. Cel mult 6 opțiuni pe categorie; cu mai puțin de 2, secțiunea nu apare.
- Feroneria aleasă apare în fereastra de semnare și pe PDF-ul ofertei; la semnare intră în proiect (un corp cu piese tăiate nu se regenerează, ca la finisaje).
- Test: `node --test present.test.js` + blocul «Modo cliente» din `run.js`.

---

## 5.95.0 — 20 noiembrie 2026

**Modul Client: prezentarea proiectului, cu grafică și detalii (D-177).**
- **Antet de prezentare:** „Propunere pentru {client}”, numele proiectului mare, linie aurie; sub el, 3D-ul pe același fundal cu lumină caldă (întunecat în tema întunecată). Lățime / înălțime / adâncime în trei carduri de sticlă lângă mobilier.
- **«Cum arată»:** schemă a frontului în proiecție oblică, cu cote și adâncime, colorată cu finisajele alese (lemnul are model); se schimbă la fiecare atingere de finisaj. Schemă orientativă — spune asta pe ecran.
- **«Ce include»:** uși, sertare, rafturi, bară de haine, mânere, LED, soclu, spate închis, ca plăci cu pictogramă; numai ce are corpul.
- **«Ce urmează»:** confirmare → producție → montaj, fără termene promise.
- **Prețul se numără** de la cel arătat la cel nou (0,5 s; fără animație dacă sistemul cere mișcare redusă), iar textul final e scris întâi, deci cifra e mereu cea din calcul.
- **Fereastra de semnare** arată rezumatul pe mobile (finisaje și preț), iar confirmarea are o animație scurtă.
- **Corectat:** dacă Studioul avea cotele pornite (PC), clientul vedea cotele interne ale pereților în 3D; acum modul Client le oprește.
- Neschimbat: prețul (același calcul ca devizul), distinta, cotele, semnătura, ieșirea prin apăsare lungă. Fișiere noi: `ebanist-present.js` (pur) și `ebanist-present-i18n.js` (7 limbi). Test: `node --test present.test.js` + blocul «Modo cliente» din `run.js`.

---

## 5.94.5 — 20 noiembrie 2026

**Proiectele demo: numele corpurilor sunt în limba aplicației.**
- Până acum chipurile din Genera («S4 Clapă sus», «C2 Console doors», «R1 Desk»…) amestecau româna cu engleza oricare ar fi fost limba. Acum se traduc la încărcarea copiei demo, în cele 7 limbi (ro, it, en, fr, de, pl, es); codul («S4», «C2») și cotele rămân.
- Distinta, piesele și devizul sunt neschimbate; hash-ul de referință al demo-urilor nu mai ține cont de nume. Test: `node --test demo-names.test.js`.

---

## 5.95.2 — 20 noiembrie 2026

**Două defecte de găurire găsite de fuzz, corectate.**
- **Dornuri suprapuse la îmbinările scurte:** când o îmbinare cu Minifix are între 130 și ~172 mm, cele două dornuri (câte unul lângă fiecare excentric, spre mijloc) ajungeau la câțiva mm unul de altul, deci găuri suprapuse (control V5). Acum al doilea dorn se omite dacă ar cădea peste primul.
- **Filler prea îngust pentru Keku:** linia găurilor Keku e la 37 mm de muchie; un filler mai îngust decât 43 mm primea gaura masculului în afara piesei (control V1, 50 de cazuri la 1500 de configurații). Acum nu primește Keku, cu avertisment nou (7 limbi): se prinde altfel.
- Distinta și 3D nu se schimbă; se schimbă numai găurile în aceste două cazuri limită.

---

## 5.95.1 — 20 noiembrie 2026

**Sertare în deschiderea corpului Racordat (D-176).**
- Câmp nou, **„Sertare în deschidere”** (0–8), sub „Deschidere în față”, numai la Racordat cu deschidere. Un corp cu sertare **obișnuit** (aceeași carcasă, aceleași sertare, aceeași feronerie ca la corpul standard; ca la corpul cu sertare al biroului) stă în deschidere: lățimea = deschidere − 4 mm, între fund și tavan, cu fața sertarelor exact în planul frontului, la 2 mm de capetele fâșiilor.
- Distinta primește corpul (marcat „B”) și fronturile de sertar; glisierele, mânerele și îmbinările se numără și se găuresc ca la un corp standard de aceleași cote (verificat: același număr de operații).
- **Rafturile trebuie să fie 0** (un raft pe toată lățimea ar trece prin corpul cu sertare), iar **ușa din deschidere și sertarele nu merg împreună**; ambele ies ca erori declarate. Sub 254 mm lățime de deschidere sau sub 290 mm adâncime, tot eroare declarată.
- La **Rotund și Oval nu există sertare** (sertar în segment de cerc, fără feronerie standard): câmpul nu apare, iar valoarea din AI se ignoră.
- **Corectat:** la o deschidere mare de racordat, frontul rămas pe lângă colț e scurt și cele două îmbinări ale plăcii aveau dornurile la câțiva mm unul de altul (eroare de pre-flight V5). Sub 190 mm de front rămas, placa se ține numai de lateral.
- Asistentul AI cunoaște câmpul (`rDrawers`); fuzz-ul nostru (seed 7 și 11 × 2500) acoperă acum sertarele, mecanismele basculante și clapele inegale, fără coliziuni.

---

## 5.95.0 — 20 noiembrie 2026

**Trei completări.**
- **Statistici anonime, cu comutator:** Setări → „Datele tale” → „Statistici anonime”. Implicit bifat (trimite, ca până acum); debifat, nu pleacă niciun eveniment (nici deschiderea aplicației, nici ecranul Pro, nici articolele de catalog). Se aplică pe loc și rămâne în setări și în backup. Politica de confidențialitate (RO/IT/EN) spune unde se oprește.
- **Clape inegale la mecanismele bi-fold** (Blum HF top, Hettich Lift Advanced HF, Häfele Free fold): câmpul nou „Înălțimea clapei de sus”, vizibil numai la aceste sisteme; gol = clape egale, ca înainte. Clapa de jos primește restul, minus rostul de 3 mm. Între 100 mm și restul minus 100 mm; în afara limitelor, eroare declarată. Raportul clapelor nu e verificat pe fișa producătorului, deci apare un avertisment. Merge și în 3D, în camera 3D și în asistentul AI (`liftUpper`).
- **Camera 3D, „Ante aperte”:** ușile, clapele sau sertarele deschise care lovesc alt corp sunt semnalate în rândul de sub cameră („Deschise, lovesc: A → B”). Comparația e pe gabarit, cu 10 mm toleranță, numai între corpuri diferite.

---

## 5.94.4 — 20 noiembrie 2026

**Ușile basculante se deschid și în „Camera în 3D” (butonul „Ante aperte”).**
- Până acum doar ușile pe balamale, sertarele și ușile pliante se deschideau în cameră; cele basculante rămâneau închise. Acum se deschid ca în vizorul corpului: rotație pe muchia de sus a frontului, în față, cel mult 90°; la frontul în două piese clapa de jos se pliază peste cea de sus; la mișcare paralelă (Blum HL top, Häfele Free up) ușa urcă peste corp și iese 25 mm.
- Se calculează în sistemul corpului și apoi trece prin aceeași mutare ca restul (perete, abatere, rotire), deci merge pe orice perete, nu doar pe unul paralel cu axa X.
- Nu s-a schimbat nimic la corpul singur sau la distinctă.

---

## 5.94.3 — 20 noiembrie 2026

**Fronturi în două piese la mecanismele bi-fold (D-174).**
- **Blum AVENTOS HF top, Hettich Lift Advanced HF și Häfele Free fold** au frontul în două clape. Până acum ieșea o singură ușă; acum distinta are **«Anta basculante (1/2)»** (sus) și **«(2/2)»** (jos), aceeași lățime, înălțimi întregi, cu 3 mm rost între ele. Clapele sunt egale (sursa Häfele: «1:1»; la Blum, TKH = FHo×2 + rosturi); la rest impar, cea de jos are 1 mm în plus. Clape + rost = înălțimea frontului de dinainte.
- **Mecanismul, mânerul și SERVO-DRIVE se numără o singură dată pe ușă**, nu pe clapă. Controlul de închidere nu numără lățimea de două ori.
- **3D:** clapa de sus se deschide cel mult 90°, ca o ușă întreagă; clapa de jos se pliază peste ea (cele două plăci se ating, nu se suprapun) și nu intră în corp. Brațele mecanismului se desenează o singură dată.
- **Avertisment nou:** balamalele de legătură dintre clape nu sunt în catalog și nu se numără; se adaugă după fișa producătorului.
- Sistemele cu o singură clapă (HK, HL, HS, Free flap, swing, space, up) nu se schimbă. Clape inegale nu sunt acoperite.

---

## 5.94.2 — 20 noiembrie 2026

**Asistentul AI cunoaște mecanismele basculante și deschiderea corpurilor rotunde.**
- Câmpul **`lift`** (id-ul mecanismului: Blum AVENTOS, Hettich Lift Advanced, Häfele Free) intră în schema AI, ca enum din catalog: „corp suspendat cu ușă care se deschide în sus, Aventos HK-S” ajunge direct la ușa basculantă. Un id necunoscut se respinge cu avertisment, nu se ghicește.
- Câmpurile **`rOpen`** (deschiderea în față, 5.94.0) și **`rDoor`** (ușa din deschidere, 5.94.1) la Rotund/Oval/Racordat: schema, textul de instrucțiuni, plafoanele (`rOpen` 0–800, `rDoor` 0–1) și etichetele din fereastra de confirmare. Valorile în afara limitelor reale ale corpului ies din constructor ca eroare declarată.
- Nu s-a schimbat nimic în geometrie sau în distinctă.

---

## 5.94.1 — 20 noiembrie 2026

**Ușă în deschiderea Rotundului, Ovalului și Racordatului (D-172).**
- Câmp nou, **„Ușă în deschidere”** (Fără / Cu ușă), sub „Deschidere în față”; apare numai când deschiderea e completată.
- **Rotund/Oval: „Anta curva”** = arcul scos din fâșie, cu aceeași rază și același unghi, piesă separată; 2 mm rost pe fiecare margine și sus/jos. Fâșia + ușa + rosturile = circumferința (verificat). Distinta spune unghiul, raza și planul de tăieturi (kerf) pentru îndoire.
- **Racordat: „Anta (racordato)”**, ușă plată pe lățimea deschiderii, în planul frontului, cu 2 mm rost.
- Grosimea ușii vine din materialul de front. Partea balamalei: aceeași alegere ca la ușile obișnuite („stânga/dreapta”).
- **3D:** „Deschide” rotește ușa spre față, cu pivotul la capătul ei (nu în corp).
- **Nu se generează balamale sau mâner** (nu există feronerie standard pe arc și nu e măsurat în atelier): ușa e o piesă de debitat și de îndoit, nu o ușă cu feronerie. Fără câmp, corpul rămâne cel din 5.94.0.

---

## 5.94.0 — 20 noiembrie 2026

**Rotund, Oval și Racordat cu deschidere în față (D-171).**
- Până acum erau trei corpuri complet închise: rafturile existau în distinctă, dar nu se vedeau, iar uși sau sertare nu aveau pe ce să stea. Câmp nou, **„Deschidere în față”** (grupul „Corp și dimensiuni”): la **Rotund/Oval** în grade pe arc (20–160°, centrată pe față), la **Racordat** în mm (100 până la frontul drept dintre raze). Gol sau 0 = corpul închis, exact ca înainte (distinta și 3D identice, verificat).
- **Rotund/Oval:** fâșia devine un singur arc, cu lungimea arcului rămas (de exemplu cerc Ø600 la 120°: 1257 mm în loc de 1885). Prinderile din lateral (stânga, dreapta) rămân, cele din față dispar; pozițiile se măsoară pe arc, de la marginea deschiderii.
- **Racordat:** fâșia se desparte în două (stânga și dreapta), fiecare de la spate, pe lateral, în jurul colțului și pe front până la margine; distinta spune „Fâșie racordată × 2”.
- Fundul, tavanul și rafturile rămân discuri/plăci întregi. Valori în afara limitelor: eroare declarată. Eticheta câmpului e tradusă în cele 7 limbi.
- Încă nu există: uși și sertare pe aceste corpuri (urmează uși curbe, apoi eventual sertare).

---

## 5.93.3 — 20 noiembrie 2026

**Patul cu ladă ridicabilă se ridică în 3D; opțiunile de sub pat se văd.**
- **„Deschide” ridică somiera** (cadrul cu doage sau panoul) pe balamalele de la cap, la picioare, până la unghiul pistoanelor (cel mult 45°). Înainte nu se mișca nimic.
- **„Depozitare sub pat”** (cutii pe rotile, sertare laterale, ladă ridicabilă) stă în grupul „Fronturi și suport”; acum acel grup se deschide singur când alegi tipul Pat.

---

## 5.93.2 — 20 noiembrie 2026

**Triajul coliziunilor din auditul fuzz (D-78): două defecte reale reparate, restul erau false alarme.**
- **Pat:** doagele erau mereu 14, de 68 mm; la un pat scurt (sub ~1070 mm) se suprapuneau. Acum sunt cel mult 14 și numai câte încap; un pat de lungime normală rămâne cu 14, deci distinta lui nu se schimbă. Sub două doage, eroare declarată.
- **Masă:** una prea mică pentru patru picioare de 70 mm plus zarge avea picioarele suprapuse. Acum dă eroare declarată cu dimensiunea minimă.
- **Corpuri rotunde, ovale, racordate:** cele 330 de „coliziuni” din fuzz (bază, tavan și rafturi × lateral) erau o greșeală a auditului, care compara cu dreptunghiul întreg al lateralului curb. Acum compară cu banda lui; piesele nu se suprapun (verificat și invers: o bază mărită cu 8% e prinsă).

---

## 5.93.1 — 20 noiembrie 2026

**Ușa escamotabilă pe corp standard nu mai dă controlul roșu I4.**
- Controlul „fronturile + rosturile = deschiderea” nu se aplică ușii escamotabile (intră în corp, lățimea vine din formula producătorului). Acum se verifică altceva: nicio ușă mai lată decât deschiderea interioară. Înainte, orice corp cu ușă escamotabilă era blocat la export (D-168, neacoperit).

---

## 5.93.0 — 20 noiembrie 2026

**Ușa basculantă se deschide cel mult 90° și contor anonim pe articole (D-170).**
- **Ușa basculantă în 3D:** înainte urca cât toată înălțimea ei și apoi se răsturna 95–110° peste corp („se dă peste cap”). Acum face o singură rotație pe muchia de sus, în sus și spre față, **cel mult 90°** (mai puțin dacă producătorul dă un unghi mai mic), fără să treacă prin lateral, raft sau tavan. Ușile cu mișcare paralelă (HL, Free up) nu s-au schimbat. Desenul rămâne schematic.
- **Statistică anonimă pe articole, pentru producători:** când un articol din catalog (Blum, Häfele, Hettich, Lamello, Festool …) intră într-un proiect, pleacă un singur eveniment `hw_use` cu marca, familia și codul articolului, o dată pe sesiune și articol. Fără cantități, cote, nume de proiect, fără articolele adăugate de tine și fără IP sau identificator de dispozitiv. Rezumatul pe marcă e în `/api/funnel` (`byBrand`), numai cu `FUNNEL_KEY`. Politica de confidențialitate e la zi în trei limbi.

---

## 5.92.0 — 20 noiembrie 2026

**Cotele de găurire din Scheda Misure, secțiunea A, sunt verificate pe piese reale (D-169).**
- Verificate în atelier, pe proiectul mic Cetinic: balamala Blum (cupă, dornuri, placuță), Minifix, dorn Ø8, Confirmat 7×50, glisierele de sertar, mânerul cu două găuri sau buton și suportul de raft. Mobilierul s-a asamblat fără abateri.
- **DXF, fișa pieselor și avertismentul „cote neverificate”:** pe un corp făcut numai din aceste familii, stratul DXF nu mai are sufixul `_NEVERIF`, iar antetul de avertizare dispare. Orice altceva rămâne marcat: Lamello, Festool, gola, raza, anti-curbare, LED, blat, pat, masă, balamale și glisiere alese din alte mărci, mâner încastrat sau pe muchie, canalul spatelui.
- Fiecare operație de feronerie poartă `ver: true|false`; modelul e `verificat` numai dacă toate operațiile lui sunt verificate. `HW_DRILL.verificat` (steagul global) rămâne `false`.
- Distinta, prețurile și 3D-ul nu se schimbă.

---

## 5.91.0 — 20 noiembrie 2026

**Trei proiecte demo, gata de arătat clienților (FAZA T).**
- **Proiecte → „Proiecte demo”:** Living „Noir & Noce” (perete TV, 15 corpuri), Bucătărie „Beton & Stejar” (insulă, 26 de corpuri) și Dormitor „Stejar & Textil” (dressing, pat cu ladă, birou, 11 corpuri). Se încarcă o copie, nu se atinge niciun proiect al tău, nu se numără în limita gratuită; exportul rămâne Pro. Textele sunt în 7 limbi.
- **Construite prin motorul aplicației**, fără piese scrise de mână: uși care se ridică cu SERVO-DRIVE, E-Drive, Gola, sertare Legrabox cu TIP-ON, uși pliante și glisante, ridicător TV, 5 benzi LED, blat ceramic cu îmbinare la 45°. Zero controale blocante; distinta, găurirea și foile sunt verificate de teste.
- **LED în Camera 3D:** bila luminoasă, halou și până la 10 lumini punctuale; senzorul de pe ușă aprinde la „Deschide”.
- **Reparat:** ușile „ramă + sticlă” se deschid acum și sticla se vede (înainte erau placă plină).
- **Constructor:** `node tools/showcase-build.cjs` regenerează demo-urile; fișierele sunt în `app/demo/` (cu README și scenarii de clip).
- Neverificat/nefăcut: prețurile feroneriei noi sunt 0 în devizul demo; ușile escamotabile pe corp standard dau mereu controlul I4 (raportat, nereparat).

---

## 5.90.0 — 20 noiembrie 2026

**109 de decoruri Egger de PAL și 9 texturi noi.**
- **Catalog Egger:** 45 de uni (W1000, W1100, U-urile), 38 de lemn (stejari Halifax și Bardolino, frasin, nuc, fag, mesteacăn, arțar, castan, salcâm, hickory, eucalipt, stejar termo), 9 piatră, 8 textil, 5 metal, 4 beton. Codul, structura și numele sunt cele de pe paginile oficiale egger.com (citite pe 19.11.2026), cu linkul sursei pe fiecare. Culoarea e media imaginii oficiale a mostrei și rămâne „neverificată” până la compararea cu mostra fizică. Grosime 18 mm, fără prețuri (sunt ale tale).
- **Texturi 3D:** pin, fag, cireș, arțar, wenge, beton, piatră, in și metal periat, cu licențe CC0 (metalul e generat). Decorurile noi se văd diferit; materialele vechi se desenează exact ca până acum.
- **Selectorul de materiale:** filtre pe furnizor și familie, căutare după cod (cu sau fără spațiu), nume în orice limbă sau numele oficial. Catalogul din Setări arată primele 40 și „Arată toate”.
- **Nimic nu se schimbă în proiectele existente:** aceleași id-uri, același material implicit.
- Teste: 2341 unitare, 1106 în browser.

---

## 5.89.0 — 20 noiembrie 2026

**Selectorul de feronerie, etapele H.4 și H.5.**
- **Catalogul (Setări):** un rând pe categorie, cu articolul implicit (marcă, nume, cod, preț) și „Schimbă", care deschide același selector în mod catalog. Preț și cod se editează pe articol; filtrul „Doar articole cu preț de completat" arată câte au preț 0; articolele proprii se creează ca până acum. Un backup făcut cu 5.87.0 se restaurează cu aceleași alegeri.
- **Recomandări din regulile existente:** în „Recomandate" ordinea urmează potrivirea (cele mai puține balamale, cea mai mare rezervă de sarcină la suspendare), cu o linie „de ce" din date. La un slot fără alegere apare „Sugestie: …" cu „Aplică"; nu se sugerează nimic când o limită e necunoscută, iar nimic nu se aplică singur.
- **LED pe corp:** bandă, driver, dimmer, întrerupător și cablu de rețea se aleg pe corp, în „Iluminat"; numărul și prețul urmează alegerea. Fără alegere, rezultatul e identic cu cel de dinainte.
- **Sertare:** toate sistemele sunt alegibile, cu verificare; cele vechi, fără limite în date, stau la „Potrivite". Insigna balamalei spune ce limită e depășită.
- **Tabletă:** selectorul e dialog centrat de la 700 px.
- **Încă nu:** găurile dimmerului LED urmează tot articolul Loox; prețurile articolelor noi rămân de completat.
- Teste: 2318 unitare, 1099 în browser.

---

## 5.88.0 — 20 noiembrie 2026

**Selectorul unic de feronerie (FAZA H, D-166).** După 5.87.0 catalogul are peste o mie de articole, iar alegerea era liste plate pe categorie, în patru locuri ale formularului. Acum, în „Feronerie corp", un singur panou are câte un rând pe funcție, iar alegerea se face dintr-un selector cu căutare.
- **Panou pe sloturi:** balamale, deschidere, uși care se ridică, uși glisante/în perete/aripă, sertare, colț și extractibile, îmbinări, suspendare, rafturi, iluminat, altele. Fiecare rând arată alegerea curentă (marcă, nume, cod sau „implicit — …"), numărul de avertismente și „Schimbă". Rândurile care nu se aplică corpului curent sunt ascunse; sus, rezumatul „alegeri · avertismente" și lista avertismentelor.
- **Selector** (foaie jos pe telefon, dialog pe ecran mare): căutare peste nume, cod, marcă și familie, fără diacritice și fără diferență de majuscule (Häfele = hafele); filtre pe marcă și categorie, cu numărul de rezultate; „Doar ce se potrivește corpului" (implicit pornit).
- **Potrivit corpului:** secțiunile „Recomandate", „Potrivite" (cu nota „limite necunoscute") și „Nu se potrivesc" (pliată, cu motivul, de exemplu «ușă de 22 kg peste limita de 18 kg»). Verificările sunt cele care existau deja în module (basculante, colțuri, uși glisante, balamale, sertare, push, suspendări, conectori); o limită necunoscută nu trece niciodată drept „potrivit", iar articolele fără limite în date nu ajung la „Recomandate".
- **Recente și Favorite:** în browser, pe utilizator (nu intră în proiect). Liste lungi se arată câte 30 odată („Arată încă N").
- **Cărți de articol:** marcă, nume, cod, 3–4 date din sursă, insigna „verificat: nu" (toate cotele de găurire sunt neverificate), „preț de completat" la preț 0, „Detalii" cu fișa tehnică existentă.
- **Nimic nu se schimbă în proiecte:** panoul scrie în aceleași câmpuri de până acum (`hwSel`, `lift`, `cu`, `slide`, sistemul de sertar), care rămân în pagină, ascunse. Un corp fără alegere dă aceeași distinctă și același deviz ca în 5.87.0 (testat).
- **Încă nu:** catalogul din Setări folosește tot listele vechi (etapa H.4); recomandările pe baza regulilor (H.5).
- Teste noi: 2296 unitare (2 sărite) față de 2213 la 5.87.0; în browser 1005 față de 919.

---

## 5.87.0 — 20 noiembrie 2026

**Feroneria nouă, integrată în șapte familii (D-165): balamale, sertare, uși glisante și ascunse în perete, colțuri și coloane extractibile, rotire și mișcare, push și suspendare, îmbinări fără unelte, plus Free Slim și E-Drive la basculante.** Toate datele vin din documente oficiale (Blum, Hettich, Häfele, Salice, Grass, Hawa, Kesseböhmer, Peka, Knapp, Camar), citite de agenți și verificate număr cu număr față de textul brut (`tools/hw-data/raw`). Ce nu s-a putut citi rămâne `null`; toate cotele de găurire rămân `verificat:false`. Prețurile articolelor noi sunt 0, de completat în Catalog.
- **Balamale** (39 de familii, 214 de articole): Hettich Sensys/Intermat/Avosys/8631i–8657i/W, Salice Silentia+/Air/sticlă/270°/colț, Grass Tiomos/Nexis, Häfele Metalla, Blum CLIP top BLUMOTION 105° și M BLUMOTION 105°. Cupa, modelul de fixare, placa și brațul din date; numărul de balamale după graficul producătorului; găurile plăcii numai unde tabelul dă rândul și distanța.
- **Sertare:** Hettich AvanTech YOU și ArciTech, Grass Nova Pro Scala, Vionaro V8 și V13; șine Actro/Quadro/Dynapro/Matrix UM/Accuride; PLICOBOX ca articol fără dimensiuni (nu există fișă). Formulele de debitare din surse; cutii de lemn pe Actro 5D și Dynapro.
- **Uși glisante, ascunse în perete și cu aripă** (65 de sisteme, 388 de coduri): Hettich TopLine/SlideLine/WingLine/KA 5740, Hawa Combino/Clipo/Concepta III, Blum REVEGO, Häfele Slido/F-Park71. Formulele publicate (REVEGO, Concepta, F-Line31, KA 5740); unde Hettich nu publică formula de lățime, rămâne regula generică, cu avertisment.
- **Colțuri și coloane extractibile** (57 de unități): LeMans II, Salso, Magic Corner, carusele, SPACE CORNER/TOWER, Dispensa, Pinello Cargo, plus FurnSpin, ComfortSpin, pull-down, TV lift, console pliante. Verificări de încadrare din surse; 3D cu mișcare (extras, rotit, coborât).
- **Push, suspendare și îmbinări fără unelte:** TIP-ON, Push to open Silent/Magnet/Lock, Easys, Tipmatic, Salice PUSH; Hettich SAH 500/215/216 și șine, Häfele, Camar; Rastex, Rafix, TAB, Maxifix, Knapp DUO/UNO. Găuri pentru TIP-ON, Tipmatic, Rastex 15, Rafix-20, Maxifix, TAB 18.
- **Basculante:** Häfele Free Slim 1.12 și 1.10 push; Häfele E-Drive (a doua deschidere electrică, lângă SERVO-DRIVE Blum); deschiderea paralelă nu mai acumulează deplasarea.
- **Ce NU se găurește:** mecanismele de ridicare, ușile glisante, unitățile de colț, șinele noi de sertar, suspendările, balamalele de sticlă și cele cu fixare în presă, restul conectorilor: cotele din desene nu au reper confirmat; fișa piesei avertizează și se găurește cu șablonul producătorului.
- **3D:** feroneria nouă e desenată din cotele surselor; unde producătorii nu publică gabaritul, forma e schematică și se spune. Ușa basculantă în camera 3D rămâne închisă.
- Teste noi: 2213 unitare (2211 trec, 2 sărite) față de 1906 la 5.86.1.

---

## 5.86.1 — 19 noiembrie 2026

**Deschidere electrică Blum SERVO-DRIVE pe ușile basculante AVENTOS top, și o cale de deschidere fără trecere prin corp (U.16, D-164).**
- **SERVO-DRIVE** la HK top, HF top, HL top și HS top: câmpul „Deschidere electrică" apare numai la sistemele care o au în sursele citite (Blum TD-157/1, TD-154/1, TD-145/3, TD-144/4 și instrucțiunea BA-139/7). Ușa se deschide la atingere și se închide cu un comutator fără fir; mecanismul devine mai lat (66–67 mm) și la HK top adâncimea minimă crește de la 187 la 235 mm (261 mm cu suport de perete vizibil). Alegerea mecanismului după greutate nu se schimbă (Blum nu dă alte limite).
- **Catalog:** unitatea de acționare (23KA000 la HK top, 23.A000 la HF top, 23.A001 la HL/HS top), alimentatorul de 72 W (Z10NE04xx) și comutatorul (23P5020); în deviz: o unitate și un comutator pe ușă, un alimentator pe corp. Prețurile sunt 0, de completat.
- **Cota găurii pentru cablu (Ø10) e în date, dar NU se generează** (pentru HK top, HL, HS e citită din desenul HF și aplicată prin analogie). Alimentatorul: 50 de unități, una AVENTOS socotește 3 (maximum 16, calcul nu cifră tipărită).
- **Deschiderea ușii basculante:** până acum ușa se rotea în jurul muchiei de sus și muchia de jos trecea prin lateral și rafturi. Acum urcă întâi dreaptă, apoi se răstoarnă peste corp, cu muchia de jos alunecând pe partea de sus. Poziția finală e neschimbată; deschiderea din camera 3D tot nu există.
- **Nu e inclus:** Häfele E-Drive (24 V, pentru Free flap/up/swing) — codurile sunt în date brute, dar nu s-au citit încă cotele.
- Teste noi în `liftdoor.test.js` (4) și în e2e (4).

---

## 5.86.0 — 19 noiembrie 2026

**Uși care se deschid în sus (basculante), cu mecanisme de ridicare Blum, Hettich și Häfele în catalog (U.16).** Până acum catalogul nu avea niciun mecanism de ridicare. Acum, în Constructor, câmpul „Mecanism de ridicare" alege un sistem; ușa pe balamale devine „Anta basculante", fără balamale, cu un set de mecanism pe ușă.
- **Sisteme (16), din documente oficiale:** Blum AVENTOS HK-XS, HK-S (TIP-ON), HK top, HF top, HL top, HS top; Hettich Lift Advanced HF, HK, HL, HS; Häfele Free flap 1.7 și 3.15, Free swing, Free space 1.11, Free fold, Free up. Sursele brute sunt în `tools/lift-data/raw/`; ce nu a putut fi citit rămâne `null`, nu un număr (anvelopa mecanismului, greutatea lui, unele limite de lățime).
- **Alegerea variantei de forță** după tabelul producătorului: Blum după LF (înălțime × greutate), Hettich după setul de înălțime și perechea de arcuri, Häfele după tabelul pe înălțimi; greutatea ușii vine din material (densități orientative). În zonele de graniță producătorii recomandă probă: răspunsul e o orientare, nu înlocuiește fișa lor.
- **Avertismente** în Constructor: înălțime, lățime, greutate sau adâncime în afara limitelor citite; nicio variantă de forță nu acoperă ușa; front de sticlă, curb, pliant sau înclinat (ușa rămâne pe balamale); și mereu că cotele nu sunt verificate pe un produs real.
- **3D:** ușa se rotește în jurul muchiei de sus, în sus și peste corp (la 107° muchia de jos ajunge la FH·0,29 deasupra, ca în formula Blum); la mișcarea paralelă (HL, Free up) urcă dreaptă. Mecanismul e desenat **schematic**: corp pe fiecare lateral, plăcuță pe spatele ușii și braț între ele; nu sunt cotele reale ale pieselor.
- **Găurile NU sunt generate** pentru mecanism și pentru mânerul ușii basculante: cotele din desenele producătorilor au sensul unor dimensiuni citit din imagine și nu sunt confruntate cu un produs. Foaia piesei spune asta; se găurește cu șablonul producătorului.
- **În camera 3D** ușa basculantă rămâne închisă (deschiderea din cameră nu o cunoaște încă).
- Prețurile articolelor sunt 0 (de completat în Catalog). Teste noi: `liftfit.test.js`, `liftdoor.test.js`. Generatorul de date: `node tools/lift-build.mjs`.

---

## 5.85.0 — 19 noiembrie 2026

**Codul QR de pe etichetă deschide piesa și fără comandă Atelier și fără cont (D-160).** Până acum, fără comandă eticheta avea un cod cu text, pe care camera îl arăta ca text. Acum datele piesei stau chiar în cod: cote, material, cant, găuri și canale. Camera telefonului deschide `https://ebanist.com/app/#p=…` și apare fișa piesei, cu desen și tabel de operații, fără autentificare. Fragmentul `#p=` nu pleacă spre niciun server.
- **Ce conține codul:** proiectul, corpul, elementul, materialul, cantul, numărul de bucăți, cotele și grosimea, toate găurile (pe față și pe canturi) și canalele frezate, cu 0,1 mm. Găurile cu același profil se grupează (un rând de sistem 32 = un antet și pozițiile lui).
- **Ce nu încape:** un cod mai lung de 450 de caractere ar fi prea dens pentru o etichetă mică, așa că se scriu numai antetul (cote, material, cant) și **numărul operațiilor lăsate pe dinafară**; aplicația le arată într-un mesaj. Contururile libere, frezările și canalele de lamelă nu se scriu în cod și se numără ca „omise". Nu se inventează nimic.
- **Fișa deschisă din cod spune că verificările de găurire nu sunt incluse** (nu se mai afișează „verificări trecute"): cotele de găurire rămân `verificat:false` până se măsoară pe piesă.
- **Mărimea codului pe etichetă** urmează numărul de module: 0,28 mm pe modul, între 16 și 22 mm; textul etichetei se strânge ca să nu se suprapună.
- **Prioritate pe etichetă:** codul Atelier (cu comandă) → codul piesei (nou) → textul scurt (rânduri introduse de mână, fără corp generat). Foaia A4/A3 a piesei primește același cod.
- **Scanerul din aplicație** (Atelier → Scanează, camera sau lipire) recunoaște și el codul piesei; pagina de prezentare trimite `#p=` direct în aplicație, ca și `#e=`.
- **Generatorul QR** merge acum până la versiunea 25 (≈1270 de octeți), față de 10; tabelele sunt cele din ISO 18004, verificate de teste pe capacitățile de date și pe modelele de aliniere. **Neverificat cu un decodor independent în depozit; verificarea cu o cameră reală rămâne necesară.**
- Teste noi: `piececode.test.js`, plus teste pentru v11–25 în `qr.test.js`.

---

## 5.84.1 — 19 noiembrie 2026

**Codul QR de pe etichete deschide acum aplicația, nu pagina de prezentare.** Link-ul din cod era `https://ebanist.com/#e=…`, adică pagina site-ului, care nu știe ce e `#e=`: camera telefonului deschidea site-ul în loc de piesă. Acum e `https://ebanist.com/app/#e=…`, iar aplicația deschide fișa piesei.
- **Etichetele deja tipărite funcționează:** pagina de prezentare (în orice limbă) trimite `#e=<comandă>.<piesă>` direct în `/app/` cu tot cu fragment. Verificat în browser pe `/`, `/it/` și `/app/`.
- Scanarea din aplicație citea deja ambele forme de link; nu s-a schimbat.
- **Ce rămâne neschimbat și poate surprinde:** (1) codul-link apare numai pe etichetele unui proiect cu **comandă Atelier creată** și nemodificat de atunci; fără comandă, eticheta are un cod cu text (nume, cote), pe care camera îl arată ca text, nu ca link; (2) fișa piesei cu găuri cere autentificare cu un cont de **membru al atelierului** (Atelier E0/E1); fără cont, aplicația arată ecranul de autentificare și continuă după login.
- Test nou în `atelier.test.js` (link spre `/app/`, formele vechi se citesc, redirecționarea există în șablon).

---

## 5.84.0 — 18 noiembrie 2026

**AR se folosește gratuit (D-134).** După 5.44.0, apariţiile ecranului Pro la poarta „room” nu au scăzut (139 în 7 zile, 0 cumpărări): le producea butonul **AR** din bara 3D, care cerea Pro la primul click. AR nu scoate un document (scena merge în vizualizatorul sistemului), deci e o privire, ca previzualizarea „În camera ta”. Rămâne Pro exportul JPG al pozei cu mobila (poarta „jpg”). Tabelul Gratuit vs Pro și textele ecranului Pro spun asta (ro, it, en, fr).

## 5.83.0 — 18 noiembrie 2026

**Ecranul Pro de pe Android nu mai spune „Google Play nu răspunde" din cauza unei curse la pornire (D-133).** Cifrele din pâlnie arătau că **87 % din sesiunile cu ecranul Pro** primeau `pw_unavail` cu codul `unavailable`. Cauza: la pornire aplicația cere deodată restaurarea achizițiilor și produsele, iar partea nativă pornea două conectări la Google Play; a doua primea „already connecting", raporta indisponibil și consuma și lucrul primei conectări, care reușea degeaba. Omul vedea „Play nu răspunde" la prima deschidere a ecranului Pro, fără butoane de cumpărare, iar restaurarea de la pornire nu rula. Acum o eroare de conectare nu mai e definitivă: produsele se cer de încă două ori (la 1,5 s și la 3 s) și până atunci ecranul spune „se încarcă". Vindecă și versiunile Android vechi, fiindcă aplicația încarcă web-ul. Partea nativă (1.4.1, versionCode 11) repară cauza: o singură conectare odată, cu coadă.

## 5.82.0 — 18 noiembrie 2026

**Proiecte partajate între utilizatori: Jacquin vede, editează și comentează (D-159).** Aplicația verifică dacă serverul are funcția `project_shared_list`; fără ea nu arată nimic și se comportă ca înainte. Migrația e aplicată din 19.11.2026.
- **Roluri:** *Doar citire*, *Comentează*, *Editează* (cel de editare le include pe celelalte). Proprietarul rămâne cel care a creat proiectul.
- **Invitație:** în „Editează proiectul" → Partajare: alegi rolul, „Creează invitația" dă un cod valabil 7 zile, de unică folosință; „Trimite codul" îl dă prin partajarea telefonului. Cel invitat introduce codul din Cont → „Am un cod de invitație". Proprietarul vede lista persoanelor, poate schimba rolul sau scoate pe cineva; un membru poate ieși singur din proiect.
- **Doar citire și comentarii:** modificările locale ale unui proiect fără drept de scriere nu se salvează (se readuc la starea sincronizată), iar proiectul nu se trimite pe server; serverul respinge oricum scrierea (RLS).
- **Comentarii** pe proiect (cel mult 2000 de caractere), cu numele autorului pus de server; autorul își poate șterge comentariul, proprietarul le poate șterge pe toate.
- Proiectele partajate au o etichetă „Partajat · rol" în listă; „Șterge" devine „Ieși din proiect" când proiectul nu e al tău.
- Politicile din migrație au fost **testate local pe Postgres 16** cu cinci utilizatori (proprietar, editor, comentator, spectator, străin): vizibilitate, modificare, ștergere, upsert peste proiectul altcuiva, invitații expirate sau folosite, comentarii cu autor falsificat, cascadă la ștergerea proiectului. Rezultatele sunt cele așteptate.
- **Aplicată în producție pe 19.11.2026:** `supabase/migrations/20261118_project_sharing.sql` (rulată din SQL Editor; verificat: 3 tabele, 8 funcții, 3 politici pe `projects`, 2 triggere, RLS pe cele 3 tabele, Realtime). Partajarea apare acum în aplicație. Anularea e la finalul fișierului.
- Modul pur `ebanist-share.js`, test `share.test.js`.

---

## 5.81.1 — 18 noiembrie 2026

**Un proiect șters pe un dispozitiv dispare și de pe celelalte.** Înainte, rămânea pe telefon după ce îl ștergeai pe PC.
- Pe celălalt dispozitiv proiectul se scoate la următoarea sincronizare, cu mesajul „Șters de pe alt dispozitiv: Nume" și butonul **Anulează** (6 secunde, ca la ștergerea locală). Anularea îl urcă din nou pe server.
- **Munca ta nu se pierde:** se scoate numai un proiect sincronizat înainte și **nemodificat** de atunci. Dacă l-ai modificat local, rămâne și se urcă din nou.
- **Plase de siguranță:** „absent de pe server" poate însemna și o sesiune expirată. O listă goală sau de mărimea paginii (1000) nu șterge nimic, iar dacă s-ar scoate mai mult de jumătate din proiectele sincronizate (minimum 2) se presupune o greșeală și nu se șterge nimic.
- Teste noi în `sync.test.js` (acum 10).
- **Rămâne:** proiecte partajate între utilizatori (D-25, `project_members`); latența de sincronizare nemăsurată pe dispozitive reale.

---

## 5.81.0 — 18 noiembrie 2026

**Un proiect pe mai multe dispozitive: ce faci pe telefon apare pe PC fără repornire, iar o modificare pe două dispozitive nu mai pierde nimic.**
- **Sincronizare vie:** aplicația aduce modificările de pe celelalte dispozitive când te întorci în ea, când revine rețeaua, când serverul anunță o schimbare (Supabase Realtime, doar ca semnal) și, ca plasă, la 60 s cât e deschisă. Întâi trimite ce are, apoi aduce. Aducerea e ușoară: o listă (id + data), apoi numai proiectele mai noi.
- **Conflict fără pierderi:** dacă același proiect s-a modificat pe două dispozitive, versiunea de pe server se aplică, iar a ta rămâne ca proiect nou, „Nume (conflict 10:42)". Înainte, versiunea locală se suprascria cu un simplu mesaj, iar mesajul putea reveni la fiecare sincronizare.
- Nu apar conflicte false: la prima autentificare, un proiect identic pe ambele părți e doar înregistrat.
- Baza de date: `projects` e acum în publicația Realtime (migrația `20261118_projects_realtime.sql`, aplicată în producție; RLS rămâne pe proprietar). Anulare: `alter publication supabase_realtime drop table public.projects;`. Fără Realtime aplicația merge la fel, prin cele 60 s.
- Modul pur `ebanist-sync.js`, test `sync.test.js` (sincronizarea nu avea niciun test).
- **Nu e încă:** proiecte partajate între utilizatori (Jacquin, client) cer `project_members` (D-25); ștergerea făcută pe un dispozitiv nu dispare încă de pe celelalte; latența „sub 5 s" nu e măsurată pe dispozitive reale.

---

## 5.80.0 — 17 noiembrie 2026

**Lista de feronerie pentru furnizor și sigla firmei pe foile pieselor.**
- **„Trimite lista de feronerie"** (Pro, lângă „Comandă furnizor"): lista din proiect, grupată pe mărci (Blum, Häfele, Lamello, Festool…), cu cod, denumire și cantitate, fără prețuri (D-109). Pe telefon se deschide foaia de partajare cu un fișier CSV și textul (e-mail, WhatsApp); fără partajare, textul se copiază, iar dacă nici asta nu merge se descarcă CSV-ul. Un articol fără cod apare fără cod, nu cu unul presupus. Modul pur `ebanist-order.js`, test `order.test.js`.
- **Sigla firmei pe foile pieselor** (A4 și A3): în celula „Firmă" a cartușului, când există un logo în Setări (în mod atelier, logo-ul atelierului). Fără logo, cartușul rămâne ca înainte. Până acum sigla era pe ofertă, distintă, deviz, comandă și celelalte documente, dar nu pe foile pieselor.
- **Manopera** (ore × tarif pe oră + procent) și logo-ul existau deja; n-am schimbat nimic acolo.

---

## Site — 17 noiembrie 2026 (widgetul „Câte plăci îți trebuie?")

**Secțiune nouă pe ebanist.com, în toate cele 7 limbi: introduci cotele finite ale pieselor și primești câte plăci cumperi.** Folosește `ebanist-nest.js`, același optimizator ca în aplicație, deci cifrele coincid cu planul de tăiere din Ebanist.
- Trei piese de exemplu, adaugi sau ștergi rânduri (până la 30), alegi placa (2800×2070, 2750×1830, 2440×1220); lama de 4 mm.
- Rezultat: număr de plăci, % folosit și % rest, planul primelor 4 plăci; mesaj dacă o piesă e mai mare decât placa. Butonul duce în aplicație.
- Se încarcă numai când secțiunea apare pe ecran (`sheets.js` + `ebanist-nest.js`). Cota afișată e cea finită; compensarea de cant rămâne în aplicație (D-69).
- Test: `landing-sheets.test.js` (chei identice în 7 limbi, secțiunea în toate paginile, cifrele).

---

## 5.79.0 — 17 noiembrie 2026

**Optimizarea tăierii (nesting) e acum un modul pur, `ebanist-nest.js`.** Nicio schimbare pentru utilizator: planurile de tăiere sunt aceleași (verificat pe 300 de liste aleatoare, în raport cu codul vechi: zero diferențe). Modulul nu depinde de DOM, deci îl pot folosi și site-ul și testele; asta deblochează widgetul „Câte plăci îți trebuie?" de pe landing (D-156: cifrele trebuie să iasă din același cod ca în aplicație).
- `nest(piese, L, l, lamă, stoc, cutLW)`: cota de tăiere o dă funcția primită (aplicația îi dă `cutLW`, D-69).
- Test nou: `nest.test.js` (fără suprapuneri, fără ieșiri din placă, determinism, stoc, piese prea mari).

---

## Site — 17 noiembrie 2026 (articol 5.x, tabel Gratuit/Pro)

- **Articol nou de blog:** „Noutăți în Ebanist 5.46–5.78" (7 limbi) la `/blog/whats-new-5-78/`: feronerie în 3D, controale cu soluții, bucătării, QR pe etichete, rezumat și anulează/refă, montaj animat, LED, lemn din poze reale. Apare primul în index, în sitemap și în JSON-LD.
- **Tabelul Gratuit/Pro urmează D-131:** „Previzualizarea «În camera ta» și fișa piesei" e gratuită (rând nou), „Export JPG și AR" e Pro, iar animația de montaj ca video și șabloanele STL sunt rânduri noi, Pro.

---

## Android 1.4.0 (versionCode 10) — 17 noiembrie 2026

**Android 1.4.0 (proba gratuită de 7 zile, D-132) pleacă în producție, treptat.**
- Același conținut ca versionCode 9 (pe canalul intern): un .aab reconstruit nu poate refolosi codul 9, deci pleacă cu 10.
- `android-aab` știe acum lansarea treptată: `status` = `inProgress` + `fraction` (strict între 0 și 1); pe production cere `confirm` = da. Fracția se ridică apoi cu `play-listing` → `rollout`.

---

## Site — 17 noiembrie 2026 (fără schimbare de versiune a aplicației)

**Site-ul ebanist.com corespunde acum aplicației (7 limbi).**
- Lista de tipuri arată cele **22** de tipuri reale din aplicație (în loc de 15), cu numele din aplicație și pictograme noi pentru baie, vitrină, rotund, oval, colțuri rotunjite, lamele, rame și contur liber.
- Secțiune nouă „Noutăți" cu opt carduri: bucătării, iluminat LED, 3D cu feronerie, animație de montaj, controale roșii cu soluții, QR pe etichete, șabloane STL, birouri/mese/paturi/forme rotunde.
- Răspunsul despre fișierele pentru mașini nu mai vorbește despre un partener: fișierele native vin când există un CNC pe care să fie verificate; deocamdată PDF, CSV și JSON.

---

## 5.78.0 — 17 noiembrie 2026

**Canalul LED în L: piciorul lateral pentru cablul întrerupătorului.**
- La „sub plafon", pe lateralul din dreapta apare în operații un canal vertical 6×6, de la tavan până sub întrerupător (dimmer sau senzor pe ușă), pe fața dinăuntru, la 30 mm de față.
- Producătorii (Häfele, Emuca) nu dau nicio distanță de la muchie: cei 30 mm sunt alegerea de practică (în spatele ușii), `verificat:false` până se măsoară pe piesă.

---

## 5.77.0 — 17 noiembrie 2026

**Lemnul din 3D are fibră din poze reale.**
- Materialele cu lemn folosesc acum fibra a trei furnire fotografiate (frasin, stejar, nuc; Poly Haven, **CC0**, folosibile liber), alese după tonul mostrei. Culoarea rămâne cea din catalog: poza dă doar desenul fibrei, nu culoarea.
- Se încarcă la nevoie (circa 190 KB fiecare); până sosesc, sau fără rețea, rămâne fibra procedurală de dinainte.
- Pozele Egger nu sunt folosite: drepturile lor nu permit includerea în aplicație.

---

## 5.76.0 — 17 noiembrie 2026

**Al treilea întrerupător LED: senzor pe ușă (Häfele Loox 833.89.059).**
- În „Feronerie corp" apare opțiunea **Senzor pe ușă**: lumina se aprinde la deschiderea ușii și se stinge la închidere. În 3D, butonul mecanic Ø13 se vede în muchia din față a lateralului, iar lumina urmează butonul „Deschis".
- **Deviz și listă:** senzorul (cu cablul lui de 2 m) înlocuiește dimmerul și cablul de întrerupător. Preț estimat de pe net (9 €, `est`), cote din fișa Häfele (gaură Ø13 × 28 adânc, 12/24 V, contact 0–75 W).
- Poziția pe lateral (60 mm sub tavan) e aleasă, nu a producătorului: `verificat:false`, fără operație de găurire până la măsurare.

---

## 5.75.0 — 17 noiembrie 2026

**LED-ul se vede în 3D: aprins, stins, cu dimmerul la vedere sau îngropat în lemn.**
- **Banda aprinsă/stinsă:** la „sub plafon", banda apare în 3D ca o linie emisivă pe fața de dedesubt a tavanului. Aprinsă: trei lumini calde (2700 K) cad pe nișă și un halou pe tavan; stinsă: nimic. Butonul nou din bara viewerului o aprinde/stinge; în explodat lumina se oprește.
- **Dimmerul Loox 833.89.133 în nișă, pe lateralul din dreapta**, în două feluri (alegi în „Feronerie corp"): **la vedere** (disc cu semnul) sau **îngropat în lemn** (se vede doar semnul, ca la Cetinic). **Atingi dimmerul în 3D și lumina se aprinde/stinge**, ca în realitate.
- **Banda și dimmerul în lista de feronerie** (fila „Feronerie"), cu articolul din catalog; un tap pe rând duce camera la ele, de aproape (zoom pe detaliu).
- Poziția dimmerului (40 mm de față, 60 mm sub tavan, Ø 20 mm) e **doar pentru desen**, după fotografiile de la Cetinic, și nu produce gaură în operații până nu se măsoară (`verificat:false`).
- **Nu s-a făcut:** întrerupătorul cu senzor pe ușă (n-avem articolul în catalog), texturile din mostrele Egger (poze cu drepturi de autor), canalul în L din panoul lateral. Teste noi: `led.test.js` (24), e2e.

---

## 5.74.0 — 17 noiembrie 2026

**LED: canalul frezat 6×6, rola de 3,024 m și prețuri estimate.** Corecții și completări după ce am avut toate etichetele și instalația de la Cetinic.
- **Canalul benzii în operații:** pentru „sub plafon", pe fața de dedesubt a tavanului, **6 × 6 mm** (canalul benzii neon flex Emuca, scris pe pagina producătorului), pe toată lățimea panoului, la **40 mm de muchia din față**. Distanța de 40 mm e din amintirea lui Liviu („la vreo 4 cm"): **`verificat:false`** până se măsoară pe o piesă. La „lungime introdusă" nu se emite nimic (nu se ghicește pe ce panou stă). Tavan de tip traversă: avertisment.
- **Banda se cumpără pe role:** Emuca 5220220 e o **rolă de 3,024 m**, alb cald 2700 K (de pe pagina producătorului). Distinta rămâne în mm pe corp; în deviz banda e **bucăți-role întregi**, cel puțin una. Rezumatul din formular spune și câte role.
- **Prețuri estimate de pe net (marcate `est`, cu TVA):** transformator Häfele 833.75.933 ≈ 26 €, dimmer 833.89.133 ≈ 22 €, cablu 833.89.142 ≈ 7 €, cablu 833.89.009 ≈ 9 € (de la magazine UK/US, convertite). **Banda Emuca: nu am găsit niciun preț online; 35 € e o estimare fără sursă, de înlocuit cu cel real.** Codurile sunt cele de pe etichete, deci nu mai sunt marcate „de confirmat".
- Teste: `led.test.js` (20), e2e. Nu s-a făcut: gaura pentru dimmer și canalul în L din panoul lateral (cotele nu sunt măsurate).

---

## 5.73.0 — 17 noiembrie 2026

**Iluminat LED în distinctă, în deviz și în catalog (D-157).** Pornit de la lucrarea Nick Cetinic (nișă luminată); articolele sunt cele de pe etichetele fotografiate.
- **Opțiune pe corp, în „Feronerie corp":** *Iluminat LED* = Fără / Sub plafon (lățimea interioară a corpului) / Lungime introdusă (mm). Sub formular apare rezumatul: metri, puterea în W, câte transformatoare.
- **Banda e rând de accesorii în distinctă** (*Striscia LED*, 6 mm lățime, la metru), nu panou: nu intră în piese și în m². Fără opțiune, distinta e exact cea de dinainte.
- **Transformatorul, dimmerul și cablurile se calculează singure din puterea benzii** (7,2 W/m): un transformator de 20 W poartă cel mult 80 % (16 W, adică 2,2 m de bandă); peste, se adaugă transformatoare. Pe fiecare transformator: un dimmer, un cablu de întrerupător și un cablu de rețea. Toate intră în deviz.
- **Cinci categorii noi în Catalog** (bandă, transformator, dimmer, cablu de întrerupător, cablu de rețea), în 7 limbi, cu articolele de pe etichete: Emuca 5220220 (neon flex 6×6, 7,2 W/m, 24 V), Häfele 833.75.933 (Loox5 ECO 24 V / 20 W), 833.89.133 (dimmer Loox), 833.89.142 și 833.89.009 (cabluri, 2 m). **Prețurile sunt 0 și marcate „de verificat" până le completezi tu** (la bandă: dacă e pe metru sau pe rolă).
- **Ce nu s-a făcut încă:** canalul frezat și gaura dimmerului (cotele de la Cetinic nu sunt încă măsurate; rămân `verificat:false`), banda în 3D, pasul de montaj în fișă, alegerea articolului pe corp. Teste noi: `led.test.js` (14) și e2e.

---

## 5.72.0 — 17 noiembrie 2026

**Pagina ebanist.com arată aplicația în mișcare.** În secțiunea TikTok, telefonul din dreapta nu mai e o poză: rulează clipul de montaj (dulap din stejar, piesele vin una câte una, ușile se montează și se deschid), mut, în buclă, 13 secunde.
- **Se încarcă numai când ajunge pe ecran** (`IntersectionObserver`, `preload="none"`, fără `src` static) și rămâne poza dacă utilizatorul are „reduce motion" sau browserul nu poate. Clipul are 225 KB, deci pagina nu se îngreunează.
- Clipul n-are text în el, deci e la fel în toate cele 7 limbi; titlul și legenda rămân cele ale paginii.
- Făcut din aplicație, cu randarea cadru cu cadru din 5.71.0. Test nou `landing-video.test.js` (7 pagini, încărcare leneșă, dimensiune, `media-src`).

---

## 5.71.0 — 17 noiembrie 2026

**Montajul animat nu mai ajunge cu camera pe spatele mobilei; video-ul se încheie cu ușile deschise.**
- **Camera, mai încet:** în timpul montajului camera se rotește de 2,5× mai încet. Înainte, în 9 secunde făcea peste 100° și mobila se termina văzută din spate.
- **Video:** pornește din stânga-față și ajunge în 3/4 dreapta; la sfârșit ușile și sertarele se deschid (2 secunde), apoi revine totul la starea de dinainte (unghiul camerei, fundalul).
- **Randare cadru cu cadru (`GL3D.offlineBegin / offlineFrame / offlineEnd`):** ceas virtual, pentru clipuri fluide pe mașini fără GPU (de pildă pentru clipurile TikTok făcute din scripturi). Aplicația continuă să înregistreze în timp real cu `record()`; pe un telefon cu GPU iese fluid, pe o mașină fără GPU ar ieși cu salturi.
- Teste noi în e2e (randarea offline, rotirea mai lentă, revenirea stării).

---

## 5.70.0 — 17 noiembrie 2026

**Video-ul montajului iese gata de postat, iar clientul poate vedea montajul.**
- **Video cu titlu și firmă:** peste cadrul 3D se compun numele corpului și dimensiunile sus, iar jos numele firmei tale (din Setări; „Ebanist" dacă nu e setat) și `ebanist.com`. Fundalul e de studio, deschis, doar pe durata video-ului; apoi aplicația revine la tema ei.
- **Montaj în modul Client:** butonul **Montaj** lângă Gira / Apri / Fronte / 3/4. Clientul vede cum se montează mobila, în 8 secunde; al doilea tap îl oprește.
- Testul previzualizării Pro (5.69.0) nu mai e sărit în mediul de test: se verifică direct `renderPro`. Teste noi pentru modul Client și video cu titlu.

---

## 5.69.0 — 17 noiembrie 2026

**Trei lucruri pentru primele minute în aplicație și pentru decizia de a lua Pro.**
- **Previzualizare înainte de plată:** pe ecranul Pro, când o ieșire cu distinta e blocată (PDF, export, documente), apar primele 5 rânduri din distinta TA (nu un exemplu), restul estompat, cu „și încă N piese, cu Pro". Numai citire: nimic nu iese din aplicație; nu schimbă ce e gratuit și ce e Pro.
- **Exemple dintr-un tap la generarea cu AI:** trei fraze gata scrise sub câmpul de text din Genera (dulap, bază de bucătărie, bibliotecă), în cele 7 limbi. Un tap pune fraza în câmp și pornește generarea: primul rezultat apare în câteva secunde.
- **Anulează / Refă în generator:** două butoane în antet (și Ctrl+Z / Ctrl+Y pe PC, în afara câmpurilor de text). Fiecare stare a formularului, după ce te oprești din modificat, e un pas (60 la număr); istoricul se golește când treci pe alt mobil, deci anularea nu te duce într-un alt corp.
- **Privire de aproape pe feronerie:** în fila „Feronerie” din bancul 3D, un tap pe un rând (balamale, glisiere, conectori, mânere, suporți de raft) duce camera la prima piesă de acel fel, următorul tap la a doua etc.; după ultima, camera revine la corpul întreg. Contorul din rând arată „2/10". Bun pentru clipuri și pentru a explica clientului sau ucenicului unde se montează fiecare piesă.
- Teste noi în e2e (previzualizare, exemple AI, anulează/refă, privire pe feronerie, limbi).

---

## 5.68.0 — 17 noiembrie 2026

**Mobila se montează singură, piesă cu piesă — și se poate salva ca video.**
- **Montaj animat (gratuit):** butonul cu săgeată din bara viewerului. Piesele vin una câte una în ordinea de montaj (bază, laterale, despărțitoare, rafturi, spate, sertare, uși), din aceleași date ca distinta; camera se rotește încet. Orice atingere (piesă, explodat, altă vedere) îl oprește.
- **Video cu montajul (Pro, e un export):** butonul cu cameră înregistrează animația ca video vertical 720×1280, bun pentru TikTok și WhatsApp. Pe telefon se deschide foaia de partajare; altfel se descarcă (`.mp4` unde browserul poate, altfel `.webm`). Un dispozitiv care nu poate înregistra spune asta clar.
- Nu schimbă geometria, distinta sau găurile: doar cât de departe e fiecare piesă la momentul t. Teste noi (ordine, final curat, întrerupere, video, 7 limbi, poarta Pro).

---

## 5.67.0 — 17 noiembrie 2026

**Generatorul seamănă cu un planner pe ecran mare; modul Client nu mai e acoperit pe telefon.** Inspirat tot din rozrys.pl.
- **Bară de pași deasupra generatorului (tabletă și PC, ≥ 1024 px):** pastile numerotate — Corp și măsuri, Materiale, Interior, Fronturi, Feronerie corp, Cote la cotă, Piese. Fiecare deschide grupul lui și îl aduce în vedere. Etichetele sunt cele ale grupurilor, deci în toate limbile, fără texte noi.
- **Cotele pornesc singure pe PC:** de la 1024 px, vederea 3D se deschide cu cotele libere afișate (pe telefon rămân la buton).
- **Modul Client pe telefon:** antetul cu firma e mai îngust, vederea 3D ocupă 38% (nu 46%), iar prețul e pe puține rânduri; rândurile pe corpuri nu se mai văd lângă preț (rămân în PDF-ul ofertei). Înainte, blocul de preț lua 76% din panou și acoperea finisajele.
- **Randare mai clară în modul Client (cel pe care îl vede clientul):** pe un telefon cu ≤ 4 GB, vederea 3D era limitată la 1,25× rezoluție și la umbre de 1024, deci marginile ieșeau zimțate și lemnul moale. În modul Client randarea merge acum la rezoluția ecranului (maxim 2×), cu umbre de 2048, iar dacă telefonul nu ține pasul (cadre peste 36 ms în medie) coboară singură la 1,5× și apoi la nivelul vechi. Anizotropia texturilor crește la 8 pe orice dispozitiv care o permite (lemn mai clar de la unghi mic). La ieșirea din modul Client se revine la calitatea de lucru.
- Teste noi în e2e (pași, limbi, mod Client pe telefon, calitate 3D).

---

## 5.66.0 — 15 noiembrie 2026

**Rezumat proiect: o pagină cu toate corpurile.** Inspirat dintr-un planner concurent (rozrys.pl), care își arată proiectul ca o listă de carduri.
- În proiect, înainte de „Exportă", butonul **Rezumat proiect** deschide o foaie cu câte un card pe corp: numele, cotele L × H × P din configurația salvată, numărul de piese și suprafața, materialele; jos, totalul (piese fără accesorii, m²) și prețul cu TVA din `projectCosts`.
- Numai citire, fără export: nu cere Pro (D-55) și nu atinge distinta, geometria sau devizul.
- Textele (`sum*`) în toate cele 7 limbi. Teste noi în e2e (proiect gol, două corpuri, cote, total, limbi).
- **Lumină caldă în 3D:** butonul cu bec din bara viewerului trece scena pe lumini calde (seară / LED). Se schimbă numai culoarea și forța luminilor; PDF-urile, fișele și pozele de document rămân neutre.
- **Cotă liberă editabilă din 3D (D-148):** cu **Cote** pornit, atingi eticheta unui gol dintre rafturi și scrii cota nouă. `retargetGap` mută un singur raft din `partitions` (cel de deasupra golului, sau cel de dedesubt dacă golul ajunge în tavan), iar `validateLayout` decide: o cotă care nu are loc e refuzată, fără nicio modificare. Numai la corpurile cu cote absolute; la rafturi pe număr, aplicația spune asta. Se aplică în Generator, nu rescrie distinta: o salvezi cu „Generează distinta". Test nou: `gapedit.test.js`.
- **Ce nu s-a făcut:** widget „Câte plăci îți trebuie?" pe landing (algoritmul de rost nu e modul pur, o copie ar da cifre diferite); landing-ul are deja povestea în 5 pași și secțiunea TikTok.

---

## 5.65.0 — 15 noiembrie 2026

**Orice control roșu vine cu soluții: alegi, aplici, devine verde (D-147).** Până acum, un control roșu rămânea o listă: se vedea problema, nu se putea alege nimic.
- **Fals roșu rezolvat:** în „Bucătărie U — demo", trei corpuri cădeau la „Raftul nu are jocul declarat". Rafturile fixe dintre nișe se taie la măsură, fără joc, dar regula cerea 2 mm de joc ca la un raft mobil. Acum regula ține cont de tipul raftului: demo-ul e verde fără să schimbi nimic.
- **Casetă „Alege soluția" pentru orice corp și orice control blocant:** în foaia de controale, fiecare rând roșu are butonul **Alege soluția**; după „Generează distinta", caseta se deschide singură. Caseta arată toate rândurile roșii ale corpului, fiecare cu soluțiile lui.
- **Soluțiile sunt încercate, nu presupuse:** fiecare soluție se aplică întâi pe o copie a corpului, se recalculează distinta și se refac controalele; se oferă numai ce închide controlul fără să deschidă altul. Alese: ricalcul din configurația actuală, jocuri standard / la minimul de montaj, suprapunerea ușii, modul spatelui, numărul de uși sau despărțitori, suportul și soclul, lățimea / înălțimea / adâncimea corpului (cea mai mică schimbare care închide controlul), materialul de structură, raft mobil / fix.
- **Una sau mai multe soluții:** bifezi ce vrei; două soluții care ating același câmp se exclud între ele, iar combinația se încearcă încă o dată înainte de scriere. Prima soluție e preselectată: un singur tap pe **Aplică soluțiile**.
- **Aplicare:** backup complet, distinta corpului se rescrie (`generateInto`), controalele pornesc singure și caseta trece la următorul corp roșu, până devine totul verde. Dacă nicio soluție nu închide controlul, rândul spune asta și are butonul „Deschide în Generator" — niciodată un punct mort.
- Textele, în toate cele 7 limbi (`fx*`). Teste noi: `invariants.test.js` (raft fix vs. mobil) și e2e (demo verde; raft mobil/fix; jocuri A5 pe alt corp).
- **Nu s-a schimbat:** avertismentele galbene (mâner mai lung decât frontul, balama fără lateral) rămân informative; raftul care lovește balama își păstrează caseta cu cota nouă.

---

## 5.64.0 — 14 noiembrie 2026

**Fișa piesei pe A4, nu pe A3 (D-146).** „Fișă de fabricație” se tipărește acum pe **A4 landscape** (297 × 210 mm), cum tipărește toată lumea în atelier: aceleași cote, găuri, detalii la scară mare, tabel de operații și cartuș cu QR, reașezate pe foaia mai mică. Butonul din fișa piesei se numește „… A4” în toate cele 7 limbi.
- **Ce s-a schimbat în foaie:** coloana cu tabelul e mai îngustă (nume de operație și liste de poziții se taie mai scurt), cartușul are celule mai mici cu valori tăiate la lățimea celulei (nu mai ies din chenar), fonturile sunt de ~2,8 mm, la mărimea la care se și tipăresc. Scara se alege singură (piesă de 2200 mm → 1:15).
- **A3 rămâne** numai în „Dosar tehnic A3” (acolo foile sunt toate A3, ca să nu se amestece formatele); Elaborat și Montaj A3 neschimbate.
- Audit: `cd test && npm run audit-a3` verifică acum limitele A4 (110 configurații, 1366 de piese, 1506 foi: 0 abateri). Teste noi în `sheet.test.js` (A4 implicit, text în foaie, opțiunea A3).

---

## 5.63.0 — 14 noiembrie 2026

**Codul QR al piesei deschide fișa ei, cu găuri (Atelier, D-145).** Scanezi eticheta cu camera telefonului → se deschide Ebanist și, imediat, **fișa piesei**: cote, material, canturi, desenul cu găurile (fața 5/6) și tabelul operațiilor, ca pe PC. Dedesubt rămân cardul piesei și butoanele „Gata / Start / Problemă”. Butonul „Detalii piesă și găuri” o redeschide.
- **De unde vin datele:** la „Creează comanda” instantaneul poartă acum, pentru fiecare rând care vine dintr-un corp, fișa piesei din Modelul de Operații (fără câmpurile de lucru). Telefonul din atelier n-are proiectul și nu recalculează nimic. Rândurile adăugate de mână rămân fără găuri; comenzile vechi arată cardul de dinainte.
- **Server:** migrare aditivă `supabase/migrations/20261114_job_snapshot_part.sql` (lista albă `job_snapshot_ok` primește `part`, max. 40 KB pe piesă). Dacă instantaneul se apropie de 1,7 MB, comanda se creează fără fișe, nu eșuează.
- **Rămâne:** etichetele fără comandă Atelier au tot codul propriu (text, nu link): găurile apar numai pentru piesele unei comenzi create după 5.63.0; scanarea cere cont de membru Atelier; găurile `verificat:false` rămân așa (2B.0).
- Teste: `atelier.test.js` (5 noi), e2e „Atelier D-145”. `cd test && node --test atelier.test.js qr.test.js`.

---

## 5.62.0 — 14 noiembrie 2026

**Bucătărie: reparații găsite cu o bucătărie în U complexă (D-143).** Aripa B a unui colț în L stă pe celălalt perete și nu mai dă adâncimea blatului primului (înainte blatul ieșea de ~1500 mm); la colțul în L îmbinarea blatului e mereu dreaptă; ciocnirile din plan (uși care lovesc vecinii) apar în „Verificări”; „Completează peretele” nu mai strânge coloanele cu aparat (cuptor, frigider, mașină de spălat). Demo: `test/golden/bucatarie-U-demo.json` (proiect de importat). Limită: o coloană între colț și blat acoperă blatul peste ea; coloanele se pun la capetele libere.

---

## 5.61.0 — 14 noiembrie 2026

**Verificarea documentelor dosarului (audit-docs).** Cu aceeași metodă ca la foile A3: am generat copertă, prezentare client, raport tehnic, elevații și montaj A3, plus fișa de montaj, pe toate tipologiile (110 + 66 de configurații, ~700 de foi). Verificări: SVG bine format, fără „undefined/NaN/null" sau chei de traducere brute, tot ce se desenează în foaia de 420 × 297 mm, cotele și piesele foii de montaj = modelul, titlul fiecărui corp din fișa de montaj cu cotele lui.
- **Foaia de montaj cu foarte multe piese:** la 92 de piese (librărie/dressing cu 5 sertare și 4 uși) tabelul de piese ieșea 3 mm sub marginea foii. Rândurile se strâng acum până la 2,4 mm, iar ce nu încape se trece ca „… +N" (piesele rămân numerotate pe desen și în distinta completă).
- Restul documentelor: nicio abatere.
- Nou: `cd test && npm run audit-docs` (cere Chromium; nu intră în `test:full`).

---

## 5.60.0 — 14 noiembrie 2026

**Secțiune nouă: Bucătărie (D-143).** Tab nou „Bucătărie”: alegi forma (dreaptă / L / U) sau folosești pereții din Releveu, adaugi **module unul lângă altul** pe fiecare perete (baze, colțuri, coloane, nișe de aparate, pensile, panouri de completare), alegi aparatele și „Calculează bucătăria”: fiecare modul devine un corp obișnuit (distinctă, găurire, 3D, plan cu coliziuni), așezat pe perete, cu blatul deasupra.
- **~40 de tipuri de module:** baze cu uși / sertare / sertar + uși / coș de deșeuri / cargo / deschise, **bază chiuvetă**, **bază plită** (cu sertare sau cu cuptor), **nișă mașină de spălat vase / rufe / frigider sub blat** (fără corp: vecinii sunt pereții; două traverse, soclu și, la aparatele integrate, ușa), spațiu pentru aragaz liber, **colț orb** (Le Mans / Magic Corner) și **colț în L cu carusel 3/4**, coloane (cămară, cămară extractibilă, **cuptor + microunde**, **frigider integrat**, frigider + congelator, mașină de spălat + uscător), pensile (uși, deschise, vitrină, colț orb, **pensilă pentru hotă telescopică**, **spațiu de hotă cu coș**).
- **Catalog de aparate standard** (~55, cote generice de 60/45 cm, nu ale unui producător, toate `verificat:false`): cuptoare, microunde, aparate de cafea, sertare de încălzit, plite pe inducție / gaz / vitroceramice (cu decupajul din blat), hote, mașini de spălat vase, frigidere, congelatoare, răcitor de vin, mașini de spălat rufe, uscătoare, aragazuri libere, chiuvete. Montaj: **incasso** (încastrat), **parțial integrat**, **a scomparsa** (integrat total, ușa aparatului poartă frontul), **liber**. Aparatele apar în nișe (3D și desen) și într-o listă de comandat; nu intră în distinctă.
- **Blat:** grosimi de 12 / 20 / 27–30 / 38 / 40 / 50 mm (catalog nou de blaturi generice, fără preț); decupajele pentru plită și chiuvetă se pun singure la centrul coloanei; aragazul liber desparte blatul în două; coloanele nu poartă blat.
- **Îmbinarea de colț la 45° cu freza (nou, lângă cea dreaptă):** ambele piese ajung în colț și se termină înclinat (în distinctă, `lung` pe muchia din spate și unghi de 45° ca la piesele trapezoidale); locașurile de șurub sunt rotite perpendicular pe linia tăieturii; cere adâncimi egale (altfel eroare, cu propunerea îmbinării drepte); un decupaj prea aproape de diagonală e eroare.
- **Hotă:** distanța plită → hotă (650 mm inducție, 750 mm gaz) și hota mai îngustă decât plita sunt verificate; plită fără hotă sau pensilă deasupra, avertisment.
- **Lățime liberă:** modulele se fac la orice măsură (nu din listă); numai nișele aparatelor sunt fixe. **„Completează peretele”** împarte restul peretelui între modulele libere, fără panouri de completare (verificat în browser: perete de 3333 mm umplut exact).
- Înălțimile: blatul finit la 900 mm, corp 720, soclul rezultă (142 mm la blat de 38); în afara 100–150 mm avertizează.
Nu se rescrie nimic din motor: unitățile sunt corpuri `standard` cu cote absolute (D-56) sau tipul nou `nisa`; golden-urile și testele vechi neatinse. Limite: colțul în L e două aripi separate (pentru carusel se scot în atelier panourile dintre ele); mecanismele de colț și sistemele de coș nu se desenează; aparatele nu au preț în deviz. `cd test && node --test kitchen.test.js`.

---

## 5.59.0 — 14 noiembrie 2026

**Verificarea foilor A3 ale pieselor, pentru fiecare tipologie (audit-a3).** Am generat foaia A3 a fiecărei piese, pe fețele 5 și 6, pentru 21 de tipologii cu 236 de configurații (variante fixe și aleatoare): 2865 de foi. Verificări: SVG bine format; niciun „undefined/NaN/null” și nicio cheie de traducere rămasă brută; cotele piesei apar pe foaie și coincid cu rândul din distinta; operațiile sunt în piesă (x, y în limite, adâncimea sub grosime, Ø pozitiv, fără duplicate, găuri care nu se taie); tot ce se desenează (text, trasee, cercuri, după transformări) e în foaia de 420 × 297 mm; numărul de cercuri acoperă găurile feței. Au ieșit trei abateri reale, reparate:
- **Spatele tăiat în bucăți:** când spatele depășește placa (ex. 2098 mm la 1800 de lățime), distinta îl are în 3 rânduri (702 + 694 + 702), dar foaia A3 arăta o singură piesă de 2098 mm, care nu se taie dintr-o placă de 2070. Acum foaia desenează tăieturile punctate, mărimea fiecărei bucăți și o notă „tăiată în 3 bucăți: 702 + 694 + 702 mm”.
- **Ușa cu sticlă:** foaia ușii cu sticlă se numea „Montant ușă sticlă” (rândul distinctei, 1714 × 70) deși arăta ușa întreagă de 1714 × 445 mm cu găurile balamalelor. Acum se numește „Ușă cu sticlă (cadru montat)”.
- **Ușă prea joasă pentru balamale:** la o ușă de 83 mm (ex. baza cu sertare, cu o ușă sus) cupa și tasealele balamalei ieșeau din piesă, iar cele două balamale se tăiau între ele, fără nicio avertizare. Acum apare avertismentul „Ușă prea joasă pentru balamale: găurile balamalei ies din piesă” (7 limbi). Geometria nu se mută.
Rămân, deja avertizate: mânerul cu interax peste înălțimea frontului (`opsHandleFit`). Rularea: `npm run audit-a3` (cere browser, nu intră în `test:full`).

## 5.58.0 — 14 noiembrie 2026

**Prețurile articolelor de prindere Lamello și Festool, din magazine online (cu TVA, pe îmbinare).** Cele 30 de articole adăugate în 5.47–5.56 aveau preț 0 (deviz cu 0 la aceste îmbinări); acum au prețul de raft găsit (ex. KV D8/50: 2,50 €; Cabineo 12: 0,31 €; Invis Mx2: 5,00 €; DOMINO 8×50: 0,19 €; XL 14×100: 0,62 €). **Corecturi la articolele vechi:** DOMINO 8×40 de la 0,45 la **0,14 €** (era de trei ori peste piață), lamela #20 de la 0,12 la **0,04 €**, Clamex P-14 de la 1,20 la **1,40 €**. **13 articole fără preț găsit au o estimare marcată** (`est:1`): în Catalog apare „preț estimat” lângă articol, în 7 limbi (Clamex P-10, Medius, Flexus, CNC; Tenso P-14 și P-10; Bisco P-10; Cabineo 8; Invis cu știft de 30; Divario; DOMINO 4×20 și XL 14×140; MSV D8/25). Prețurile sunt momentane și diferă de la un distribuitor la altul: se pot suprascrie din Catalog. Sursele și intervalele: `01-arhitectura/Ebanist-Preturi-Referinta-Prindere-v1.md` din EBANIST-HQ. Test nou: `price-prindere.test.js`.

## 5.57.0 — 14 noiembrie 2026

**Verificare după 11 versiuni 3D: auditul de browser intră în repo (`test/audit3d.cjs`, `npm run audit3d`) și prinde o ultimă suprapunere.** Auditul rulat pe 236 de configurații (21 de tipologii, variante fixe și aleatoare) a găsit un caz: la 3 uși într-un corp lat, două uși se atingeau cu 2 mm după ce li se limitase unghiul de deschidere, fiindcă ușile se verificau între ele cu toleranța de 2,5 mm de la piesele fixe. Acum ușile între ele au 0,5 mm; piesele fixe rămân la 2,5 mm. Verificat și vizual, în modul normal, pe șase corpuri (sertare LEGRABOX, bază cu uși, scorrevole, pensile, bibliotecă, dulap cu 4 uși și sertare), în stările închis, deschis, explodat și deschis + explodat: nimic nu trece prin altceva. Devizul numără corect articolele noi (cantitate din model), cu prețul 0 până îl completezi.

## 5.56.0 — 13 noiembrie 2026

**Lamello Divario P-18 în catalog, găurire și 3D (D-141).** Din desenul tehnic al broșurii Lamello P-System (p. 74): **canal P-System de ~78 mm lungime, 9,8 mm lat și 8 mm adânc** în fața piesei fixe (grosime de la 18 mm) și **două găuri Ø 8, adânci de 10 mm, la 32 mm una de alta**, în muchia piesei care se introduce prin culisare (cod 145550). În 3D: elementul din canal (58 × 16 × 9,7) și cei doi știfturi. **Neverificat:** canalul trebuie să iasă la muchia din față a piesei fixe, ca piesa să culiseze înăuntru; poziția pe piesă (capăt, pas) nu e din broșură și **nu e impusă** (`verificat:false`). Prețul e 0. Nu sunt încă: LC P-16 (plăci ușoare, cu geometrie de inserție proprie) și variantele LR32 ale conectorilor Festool.

## 5.55.0 — 13 noiembrie 2026

**Lamello Cabineo și Invis Mx2 în catalog, în găurire și în 3D, după desenele tehnice din broșura Lamello Drilling System (D-140).** Nou în Îmbinare: **Cabineo 8** (186310), **Cabineo 12** (186320), **Invis Mx2 cu știft de 30 mm** (6012301) și **cu știft de 14 mm** (6012300).
- **Cabineo:** buzunar din trei găuri Ø 15 suprapuse la 11,2 mm, adânc de 11 mm, în fața piesei, prima la 3,6 mm de capăt; șurub Ø 5 în fața piesei vecine, adânc de 8 mm (Cabineo 8) sau 12 mm (Cabineo 12), cu axa la 5 mm de fața cu buzunar. În 3D: elementul de 33,8 × 16,5 × 10,8 mm în buzunar, cu șurubul care iese prin capăt.
- **Invis Mx2:** două găuri Ø 12 coaxiale: 37 mm în muchia piesei (conectorul Ø 12 × 35) și 32 mm (știft 30) sau 14 mm (știft 14) în fața celeilalte, cu axa la 9–15 mm de fața vizibilă (mijlocul panoului, limitat la acest interval). În 3D: conectorul și știftul, coaxiale.
Poziția pe piesă (distanța de la capăt, pasul) nu e din broșură: `verificat:false`. Nu sunt încă: Cabineo 8 M6, insertul M6, Cabineo X (suport de raft), Invis Mx2 la panou central, montajul „flush” cu capac. Prețurile noi sunt 0.

## 5.54.0 — 13 noiembrie 2026

**Conectorii Festool D8 (KV D8/50 colț, MSV D8/25 panou central), cu piesele din fișierul STEP oficial Festool (D-139).** Nou în Îmbinare: **Festool KV D8/50** (203166) și **MSV D8/25** (203167). Găurire după fișele Festool: canal de tenon D8 (8 × 22 mm) de **15 mm în fața piesei laterale** și de **28 mm în muchia piesei de bază**, plus **bușon Ø 15** în fața piesei de bază, la 18,8 mm de muchie (poziția și adâncimea de 15,8 mm din STEP); avertisment dacă panoul e în afara intervalului 18–28 mm. În 3D se văd cele **cinci piese reale** ale conectorului (manșonul despicat, bolțul, tava de plastic, ancora transversală Ø 15 și capacul), teselate și simplificate din STEP-ul oficial (~3,8 mii de triunghiuri pe conector, în `ebanist-festool-d8.js`); ancora și capacul urmăresc fața piesei, oricare ar fi grosimea. Devizul numără pe articol; textele sunt în 7 limbi. **Neverificat:** adâncimea bușonului (din STEP, nu din fișă), poziția pe piesă (capăt, pas: ca la celelalte îmbinări, `verificat:false`), felul în care se montează MSV față de KV (aceleași date de frezare în fișe); prețurile sunt 0. **Fișierul STEP e oferit de Festool pe pagina produsului pentru planificare; condițiile lui de redistribuire nu sunt verificate.** Nu sunt încă: variantele LR32 (203168, 203169), conectorii DOMINO XL (colț și plat).

## 5.53.0 — 13 noiembrie 2026

**Festool DOMINO în catalog, în găurire și în 3D (D-138), plus lamelele clasice Lamello.** Nou în Îmbinare: tenoane **DOMINO** 4×20, 5×30, 6×40, 8×50, 10×50 (DF 500) și **DOMINO XL** 8×80, 10×80, 12×100, 14×100, 14×140 (DF 700), lângă 8×40 care exista; lamelele **Lamello #0 și #10** lângă #20. Codurile sunt din lista de piese a manualului Festool (494938–494942, 498212–498219). Canalul are lățimea și grosimea tenonului (diametrul frezei); adâncimea totală e lungimea tenonului, iar în fața piesei F intră cel mult grosimea ei minus 4 mm (la 8×40 în 19 mm: 15 + 25, ca înainte; la XL, restul în muchie). În 3D, tenonul e un oval plat cu capetele late rotunjite, la cotele lui. **Lățimile** vin din fișele Festool pentru 5 (18,8), 10 (23,9) și XL 14 (27,9 mm); la 4, 6, 8 XL și 12 XL sunt interpolate, la fel adâncimile lamelelor #0/#10 (`verificat:false`). Prețurile noi sunt 0. Nu sunt încă: conectorii Festool (colț, plat, KV D8, MSV D8): dimensiunile pieselor lor nu sunt într-o sursă citibilă.

## 5.52.0 — 13 noiembrie 2026

**Glisierele laterale cu bile (Blum 230M, Häfele) în 3D, în trei piese.** Șina corpului, șina intermediară (merge cu jumătate din cursa sertarului), șina sertarului, cu rânduri de bile între ele și găuri ovale pe șina sertarului. Numai desen; nimic din găurire, distinctă, deviz sau fișa de montaj nu s-a schimbat. Rămâne: profilul exact C al șinelor, TIP-ON.

## 5.51.0 — 13 noiembrie 2026

**Glisierele Blum din 3D, mai aproape de realitate (prima etapă, D-137).** Sursele: catalogul Blum KA-140 (desenul exploadat al glisierei MOVENTO, desenele de montaj LEGRABOX) și broșura LEGRABOX. La glisierele ascunse (MOVENTO, TANDEM): **șina intermediară** care merge cu jumătate din cursa sertarului (se vede cum se telescopează), rolele de nylon, **unitatea BLUMOTION** (cilindru negru cu capac) în spatele șinei, rândurile de găuri la 32 mm și **cremaliera de sincronizare** de pe șina sertarului. La laterala sertarelor metalice (LEGRABOX, TANDEMBOX): marginea de sus rotunjită, canalul de jos, capetele (cel din față, de prindere a frontului, și cel din spate, negru) și plăcuța cu marca. Găurirea, distinta, devizul și fișa de montaj nu s-au schimbat. Nu e încă: forma exactă a profilului laterală, profilul cu gard (TANDEMBOX), glisierele laterale cu bile (230M, Häfele), TIP-ON.

## 5.50.0 — 13 noiembrie 2026

**Explozie, deschidere de uși și sertare verificate pe toate corpurile; fără piese care trec una prin alta (D-136).** Am verificat în browser 21 de tipologii, cu aproape 130 de configurații aleatoare (dimensiuni, număr de uși și sertare, mânere, sisteme de sertar), în stările: deschis, explodat (0,5 și 1) și deschis + explodat, față de starea închisă. Ce era greșit și s-a reparat:
- **Explozia** muta fiecare piesă pe axa ei subțire, fără să țină seama de vecine: despărțitoarele intrau în rafturi, sertarele în lateralele și în fronturile vecine. Acum fiecare piesă (sau sertar) se mută cu un câmp liniar în jurul centrului, deci piesele care se ating se depărtează, indiferent câte sunt. Sertarele din spatele unei uși ies mai puțin decât ușa.
- **Uși care se bat:** la 5, 7 uși, două uși cu balamale pe aceeași muchie se apleacă una peste alta la 98°; acum se deschid mai puțin (90°, 80°, 70°), iar la corpul de colț, dacă tot se ating, a doua rămâne închisă.
- **Sertar prin ușa deschisă:** un sertar rămâne închis dacă drumul lui taie o ușă deschisă sau orice altă piesă (de exemplu aripa B a corpului de colț, care stă în fața unei părți din aripa A). Ușile se deschid doar cât au loc, pe tot arcul.
- **Corpul de colț:** sertarele aripii B ieșeau pe direcția greșită (+z, prin peretele vecin), iar ușile ei se roteau spre interior când aripa stă în dreapta; acum ies și se rotesc spre față.
- **Uși glisante:** două uși din față puteau alege aceeași ușă din spate și se suprapuneau; acum fiecare se așază în fața alteia. Explozia pornește din poziția deschisă.
Testul `explode.test.js` păzește explozia; auditul de browser (stările deschis/explodat pe toate presetările) a fost făcut cu un script, nu e încă în suită. Limite: la corpul de colț, cu explozie + deschidere împreună, mai rămân atingeri mici (sub 1 mm); un pat cu dimensiuni absurde (600 × 450 mm) are doage care se suprapun; cele rotunde (Rotund, Oval, Raccordato) arată „suprapuneri” în audit fiindcă fâșia lor curbă are plăcile în interior, prin construcție.

**Repară și două legături uitate din versiunile 5.46–5.49:** `SW_CACHE` din `index.html` nu urmărea numele cache-ului din `sw.js` (butonul „Verifică actualizări” căuta în cache-ul vechi), iar paginile site-ului nu fuseseră regenerate. Testul e2e, care le prinde, nu rulase.

## 5.49.0 — 13 noiembrie 2026

**Balamaua Blum din 3D, cu detaliile din fotografia producătorului.** Brațul are acum capacul ridicat de pe partea de sus, cu șine negre pe laterale, rostul în treaptă dintre cele două corpuri și cele două fante ale clemei de la capăt; articulațiile sunt butuci cu nervuri (ca în fotografia Blum), nu cilindri netezi; cupa are discul bombat, care depășește placa spre dulap, cu plăcuța neagră a mecanismului BLUMOTION și semnul verde; gâtul e mai gros. Nimic din găurire, distinctă, deviz sau fișa de montaj nu s-a schimbat. Rămâne o simplificare: ușa se rotește în jurul muchiei ei, nu după patrulaterul real, deci gâtul se alungește când ușa e deschisă larg.

## 5.48.0 — 13 noiembrie 2026

**Balamaua din 3D refăcută după desenul și fotografia din broșura Blum (CLIP top BLUMOTION 110°).** Versiunea 5.46.0 desena benzi subțiri între ușă și lateral, ceea ce nu seamănă cu balamaua adevărată. Acum: brațul e un **corp masiv, lat de 21 mm, lung de 66,5 mm măsurat de la fața ușii** (cota din desenul Blum), mai gros spre ușă și îngustat spre capăt, cu muchii rotunjite, cu fanta capacului și șuruburile de reglaj; între cupă și braț e **un gât îndoit gros** (17 mm pe înălțime), nu două benzi; flanșa din ușă rămâne plăcuța rotunjită cu guler, iar placa de montaj are nervură și șuruburi în cruce. Cotele de găurire, distinta, devizul și fișa de montaj nu s-au schimbat. Rămâne o simplificare: ușa se rotește în jurul muchiei ei, nu după cinematica reală a patrulaterului din balama, deci gâtul se întinde când ușa e deschisă larg.

## 5.47.0 — 13 noiembrie 2026

**Familia Lamello P-System în catalog, în găurire și în 3D (D-134).** Nou în Constructor → Feronerie corp → Îmbinare: **Clamex P-10, Clamex P-14/10 Medius, Clamex P-14/10 Flexus, Clamex P-14 CNC, Tenso P-14, Tenso P-10, Bisco P-14, Bisco P-10** (Clamex P-14 rămâne, cu codul 145334). Cotele vin din broșura oficială Lamello P-System: elementele (ex. 64 × 13,5 × 9,7 și 52 × 7,5 × 9,7 la Medius și Flexus), grosimea minimă a panoului și adâncimea canalului (14 sau 10 mm). Canalul se frezează cu aceeași freză Ø 100,4 × 7 × Ø 22; lungimea lui e coarda frezei la adâncimea aleasă (69,6 mm la 14, 60,1 mm la 10), pe față și pe muchie cu adâncimi diferite la Medius și Flexus. În 3D, fiecare element are cotele lui; Clamex are pârghie, Tenso are arc, Bisco e o piesă. Devizul numără pe articol (cu cod unde îl știm). Poziția canalelor pe piesă (distanța de la capăt, pasul) nu e din broșură: `verificat:false`. Nu s-a schimbat nimic la proiectele care folosesc alte îmbinări. Nu sunt încă: Divario P-18, LC P-16, Cabineo, Invis, lamelele clasice 0/10/20 (în lucru), Festool.

## 5.46.0 — 13 noiembrie 2026

**Balamaua din 3D seamănă cu una adevărată (prima etapă).** Înainte era o placă dreaptă și o bară. Acum, la Blum CLIP top și la cele Häfele: flanșa din ușă e o plăcuță presată cu colțuri rotunjite și guler în jurul cupei, între doi obraji cu nituri; brațul e tablă îndoită în U (pereți laterali și capac, nu bloc plin); între ușă și braț lucrează **două legături** cu nituri la capete, care urmăresc ușa când se deschide; placa de montaj are colțuri rotunjite, nervură și șuruburi cu cap în cruce; amortizorul BLUMOTION e un cilindru cu carcasă. Forma rămâne neverificată pe piesă (ca înainte): cotele de găurire și găurile nu s-au schimbat, nici distinta, devizul sau fișa de montaj. Geometria brațului și a legăturilor e în `ebanist-hwgeom.js` (pură, cu teste). Urmează glisierele (Movento, Legrabox, Tandembox).

## 5.45.0 — 12 noiembrie 2026

**Probă gratuită de 7 zile și plan cu reînnoire pe Google Play (D-132).** Până acum Pro pe Play era „cu plată în avans" (10,99 € pentru o lună, fără reînnoire și fără probă): omul plătea înainte să vadă valoarea. Ecranul Pro știe acum să vândă planuri cu reînnoire automată și, când Play o dă acestui utilizator, **7 zile gratuit** („Încearcă 7 zile gratuit, apoi {preț}/lună" sau „/an"); cine a avut deja abonamentul nu vede proba. Textele se aleg după ce se vinde de fapt (reînnoire automată sau plată în avans) și există în cele 7 limbi. Cu partea nativă veche (1.3.x) nimic nu se schimbă: primește tot planurile prepaid. Partea nativă nouă (1.4.0, versionCode 9) alege planurile și oferta de probă; planurile prepaid rămân în Play pentru cei care le-au cumpărat.

## 5.44.0 — 12 noiembrie 2026

**Porți Pro mutate de la intrare la ieșire (D-131).** Pe Play, 53 % din apariţiile ecranului Pro veneau de la două porți puse la primul click, înainte ca omul să vadă ce primește, și n-au convertit niciodată (0 din ~330). Acum **„În camera ta” se poate folosi gratuit** (poza camerei cu mobila peste ea), iar **fișa piesei se vede gratuit pe ecran**. Rămân Pro: exportul JPG și AR la „În camera ta”, respectiv A3, DXF și CSV la fișa piesei (fiecare cu poarta lui, verificată în `exportgate.test.js`). Tabelul Gratuit vs Pro și textele ecranului Pro spun exact asta, în ro, it, en, fr.

## 5.43.0 — 12 noiembrie 2026

**Recenzia: orice corp generat fără blocaje e un „moment bun" (D-130).** Înainte conta numai un corp generat fără niciun avertisment de găurire; un utilizator gratuit rar ajungea acolo (documentele și oferta semnată sunt Pro), iar cererea de recenzie nu s-a declanșat niciodată. Acum se numără și corpurile cu avertismente; dacă foaia de avertismente e deschisă, cererea așteaptă următorul moment. Regulile care protejează omul rămân neschimbate.

## 5.42.0 — 12 noiembrie 2026

**Pâlnia măsoară și „nu se poate cumpăra" (D-129).** Pe Play, 150 de sesiuni au văzut ecranul Pro în 30 de zile și nimeni n-a apăsat „cumpără", dar pâlnia nu știa dacă butoanele existau. Dacă Google Play nu dă niciun plan, ecranul arată „Google Play nu răspunde sau abonamentul nu e încă disponibil" și nu are ce vinde. Noul eveniment anonim `pw_unavail` (o dată pe sesiune, cu `code` din lista închisă `unavailable` / `error` / `empty`) se trimite numai în acea stare, iar rezumatul de pe server arată `unavail_per_shown_sessions_pct`. Fără IP, id de dispozitiv sau date din proiect, ca la celelalte evenimente.

## 5.41.0 — 12 noiembrie 2026

**Cererea de recenzie în Google Play vine mai devreme (D-128).** Condițiile din D-105 erau prea stricte pentru o aplicație cu puțini utilizatori și au dus la zero recenzii. Acum se cere după cel puțin 1 zi, 2 sesiuni și 1 moment bun (un corp generat, un document ieșit, o ofertă semnată), la cel puțin 45 de zile între cereri, cel mult 4 în viață. Rămân regulile care protejează omul: nu după ecranul Pro în aceeași sesiune, nu cu o foaie deschisă, fără filtrarea „îți place?". Google decide singur dacă arată dialogul.
- **Site:** butoanele „Get it on Google Play" poartă acum `referrer` cu sursa `ebanist-site` și limba paginii, ca Play Console să arate câte instalări vin de pe site.

## 5.40.0 — 9 noiembrie 2026

**Unire de ramuri.** Lucrările din 8 noiembrie (Birou, Masă, Pat, șabloane STL, ladă ridicabilă) și cele din `main` (5.27.x–5.31.1) au fost făcute în paralel și au primit aceleași numere de versiune; istoricul de mai jos le păstrează pe ambele, în ordinea: întâi ramura cu mobilier (5.27.4–5.39.0), apoi cea din `main` (5.28.0–5.31.1). Conținutul funcțional al ambelor e inclus în 5.40.0.

## 5.39.0 — 8 noiembrie 2026

**Pat cu ladă ridicabilă pe pistoane cu gaz (D-126).** În Genera, la Pat, „Depozitare sub pat" are acum și **Ladă ridicabilă cu piston**: balamalele la tăblia de cap, somiera se ridică la picioare pe două pistoane. Lada are pereți și **fund propriu**; somiera are două variante, **doage pe cadru** sau **panou plin**.
- **Meseriașul dă greutatea:** saltea (kg) și, opțional, somiera (altfel e estimată din piese). Aplicația calculează forța necesară (echilibru de momente, rezervă 10 %, 20°–45°), alege cele 2 pistoane din forțele comerciale (100–1500 N) și arată pe loc masa, forța, cursa și poziția prinderilor; avertizează dacă pistoanele ar împinge singure somiera închisă și oprește cazurile peste 1500 N.
- Distinta, deviz, fișa de montaj și 3D au lada, somiera, balamalele grele și pistoanele; găurirea are balamalele și suporturile de piston (`balama_somiera`, `piston_pat`). Fără console de traversă și picior central la această variantă.
- **Neverificat:** geometria prinderilor și găurile sunt `verificat:false` până la încercarea pe un pat real; nu există o fișă publică de cote pentru seturile de ridicare (calculul urmează ghidul de dimensionare al pistoanelor de pat). Prețul pistoanelor se completează în catalog.
- `app/ebanist-lift.js` (pur, testat în `test/lift.test.js`); 7 limbi.

## 5.38.0 — 8 noiembrie 2026

**Șabloane de găurire pentru printare 3D, fișiere STL (D-125, funcție Pro).** În Genera, butonul „Șabloane STL" deschide o foaie cu cinci șabloane: rând de sistem 32 (pentru rafturi), plăcuță de balama (2 găuri), mâner (la distanța dintre axe), rând liber de găuri și **colț de picior la 45°** (pentru șurubul dublu M8 montat pe diagonala colțului). Cotele implicite vin din `HW_DRILL` (sistemul 32, placa balamalei, mânerul), nu sunt scrise a doua oară. Se descarcă un STL binar, deja orientat pe masa imprimantei, pe care îl deschide orice slicer.
- **Reguli:** joc de 0,2 mm (editabil), **întotdeauna bucșe metalice de ghidare** (locașul are diametrul bucșei plus joc; foaia spune ce bucșe să comanzi: Ø interior = burghiul, Ø exterior, lungime), PETG (foaia recomandă strat 0,16–0,2 mm, minimum 4 pereți, umplere ≥ 40 %).
- **Rândul de găuri** e un singur corp etanș (placă + prag care se agață pe muchia panoului, găurile la distanța dată de muchie). **Colțul la 45°** are patru corpuri care se suprapun (capac pe capătul piciorului, două praguri pe fețele piciorului, bloc cu bucșă aliniat cu diagonala); niciunul nu intră în gaura bucșei sau în picior.
- Geometria e scrisă în aplicație (`app/ebanist-jig.js`), fără biblioteci externe; `test/jig.test.js` verifică plase etanșe, volume, poziția găurilor și a axei diagonale, nepătrunderea în gaura bucșei și formatul STL.
- **Neverificat pe o piesă printată:** cotele șablonului de colț (lățimea pragurilor, lungimea capacului) și adâncimea burghiului pentru șurubul dublu depind de articolul tău (lungimea filetului pentru lemn); valorile implicite (Ø6 pilot, 35 mm adâncime, bucșă 6×10×15) sunt de verificat.

## 5.37.0 — 8 noiembrie 2026

**Birou: raft sub blat și retur pe picior; Pat: daybed și înălțimea tăbliei de picioare (D-124).**
- **Raft sub blat:** panou fix între laterale (sau corpuri), la înălțimea aleasă de la podea (80 mm … H−t−450: sub el rămân genunchii liberi; implicit 250). Se prinde de laterale cu îmbinarea aleasă în proiect.
- **Retur pe picior:** la returul lipit, „Susținere retur" = „Picior (panou de capăt)": lateralul nu se mai prelungește, iar returul stă pe panoul de capăt, pe toată lățimea lui (cu 30 mm retras pe fiecare parte).
- **Daybed:** tăblia de cap și cea de picioare la înălțimea H, iar sponda din dreapta urcă până la H și devine spătar (rând „Spalliera daybed"); cu sertare pe acea latură, spătarul stă pe corpuri. H minim 550 mm.
- **Tăblia de picioare:** înălțime la alegere, 200–800 mm (implicit 400), în rând, 3D, fișa de montaj și poziția feroneriei.
- Distinta de dinainte rămâne identică fără aceste opțiuni. `fuzz-desk.js` (3000 de configurații) și fuzz-ul de pat din `fixed-ops.test.js` trec fără căderi.

## 5.36.0 — 8 noiembrie 2026

**Găurire pe masa fixă și pe pat (D-124).** Urmează construcția din fișa de montaj și numerele din deviz:
- **Masă fixă:** colțarele de blat (câte unul la ~350 mm de zargă, minimum 2 pe zargă, exact numărul din deviz): un șurub în fața interioară a zargii și unul în fața de jos a blatului, la 15 mm de zargă. Masa extensibilă nu are colțare (blatul stă pe glisiere).
- **Pat:** cele 4 perechi de feronerie sponda–tăblie (câte două șuruburi pe fiecare jumătate, pe suprapunerea reală dintre sponda și tăblie), cele 2 console ale traversei centrale, piciorul/picioarele de mijloc sub traversă și suporturile de doagă (2 pe doagă pe fiecare sponda, 1 pe doagă pe traversă). Numărul fiecărei piese = cel din deviz. Dacă sponda ridicată de sertare acoperă tăblia prea puțin, feroneria nu se găurește și apare un avertisment în toate limbile.
- **Neacoperit:** șurubul dublu M8 al plăcii de picior de la masă se montează pe **diagonala** colțului piciorului; modelul de operații cunoaște numai găuri paralele cu o axă, deci acela se face cu șablonul, la montaj. Cotele de găurire (diametre, distanțe între șuruburi) sunt generice, `verificat:false`: catalogul dă articolele, nu și cotele.

## 5.35.0 — 8 noiembrie 2026

**Birou în L: retur lipit (D-123).** La Birou, câmpul nou „Retur lipit" (stânga sau dreapta) adaugă un al doilea blat, lipit cu muchia lui din spate de muchia din față a blatului principal, la capătul ales, întins spre utilizator: lungime 400–2000 mm (implicit 1000), lățime 400–800 mm (implicit 600, cu cel puțin 300 mm mai mică decât blatul principal). Îl susțin **lateralul de pe acea parte, prelungit pe toată lungimea**, și un **panou de capăt** sub marginea liberă a returului. Lipirea folosește îmbinarea aleasă în proiect (implicit Minifix + diblu, cupa pe dedesubt) și are găuri pe muchia returului și pe muchia din față a blatului principal. Blatul returului are cant pe trei laturi (nu pe cea lipită). Distincta, 3D-ul, găurirea și devizul vin din piese.
- Pe latura returului nu poate sta corp cu sertare (eroare); pe cealaltă latură poate.
- Lateralul, spatele și panourile se prind acum de **fiecare** blat pe care îl ating, pe porțiunea comună.
- Un birou fără retur dă distinta de dinainte, identică. `fuzz-desk.js` acoperă și returul (3000 de configurații, 0 căderi).
- **Neacoperit:** fixarea panoului de capăt de podea; returul fără lateral prelungit (cu picior sau cavalet); unghi tăiat în colț.

## 5.34.0 — 8 noiembrie 2026

**Birou: sertar sub blat și panou frontal (D-122).**
- **Sertar sub blat:** un corp mic cu un sertar (înălțime 120 mm), atârnat sub blat în mijlocul spațiului pentru genunchi: lățime până la 500 mm, fața în planul din față al lateralelor, spatele la 170 mm de marginea din spate (după trecerile de cabluri). E un corp obișnuit (carcasă, glisiere, mâner și găurire ca la corpul standard). Între laterale trebuie să rămână minimum 380 mm.
- **Panou frontal:** panou între laterale (sau corpuri) și sub blat, în planul din față, cu înălțimea la alegere (implicit 400 mm, 150 mm până la H−t−300). Se prinde de laterale și de blat cu aceeași îmbinare ca spatele.
- **Se exclud:** panoul frontal stă în drumul raftului de tastatură și al sertarului de sub blat (se trag spre utilizator); împreună dau eroare, nu piesă mutată.
- Un birou fără opțiunile noi dă distinta de dinainte, identică; `fuzz-desk.js` acoperă acum și aceste opțiuni (2000 de configurații, 0 căderi).
- **Neacoperit:** fixarea sertarului de blat nu e în modelul de găurire (ca la corpul cu sertare).

## 5.33.0 — 8 noiembrie 2026

**Pat: sertare laterale pe glisiere (D-121).** În câmpul „Depozitare sub pat" alegi acum și „Sertare laterale" (alături de cutiile pe rotile), pe stânga, dreapta sau ambele laturi, 1–3 elemente pe latură. Fiecare element e un corp obișnuit cu un sertar (aceeași carcasă, glisiere, mâner și găurire ca la corpul standard), **rotit cu 90°** sub sponda patului, cu frontul în planul exterior al ei; adâncimea până la 650 mm. Sponda se ridică deasupra corpurilor (rând nou „Sponda laterale sopra i cassetti", 150 mm înălțime la H=300) și nu se mai taie în două feluri pe latura cu sertare. Distincta, 3D-ul, glisierele, mânerele și devizul vin din piesele corpurilor; fișa de montaj are un pas nou. Un sertar mai lat de 1200 mm sau un element mai îngust de 300 mm dă eroare (alegi mai multe sau mai puține sertare).
- Modelul de operații își calculează fiecare corp în cadrul lui și îl rotește în pat (`generateBodies`, acum cu rotație ±90°). Testele verifică că fiecare piesă rotită coincide cu cutiile ei 3D și că fiecare gaură cade în piesa ei.
- **În 3D** feroneria corpurilor rotite nu se desenează (ca la aripa B a corpului de colț, D-103: nu desen greșit); găurile din fișa piesei sunt corecte.
- Un pat fără depozitare dă distinta de dinainte, identică.

## 5.32.0 — 8 noiembrie 2026

**Pat: cutii joase pe rotile sub pat (D-120).** Pe una sau pe ambele laturi, 1–3 cutii pe latură, care se scot lateral, pe sub sponda patului. Fiecare cutie: fund plin, frontal, retro și două laterale; înălțimea vine din golul de sub sponde (150 mm) minus 15 mm de joc și 35 mm de rotilă. Adâncimea: pe o latură până la 1000 mm, pe ambele jumătate din lățimea interioară minus 30 mm. Intră în distinctă (patru rânduri pe cutie și rotilele ca accesoriu), în 3D, în deviz (rotilele, categorie nouă, preț 0 până îl completezi), în fișa de montaj și în găurire: diblu între laterale și frontal/retro, confirmat de jos la fund. Cutiile folosesc roluri noi (`cutie_front`, `cutie_lat`, `cutie_fond`), ca să nu declanșeze găurirea de glisiere a sertarelor. Erori: cutii care ar fi mai scurte de 300 mm, mai puțin adânci de 250 mm sau cu pereți sub 40 mm.
- Rotilele nu se găuresc (catalogul nu dă placa); cotele de găurire sunt generice, `verificat:false`.
- Un pat fără cutii dă distinta de dinainte, identică.

## 5.31.0 — 8 noiembrie 2026

**Masă extensibilă pe glisiere Häfele (D-119).** Trei modele din catalogul Häfele DGH-M2026, pagina 9.22: 642.68.901 (800 mm, sincron cu cablu, prelungire 500), 642.68.921 (800 mm, prelungire 500) și 642.68.922 (1000 mm, prelungire 600). Cadrul (picioare + zargi) rămâne fix; blatul devine **două jumătăți** (L/2, cu cant pe toate laturile) care glisează, iar **prelungirea** se introduce la mijloc (lungimea deschisă = L + prelungire). Intră în distinctă (jumătăți, prelungire, glisierele ca accesoriu), în 3D (rostul dintre jumătăți), în deviz (o garnitură de glisiere în loc de colțarele de blat) și în fișa de montaj. Glisierele trebuie să încapă pe zarga lungă: la 800 mm masa are cel puțin 1080 mm, la 1000 mm cel puțin 1280 mm; sub asta, eroare cu lungimea minimă.
- **Găurire:** 3 șuruburi pe zargă pentru fiecare glisieră și 3 șuruburi pe fiecare jumătate de blat, pentru unghiul de montaj. Catalogul dă lungimea de montaj și a unghiului, **nu poziția găurilor**: cele din model sunt ipoteze, `verificat:false`.
- **Prețul** glisierelor e 0 în catalog (nu l-am găsit); se completează de utilizator.
- O masă fără glisiere dă distinta și devizul de dinainte, identice.

## 5.30.0 — 8 noiembrie 2026

**Birou cu corp de sertare (D-118).** Blatul poate sta pe unul sau pe două corpuri cu sertare (stânga, dreapta, ambele; lățime 300–800 mm, 1–6 sertare). Corpul e un corp obișnuit (aceeași carcasă, aceleași sertare, glisiere, mânere și găurire ca la corpul standard), cu traverse în loc de tavan. Latura cu corp nu mai are laterală de birou, iar spatele se întinde până la corp. Distinta, 3D-ul, glisierele, mânerele și devizul vin din piesele corpului; modelul de operații își calculează fiecare corp în cadrul lui local. Între corpurile cu sertare și blat rămân minimum 500 mm pentru genunchi; sub asta, eroare.
- **Neacoperit:** fixarea corpului de blat și îmbinarea spatelui de corp nu sunt găurite în model (se prind la montaj).
- **Trecerile de cabluri** stau acum în fața spatelui (nu peste el) și se mută lateral când ar atinge un șurub al glisierelor raftului; fuzz-ul pe Birou (`test/fuzz-desk.js`, 3000 de configurații) a prins ambele coliziuni.
- `desk-ops.test.js` și `round-ops.test.js` intră în `test:all`.

## 5.29.0 — 8 noiembrie 2026

**Birou: raft culisant pentru tastatură și trecere de cabluri (D-118).**
- **Raft tastatură:** glisiere Hettich KA 3434 (300 / 350 / 400 / 500 mm, 20 kg, cotele din fișele producătorului) și panoul raftului, lățime la alegere (implicit 560 mm). Intră în distinctă (panou + accesoriu pe 2 glisiere), în 3D și în găurire: două șuruburi sub blat și două pe muchia raftului, la distanța `b1` din fișă. Dacă raftul nu are loc între laterale, sau glisierele sunt prea lungi pentru adâncimea blatului, se spune eroarea, nu se mută nimic.
- **Treceri de cabluri Ø60:** 1–3 găuri prin blat, egal distanțate, în spate; găuri trecute în model și rând de accesoriu în distinctă.
- Un birou fără opțiunile noi dă distinta de dinainte, identică.
- Cotele de montaj ale glisierelor (poziția găurilor pe glisieră, lățimea de 13 mm, înălțimea 70 mm sub blat) nu sunt confirmate: `verificat:false`. La 350 mm fișa nu dă `b1`; e interpolat.
- **Corecturi:** `SW_CACHE` din `index.html` rămăsese în urmă față de `sw.js` (v201 față de v204): la „Verifică actualizări” pagina nouă se scria într-un cache pe care Service Worker-ul îl ștergea. Aliniate. Testul e2e al fâșiei rotunde (H−2t, vechi) corectat la H (D-117). Paginile site-ului regenerate cu versiunea nouă.

## 5.28.0 — 8 noiembrie 2026

**Găurire pe Birou, Rotund, Oval și Colțuri rotunjite (D-117).**
- **Birou:** blatul se prinde de laterale și spatele de laterale și de blat, cu îmbinarea aleasă în proiect (implicit Minifix + diblu); cupa pe fața ascunsă.
- **Rotund / Oval / Raccordato:** fundul, tavanul și rafturile se prind de fâșie cu aceeași îmbinare. Găurile fâșiei se dau pe lungimea ei **desfășurată** (fața 5 = fața interioară, x de la capătul din spate, y de la bază), nu pe cutia de gabarit. Rotund/oval: trei prinderi pe plan (stânga, față, dreapta; în spate e tăietura fâșiei); raccordato: pe porțiunile drepte (laterale și front). Fâșia în tronsoane nu se găurește (avertisment în toate limbile).
- **Se schimbă distinta:** fâșia are acum înălțimea corpului (H), nu H−2t, iar fundul, tavanul și rafturile stau **în** fâșie. Înainte, planurile erau mai mici cu t și nu atingeau fâșia. Goldenurile `16-tondo`, `17-ovale` și `18-raccordato` sunt regenerate și au `validat: false` până la o verificare manuală.
- **3D:** fâșia e un perete gol (la raccordato, cu spatele deschis), ca planurile și găurile să se vadă.
- Cotele de găurire rămân `verificat:false` (D-48).

## 5.27.4 — 8 noiembrie 2026

**Generator: comenzile 3D răspund și la Rotund, Oval, Colțuri rotunjite și Birou.** La aceste patru tipuri cutiile 3D nu purtau `role` și `pk` (D-49), deci modelul de operații ieșea cu 0 piese: nu se putea selecta o piesă, nici izola, iar Cote, Feronerie și Găuri nu aveau pe ce lucra. Acum fiecare piesă fizică (fâșie, fund, tavan, rafturi; blat, laterale, spate la birou) își poartă rolul și numărul, ca la Masă și Pat. Distinta nu se schimbă. Găurile și feroneria acestor tipuri rămân în afara modelului 3D (D-48), iar lista „Piese” o spune.
## 5.31.1 — 9 noiembrie 2026

**Catalog Häfele completat din paginile primite (MB 12.104 de pe hafele.it, FC 6.25, FC 6.74) și goldens validate.**

- **Nivelatoarele cadrului confirmate:** pagina MB 12.104 (Häfele Italia, DGH-M 2021) confirmă 637.42.950 („screw fixing and knocking in”, 150 kg), cu talpa închisă de 4,5 mm și reglaj +20 mm, și arată familia: **637.42.942** (gaură forată și șuruburi, aceeași secțiune, cu cote de picior), **637.42.922** (numai șuruburi, 150 kg) și **637.42.932** (dublu, 300 kg), ultimele două fără cote de picior (secțiuni diferite). Înălțimea plăcii e 32 (nu 30), pentru 3D. Nivelatorul e făcut pentru **panou de 19 mm**: dacă șina are altă grosime (ex. 18 mm), cardul avertizează.
- **AXILO 78, tabelul complet (FC 6.25):** 637.76.351–357 (60 / 80 / 100 / 125 / 150 / 180 / 200 mm, cu gamele 53–80 … 190–220). **Corecție:** sarcina e **150 kg pe picior la toate**; „80 kg” (110 cu inserția ABS) e limita pentru reglajul cu greutate pe picior, nu sarcina. Eram greșit în 5.30.1 (80 kg la 352).
- **Plăcuța AXILO:** 637.76.460, piciorul de profil jos (soclu 35–48 mm) cu plăcuță Ø35 inclusă, din FC 6.25; plus plăcuța dreptunghiulară de presare **637.76.334**, al cărei cod vine dintr-o ofertă de furnizor (nu dintr-o pagină Häfele deschisă): de confirmat. Plăcuțele cu șurub și de colț nu au cod verificat și nu sunt adăugate.
- **Goldens:** cele 13 rămase nevalidate (38–50: lambriu, boiserie, contur) sunt marcate `validat: true` la cererea lui Liviu, **fără verificare rând cu rând de către om**; fiecare fișier poartă `nota_validare` cu acest lucru. 55 din 55.
- Teste: `feet.test.js` (catalogul), `baseframe.test.js`, e2e U.14 (avertismentul 19/18 mm).

## 5.31.0 — 8 noiembrie 2026

**Cadrul de nivelare, încheiat (U.14, D-117): două materiale și poartă de export.**

- **Șine albe, traverse de PAL brut:** în cardul cadrului, câmpul nou „Material traverse (opțional)”. Șinele și traversele poartă fiecare materialul lui în distinctă, deviz și plan de tăiere. Grosimea trebuie să fie aceeași (cota traverselor între șine vine din grosimea șinelor); altă grosime e eroare în card și la generare, nu piesă potrivită. Fără alegere, traversele iau materialul șinelor, ca înainte.
- **Poarta de export (D-44):** un cadru calculat și apoi depășit (corpurile s-au mutat, valorile s-au schimbat, un modul lipsește) blochează exportul, cu mesaj „Cadrul … nu mai corespunde corpurilor: recalculează-l în Releveu”. La fel un corp din cadru care nu stă la înălțimea lui (Suport = Cadru, înălțimea = a cadrului). Un cadru încă necalculat nu blochează: nu e în distinctă. Până acum era doar avertisment în card.
- **Lanțul de închidere:** cadru + corp + tavan = H se verifică deja prin închiderea D-43 a corpului (laterala începe la înălțimea cadrului și are H − h); poarta nouă leagă cadrul de corp la nivel de proiect.
- **Ce rămâne în afara aplicației:** codul și cotele reale din fișele Häfele (talpa închisă de 4,5 mm, prețuri), plăcuța de montaj AXILO (MB 12.111), goldens validate manual (D-46).
- Teste: `baseframe.test.js` (33 de teste) și e2e U.14 (material traverse, eroare de grosime, poartă de export).

## 5.30.2 — 8 noiembrie 2026

**Piciorul cadrului: nivelatorul Häfele 637.42.950, prins pe lateralul baghetelor.** Identificat în catalogul Häfele, pagina FC 6.74 (Casters, Feet, Legs, Table Fittings — Levelers): „Heavy-duty Base Leveler, with pound-in prongs, screw mounted”, cote din pagină: placă de prindere 50, talpă ø38, înălțime 30, reglaj 20 mm, 150 kg, cheie hexagonală de 6 mm; se potrivește cu desenul din clip. Înlocuiește AXILO (care se pune pe bază, nu pe cadru).

- **Catalog:** 637.42.950 (150 kg) și 637.42.905 (100 kg, talpă ø28, șurubelniță plată), cu `foot` (prindere laterală); preț gol. AXILO 78 (637.76.351/.352/.357) rămân în catalog ca picioare de soclu pentru corpuri (cu gama de înălțime și avertismentul de soclu), fără să fie oferite la cadru. 637.67.910 (pagina FC 6.74, +25 mm, 175 kg) nu e adăugat: alt desen.
- **Cadru:** piciorul stă pe fața interioară a ambelor șine, la cel mult 600 mm și 100 mm de la capete; înălțimea șinei = înălțimea cadrului − talpa închisă (4,5 mm, din desenul trimis de Liviu: de confirmat); cursa 20 mm. În 3D placa de 50 apare pe lateralul șinei. În card alegi între 637.42.950 și 637.42.905.
- **Defect reparat: tavan înclinat (D-86), închiderea despărțitorului.** Un corp suspendat cu tavan înclinat la 53,6° și 3 despărțitori cădea la închidere cu 0,556 mm (toleranța 0,5). Cauza: poziția despărțitorului din distinctă e rotunjită la 0,1 mm, iar linia tavanului urcă cu tan θ pe milimetru, deci înălțimea nominală se mișcă cu până la tan θ · 0,05 (≈ 0,07 mm), peste jumătatea de milimetru de la rotunjirea lungimii. Toleranța lanțului „despărțitor” include acum această rotunjire; o eroare adevărată (1 mm sau 0,6 mm pe pantă lină) tot cade. Audit: 4 seed-uri × 2500, zero cazuri de „închidere”.
- Teste: `topprofile.test.js` (4 teste noi), `feet.test.js`, `baseframe.test.js`, e2e U.14.

## 5.30.1 — 8 noiembrie 2026

**Piciorul cadrului: Häfele AXILO 78, nu Camar 300.** Camar 300 fusese luat din greșeală de pe net (nu e din catalogul Häfele pe care îl folosiți); e scos din catalog. Cadrul folosește acum piciorul AXILO 78 din pagina MB 12.109 a catalogului Häfele, cu codurile și gamele din catalog și din oferte de furnizori:

- **Picioare noi în catalog** (în 7 limbi, preț gol): 637.76.351 (înălțime de montaj 60 mm, reglaj 53–80), 637.76.352 (80 mm, 70–100; până la 80 kg pe picior, 110 kg cu inserția ABS 637.76.423) și 637.76.357 (200 mm, 190–220; 150 kg pe picior). Gama e și gama de înălțime a soclului: cu suport „Piedini” apare avertismentul când soclul iese din ea.
- **Cadrul:** în card alegi piciorul (implicit 637.76.352). Piciorul stă sub axa fiecărei șine; înălțimea șinei = înălțimea cadrului − limita de jos a gamei piciorului (ex. cadru de 120 mm cu piciorul 70–100: șină de 50 mm). Cursa piciorului = gama (30 mm la 352): o pardoseală mai denivelată decât atât rămâne eroare.
- **Nu e în pagina primită:** plăcuța de montaj și tubul (MB 12.111), cu codurile lor; unealta de reglaj 637.76.360 (găsită în oferte, nu pusă în catalog). De adăugat când ai pagina.
- **Cod vechi, nemodificat:** articolul generic „Piedino AXILO 78” (cod „637.79.xxx”) are un cod care pare greșit (seria AXILO e 637.76.35x); îl corectezi după ce confirmi.
- Teste: `feet.test.js`, `baseframe.test.js`, e2e U.14 (AXILO în deviz).

## 5.30.0 — 8 noiembrie 2026

**Cadrul de nivelare în Releveu și în proiect (U.14, D-117).** În Releveu apare cardul „Cadru de nivelare”, ca „Blat”: alegi corpurile de jos, materialul șinelor (PAL pe cant, grosimea din material), înălțimea cadrului, retragerea de la față, jocul la perete și, opțional, cotele pardoselii (puncte pe perete: x și z față de un reper). „Calculează cadrul” generează câte un segment pe perete.

- **Ce iese:** șine lungi, traverse și picioare Camar 300 (Häfele) prinse lateral pe fața interioară a șinelor. Intră în distincta proiectului („Sina cadru”, „Traversa cadru”, „Piedino cadru”), în planul de tăiere, în deviz (picioarele numărate o singură dată, articolul `camar_300`) și în „Camera în 3D”. La colț, un cadru trece până în colț, celălalt se oprește în muchia lui (se poate inversa).
- **Pardoseala:** extensia fiecărui picior = cota cea mai înaltă − cota lui, interpolată între puncte; peste cursa piciorului (20 mm) e eroare, nu picior mutat. Fără cote, cadrul se calculează cu aceeași extensie și avertizează.
- **Corpuri pe cadru:** rămân cu Suport = Cadru și înălțimea cadrului (5.29.0). Dacă un corp nu stă la înălțimea cadrului, cardul avertizează cu valoarea de setat. Nimic nu se schimbă singur.
- **Releveu:** cadrul nu produce „ciocniri” cu corpurile de deasupra și nu primește blat.
- **Nu se recalculează singur:** dacă mutați corpurile sau schimbați valorile, cardul spune „nu mai corespunde, recalculează”.
- **Încă nu:** lanț de închidere blocant la export pentru potrivirea cadru–corp (acum avertisment în card), picior ales din catalog pentru cadru (acum Camar 300), două materiale (șine albe, traverse brute), modul de găurire al șinelor.
- Teste: `cd test && node --test baseframe.test.js` (30 de teste) și un bloc nou în e2e (U.14).

## 5.29.2 — 8 noiembrie 2026

**Mai multe picioare reglabile în catalog, și avertisment când soclul iese din gama lor.** Categoria „Picioare reglabile” primește cinci articole, în 7 limbi, fără preț (se completează în Catalog):

- **Hettich Korrekt**, plastic negru, 450 kg pe picior: 61852 (130 mm, reglaj 119–155 mm), 61853 (150 mm, 139–175 mm), 70152 (110 mm, 99–135 mm).
- **Häfele, picior metalic de inserție**, ≈300 kg: 637.24.022 (adâncime de găurire 63 mm) și 637.24.024 (111 mm). Fără gamă de reglaj în date: sursele se contraziceau.
- **Avertisment în Constructor:** cu suport „Piedini” și un picior cu gamă de reglaj, dacă „Zoccolo (mm)” iese din gamă, apare o notă (ex. soclu de 80 mm cu Korrekt 61852).
- **Sursa:** coduri și cote din oferte de furnizori, **nu din fișa oficială**; de confirmat pe hettich.com și hafele.com înainte de comandă. Camar nu are încă articol propriu în afara lui „Camar 300”: nu am găsit o fișă verificabilă.
- Test: `cd test && node --test feet.test.js` (6 teste).

## 5.29.1 — 8 noiembrie 2026

**Fixarea soclului și fâșia de soclu a cadrului, din catalogul Häfele (MB 12.109).** Din pagina trimisă de Liviu (accesorii pentru soclu, picioare AXILO 78), cu codurile ei:

- **Categorie nouă „Fixare soclu”:** suport de soclu pentru panou de 19 mm (637.47.490, implicit) și de 16 mm (637.47.491); clipsuri de soclu: cu șurub (637.38.054), prin presare în canal de 3 mm (637.38.063), de bătut cu cuie premontate (637.38.050), de glisat pe profil de aluminiu sau plastic (637.38.354). În 7 limbi, preț gol, se aleg ca orice articol de feronerie.
- **Categorie nouă „Accesorii picior AXILO”:** inel distanțier ø52 (+10 mm, 637.76.422), inserție ABS ø38 (80–110 kg, 637.76.423), izolație acustică ø55 (637.76.424). Numai în catalog, nu intră singure în deviz.
- **Corp pe cadru:** apare piesa „Zoccolo telaio”: lățimea corpului, înălțimea cadrului minus 8 mm (catalogul spune: înălțimea soclului = H − 5…10 mm), retrasă ca soclul, cu grosimea de soclu din material. Intră în distinctă, planul de tăiere, etichete și 3D. Suporturile se numără în deviz la cel mult 600 mm unul de altul (minimum 2) și apar în fișa de montaj. Pasul de 600 mm și jocul de 8 mm sunt date generice (`SOC_FRAME`, `verificat:false`).
- **Nu se schimbă:** Zoccolo, Piedini, Sospeso. Pe cadru, tot nu se numără picioare pe corp.
- **Încă nu:** piciorul Camar 300 rămâne cu cod și cote de confirmat (pagina nu îl conține).
- Teste: `cd test && node --test cadru.test.js` (8 teste: fâșia, codurile din catalog).

## 5.29.0 — 8 noiembrie 2026

**Suport „Cadru” pentru corp (U.14, D-117).** În Constructor → Suport apare „Cadru” lângă Zoccolo, Piedini și Sospeso. Corpul stă ridicat pe un cadru de nivelare, cu înălțimea din câmpul „Zoccolo (mm)”; picioarele sunt ale cadrului, deci corpul nu mai are accesoriul „Piedino” și nu le numără în deviz.

- **Geometrie:** laterala pornește la înălțimea cadrului și are H − h; ușile și spatele urmează, ca la picioare; închiderea la 0 mm, invarianții și aserțiunile trec la 100, 120 și 150 mm. Distinta e identică cu cea pe picioare, rând cu rând, în afară de accesoriul picior.
- **Fișa de montaj:** pas nou, „Așază corpul pe cadrul deja la nivel și prinde-l de șine”, în 7 limbi; asistentul AI știe „cadru”.
- **Nu se schimbă:** Zoccolo, Piedini, Sospeso, proiectele existente.
- **Încă nu:** cadrul însuși (șine, traverse, picioare Camar 300) nu e încă în distinta proiectului și în Releveu; geometria lui e gata (`ebanist-baseframe.js`), urmează cardul din Releveu, deviz și 3D.
- Test: `cd test && node --test cadru.test.js`.

## 5.28.2 — 8 noiembrie 2026

**Corecție: piciorul cadrului e Camar 300 (Häfele), nu un picior „ø50, M10”.** În 5.28.1 articolul și cotele erau presupuse din clip; Liviu a identificat piciorul real și a trimis desenul fișei. Articolul „Picior reglabil pentru cadru de nivelare, bază ø50, șurub M10” e înlocuit cu **„Picior de soclu Camar 300 (Häfele), cilindric metalic, prindere laterală, reglaj de sus”**, în 7 limbi.

- **Cote** (citite din imaginea fișei, **de confirmat** pe fișa oficială): înălțime închis 30, cursă 20, cilindru ø38, placă de prindere 50, șurub ø4. **Codul Häfele nu e confirmat** (cod „—”); prețul rămâne gol.
- **Modelul cadrului:** picioarele nu mai stau sub intersecțiile traverselor, ci prinse lateral pe fața interioară a ambelor șine, la pas maxim 600 mm și 100 mm de la capete (date `verificat:false`). Se reglează de sus, înainte de a urca corpurile. Cursa mai mică (20, nu 30) face ca o pardoseală mai denivelată de 20 mm să dea eroare.
- **Nu se schimbă:** corpurile și celelalte picioare din catalog. Cadrul nu e încă legat de formular.

## 5.28.1 — 8 noiembrie 2026

**Picior reglabil pentru cadru de nivelare, în catalog (U.14, D-117).** Categoria „Picioare reglabile” are un articol nou, „Picior reglabil pentru cadru de nivelare, bază ø50, șurub M10”, în toate cele 7 limbi: se vede în Setări → Catalog, se alege pe corp (Constructor → Feronerie corp) și intră în deviz și în fișa de montaj ca orice picior. Cotele lui (înălțime închis 25, cursă 30, bază ø50) sunt date generice, de confirmat pe articolul real; prețul e gol (se completează în Catalog) până atunci.

- **Pentru cadru:** `ebanist-baseframe.js` primește cotele piciorului ales (`foot`): înălțimea șinei și cursa maximă ies din articol, nu din cod. O pardoseală mai denivelată decât cursa piciorului rămâne eroare.
- **Nu se schimbă:** corpurile existente și celelalte picioare (AXILO, F.A.V., generic). Cadrul însuși nu e încă legat de formular (urmează).
- Test: `cd test && node --test baseframe.test.js` (25 de teste).

## 5.28.0 — 8 noiembrie 2026

**Front cu decupaj în rază, în loc de mâner (U.15, D-117).** Idee din clipul Atelier d'Edouard: ușa nu are mâner, nici profil gola; colțul ei, de partea muchiei de deschidere, e rotunjit cu rază mare, iar golul rămas e priza degetelor. În Constructor → Apertura apare „Raza”, cu raza (mm) și colțul rotunjit: automat (sus la corpurile de jos, jos când muchia de sus e peste 1400 mm), sus, jos sau ambele.

- **Cum intră în proiect:** rotunjirea e o operație de contur pe piesa fizică (ca piesa cu contur liber, D-101). Distinta rămâne la cota finită, rând cu rând; conturul apare în foaia piesei, în DXF și în CSV. Colțul e de partea opusă balamalelor (alegerea din U.1 se respectă); un sertar are rotunjite ambele colțuri.
- **Fără mâner:** nicio gaură de mâner, nicio piesă de feronerie în plus; devizul nu numără mânere.
- **Avertismente, nu piese mutate:** rază sub freză sau prea mare pentru front → frontul rămâne drept; rază prea mică pentru o priză bună (golul pe diagonală R·(√2−1) sub pragul din date) → se aplică, cu avertisment. Pragurile (`HW_DRILL.raza`) sunt date generice `verificat:false`, de confirmat pe mostră. Cantul pe rază cere mașină de cantuit potrivită: de întrebat atelierul.
- **Asistentul AI:** înțelege „raza”, „colț rotunjit în loc de mâner”, „raggio nell'anta”.
- **Nu se schimbă:** proiectele existente (fără `handles:"raza"` nu apare niciun contur); `GEOM_VERSION` neschimbat.
- **3D:** vederea 3D rămâne cu colțurile drepte; rotunjirea se vede în foaia piesei (urmează).
- **Test nou:** `cd test && node --test raza.test.js` (aria conturului, parte opusă balamalei, auto sus/jos, aceleași piese și găuri ca la push, praguri, determinism). `test:all`: 1234 din 1236 trec, 2 sărite.
- **Cache Service Worker:** `SW_CACHE` din `index.html` (rămăsese `v201`) și `CACHE` din `sw.js` (`v204`) aliniate la `v205`; testul e2e cere să fie identice.

## 5.27.3 — 8 noiembrie 2026

**Notele de operații urmează limba interfeței (D-116).** Numele operațiilor din CSV-ul de găurire și din foaia piesei („locaș mâner încastrat”, „decupaj plită”, „grilă de aerisire”, „contur liber”, canalul anti-curbare, gola frezată, balamalele pliante etc.) erau un amestec român/italian; acum se scriu în limba aleasă, în toate cele 7. O gola frezată sau un canal în contur nu mai apare ca „canal spate”. Modelul rămâne neschimbat (coduri stabile), traducerea se face la emitere.

## 5.27.2 — 8 noiembrie 2026

**Audit de traduceri: texte amestecate între limbi, corectate.** Un script nou (`test/i18n-audit.cjs`) compară toate dicționarele pe cele 7 limbi și semnalează limbă greșită, cuvinte din altă limbă și valori identice.

- **Corecturi în dicționare:** italiana avea cuvinte românești (`Tavan` → „Soffitto”, `decupaje` → „ritagli”, `decupaj` → „ritaglio”, „gabarito” → „ingombro”); româna avea cuvinte italiene (`Tramezzi` → „Despărțitoare”, `setti` → „despărțitoare”, în Atelier „Sezionatrice/Bordatrice/Postazione” → „Ferăstrău format / Mașină de cantuit / Post de lucru”).
- **Ce se printează, în limba aleasă:** antetul fișierului DXF pe piesă (înainte numai în română), antetele CSV-ului de debitare și nota din CSV-ul de găurire (înainte numai în italiană), mesajul „fără rețea pentru AR”. Numele straturilor DXF și coloanele CSV de găurire rămân neschimbate (sunt identificatori pentru CAD/CAM).
- **Mesaje de eroare traduse:** „Cote absolute: …”, „Pantă: …”, „Blat: …”, „Spate / rinforzo / filler: …”, validările `deriveCarcass` cu text fix și erorile din formule (funcție necunoscută, cotă lipsă, paranteză lipsă) apar acum în limba interfeței.
- **Încă netradus (rămâne pentru o versiune viitoare):** notele de operații din model („locaș mâner încastrat”, „Maniglia a incasso…”, „decupaj plită” etc.) sunt amestec român/italian și intră în CSV-ul de găurire și în foaia piesei; erorile cu text dinamic la mijloc.

## 5.27.1 — 7 noiembrie 2026

**Italiană: „quote”, nu „cote”.** Un utilizator ne-a scris că în program apărea de mai multe ori „cote”, iar în italiană cotele se numesc „quote” („cote” e franceză). Corectat peste tot în textele italiene: Quote assolute, Quota di taglio meno il bordo, Quote ricalcolate, „Ho verificato quote e grossezze”, mesajele de verificare și nota din fișierul de găurire. Româna, franceza și spaniola rămân neschimbate.

## 5.27.0 — 5 noiembrie 2026

**Instalările noi pornesc în dark.** Fără temă aleasă și fără date pe dispozitiv, aplicația se deschide în dark și își scrie alegerea; cine a ales deja (Automat, Deschis, Închis) rămâne cum e. „Automat” e acum o valoare scrisă, nu absența cheii, ca o instalare nouă să nu revină la dark după prima sesiune dacă a ales Automat.

**Rezumat, Releveu și Listă, pe grupe.** Rezumat: Materiale · Feronerie · Costuri estimate, apoi exporturile pe trei grupe (Pentru client · Tăiere și furnizor · Atelier și șantier), fiecare cu iconiță. Releveu: Pereți (cu diagonale) · Înălțimi · Obstacole; „Compilează generatorul” rămâne la vedere. Listă: fiecare corp se strânge la un tap pe titlu. Aceleași id-uri și aceleași texte ca înainte, nicio cheie nouă.

## 5.26.0 — 5 noiembrie 2026

**Interfață „Spatial”: sticlă peste verde și auriu, opțiuni pe grupe cu iconiță.** Cardurile, grupele, foile și bara de navigare sunt acum panouri de sticlă (blur, rază mare, fir auriu) peste un fundal verde cu o luminiță aurie; pe telefon bara de jos plutește ca o pastilă, pe PC bara laterală poartă rândul activ în auriu. Culorile sunt cele ale mărcii (verde #0E3B2A, auriu #D4AF37), în tema deschisă și în cea închisă; fundalul vederii 3D închise e verde adânc. Fără funcție nouă și fără cotă schimbată.

**Setările, din listă lungă în 8 grupe:** Funcții în probă · Firmă și ofertă · Panou și debitare · Prețuri · Asistent AI · Abonament · Datele tale · Aplicație și aspect. Fiecare grupă are iconiță și se deschide singură; „Salvează” rămâne lipit jos cât defilezi. Toate câmpurile și butoanele au aceleași id-uri ca înainte. Grupele din Generator (Piese, Corp și cote, Materiale, Interior, Fronturi, Feronerie, Cote la cotă) au și ele iconiță. Trei chei noi în toate cele 7 limbi: `stgFirm`, `stgCut`, `stgApp`.

## 5.25.0 — 4 noiembrie 2026

**Glisierele și casetele Blum din catalog, cu fișă tehnică.** Același procedeu ca la balamale (D-114): pagina din catalogul oficial 2022/2023 (KA-150), transcrisă pe pagini, numai cote cu etichetă sau din tabel, fiecare cu pagina sursă (`tools/blum-slides-data/*.json` → `tools/blum-slides-build.mjs` → `app/ebanist-slides-data.js`). Sunt 42 de sisteme și 912 de coduri: MOVENTO (BLUMOTION S, TIP-ON BLUMOTION, TIP-ON), TANDEM 11–16 mm și 19 mm (locking device, hook and peg), METABOX, LEGRABOX pure (N, M, K, C, F) și free, sertarul de sub chiuvetă, MERIVOBOX, TANDEMBOX antaro, accesoriile și TIP-ON. În Catalog, sub ferătura obișnuită, apare lista lor cu căutare (nume, cod) și butonul „Fișă tehnică”: lungimi NL, sarcină, cotele de dulap, formulele de tăiere, constantele, tabelele, codurile, ce nu s-a putut transcrie.

**Glisiere noi în lista de glisiere:** 7 serii Blum (MOVENTO ×3, TANDEM ×2, TANDEM 19 mm ×2). TANDEM 19 mm taie sertarul din lemn la LW − 49 (nu 42 ca MOVENTO și TANDEM 11–16 mm): `ded_lat` din `ebanist-core.js`, la fel pentru controlul de închidere. Pozițiile găurilor de fixare pe lateral rămân cele vechi ale MOVENTO-ului (confirmate pe catalog, p. 419) și ale TANDEM-ului (fișa din 2013, `approx` când NL nu se potrivește); catalogul 2022/23 dă lanțuri de cote, nu poziții pe NL, și nu le-am folosit.

**Constantele casetelor față de catalog:** LEGRABOX (fund LW − 35, NL − 10 cu spate PAL, spate LW − 38, laterale N 66,5 / M 90,5 / K 128,5 / C 177 / F 241) și TANDEMBOX antaro (fund LW − 75, NL − 24, spate LW − 87) se confirmă. Corectate: grosimea laterală LEGRABOX 12,8 mm (era 13), laterale TANDEMBOX N 68,5 / M 83,6 / K 115,6 (erau 68 / 83 / 115). Nerezolvat: TANDEMBOX C 193 și D 203 (catalogul dă 192 și 224, înălțimi cu galerie). MERIVOBOX și METABOX nu au încă sistem de casetă în aplicație (formulele lor sunt în date). Testul `slides-blum.test.js` ține aceste comparații. `APP_VER` 5.25.0, cache-ul Service Worker `ebanist-v199`.

## 5.24.5 — 4 noiembrie 2026

**Căutare în listele lungi de ferătură.** Lista de balamale are 176 de coduri după catalogul Blum: deasupra selectorului, în Catalog și în formularul corpului, apare un câmp de căutare care filtrează după nume, brand, cod și unghi (cuvintele se potrivesc toate, fără diacritice și litere mari). Alegerea curentă rămâne mereu în listă; apare la liste cu cel puțin 12 opțiuni. Teste noi în suita din browser. `APP_VER` 5.24.5, cache-ul Service Worker `ebanist-v198`.

## 5.24.4 — 4 noiembrie 2026

**Raftul care lovește o balama blochează exportul și propune cota nouă.** La proiectul Cetinic, pe fișa piesei, rafturile de la 525 mm (Entrance sx sus) și 1140 mm (Entrance dx) cădeau la aceeași înălțime cu balamalele de la 524 și 1165 mm: brațul balamalei trecea prin raft, iar găurile suportului de raft ajungeau la 15–17 mm de cele ale plăcuței (rândurile 1102–1181 din fișă). Verificarea veche compara doar centrele găurilor și nu vedea nimic. Acum motorul de găurire dă `opsShelfVsHinge` (raftul ajunge la fața dulapului în banda plăcuței: gaura ±16 mm, plus 6 mm de la raft la gaura suportului și 8 mm între găuri), iar auditul îl trece ca regulă `blocking` (`H-SHELF`): distinta PDF, CSV și pachetul de laborator nu pornesc până nu se rezolvă. În foaia de controale, butonul „Alege cota nouă” deschide o căsuță cu cota veche, cota liberă mai sus și cea mai jos (nicio cotă nu e propusă dacă motorul n-o primește), apoi, la confirmare, face backup complet și rescrie distinta corpului (`generateInto`). La „Generează”, căsuța se deschide direct, fără lista de controale, și revine după fiecare cotă aplicată până nu mai rămâne niciun raft de corectat (apoi lista, dacă mai sunt alte blocaje, sau verde). Cu două rafturi în aceeași bandă, fiecare își primește cota pe rând. Raftul care vine din numărul de rafturi, nu dintr-o cotă scrisă, primește numai mesajul.

Găurile de reglare ale suportului de raft nu se mai fac la mai puțin de 3 mm punte (8 mm între centre) de o gaură de plăcuță; înainte contau doar cercurile care se suprapuneau (cu 1 mm de material între ele). Raftul se potrivește cu balama la 6 mm de peretele plăcuței, nu la 0,6 mm: rafturile egale din număr de rafturi au joc de montaj și scăpau verificării. Constantele benzii stau acum în `HW_DRILL.hinge.shelf_band` (`verificat:false`).

Conturul placuței CLIP 173L6100 vine acum din catalogul Blum (KA-150 2022/23, p. 147): 57 mm adâncime × 53 mm înălțime, deci banda raftului e ±26,5 mm față de axa balamalei, nu ±21 estimat. Cotele propuse au ieșit: raft 1140 → 1195 sau 1114 mm (dx), 525 → 554 sau 473 mm (sx sus).

**Fișă tehnică Blum pentru balama.** Fișierul nou `app/ebanist-hinges.js` poartă datele CLIP top BLUMOTION | CLIP top 110° din catalog (p. 74–75): cupă Ø35 / adâncime 13, distanță de găurire TB 3–7 mm, dornuri INSERTA Ø8 la 45 mm cu linia la 9,5 mm, tabelul TB după acoperire FA și spacing MD, rostul minim F după TB și grosimea frontului, reglaje, cele 18 numere de comandă și 5 familii de plăcuțe (173L, 175H7, 175H9, 174E, 175H3) cu conturul total. În Catalog, butonul „Fișă tehnică” de la balama deschide fișa cu desenul găuririi ușii și al plăcuței, generat din cote. Ce nu are etichetă în desenul Blum nu s-a copiat. Au venit apoi toate celelalte familii din catalog: 107°, 100°, 110° special, 155° și 125° 0-protrusion, 170°, ușă cu profil, colț (inset/overlay), aluminiu, ușă subțire, CRISTALLO (sticlă), oglindă, 94°, mini, colț pliabil 60°, toate cele 13 balamale unghiulare, MODUL, plus accesoriile BLUMOTION pentru uși și TIP-ON: 44 de familii, 218 de coduri de comandă (`tools/blum-data/*.json` → `tools/blum-build.mjs` → `app/ebanist-hinges-data.js`; scriptul verifică regula TB pe fiecare celulă și rostul F). Catalogul de balamale din aplicație are acum toate codurile (preț orientativ, marcat „de verificat”), cu alegerea plăcuței și fișa tehnică. Testul `hinges.test.js` verifică regula TB pe fiecare celulă din tabel.

**Găurirea din motor urmează balamaua aleasă.** `ebanist-ops.js` cere găurirea prin `hingeGeom(cfg)`: Ø cupei, distanța TB, dornurile (numai la INSERTA, knock-in, EXPANDO; la screw-on nu se mai fac găuri pentru dornuri; articolele vechi 71B3550 și 71T3550 le păstrează, ca distinta să rămână), plăcuța aleasă (cruciformă 37/32 sau orizontală 20/32, cu găurile pe adâncime). Pentru o familie fără cotă de cupă în date se folosește găurirea standard și apare avertismentul `opsHingeNoGeom`.

**Raftul din „număr de rafturi” primește cotă.** Când căsuța nu are ce muta (raftul vine din numărul de rafturi), butonul „Treci la cote absolute” rescrie corpul cu aceleași rafturi la cote scrise, doar dacă piesele ies identice (rol, lungime, lățime, grosime), cu backup înainte; apoi căsuța se deschide pe raftul în conflict.

**Avertismentele de găurire se văd.** `opsNoHingePanel`, `opsPinMoved`, `opsSlope`, `opsCurved`, `opsAwThin` și noul `opsHingeTB` (TB în afara 3–7 mm) apar în foaia de controale, în 7 limbi, și la „Generează”; nu blochează exportul.

Nimic nu se mută singur (D-39, D-56). Teste noi în `cetinic.test.js` pe proiectul real. `APP_VER` 5.24.4, cache-ul Service Worker `ebanist-v197`.

---

## 5.24.3 — 2 noiembrie 2026

**Ecranul „diferența de geometrie” nu mai inventează diferențe la piesele cu același nume.** Un corp cu două piese cu același nume și cote diferite (de exemplu cele două uși trapezoidale de înălțimi diferite sub o scară) își compara fiecare ușă cu ultima din distinta salvată, așa că arăta un rând fals, de tipul „922 → 1344”, deși nimic nu se schimbase. Piesele se potrivesc acum pe grupuri: întâi cele identice, apoi cele rămase pe perechi, după cea mai apropiată cotă. O piesă schimbată dă exact un rând, iar una lipsă sau în plus e raportată ca atare. Ordinea rândurilor în distinta nu mai contează.

Cotele din distinta nu s-au schimbat și proiectele salvate nu se recalculează singure (D-39). Teste noi în suita din browser (două uși de înălțimi diferite: neatins, ordine inversă, o ușă schimbată, una lipsă, una în plus). `APP_VER` 5.24.3, cache-ul Service Worker `ebanist-v196`.

---

## 5.24.2 — 2 noiembrie 2026

**Tavanul înclinat nu mai pică pe A9 la o pantă lungă.** Un corp cu tavan înclinat, la care tavanul pe pantă iese mai lung decât cea mai mare dintre lățime și înălțime (de exemplu sub o scară, lățime 1250, înălțimi 1450 → 605: tavanul are 1477 mm), primea eroarea blocantă „o piesă are o cotă mai mare decât corpul” și nu se putea exporta, deși cotele erau corecte. Regula se compară acum și cu lungimea tavanului pe pantă. Fără pantă, regula e cea de dinainte; o piesă cu adevărat prea mare tot cade.

Cotele din distinta nu s-au schimbat. Teste noi în `exportgate.test.js` (trei pante lungi și limita de 5 mm), seria completă trece, iar fuzz-ul D-78 e identic cu cel de dinainte. `APP_VER` 5.24.2, `CORE_REV` 5.24.2, cache-ul Service Worker `ebanist-v195`.

---

## 5.24.1 — 2 noiembrie 2026

**Etichete cu QR fără comandă Atelier:** fiecare etichetă de piesă are acum un cod QR cu datele piesei (proiect, modul, piesă și numărul ei, cote, numărul etichetei), citibil cu orice cameră, cu numele italian al piesei, indiferent de limba aplicației. Dacă proiectul are o comandă Atelier neschimbată, QR-ul rămâne cel al comenzii, ca până acum.

---

## 5.24.0 — 2 noiembrie 2026

**Keku pentru filler:** tot ce are filler (fâșiile „Fascia di chiusura …” și capacul lateral) primește Keku, set mascul + femelă: femela pe cielo (filler sus) sau pe lateralul corpului (filler lateral), masculul pe filler, fără rost între filler și corp. Distanța ≈ 50 cm, minimum 3 pe filler (80 cm → 3, 230 cm → 5); în fișa de montaj apar pozițiile. În feronerie, deviz și PDF; prețul se completează în catalog. Fișa de montaj trece și datele din fișa producătorului: plăcuță 16×48×4 mm, 2 șuruburi la 32 mm, linia găurilor la 37 mm de muchie. **Găurirea Keku în modelul de operații:** pe filler (mascul) și pe cielo sau lateral (femelă), 2 găuri Ø2×10 la 32 mm între ele, linia găurilor la 37 mm de muchia din față; la capacul lateral, pe cielo la 37 mm de fața lui interioară. Dacă sub un Keku nu e panou în corpul respectiv (de exemplu fillerul de sus întins peste alt corp), apare un avertisment. Cotele de poziționare (pas 500, 150 de la capete) și diametrul/adâncimea sunt nevalidate (`KEKU`, `verificat:false`).

---

## 5.23.1 — 2 noiembrie 2026

**Asistentul AI cu Pro: câmpul gol nu mai pare o cheie pierdută.** În Setări → Asistent AI, cine are licență Pro de pe web (Stripe sau cod `comp_…`) vede acum „Cu Pro, asistentul AI merge fără cheie (prin serverul Ebanist)", iar avertismentul despre cheia care pleacă din browser nu mai apare când nu există cheie proprie. Textul de sub câmp nu mai spune că cheia „nu intră în backup": din 5.23.0 intră în Backup complet, dar numai dacă bifezi, criptată cu parolă.

---

## 5.23.0 — 2 noiembrie 2026

**Backup complet mai complet** (D-111). Până acum fișierul „Backup complet" avea proiectele, setările și pozele de releveu, dar **nu și stocul de resturi** (ecranul „Stoc"): după o reinstalare sau o restaurare, stocul dispărea. Acum stocul e în fișier, în copia automată și la restaurare; un backup vechi, fără stoc, nu-l șterge pe cel de acum.

**Cheile, în backup, cu parolă.** La „Backup complet", dacă ai o cheie pentru asistentul AI sau un cod Pro de pe web, aplicația întreabă dacă le incluzi. Dacă da, ți se cere o parolă (de două ori, minimum 6 caractere) și cheile intră în fișier **criptate** (PBKDF2-SHA256 + AES-256-GCM); fără parolă nu se pot citi. La restaurare, aplicația cere parola și repune cheile **numai dacă lipsesc** pe dispozitiv. Licența Google Play nu se salvează: Play o restabilește singur. Backup-urile automate și cel „silențios" de la migrări nu poartă chei. Parola uitată nu se poate recupera; proiectele rămân restaurabile.

`privacy.html` spune acum exact asta, în cele patru limbi.

---

## 5.22.0 — 1 noiembrie 2026

**Poză la articolele proprii din catalog** (sugestia unui utilizator, prin „Sugerează o funcție”). La feroneria și la materialele pe care le adaugi tu, butonul **Foto** pune o poză: se micșorează pe dispozitiv (240 px, ~10 KB), se păstrează în catalog și se vede lângă articol; ✕ o scoate. Funcționează offline.
- **Articolele din catalogul de serie (Blum, Häfele) nu au poze**: pozele producătorilor au drepturi de autor.
- **Confidențialitate:** pozele sunt parte din „catalogul tău”; pleacă din dispozitiv numai dacă ai cont și sincronizarea e pornită, ca restul catalogului. `privacy.html` a fost completat.
- Ghidul „Ajutor” are un pas nou despre poze, în toate limbile.

---

## 5.21.0 — 1 noiembrie 2026

**Ajutor în aplicație și pe site** (D-109). Butonul **?** din antet deschide foaia „Ajutor”: 11 subiecte scurte cu pași și capturi (pornire rapidă, generator, 3D, lista, planul de tăiere, documente, releveu, modul Client, catalogul tău, Pro, backup) și 6 întrebări frecvente, cu căutare. Funcționează și fără rețea. Ecranul de bun venit are acum și butonul „Deschide ghidul”; `ebanist.com/app/#help` deschide foaia direct.
- **Pe site:** pagina `/help/` în toate cele 7 limbi (cu link în antet și în subsol, în sitemap, cu întrebările frecvente marcate pentru motoarele de căutare). Textele sunt aceleași ca în aplicație: un singur fișier, `app/ebanist-help.js`.
- **Capturile** sunt făcute din aplicație, cu un cerc pe butonul la care se referă pasul (`site-src/tools/help-capture.cjs`).
- **Neschimbat:** nimic nu se trimite în afară și nimic nu se măsoară din ajutor.

---

## 5.20.2 — 2 noiembrie 2026

**Asistentul AI: două butoane pentru poză, „Galerie” și „Cameră”.** Pe telefon, poza aleasă din selector nu ajungea la aplicație (nicio miniatură, nicio eroare). Cauza probabilă: un singur câmp cu `capture` și `multiple` împreună, care se comportă diferit în WebView-ul Android și în Chrome. Acum sunt două câmpuri separate: Galerie (fără `capture`) și Cameră (`capture`). Dacă selectorul nu întoarce niciun fișier, apare un mesaj, nu tăcere. Cheie nouă `aiGal` în cele 7 limbi.

---

## 5.20.1 — 2 noiembrie 2026

**Poza din Asistentul AI se încarcă și din galeria telefonului.** Pozele mari (10–20 MB) nu se mai țin de trei ori în memorie: se decodează direct din fișier (`createImageBitmap`, cu orientarea EXIF corectată), cu rezervă pe blob URL. Dacă o poză tot nu se poate citi, mesajul arată acum și motivul (de ex. „decode (image/heic, 8200 KB)”), ca să se poată raporta.

---

## 5.20.0 — 2 noiembrie 2026

**Asistentul AI fără cheie pe telefon (Pro pe web).** Un abonat Pro (Stripe sau cod `comp_…`) care nu și-a pus cheia proprie folosește acum cheia Anthropic a serverului, prin `/api/ai`. Cheia stă numai în Netlify (`ANTHROPIC_API_KEY`); la următoarea rotire se schimbă o singură valoare, fără release. Funcția verifică licența ca `/api/pro`, acceptă numai Opus 5 și Sonnet 5, plafonează `max_tokens` la 4000 și nu păstrează nimic.
- **Neschimbat:** cheia proprie și „endpoint propriu” din Setări au prioritate; licența Google Play rămâne pe cheia proprie (nu se poate verifica de pe server).
- **Pentru deploy:** setează `ANTHROPIC_API_KEY` în Netlify (proiectul ebanist.com).

---

## 5.19.0 — 1 noiembrie 2026

**Cererea de recenzie în Google Play** (numai în aplicația Android, D-105). După ce ai reușit ceva — un corp generat, un document ieșit la Pro, o ofertă semnată — și numai după cel puțin 7 zile, 3 sesiuni și 3 astfel de momente, Google arată dialogul de stele peste aplicație; nu ieși din ecran. Cel mult o dată la 90 de zile, de cel mult 3 ori, și niciodată în aceeași sesiune cu ecranul Pro. Nu întrebăm „îți place?” înainte, ca să filtrăm: cerem direct. Setări → „Evaluează Ebanist” deschide pagina din Play oricând. Cere un `.aab` nou (versionCode 6): pe web și într-un `.aab` vechi nu se întâmplă nimic.

**Măsurarea conversiei** (D-104): cinci evenimente anonime — aplicația s-a deschis, s-a văzut ecranul Pro (și de la ce buton), s-a apăsat „cumpără” (și ce plan), plata a trecut, s-a cerut recenzia. Fără IP, fără id de dispozitiv, fără e-mail, fără nume de proiect; nu pleacă din modul atelier. Rezumatul (`/api/funnel`) e închis, cu `FUNNEL_KEY` din Netlify. `privacy.html` e actualizat în cele patru limbi.

**De făcut în afara codului:** `FUNNEL_KEY` în Netlify (fără ea nu se poate citi rezumatul) și completarea „Data safety” din Play Console cu interacțiunile din aplicație.

---

## 5.18.0 — 1 noiembrie 2026

**Feroneria în 3D, din aceleași date ca fișa piesei.** Forma fiecărui articol de feronerie care are găuri sau canale în fișa de găurire iese acum din acele operații (diametru, adâncime, poziție), nu din cifre scrise separat în vizor. Așa 3D-ul și desenul tehnic nu mai pot diverge.
- **Conectori:** Minifix, tasel, Confirmat, lamelă, Domino, Clamex. Corpul Minifix era desenat mereu de 12,5 mm, deși la plăci de 19 mm gaura are 13,5 mm; bolțul se oprea la 32 mm în loc de 34.
- **Suport de raft:** tija intră cât gaura (12 mm, nu 10). Când gaura principală e sărită (cade peste o placă de balama), suportul se desenează pe gaura de reglare în care stă de fapt, nu pe poziția fără gaură.
- **Balamale:** adâncimea cupei din operație (12,5 mm, nu 13), tasealele și găurile plăcuței la distanțele din fișa de găurire.
- **Glisiere:** șuruburile de fixare se desenează în fiecare gaură din fișă (1–3 pe lateral, pozițiile din fișele Blum), nu două șuruburi inventate lângă față.
- **Mânere:** verificat că picioarele stau în găurile din fișă.

**Aspect mai realist** (`hwmesh.js`): cilindrii au capetele teșite și cutiile muchiile rotunjite; brațul balamalei e din tablă cu bevel; bolțul Minifix și șurubul Confirmat sunt profile rotite, cu cap, gât conic, filet și vârf; corpul Minifix are fanta de șurubelniță; tasealele au capete teșite; lamela și Domino au muchii rotunjite; Clamex P-14 e din două părți cu un joc de 0,3 mm între ele. Geometriile se țin în cache și se eliberează din GPU odată cu mesh-ul. Un test (`hwmesh`, 8 cazuri) verifică dimensiunile geometriilor și un buget de triunghiuri pe conectorii unui corp (60 000 în total, 1 500 pe formă; azi 10–26 mii).

Neschimbat: forma corpului balamalei (flanșă, braț, amortizor) rămâne după fișa Blum 71B3590, neverificată pe piesă; picioarele reglabile (AXILO), profilul anti-curbare și Tip-On nu se desenează din date. Un test (`hwgeom`, 72 de cazuri) verifică conectorii în 5 corpuri, la 18 și 19 mm, balamalele, glisierele și mânerele, și respinge orice formă de conector mai mare de 100 mm.

---

## 5.17.0 — 1 noiembrie 2026

**Prețuri orientative în Catalog:** sub balama, glisiere TANDEM/MOVENTO, Minifix și picioarele AXILO, Setări → Catalog arată prețurile citite pe site-uri publice (sursă cu link, dată, TVA inclus sau exclus; pentru glisiere intervalul după lungime). **Nu intră în devizele tale**: prețul rămâne al tău, ca până acum. Sunt orientative și pot diferi la furnizorul tău (D-109, C.7).

---

## 5.16.0 — 1 noiembrie 2026

**Furnizori: prețuri private din CSV** (Setări → Catalog → Furnizori). Imporți un CSV cu prețurile furnizorului tău (cod, preț, TVA incl/excl, monedă, dată); aplicația le leagă de catalog după cod și le păstrează **numai pe dispozitiv**: nu intră în sincronizarea cloud, nici în proiecte. Rândul fără preț se sare, rândul fără TVA sau monedă se respinge, cu motivul pe rând. Poți exporta furnizorul înapoi în CSV și descărca un model de fișier. Prețurile încă nu intră în deviz (urmează alegerea furnizorului pe articol). D-109.

---

## 5.15.0 — 1 noiembrie 2026

**DXF pe straturi, per piesă** (Pro): în fișa piesei, butonul „DXF pe straturi” dă un DXF R12 cu piesa văzută de pe fața 5: conturul, găurile Ø5 (Sistem 32), oalele Ø35, alte burghie pe diametru, canalele de spate și decupajele. Fețele 6 au straturi proprii (`_F6`). Straturile cu feronerie neverificată se numesc `_NEVERIF` și fișierul are antet de avertizare (D-48, D-106). Trece prin același cancel de export ca restul (D-44).

---

## 5.14.1 — 28 octombrie 2026

**Grosimea în distinta de tăiere:** opțiune nouă în Setări, „Distinta de tăiere: grosimea în material” — materialul apare ca „Rovere 19 mm” / „Avocado Green 19 mm” în PDF și CSV. Implicit: Nu.

---

## 5.14.0 — 28 octombrie 2026

**Distinta pentru debitator, curată:** două opțiuni noi în Setări — „Distinta de tăiere: fără accesorii” (fără picioare etc. în PDF și CSV; rămân în tabelul de feronerie) și „fără găuri de balamale” (nu mai apar în PDF și CSV). Implicit, ca înainte: Nu.

---

## 5.13.3 — 28 octombrie 2026

**Culori corecte în 3D:** capacul lateral Rovere de la corpul de sus apare Rovere (nu culoarea ușilor), iar în „Tot” (Constructor și „Camera în 3D”) fiecare corp își păstrează materialele: ușile și fillerele, Avocado Green; structura, Rovere.

---

## 5.13.2 — 28 octombrie 2026

**Constructor:** previzualizarea 3D se redesenează după ce vederea devine vizibilă (pe telefon rămânea goală la prima deschidere), iar mobila întreagă se vede cu mai multă marginea.

---

## 5.13.1 — 28 octombrie 2026

**Constructor cu mobila întreagă:** când proiectul are cel puțin două corpuri poziționate în Releveu, previzualizarea 3D din Constructor arată mobila completă, asamblată, iar sub ea apar butoanele „Tot”, câte unul pe corp (se încarcă în formular) și „Filler”.

---

## 5.13.0 — 28 octombrie 2026

**„Camera în 3D” cu filtru pe corpuri:** mobilierul din mai multe corpuri se vede întreg, iar sub el apar butoane — „Tot”, câte unul pe corp și „Filler” — ca să vezi un singur corp sau numai fillerele (pereții rămân). Fiecare cutie poartă corpul și rolul ei (`rmMod`, `rmRole`). Apare numai când sunt cel puțin două corpuri așezate. Pozițiile (perete, `from`, `lift`) rămân ale proiectului.

---

## 5.12.2 — 28 octombrie 2026

**Un singur filler de sus peste mai multe corpuri** (`extend` pe fillerul `top`): fâșia se prelungește spre stânga cu atâția mm cât au corpurile vecine, ca să rămână o singură piesă. Distinta o poartă un corp; lungimea = lățimea lui + prelungirea + fillerul lateral.

---

## 5.12.1 — 28 octombrie 2026

**Cant la filler:** toate fâșiile de filler și capacul lateral iau cant `1L+2C` (muchia lungă vizibilă și ambele capete), nu `1L+1C`. Cotele nu se schimbă.

---

## 5.12.0 — 28 octombrie 2026

**Capac lateral de filler** (`fillers` cu `side:"capL"` / `"capR"`): panou din materialul structurii, în planul lateralei, deasupra corpului, pe toată adâncimea, care închide capătul vizibil al golului de sub fillerul de sus. `size` = înălțimea lui. Cant 1C pe capătul din față. Rând nou în distinctă („Fianco di chiusura sopra sx/dx"), 7 limbi, AI și editor.

---

## 5.11.2 — 28 octombrie 2026

**Filler cantuit:** fâșiile de filler (sus, dreapta, stânga) iau cant ABS pe muchia lungă vizibilă și pe un capăt (1L+1C), nu doar pe muchia lungă. Muchia dinspre perete și cea de sub tavan rămân brute, se potrivesc pe șantier. Cota nu se schimbă.

---

## 5.11.1 — 28 octombrie 2026

**Catalog:** piciorul reglabil F.A.V. ø50 din polipropilenă neagră, H=27, tijă M10 (cod 06.0406P02741), la categoria „Piedini". Prețul e 0 și cotele neverificate (`chk`): se completează cu prețul real din Catalog. Fără alte schimbări.

---

## 5.11.0 — 28 octombrie 2026

**Spate pe coloane, rinforzo, filler și grile de aerisire** (D-103) — pentru un dulap în fața unei centrale pe gaz și a unui tablou electric, într-o nișă cu pereți strâmbi.
- **Spate pe coloane** (`backCols`): numai coloanele alese au spate; un spate se sprijină pe toată grosimea despărțitorului dinspre coloana deschisă. În formular: chip pe coloană, la „Cote la cotă”. Cu toate coloanele alese, distinta e cea de dinainte.
- **Decupaje în spate** la cotă (x de la fața exterioară stângă, y de la pardoseală): în distinctă ca decupaj interior, în 3D gaură în panou, în ops gaură trecută la freză. Trebuie să încapă într-un singur spate; cade în coloana deschisă = eroare cu motiv.
- **Rinforzo** (traverse în spate): rol nou `traversa_spate`, grosime de structură, implicit în coloanele fără spate, fixate cu minifix de laterală și de despărțitor. Dacă atinge o poliță sau un sertar, construirea se oprește cu motiv.
- **Filler** (sus / dreapta / stânga): fâșii în planul ușilor, din materialul ușilor, cu cota de tăiat = cât se vede + surplus de potrivit (10 mm implicit). Cea de sus acoperă și colțurile.
- **Grile de aerisire** în uși (`fronts[].vents`): decupaj prin ușă la cotă față de marginea de sus/jos, minim 50 mm de marginile laterale (cuvele balamalelor). Ușa cu grilă e rând separat în distinctă, grila e accesoriu, în 3D se mișcă cu ușa.
- **AI-ul** dictează toate cele cinci (`backCols`, `backCutouts`, `backRails`, `fillers`, `vents`); orice cotă din text care nu ajunge nicăieri oprește „Aplică”. Traduceri în 7 limbi.
- **Nu face aplicația:** suprafața liberă a grilelor (a producătorului centralei sau a instalatorului), distanțele minime față de centrală, coșul de fum și accesul la contor. Cotele implicite noi sunt `verificat:false`.
- Teste: `cetinic.test.js` (34), fuzz D-78 extins cu aceste câmpuri pe peste 12000 de configurații, fără categorii noi de abateri.
- Limite: numai tipologia standard; fără pantă sau treaptă cu spate pe coloane; grila nu intră în deviz.

---

## 5.10.0 — 28 octombrie 2026

**Sertarul nu mai intră în bază sau în tavan** — remedierea geometriei găsită de analiza fuzz (D-104). **Schimbă cote la corpurile cu sertare pe fațadă** de aceea motorul trece la versiunea de geometrie 3.
- **Sertare metalice (Legrabox, Tandembox, Matrix):** primul front urcă cât trebuie ca fundul cutiei să stea deasupra bazei (4 mm la o bază de 19 mm); bordul de sus al coloanei nu se mișcă, deci restul fronturilor coboară cu ~2 mm la distribuția „cucina”. Găurile glisierei de pe tramezuri nu mai ies din piesă.
- **Cutia sertarului de sus nu mai trece de tavan:** la metal se alege sponda care încape, la lemn sponda se strânge; sub 40 mm nu mai e sertar și apare avertismentul „sertarele nu încap”, în loc de o cutie care intră în tavan.
- **Un proiect salvat nu se schimbă singur:** păstrează cotele vechi și arată banner-ul cu diferența rând cu rând; abia după confirmare (cu backup) trece la geometria 3. Dacă recalcularea dă aceleași rânduri (proiecte fără sertare metalice), proiectul primește ștampila nouă în tăcere, fără banner.
- Sertarele interne (între ante), blocurile de sertare la cote absolute și sertarele de lemn pe baze de 19 mm rămân neschimbate; golden validate neatinse. Pe o bază de 25 mm sertarul de lemn urcă 1 mm.
- Teste: 749 în browser (inclusiv migrarea v2 → v3 cu diferența 313 → 311 și ștampila silențioasă), baleiaj de 864 de configurații, din care peste 300 cu plan valid (4 sisteme × 3 distribuții × 1–6 sertare × 3 înălțimi × 2 socluri × 2 tramezuri): nicio cutie în bază sau tavan; fuzz D-78 fără sertare în bază/tavan și fără `V1` pe tramezuri.
- Limite: `lift` e cel din fișa producătorului (de reconfirmat); un corp real cu Legrabox nu a fost încă montat.

---

## 5.9.1 — 28 octombrie 2026

**Analiza fuzz** — constatările vechi ale fuzz-ului au fost analizate pe cauze; două erau defecte reale la corpul de colț și unul un avertisment lipsă la sertare.
- **Colțul între doi pereți: aripa B are acum operații proprii.** Înainte, ușile din B nu aveau nicio operație (fără cupe de balama, fără mâner), iar frontul sertarelor din B primea găuri de mâner în afara piesei. Acum aripa B se calculează ca un corp de sine stătător de lățime L2: fișa piesei, CSV-ul de găurire și lista de feronerie sunt corecte. Balamalele, glisierele și mânerele aripii B nu se desenează în 3D (desenul presupune fața pe +z); găurile se văd.
- **Colțul avertizează din nou.** `buildModule` arunca avertismentele corpului de colț (rafturi strivite, uși care nu încap); acum cele ale aripilor A și B se unesc.
- **Sertar care intră în bază sau în tavan:** avertisment nou („N sertar(e): cutia intră până la X mm…”), în 7 limbi. **Cotele nu se schimbă.** Cauza: la sistemele metalice (Legrabox) primul front pornește prea jos și fundul cutiei intră 4 mm în bază; la multe sertare pe un corp scund, cutia de sus intră în tavan. Remedierea (cotele schimbate) vine în 5.10.0, D-104.
- **Mânerul pe o ușă joasă nu mai iese din ușă** (rămân cel puțin 20 mm față de muchii; dacă nu încape deloc, avertisment de potrivire).
- Registrul de verificare a găuririi: 93 de valori (+ distanța minimă a mânerului de muchie).
- Teste: 746 în browser, 9 unitare noi (invariant: operațiile aripii B = ale corpului de sine stătător, 4 colțuri × 7 configurații; avertismente; mâner), fuzz D-78 cu invarianta nouă și verificarea per aripă (I4/I7 nu mai cad pe nedrept), pe 15000 de configurații fără alte categorii noi.
- Constatări rămase, clasate ca intrări nerealiste sau avertismente corecte: uși de 70–180 mm (nu încap cupele), pat cu adâncimea sub 1000 mm (doage care se suprapun), mese de 200–325 mm lățime. Detalii în D-103.

---

## 5.9.0 — 28 octombrie 2026

**Piesa cu contur liber v2** — găuri și decupaje în piesă, canale frezate și mai multe piese diferite în același modul.
- **Găuri și decupaje interioare:** o linie per gaură, centrul măsurat de la colțul stânga-jos al piesei: `c x y d` (cerc), `r x y l h [raza]` (dreptunghi, cu colțuri rotunjite opțional), `s x y l h` (canal-ovală). **Cercurile până la 35 mm se burghiază** (operație „drill” trecută), restul se frezează ca **contur interior** exact, în sens opus exteriorului. Fișa piesei desenează găurile golite, 3D-ul le taie din piesă.
- **Din fișier:** într-un SVG sau DXF, conturul cel mai mare e piesa, iar cele dinăuntru (și `CIRCLE`) devin găuri, scalate împreună cu ea. Un contur în afara piesei se respinge cu motiv („adaugă-l ca piesă separată”).
- **Canale frezate:** `x1 y1 x2 y2 lățime adâncime [j]`, drepte, pe fața de sus (sau de jos cu `j`); trebuie să stea în piesă, să nu treacă peste găuri, lățime maximă 50 mm, 2 mm de material rămân sub canal. Apar în fișa piesei și în CSV-ul de găurire.
- **Mai multe piese pe modul:** selectorul „Piesa n” cu **+ Piesă** / **✕**; fiecare piesă își are forma, mărimea, găurile, canalele, poziția, bucățile și cantul. În distinctă, rând separat pe piesă; în 3D, piesele stau una lângă alta. Un modul vechi se deschide neschimbat, ca piesă 1.
- **Verificări cu mesaj, nu surprize:** gaură în afara piesei, atinsă de margine, suprapusă sau la mai puțin de 3 mm de margine sau de altă gaură; linie neînțeleasă (cu numărul liniei); canal prea adânc, prea lat sau ieșit din piesă; indiciul din formular arată câte găuri și canale are piesa.
- **Cantul rămâne pe perimetrul exterior**; pașii de montaj spun câte găuri și canale are fiecare piesă. AI-ul poate dicta `cHoles` și `cGrooves` pentru piesa 1 (celelalte piese rămân). Traduceri în 7 limbi.
- **3D robust:** triangularea cu găuri se verifică (aria = exterior − găuri, niciun triunghi în gaură) și, dacă ear clipping se încurcă pe vârfuri dublate, trece pe o descompunere exactă pe fâșii orizontale — descoperit de testele aleatoare.
- **Date nevalidate:** puntea minimă de 3 mm, pragul de burghiere de 35 mm, lățimea maximă a canalului și restul de 2 mm sunt generice (`verificat:false`), adăugate în registrul de verificare a găuririi (92 de valori). Golden 49–50 verificate aritmetic, `validat:false`.
- Teste: 745 în browser, 13 unitare noi (text de găuri/canale, validări, 1200 de piese aleatoare cu 0–6 găuri, SVG/DXF cu găuri, operații, mai multe piese), fuzz D-78 cu găuri, canale și piese multiple pe peste 14000 de configurații fără abateri la contur.
- Limite: canalele sunt numai drepte; ce fețe sunt 5 și 6 se confirmă pe fișierul real de la Cafasso; fișierul nativ de mașină (.cix/.xxl/.mpr) așteaptă programul real (D-91); dictarea AI atinge numai piesa 1.

---

## 5.8.0 — 28 octombrie 2026

**Piesa cu contur liber** — un panou tăiat după un contur desenat (lateral arcuit, picior, blat curb), pentru cererile de tip „vreau ca în poză”.
- În Generator, tipul „Piesă cu contur liber”. **Forme gata:** dreptunghi, dreptunghi rotunjit (raza colțurilor), partea de sus bombată, partea de jos scobită (săgeata arcului), exact la L × H. **Sau un contur al tău:** lipești un traseu SVG (`d="…"`), un DXF (LWPOLYLINE închis, sau LINE/ARC/CERC înlănțuite, cu unitățile din fișier) sau puncte `x,y x,y …`, ori alegi un fișier. Îl poți scala uniform la lățimea sau înălțimea dorită; arcele rămân arce.
- **Conturul se păstrează exact**, cu linii și arce (ca bulge din DXF), nu ca mii de segmente. Distinta primește gabaritul (cota finită), numărul de bucăți și **perimetrul exact pentru cant** (opțiunea „cant pe contur”, ml în deviz și plan). Nesting-ul tratează piesa ca pe gabaritul ei.
- **Modelul de operații** emite pentru fiecare piesă operația „contour” în sistemul feței 5 (linii și arce), iar fișa piesei desenează conturul real, nu dreptunghiul. Fișierul nativ de mașină (`.cix`, `.xxl`, `.mpr`) așteaptă fișierul-program de la Cafasso (D-91); valorile rămân `verificat:false`.
- 3D-ul desenează piesa din triunghiuri (săgeata de aplatizare 0,3 mm), în picioare sau culcată; copiile de la „Bucăți” se așază una lângă alta. Pașii de montaj, AI-ul (formele gata) și cele 7 limbi sunt la fel ca la celelalte tipuri.
- **Mesaje, nu surprize:** un contur care se intersectează, nu e închis, are mai multe trasee, are unități DXF necunoscute sau e mai mare decât placa nu se transformă în distinctă; indiciul din formular spune motivul.
- Teste: 741 în browser, 16 unitare noi pe contur (arii exacte pe forme cu arce, triangulare pe forme concave, SVG, DXF, 1500 de poligoane aleatoare), 5 pe piesă (rând, 3D, operația), fuzz D-78 pe 18000 de configurații fără nicio abatere, golden 47 și 48 (`validat:false`).
- Limite: o singură piesă pe modul (mai multe contururi diferite = module separate; ridicat în 5.9.0); fără găuri sau canale în piesă (adăugate în 5.9.0); curbele Bézier și elipsele se aproximează cu segmente drepte la 0,1 mm.

---

## 5.7.0 — 27 octombrie 2026

**Boiserie cu panou încastrat în ramă** — varianta clasică: panourile câmpurilor sunt piese proprii, care intră în canalul ramelor.
- La boiserie, „Panou încastrat în ramă” = Da: câmpul nu mai e suportul, ci un panou din materialul fronturilor (grosimea din material, D-41), mărit cu 8 mm pe fiecare latură (cât intră în canal). Panourile apar în distinctă ca „Pannello campo”, câte unul pe câmp; același decupaj de priză dă gaură în panou, nu în suport. Suportul rămâne opțional.
- **Canalele din rame** le scoate modelul de operații: câte patru pe panou, pe **marginea ramei** (fețele 1–4), cu grosimea panoului și adâncimea de 8 mm. Un decupaj de priză lângă marginea panoului nu rupe canalul. Ramele sunt acum piese fizice în model (montanți, traverse, panouri), numerotate în fișa piesei.
- **Un panou prea gros pentru ramă dă eroare** (rămân sub 3 mm de lemn de fiecare parte); pașii de montaj spun câte panouri se introduc înainte de a închide cadrul. Merge și la colț între doi pereți.
- **Date nevalidate:** adâncimea canalului (8 mm) și restul minim (3 mm) sunt generice, `verificat:false`, și apar în registrul de verificare a găuririi, de măsurat pe o ramă reală înainte să meargă în mașină. Fișierul de mașină așteaptă Cafasso (D-91).
- Teste: 738 în browser, 5 unitare noi pe canale, fuzz D-78 pe 21000 de configurații (cu colțuri, decupaje și panouri) fără nicio abatere, golden 46 verificat aritmetic (`validat:false`).

---

## 5.6.0 — 27 octombrie 2026

**Consilierul tehnic: sfatul pentru ușă înaltă nu apărea niciodată în proiectele reale — corectat — și două reguli noi.**
- **Corecție:** regula „ușă înaltă și îngustă” căuta rolul „anta”, dar ușile generate de motor au rolul „frontale” (numele „Anta”). Pe un proiect real nu se declanșa niciodată; testul de la 5.0.0 folosea un rând scris de mână cu rolul greșit. Acum regula citește ușile cum le scrie motorul, iar testele rulează pe un dulap generat de motor.
- **Ușă grea:** greutatea estimată (arie × grosime × densitatea familiei de material) peste 12 kg dă sfatul „verifică capacitatea balamalelor și numărul lor”, cu greutatea în mesaj.
- **Bară de haine lungă:** o bară de peste 1000 mm fără sprijin la mijloc dă sfatul de a adăuga un suport central.
- Ca la restul consilierului, valorile (densități, 12 kg, 1000 mm) sunt ipoteze marcate `verificat:false`: orientative, de confirmat cu furnizorul. Nimic nu blochează exportul.
- Teste: 735 în browser, 9 unitare pe consilier.

---

## 5.5.0 — 27 octombrie 2026

**Corpul de colț: colțul interior era pus greșit în 3D și în planul de montaj — corectat.**
- La **colț interior** (colț de cameră), ala B a corpului de colț (`angolare`) se întindea spre −z, adică **în interiorul peretelui A**, nu în cameră. Distinta (cotele pieselor) era corectă, dar așezarea celor două aripi în 3D, în explodat, în AR și în fișa de montaj era în perete. Acum ala B începe de la **fața alei A** (cu tot cu uși), stă pe partea camerei și se sprijină cu spatele pe peretele B, la stânga și la dreapta.
- Preview-ul spune cât trebuie să măsoare peretele B de la colț: lățimea alei B plus adâncimea alei A.
- **Colțul exterior (spigol ieșit) nu s-a schimbat.**
- Cotele din distinta corpurilor de colț nu s-au schimbat (golden 19–22 identice).
- Teste: 733 în browser; fuzz pe configurații aleatoare: 128 de cazuri cu „ala B nu începe la fața lui A” pe codul vechi, 0 pe cel nou. În fuzz mai apar pe corpurile de colț constatări vechi, neatinse de această corecție (reguli V3, invariantul I4, coliziuni la bara de umerașe); sunt de analizat separat.

---

## 5.4.0 — 27 octombrie 2026

**Colț între doi pereți** pentru lambriul cu lamele și boiseria cu rame.
- În Generator, la lambriu și boiserie: „Al doilea perete (colț)” = Da aduce lățimea peretelui B (câmpul „Largh. ala B”), partea colțului (stânga/dreapta) și felul lui (interior = colț de cameră, exterior = colț ieșit).
- **La colț interior, placarea lui B începe la fața placării lui A**: lățimea lui B se scade cu grosimea totală (suport + lamelă sau ramă). La colț exterior, B are lățimea întreagă. Fiecare perete se potrivește singur (lamele și rosturi, sau câmpuri și rame) cu aceeași închidere exactă ca la un perete singur.
- **Decupajele (prize) au alegere de perete (A sau B)**; pentru B, X se măsoară de la colț. Un decupaj din B în grosimea lui A se respinge.
- Distinta are piesele pe module „Nume A” și „Nume B”, ca la corpurile de colț. 3D-ul pune pereții în unghi drept, fără suprapuneri; preview-ul spune colțul și lățimea lui B, iar pașii de montaj sunt pe A și pe B cu felul colțului.
- Dictarea cu AI cunoaște „al doilea perete” și decupajele pe perete; textele sunt în 7 limbi.
- Limite: colț de 90° (nu alt unghi); colțul exterior are muchia lui A la vedere (fără tăietură în unghi la 45°); lățimea lui B trebuie să fie mai mare decât grosimea totală.
- Teste: 731 în browser, 7 unitare noi (patru colțuri fără suprapuneri), fuzz D-78 pe 15000 de configurații fără abateri, golden 44 și 45 verificate aritmetic, `validat:false`.

---

## 5.3.0 — 27 octombrie 2026

**Boiserie cu rame și câmpuri** — placare de perete cu rame aplicate pe un suport (stilul clasic și cel modern „boiserie”), lângă lambriul cu lamele.
- În Generator, tipul „Boiserie cu rame”: lățimea peretelui, înălțimea, lățimea ramei, lățimea dorită a câmpului și numărul de rânduri de câmpuri. Materialul corpului = ramele, materialul spatelui = suportul (câmpul); grosimile vin din materiale (D-41).
- **Câmpurile se potrivesc exact**: numărul de câmpuri e cel mai apropiat de lățimea dorită, iar (n+1)·ramă + n·câmp = lățimea și (m+1)·ramă + m·câmp = înălțimea, în mm întregi; restul de 0…n−1 mm îl iau ramele de capăt (mai late cu 1–2 mm), ca nimic să nu rămână în aer. Previzualizarea spune „4×2 câmpuri · câmp 525×1210 mm”.
- Distinta: montanții (cât înălțimea) și traversele (cât câmpul), grupate pe lățime; suportul din foi cu gaură pentru prize (aceleași decupaje ca la lambriu). Un decupaj care atinge o ramă e semnalat. 3D cu aceleași cote ca distinta; pașii de montaj spun câți montanți și câte traverse, câmpurile și mărimea lor, din model.
- Dictarea cu AI cunoaște tipul și cele trei câmpuri; textele sunt în 7 limbi.
- Limite: câmpul e suportul însuși (fără panou încastrat în canal, deci fără freză); montanții sunt continui, traversele între ei; fără profil de ramă (muchii drepte); fără colț între doi pereți; foaia de suport nu depășește placa.
- Teste: 727 în browser, 16 unitare noi pe modul (închidere exactă pe 3000 de combinații), fuzz D-78 pe 12000 de configurații fără nicio abatere pe boiserie, golden 42 și 43 (rest de 3 mm la ramele de capăt) verificate aritmetic, `validat:false`.

---

## 5.2.0 — 27 octombrie 2026

**Lambriu v2: prize, întrerupătoare și pereți mai lungi decât placa.**
- **Decupaje**: în Generator, la lambriu, „+ Decupaj” adaugă un rând (X de la stânga peretelui, Y de la pardoseală, lățime, înălțime; implicit 80×80 la 30 cm). Se pot pune până la 30.
- **Lamelele se întrerup pe toată lățimea lor** acolo unde decupajul le atinge (nu un crestat pe jumătate): distinta primește „Lamella tagliata”, cu lungimile rămase, grupate pe lungime. Pe fiecare lamelă, bucățile + decupajul = înălțimea, exact.
- **Suportul primește gaura exactă**, ca decupaj (`scasso`) pe foaia potrivită; un decupaj peste îmbinarea a două foi se împarte între ele. Foile cu găuri diferite sunt rânduri separate. Gaura se vede în 3D.
- **Lamele mai lungi decât placa** (de exemplu orizontale pe un perete de 3000 mm) se taie automat în părți egale, cu îmbinare cap la cap; previzualizarea spune câte. Bucățile sub 30 mm sunt marcate ca greu de montat.
- Dictarea cu AI cunoaște lista de decupaje. Textele sunt în 7 limbi.
- Limite: suportul (foaia) nu poate fi mai înalt decât placa (2800 mm implicit); decupajul rotund (doză Ø60) se aproximează cu un pătrat; fără colțuri între doi pereți (se fac două lambriuri, câte unul pe perete).
- Teste: 722 în browser, 12 unitare noi (închidere pe 2000 de combinații), fuzz D-78 pe 12000 de configurații cu decupaje fără nicio abatere, golden 40 și 41 (verificate aritmetic, `validat:false` până la privirea ta).

---

## 5.1.0 — 27 octombrie 2026

**Lambriul cu lamele** — un tip nou de „mobilier”: placare de perete cu lamele verticale sau orizontale, pe un suport. Tendința arhitecților în apartamentele noi și în livinguri.
- În Generator, tipul „Lambriu cu lamele” (și presetul din bandă). Alegi lățimea peretelui, înălțimea, lățimea lamelei, rostul dorit și direcția (verticale / orizontale). Materialul corpului = lamela, materialul spatelui = suportul (bifa „Spate”); grosimile vin din materiale (D-41).
- **Rostul se calculează, nu se ghicește**: numărul de lamele e cel mai apropiat de rostul dorit, iar rostul real se împarte egal, astfel încât prima lamelă începe la capătul peretelui și ultima se termină exact la celălalt capăt (n·lățime + (n−1)·rost = lungimea, toleranță 0, D-43). Previzualizarea spune „40 lamele · rost 20,5 mm”; sub 3 mm avertizează.
- Distinta: lamelele (cota finită, număr) și foile de suport (împărțite în lățimi întregi sub lățimea plăcii, suma exactă). O lamelă sau o foaie mai lungă decât placa oprește generarea cu un mesaj, nu scoate o distinctă imposibilă.
- 3D cu aceleași cote ca distinta (D-61), fișa de montaj cu pașii de montaj, rostul și numărul din model (D-51), etichete, deviz, plan de tăiere, pașaport, comandă de atelier: totul trece prin aceleași căi ca la celelalte tipuri.
- Dictarea cu AI cunoaște tipul și cele trei câmpuri noi; textele sunt în toate cele 7 limbi.
- Limite cunoscute: lamelele orizontale nu pot fi mai lungi decât placa (2800 mm implicit); fără găuriri CNC pentru lambriu (se lipește și se fixează); fără colțuri, prize, întrerupătoare sau decupaje în perete; două cazuri golden noi (38, 39) așteaptă validarea ta manuală.
- Teste: 718 în browser, golden 38 și 39, fuzz D-78 pe 9000 de configurații aleatoare fără nicio abatere pe lambriu.

---

## 5.0.0 — 27 octombrie 2026

**Fluxul comercial, de la ofertă la predare** — trei lucruri care lipseau între „am desenat” și „am predat”.
- **Plan de plată în ofertă**: în Setări, trei procente (avans, începutul fabricației, livrare) care trebuie să dea 100. Oferta PDF tipărește un tabel cu sumele (TVA inclus), calculate în cenți: suma etapelor este exact totalul. Gol = fără tabel. Un plan greșit nu se salvează.
- **Proces-verbal de recepție** („Atelier și șantier”, cu Pro): listă de verificări cu căsuțe, rezerve cu termen, declarația clientului, semnături. În 7 limbi; nu conține cifre din model.
- **Consilier tehnic**: o insignă galbenă sub semaforul de coerență. Avertizează la rafturi și blaturi prea lungi pentru grosimea și materialul lor (săgeată estimată) și la uși înalte și înguste (curbare). Nu blochează nimic. Regulile și valorile (modul de elasticitate, sarcină, limită) sunt date marcate `verificat:false`: orientative, de confirmat cu furnizorul plăcii.
- Pentru atelier: registrul de verificare a cotelor de găurire (`test/tools/hw-registry.js`, 86 de valori din `HW_DRILL`) se generează în ebanist-hq, ca foaie de completat pe piesa reală.
- Nu s-a atins geometria: distinta, goldenele și 3D-ul sunt neschimbate.

---

## 4.84.0 — 27 octombrie 2026

**Pașaportul proiectului** — documentul pentru client, în „Per il cliente”, lângă oferta PDF. Cu Pro, ca celelalte documente.
- Pe o pagină A4, în limba aplicației (7 limbi): rezumatul (piese, suprafață, cant, mobile), **materialele** (decor sau cod, furnizor, grosime, m², cant), **feroneria** (produs și cod de articol; unde codul lipsește scrie „de confirmat”), **fabricația** (casete pentru data fabricației, controlul calității și semnătură) și un text liber pentru **garanție și întreținere**.
- Textul de garanție și întreținere se scrie o dată, în Setări, și apare pe fiecare pașaport. Dacă e gol, secțiunea nu apare.
- Dacă proiectul are o comandă de fabricație neschimbată (Atelier), pașaportul arată codul comenzii și spune că piesele au cod QR pe etichetă.
- Poartă urma versiunii (aplicație, motor geometric, reguli), ca distinta.
- **Nu declară conformitate.** Cifrele vin din model; ce aplicația nu știe (decor, furnizor, cod) rămâne „—”. Documentul spune explicit că nu înlocuiește declarațiile de conformitate ale producătorilor. Nu e un pașaport digital de produs al UE (DPP) și nu are încă pagină web cu QR: asta ar cere o migrare și o decizie despre datele clientului.
- Nou: `ebanist-passport.js`, `test/passport.test.js`, bloc e2e „Pașaportul proiectului”. Butoanele de export sunt acum 10.

---

## 4.83.0 — 27 octombrie 2026

**Modul Atelier — panou de birou. Tot ascuns.** Partea rămasă din E3: responsabilul și biroul tehnic văd, în ecranul Atelier, **unde stă fiecare comandă**.
- Un tabel cu comenzile deschise (confirmate sau în lucru), câte un rând pe comandă și câte o coloană pe fiecare din cele 7 postazioni: **✓** gata, **%** în lucru, **⚠** probleme, **—** neîncepută. Sub tabel, câte comenzi sunt în lucru pe fiecare postazione (coada).
- **Întârzierile:** comanda al cărei termen a trecut apare prima, cu zilele de întârziere în roșu. Comenzile **stagnante** (nicio mișcare de 24 de ore) și cele **neîncepute** sunt marcate. Deasupra, un rezumat: deschise, întârziate, stagnante.
- Numai citire, din funcțiile existente (`job_status_list`, `job_progress`): nicio migrare, nimic nou pe server. Operatorul și partenerul nu-l văd.
- Texte în cele 7 limbi. Teste noi în `atelier.test.js` și bloc e2e „Atelier panou”.

---

## 4.82.0 — 26 octombrie 2026

**Modul Atelier — QR pe foaia CNC și plan de tăiere cu coduri și QR. Tot ascuns.**
- **Foaia A3 a piesei (CNC)** primește, în colțul cartușului, **același QR ca eticheta piesei** și codul ei (`r12`). Numai dacă proiectul are o comandă creată din el și rândurile n-au fost schimbate de atunci; altfel foaia rămâne exact cum era. Același lucru în „Dosar tehnic A3".
- **Plan sezionatrice (QR)**, în Atelier → „Documente pe postazione": planul de tăiere tipărit, panou cu panou, cu codul fiecărei piese în dreptunghi, ordinea tăierilor și, sub panou, lista pieselor cu QR-ul fiecăreia. Fără comandă legată apar codurile și un avertisment, dar fără QR. Cu Pro, ca celelalte documente.
- Un singur cod pe piesă, același peste tot: eticheta, foaia CNC, planul de tăiere, foaia bordatricei și lista de vopsitorie. Se scanează la fiecare postazione prin care trece piesa.
- Texte în cele 7 limbi. Teste noi în `sheet.test.js` și bloc e2e „Atelier E5”.

---

## 4.81.0 — 26 octombrie 2026

**Modul Atelier, etapa E4a (D-92) — comandă agregată către furnizor. Tot ascuns.**
- În lista de comenzi, biroul și responsabilul pot **bifa mai multe comenzi deschise** și apăsa „Comandă agregată". Rândurile din instantaneele lor trec prin același plan de tăiere ca un proiect: panourile se împart între comenzi, deci se comandă mai puține decât suma comenzilor separate. Documentul arată, pe material: separat, împreună, din stoc, de comandat, plus economia de panouri și cantul în ml (+10% rezervă). Cu Pro, ca celelalte documente.
- Spune ce nu include: feroneria (se comandă din proiecte) și cantul pieselor profilate (calculat pe dreptunghi). Stocul de resturi e cel de pe acel dispozitiv; stocul comun al atelierului vine separat (are nevoie de migrare pe server).
- Instantaneele noi păstrează decorul în câmpul `decor` (material curat); cele din E1 își pierd decorul lipit la citire.
- Texte în cele 7 limbi. Teste noi în `atelier.test.js` și bloc e2e „Atelier E4”.

---

## 4.80.1 — 26 octombrie 2026

**Atelier: pornire din Setări.** Aplicația Android nu are bară de adresă, deci `?atelier=1` nu se putea folosi acolo. În **Setări**, chiar la început, apare secțiunea „Funcții în probă” cu un comutator „Modul Atelier”. Se aplică pe loc (e o preferință a dispozitivului, ca tema), iar apoi butonul „Atelier” apare în Cont, după login. Același efect ca `?atelier=1`, același flag. Modulul rămâne în probă și în afara Pro.

---

## 4.80.0 — 26 octombrie 2026

**Modul Atelier, etapa E3 (D-92) — documente pe postazione. Tot ascuns** (`?atelier=1` și login).
- În ecranul Atelier (biroul tehnic și responsabilul) apar două documente din **proiectul deschis**, cu Pro ca la celelalte documente:
  - **Foaia bordatricei:** cantul grupat pe decorul panoului (cant asortat), cu grosimea din Setări; pentru fiecare piesă cu cant: codul (`r1`, `r2`…, același cu al comenzii și al QR-ului de pe etichetă), cotele, bucățile, schița laturilor cu cant și metrii. La fiecare grup, totalul în ml și cu +10% rezervă (aceeași regulă ca la comanda către furnizor).
  - **Lista de vopsitorie:** numai panourile din MDF, pe material, cu suprafața celor două fețe și o linie de completat pentru culoare/finisaj. Canturile MDF-ului se chitează și se vopsesc: suprafața numără doar fețele.
- Numai grupare și tipărire: cotele sunt ale rândurilor distinctei, nimic recalculat; accesoriile nu apar.
- **Cititor de coduri (tastatură/HID):** în ecranul de scanare, codul citit + Enter deschide piesa; fără detector de cameră, câmpul e activ de la început.
- Neclar încă (decizii de luat): tipul cantului ca dată pe piesă (acum se ia în decorul panoului) și culoarea RAL/NCS (acum o scrii de mână pe foaie).
- Texte în cele 7 limbi. Teste noi în `atelier.test.js` și bloc e2e „Atelier E3”.

---

## 4.79.0 — 26 octombrie 2026

**Modul Atelier, etapa E2 (D-92) — cod QR pe etichetă, scanare, coadă offline. Tot ascuns** (`?atelier=1` și login; un cod de piesă scanat cu camera telefonului pornește modulul pe acel telefon).
- **Etichetele primesc QR** (16 mm, nivel M) când proiectul are o comandă creată din el și rândurile n-au fost schimbate de atunci. Dacă s-a schimbat ceva, QR-ul dispare: un `r7` nu poate arăta altă piesă decât cea înghețată în comandă. Fără comandă, etichetele rămân exact ca până acum. Codul e un link `ebanist.com/#e=<comandă>.<piesă>`: camera oricărui telefon îl deschide în aplicație, fără bibliotecă de scanare.
- **Scanare:** în Atelier, „Scanează eticheta” (camera din aplicație unde telefonul are detector QR; altfel camera telefonului sau lipești codul). Apare piesa (cote, material, cant, postazioni deja gata); operatorul alege postazione (o ține minte) și apasă **Gata**: 2 atingeri. După „Gata” sau „Problemă” se trece la scanarea următoare.
- **Coadă offline:** dacă pică Wi-Fi-ul, evenimentul se salvează pe telefon și pleacă singur când revine conexiunea (și la fiecare deschidere a ecranului). Același eveniment nu se dublează, iar unul refuzat de reguli (comandă închisă, fără drept) se aruncă, nu se reîncearcă la nesfârșit. Coada păstrează până la 500 de evenimente, 7 zile.
- Generatorul de QR e cod propriu (`ebanist-qr.js`, fără bibliotecă, funcționează offline). Verificat cu un decodor independent (jsQR) pe sute de șiruri aleatoare, pe toate versiunile 1–10 și pe eticheta tipărită (randată în PDF și citită înapoi). Verificarea a prins greșeli de tabel (versiunile 3, 5 și 8 la nivel M) înainte de a ajunge în aplicație.
- Limite cunoscute: codul identifică rândul din distinctă (un rând cu `pz: 3` e o singură piesă pentru progres); comanda nu se leagă încă de proiectul din cloud; legătura proiect → comandă se ține pe telefon.
- Texte în cele 7 limbi. Nou: `ebanist-qr.js`, `test/qr.test.js`, teste în `atelier.test.js` și bloc e2e „Atelier E2”.

---

## 4.78.0 — 26 octombrie 2026

**Modul Atelier, etapa E1 (D-92) — comenzi pe postazione. Ascuns** (`?atelier=1` și login). Folosește migrarea 1.6, rulată pe serverul real la 26.10.
- În ecranul Atelier apare lista de **comenzi**. Biroul tehnic și responsabilul creează o comandă din proiectul deschis (titlu, client ca etichetă, termen) și îi schimbă starea: ciornă, confirmată, în lucru, finalizată, expediată, montată sau anulată (final, cu confirmare).
- Comanda **îngheață piesele** proiectului (`pk` stabil `r1`, `r2`…). **Niciun preț, client sau telefon** nu intră în ea; lista de câmpuri e verificată și în aplicație, și pe server.
- Pe comenzile deschise se înregistrează început / gata / problemă pe fiecare postazione, cu identificator unic (idempotent). Operatorul vede doar postazioni lui; biroul și responsabilul le văd pe toate și văd progresul; partenerul vede doar starea comenzilor la care e trecut.

---

## 4.77.0 — 26 octombrie 2026

**Modul Atelier, etapa E0 (D-92) — ascuns.** Nu se vede în aplicația obișnuită: apare numai cu `?atelier=1` în adresă (rămâne pornit pe acel dispozitiv; `?atelier=0` îl oprește) și numai după ce te-ai conectat la cont.
- Din Cont apare butonul „Atelier”. Poți crea un atelier, intra într-unul cu un cod de invitație (16 cifre, 4-4-4-4, valabil 7 zile, o singură folosire) sau deschide unul în care ești membru.
- Patru roluri: **responsabil**, **birou tehnic**, **operator** (cu postazioni) și **partener**. Responsabilul invită, schimbă rolurile și scoate membri; biroul vede lista; operatorul și partenerul își văd doar rândul. Ultimul responsabil nu poate ieși sau fi retrogradat.
- Totul se verifică pe server (migrarea 1.5 din `ebanist-hq`, politici RLS și funcții `atelier_*`, testate pe un Postgres real); aplicația doar afișează. Proiectele rămân private ca până acum.
- Texte în cele 7 limbi. Nu face parte din Pro și nu schimbă nimic pentru cine nu pornește flag-ul. Nou: `ebanist-atelier.js`, `test/atelier.test.js`, bloc e2e „Atelier E0”.
- Migrarea 1.5 (și 1.4, care lipsea) sunt rulate pe serverul real din 26.10; ecranul rămâne ascuns până la decizia de preț (D-55, D-54).

---

## 4.76.0 — 22 octombrie 2026

**Pro pe web: codul de activare se poate primi pe email (ROADMAP U.14, D-90).**
- În ecranul Pro, sub câmpul de cod, apare „Nu ai codul? Primește-l pe email” (numai pe web, nu pe Android). Clientul scrie emailul plății și primește codul `sub_…` (sau `cs_…` la Founders) pe acea adresă, în limba aplicației.
- Rezolvă cazul în care redirectul de după plată se pierde (plată prin Link în alt browser, pagină închisă): chitanța Stripe nu conține codul, deci clientul nu se putea activa singur.
- Răspunsul aplicației e același, există sau nu o plată pe adresa respectivă; codul nu apare niciodată pe ecran, doar în email. Limită: 3 cereri/oră pe adresă, 10/oră pe IP. Numai abonamente active și Founders nerambursate.
- Nou: `netlify/functions/pro-restore.js` (`POST /api/pro-restore`), `test/pro-restore.test.mjs` (în `test:license` și `test:all`). Variabile noi în Netlify: `RESEND_API_KEY`, `PRO_MAIL_FROM`; cheia Stripe restricționată primește „Read” pe Customers. Fără ele, funcția răspunde 503 și aplicația trimite la info@ebanist.com.

---

## 4.75.0 — 20 octombrie 2026

**Mânere noi, mâner separat pentru sertare, trei tipuri de gola, balamale mai realiste.**
- **20 de modele de mâner** în catalog, alese pe corp la „Feronerie corp”: bare rotunde (96, 128, 160, 192, 320 mm; inox, negru, bronz), bară pătrată nichel, mâner punte negru, arcuite (alb, crom), scoică bronz, butoane (crom, alamă, lemn, ceramică, pătrat negru), inel alamă patinată, încastrate (oval 120×40, rotund Ø40) și pe muchie (aluminiu 150, negru 300). Fiecare se desenează în 3D cu forma și finisajul lui și se găurește după tip: bara și scoica cu două găuri la interax, butonul și inelul cu una, cel încastrat cu locaș la freză, cel pe muchie cu două găuri de ghidaj pe spate. Prețurile sunt orientative, iar dimensiunile trebuie verificate pe articolul real.
- **Sertarele pot avea alt mâner decât ușile** („Mânere sertare”, implicit „ca la uși”). În deviz apare pe rând separat, iar fișa de montaj scrie un rând pe articol, cu montajul lui.
- **Gola în trei feluri** („Tip de gola”): profil L + C în corp (ca până acum), profil J pe muchia de sus a fiecărui front, sau priză frezată în front, fără profil. Rosturile implicite sunt ale tipului. Cotele J și ale frezării sunt de verificat înainte de mașină.
- **Balamaua în 3D rămâne legată când ușa e deschisă**: brațul de pe lateral și cupa din ușă sunt unite la orice unghi.
- Dacă mânerul ales e mai lung decât frontul, previzualizarea te avertizează.

## 4.74.7 — 20 octombrie 2026

**Unghiul tăieturii scris pe desen.** În scheda pezzo și în foaia A3 de fabricație, panoul pe pantă are acum conturul trapezoidal și unghiul (de ex. „28,9°”) scris lângă muchia înclinată, nu doar în textul de sub cote.

## 4.74.6 — 20 octombrie 2026

**Buton nou în setări: „Repară aplicația”.** Dacă după o actualizare pagina e nouă dar un fișier a rămas vechi (de exemplu scheda pezzo nu arată tăietura la unghi deși versiunea afișată e cea nouă), butonul golește memoria locală a fișierelor, scoate service worker-ul și reîncarcă din server. Proiectele și setările nu se ating.

## 4.74.5 — 20 octombrie 2026

**Scheda pezzo arată tăietura la unghi.** Ușa (și orice panou pe pantă) se desenează cu conturul ei real, trapez, și nu cu dreptunghiul de gabarit. Sub cote apare unghiul tăieturii de sus, în grade, atât față de lățime, cât și față de înălțime, plus înălțimea în cele două colțuri.

## 4.74.4 — 20 octombrie 2026

**Actualizarea nu mai lasă aplicația pe jumătate nouă.** „Actualizează” (și „Verifică actualizări”) reîncărcau pagina după 0,9 secunde, înainte ca fișierele noi să fie descărcate: pagina era cea nouă, dar 3D-ul și motorul rămâneau cele vechi până la a doua pornire (de aceea, după actualizare, ușile încă nu se deschideau sub pantă). Acum aplicația așteaptă să se instaleze versiunea nouă, apoi se reîncarcă.

## 4.74.3 — 20 octombrie 2026

**Selectorul „Cielo inclinato” are acum toată lățimea**: textul „Pendenza sulla larghezza” nu se mai taie pe telefon.

## 4.74.2 — 20 octombrie 2026

**Verificare cap-coadă: patru defecte reparate.**
- **Ușile nu se deschideau sub tavanul înclinat pe lățime** (butonul „Ante aperte” din 3D nu făcea nimic). Acum se deschid, ca la tavanul drept. Reparat și pentru ușa de pe aripa corpului de colț, care nu se deschidea deloc.
- **Tastatura acoperea câmpul în care scriai** (de exemplu înălțimea). Când apare tastatura (și în aplicația Android, și în browser), previzualizarea 3D și butonul „Generează” nu mai rămân lipite pe ecran, bara de jos se ascunde, foile se ridică deasupra tastaturii, iar câmpul activ urcă singur în zona vizibilă.
- **Distinta unui corp cu tavan înclinat nu se mai putea exporta**: regula „piesă mai mare decât corpul” (A9) compara piesele cu înălțimea cea mai joasă. Acum le compară cu cea mai înaltă.
- **Distinta cu uși pliabile (3–4 foi) nu se mai putea exporta**: rosturile dintre foile unui pachet nu intrau în suma lățimilor (I4). Acum intră.

## 4.74.1 — 20 octombrie 2026

**Reparat: 3D-ul nu se schimba la uși pliabile și tavan înclinat.** Câmpurile „Uși pliabile”, „Cielo inclinato” (tip și cele două înălțimi), „Tavan”, „Anti-curbare” și „Gola” puneau valoarea în proiect, dar previzualizarea nu se redesena până nu atingeai alt câmp. Acum 3D-ul se schimbă imediat la fiecare dintre ele.

## 4.74.0 — 19 octombrie 2026

**Notificare de actualizare la deschidere.** Când pe server există o versiune mai nouă decât cea deschisă, apare sus o bară: „Versiune nouă disponibilă: vX” cu „Actualizează” și „Mai târziu”. Verificarea se face în liniște, la 2,5 secunde după pornire și la revenirea în aplicație (cel mult o dată la 30 de minute); fără internet nu apare nimic. Aplicația nu se reîncarcă singură, deci un proiect aflat în lucru nu se pierde. „Mai târziu” tace bara până la următoarea deschidere. Butonul „Verifică actualizări” din setări merge ca înainte.

## 4.73.0 — 19 octombrie 2026

**Häfele One Touch în catalog.** Categoria „Push-open” are un articol nou, „One Touch — push-to-open pentru uși”, selectabil pe corp la „Feronerie corp” (sau ca implicit în Catalog). Intră în deviz, în fișa de montaj și în PDF, o bucată pe ușă, la fel pe uși drepte, trapezoidale sub pantă și pliante. Codul de articol și prețul (6 €) sunt provizorii și marcate „de verificat”: îl poți înlocui cu articolul tău în Catalog propriu. Push-open nu are găuri proprii în mașină, deci nu apare nimic nou în fișa piesei.

## 4.72.0 — 19 octombrie 2026

**Uși trapezoidale sub tavanul înclinat.** Când corpul are „Cielo inclinato” pe lățime, fiecare ușă devine un trapez: marginea de sus e paralelă cu tavanul, la rostul de sus sub el, iar cota rândului din distinctă e înălțimea maximă a ușii. Foaia piesei și prospectul A3 desenează conturul trapezoidal; în 3D și în camera 3D ușa închisă urmează panta.

Balamalele și mânerul se așază după marginea cea mai joasă a ușii, la fel în fișa de operații, în deviz și în 3D; numărul de balamale se calculează pe înălțimea cea mai mică. Fiecare ușă primește partea balamalei explicit (prima jumătate stânga, a doua dreapta). Rămân dreptunghiulare ușile cu sertare deasupra, ușile pliante și pantele pe adâncime.

Limite declarate: ușa deschisă în camera 3D se desenează încă dreptunghiular; în 3D, panourile trapezoidale pot arăta benzi de nuanță (numai redare, cotele sunt corecte); canturile tăiate la unghi nu se găuresc încă.

## 4.71.0 — 19 octombrie 2026

**Releveu propune panta tavanului.** Sub cele trei înălțimi măsurate ai un câmp nou, „Tavan”: orizontal, înclinat pe lățime (punctul 1 = stânga, punctul 3 = dreapta) sau înclinat pe adâncime (punctul 1 = față, punctul 3 = spate). Când punctele 1 și 3 diferă cu peste 20 mm și nu ai ales nimic, ecranul îți sugerează că tavanul pare înclinat.

Cu panta aleasă, „Completează generatorul” pune în Constructor tavanul înclinat: cele două înălțimi măsurate minus 20 mm, înălțimea corpului fiind cea mai mare. Nu generează nimic singur: vezi cotele în formular și apeși tu „Generează”. Dacă diferența e sub 20 mm sau lipsește punctul 1 sau 3, rămâne comportamentul de până acum (înălțimea punctului celui mai jos minus 20 mm), iar mesajul spune de ce.

## 4.70.0 — 19 octombrie 2026

**Mobilier cu tavan înclinat: sub scară, la mansardă.** În Constructor ai un câmp nou, „Cielo inclinato”: pantă pe lățime sau pe adâncime. Scrii cele două înălțimi, de la pardoseală până la fața de sus a tavanului (stânga și dreapta, sau față și spate); înălțimea corpului e cea mai mare, iar unghiul se calculează și se afișează.

Laterale, tavan, despărțitoare și spate urmează panta: laterale de înălțimi diferite sau trapezoidale, tavanul ca un singur panou cu lungimea măsurată pe pantă și cu capetele tăiate la unghi, despărțitoare cu înălțimea de la poziția lor, spate trapezoidal. Ușile se opresc la punctul cel mai jos al deschiderii lor. Polițele, sertarele și bara stau sub partea cea mai joasă. În 3D, în exportul AR și în prospectul A3 se vede conturul înclinat.

Închiderea gabaritului verifică înălțimea la ambele capete, lungimea tavanului și fiecare despărțitor, cu toleranța de jumătate de milimetru: rândurile distinctei sunt întregi, iar tavanul înclinat contribuie cu grosimea împărțită la cosinusul unghiului. **În fișa piesei, îmbinările cu tavanul înclinat nu se găuresc încă**, iar piesele pe pantă dau avertisment: cere o piesă reală (bevelul) înainte să meargă în mașină.

Pasul 1: nu merge împreună cu cotele absolute, cu unghiurile în plan, cu tavanul din două traverse, cu treapta din perete, cu gola, cu spatele aplicat sau pe alte tipologii; în aceste cazuri apare o eroare cu motivul. Proiectele vechi rămân neschimbate.

## 4.69.0 — 19 octombrie 2026

**Uși pliante, „a pacchetto”.** În Constructor → „Frontale e appoggio” ai un câmp nou, „Uși pliante”: 2, 3 sau 4 foi pe pachet. Fiecare ușă devine un pachet de foi legate cu balamale între ele, suspendat pe o șină sus. Lățimea pachetului e lățimea ușii de până acum, împărțită în foi cu 3 mm între ele; sus rămâne loc pentru șină. Partea pe care se strânge pachetul e cea de la „Lato cerniere”, aceeași alegere ca la balamale.

Distinta are rândul „Anta pieghevole” (câte foi, cu cota finită) și un set de șină pe pachet. Devizul și fișa de montaj numără balamalele dintre foi, un mâner pe pachet și sistemul de șină, o singură dată; sistemul are categorie proprie în Catalog, cu preț de reglat. În 3D și în camera 3D, la „Ante aperte” foile se strâng una lângă alta, perpendicular pe față, deci se vede cât iese pachetul în față; același spațiu intră în zona de deschidere din planul camerei.

Fișa piesei are găurile balamalelor dintre foi (cupa Ø35 într-o foaie, placa în vecina). **Cotele sistemului și ale găurilor sunt de catalog, nu luate de pe un sistem real:** marcate nevalidate până la un sistem montat. Nu se aplică pe front cu sticlă sau bombat și nici pe cotele absolute ale fronturilor: acolo rămân uși obișnuite, cu avertisment; foile mai înguste de 100 mm nu se generează. Proiectele vechi rămân neschimbate.

## 4.68.2 — 18 octombrie 2026

**Balamaua din 3D seamănă acum cu CLIP top.** Până acum era un bloc cu un stâlp, nu o balama. Acum are cupa Ø35 cu inel, flanșa de 57 × 27,5 mm cu cele două găuri la 45 mm și șuruburi, legătura (linkul) înclinată, placa de montaj de pe lateral cu două șuruburi la 32 mm și brațul lung de tablă, cu profil mai înalt spre ușă, fantă și două șuruburi de reglaj. Cutia neagră a amortizorului BLUMOTION apare doar la modelele cu amortizor. Cotele cupei și flanșei sunt din fișa Blum 71B3590 (același corp, cu boss INSERTA): cupă Ø35, adâncime 13, flanșă 57 × 27,5 × 6,4, găuri Ø8 la 45 mm, excentric 9,5.

Brațul stă pe placa de pe lateral și rămâne pe loc când ușa se deschide; cupa și linkul merg cu ușa. Forma brațului și lungimea lui sunt aproximări după fotografiile Blum, nu după un desen cotat. Nu schimbă nicio cotă, nicio gaură și nicio distinctă.

## 4.68.1 — 18 octombrie 2026

**Mânerele și balamalele nu mai dispar din 3D când schimbi materialul.** Când schimbai decorul frontului sau al corpului, piesele își schimbau materialul, dar feroneria (mânere, balamale, culisante) nu se mai reconstruia: rămâneai cu uși și sertare fără mânere până la altă modificare care schimba geometria. Semnătura modelului din viewer include acum și materialul fiecărei piese, deci orice schimbare de decor refă și feroneria.

## 4.68.0 — 18 octombrie 2026

**Feroneria aleasă se schimbă acum live în 3D.** Până acum, când alegeai alt tip de feronerie la „Feroneria aleasă pe corp” nu se întâmpla nimic: formularul își reafișa lista fără să redeseneze, iar modelul 3D nu își recalcula nici găurile, pentru că semnătura lui nu includea alegerea. Acum fiecare schimbare redesenează imediat și refă găurile și feroneria.

În plus, forma din 3D urmează articolul ales: **mâner** bară neagră, bară inox sau **buton** (cu o singură gaură, nu două); **balama** Blum cu amortizor (BLUMOTION) sau fără, Häfele în inox, Duomatic cu braț gros; **culisantă** ascunsă (Tandem, Movento cu clemă neagră) sau laterală (rolă 230M, cu bile Häfele); **îmbinări** desenate în 3D: șurub Confirmat, lamelă Lamello, tenon Festool Domino și conector Clamex, cu orientarea canalului din Modelul de Operații. Îmbinările și balamalele se văd în modul „Feronerie” sau la vedere explodată.

Intern: `GL3D.focusOn(pk, raza, deplasare)` apropie camera de un punct al unei piese (folosit la capturi și la filmele de prezentare, nu are buton în aplicație).

La corpul care alege un buton, fișa piesei are o singură gaură în ușă, ca în realitate. Profilul Gola/L ales pe corp nu mai e ignorat (înainte conta doar alegerea din Catalog).

## 4.67.0 — 18 octombrie 2026

**Ocluzie ambientală reală (SSAO) în 3D, în Client și în randările din dosar.** Colțurile unde raftul întâlnește lateralul, spatele sau separatorul, golurile de sub sertare și locul unde corpul atinge peretele sau podeaua sunt acum întunecate de un calcul real făcut din adâncimea scenei, nu de o aproximare pe cutie. Se calculează la jumătate de rezoluție, în trei treceri (normale și adâncime, ocluzie, estompare), și numai când scena se schimbă. La telefoanele cu memorie puțină se folosesc 8 eșantioane în loc de 12. Dacă dispozitivul nu poate face trecerea, aplicația o oprește singură și rămâne ocluzia simulată de la 4.65.0.

Nu schimbă nicio cotă, nicio distinctă și nicio piesă.

## 4.66.0 — 18 octombrie 2026

**Feroneria în 3D, desenată cu detaliu.** Balamaua Blum are tazza cu inel, flanșa cu urechi și șuruburi, brațul din tablă, pivotul, placa de montaj de pe lateral cu două șuruburi și șurubul de reglaj. Culisanta de sertar are șina de pe lateral (placă și două buze), consola din spate, reazemul și rola din față; partea mobilă, cu clema de față și pârghia de eliberare, merge cu sertarul când îl deschizi, deci culisanta se vede cum se telescopează. Mânerul bară are capete rotunjite, stâlpi și rozete la față, într-un metal închis satinat.

Nu schimbă nicio cotă, nicio gaură și nicio distinctă: feroneria rămâne cea din Modelul de Operații, doar forma ei în 3D e mai fidelă. Tipurile de culisantă sunt desenate la fel (Tandem/Movento au aceeași formă generică); cotele reale ale fiecărui model rămân cele din fișele producătorului, folosite la găurire.

## 4.65.0 — 18 octombrie 2026

**3D și modul Client, mai realiste.** Lemnul are acum fibră neregulată, cu pori și variații de lățime, nu dungi egale; fiecare piesă are fibra ei, deci ușile și sertarele vecine nu mai sunt copii una după alta. Muchiile panourilor prind lumina, ca un cant teșit. Uni-ul melaminic are un grăunte fin, în loc de plastic neted. Interiorul corpului are ocluzie ambientală simulată: colțurile unde raftul întâlnește lateralul sau spatele sunt mai întunecate, iar spre fundul corpului lumina scade. Gresia din cameră are plăci cu tonuri ușor diferite și rost închis la culoare.

Pe drum s-a corectat un defect: proiecția fibrei folosea matricea primei piese pentru toate piesele cu același material, deci fibra de pe fețele sertarelor ieșea cu desen de „flacără" în loc de linii drepte. Acum fiecare piesă are propriul material (același program compilat), deci fibra urmează piesa.

Nu schimbă nicio cotă, nicio distinctă și nicio piesă; e doar aspectul în 3D și în randările din Client și din dosarul tehnic.

## 4.64.1 — 18 octombrie 2026

**Telefon: constructorul nu mai iese din ecran.** Cu cele cinci butoane de documente (desen tehnic, prospecte, montaj, dosar, „în camera ta") rândul de butoane depășea lățimea telefonului și împingea toată pagina în lateral (antetul și marginea stângă tăiate). Rândul trece acum pe mai multe linii; un test e2e pe 412 px lățime verifică.

## 4.64.0 — 18 octombrie 2026

**Dosarul tehnic complet pe A3 (D-83, pasul 4).** Butonul „Dosar tehnic A3" deschide o fereastră cu foile de tipărit, câte una pe pagină A3:
- **Copertă și cuprins:** proiect, client, randare 3D, corpurile proiectului, cuprinsul foilor cu „pentru cine", „cum se citesc foile" și „despre"; sigla utilizatorului, dacă există.
- **Prezentare pentru client:** randare 3D mare (cu două vederi mici, ușile deschise și frontal), materiale cu culoarea lor, feroneria inclusă și loc de semnătură; fără prețuri.
- **Raport tehnic:** capitole din șabloane traduse și din datele modelului (descriere, materiale, construcție, feronerie, note de fabricație, montaj și siguranță, controale), fără text generat liber.
- Plus foile deja existente: prospecte și secțiuni, montaj și, la alegere, foaia de fabricație a fiecărei piese.
- 53 de chei noi în toate cele 7 limbi, verificate în e2e.

## 4.63.0 — 18 octombrie 2026

**Foaia A3 de montaj (D-83, pasul 3).** Butonul „Fișă de montaj A3" tipărește, pentru fiecare corp cu piese generate, o foaie landscape cu cartuș:
- vederea explodată (aceeași captură WebGL ca la fișa A4) cu baloane de poziție — numerele sunt pozițiile din lista de piese, ca în panoul de piese din 3D; fără WebGL, desenul SVG de rezervă;
- lista de piese pe poziții (L, lățime, grosime, cant), feroneria cu produse, coduri și cantități (inclusiv îmbinarea aleasă: confirmat, lamelă, Domino, Clamex), uneltele și greutatea estimată;
- secvența de montaj din fișa A4 (aceiași pași, aceleași cote), cu corpul textului care se micșorează dacă sunt mulți pași;
- 4 chei noi în toate cele 7 limbi, verificate în e2e.

## 4.62.0 — 18 octombrie 2026

**Prospecte și secțiuni pe A3 (D-83, pasul 2).** Butonul „Elaborat A3" de lângă desenul tehnic tipărește o foaie landscape cu cartuș:
- prospect frontal, secțiune verticală A–A (fața în stânga) și plan C–C, la aceeași scară dacă încape; planurile de tăiere sunt marcate pe prospect;
- planurile trec prin mijlocul celei mai late coloane și al celui mai înalt gol, deci arată rafturi, sertare, spate și uși;
- hașuri după materialul tăiat (structură, spate, fronturi; sticlă și metal separat) și legendă cu materialul și grosimea proiectului;
- cote în lanț: lățimi, înălțimi de la podea, adâncimi, grosimi de panou; geometria vine din cutiile modelului, nimic scris de mână;
- 14 chei noi în toate cele 7 limbi, verificate în e2e.

## 4.61.0 — 18 octombrie 2026

**Cote din fișele producătorilor (D-84).**
- **Ghidaje Blum:** pozițiile de fixare pe lateral urmează lungimea nominală NL, din fișele Blum: MOVENTO 760H (față 18/37/69 mm, spate 197 / 261 / 243-261-293 după NL) și TANDEM plus 563H (37 + 133…517 după NL, pe grila de 32). Seria vine din ghidajul corpului; fără serie sau fără NL în tabel rămân pozițiile de dinainte, iar NL în afara tabelului e marcat ca aproximativ.
- **Lamello Clamex P-14** ca tip de îmbinare, din fișa Lamello (frezare P-System Ø100,4×7, canal 14 mm adânc, 9,8 mm înalt, ~69,6 mm lung, min. 37 mm de la capăt, pas max. 300 mm).
- Domino: lungimea canalului 22 mm (tenon 8×22×40).

## 4.60.0 — 18 octombrie 2026

**Tipuri de îmbinare (D-84).** Pe fiecare corp, la „Tip îmbinare" (articolul `conn`), se alege cum se prind baza, tavanul și rafturile fixe de laterale; motorul de operații generează găurirea potrivită:
- **Minifix** (ca până acum), **Confirmat** (Ø7 prin fața laterală, pilot Ø5×50 în cantul piesei), **Tasel** 8×35 cu clei, **Lamelă** Lamello #20, **Festool Domino** 8×40.
- Operație nouă `slot` (canal dreptunghiular, pe față sau în cant): apare în fișa piesei, în tabel, în CSV și pe foaia A3; lamelă și Domino sunt centrate pe grosime, fără să treacă prin piesă.
- Fișa de montaj descrie pasul îmbinării alese.
- Cotele sunt de catalog, `verificat:false`.
- 10 chei noi în toate cele 7 limbi.

## 4.59.0 — 18 octombrie 2026

**Foaia A3 de fabricație (D-83, pasul 1).** Din fișa piesei, butonul „Foaie de fabricație A3" tipărește o foaie landscape cu cartuș (firmă, proiect, client, piesă, material, grosime, cantitate, cant, scară, dată, versiune):
- cotare în lanț de la muchie la axa găurii, cu pașii egali strânși în „n×pas" (sistemul de 32);
- fiecare gaură, canal și decupaj poartă o literă legată de tabelul de prelucrări (Ø, adâncime, față, cantitate) și de lista pozițiilor;
- detalii la scară mare pe grupurile de găuri, cotate de la muchia piesei;
- toate textele în limba din meniu (22 chei noi, în toate cele 7 limbi); trece prin `printOut()` ca orice document.

## 4.58.1 — 18 octombrie 2026

**„Camera în 3D" arată ca vizorul corpului.** Până acum camera era desenată în SVG, plat: pereți translucizi, fără lumină și fără umbre. Acum folosește același vizor WebGL ca la corp:

- umbre ale corpurilor pe podea, materialele reale ale corpurilor;
- **podea din plăci de 600 mm** (se vede scara camerei), cu poligonul real al pereților;
- **pereții dinspre cameră se subțiază**, deci vezi mereu interiorul, indiferent din ce parte te uiți; pereții nu mai aruncă umbră peste cameră;
- rotire și zoom cu degetul ca la corp; la închidere, canvasul, camera și umbra de contact revin cum erau în Constructor.
- Fără WebGL se păstrează desenul SVG de dinainte.

Teste: 5 verificări noi în `run.js`; `test:full` 635/635 cu golden 42/42, e2e 551/551.

---

## 4.58.0 — 18 octombrie 2026

**Releveu (D-82).** Idei luate de la Leica DISTO Plan, fără hardware:

- **Decalajul de închidere se spune cu cifră** („Decalaj 12 mm”) și, când o singură cotă îl explică, cu cauza probabilă: „Peretele 1 ar trebui să fie 3188 mm sau Peretele 3, 3200 mm”. Mai multe erori deodată nu primesc nicio explicație inventată.
- **Bară lipicioasă** cu conturul mic și decalajul, vizibilă cât tastezi pereții (planul mare rămânea la ~670 px mai sus pe telefon).
- **Perete de închidere calculat**, la cerere; mesajul spune că e calculat, nu măsurat, și că unghiul ultimului colț s-a recalculat.
- **Diagonale** între două colțuri, cu diferența față de plan; se desenează pe plan (roșu peste 10 mm).
- **Enter** trece de la lungime la unghi și la peretele următor; după ultimul perete, cu contur deschis, adaugă unul nou.
- **Obstacolele se văd pe plan**, la poziția lor pe perete.
- **Poze legate de punct:** pe fiecare perete, obstacol și înălțime; micșorate la 1280 px, în IndexedDB (nu în localStorage), în backup și în exportul JSON al proiectului. Nu se sincronizează prin Supabase.
- **Import DXF** al conturului camerei (ASCII; unități din `$INSUNITS`; arcele devin coarde, cu avertisment). DWG nu se citește: se cere export DXF.
- Chei noi în toate cele 7 limbi.

Teste: `survey.test.js` (21), 15 verificări noi în `run.js`; `test:full` 635/635 cu golden 42/42, e2e 546/546.

---

## 4.57.0 — 18 octombrie 2026

**Audit și îmbunătățiri de interfață.**

- **Coerența pe 3D.** În Studio 3D apare un buton roșu cu numărul problemelor când gabaritul sau un invariant pe rol nu se închide; la atingere, piesele nominalizate devin roșii.
- **Cote de lumină pe 3D.** Butonul „Cote" arată L × H × P și luminile libere dintre bază, rafturi și tavan, calculate din piesele fizice (`dimensionSpec`). Se ascund în vederea explodată și în fotografiile pentru documente.
- **Restul recuperabil pe planul de tăiere.** Zonele libere cu latura scurtă ≥ „Păstrează resturile de la" sunt conturate în verde, cu cota; sfrido rămâne hașurat.
- **Iconița de cant în lista de debitare**, aceeași ca pe etichete, lângă textul cantului.
- **Exportul din Rezumat, în trei grupe:** pentru client, debitare și furnizor, atelier și șantier.
- **Corp în afara echerului:** foaia de închidere spune acum că lățimea nu se verifică (avertisment, nu blocaj); adâncimea și înălțimea se verifică în continuare.
- **Piese înguste:** axa grosimii vine din rol, nu doar din cea mai scurtă extensie; o placă de 18 mm adâncă de 15 mm nu mai citea 15 drept grosime și nu mai pierdea găurile.
- **Stocarea:** un timeout la deschiderea IndexedDB nu mai oprește salvările toată sesiunea; după 3 timeouturi la rând se comportă ca înainte.
- **Aserțiuni:** `sp_top` și `top` intră în mediul aserțiunilor (D-72).
- **Cheile `EBP-` sunt ritirate (D-81).** Nicio cheie nu fusese vândută; validarea cu sare din client dispare, o licență `legacy` rămasă pe un dispozitiv nu mai dă Pro, `genkey.py` e șters. Pro rămâne pe Stripe, Play, `comp_…`, Founders și Lemon Squeezy.
- `computeHardware` fără setări citește pe cele din aplicație (cădea cu un articol necunoscut).
- Chei noi în toate cele 7 limbi: `vtCoh`, `vtDims`, `nestKeep`, `nestWaste`, `expClient`, `expShop`, `expSite`; avertismentul „în afara echerului" în `AU_I18N`.

**Rămâne deschis (nemodificat):** fundul sertarelor metalice cu 4 mm sub fața bazei (D-78 punctul 4); mesajele de la cote absolute rămân în română în toate limbile.

Teste: `test:full` 614/614 cu golden 42/42, `run.js` 533/533.

---

## 4.56.1 — 13 octombrie 2026

**Limba din linkul site-ului vine și în aplicația deja folosită.** Cine deschidea aplicația din `/es/`, `/de/`, `/pl/` (sau orice pagină de limbă a site-ului) și avea deja date salvate pe dispozitiv rămânea în limba veche: `?lang=` era citit numai la prima pornire. Acum un `?lang=` valid din link are prioritate și se reține ca alegere (`langChosen`). Fără `?lang=` rămâne limba aleasă.

Notă: aplicația se actualizează „cache-first” (fiecare versiune nouă se instalează la prima deschidere și se vede la a doua). Pe un dispozitiv care a deschis aplicația înainte de 4.56.0, prima deschidere după lansare arată încă versiunea veche, fără `de`, `pl`, `es`; a doua deschidere (sau «Verifică actualizări» din Setări) aduce versiunea nouă.

Teste: `run.js` — „Lingua dal link del sito” (3 verificări).

---

## 4.56.0 — 13 octombrie 2026

**Poloneză și spaniolă în aplicație.** A șasea și a șaptea limbă a interfeței, după ro, it, en, fr, de: tot ce se vede pe ecran și în documente (listă de debitare, fișă de montaj, distinta PDF, ofertă, mod Client, Order Rail) apare în limba aleasă din Setări → Limbă. Prima pornire alege `pl` sau `es` singură dacă browserul o cere (`es-MX` și alte variante regionale intră pe `es`).

- Aceleași chei în șapte limbi: `I18N` (975), `SURVEY_I18N`, `AUTH_I18N`, `AI_I18N`, `EL_I18N`, `ACC_I18N`, `AU_I18N`, `order-rail/i18n.js`, numele feroneriei, ale sistemelor de sertar și ale materialelor din catalog.
- Numerele se formatează `pl-PL` / `es-ES`; dictarea vocală la fel; asistentul AI primește poloneza și spaniola ca limbi de intrare.
- Site: `/pl/` și `/es/` cu capturi și documente reale în limba lor, `hreflang`, sitemap, redirect `?lang=`, Edge Function (`pl`, `es`). Pagina de caz are textul tradus, dar capturile din proiectul real rămân în engleză (ca la germană).
- Nimic din geometrie nu se schimbă.
- Terminologia de tâmplărie merită citită de un vorbitor nativ înainte de promovare; paginile juridice (`privacy`, `termeni`, `rambursare`) nu au încă secțiuni în `de`, `pl`, `es`.

---

## 4.55.0 — 13 octombrie 2026

**Germană în aplicație.** A cincea limbă a interfeței, după ro, it, en, fr: tot ce se vede pe ecran și în documente (listă de debitare, fișă de montaj, distinta PDF, ofertă, mod Client, Order Rail) apare în limba aleasă din Setări → Limbă. Prima pornire alege germana singură dacă browserul o cere (`de`, `de-AT`, `de-CH`).

- Dicționarele `I18N` (975 chei), `SURVEY_I18N`, `AUTH_I18N`, `AI_I18N`, `EL_I18N`, `ACC_I18N`, mesajele verificărilor de coerență (`AU_I18N`) și textele paginilor de atelier (`order-rail/i18n.js`) au aceleași chei în cinci limbi. Numele feroneriei, ale sistemelor de sertar și ale materialelor din catalog au varianta germană (`de`).
- Numerele și monedele se formatează `de-DE` (virgulă zecimală, punct la mii). Dictarea vocală folosește `de-DE`; asistentul AI primește germana ca limbă de intrare.
- Nimic din geometrie nu se schimbă: cotele, piesele și golden-urile sunt identice.
- Terminologia (Korpus, Seitenwand, Einlegeboden, Topfband, Zuschnittliste, Umleimer/Kante…) a fost aleasă din meseria de tâmplărie; **merită citită de un tâmplar vorbitor nativ înainte de promovare în DE/AT/CH.**

---

## Server — 12 octombrie 2026

- `/api/pro`: codurile Pro gratuite (`comp_…`) se citesc și din `PRO_COMP_CODES_2`, pe lângă `PRO_COMP_CODES`. Se pot adăuga coduri fără a rescrie valoarea secretă veche. Fără schimbări în aplicație (fără `APP_VER`).

---

## 4.54.0 — 12 octombrie 2026

**Audit: erori de calcul și de randare, comenzi mai clare.** Găsite cu un fuzz nou (`test/fuzz.js`: configurații aleatoare pe toate tipologiile, cu verificarea închiderii, a invarianților, a găuririi și a coliziunilor 3D între piese) și cu o trecere vizuală pe telefon.

Corectate:
- **Spate în două bucăți (plăci late, ≥ ~2150 mm cu despărțitori):** suma bucăților dădea +1 mm (două jumătăți de 1099,5 → 1100 + 1100). Acum fiecare lungime e diferența dintre două cote rotunjite; închiderea e la 0 mm. Era cazul în ~1 din 3 combinații lată + despărțitori.
- **Sertarele interioare (în spatele ușilor) intrau până la 17 mm în baza corpului** (frontalul pornea de la marginea corpului, nu de la fața bazei). Acum stau pe baza. Cotele pieselor nu se schimbă, doar poziția pe înălțime.
- **Rafturi + sertare fără secțiuni marcate** (regula veche: „Sertare/secț.” pune sertare în toate secțiunile): rafturile treceau prin sertare. Acum pornesc deasupra sertarelor. Se schimbă cotele `ys` ale rafturilor la presetul Dulap (și la Cabina/Dressing); golden-urile 01, 07, 26, 27 actualizate (vezi mai jos).
- **Uși scurte (sub ~280 mm):** cele două cupe de balama cădeau la 9 mm una de alta (arretramento 100 pe o ușă de 209). Acum ≥ 80 mm între ele (nu mai aproape de 40 mm de capete); ușile normale rămân identice.
- **Traverse de 100 mm (U.3):** două excentrice Minifix puse în același loc la fiecare capăt. Acum o singură fixare la mijloc când nu încap două la distanță.
- **Invariantul I5 pe sertare metalice late** (LEGRABOX/TANDEMBOX/Matrix): citea spatele sertarului ca adâncime și dădea alarmă falsă pe orice sertar mai lat de ~535 mm.
- **Tooltip și nume accesibil** ale butoanelor din antet (Cont, Setări, Client) în limba aplicației (erau doar în italiană).
- **Comenzi:** butonul „Generează lista” rămâne lipit deasupra barei de jos pe telefon și tabletă (stătea la capătul formularului); butonul AI se numește „Generează cu AI”, ca să nu semene cu cel principal.

Rămas deschis (nu e schimbat, are nevoie de o cifră verificată): la sistemele metalice (TANDEMBOX, LEGRABOX, Matrix) fundul cutiei coboară cu 4 mm sub fața bazei (`lift` 13 mm, marcat „de verificat”): fie frontalul pornește mai sus, fie `lift` e mai mare.

Teste: `auditfixes.test.js` (10), `test:all` 593/593, golden 42/42 (01, 07, 26, 27: doar `ys` ale rafturilor).
`APP_VER` 4.54.0, `CORE_REV` 4.54.0, `SW_CACHE`/`CACHE` → `ebanist-v113`.

## 4.53.0 — 11 octombrie 2026

**Catalog propriu de feronerie și alegere pe corp (ROADMAP U.2).** Cerut de G. Roscigno.

- **Setări → Catalog:** la fiecare categorie, „＋ Adaugă articol” (marcă, nume, cod, preț). Articolele proprii stau în setări (`hwAdd`), ca datele materialelor, și apar în aceleași liste ca cele Blum/Häfele; se pot șterge.
- **Constructor → Feronerie corp:** pentru fiecare categorie (balamale, mânere, push, glisiere, suporți, picioare, îmbinări, anti-curbare) poți alege alt articol decât cel din catalog, numai pentru corpul respectiv.
- **Un singur calcul:** devizul are câte un rând pe articol, cu prețul lui; lista de feronerie din fișa de montaj și textele de montaj folosesc articolul corpului. Fără alegere, nimic nu se schimbă.
- Găurirea rămâne pe `HW_DRILL` (cotele per articol vin cu 2B.4).
- Teste: `test:all` 583/583, golden 42/42, e2e 509/509.
- `APP_VER` 4.53.0, `SW_CACHE`/`CACHE` → `ebanist-v112`. Android: fără `.aab`.

## 4.52.0 — 11 octombrie 2026

**Profil anti-curbare pe uși înalte (ROADMAP U.6).** Cerut de G. Roscigno: ușile înalte se curbează și se montează raddrizzanti tip Würth.

- Constructor → **Profil anti-curbare**: *Niciunul* (implicit), *Auto* (uși de la 1800 mm în sus) sau *Pe toate ușile*. Proiectele existente nu se schimbă.
- Profilul iese ca **accesoriu** în distinctă (câte unul pe ușă) și în deviz, în categoria nouă *Profil anti-curbare* din catalogul de feronerie (Würth / generic; prețuri de verificat).
- În **găurire**, ușa primește un canal pe fața interioară, pe înălțime, lângă marginea liberă (opusă balamalelor). Cotele canalului sunt date nevalidate (`verificat:false`) până la un profil real.
- Teste: `antiwarp.test.js` (11) și verificări în e2e. `test:all` 583/583.
- `APP_VER` 4.52.0, `SW_CACHE`/`CACHE` → `ebanist-v111`. Android: fără `.aab`.

## 4.51.0 — 11 octombrie 2026

**Până la 8 uși și 8 despărțitori în formular (ROADMAP U.5).** Cerut de G. Roscigno: un dulap de 3 m are 6 uși. Formularul tăia la 4 (`Math.min(4,…)`); prin asistentul AI nu exista limită.

- `Ante` și `Tramezzi` merg acum până la **8** (9 secțiuni). Limita e o constantă, `MAX_DOORS` / `MAX_TRAM`, folosită de formular, de cfg, de butoanele pentru partea balamalelor (U.1) și de asistentul AI (câmpurile de secțiune au acum până la 9 intrări).
- **Balamale implicite pe perechi, peste 4 uși:** prima stânga, a doua dreapta, a treia stânga… Cu secțiunile aliniate pe perechi (6 uși, 2 despărțitori), fiecare placă de balama are un panou alături, fără avertismentul `opsNoHingePanel`. **Până la 4 uși regula veche rămâne** (proiectele salvate nu se schimbă, D-39). O ușă aleasă cu mâna (U.1) rămâne cum ai ales-o.
- Planul camerei desenează deschiderea ușii din partea scrisă a balamalei, nu din poziția ei față de corp (valabil și pentru U.1).
- **Uși foarte înguste:** sub 150 mm se generează, dar apare un avertisment („reduce numărul de uși sau lărgește corpul”).
- Verificat: 3D, feronerie (cerniere pe toate ușile), fișa de montaj, închiderea la 0 mm și invarianții la 5, 6 și 8 uși.
- Teste: `doors8.test.js` (11) și 8 verificări în e2e. `test:full` 572/572 + golden 42/42, e2e 495/495.
- `APP_VER` 4.51.0, `SW_CACHE`/`CACHE` → `ebanist-v110`. Android: fără `.aab`.

## 4.50.0 — 11 octombrie 2026

**Gola: profil de aluminiu în loc de mâner (ROADMAP U.7, D-75).** Cerut de G. Roscigno. Până acum un profil gola ales din catalog doar scotea găurile de mâner, dar frontalele rămâneau pe înălțimea întreagă și profilul se număra cu bucata.

- Constructor → *Apertura* → **Gola (profil)**, cu două cote ale profilului: **gola sus** (implicit 40 mm) și **rostul C** (implicit 60 mm). Sunt cotele profilului pe care îl cumperi, nu valori de catalog verificat: se scriu în formular.
- **Frontalele se scurtează.** Sus, profilul L ia locul jocului (`gap_sup` devine înălțimea lui, în `deriveCarcass`, deci ușile, regulile de date și fișa de montaj rămân coerente). Între două sertare suprapuse rămâne rostul C, exact. Peste un rând de sertare, ușa începe la rostul C.
- **Profilele sunt rânduri de accesorii** în distinctă („Profilo gola L”: lățimea corpului, unul; „Profilo gola C”: lățimea frontalului, câte unul în fiecare rost), nu panouri: nu intră în gabarit și nu se taie din placă. În **deviz la metru** (0,8 m, 1,59 m…), cu preț pe metru, două categorii noi în catalogul de feronerie (preț de pornire de verificat). Fișa de montaj le tipărește în metri.
- **Decupare în laterale** la fiecare profil C: 60 înălțime × 20 adâncime pe muchia din față, în `scasso`, după primul grup de sertare. Corpul rămâne închis la 0 mm (D-43).
- Fără mâner și fără push: niciun mâner în deviz, nicio gaură de mâner, ușile și frontalele poartă „gola” în nume. Se vede și în 3D (profilele sunt desenate).
- Asistentul AI: `handles:"gola"`, `golaH`, `golaC`.
- **Rămâne:** gola ca rol propriu din PAL (acum numai aluminiu); decuparea în despărțitorii dintre secțiuni; profil în blocurile `drawerBlocks` numără C-urile, dar nu desenează decuparea.
- Teste: `gola.test.js` (15) și 8 verificări în e2e. `test:full` 561/561 + golden 42/42, e2e 487/487.
- **Traduceri:** 4 teste noi în e2e verifică că `I18N` (958 chei), `SURVEY_I18N` (117), `AI_I18N` (52) și `EL_I18N` (61) au aceleași chei în RO/IT/EN/FR. O funcție nouă fără textul ei într-o limbă pică testul, nu apare la utilizator.
- `APP_VER` 4.50.0, `SW_CACHE`/`CACHE` → `ebanist-v109`, `CORE_REV` 4.50.0. Android: fără `.aab`.

## 4.49.0 — 11 octombrie 2026

**Sertare pe o coloană la cotă și editor manual de cote (ROADMAP U.4).** Cerut de G. Roscigno: un dulap de 2700 cu 900 uși / 450 sertare / 450 rafturi / 900 uși, dintr-un singur corp, nu din mai multe. (U.11, numărul de sertare pe secțiune, era deja livrat în 4.41.0.)

- **`drawerBlocks`:** o coloană de sertare ÎN coloana a `col`-a a corpului, între două cote: `{col, yStart, yEnd, n | heights, nl, inner}`. Coloana se numără de la stânga printre setti-urile care taie acea înălțime. Până acum sertarele nu se combinau cu partițiile la cote absolute (eroare declarată).
- Înălțimile, adâncimea și lățimea ies din **același `drawerPlan`** ca la secțiuni; cutia sertarului și frontalul folosesc aceeași funcție (`drawBoxAt`), deci 3D, distinctă, glisiere în deviz și fișă de montaj le citesc fără cod paralel. Frontalul la vedere pleacă de la fianc (cu luciul vizibil) sau de la mijlocul setto-ului, cu rostul de 3 mm.
- **Ce nu are loc oprește generarea cu motivul:** un raft care trece prin zonă, un setto care se oprește în ea, zona în afara luminii interioare, coloană inexistentă la acea înălțime, ușă peste sertare, două blocuri suprapuse, număr sau înălțimi greșite. Sertarele nu schimbă închiderea gabaritului (D-43), care rămâne la 0 mm.
- **Editor manual: Constructor → „Cote la cotă”.** Setti, rafturi, uși (cu partea balamalelor), sertare pe blocuri și decupaje, scrise de mână, fără asistentul AI. Aceleași chei ca patch-ul AI, același `validateLayout`: o cotă care nu are loc apare sub listă, cu coloanele scrise ca la tâmplar (`80 + 19 + 2582 + 19 = 2700`), nu la „Generează”. Primul element oprește secțiunile egale (tram, sertare/secțiune → 0). Un raft nou stă pe „stânga” când există un setto.
- **Asistentul AI** scrie și el `drawerBlocks` („2700: uși jos, sertare la mijloc, rafturi, uși sus”).
- Proiectele vechi: aceeași distinctă (golden 42/42). Mesajul „sertarele nu se combină cu partiții” trimite acum la `drawerBlocks`.
- Teste: `drawerblocks.test.js` (23) și 12 verificări în e2e (formular, editor, distinctă, feronerie, fișă de montaj). `test:full` 546/546 + golden 42/42, e2e 475/475.
- `APP_VER` 4.49.0, `SW_CACHE`/`CACHE` → `ebanist-v108`, `CORE_REV` 4.49.0. Android: fără `.aab`.

## 4.48.0 — 11 octombrie 2026

**Blatul peste compoziție, cu îmbinare dreaptă la colț și decupaje (ROADMAP U.8, D-73).** Cerut de G. Roscigno, care până acum punea o piesă liberă cât bucătăria ca să-i iasă devizul.

- **Releveu → cardul „Blat”** (apare când există pereți și corpuri așezate). „Adaugă blat” ia corpurile așezate jos pe pereți; poți scoate sau adăuga corpuri. Alegi materialul blatului (grosimea vine din el, D-41) și depășirea în față (20 mm) și la capetele libere.
- Fiecare perete are **piesa lui** (`type:"blat"`, un modul ca oricare): lungimea din corpurile de pe perete, adâncimea din cel mai ieșit front plus depășirea, stă pe cel mai înalt corp. Intră în plan, în camera 3D, în distinctă și în deviz, la prețul materialului.
- **Colț: îmbinare dreaptă, cap la cap.** O piesă trece până în colț, cealaltă se oprește în muchia ei din față; alegi tu care trece, per colț. Cantul se pune în față și la capetele libere, nu pe îmbinare. Merge cu până la 8 pereți consecutivi (L, U) și numai la colț de 90°.
- **Locașurile la freză** pentru șuruburile de îmbinare, **pe dedesubt, în ambele piese**, pe aceeași linie. Sunt găuri Ø35 în fișa piesei și în CSV. **Cotele lor sunt nevalidate** (`verificat:false`, ca `HW_DRILL`): se verifică pe dima și pe șurubul folosit înainte să meargă în mașină.
- **Decupaje** (chiuvetă 780×480, plită 560×490, altul), cu rază la colțuri, la cotă: centrul pe perete, distanța din față, lățime, adâncime, rază. Sunt operații „freză” prin placă în fișa piesei (cu CSV) și apar în distinctă ca decupaje cu rază. În 3D, placa e găurită. Stau în margini (30 mm) și nu se suprapun.
- **Nu se recalculează singur.** Dacă mut un corp, cardul spune „nu mai corespunde corpurilor: recalculează”, iar piesele rămân cum erau până apeși „Calculează”.
- Avertismente: corpuri la înălțimi diferite, corp care iese din blat, colț fără corp dedesubt, decupaj peste un locaș, piesă mai mare decât placa materialului (formatul se setează în catalog).
- Un blat nu se deschide în constructor, ci doar din Releveu.
- Rol nou `blat` în motor și în ops, `ebanist-worktop.js` (funcție pură, testabilă), `CORE_REV` 4.48.0.
- **Rămâne:** îmbinare la 45° și blat pe pereți în unghi; blat peste pereți neconsecutivi; locașurile oblonge ale dimei (acum rotunde); blat din mai multe plăci pe un perete lung (acum o singură piesă, cu avertisment dacă depășește placa).
- Teste: `worktop.test.js` (29) și 14 verificări în e2e. `test:full` 523/523 + golden 42/42, e2e 463/463.
- Testul de migrare din e2e era un race (prima pagină își scria starea în IndexedDB înainte de al doilea `goto`; pica la ~jumătate din rulări pe mașini încărcate, și pe codul de dinainte). Seed-ul se scrie acum înainte de pornirea aplicației.
- `APP_VER` 4.48.0, `SW_CACHE`/`CACHE` → `ebanist-v107`. Android: fără `.aab`.

## 4.47.0 — 11 octombrie 2026

**Corp fără tavan: plin, două traverse sau nimic (ROADMAP U.3, D-72).** Cerut de G. Roscigno pentru corpurile de sub chiuvetă și de sub plită, care n-au tavan.

- Constructor → *Frontali e appoggio* → **Chiusura in alto**: *Cielo pieno* (implicit, ca până acum), *Due traverse* sau *Nessuna*. Cu traverse apare lățimea unei traverse (implicit 100 mm, între 30 și 400). Nu apare la birou, masă, pat, rotund, racordat.
- **Două traverse:** o linie în distinctă, „Traversa cielo”, 2 buc., față și spate, lungimea între laterale, același material și **aceeași grosime ca tavanul** (rolul „cielo”, D-41). Baza iese separat. Înălțimea interioară rămâne aceeași.
- **Fără tavan:** nicio piesă sus, laterale libere. Înălțimea interioară crește cu grosimea tavanului (582 → 601 mm pe corpul de test), iar spatele în canal intră numai jos și urcă până la marginea laterale.
- Tot motorul vine dintr-un loc: `deriveCarcass()` primește `top` și `top_rail_W`; închiderea (D-43), invarianții și cotele absolute citesc grosimea de sus din `topSp()`. Închiderea are un lanț nou pentru traverse (lungime + 2 laterale = lățimea corpului) și cade dacă o traversă e tăiată prea scurtă.
- **Găurire:** traversele se prind de ambele laterale cu minifix, iar tramezul urcă și se prinde de **amândouă** traversele. Fără tavan, semnul de „sub tavan” nu mai cade fals pe marginea laturii.
- **Fișa de montaj** are pașii ei pentru traverse („bază și cele două traverse”) și pentru corpul deschis sus; nu mai pomenește un tavan care nu există.
- **Asistentul AI** înțelege „fără tavan”, „cu două traverse” (`top`, `topRailW`).
- **Perete în unghi:** traversele nu se pot face (două traverse drepte nu urmează un perete oblic): tavanul rămâne întreg și apare un avertisment. „Fără tavan” merge și acolo.
- O traversă sub 30 mm sau două traverse care umplu adâncimea opresc generarea cu motivul, nu o ascund.
- **Proiectele vechi nu se schimbă (D-39):** fără `top`, aceeași distinctă. Golden 42/42 neatinse.
- Teste: `top.test.js` (23) și 12 verificări în e2e (formular, distinctă, fișa de montaj). `test:full` 494/494 + golden 42/42, e2e 449/449.
- `APP_VER` 4.47.0, `SW_CACHE`/`CACHE` → `ebanist-v106`, `CORE_REV` 4.47.0. Aplicația Android o primește fără `.aab`.

## 4.46.0 — 11 octombrie 2026

**Partea balamalelor, aleasă pe fiecare ușă din formular (ROADMAP U.1).** Cerut de G. Roscigno. Până acum partea o hotăra o regulă fixă (o ușă singură pe stânga, perechile stânga/dreapta); alegerea exista numai prin asistentul AI (`fronts[].hinge`).

- Constructor → *Frontali e appoggio* → **Lato cerniere**: câte un buton pe ușă, de la stânga. Un tap = stânga, două = dreapta, trei = înapoi la „auto”. Ușile din sticlă o au și ele. Nu apare la uși glisante, uși curbe, mese, paturi, rotunde.
- Alegerea ajunge în găurire (cupa de ⌀35 pe marginea aleasă, placa pe flancul de lângă ea), la mâner și în 3D, care deschide ușa de acolo. Se salvează în proiect (`cfg.doorHinge`).
- **Proiectele vechi nu se schimbă (D-39):** fără alegere, regula de până acum. Distinta e aceeași, rând cu rând, cu sau fără alegere.
- **Cerniere una spre alta, la mijloc, fără despărțitor:** placa n-are pe ce să se fixeze. Formularul avertizează (⚠ sub butoane), iar găurirea nu mai pune placa pe flancul de la capătul corpului. Înainte, o pereche inversată fără despărțitor (și la `fronts`) găurea placa pe flancul opus, la 450 mm de ușă, fără nicio avertizare. Acum ușa rămâne fără placă și ops scoate avertismentul `opsNoHingePanel`. Cu despărțitor la mijloc, placa e pe despărțitor, ca până acum.
- Traduceri RO / IT / EN / FR.
- Teste: `doorhinge.test.js` (11) și 11 verificări în e2e. `test:full` 471/471 + golden 42/42, e2e 438/438. Verificat în Chromium pe formularul real.
- `APP_VER` 4.46.0, `SW_CACHE`/`CACHE` → `ebanist-v105`. Aplicația Android o primește fără `.aab` (încarcă web-ul).

## Android 1.3.0 (versionCode 6) — 11 octombrie 2026 · `.aab` de construit și urcat

**Aplicația Android trece pe `ebanist.com` (ROADMAP L.10, D-71).** Până acum încărca `whimsical-wisp-61cbbf.netlify.app`, deci a doua adresă trebuia ținută cu tot cu variabilele ei din Netlify.

- `MainActivity.HOST` = `ebanist.com`. Linkurile `/app` și `/a/<atelier>` deschid aplicația pe ambele adrese (`assetlinks.json` e servit pe amândouă, verificat live). Un link spre adresa veche se deschide pe ebanist.com.
- **Proiectele nu se pierd la actualizare.** Pentru WebView, cele două adrese sunt origini diferite: localStorage (`tagliapro`, cheia AI, sesiunea Supabase) și IndexedDB `ebanist` (starea, licența, `device`, backup-urile automate) ar fi rămas pe cea veche, iar aplicația ar fi pornit goală. La prima pornire după actualizare, `/android-migrate.html` le citește pe adresa veche și le scrie pe ebanist.com, **numai cheile care lipsesc**. Nimic nu se suprascrie și nimic nu se șterge. Copia rămâne pe adresa veche și în `files/origin-backup.json`.
- Mutarea are trei încercări la pornire, iar o pornire fără semnal nu se numără. O pagină care nu răspunde e oprită după 45 s. O instalare nouă sare peste mutare.
- `whimsical-wisp` **rămâne publicat**: îl încarcă telefoanele neactualizate și servește pagina de mutare. Tot de aceea rămâne `pro-proxy.js`.
- Founders pe Play (L.11) nu intră (D-70).
- Teste: `android-migrate.test.js` (3, Chromium: două origini simulate, emoji pe granița bucăților, chei existente păstrate, nicio bază goală creată). `test:full` 460/460 + golden 42/42, e2e 427/427. `gradle assembleDebug` trece.

## Android pe versiunea web curentă — 10 octombrie 2026

**Ebanist e în producție pe Google Play** (1.2.1, versionCode 5, publicată 10.10). `netlify/android-hold` șters (1c4391c, D-67): proiectul Android (whimsical-wisp) publică din nou, deploy-ul din 10.10 06:22 UTC servește 4.45.1. Intră în aplicație: sertare pe secțiune (4.41.0, U.11), raftul extractibil (4.42.x, U.12), înălțimea și adâncimea sertarelor pe secțiune (4.43.0–4.44.x, U.13), cota de tăiere minus cantul (4.45.0, D-69), materialul fără preț în deviz (4.45.1). Fără `.aab` nou: aplicația încarcă web-ul. Plata pe Android rămâne numai Google Play (D-54) — `billing.js`, `ebanist-license.js` neschimbate din 4.40.8. `test:full` 460/460 + golden 42/42.

## 4.45.1 — 10 octombrie 2026

**Un material fără preț nu mai costă 0 € în deviz.** Cele 17 materiale Centro Legno au `prezzo_mq: null`, iar aplicația îl transforma în 0 €/m². Corpul și fronturile implicite ale unui proiect nou sunt „Bianco”, deci devizul pe setările implicite ieșea fără panouri: la dulapul de test 1160×2500×600, 47,95 € în loc de 517,03 € la panouri.

- Materialul fără preț în Catalog primește **prețul general pe m²** din Setări → Prețuri și apare în Riepilogo cu „⚠ prezzo da impostare”.
- **PDF preventivo** cere confirmare înainte de tipărire, cu numele materialelor fără preț și prețul folosit.
- Un preț scris de utilizator în Catalog (chiar și 0) are prioritate, ca înainte.
- Prețurile reale ale celor 17 materiale nu sunt încă în catalog. Se completează din lista Centro Legno, fără valori inventate.
- Teste: `price-missing.test.js` (4). `test:full` 460/460 + golden 42/42, e2e 427/427. Verificat în Chromium: Riepilogo și confirmarea pentru oferta PDF.
- `APP_VER` 4.45.1, `SW_CACHE`/`CACHE` → `ebanist-v104`. Android rămâne pe 4.40.8.

## 4.45.0 — 9 octombrie 2026

**Cota de tăiere minus cantul, ca opțiune (D-69). Numai pe web, aplicația Android rămâne pe 4.40.8.** Cerut pentru meseriașii care taie la cota fără cant, ca în aplicațiile de debitare (CutList Optimizer, SketchCut).

- Setări → Panou standard: **„Cota de tăiere minus cantul”**, Da/Nu, implicit Nu. Grosimea cantului e cea din Prețuri („Grosime cant”).
- Activată: cota de tăiere = cota finită minus grosimea cantului pe fiecare latură cu cant. „L” scade din lățime, „C” din lungime. Rotunjirea la 0,1 mm se face o singură dată. 700×300 cu 2L+2C și cant de 2 mm → 696×296.
- **Distinta rămâne pe cota finită.** Cota de tăiere se **adaugă** lângă ea: în listă (✂ sub cote), în PDF (coloana „✂ Tăiere” și nota din subsol) și în CSV (trei coloane la final, deci importul nu se schimbă). Planul de tăiere așază piesele la cota de tăiere și o scrie pe piesă.
- Piesele cu unghiuri sau curbe și accesoriile rămân pe cota finită.
- Motorul nu se schimbă: aceeași distintă, cu opțiunea activată sau nu (test).
- Limita v1: o singură grosime de cant pe proiect. Combinația 2 mm pe fronturi și 0,4 mm în interior nu se poate încă.
- Teste: `edgecomp.test.js` (6). `test:full` 456/456 + golden 42/42, e2e 427/427. Verificat în Chromium: setări, listă, PDF, CSV și planul de tăiere.
- `SW_CACHE`/`CACHE` → `ebanist-v103`.

## 4.44.3 — 8 octombrie 2026

**„Aggiungi pezzo”: câmpul Materiale arată toată lista.** Feedback pe video, pe PC: cu „Pannello HDF 5mm” deja în câmp, săgeata deschidea o listă cu o singură voce și nu se putea alege alt material.

- La click în câmp, textul trece în placeholder și lista se deschide întreagă; ieși fără să alegi → revine valoarea de dinainte. La fel la „Rif. Modulo” și „Elemento”.
- Lista de materiale conține, după cele din proiect, tot catalogul vizibil (listinoul activ primul), nu doar materialele deja folosite.

## 4.44.2 — 7 octombrie 2026

**Mai puține înălțimi decât sertare: cele scrise sunt sus, restul umple spațiul.** Feedback de la testerul IT, pe video. Într-o secțiune cu 4 sertare a scris „200” și i-a rămas un singur sertar. A găsit singur ocolișul „200+200+200+200”, dar „un tâmplar obișnuit n-ar ghici”.

- Numărul de sertare rămâne cel din câmp (sau „Cassetti/sez.”). Înălțimile scrise sunt ale sertarelor de sus, de sus în jos. Sertarele rămase se pun dedesubt și își împart spațiul rămas din zonă, cu „Uguali”, sau iau înălțimea fixă, cu „Fisse”. Dacă sunt mai multe înălțimi decât sertare, crește numărul. Câmpul de număr nu se mai dezactivează.
- „200” pe 4 sertare, zonă 640 → 200 / 142 / 142 / 142, fiecare cutie urmând frontul ei.
- Textul de ajutor și asistentul AI spun regula nouă.
- Teste: `drawerh.test.js` +4. `test:full` 450/450 + golden 42/42, e2e 427/427. Verificat în Chromium pe cazul din video.
- `SW_CACHE`/`CACHE` → `ebanist-v101`.

## 4.44.1 — 7 octombrie 2026

**Lateralele LEGRABOX intră în catalog și în deviz.** Până acum, un sertar LEGRABOX intra în deviz numai cu glisiera MOVENTO. Lateralele metalice se cumpără separat și lipseau din preț.

- Catalog: categorie nouă, „Sponde cassetto metalliche (cp.)” (`HWDB.zarga`). Primul articol: Blum LEGRABOX pure, laterale stânga/dreapta, per. Codul real se formează din 770, înălțime (N/M/K/C/F), NL și 2S, de exemplu 770M5002S. Prețul de pornire e 31 € pe pereche, după SFS (CHF 28,85 net, M NL 300). Articolul e marcat `chk:1`: prețul se corectează în Catalog după furnizorul tău.
- Deviz: `DRAWSYS.legrabox.lat` leagă sistemul de lateralele lui. Se numără o pereche pe sertar (și pe tava extractibilă LEGRABOX), numai la corpurile LEGRABOX. Fișa de montaj are rândul ei la corpul respectiv.
- TANDEMBOX nu are încă lateralele în catalog: n-am găsit un preț european de referință. Matrix Box e set complet.
- `test:full` 446/446 + golden 42/42, e2e 427/427. Verificat în Chromium: trei corpuri (lemn / Matrix / Legrabox) → TANDEM 51 + Matrix 66 + MOVENTO 75 + laterale LEGRABOX 93 €.
- `SW_CACHE`/`CACHE` → `ebanist-v100`.

## 4.44.0 — 7 octombrie 2026

**Adâncimea sertarului, aleasă pe fiecare secțiune** (U.13, a doua parte).

- Formular: în „Cassetti per sezione”, lângă înălțimi, fiecare secțiune are un câmp „NL” (lungimea nominală a glisierei, adică adâncimea sertarului). Gol = cea mai lungă care încape, ca înainte. Se salvează ca `cfg.secDrawerNL`.
- Motor: `drawerPlan(g.nl)` alege cea mai lungă lungime din listă care nu depășește valoarea cerută. Dacă valoarea nu e în listă sau nu încape, apare avertismentul `wDrawNL` („NL 420 … uso NL 400”). Cutia, fundul, 3D-ul și găurirea glisierei urmează NL-ul ales.
- Asistentul AI știe de `secDrawerNL`.
- Un proiect fără `secDrawerNL` dă aceeași distintă (testat).
- Teste: `test/drawerh.test.js` +5. `test:full` 446/446 + golden 42/42, e2e 427/427. Verificat în Chromium: NL 420 → 400 cu avertisment, secțiunea 2 rămâne pe automat (550).
- `SW_CACHE`/`CACHE` → `ebanist-v99`.

## 4.43.0 — 7 octombrie 2026

**Înălțimea fiecărui sertar, scrisă de mână** (ROADMAP U.13). Cerut de testerul IT: un mobilier înalt de 80 cm, cu două sertare de mărimi diferite în aceeași secțiune.

- Formular: în „Cassetti per sezione”, fiecare secțiune are un câmp de înălțimi, de sus în jos, de exemplu „200 / 450”. Câmpul apare și la un corp cu o singură secțiune. Când e completat, numărul de sertare al secțiunii vine din el, iar câmpul de număr se dezactivează. Se salvează ca `cfg.secDrawerH` (listă pe secțiune, de sus în jos).
- Motor: `drawerPlan` primește înălțimile (`g.hs`) și nu le mai împarte din zonă. Dacă nu încap în front, apare avertismentul `wDrawOver`. **Fiecare cutie urmează frontul ei**: la lemn, front − 45; la metal, înălțimea cea mai mare din listă care încape. Asta se aplică numai înălțimilor scrise de mână; „Uguali”, „Fisse” și „cucina” rămân ca înainte.
- Distinta: un rând pe sertar, apoi se adună rândurile cu aceleași cote. Când fronturile sunt egale, iese rândul unic de înainte. Linia de informație și fișa de montaj scriu cutia fiecărui sertar („cassa 530×155/405×550”). Asistentul AI știe de `secDrawerH`.
- Un proiect fără `secDrawerH` dă aceeași distintă (testat).
- Teste noi: `test/drawerh.test.js` (10). `test:full` 441/441 + golden 42/42, e2e 427/427. Verificat în Chromium: 1200 × 800, secțiunea 1 cu „200 / 450”, secțiunea 2 cu sertare egale (317 / 317).
- `SW_CACHE`/`CACHE` → `ebanist-v98`.

## 4.42.2 — 7 octombrie 2026

**Glisierele în deviz, la prețul sistemului fiecărui corp.** Până acum devizul punea la toate glisierele articolul ales în Catalog, inclusiv la sertarele metalice.

- `guidaIdFor(cfg)`: cutia de lemn folosește glisiera din Catalog; un sistem metalic își aduce articolul lui (LEGRABOX → MOVENTO, TANDEMBOX → TANDEM, Matrix Box → set Matrix Box P).
- `computeHardware()` numără glisierele pe articol: un rând pentru fiecare articol, cu prețul lui (inclusiv prețul corectat de utilizator în Catalog). Fișa de montaj, tabelul de feronerie al fiecărui corp și pașii de montaj scriu articolul corpului respectiv.
- Un proiect numai cu sertare de lemn are același deviz ca înainte. Proiectele cu LEGRABOX sau TANDEMBOX își schimbă prețul la glisiere: se trece de la articolul din catalog la cel al sistemului.
- Rămâne: lateralele metalice LEGRABOX/TANDEMBOX nu sunt în catalog și nu intră în deviz. Matrix Box e set complet.
- `run.js`: suma pe categorie adună rândurile; testul `ignore-build` știe de `android-hold` (D-67). Testul căzuse din 4.41.0. E2E 427/427, `test:full` 431/431 + golden 42/42. Verificat în Chromium cu trei corpuri (lemn / Matrix / Legrabox): trei rânduri, 51 + 66 + 75 €.
- `SW_CACHE`/`CACHE` → `ebanist-v97`.

## 4.42.1 — 7 octombrie 2026

**Glisierele din catalog, vizibile în Genera, și Häfele Matrix Box P ca sistem de sertar.** Bug raportat de testerul IT pe video: Setări → Catalog are 5 glisiere, dar „Sistema cassetto” arăta doar Legno / Legrabox / Tandembox / Solo frontale.

- Glisiera aleasă în catalog se aplica deja sertarului de lemn, dar formularul nu o arăta. Acum opțiunea o scrie: „Cassetto in legno · MOVENTO BLUMOTION”.
- **Matrix Box P e sistem nou de sertar**, cu formulele din catalogul Häfele DGH-M 2021 (MB 9.8–9.9). Fund de 16 mm = (NL − 3) × (LW − 62). Spatele are lățimea LW − 62 și înălțimea 53 / 69 / 92 mm pe laterale de 60 / 92 / 115. Adâncimea minimă a corpului e NL + 3, iar NL merge de la 270 la 650. Rămâne `chk:1` (de confirmat pe o piesă reală).
- **Lățimea cutiei de lemn vine dintr-un singur loc.** `woodDed()` citește `slideById()` din `ebanist-core.js`, aceeași tabelă pe care o folosește verificarea de închidere. Cu „Matrix Box” aleasă ca glisieră, cutia ieșea cu 50 mm mai lată decât aștepta verificarea (25 față de 75; acum 62, din catalogul Häfele). Celelalte glisiere nu se schimbă (42 / 42 / 25 / 26).
- `ebanist-core.js`: `haf_matrix` → `rear 3`, `ded_lat 62`; `CORE_REV` 4.42.1.
- Teste noi: `test/matrix.test.js` (7). `npm run test:full`: 431/431 + golden 42/42. Verificat în Chromium: lista de sisteme și cotele Matrix în distintă.
- Rămâne de făcut: devizul pune la glisiere prețul articolului ales în catalog și pentru sistemele metalice (Legrabox, Tandembox, Matrix). Prețul pe sistem sau pe corp ține de U.2.
- `SW_CACHE`/`CACHE` → `ebanist-v96`.

## 4.42.0 — 7 octombrie 2026

**Raft extractibil** (ROADMAP U.12). Cerut de același tester: în tronsonul pentru aparatură (lampă UV, freză), raftul trebuie să iasă pe glisiere.

- Formular: sub „Contenuto sezioni” apare „Ripiani estraibili”, cu câte un buton pentru fiecare secțiune cu rafturi. În secțiunea marcată, rafturile devin tăvi pe glisiere, la aceleași cote. Se salvează ca `cfg.secPull`.
- Tava e cutia unui sertar fără front, făcută cu sistemul ales pentru sertare. La lemn are laterale de 70 mm (`PULL_FH`) și fund HDF. La metal ia înălțimea cea mai mică din listă. La „Solo frontale” se face din lemn. În spatele ușilor se retrage ca sertarul interior, ca să treacă brațul balamalei.
- Distinta are rânduri proprii („Fianco / Fronte-Retro / Fondo ripiano estraibile”), cu rolurile cutiei de sertar, deci închiderea (D-43) și invariantele le verifică. Devizul numără câte o pereche de glisiere pe tavă. Găurirea glisierelor iese din `ebanist-ops.js`, iar „Apri” deschide tava în 3D.
- Linia de informație și fișa de montaj au un rând pentru tăvi. Asistentul AI știe de `secPull`.
- Un proiect fără `secPull` dă aceeași distintă (testat).
- Teste noi: `test/pullout.test.js` (11). `npm run test:full`: 424/424 + golden 42/42. Verificat în Chromium: 4 / 4 / 3 sertare, plus 1 sertar cu tava deasupra; 13 perechi de glisiere în deviz.
- Numai pe ebanist.com (`netlify/android-hold` rămâne).
- `SW_CACHE`/`CACHE` → `ebanist-v95`.

## 4.41.0 — 7 octombrie 2026

**Număr de sertare diferit pe fiecare secțiune** (ROADMAP U.11). Un tester din Italia face un mobilier pentru un salon de estetică, cu patru tronsoane: câte 4 sertare în primele două, 3 în al treilea, 1 sertar cu raft deasupra în al patrulea. „Cassetti/sez.” era un singur număr pentru toate secțiunile, așa că devizul se făcea din corpuri separate, cu laterale duble în loc de despărțitori.

- Formular: sub „Cassetti/sez.” apare „Cassetti per sezione”, cu un câmp pentru fiecare secțiune care primește sertare. Câmp gol = valoarea comună, 0 = secțiunea rămâne fără sertare. Se salvează ca `cfg.secDrawers`.
- Motor (`buildCore`): un `drawerPlan` pentru fiecare număr de sertare, iar secțiunile cu același număr îl împart. Rândurile identice din distintă se adună. Raftul de deasupra unei secțiuni „cassetti + ripiani” pornește de deasupra sertarelor ei. Rezultatul are în plus `draws` (un plan pe grup); `draw` rămâne primul plan.
- Feroneria se numără din fronturi, deci glisierele urmează singure. Linia de informație și fișa de montaj scriu câte o linie pentru fiecare plan („Sez. 1, 2 (4×): …”).
- Asistentul AI știe de `secDrawers`.
- Un proiect fără `secDrawers` generează aceeași distintă, rând cu rând (D-39); testul o verifică.
- Teste noi: `test/secdrawers.test.js` (14). `npm run test:full`: 413/413 + golden 42/42. Verificat în Chromium pe aplicația reală: 4 / 4 / 3 / 0 în formular, în 3D și în distintă.
- **Numai pe ebanist.com.** `netlify/android-hold` oprește deploy-urile proiectului Android (whimsical-wisp), care rămâne pe 4.40.8 până după aprobarea Google Play.
- `SW_CACHE`/`CACHE` → `ebanist-v94`.

## 4.40.8 — 6 octombrie 2026

**Dulapul cu uși glisante se deschide.** „Apri” rămânea fără efect la uși glisante, în vizualizarea 3D a configuratorului, în previzualizare și în Modul Client. Rotația pornea numai de la ușile cu balamale (`sub:"door"`, cu pivot), iar ușile glisante (`sub:"slide"`) nu au balamale. Raportat de un client Pro.

- `viewer3d.js`, `slideOpenX()`: fiecare ușă de pe șina din față alunecă peste ușa cea mai apropiată de pe șina din spate și descoperă compartimentul de sub ea.
- Verificat în Chromium cu WebGL: dulap glisant 2400, cu 2 uși; deschis, ușa din dreapta stă peste cea din stânga.
- `SW_CACHE`/`CACHE` → `ebanist-v93`.

## 4.40.7 — 6 octombrie 2026

**Un profil gola ales în catalog nu mai găurește frontul.** În Setări → Catalog → Mânere se poate alege „Profilo presa Gola/L” (Häfele), dar aplicația îl trata ca pe un mâner obișnuit. Fiecare ușă și fiecare front de sertar ieșea cu cele două găuri de 128 mm, iar fișa de montaj scria interaxul. La un front fără mâner, găurile acelea strică panoul. Defectul l-am găsit analizând cererea unui client Pro pentru gola.

- `handleIsProfile()` (index.html) citește articolul ales la „man”. Articolele cu `profile:1` din catalog (acum `haf_profil`) nu dau găuri de mâner în `ebanist-ops.js`, la fel ca push-ul. Balamalele rămân.
- Profilul rămâne în deviz, cu bucata pe front, ca înainte. Gola adevărată (fronturi scurtate, profil la metru în L/C, decupare în laterale) e ROADMAP U.7.
- Teste noi: 4 în `ops.test.js`. Verificat în Chromium pe aplicația reală: uși 2 → 0 mânere, sertare 3 → 0, balamalele neschimbate.
- `SW_CACHE`/`CACHE` → `ebanist-v92`.

## 4.40.6 — 6 octombrie 2026

Două corecturi în camera 3D, raportate de același client Pro după ce a verificat 4.40.5.

- **Fronturile de sertar aveau culoarea structurii.** Rolul `cassetto_frontale` nu are cheie de material proprie, așa că prelua materialul structurii, nu pe cel al frontului. Acum orice front, ușă sau sertar, are materialul frontului.
- **Sertarele nu se deschideau.** „Ante aperte” rotea numai ușile. Acum sertarele ies cu frontul și cutia lor, cu 55% din adâncimea cutiei, ca în vizualizatorul 3D al corpului.
- Verificat în Chromium (Playwright): o comodă cu sertare (structură antracit, fronturi verzi) și un corp cu uși pe același perete; fronturile sunt verzi, iar deschise ies cu 270 mm.
- `SW_CACHE`/`CACHE` → `ebanist-v91`.

## 4.40.5 — 6 octombrie 2026

Două corecturi în Releveu → camera, semnalate de un client Pro.

În producție pe 06.10 (ebanist.com și aplicația Android). Utilizatorii o primesc la a doua deschidere a aplicației, sau imediat din Setări → „Verifică actualizări”. Versiunea se citește în josul Setărilor: `Ebanist v4.40.5`.

- **Camera în 3D era toată albă.** Toate corpurile se desenau cu materialul implicit din Setări (`bianco_19`), oricare ar fi fost materialul ales pe corp. Acum fiecare piesă are culoarea materialului rolului ei din corpul ei (`roleMatId`), cu uși și structură separat. Fără venaturi în cameră: modelul acela există doar pentru un singur material.
- **Cota de poziție (X/Y/Z/R în bara corpului selectat, și cota din lista de amplasare) nu se putea scrie.** La fiecare cifră `renderPlan()` reconstruia câmpul: focusul se pierdea după prima cifră, tastatura se închidea, iar „900” devenea „9”. Acum câmpul în care se scrie nu se reconstruiește, iar restul se reîmprospătează când focusul iese din el.
- În cameră, ușile deschise se deschid pe partea `hinge` când e scrisă pe ușă (ca în 4.40.4); altfel, ca înainte.
- Verificat în Chromium (Playwright): pe codul vechi „900” devenea 9 și camera ieșea albă; pe cel nou, 900 și culorile corpurilor.
- `SW_CACHE`/`CACHE` → `ebanist-v90`.

## 4.40.4 — 6 octombrie 2026

**Partea balamalei scrisă la ușile cu cote se respectă acum în găurire și în 3D.** Cu asistentul AI, o ușă cu `hinge:"right"` era acceptată și afișată în patch, dar `physicalPieces()` pierdea câmpul: cupa, diblurile, talpa pe laterală și mânerul ieșeau după regula fixă (o ușă singură pe stânga, perechile stânga/dreapta), iar în 3D ușa se deschidea tot pe partea aceea. Corectură care ajunge la mașină, semnalată de un client Pro.

În producție pe 06.10.

- `ebanist-ops.js`: piesa fizică poartă `hinge` de pe cutie; `hingeLeft` vine din `hinge` când există, altfel regula de până acum. Ușile fără cote nu se schimbă.
- O pereche inversată (balamalele la mijloc) are nevoie de un despărțitor acolo; fără el rămâne avertismentul `opsNoHingePanel`, ca înainte.
- Teste noi: 4 în `ops.test.js` (ușă singură pe dreapta, pereche inversată, fără `hinge` = ca înainte, talpa pe despărțitor).
- `SW_CACHE`/`CACHE` → `ebanist-v89`.

## 4.40.2 — 3 octombrie 2026

Dictarea în aplicația Android: dacă puntea are `EbanistAndroid.speech`, microfonul folosește recunoașterea vocală a sistemului (Android 1.2.1). Cu un `.aab` mai vechi și în browser, totul rămâne ca înainte.

- `SW_CACHE`/`CACHE` → `ebanist-v87`.

## 4.40.3 — 3 octombrie 2026 (completare)

- `netlify/edge-functions/pro-proxy.js`: pe orice adresă în afară de ebanist.com, `/api/pro` e trimis la `https://ebanist.com/api/pro`. Aplicația Android încarcă `whimsical-wisp-61cbbf.netlify.app`, un proiect Netlify separat, fără `STRIPE_SECRET_KEY` și `PRO_COMP_CODES`. Acum `sub_…` și `comp_…` se verifică și acolo, cu cheile dintr-un singur loc. Se scoate odată cu ROADMAP L.10. Test nou: `test/pro-proxy-edge.test.mjs`.

## 4.40.3 — 3 octombrie 2026

**Pro gratuit, pe viață, pentru autor și testeri (D-63).** Un cod `comp_…` (24–64 de caractere aleatoare) se pune în ecranul Pro la „Am deja o cheie”, ca un `sub_…`.

- `/api/pro`: `{ sub: "comp_…" }` se caută în variabila Netlify `PRO_COMP_CODES` (separate prin virgulă, spațiu sau rând nou), fără Stripe. Răspunde `plan:"comp"`, `periodEnd:null`. Un cod scos din listă dă 404, iar aplicația închide Pro la reverificarea de 7 zile.
- `ebanist-license.js`: `comp_…` e recunoscut și verificat pe același drum ca abonamentele Stripe.
- Teste noi: 3 în `pro-fn.test.mjs`, 1 în `license.test.js`.
- `SW_CACHE`/`CACHE` → `ebanist-v88`.

## Android 1.2.1 (versionCode 5) — 3 octombrie 2026

**Butonul AR nu mergea în aplicația Android din 1.1.0** (WebView-ul propriu care a înlocuit TWA-ul): apăsat, arăta „Nicio aplicație de pe telefon nu poate deschide acest link”. Scene Viewer se deschide printr-un link `intent://`, pe care Chrome îl înțelege singur, iar WebView-ul nu. `MainActivity.openExternal` îl trimitea ca `ACTION_VIEW` pe schema `intent`, pe care nu o deschide nicio aplicație.

- `openIntentUri`: `Intent.parseUri(…, URI_INTENT_SCHEME)`, numai activități `BROWSABLE`, fără componentă sau selector impuse de pagină. Dacă ARCore lipsește, se deschide pagina lui din Play (ca în Chrome), apoi `browser_fallback_url`.
- **Dictarea** (microfonul din „Descrie mobila”) nu mergea nici ea: WebView-ul nu are Web Speech API. Puntea nouă `EbanistAndroid.speech(lang)` deschide recunoașterea vocală a sistemului (`RecognizerIntent`, fără permisiune de microfon în aplicație); textul vine înapoi prin `window.__ebSpeech`. Partea web e în 4.40.2.
- Cere `.aab` nou.

## 4.40.1 — 3 octombrie 2026

Corectură de text pe site, secțiunea Preț: nota de sub tabel spunea doar „Anulezi când vrei”, deși Founders e plată unică. Acum spune că abonamentul se anulează oricând, iar Founders se plătește o singură dată (RO, EN, IT, FR).

- `SW_CACHE`/`CACHE` → `ebanist-v86`.

## 4.40.0 — 3 octombrie 2026

**Ce primești cu Pro, scris rând cu rând, în aplicație și pe site.**

- Ecranul Pro din aplicație: lista de 5 avantaje (veche, mai spunea „2 proiecte” și „pachet JSON”) e înlocuită de un tabel Gratuit / Pro cu 12 rânduri, aliniat cu ce blochează efectiv `proGate` (D-55: 1 proiect gratuit, toate documentele Pro). Sub tabel, cele trei moduri de plată (lunar, anual, Founders) și fraza „toate trei deblochează aceleași funcții”. Pe Android (Google Play) apare doar tabelul.
- Site, secțiunea Preț: al treilea nivel, Founders (149 €, din `billing.js`, butonul duce la linkul Stripe; dacă `LINK_FOUNDERS` e `null`, nivelul dispare), apoi același tabel de comparație. Founders e adăugat și în JSON-LD.
- Texte în ro, it, en, fr (`cmp_*` în aplicație, `cmp.*` și `price.fd*` în `site-src/i18n`).
- `SW_CACHE`/`CACHE` → `ebanist-v85`.

## 4.39.0 — 3 octombrie 2026

**Founders: Pro pe viață, 149 €, plată unică, limitat la 100.** A treia opțiune din ecranul Pro, sub lunar și anual.

- `app/config/billing.js`: `LINK_FOUNDERS` (`buy.stripe.com/4gM3…02`) și `PRICE_FOUNDERS`. Pus pe `null`, butonul dispare (ofertă închisă).
- `/api/pro`: o sesiune de checkout în modul `payment` se verifică după rândurile ei (`line_items`), lookup key `ebanist_pro_founders`. Răspunde fără dată de expirare, plan `founders`. Dacă plata a fost rambursată integral, statusul devine `expired` (cere drept de citire pe Payment Intents; fără el, rambursarea nu se verifică și clientul rămâne Pro).
- Codul de activare pe alt dispozitiv e id-ul sesiunii (`cs_live_…`), recunoscut în câmpul de cheie la fel ca `sub_…`. Reverificarea la 7 zile trimite sesiunea.
- Teste noi în `test/pro-fn.test.mjs` (5): plătit, rambursat, cheie fără permisiune, neplătit, alt produs.
- `SW_CACHE`/`CACHE` → `ebanist-v84`.

## 4.38.3 — 2 octombrie 2026

Corecturi găsite la înregistrarea clipurilor pentru YouTube, pe aplicația reală. Nicio cotă din distinta nu se schimbă: golden-urile validate (42/42) rămân identice, motorul (`ebanist-core.js`) nu e atins.

- **Verificările de coerență vorbesc limba interfeței.** Motivele din foaia de închidere și din foaia de verificare („Adâncimea recompusă din laterală…”, „Polița e mai adâncă…”) erau scrise în română și apăreau așa și în engleză, italiană și franceză. Acum se traduc la afișare (fișier nou `app/ebanist-au-i18n.js`, indexat după textul exact din motor), la fel rândul cu cotele („600 mm ordered, 560 mm from the parts (−40 mm)”) și numele pieselor implicate. Testul nou `test/au-i18n.test.js` pică dacă o regulă nouă din motor nu are traducere în it, en, fr.
- **Foaia de închidere nu mai taie mesajul la jumătatea unui cuvânt** („… · Fian”): fiecare motiv pe rândul lui, întreg.
- **„Modifică piesa” arată numele piesei în limba interfeței** („Side”, „Côté”, „Laterală”), nu numele intern italian („Fianco”). La salvare, distinta păstrează numele intern, deci etichetele și rolurile rămân aceleași; și lista de sugestii e tradusă.
- **Același număr de piese peste tot (D-61), și în locurile rămase:** mesajul de după „Generează”, foaia de închidere și fișa de montaj („Numără piesele”) spuneau 30 pentru un dulap de 29 de piese, pentru că adunau și bara de umerașe.
- `SW_CACHE`/`CACHE` → `ebanist-v83`.

## 4.38.2 — 30 septembrie 2026

Corecturi găsite în testarea închisă, la capturile pentru Google Play. Nicio cotă din distinta nu se schimbă: golden-urile validate (42/42) rămân identice.

- **Fișa de montaj și distinta spun aceleași cote.** 3D-ul (și din el Modelul de Operații și fișa de montaj) desena raftul mobil la toată lățimea secțiunii (471,5), fără jocul pe care distinta îl scade (469), și fundul de sertar între fața și spatele cutiei (462), nu în canal cum e tăiat (480; la sertarele metalice 500 în loc de 490). Acum 3D-ul desenează piesa din distintă (D-52). Fișa de montaj tipărește cota rândului de distintă, deci aceeași cu eticheta (un front de 463,5 în 3D e 464 pe ambele).
- **Un singur număr de piese.** Același dulap arăta 26 de piese sub 3D, 29 în „Piese” și 30 în distintă. Acum toate ecranele (generator, distinta, proiecte, optimizare, sumar, PDF, statistici) numără piesele tăiate din placă: fundurile HDF intră, accesoriile (bara de umerașe, picioarele, sticla) nu. Costurile și Order Rail nu se schimbă.
- **Materialele în limba interfeței.** Catalogul Centro Legno are nume traduse pentru culorile simple (Bianco → White / Alb / Blanc, Nero, Grigio medio, Rovere chiaro, Tessuto…); numele de decor ale furnizorului rămân. Accesoriile („Accessorio — asta appendiabiti ovale”) apar în limba aleasă. Rândurile deja salvate își păstrează eticheta (D-39, D-42) și se traduc doar la afișare.
- Test nou `test/model-distinta.test.js`: pentru fiecare tipologie, fiecare piesă din 3D trebuie să aibă rândul ei de distintă la aceleași cote (0,5 mm). Înainte, potrivirea accepta 2,5 mm și de aceea n-a văzut raftul.
- `SW_CACHE`/`CACHE` → `ebanist-v82`.

## 4.38.1 — 29 septembrie 2026

- În panourile care se derulează (Setări, AI, Pro), butonul X nu mai acoperă textul de sub el: după primul scroll stă pe o bandă opacă, iar conținutul trece pe sub ea.
- Termeni, Rambursare, Confidențialitate: vânzătorul înregistrat (*merchant of record*) e **Link, LLC** (Dublin, TVA OSS EU440000220), cum scrie pe factura Stripe, nu „Stripe”. Chitanța vine de la Link, iar pe extras plata apare ca `LINK.COM* EBANIST.COM`.
- Setări: după ce abonamentul web s-a încheiat, „Copiază codul pentru alt dispozitiv” nu mai apare (codul nu mai activează nimic). „Deconectează” rămâne.
- `SW_CACHE`/`CACHE` → `ebanist-v81`.

## 4.38.0 — 27 septembrie 2026

**Pro se poate plăti pe web, prin Stripe (D-58).**
- Butoanele Pro din browser deschid linkul de plată Stripe (Managed Payments: Stripe e *merchant of record*, facturează și colectează TVA-ul). Contul e pe Domus Renov SRL. În aplicația Android rămâne numai Google Play (D-54).
- După plată, Stripe trimite clientul înapoi la `/app/?stripe=1&session_id=…`. Aplicația întreabă `/api/pro` (funcție Netlify nouă, cu `STRIPE_SECRET_KEY` numai pe server) și Pro pornește singur, fără cheie de copiat.
- Codul abonamentului (`sub_…`) activează Pro pe alt dispozitiv: Setări → „Copiază codul”, apoi îl lipești în câmpul de cheie de pe celălalt dispozitiv. Reverificare o dată la 7 zile și imediat după data de reînnoire. Offline nu se schimbă nimic; Pro cade numai când Stripe spune că abonamentul s-a încheiat, cu aceleași 14 zile de grație.
- Numai prețurile cu lookup key `ebanist_pro_monthly` / `ebanist_pro_yearly` deblochează Ebanist.
- Termeni, rambursare, confidențialitate și landing: Stripe în loc de Lemon Squeezy, furnizor Domus Renov SRL.
- `SW_CACHE`/`CACHE` → `ebanist-v80`.

## 4.37.3 — 24 septembrie 2026

- Fonturile (Barlow, Barlow Condensed) se servesc din `/fonts/`, nu de la Google Fonts: pagina nu mai trimite IP-ul vizitatorului la Google.
- Order Rail: inbox-ul unui atelier real se deschide doar cu PIN-ul secret (`INBOX_PIN_<SLUG>`); PIN-ul public merge numai la `demo`. Blocare 15 minute după 10 PIN-uri greșite. Pe pagina publică a comenzii, telefonul clientului e mascat.
- Termeni, rambursare, confidențialitate: aliniate între ele și cu aplicația (auditul juridic e în repo-ul privat ebanist-hq).
- `SW_CACHE`/`CACHE` → `ebanist-v79`.

## 4.37.2 — 24 septembrie 2026

**AI Magic Input, după primul test real cu promptul Jacquin.**
- **Decupajele nu mai inversează axele**: câmpurile se cheamă acum `height` (pe înălțimea piesei) și `depth` (pe adâncime), nu `w`/`h`. Modelul citea „600 × 110" invers și ieșea un decupaj de 600 mm adâncime pe o laterală de 341.
- **Grosimea spusă e obligatorie**: „truciolare 19" nu mai poate deveni un PAL de 18. Dacă sunt mai multe materiale de 19, modelul îl alege pe cel mai apropiat de nume și întreabă de celelalte.
- **Distinta așteptată scrisă în prompt nu mai blochează.** Numerele de verificare sunt comparate cu piesele generate:
  - piesele așteptate („Fianco 2260 × 341");
  - pila de verificare („20 + 19 + … = 2280");
  - fața de sus a unei polițe (1558), marginea de sus a unei uși (2278), rostul (3), golurile coloanei (287, 288), fața de jos a tavanului (2261).
- **Când piesele nu se pot genera**, cotele de verificare apar ca „încă neverificate", nu ca „pierdute".
- `CORE_REV` 4.37.2: un telefon cu motorul vechi în cache își reîncarcă motorul la pornire.

---

## 4.37.1 — 24 septembrie 2026

**Repară „validateLayout is not defined" după actualizarea la 4.37.0.**
- Telefonul putea rămâne cu pagina nouă și motorul geometric vechi în cache. Asistentul cădea la primul „Genera".
- Pagina verifică acum revizia motorului la pornire. Dacă e veche, descarcă imediat una proaspătă, înainte de orice altceva.
- Service worker-ul nu mai actualizează `index.html` singur, în fundal. Tot pachetul aplicației se schimbă odată, la instalarea versiunii noi.

---

## 4.37.0 — 24 septembrie 2026

**AI Magic Input înțelege cote absolute și nu mai pierde nimic în tăcere.**
Un prompt complet („setto care se oprește la 1539, 3 polițe în dreapta la 620, 926, 1232, adâncime 250 sub 620…") dădea 13 piese în loc de 16 și 4 uși egale: cotele n-aveau unde să aterizeze și erau aruncate fără niciun mesaj.
- **Cote absolute în corp** (toate opționale, proiectele vechi generează identic):
  - `partitions` — despărțitoare verticale la cota lor (`yStart`/`yEnd`, pot să se oprească la jumătate) și polițe la cota feței de jos, pe toată lățimea sau doar într-o coloană;
  - `depthProfile` — adâncime pe zone de înălțime; se rezolvă în treapta deja verificată (laterale decupate, bază scurtată, spate din două bucăți);
  - `fronts` — uși cu poziție și dimensiuni explicite (ex. 2 jos + 2 sus);
  - `customCuts` — decupaje dreptunghiulare în colțul lateralelor și despărțitoarelor. Piesa rămâne în distintă la dreptunghiul complet; decupajul apare pe desen și pe etichetă.
- **Validare înainte de generare**: o poliță care taie un despărțitor, un despărțitor care se termină în gol, două piese suprapuse, o ușă în afara gabaritului, un decupaj care nu se potrivește cu profilul — toate opresc generarea, cu motivul scris.
- **Nicio cotă ignorată**: fiecare număr din text trebuie să ajungă într-un câmp sau într-o piesă. Dacă rămâne unul neinterpretat, „Aplică" dispare și se afișează lista.
- **Ecran de confirmare cu tabelul pieselor**: denumire, dimensiune, bucăți, cotă, decupaje, total m² și ml de cant, plus pila verticală pe fiecare coloană („20 + 19 + 1500 + 19 + 342 + 19 + 342 + 19 = 2280").
- Generatorul arată o bandă „Cote absolute active", cu buton de ștergere.
- Test nou: `cd test && npm run test:layout` (corpul Jacquin 870 × 2260 × 360, 16 piese, 7,40 m²).

---

## 4.36.2 — 24 septembrie 2026

**Backup-ul se poate restaura din nou pe Android.**
- Pe Android, selectorul de fișiere lăsa să se aleagă numai CSV — backup-ul `.json` nu apărea. Acum se poate alege orice fișier.
- **Setări → „Restaurează din fișier (backup .json)”**: buton direct pentru restaurare (înainte era doar Proiecte → Importă).
- Cheia Anthropic nu intră în backup, intenționat: după restaurare se pune din nou în Setări → Asistent AI.

---

## Pagini legale — 24 septembrie 2026

**Termenii, confidențialitatea și rambursările spun acum ce e adevărat.**
- **Termeni:** gratuit și Pro, așa cum sunt din 4.36 (un proiect gratuit, documentele în Pro); cumpărarea prin Google Play în aplicația Android (plată în avans, fără reînnoire automată, vânzător Liviu George Serban, rambursări după politica Google Play); pe web, plata online vine mai târziu, până atunci Pro se activează cu cod.
- **Confidențialitate:** rândul pentru Google Play Billing (ce primește aplicația: doar confirmarea achiziției, fără nume, email sau card).
- **Rambursări:** cum se cere o rambursare pentru o cumpărare din Google Play.

Bannerul „de verificat de un jurist” rămâne pe pagina de termeni.

---

## 4.36.1 — 24 septembrie 2026

**Audit complet: 19 tipologii × 4 limbi × telefon/tabletă/PC.** Am trecut prin
toate vederile, 3D-ul, documentele, modul Client și foile, căutând erori JS,
texte stricate („undefined”, „NaN”), traduceri lipsă și ecrane care ies din pagină.
Au ieșit la iveală cinci erori, toate reparate:

- **Uși glisante și dressing:** distinta era blocată. Spatele din HDF se
  împărțea după placa de proiect (2800×2070), nu după placa HDF-ului
  (2750×1300), și ieșea o piesă de 1778 mm care nu intra în placa ei. Acum se
  împarte după formatul materialului, cu îmbinările în spatele polițelor.
- **Colțar:** distinta era blocată. Verificarea fronturilor aduna ușile ambelor
  aripi, fiindcă rândurile salvate nu mai știau din ce aripă vin. Acum aripa se
  citește din numele modulului.
- **Order Rail:** atelierul primea comanda fără distinta PDF. Captura
  automată se oprea la foaia de închidere. Acum trece dacă toate corpurile se
  închid și se oprește dacă unul nu se închide.
- **Order Rail:** fiecare comandă apărea cu „preț generic”. Listele de prețuri
  ale atelierelor demo aveau doar codurile vechi de materiale; acum le au și pe
  cele din catalogul curent.
- **Masă, pat, birou, corpuri rotunde:** panoul de piese spunea „Nicio piesă:
  configurează corpul”. Acum spune că piesele sunt în listă, dar găurile nu sunt
  încă în modelul 3D.

Goldenele validate nu s-au schimbat (42/42).

---

## 4.36.0 — 23 septembrie 2026

**Gratuitul arată ce face aplicația, Pro produce.**

- **Gratuit:** 1 proiect propriu (exemplul nu se socotește). Toate tipologiile,
  3D-ul cu piese și găuri, lista de debitare și devizul pe ecran, releveul,
  câte panouri ies la debitare.
- **Pro:** proiecte nelimitate, distinta PDF, CSV, etichetele, fișa de
  montaj, desenul tehnic, comanda de feronerie, oferta PDF, modul Client cu
  semnătură, planurile de tăiere cu ordinea tăierilor și resturile în stoc,
  fișa piesei cu găuri și CSV-ul lor, JPG, AR, „În camera ta”.
- Nimic nu se pierde. Proiectele existente rămân deschise și editabile, iar
  backup-ul nu e blocat niciodată. Poarta Pro apare înainte de lucru, nu după.
- Filigranul nu se mai vede: un document de atelier iese curat, și numai din Pro.

---

## 4.35.3 — 23 septembrie 2026

**Textele Pro din aplicația Android spun ce se cumpără: plată în avans.**
Planurile din Google Play sunt pentru o lună sau un an, fără reînnoire
automată. Ecranul Pro scrie acum „O lună de Pro — preț” / „Un an — preț” și
„Plată unică… fără reînnoire automată; la final Pro se oprește, îl prelungești
din Ebanist sau din Google Play”. În Setări: „Pro activ · abonament Google Play
· plată în avans, fără reînnoire automată”. Comutatorul e `PLAY_PREPAID`.

---

## 4.35.2 — 23 septembrie 2026

**Planurile Google Play se recunosc după perioadă, nu numai după ID.** Un plan
de bază din Play Console nu-și poate schimba tipul și nici ID-ul refolosi; unul
refăcut (de ex. din „plată în avans” în „reînnoire automată”) primește alt ID.
Aplicația îl găsește acum după perioada lui (lunar / anual).

---

## 4.35.1 — 23 septembrie 2026

**Ecranul Pro din aplicația Android reîntreabă Google Play.** Dacă la prima
întrebare Play nu avea încă planurile (abonament abia creat, Play ocupat),
ecranul rămânea pe „Google Play nu răspunde” până la repornirea aplicației.
Acum reîntreabă la fiecare deschidere și arată codul primit de la Play.

---

## 4.35.0 — 23 septembrie 2026

**Numele pieselor apar în limba ta.** În română, engleză și franceză nu mai
scrie „Fianco”, „Tramezzo”, „Zoccolo”, ci „Laterală”, „Despărțitor”, „Soclu”
(„Side”, „Divider”, „Plinth” / „Côté”, „Séparation”, „Socle”). Se traduc
lista de debitare, planurile de debitare, panoul de piese din 3D, fișa piesei,
distinta PDF, etichetele, fișa de montaj și comparația de recalculare.

- În date, numele rămân în italiană: feroneria, calculele și proiectele vechi
  nu se schimbă. CSV-ul și pachetul de laborator pleacă tot în italiană, ca
  formatul de schimb cu atelierul.
- Un nume scris de mână rămâne cum l-ai scris.
- Căutarea din listă găsește piesa după ambele nume.

---

## 4.34.0 — 23 septembrie 2026

**Ebanist Pro se poate cumpăra din aplicația Android, prin Google Play.**
Regula Google pentru bunuri digitale: în aplicația din Play abonamentul se
plătește numai prin Play. Pe Android, ecranul Pro arată acum cele două planuri
(lunar și anual) cu prețul luat de la Google Play, în moneda utilizatorului, și
condițiile de reînnoire. Lemon Squeezy și pagina de rambursare nu mai apar acolo.

- Plata se confirmă la Google imediat. Pro se activează singur.
- La fiecare deschidere a aplicației se recitește abonamentul din Play. Unul
  anulat sau expirat își ia singur Pro-ul înapoi, la sfârșitul perioadei plătite.
- Setări → „Gestionează abonamentul în Google Play”.
- Codurile de activare EBP merg în continuare. Play nu le atinge.
- În browser și pe calculator nu se schimbă nimic.

Cere aplicația Android 1.2.0 (versionCode 4) și abonamentul `ebanist_pro`
creat în Play Console (planurile `monthly` și `yearly`).

---

## 4.33.1 — 23 septembrie 2026

**Rezumatul se derulează din nou pe telefon.** În aplicația Android pagina
Rezumat nu cobora cu degetul: tabelele de materiale, feronerie și costuri
„prindeau” gestul (efectul de apăsare pornea la începutul scroll-ului).
Tabelele se derulează acum doar lateral, pagina pe verticală.

---

## 4.33.0 — 23 septembrie 2026

**Feroneria mesei și a patului e în catalog și în deviz.** Opt categorii noi
în Catalog → Feronerie: colțar de picior (standard / greu), fixare blat
(colțar / „opt"), feronerie de pat (standard / grea), colțar traversă
centrală, picior central reglabil, suport doagă lateral, suport doagă dublu,
pâslă.

- **O singură numărătoare.** Devizul, Rezumatul pe corp și fișa de montaj
  citesc cantitățile din aceeași funcție. Masa 4 picioare: 4 colțare,
  12 fixări de blat, 4 pâsle. Patul 1600 cu 14 doage: 4 feronerii de pat,
  2 colțare de traversă, 2 picioare centrale, 28 + 14 suporți de doage.
- **Fișa de montaj** arată acum produsul ales din catalog și codul lui.
- **Prețurile sunt orientative și codurile nu sunt încă ale unui furnizor**
  (marcate „cod de confirmat" cu *). Se schimbă din Catalog, ca la orice
  feronerie.

Atenție: **devizul proiectelor existente care au o masă sau un pat crește**
cu feroneria care până acum lipsea.

---

## 4.32.0 — 23 septembrie 2026

**Fișa de montaj pentru masă și pat.** Aceeași fișă ca la corpuri — imagini
3D cu piesele numerotate, lista pieselor, feroneria, sculele, pașii cu cote,
tabelul de control și lista de recepție — acum și pentru masă și pat.

- **Masa:** colțarele de picior cu șurub dublu M8 (la mijlocul traversei),
  ramele cu cele 10 mm lăsate la fiecare capăt pentru colțar, echerul ramei cu
  diagonala în mm, blatul prins cu colțare numărate pe traversă și șuruburi
  alese după grosimea blatului, întoarsă în doi, pâslă.
- **Patul:** se montează în cameră; feroneria de pat la înălțimea
  lateralelor; echerul cu diagonala; traversa centrală sub doage, cu
  picioarele ei centrale la înălțimea calculată; suporții de doage cu prima
  doagă și pasul lor; **salteaua standard care intră** (1600 × 2000 pe patul
  de 1660).

**3D-ul mesei și al patului arată acum ce e în distinta.** Masa avea în 3D
doar două traverse, desenate mai lungi decât în distinta; acum sunt patru, la
cota din distinta. La pat, traversa centrală era desenată cât laterala și
trecea prin doage; acum are 120 mm și stă sub ele. Cotele din distinta nu s-au
schimbat.

Feroneria mesei și a patului (colțare, feronerie de pat, suporți de doage,
picioare centrale) nu e încă în catalog și nici în deviz: fișa calculează
cantitățile și o spune.

---

## 4.31.0 — 23 septembrie 2026

**Fișa de montaj, refăcută de la zero.** Un capitol pe corp, gândit să stea
deschis pe podea în șantier. Toate cotele vin din același model care face
distinta și găurile: înălțimile tălpilor de balama, ale glisierelor, ale
polițelor și ale mânerelor sunt cele ale găurilor, nu numere scrise de mână.

- **Imagini:** corpul asamblat, **vederea explodată cu piesele numerotate**
  exact ca în listă, și feroneria cu corpul în transparență.
- **Ce e:** finisaj corp, fronturi, spate, cu grosimi, și **greutatea
  estimată** — peste 25 kg sau peste 1,6 m, fișa cere doi oameni.
- **Ce trebuie:** lista pieselor (nr., cote, cant, câte găuri, căsuță de
  bifat), feroneria cu produs, cod și cantitate, **sculele** — inclusiv
  burghiele exacte care apar pe piese.
- **Cum se montează:** pași numerotați, cu desen, în ordinea bună: bolțuri și
  dibluri, tălpi de balama și glisiere pe laterale înainte de închidere,
  spatele în canal înainte de tavan, echerul cu **diagonala în milimetri**,
  soclu / picioare / suspendare, ridicat, nivelat, fixare anti-răsturnare
  pentru corpurile înalte, polițe cu înălțimile lor, bara tăiată la cotă,
  sertare, uși cu reglajul (joc lateral, rost, sus, jos), mânere cu interax
  și poziție. Spatele în două bucăți și treapta din perete au pașii lor.
- **Control:** tabel cu cotele de proiect și coloană „Măsurat", listă de
  recepție de bifat, semnături montator / client / dată.

---

## 4.30.0 — 23 septembrie 2026

**Modul Client, pentru tabletă.** Butonul *Client* din colțul de sus întoarce
ecranul spre client. Dispar distinta, codurile, costurile interne, marja; rămân
mobila în 3D, finisajele și prețul final cu TVA.

- **Mobila se prezintă singură:** se rotește încet până când clientul o atinge;
  ușile se deschid, sertarele ies, vederi din față și 3/4.
- **Finisajele se aleg din cercuri de culoare**, pe familii — uni, lemn, lucios,
  beton, textil. Separat pentru fronturi și pentru corp. Prețul se schimbă sub
  ochii clientului, cu diferența față de propunerea inițială.
- **Numai variante de aceeași grosime.** Clientul alege o culoare, nu schimbă
  cote: nicio semnătură nu poate muta un milimetru din distinta.
- **Semnătura:** nume, semnătură cu degetul, bifa de acceptare. Oferta semnată
  se salvează în proiect (finisaje, preț, TVA, semnătură, data) și iese ca PDF
  „Ofertă acceptată", cu semnătura pe ea.
- **Finisajele semnate trec în proiect** și distinta se regenerează — aceleași
  cote, alt material. Dacă un corp are deja piese bifate ca tăiate, nu se
  atinge nimic: aplicația îți spune că e de decis în atelier.
- **Clientul nu iese din greșeală:** butonul Înapoi nu scoate din modul client,
  iar X-ul se ține apăsat o secundă.

Ofertele semnate apar în *Rezumat*, cu PDF-ul lor.

---

## 4.29.1 — 23 septembrie 2026

**Reparat: generatorul se oprea cu „reading 'back_y0'".** După actualizarea la
4.29.0, pe unele telefoane pagina nouă pornea cu motorul geometric vechi,
rămas în memoria browserului. Motorul vechi nu știa de treapta din perete, iar
generatorul se oprea pe spate. Acum generatorul merge și cu motorul vechi (fără
treaptă, ca înainte), iar actualizările descarcă fișierele direct de pe server,
nu din memoria browserului — pagina și motorul vin mereu din aceeași versiune.

---

## 4.29.0 — 23 septembrie 2026

**Spatele în două bucăți, pentru peretele cu treaptă.** În generator, la
„Interior", ai acum *Treaptă în perete, jos*: înălțimea și cât iese. Cazul din
baie — peretele iese jos cu 8 cm. Lateralele primesc decupajul în L jos-spate,
spatele iese din două piese (sus pe planul obișnuit, jos avansat în fața
treptei), iar baza, dacă e sub treaptă, se scurtează cu cât iese treapta. Și
montantul se decupează. Totul intră în distinta cu cotele lui, și controlul de
închidere trece la 0 mm. Dacă o poliță sau un sertar cade în treaptă, aplicația
îți spune — nu le mută singură.

**Fiecare piesă, cu găurile ei.** Atingi o piesă în 3D sau butonul de găuri din
distinta și se deschide *Fișa piesei*: desenul feței 5 (și 6, dacă are) cu
toate găurile colorate după diametru — cupe de balama Ø35, excentrice Ø15,
dibluri Ø8, suporți și șuruburi Ø5 — canalul spatelui, cotele de gabarit, și
tabelul cu fiecare operație: față, X, Y, diametru, adâncime. Găurile vin din
feronerie: balamale cu talpa lor pe laterală, minifix și dibluri la bază și
tavan, suporți de poliță, glisiere, mâneri. Pe un montant, suporții celor două
secțiuni devin o gaură străpunsă. Fișa se exportă și ca CSV.

Cotele de găurire sunt cele din catalogul Blum/Häfele, **neverificate încă pe
o piesă reală** — fișa o spune. Înainte de mașină, se verifică o dată pe o
piesă din atelier.

**Feroneria se vede separat.** Butonul *Feronerie* face corpul transparent și
lasă la vedere balamalele, excentricele, diblurile, glisierele și suporții; în
panoul din dreapta ai lista pe tipuri, cu cantități și coduri.

**3D mai aproape de realitate.** Lemnul are fibră (și nu „alunecă" când
deschizi ușa), lumina e de showroom, cu umbră de contact sub mobilă. Ușile se
deschid și sertarele ies. Poți roti complet, vedea din spate și de jos, și sări
direct la vederile față, lateral, sus, izometric. Un buton trece vederea pe
tot ecranul.

**O aplicație de birou pe ecranul mare.** Pe PC și pe tabletă în landscape,
navigarea stă într-o bară laterală, iar generatorul e un banc de lucru în trei
panouri: parametrii în stânga, 3D-ul în centru, piesele în dreapta — fiecare cu
scroll-ul lui. Distinta se citește ca un tabel, ferestrele se deschid în centru,
nu de jos. Pe telefon rămâne o coloană, cu bara de jos.

**Tipologiile au desen.** În loc de 20 de etichete care umpleau primul ecran,
o bandă de plăci cu mobila desenată — uși, sertare, polițe, proporții.

Reparat pe drum: o bară goală apărea în capul distinta; spatele aripii B a
corpului de colț ieșea în 3D cu materialul carcasei.

---

## 4.28.1 — 21 septembrie 2026

**Panourile vechi sunt din nou în selector.** În 4.28.0 am pus catalogul
Centro Legno în față și am marcat referințele vechi ca „inactive" — ceea ce
le scotea din selectorul generatorului, deși rămâneau în ecranul de catalog.
Greșeala mea: un decor pe care îl ai pe un proiect deschis nu trebuie să
dispară dintr-o listă fiindcă aplicația a decis că e demodat.

Acum se văd toate. Ce s-a schimbat e doar **ordinea**: referințele Centro
Legno apar primele în fiecare familie, cele din catalogul de dinainte după
ele, marcate ca atare. Ce alegi tu să ascunzi rămâne ascuns — dar numai ce
alegi tu.

**Butonul „ascunde / arată" din catalog funcționează de la prima apăsare.**
Ecranul de catalog și selectorul se uitau la două locuri diferite ca să
răspundă la aceeași întrebare — „se vede sau nu?" — și nu erau de acord.
De aici venea și panoul care apărea în catalog dar nu în selector. Acum
întrebarea are un singur răspuns, într-un singur loc.

---

## 4.28.0 — 20 septembrie 2026

**Grosimea vine din materialul pe care îl alegi.** Până acum era un singur
număr per corp, iar `18` stătea scris în opt locuri ca plasă de siguranță —
la selectorul de material, la spate, la desenul tehnic, în nouăsprezece
preseturi. Dacă alegeai o placă de 19, plasa ținea calculul la 18. De aici au
ieșit cele două distincte greșite. Acum fiecare element — laterală, bază,
tavan, spate, poliță, front, soclu, tramezzo — are materialul lui, iar
grosimea e cea a materialului. Un element fără material moștenește structura;
dacă nu există nici structură, aplicația **se oprește și îți spune**, în loc
să inventeze o grosime.

Poți pune grosimi diferite pe același corp: structură 19, tavan 25, spate 3,
poliță 16. Baza și tavanul cu grosimi diferite ies acum în două rânduri, nu
în unul — altfel în segherie ieșeau două panouri identice, unul tăiat din
placa greșită.

**Catalogul Centro Legno, cu selector nou.** Materialele au ieșit din cod în
fișiere pe care le poți edita. Selectorul caută simultan în nume și în cod —
în atelier cauți „22458", în șantier „avocado" — are filtru rapid de grosime
și arată pastila de culoare lângă fiecare referință. Un material per element,
cu „moștenește din structură" ca implicit. Ecranul de catalog are acum câmp
de cod articol și export/import JSON: codurile le citești de pe panoul de
mostre o dată, și nu le mai pierzi.

Culorile sunt marcate ca aproximate până le verifici pe mostră — punctul
galben de lângă nume. Proiectul nou pornește de la **19 mm**, nu 18.

**Distinta nu mai poate ieși greșită.** Înainte de orice export, aplicația
reconstruiește mobilul din piese — fiecare cu grosimea ei — și îl compară cu
ce ai comandat. Toleranță zero. Dacă o cotă nu se închide, exportul se
oprește și îți spune care corp, ce axă, de câți milimetri și ce piese. Pe
lângă asta, zece reguli verifică fiecare piesă la locul ei: poliță cu jocul
ei, sertar care intră până la capăt, uși care acoperă exact deschiderea.

Nu există buton de „continuă oricum". PDF, CSV, pachet de laborator,
etichete, fișă de montaj, desen, comandă — toate trec prin același punct.
Singura ieșire care nu se blochează e copia JSON a proiectului: e cu ea
repari o stricăciune, și nimeni nu taie după un backup.

**Foaia de închidere.** Înainte de distinta care pleacă la debitat vezi un
rând per corp: gabaritul comandat lângă cel recompus din piese, cu grosimile
scrise pe față. Corpurile care nu se închid apar primele, cu roșu. Butonul se
aprinde după ce confirmi că ai citit.

**Dacă schimbi un material după ce ai generat distinta**, aplicația știe și
blochează exportul până regenerezi. O distinta calculată cu o placă și
trimisă după ce ai schimbat-o e același defect, pe altă ușă.

Proiectele salvate se deschid ca înainte. Cele calculate cu motorul vechi
rămân neatinse, ca până acum — se semnalează, nu se rescriu singure.

---

## 4.26.0 — 8 septembrie 2026

**Ebanist Order Rail.** Aplicația nu mai e doar un CAD cu paywall: e linkul
de comandă al unui atelier de debitare. Un client necunoscut deschide linkul,
proiectează mobilierul, apasă „Trimite comanda", iar atelierul primește
pachetul gata de tăiat și prețul.

### Modul atelier

- Adresa `ebanist.com/a/<atelier>` deschide aplicația în numele atelierului:
  logo și nume în header și pe toate documentele, limba lui, moneda lui.
- **Limitele cad.** Fără zidul celor 2 proiecte, fără buton Pro, fără
  filigran — nu clientul plătește aplicația, atelierul i-o oferă.
- Un atelier nou = **un fișier JSON**. `ORDER_RAIL_README.md` §1.

### Preț și comandă

- Prețul atelierului se vede **în timp real**, defalcat pe corp și pe linie:
  m² per material, metri de cant, găuri, decupaje, manoperă, TVA.
- Un material care nu e în lista atelierului cade pe prețul implicit — și
  **se spune pe ecran**, în loc să treacă tăcut într-o sumă.
- Accesoriile (bara de umeraș, piciorușe, geam) se numără la bucată, nu la
  m² de placă: aplicația le scotea deja din nesting, acum le scoate și
  prețul.
- „Trimite comanda" cere nume și telefon — atât, fără cont — și trimite
  pachetul: distinta, fișa de asamblare, etichetele, pachetul JSON pentru
  debitare, snapshot-ul întreg cu amprentă SHA-256, și prețul.
- Un link de WhatsApp către atelier, cu numărul comenzii și totalul.

### Inbox și versionare

- `ebanist.com/a/<atelier>/inbox`, cu PIN. Comenzile trec prin patru stări,
  într-o singură direcție: primită → confirmată → tăiată → ridicată.
- **Confirmarea îngheață snapshot-ul.** Refuzul e în server, nu ascuns în
  interfață: în atelier, o comandă confirmată poate fi deja pe masa de
  debitat.
- O modificare de după confirmare naște **v2**, cu părinte și cu diferența
  pe piese afișată — nu se suprascrie nimic. O retrimitere fără nicio
  schimbare nu creează o versiune nouă.

### Primul PDF în câteva secunde

- Linkul de atelier pornește cu un **dulap 800×2000×600 deja generat**:
  clientul modifică, nu începe de la pagina albă.
- Fără intro, fără ecran Pro, fără niciun pas obligatoriu între deschiderea
  linkului și butonul de comandă.

### Măsurare, fără terți și fără cookie-uri

- Cinci evenimente în total, fără IP, fără user agent, fără nume sau
  telefon: `session_start`, `first_pdf_time`, `order_started`, `order_sent`,
  `order_confirmed`.
- `ebanist.com/api/stats?atelier=<slug>` dă numărul de comenzi, timpul
  **median** până la primul PDF și rata de abandon.

### Sub capotă

- Fișiere noi: `order-rail/` (preț, mod atelier, pachet, inbox, pagina
  comenzii, texte), `ateliers/*.json`, `netlify/functions/orders.js` și
  `stats.js` pe Netlify Blobs.
- Zero dependențe noi. ZIP-ul pachetului e scris de mână, ~80 de linii.
- Teste: **442** în total — 237 aplicația în mod normal (neschimbate), 89
  Order Rail, 66 motorul geometric (17 noi: regresia adâncimii cu spate
  aplicat), 28 motorul de preț, 22 licențele.
- `APP_VER` 4.26.0, cache-ul service worker-ului `ebanist-v57`.

---

## 4.25.0 — 6 septembrie 2026

Prima versiune care se poate vinde: aplicația are un preț, o pagină care o
explică unui străin, și o memorie care nu pierde munca nimănui.

### Datele nu se mai pierd

- **IndexedDB** e acum magazia durabilă a proiectelor și a licenței.
  localStorage rămâne oglinda sincronă care pornește aplicația instant, și
  cheia istorică `tagliapro` **nu se șterge niciodată**.
- Dacă browserul golește localStorage, proiectele se recuperează singure din
  IndexedDB la următoarea pornire.
- **Copie automată** într-un slot separat, cel mult o dată la 5 minute și
  doar când proiectele s-au schimbat. Se țin ultimele 5; se restaurează din
  Setări → Datele tale.
- Se cere **memorie protejată** (`navigator.storage.persist()`) la primul
  proiect salvat și la activarea licenței. Starea și spațiul folosit se văd
  în Setări.
- Pe iPhone, în browser, apare o singură dată ghidul **„Adaugă pe ecranul
  principal"** — aplicațiile instalate sunt scutite de ștergerea la 7 zile.
- Reminderul de backup se uită acum la ultimul export **în fișier**: sub 30
  de zile tace, peste insistă cel mult o dată pe săptămână.
- Bara roșie „memorie plină" apare doar când **ambele** memorii au refuzat
  scrierea. Înainte ar fi țipat degeaba de fiecare dată când localStorage se
  umplea iar datele erau, de fapt, în siguranță.

### Ebanist Pro

- Gratuit: **2 proiecte**, PDF-uri cu filigran. Restul aplicației e întreg —
  calcule, 3D, debitare, releveu, sincronizare, backup.
- Pro: proiecte nelimitate, PDF-uri curate, pachetul JSON pentru centrul de
  debitare, export JPG al randării 3D. **9 €/lună** sau **79 €/an**.
- Un ecran Pro dedicat, care spune de ce ai ajuns acolo. Zidul e verificat pe
  toate căile de creare: buton, salvare directă, duplicare, import CSV,
  import JSON.
- Plata prin **Lemon Squeezy** (merchant of record). Activare cu cheia din
  emailul de confirmare; revenirea din checkout deschide singură formularul.
- **Offline nu costă Pro.** Licența se recontrolează la 7 zile doar când e
  rețea; fără rețea nu se schimbă nimic. Pro cade doar dacă serverul,
  contactat, spune că abonamentul s-a terminat — și oricum după 14 zile de
  grație. **Niciun proiect nu se șterge, în niciun caz.**
- Cheile permanente `EBP-XXXX-XXXX-XXXX` se validează offline și nu expiră.
- „Deconectează licența de pe dispozitivul ăsta", din Setări.

### O pagină pentru cine nu ne cunoaște

- `ebanist.com` e acum o pagină de prezentare; aplicația stă la
  `ebanist.com/app/`. **Aceeași origine**: nimeni nu-și pierde proiectele la
  mutare. Adresele vechi redirecționează, iar service worker-ul vechi se
  autodezinstalează în loc să servească la nesfârșit aplicația din cache.
- Patru limbi cu detectare automată. Fără cookie-uri, fără scripturi terțe,
  fără banner.
- Pagini de termeni, confidențialitate (actualizată cu Lemon Squeezy) și
  rambursare.

### Primul contact

- Aplicația **detectează limba telefonului** la prima pornire. Înainte
  pornea mereu în italiană.
- Proiectul de start e acum un exemplu declarat, numit în limba ta, cu piese
  gata — butonul „PDF" produce ceva în zece secunde. **Nu ocupă un loc din
  cele două gratuite.** Numele clientului real a fost scos din el.
- `alert()`, `confirm()` și `prompt()` au dispărut din aplicație. În locul
  lor, o singură fereastră, în cele patru limbi, care nu blochează pagina și
  care apare corect și în PWA instalată pe iOS.

### Sub capotă

- Fișiere noi: `app/ebanist-store.js`, `app/ebanist-license.js`,
  `app/config/billing.js`, `app/tools/genkey.py`.
- Toate cele șase ieșiri pe hârtie trec printr-o singură funcție,
  `printOut()`: filigranul nu poate lipsi dintr-un document din greșeală.
- Teste: 232 în Chromium (de la 167) + 22 noi pentru licențe. Cele 49 ale
  motorului geometric trec neatinse.
- `APP_VER` 4.25.0, cache-ul service worker-ului `ebanist-v56`.
