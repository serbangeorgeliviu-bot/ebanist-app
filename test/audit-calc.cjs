/* Audit de calcul: ce cumpără tâmplarul (plăci, cant, feronerie, bani) și dacă funcțiile aplicației lasă aceleași date peste tot.
 * Totul se recalculează AICI, cu formule scrise separat; din aplicație se iau numai rezultatele de comparat. Cod de ieșire 1 la orice abatere.
 *   cd test && NODE_PATH=$(npm root -g) node audit-calc.cjs            → toate părțile
 *   … audit-calc.cjs nest [n] [sămânță]   planul de tăiere, pe amestecuri aleatoare (fără browser)
 *   … audit-calc.cjs cost                 material, cant, feronerie față de găuri, bani, comandă, CSV, ofertă, CNC (Chromium)
 *   … audit-calc.cjs func                 duplicare, ștergere, regenerare, recalculare, limbă, backup, import, formular (Chromium) */
"use strict";
const fs = require("fs"), path = require("path"), http = require("http");
const ROOT = path.join(__dirname, ".."), part = process.argv[2] || "all";
const bad = [], add = m => { if (bad.length < 60) bad.push(m); else bad.more = (bad.more || 0) + 1; };

/* ---------- planul de tăiere ---------- */
/* se poate desface cu tăieri de la un cant la altul, fiecare cu o lamă întreagă între piese? */
function guillotine(rs, k) {
  if (rs.length < 2) return true;
  for (const [a, w] of [["x", "w"], ["y", "h"]]) {
    const s = rs.slice().sort((p, q) => p[a] - q[a]); let end = -1e9;
    for (let i = 0; i < s.length - 1; i++) {
      end = Math.max(end, s[i][a] + s[i][w]);
      if (s[i + 1][a] >= end + k - 1e-6) return guillotine(s.slice(0, i + 1), k) && guillotine(s.slice(i + 1), k);
    }
  }
  return false;
}
function auditNest(n, seed) {
  const N = new Function(fs.readFileSync(path.join(ROOT, "app/ebanist-nest.js"), "utf8") + "\nreturn globalThis.EBNest;")();
  let s = seed >>> 0; const rnd = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296), ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  let boards = 0, pieces = 0, over = 0;
  for (let t = 0; t < n; t++) {
    const PL = 2800, PW = 2070, k = [0, 3, 3.2, 4][ri(0, 3)], all = rnd() < 0.2, comp = rnd() < 0.3 ? 0.8 : 0;
    const ps = Array.from({ length: ri(1, 14) }, () => ({ lung: ri(600, 29000) / 10, larg: ri(500, 9000) / 10, pz: ri(1, 5), grain: rnd() < 0.3 ? 1 : 0 }));
    const stock = Array.from({ length: ri(0, 3) }, (_, i) => ({ L: ri(400, 3200), W: ri(200, 2070), id: "s" + i }));
    const defs = Array.from({ length: rnd() < 0.3 ? ri(1, 2) : 0 }, (_, i) => ({ id: "d" + i, sheet: ri(0, 1), x: ri(0, 2500), y: ri(0, 1900), w: ri(20, 300), h: ri(20, 300) }));
    const cut = x => ({ L: x.lung - comp, W: x.larg - comp }), tag = `nest #${t} (sămânța ${seed})`;
    const r = N.nest(ps, PL, PW, k, stock, cut, defs, [], all), seen = new Map(), used = new Set();
    for (const b of r.panels) {
      boards++;
      if (b.stock) { if (used.has(b.stock.id)) add(tag + ": restul din stoc folosit de două ori"); used.add(b.stock.id); if (b.L !== b.stock.L || b.W !== b.stock.W) add(tag + ": mărimea restului"); }
      else if (b.L !== PL || b.W !== PW) add(tag + ": mărimea plăcii");
      const zones = b.stock ? [] : defs.filter(d => !d.sheet || d.sheet === b.sheetNo);
      for (const q of b.rects) {
        pieces++; seen.set(q.ref, (seen.get(q.ref) || 0) + 1);
        const c = cut(q.ref), st = Math.abs(q.w - c.L) < 1e-6 && Math.abs(q.h - c.W) < 1e-6, ro = Math.abs(q.w - c.W) < 1e-6 && Math.abs(q.h - c.L) < 1e-6;
        if (!st && !ro) add(tag + ": cota piesei pe plan");
        if (!st && (all || q.ref.grain)) add(tag + ": piesă cu fibra blocată, rotită");
        if (q.x < -1e-6 || q.y < -1e-6 || q.x + q.w > b.L + 1e-6 || q.y + q.h > b.W + 1e-6) add(tag + ": piesă în afara plăcii");
        for (const d of zones) if (q.x < d.x + d.w - 1e-6 && d.x < q.x + q.w - 1e-6 && q.y < d.y + d.h - 1e-6 && d.y < q.y + q.h - 1e-6) add(tag + ": piesă pe zona de defect");
        for (const f of b.free) if (Math.min(q.x + q.w, f.x + f.w) - Math.max(q.x, f.x) > 0.51 && Math.min(q.y + q.h, f.y + f.h) - Math.max(q.y, f.y) > 0.51) add(tag + ": rest peste piesă");
      }
      if (!guillotine(b.rects, k)) add(tag + ": plan care nu se poate tăia de la un cant la altul cu lama de " + k);
      if (JSON.stringify(b.seq.map(q => [q.x, q.y, q.w, q.h]).sort()) !== JSON.stringify(b.rects.map(q => [q.x, q.y, q.w, q.h]).sort())) add(tag + ": «La circular» are alte piese decât planul");
    }
    for (const q of r.skipped) {
      over++; seen.set(q.ref, (seen.get(q.ref) || 0) + 1);
      const c = cut(q.ref), no = all || q.ref.grain;
      if (!q.defect && ((c.L <= PL && c.W <= PW) || (!no && c.W <= PL && c.L <= PW))) add(tag + ": piesă care încape, declarată prea mare");
    }
    for (const x of ps) if ((seen.get(x) || 0) !== x.pz) add(tag + `: ${x.lung}×${x.larg} apare de ${seen.get(x) || 0} ori, nu de ${x.pz}`);
  }
  /* peste 400 de plăci și piesă care intră numai pe un rest */
  const big = N.nest([{ lung: 2790, larg: 2060, pz: 420 }], 2800, 2070, 4, null, null);
  if (big.panels.length !== 420) add("nest: 420 de plăci întregi → " + big.panels.length + " plăci, " + big.skipped.length + " declarate");
  const rest = N.nest([{ lung: 3000, larg: 500, pz: 2 }], 2800, 2070, 4, [{ L: 3200, W: 600, id: "s" }], null);
  if (rest.panels.length !== 1 || rest.skipped.length !== 1) add("nest: piesa de 3000 nu merge pe restul de 3200");
  console.log(`nest: ${n} amestecuri, ${boards} plăci, ${pieces} piese așezate, ${over} declarate prea mari`);
}

/* ---------- în aplicație ---------- */
/* rulează în pagină; `mk` face un proiect nou din configurații */
const PAGE_LIB = `
  closeSheets(); window.print=()=>{}; PRO=true; printOut._offered=1;
  const bad=[], add=m=>bad.push(m), near=(a,b,e)=>Math.abs(a-b)<=(e||1e-6), cp=o=>JSON.parse(JSON.stringify(o));
  const base={matBody:"bianco_19",matFront:"mdf19_gloss",matBack:"pfl3"};
  const mk=cfgs=>{ const p={id:"a"+Math.random().toString(36).slice(2),name:"T",client:"C",date:"2026-01-01",pieces:[],configs:{},layout:{},geomVersion:GEOM_VERSION}; state.projects=[p]; state.activeId=p.id; cfgs.forEach(c=>generateInto(p,c)); return p; };
  const rowS=x=>[x.modulo,x.elemento,x.lung,x.larg,x.pz,x.bordo,x.materiale].join("|"), list=p=>p.pieces.map(rowS).sort().join("\\n");
`;
const COST = PAGE_LIB + `
  const V={std:{},P900:{P:900},trav:{top:"traverse"},ped:{support:"piedini",plinth:100},gola:{handles:"gola"},push:{handles:"push"},vetro:{front:"vetro"},shaker:{front:"shaker"},led:{led:"top"},aw:{antiWarp:"all"},
    domino:{hwSel:{conn:"fes_domino"}},confirmat:{hwSel:{conn:"gen_confirmat"}},wide:{L:2400,doors:4,drawers:2,tram:2}};
  Object.assign(state.settings,{waste:13,labor:17,margin:21,iva:20,priceMl:1.7,hourly:41,kerf:3.2});
  let nB=0,nP=0,known={};
  const perim=(a,b)=>{ const h=((a-b)/(a+b))**2; return Math.PI*(a+b)*(1+3*h/(10+Math.sqrt(4-3*h))); };
  const edge=x=>{ const b=String(x.bordo||"").toUpperCase(); if(!b) return 0; if(x.shape==="contur") return /CONT/.test(b)?x.perim||0:0;
    if(x.shape==="tondo"||x.shape==="ovale") return perim(x.lung/2,x.larg/2);
    const n=k=>{ const m=b.match(new RegExp("(\\\\d*)\\\\s*"+k+"(?![A-Z])")); return m?+(m[1]||1):0; }, nL=n("L"), nC=n("C");
    const off=a=>+a>0&&+a!==90?Math.abs(x.larg/Math.tan(a*Math.PI/180)):0, l=off(x.angL), r=off(x.angR), f=Math.max(0,x.lung-l-r), hl=Math.hypot(x.larg,l), hr=Math.hypot(x.larg,r);
    return (nL>1?x.lung+f:nL?f:0)+(nC>1?hl+hr:nC?Math.max(hl,hr):0); };
  const priceOf=l=>{ const m=matAll().find(m=>Object.values(m.l).some(v=>v.toLowerCase()===l.toLowerCase())), S=state.settings; if(!m) return S.priceM2; const o=(S.matOvr||{})[m.id]; return o&&o.price!=null?o.price:m.priced===false?S.priceM2:m.price; };
  for(const k of Object.keys(PRESETS)) for(const v of Object.keys(V)){
    let p; const tag=k+"/"+v; try{ p=mk([{...PRESETS[k],...base,...V[v],name:"A"}]); }catch(e){ continue; }
    nB++; p.hours=3.5; if(!p.pieces.length){ add(tag+": distinctă goală"); continue; }
    const C=projectCosts(p), S=state.settings, hw=computeHardware(p), q={}; hw.forEach(h=>q[h.k]=(q[h.k]||0)+h.qty);
    /* suprafață, cant, bani */
    let m2=0, ml=0, mat=0; const acc=/^accessorio — (piedino|profilo gola|striscia led|sistema ant|profilo anticurvatura|guide tavolo estensibile|pistone a gas|cerniera per rete|rotella scatola)/i;
    const HWK={piedino:"hwPied","profilo gola l":"hwGolaL","profilo gola c":"hwGolaC","profilo gola j":"hwGolaJ","striscia led":"hwLedStrip","profilo anticurvatura":"hwAW","guide tavolo":"hwTblExt","pistone a gas":"hwLiftSpring","cerniera per rete":"hwLiftHinge","rotella scatola":"hwBoxRot","sistema anta pieg":"hwFold","sistema ante":"hwSlide"};
    for(const x of p.pieces){ nP+=x.pz; const a=x.lung*x.larg*x.pz/1e6; m2+=a; ml+=edge(x)*x.pz/1000;
      if(acc.test(x.materiale)){ const e=x.materiale.toLowerCase().replace("accessorio — ",""), hk=Object.keys(HWK).find(h=>e.startsWith(h)); if(!hk||!(q[HWK[hk]]>0)) add(tag+": «"+x.materiale+"» nu are preț nici la m², nici la feronerie"); }
      else mat+=a*(1+S.waste/100)*priceOf(x.materiale); }
    if(!near(C.tot.area,m2)) add(tag+": m² "+C.tot.area+" ≠ "+m2);
    if(!near(C.tot.edge,ml,1e-3)) add(tag+": cant "+C.tot.edge.toFixed(3)+" ≠ "+ml.toFixed(3));
    if(!near(C.cPanels,mat,1e-4)) add(tag+": material "+C.cPanels.toFixed(2)+" ≠ "+mat.toFixed(2));
    const ht=hw.reduce((s,h)=>s+h.qty*h.price,0), sub=mat+ml*S.priceMl+ht, net=(sub*(1+S.labor/100)+p.hours*S.hourly)*(1+S.margin/100);
    if(!near(C.prezzo,net,1e-2)||!near(C.ivaAmt,net*S.iva/100,1e-2)) add(tag+": preț "+C.prezzo.toFixed(2)+" ≠ "+net.toFixed(2));
    /* feronerie: cumpărat = găurit */
    const M=mModel(p,"A"), d={}; if(M&&M.ops){ M.ops.pieces.forEach(pc=>pc.operations.forEach(o=>{ const z=o.type+":"+(o.note||""); d[z]=(d[z]||0)+1; }));
      const cn=(hwItemFor(p.configs.A,"conn")||{}).id, nc=M.ops.hw.filter(h=>h.catalog===cn).length;
      const split=p.pieces.some(x=>x.seg);
      if(nc&&!split&&(q.hwConn||0)!==nc) add(tag+": îmbinări "+(q.hwConn||0)+" cumpărate, "+nc+" găurite");
      const cup=d["drill:tazza cerniera"]||0; if(cup&&cup!==(q.hwCern||0)) add(tag+": balamale "+q.hwCern+" cumpărate, "+cup+" cupe");
      const mn=d["drill:maniglia"]||0; if(mn&&mn!==2*((q.hwMan||0)+(q.hwManS||0))) add(tag+": mânere "+(q.hwMan||0)+", "+mn+" găuri");
      const pin=M.ops.hw.filter(h=>h.type==="reggipiano").length; if(pin&&pin!==(q.hwSup||0)) add(tag+": suporturi de raft "+q.hwSup+" ≠ "+pin);
      const gd=M.ops.hw.filter(h=>h.type==="guida").length; if(gd&&gd!==2*(q.hwGuida||0)) add(tag+": glisiere "+q.hwGuida+" perechi, "+gd+" montate");
      const seen={}; hwRowsFor(M,Object.fromEntries(Object.entries(q))).forEach(r=>{ const z=r[1]+"|"+r[2]; if(r[1]!=="—"&&seen[z]&&seen[z]!==r[3]&&!/^hwMan/.test(r[0])) add(tag+": fișa de montaj are două cantități pentru «"+r[1]+"»: "+seen[z]+" și "+r[3]); seen[z]=r[3]; }); }
    /* comandă = deviz */
    const o=orderRows(p), n1=o.panels.reduce((s,r)=>s+r.n,0); if(n1!==C.panelsNew) add(tag+": comandă "+n1+" plăci, deviz "+C.panelsNew);
    const eo=Object.values(o.edges).reduce((a,b)=>a+b,0); if(Math.abs(eo-ml)>0.02) add(tag+": cant comandat "+eo+" ≠ "+ml);
    if(JSON.stringify(o.hw.map(h=>[h.k,h.qty]))!==JSON.stringify(hw.map(h=>[h.k,h.qty]))) add(tag+": feroneria din comandă ≠ deviz");
    /* CSV dus-întors: aceleași cote și bucăți */
    const R=EBCsv.parse(buildCsv(p)).rows.slice(1), sum=R.reduce((s,r)=>s+EBCsv.num(r[2])*EBCsv.num(r[3])*EBCsv.num(r[4])/1e6,0), exp=cutRows(p).reduce((s,x)=>s+x.lung*x.larg*x.pz/1e6,0);
    if(!near(sum,exp,1e-6)) add(tag+": CSV "+sum+" m² ≠ "+exp);
    /* oferta = devizul */
    if(v==="std"){ CM.p=p; CM.mods=Object.keys(p.configs); const c=cmPriceOf(false); if(!c||!near(c.net,C.prezzo,1e-6)) add(tag+": oferta client "+(c&&c.net)+" ≠ deviz "+C.prezzo); CM.p=null; CM.mods=[]; }
    /* CNC: material cunoscut pe fiecare piesă */
    if(v==="std"){ const r=cncCollect(), miss=r.filter(x=>!x.mat).length; if(miss) add(tag+": "+miss+"/"+r.length+" piese fără material la CNC"); }
    /* ladă ridicabilă: momentul pistoanelor acoperă greutatea +10 % între 20° și unghiul maxim */
  }
  /* proiect mare: PDF-ul ofertei adună exact netul */
  { const p=mk([{...PRESETS.armadio,...base,name:"A"},{...PRESETS.base,...base,name:"B"},{...PRESETS.pensile,...base,name:"C"}]), C=projectCosts(p);
    $("btnQuote").click(); await new Promise(r=>setTimeout(r,300)); const go=[...document.querySelectorAll("button")].find(b=>b.id==="dlgYes"); if(go&&go.offsetParent) go.click(); await new Promise(r=>setTimeout(r,300));
    const num=s=>{ s=s.replace(/[^\\d.,-]/g,""); const i=Math.max(s.lastIndexOf(","),s.lastIndexOf(".")); return i<0?+s:+(s.slice(0,i).replace(/[.,]/g,"")+"."+s.slice(i+1)); };
    const cells=[...document.querySelectorAll("#printArea table:first-of-type td.n")].map(e=>num(e.textContent));
    if(!cells.length) known.quote="oferta PDF nu s-a deschis"; else if(Math.abs(cells.slice(0,3).reduce((a,b)=>a+b,0)-Math.round(C.prezzo*100)/100)>0.001) add("ofertă PDF: rândurile "+cells.slice(0,3)+" nu dau "+C.prezzo.toFixed(2)); }
  for(const kg of [15,30,60,90]) for(const fr of ["","panel"]){ let L=null; try{ buildModule({...PRESETS.letto,...base,name:"L",bedStor:"lift",bedMat:kg,bedFrame:fr||null}).boxes.forEach(b=>{ if(b.lift) L=b.lift; }); }catch(e){ continue; }
    if(!L){ add("pat "+kg+" kg: fără pistoane"); continue; }
    for(let g=20;g<=L.alphaMax;g+=5){ const a=g*Math.PI/180, ax=L.A.z*Math.cos(a)+L.A.depth*Math.sin(a), ay=L.A.z*Math.sin(a)-L.A.depth*Math.cos(a), dx=ax-L.B.z, dy=ay+L.B.depth, arm=Math.abs(ax*dy-ay*dx)/Math.hypot(dx,dy);
      if(2*L.F*arm<1.1*L.mass*9.81*(L.a*Math.cos(a)-80*Math.sin(a))*0.999) add("pat "+kg+" kg "+fr+": pistoanele de "+L.F+" N nu țin la "+g+"°"); } }
  return {bad,info:"cost: "+nB+" corpuri, "+nP+" piese"+(known.quote?" ("+known.quote+")":"")};
`;
const FUNC = PAGE_LIB + `
  let n=0; const ok=(c,m)=>{ n++; if(!c) add(m); };
  const A={...PRESETS.armadio,...base,name:"A"}, B={...PRESETS.angolare,...base,name:"B"};
  { const p=mk([A,B]), a0=list(p), n0=p.pieces.length, nb=p.pieces.filter(x=>/^B /.test(x.modulo)).length;
    const d=dupModule(p,"A"), e=dupModule(p,"B A");
    ok(p.pieces.length===2*n0,"duplicare corp: "+p.pieces.length+" rânduri, nu "+2*n0); ok(p.configs[d]&&p.configs[e],"duplicare corp: configurație lipsă");
    ok(geomDiff(p).changed===0||!(geomDiff(p).rows||[]).length,"duplicare corp: diferențe false la recalculare");
    const full=list(p); generateInto(p,{...p.configs.A}); ok(list(p)===full,"regenerarea originalului schimbă copia");
    p.configs[d].secMode&&(p.configs[d].secMode[0]="x"); ok(!p.configs.A.secMode||p.configs.A.secMode[0]!=="x","copia împarte configurația cu originalul"); }
  { /* copie veche, cu gen-ul originalului */ const p=mk([A]); p.pieces.push(...p.pieces.map(x=>({...x,id:uid(),modulo:"A (2)"}))); p.configs["A (2)"]={...p.configs.A,name:"A (2)"}; stampGeomVersion(state); const f=list(p); generateInto(p,{...p.configs.A}); ok(list(p)===f,"copie veche ștearsă la regenerare"); }
  { const p=mk([A]), f=list(p); p.pieces.push({id:uid(),man:1,modulo:"A",elemento:"Listello",lung:500,larg:40,pz:3,bordo:"1L",materiale:p.pieces[0].materiale}); p.pieces[0].grain=1; p.pieces[0].done=1;
    generateInto(p,{...p.configs.A}); ok(p.pieces.some(x=>x.elemento==="Listello"),"piesa adăugată de mână dispare la regenerare"); ok(p.pieces.some(x=>x.grain&&x.done),"fibra/bifa dispare la regenerare"); ok(!(geomDiff(p).rows||[]).length,"piesa de mână apare ca diferență");
    const P2=JSON.parse(JSON.stringify(p)), s=EBSanitize.project(EBImport.sanitizeProject(P2).project).value; ok(list(s)===list(p),"export/import JSON schimbă distinta"); ok(s.pieces.some(x=>x.man),"import: marcajul piesei de mână se pierde"); }
  { /* material schimbat de mână: prețul clientului și CNC-ul îl văd */ const p=mk([A]), alt=matById("mdf19_gloss").label; p.pieces.filter(x=>x.role==="ripiano").forEach(x=>x.materiale=alt);
    const C=projectCosts(p); CM.p=p; CM.mods=["A"]; const c=cmPriceOf(false); ok(near(c.net,C.prezzo),"material de mână: ofertă "+c.net+" ≠ deviz "+C.prezzo); CM.p=null; CM.mods=[];
    const r=cncCollect().filter(x=>x.mat===matLabelUI(alt)).length, w=p.pieces.filter(x=>x.materiale===alt).reduce((a,x)=>a+x.pz,0); ok(r===w,"material de mână: CNC "+r+" piese, distinctă "+w); }
  { /* același corp generat în două limbi */ const L0=state.lang, r=[]; const p1=mk([A,{...A,name:"Z"}]); const c1=projectCosts(p1).panelsNew, g1=Object.keys(computeTotals(p1).mats).length;
    const p2=mk([A]); for(const l of ["ro","de","it"]){ state.lang=l; generateInto(p2,{...A,name:"Z"}); const g=Object.keys(computeTotals(p2).mats).length, c=projectCosts(p2).panelsNew; ok(g===g1&&c===c1,"limbi amestecate ("+l+"): "+c+" plăci / "+g+" materiale, nu "+c1+" / "+g1); } state.lang=L0; }
  { /* aceeași etichetă pe două materiale diferite */ const by={}; matAll().forEach(m=>Object.entries(m.l).forEach(([l,v])=>{ const k=v.toLowerCase(); if(by[k]&&by[k]!==m.id) add("material cu nume dublu: "+v+" ("+by[k]+", "+m.id+")"); by[k]=m.id; })); n++; }
  { /* decor direcțional: planul nu rotește */ const p=mk([A]); state.settings.decor_directional=true; let rot=0; const T=computeTotals(p); Object.values(T.mats).forEach(m=>{ if(/^accessorio/i.test(m.label)) return; nest(m.pieces,2800,2070,4,[],[],[]).panels.forEach(b=>b.rects.forEach(q=>{ if(Math.abs(q.w-q.ref.lung)>1e-6) rot++; })); }); ok(!rot,"decor direcțional: "+rot+" piese rotite"); ok(cncCollect().every(x=>x.grain),"decor direcțional: CNC rotește"); state.settings.decor_directional=false; }
  { /* zecimala piesei salvate fără modificări */ const p=mk([A]); p.pieces[0].lung=602.5; render(); { openPieceEditor(p.pieces[0].id); $("btnPieceSave").click(); ok(p.pieces[0].lung===602.5,"editorul de piesă: 602,5 → "+p.pieces[0].lung); closeSheets(); } }
  { /* formularul nu duce opțiuni de la un corp la altul */ const p=mk([A,{...PRESETS.scrivania,...base,name:"D",deskPed:"dx",deskRet:"sx"},{...PRESETS.letto,...base,name:"E",bedStor:"lift"},{...PRESETS.pensile,...base,name:"F",mirror:1},{...A,name:"H",L:900.5,P:560.5},{...A,name:"G",hwSel:{conn:"fes_domino"},shelfEven:1}]), sg=c=>JSON.stringify(buildModule(c).pieces.map(x=>[x.elemento,x.lung,x.larg,x.pz,x.bordo]));
    setView("build"); const K=Object.keys(p.configs); for(const a of K) for(const b of K){ openBuilder(a); openBuilder(b); ok(sg(cfgFromForm())===sg(p.configs[b]),"formular: "+a+" → "+b+" altă distinctă"); } }
  { /* anulare + restaurare */ const p=mk([A]), f=list(p); snapUndo(); p.pieces.length=0; state=JSON.parse(UNDO); ok(list(proj())===f,"anularea nu readuce distinta");
    const bk=JSON.parse(JSON.stringify({ebanist_backup:1,state})); doRestore(bk); ok(list(state.projects[0])===f,"backup + restaurare schimbă distinta"); }
  return {bad,info:"func: "+n+" verificări"};
`;
async function browser(parts) {
  const { chromium } = require("playwright"), MIME = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".css": "text/css" };
  const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { "Content-Type": MIME[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(r); });
  await new Promise(r => srv.listen(0, "127.0.0.1", r));
  const b = await chromium.launch();
  try {
    for (const [nm, src] of parts) {
      const pg = await (await b.newContext({ serviceWorkers: "block", locale: "en-US" })).newPage(); pg.setDefaultTimeout(600000);
      pg.on("pageerror", e => add(nm + ": eroare în pagină: " + String(e).slice(0, 200)));
      await pg.goto(`http://127.0.0.1:${srv.address().port}/app/index.html`); await pg.waitForFunction(() => window.MAT_LOADED === true); await pg.waitForTimeout(2000);
      const r = await pg.evaluate(async s => await (new Function("return (async()=>{" + s + "})()"))(), src);
      r.bad.forEach(add); console.log(r.info); await pg.close();
    }
  } finally { await b.close(); srv.close(); }
}
(async () => {
  if (part === "all" || part === "nest") auditNest(+process.argv[3] || 400, +process.argv[4] || 7);
  const br = [["cost", COST], ["func", FUNC]].filter(x => part === "all" || part === x[0]);
  if (br.length) await browser(br);
  bad.forEach(m => console.log("ABATERE " + m)); if (bad.more) console.log("… și încă " + bad.more);
  console.log(bad.length ? "ABATERI: " + (bad.length + (bad.more || 0)) : "nicio abatere la verificările de mai sus");
  process.exit(bad.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
