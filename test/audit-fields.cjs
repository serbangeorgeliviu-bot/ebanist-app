/* Ebanist — auditul câmpurilor (D-331): fiecare tip de corp, fiecare câmp din Constructor × valori greșite (gol, 0, negativ, zecimale, prea mare), fiecare opțiune din liste.
 * Cade (cod 1) la: eroare în pagină, NaN/undefined în formular, piese, 3D sau text, piesă ori cutie negativă, pagină înghețată.
 * Un refuz spus omului (mesaj de eroare al corpului, control roșu) nu e greșeală.
 *   node audit-fields.cjs                 tot, pe părți (JOBS = câte browsere odată, implicit 2)
 *   node audit-fields.cjs <partea> <din>  o parte
 * Cere Chromium; nu intră în `test:full`. */
const {start}=require("./audit-buttons.cjs");const [,,sh,ns=1]=process.argv;
if(sh===undefined){ const N=22,jobs=Array.from({length:N},(_,i)=>i); let bad=0;
  const run=()=>{ const i=jobs.shift(); if(i===undefined) return Promise.resolve(); return new Promise(r=>{ const c=require("child_process").spawn(process.execPath,[__filename,String(i),String(N)],{stdio:"inherit"}); const t=setTimeout(()=>{ console.log("ÎNGHEȚAT partea",i); c.kill("SIGKILL"); },20*60000); c.on("close",k=>{ clearTimeout(t); if(k) bad++; r(run()); }); }); };
  Promise.all(Array.from({length:+(process.env.JOBS||2)},run)).then(()=>{ console.log(bad?"părți cu probleme: "+bad:"niciun câmp nu strică nimic"); process.exit(bad?1:0); });
} else (async()=>{const {pg,log,close}=await start({ctx:{viewport:{width:1366,height:900},isMobile:false,hasTouch:false}});
const names=await pg.evaluate(()=>{try{sxSet&&sxSet("full")}catch(e){}closeSheets();setView("build");return Object.keys(PRESETS)});let N=0;const agg=new Map();const put=(k,x)=>{const a=agg.get(k)||[];a.push(x);agg.set(k,a)};
for(const [i,nm] of names.entries()){ if(i%ns!=sh)continue; log.length=0;
 const r=await pg.evaluate(async nm=>{const out=[];const w=ms=>new Promise(r=>setTimeout(r,ms));const base=()=>{buildLoad({...JSON.parse(JSON.stringify(PRESETS[nm])),name:"Probă"},"__body");drawPreview()};
  base();document.querySelectorAll("#v-build details").forEach(d=>d.open=true);await w(300);
  const vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&!e.disabled&&(!e.checkVisibility||e.checkVisibility())};
  const F=[...document.querySelectorAll("#v-build input[type=number],#v-build select,#v-build input[type=text],#v-build input[type=checkbox]")].filter(e=>e.id&&vis(e)).map(e=>e.id);let n=0;
  const RX=/\bundefined\b|\bNaN\b|\bInfinity\b|\[object/;
  for(const id of F){ const e0=document.getElementById(id); if(!e0)continue; const t=e0.tagName==="SELECT"?"s":e0.type;
   const vals=t==="s"?[...e0.options].filter(o=>!o.disabled).map(o=>o.value):t==="checkbox"?[true,false]:t==="text"?["","<b>x</b>","a\"'&"]:["","0","-5","12.5","3","99999","1e9"];
   const sample=vals.length>14?vals.filter((_,i)=>i%Math.ceil(vals.length/14)===0):vals;
   for(const v of sample){ base(); const e=document.getElementById(id); if(!e||!vis(e))continue; n++; const t0=performance.now();
    try{ if(t==="checkbox")e.checked=v;else e.value=v; e.dispatchEvent(new Event("input",{bubbles:true}));e.dispatchEvent(new Event("change",{bubbles:true})); }catch(x){out.push(["THROW",id,v,String(x.stack).slice(0,200)]);continue}
    let c=null;try{c=cfgFromForm()}catch(x){out.push(["FORM",id,v,String(x.stack).slice(0,200)]);continue}
    (function walk(o,p){for(const k in o){const q=o[k];if(typeof q==="number"&&!isFinite(q))out.push(["NANCFG",id,v,p+k]);else if(q&&typeof q==="object")walk(q,p+k+".")}})(c,"");
    /* piesa absurdă a unui corp oprit de un control roșu nu ajunge nicăieri: nu e greșeală */ const stop=()=>{try{const q={id:"t",name:"t",pieces:[],configs:{},geomVersion:GEOM_VERSION};generateInto(q,c);return !assertExportable(q).ok}catch(x){return true}};
    let b=null,err=null;try{b=buildModule(c)}catch(x){err=x}
    if(err&&/^(TypeError|ReferenceError|RangeError)/.test(String(err)))out.push(["JSERR",id,v,String(err.stack).slice(0,260)]);
    if(err&&RX.test(err.message))out.push(["MSG",id,v,err.message.slice(0,160)]);
    if(b){ for(const q of b.pieces){ if(!(q.lung>0)||!(q.larg>0)||!(q.pz>0)||q.pz%1||q.lung>20000||q.pz>400||RX.test(q.elemento+q.bordo)){if(!stop())out.push(["PIECE",id,v,JSON.stringify([q.elemento,q.lung,q.larg,q.pz,q.bordo])]);break} }
      if(b.boxes.length>3000)out.push(["HUGE",id,v,b.boxes.length]); for(const q of b.boxes){if([q.x0,q.x1,q.y0,q.y1,q.z0,q.z1].some(z=>!isFinite(z))){out.push(["BOXNAN",id,v,q.role]);break} if(q.x1<q.x0-.01||q.y1<q.y0-.01||q.z1<q.z0-.01){if(!stop())out.push(["BOXNEG",id,v,JSON.stringify([q.role,q.sub,q.x0,q.x1,q.y0,q.y1,q.z0,q.z1])]);break}} }
    const dt=performance.now()-t0;if(dt>2500)out.push(["SLOW",id,v,Math.round(dt)]);
    const tx=document.getElementById("v-build").innerText;const m=tx.match(new RegExp(".{0,50}("+RX.source+").{0,40}"));if(m)out.push(["TEXT",id,v,m[0]]);
    if(n%25===0)await w(0);
   }} return {n,f:F.length,out};},nm).catch(e=>({n:0,out:[["CRASH",nm,"",e.message.slice(0,300)]]}));
 N+=r.n; for(const o of r.out)put(o[0]+" "+o[1]+" ="+o[2],nm+": "+o[3]); for(const l of new Set(log.map(x=>x.slice(0,220))))put("LOG "+l,nm); 
}
const real=[...agg].filter(([k])=>!/^LOG warning (viewer3d|ops|corp)/.test(k)&&!/^LOG DIALOG/.test(k));for(const [k,a] of real)console.log(k,"×"+a.length,"|",a[0]);console.log("partea",sh,"încercări",N,real.length?"PROBLEME "+real.length:"ok");await close();process.exit(real.length||!N?1:0);})().catch(e=>{console.log("FAIL",e.message);process.exit(1)})
