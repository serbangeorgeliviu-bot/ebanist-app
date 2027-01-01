/* ebanist-nest.js — optimizarea tăierii (guillotine, pur, fără DOM).
   Mutat din index.html (5.79.0): aceeași logică, ca să o poată folosi și site-ul și testele.
   nest(piese, L, l, lamă, stoc, cutLW, defecte): `cutLW(piesă)` dă cota de tăiat {L,W} (opțional; fără ea, cota finită).
   `defecte` (D-233, opțional) = zone neutilizabile pe coală: [{id, sheet, x, y, w, h}], mm, originea în colțul stânga-sus al colii
   (x pe lungimea L, y pe lățimea l); `sheet` 0 = fiecare coală întreagă, n ≥ 1 = a n-a coală întreagă folosită în plan.
   Fiecare coală cu defecte pornește cu zonele TĂIATE din arbore (aceleași tăieri de ghilotină, cu lama): frunza zonei e ocupată,
   deci nicio piesă nu o atinge și nicio tăiere nu e inventată de dragul ei. Fără defecte, rezultatul e cel de dinainte.
   `groups` (D-277, opțional, din ebanist-grain.js) = fronturi cu fibră continuă: [{id, name, axis:"x"|"y", parts:[{ref,w,h,swap}]}].
   `norotAll` (opțional) = decor direcțional pe tot proiectul: nicio piesă nu se rotește.
   Un grup se așază ca O fâșie care nu se rotește și se desparte apoi cu lama, în ordinea lui; dreptunghiurile lui poartă
   `set:{id,name,k,n,swap}`. Un grup care nu încape se taie pe bucăți (fibra blocată) și e raportat în `grainInfo.failed`. */
(function (root) {
"use strict";
function gNode(x,y,w,h){ return {x,y,w,h,ref:null,dir:null,at:0,a:null,b:null}; }

/* frunza ocupată de o zonă de defect: nu e piesă (nu intră în seq, în rects, în `used`), dar nu e nici liberă */
const G_DEFECT={defect:true};
const G_EPS=1e-6;

/* taie din frunza liberă `n` dreptunghiul [x1,x2]×[y1,y2] (inclus în n) cu tăieri de la un cant la altul, ca orice altă tăiere.
   Un rest mai îngust decât lama nu se mai taie: se lipește de zonă (acel fir e oricum pierdut în tăiere). */
function gCarve(n,x1,y1,x2,y2,kerf){
  if(y1-n.y<=kerf+G_EPS) y1=n.y;
  if(n.y+n.h-y2<=kerf+G_EPS) y2=n.y+n.h;
  if(x1-n.x<=kerf+G_EPS) x1=n.x;
  if(n.x+n.w-x2<=kerf+G_EPS) x2=n.x+n.w;
  let cur=n;
  if(y1>n.y){
    cur.dir="h"; cur.at=y1;
    cur.a=gNode(n.x,n.y,n.w,y1-kerf-n.y);
    cur.b=gNode(n.x,y1,n.w,n.y+n.h-y1);
    cur=cur.b;
  }
  if(y2<cur.y+cur.h-G_EPS){
    const ye=cur.y+cur.h;
    cur.dir="h"; cur.at=y2+kerf;
    cur.a=gNode(cur.x,cur.y,cur.w,y2-cur.y);
    cur.b=gNode(cur.x,y2+kerf,cur.w,ye-y2-kerf);
    cur=cur.a;
  }
  if(x1>cur.x){
    cur.dir="v"; cur.at=x1;
    cur.a=gNode(cur.x,cur.y,x1-kerf-cur.x,cur.h);
    cur.b=gNode(x1,cur.y,cur.x+cur.w-x1,cur.h);
    cur=cur.b;
  }
  if(x2<cur.x+cur.w-G_EPS){
    const xe=cur.x+cur.w;
    cur.dir="v"; cur.at=x2+kerf;
    cur.a=gNode(cur.x,cur.y,x2-cur.x,cur.h);
    cur.b=gNode(x2+kerf,cur.y,xe-x2-kerf,cur.h);
    cur=cur.a;
  }
  cur.ref=G_DEFECT;
}

/* zona, tăiată la marginile colii; null dacă nu rămâne nimic în coală sau datele sunt nefinite */
function gClip(d,L,W){
  const x=+d.x, y=+d.y, w=+d.w, h=+d.h;
  if(!isFinite(x)||!isFinite(y)||!isFinite(w)||!isFinite(h)||w<=0||h<=0) return null;
  const x1=Math.max(0,x), y1=Math.max(0,y), x2=Math.min(L,x+w), y2=Math.min(W,y+h);
  if(x2-x1<=G_EPS||y2-y1<=G_EPS) return null;
  return {id:d.id,x:x1,y:y1,w:x2-x1,h:y2-y1};
}

/* o coală (întreagă sau rest) cu zonele ei deja tăiate din arbore */
/* îndreptarea (D-284): `tr`={x,y} = cât se scoate de pe fiecare latură înainte de prima piesă. Coordonatele rămân ale colii brute. */
const G_NOTRIM={x:0,y:0};
function gBoard(L,W,defs,kerf,stock,tr){
  tr=tr||G_NOTRIM;
  const bd={root:gNode(tr.x,tr.y,L-2*tr.x,W-2*tr.y),trim:tr,rects:[],used:0,L:L,W:W,stock:stock||null,defects:[],hasDef:false};
  const list=(defs||[]).map(d=>gClip(d,L,W)).filter(Boolean)
    .sort((a,b)=>a.y-b.y||a.x-b.x||(a.id>b.id?1:a.id<b.id?-1:0));
  for(const d of list){
    bd.defects.push(d); bd.hasDef=true;
    for(const n of gLeaves(bd.root,[])){
      const x1=Math.max(n.x,d.x), y1=Math.max(n.y,d.y), x2=Math.min(n.x+n.w,d.x+d.w), y2=Math.min(n.y+n.h,d.y+d.h);
      if(x2-x1>G_EPS&&y2-y1>G_EPS) gCarve(n,x1,y1,x2,y2,kerf);
    }
  }
  return bd;
}

function gLeaves(n,out){ if(n.a&&n.b){gLeaves(n.a,out);gLeaves(n.b,out);} else if(!n.ref) out.push(n); return out; }

/* mette il pezzo w×h nell'angolo del nodo e taglia il resto.
   Un piazzamento = al massimo due tagli: uno stacca la striscia dal pannello,
   l'altro separa il pezzo dal resto della striscia. Se un avanzo e piu
   sottile della lama non si taglia: quel filo e gia perso nel taglio. */
function gSplit(n,w,h,kerf,rule){
  const dw=n.w-w, dh=n.h-h;
  const horiz = rule==="short" ? (dw<dh) : (dw>=dh);
  let strip=n;
  if(horiz){
    if(dh>kerf){
      n.dir="h"; n.at=n.y+h+kerf;
      n.a=gNode(n.x,n.y,n.w,h);
      n.b=gNode(n.x,n.y+h+kerf,n.w,dh-kerf);
      strip=n.a;
    }
    if(strip.w-w>kerf){
      strip.dir="v"; strip.at=strip.x+w+kerf;
      strip.a=gNode(strip.x,strip.y,w,strip.h);
      strip.b=gNode(strip.x+w+kerf,strip.y,strip.w-w-kerf,strip.h);
      strip=strip.a;
    }
  } else {
    if(dw>kerf){
      n.dir="v"; n.at=n.x+w+kerf;
      n.a=gNode(n.x,n.y,w,n.h);
      n.b=gNode(n.x+w+kerf,n.y,dw-kerf,n.h);
      strip=n.a;
    }
    if(strip.h-h>kerf){
      strip.dir="h"; strip.at=strip.y+h+kerf;
      strip.a=gNode(strip.x,strip.y,strip.w,h);
      strip.b=gNode(strip.x,strip.y+h+kerf,strip.w,strip.h-h-kerf);
      strip=strip.a;
    }
  }
  return strip;
}

function gScore(n,w,h,pick){
  if(pick==="area") return n.w*n.h-w*h;                       // best area fit
  return Math.min(n.w-w,n.h-h);                                // best short side fit
}

/* fâșia unui grup, despărțită în piese: câte o tăiere între ele, cu lama, în ordinea grupului */
function gStrip(bd,leaf,g,kerf){
  const n=g.parts.length, v=g.axis==="x"; let cur=leaf;
  g.parts.forEach((q,i)=>{
    if(i<n-1){
      if(v){
        cur.dir="v"; cur.at=cur.x+q.w+kerf;
        cur.a=gNode(cur.x,cur.y,q.w,cur.h); cur.b=gNode(cur.at,cur.y,cur.w-q.w-kerf,cur.h);
      } else {
        cur.dir="h"; cur.at=cur.y+q.h+kerf;
        cur.a=gNode(cur.x,cur.y,cur.w,q.h); cur.b=gNode(cur.x,cur.at,cur.w,cur.h-q.h-kerf);
      }
    }
    const nd=i<n-1?cur.a:cur, set={id:g.id,name:g.name,k:i+1,n:n,swap:!!q.swap};
    nd.ref=q.ref; nd.w=q.w; nd.h=q.h; nd.set=set;
    bd.rects.push({x:nd.x,y:nd.y,w:q.w,h:q.h,ref:q.ref,set:set});
    bd.used+=q.w*q.h;
    cur=cur.b;
  });
}

function gPlace(bd,it,kerf,rule,pick){
  const free=gLeaves(bd.root,[]);
  let best=null,bw=0,bh=0,bs=Infinity;
  for(const n of free){
    for(const [w,h] of (it.norot?[[it.w,it.h]]:[[it.w,it.h],[it.h,it.w]])){
      if(w>n.w||h>n.h) continue;
      const s=gScore(n,w,h,pick);
      if(s<bs){ bs=s; best=n; bw=w; bh=h; }
    }
  }
  if(!best) return false;
  const leaf=gSplit(best,bw,bh,kerf,rule);
  if(it.group){ leaf.w=bw; leaf.h=bh; gStrip(bd,leaf,it.group,kerf); return true; }
  leaf.ref=it.ref; leaf.w=bw; leaf.h=bh;
  bd.rects.push({x:leaf.x,y:leaf.y,w:bw,h:bh,ref:it.ref});
  bd.used+=bw*bh;
  return true;
}

function gPack(items,PL,PW,kerf,rule,pick,stock,defs){
  const boards=[];
  // i ritagli si provano dal piu piccolo: si consuma il magazzino e si
  // tengono interi i pannelli nuovi
  const pool=(stock||[]).slice().sort((a,b)=>a.L*a.W-b.L*b.W);
  const taken=new Set();
  const dfs=defs||[];
  /* fiecare coală nouă fără defecte primește cel puțin o piesă: limita crește cu numărul de piese; o piesă care nu se poate pune ajunge în `left`
     (raportată), nu golește tot planul */
  const lim=400+items.length, left=[];
  let newNo=0;
  /* D-340: locul liber al unei coli numai scade. Unde n-a încăput o piesă, nu mai încape nici una la fel, deci coala nu se mai încearcă:
     același plan, dar 2000 de bucăți nu mai blochează ecranul. */
  const from=new Map();
  for(const it of items){
    let done=false;
    const key=it.w+"|"+it.h+"|"+(it.norot?1:0);
    let j=from.get(key)||0;
    for(;j<boards.length;j++){ if(gPlace(boards[j],it,kerf,rule,pick)){done=true;break;} }
    from.set(key,j);
    if(done) continue;
    for(let i=0;i<pool.length&&!done;i++){
      if(taken.has(i)) continue;
      const s=pool[i];
      const fits=it.norot?(it.w<=s.L&&it.h<=s.W)
                         :((it.w<=s.L&&it.h<=s.W)||(it.h<=s.L&&it.w<=s.W));
      if(!fits) continue;
      const bd=gBoard(s.L,s.W,s.defects,kerf,s);
      if(gPlace(bd,it,kerf,rule,pick)){ taken.add(i); boards.push(bd); done=true; }
    }
    if(done) continue;
    /* coală nouă. Una cu defecte care nu primește piesa rămâne în listă (poate o ia o piesă mai mică) și se trece la următoarea;
       dacă la sfârșit a rămas goală, nu se folosește deloc. */
    for(;;){
      if(++newNo>lim){ it.defect=true; left.push(it); break; }   // numai cu zone de defect: nicio coală n-o primește
      const bd=gBoard(PL,PW,dfs.filter(d=>!d.sheet||d.sheet===newNo),kerf,null,it.tr);
      bd.sheetNo=newNo;
      boards.push(bd);
      if(gPlace(bd,it,kerf,rule,pick)) break;
      if(!bd.hasDef){ boards.pop(); newNo--; left.push(it); break; }
    }
  }
  const used=boards.filter(b=>b.rects.length);
  used.left=left;
  used.lost=boards.filter(b=>!b.rects.length).map(b=>b.sheetNo);
  return used;
}

/* il ritaglio piu grande rimasto sull'ultimo pannello: e quello che
   torna in magazzino, quindi a parita di pannelli vince chi lo lascia grande */
function gBiggestFree(bd){
  let m=0; for(const n of gLeaves(bd.root,[])) m=Math.max(m,n.w*n.h); return m;
}

const G_ORDERS=[
  (a,b)=>b.w*b.h-a.w*a.h,
  (a,b)=>Math.max(b.w,b.h)-Math.max(a.w,a.h) || b.w*b.h-a.w*a.h,
  (a,b)=>Math.min(b.w,b.h)-Math.min(a.w,a.h) || b.w*b.h-a.w*a.h,
  (a,b)=>(b.w+b.h)-(a.w+a.h),
  (a,b)=>b.h-a.h || b.w-a.w,
  (a,b)=>b.w-a.w || b.h-a.h,
];

function nest(piecesIn,PL,PW,kerf,stock,cutLW,defects,groups,norotAll,trim){
  const all=(skip)=>{ const out=[];
    for(const x of piecesIn){ const c=cutLW?cutLW(x):{L:x.lung,W:x.larg}; for(let i=(skip&&skip.get(x))||0;i<x.pz;i++) out.push({w:c.L,h:c.W,ref:x,norot:!!(norotAll||x.grain)}); }
    return out; };
  /* D-277: bucățile din grupuri ies din rândurile lor și intră ca fâșie */
  const gs=(groups||[]).filter(g=>g&&g.parts&&g.parts.length>1), taken=new Map();
  gs.forEach(g=>g.parts.forEach(q=>taken.set(q.ref,(taken.get(q.ref)||0)+1)));
  const items=all(taken), failed=[];
  const fitsAny=(w,h)=>(w<=PL&&h<=PW)||(h<=PL&&w<=PW);
  const defs=(defects||[]).map(d=>({id:d.id,sheet:Math.max(0,d.sheet|0),x:+d.x,y:+d.y,w:+d.w,h:+d.h}))
    .filter(d=>gClip(d,PL,PW));
  const stockDef=(stock||[]).some(s=>s.defects&&s.defects.length);
  const hasDefects=defs.length>0||stockDef;
  const allDefs=defs.filter(d=>!d.sheet);
  const fitsStock=it=>(stock||[]).some(s=>it.norot?(it.w<=s.L&&it.h<=s.W):((it.w<=s.L&&it.h<=s.W)||(it.h<=s.L&&it.w<=s.W)));
  /* Îndreptarea privește numai coala nouă: restul din stoc are deja marginile tăiate. O piesă care intră doar pe coala întreagă o primește
     neîndreptată pe direcția aceea (bd.trim spune cât s-a scos de fapt), nu dispare din plan. */
  const T=Math.max(0,+trim||0), TR=T?[{x:T,y:T},{x:0,y:T},{x:T,y:0},G_NOTRIM]:[G_NOTRIM];
  const trimFor=it=>TR.find(q=>{ const L=PL-2*q.x, W=PW-2*q.y;
    return ((it.w<=L&&it.h<=W)||(!it.norot&&it.h<=L&&it.w<=W))&&(!allDefs.length||gPlace(gBoard(PL,PW,allDefs,kerf,null,q),Object.assign({},it),kerf,"short","short")); });
  const todo=[],skipped=[];
  for(const g of gs){
    const sum=k=>g.parts.reduce((a,q)=>a+q[k],0)+(g.parts.length-1)*kerf, mx=k=>Math.max.apply(null,g.parts.map(q=>q[k]));
    const it={w:g.axis==="x"?sum("w"):mx("w"),h:g.axis==="x"?mx("h"):sum("h"),group:g,norot:true};
    it.tr=trimFor(it);
    const ok=fitsStock(it)||!!it.tr;
    if(ok&&it.w<=PL&&it.h<=PW) todo.push(it);
    else { failed.push({id:g.id,name:g.name,w:it.w,h:it.h}); g.parts.forEach(q=>items.push({w:q.w,h:q.h,ref:q.ref,norot:true})); }
  }
  for(const it of items){
    const fits=it.norot?(it.w<=PL&&it.h<=PW):fitsAny(it.w,it.h);
    if(!fits){ (fitsStock(it)?todo:skipped).push(it); continue; }   // mai mare decât coala, dar intră pe un rest din stoc
    /* o piesă care încape pe coală curată, dar nu pe una cu zonele care se repetă pe fiecare coală: nu se pune nicăieri */
    it.tr=trimFor(it);
    if(!it.tr&&!fitsStock(it)){
      it.defect=true; skipped.push(it); continue;
    }
    todo.push(it);
  }
  // conta i pannelli NUOVI, non i ritagli: quelli sono gia pagati
  const rank=r=>({left:r.left.length, neu:r.filter(b=>!b.stock).length, st:r.filter(b=>b.stock).length,
                  free:r.length?gBiggestFree(r[r.length-1]):0});
  const solve=(dd,stk,what)=>{
    let best=null,bestR=null;
    for(const ord of G_ORDERS) for(const rule of ["short","long"]) for(const pick of ["short","area"]){
      const r=gPack((what||todo).slice().sort(ord),PL,PW,kerf,rule,pick,stk,dd);
      const s=rank(r);
      if(bestR&&s.left!==bestR.left){ if(s.left<bestR.left){ best=r; bestR=s; } continue; }
      if(!bestR || s.neu<bestR.neu || (s.neu===bestR.neu && s.st<bestR.st) ||
         (s.neu===bestR.neu && s.st===bestR.st && s.free>bestR.free)){ best=r; bestR=s; }
    }
    return {best,bestR};
  };
  const run=solve(defs,stock), best=run.best;
  ((best&&best.left)||[]).forEach(it=>{ if(it.group) it.group.parts.forEach(q=>skipped.push({w:q.w,h:q.h,ref:q.ref,norot:true})); else skipped.push(it); });
  const info={extra:0,lost:(best&&best.lost)||[],blocked:skipped.filter(x=>x.defect).length};
  if(hasDefects&&run.bestR){
    /* cât costă zonele: aceleași piese pe coli fără defecte (panouri noi în plus) */
    const clean=solve([],(stock||[]).map(s=>({L:s.L,W:s.W,id:s.id})));
    if(clean.bestR) info.extra=Math.max(0,run.bestR.neu-clean.bestR.neu);
  }
  const grainInfo={extra:0,failed:failed};
  if(gs.length&&run.bestR){
    /* cât costă fibra continuă: aceleași piese, fără grupuri (panouri noi în plus) */
    const out=new Set(skipped.map(x=>x.ref)), free=solve(defs,stock,all().filter(x=>!out.has(x.ref)));
    if(free.bestR) grainInfo.extra=Math.max(0,run.bestR.neu-free.bestR.neu);
  }
  const panels=(best||[]).map(bd=>{
    bd.eff=bd.used/(bd.L*bd.W)*100;
    bd.cuts=gCuts(bd.root);
    bd.seq=gSeq(bd.root);
    bd.free=gLeaves(bd.root,[]).map(n=>({x:Math.round(n.x),y:Math.round(n.y),w:Math.floor(n.w+G_EPS),h:Math.floor(n.h+G_EPS)}));   // restul nu se rotunjește în sus: intră în stoc
    bd.sheetNo=bd.stock?0:bd.sheetNo;
    return bd;
  });
  return {panels,skipped,defectInfo:info,grainInfo};
}

/* sequenza dei tagli, in profondita: stacchi una striscia e la finisci
   subito, poi passi al resto. Per livelli l'ordine sarebbe equivalente
   sulla carta, ma ti farebbe posare e riprendere lo stesso pezzo dieci volte. */
function gHas(n){ return n.a&&n.b ? (gHas(n.a)||gHas(n.b)) : !!(n.ref&&n.ref!==G_DEFECT); }
function gCuts(root){
  const out=[];
  (function walk(n){
    if(!(n.a&&n.b)) return;
    /* o tăiere care desparte doar rest de rest sau de zona de defect nu se face */
    if(n.dir&&(gHas(n.a)||gHas(n.b))) out.push({dir:n.dir,at:n.at,x:Math.round(n.x),y:Math.round(n.y),
                        w:Math.round(n.w),h:Math.round(n.h)});
    walk(n.a); walk(n.b);
  })(root);
  return out;
}

/* ordinea pieselor pe panou = ordinea în care le eliberează tăierile (arborele, în adâncime, `a` înainte de `b`):
   aceeași ordine ca în gCuts. Fiecare frunză cu piesă poartă exact dreptunghiul din `rects` (x, y, w, h, ref).
   «La circular» (D-232) merge pe ea: o piesă după alta, fără să sară prin panou. */
function gSeq(root){
  const out=[];
  (function walk(n){
    if(n.a&&n.b){ walk(n.a); walk(n.b); }
    else if(n.ref&&n.ref!==G_DEFECT){ const o={x:n.x,y:n.y,w:n.w,h:n.h,ref:n.ref}; if(n.set) o.set=n.set; out.push(o); }
  })(root);
  return out;
}

root.EBNest = { nest: nest, gCuts: gCuts, gLeaves: gLeaves, gSeq: gSeq };
})(typeof globalThis !== "undefined" ? globalThis : this);
