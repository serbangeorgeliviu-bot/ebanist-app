/* Ebanist — auditul butoanelor (D-329): un robot deschide fiecare ecran și fiecare foaie, apasă fiecare buton, listă și bifă, de la aceeași stare de pornire,
 * și raportează: DEAD = nimic nu s-a schimbat (nici pagina, nici 3D-ul), ERR = eroare în pagină, COVERED = butonul e acoperit de altceva, NAV = pagina s-a reîncărcat,
 * TOAST = mesaj cu undefined/NaN. Cad (cod 1) numai DEAD și ERR care nu sunt explicate în OK_LIST.
 *
 *   node audit-buttons.cjs                       toate ecranele, telefon și PC, câte două odată (câteva zeci de minute)
 *   node audit-buttons.cjs <ecran> <phone|pc> [partea] [din câte părți]
 *   FREE=1 = fără Pro;  JOBS=n = câte browsere odată;  LIM=secunde pentru o parte
 * Cere Chromium; nu intră în `test:full`. */
const OK_LIST=[
  [/AR upload: Error: upload 404/,"încărcarea modelului AR cere serverul"],
  [/shPhotoAI → paBody>select.*DEAD/,"alegerea se citește la trimitere, nu schimbă ecranul"],
];
const HOOK=`
;window.__A={R:()=>R};
`;
const http=require("http"),fs=require("fs"),path=require("path");let chromium; try{ ({chromium}=require("playwright")); }catch(e){ ({chromium}=require("/opt/node22/lib/node_modules/playwright")); }
const root=path.resolve(process.env.ROOT||path.join(__dirname,".."));
const CSP=(fs.readFileSync(root+"/netlify.toml","utf8").match(/Content-Security-Policy = "([^"]+)"/)||[])[1]||"";
const FILES=new Map(); (function walk(d,u){ for(const e of fs.readdirSync(d,{withFileTypes:true})){ if(/^(\.|node_modules$|social$|android$|ios$|test$)/.test(e.name)) continue; const p=path.join(d,e.name); if(e.isDirectory()) walk(p,u+e.name+"/"); else if(e.isFile()) FILES.set(u+e.name,p); } })(root,"/");
const start=async(o={})=>{
 const srv=http.createServer((q,r)=>{/* numai fișiere din repo: lista se face o dată la pornire, cererea doar alege din ea */
 let u; try{ u=decodeURIComponent(q.url.split("?")[0]); }catch(x){ u=""; } if(u.endsWith("/")) u+="index.html"; const f=FILES.get(u); if(!f){r.statusCode=404;return r.end();}
 r.setHeader("content-type",{".html":"text/html",".js":"text/javascript",".json":"application/json",".css":"text/css",".svg":"image/svg+xml",".png":"image/png",".jpg":"image/jpeg",".webp":"image/webp",".avif":"image/avif",".woff2":"font/woff2",".webmanifest":"application/manifest+json"}[path.extname(f)]||"application/octet-stream");if(CSP)r.setHeader("Content-Security-Policy",CSP);if(f.endsWith("/viewer3d.js")){return r.end(fs.readFileSync(f,"utf8")+HOOK);}fs.createReadStream(f).pipe(r);});
 await new Promise(r=>srv.listen(0,"127.0.0.1",r));
 const b=await chromium.launch({executablePath:process.env.CHROME_PATH||["/opt/pw-browsers/chromium"].find(p=>fs.existsSync(p)),args:["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--no-sandbox"]});
 const ctx=await b.newContext(Object.assign({viewport:{width:412,height:915},isMobile:true,hasTouch:true,serviceWorkers:"block",acceptDownloads:true},o.ctx||{}));
 await ctx.addInitScript((free)=>{ if(!free)try{ if(!localStorage.getItem("ebanist_lic")) localStorage.setItem("ebanist_lic",JSON.stringify({kind:"stripe",key:"comp_TESTTESTTESTTESTTESTTEST",plan:"enterprise",status:"active",activated:true,checkedAt:Date.now()})); }catch(e){}
  window.print=()=>{window.__printed=(window.__printed||0)+1}; window.open=(u)=>{window.__opened=(window.__opened||[]).concat(u);return null}; },!!o.free);
 const pg=await ctx.newPage(); pg.setDefaultTimeout(60000); const log=[]; 
 pg.on("pageerror",e=>log.push("PAGEERR "+String(e.stack||e).slice(0,500)));
 pg.on("console",m=>{const x=m.text();if((m.type()==="error"||m.type()==="warning")&&!/ERR_|Failed to load resource|GPU stall|swiftshader|GL Driver/i.test(x))log.push(m.type()+" "+x.slice(0,400));});
 pg.on("dialog",d=>{log.push("DIALOG "+d.message().slice(0,100));d.dismiss().catch(()=>{})});
 const url=`http://127.0.0.1:${srv.address().port}/app/index.html?lang=ro`;
 await pg.goto(url);await pg.waitForFunction(()=>window.MAT_LOADED===true&&window.GL3D);await pg.waitForTimeout(3300);
 await pg.evaluate(()=>closeSheets());await pg.waitForTimeout(400);
 return {b,ctx,pg,log,srv,url,close:async()=>{await b.close();srv.close();}};
};
const [,,view,dev="phone",sh="0",ns="1"]=process.argv;
if(require.main!==module) module.exports={start,FILES,chromium,http,fs};   /* audit-fields și audit-site folosesc același server și browser */
else if(!view){
  const jobs=[]; for(const d of ["phone","pc"]) for(const [v,n] of [["projects",2],["build",4],["summary",2],["survey",1],["list",1],["nest",1],["kitchen",1],["cnc",1],["client",1],["site",1]]) for(let i=0;i<n;i++) jobs.push([v,d,i,n]);
  let bad=0; const run=()=>{ const j=jobs.shift(); if(!j) return Promise.resolve(); return new Promise(r=>{ const c=require("child_process").spawn(process.execPath,[__filename,...j.map(String)],{stdio:["ignore","pipe","inherit"]}); let o=""; c.stdout.on("data",x=>o+=x); c.on("close",k=>{ if(k) bad++; console.log("== "+j.join(" ")+"\n"+o); r(); }); }).then(run); };
  Promise.all(Array.from({length:+(process.env.JOBS||2)},run)).then(()=>{ console.log(bad?"părți cu probleme: "+bad:"nicio comandă fără efect, nicio eroare"); process.exit(bad?1:0); });
} else
(async()=>{const S=await start({free:!!process.env.FREE,ctx:dev==="pc"?{viewport:{width:1366,height:800},isMobile:false,hasTouch:false}:{}});const {pg,log,close,url}=S;let downloads=0;pg.on("download",()=>downloads++);
const T0=Date.now(),LIM=+(process.env.LIM||1200)*1000;
/* «client» și «site» nu sunt ecrane din meniu, ci moduri peste aplicație */
const MODE={client:"#clientMode",site:"#siteMode"}, base=MODE[view]?"projects":view, ROOT_SEL=MODE[view]||"#v-"+view;
const setup=async()=>{ await pg.evaluate(async()=>{ document.head.insertAdjacentHTML("beforeend","<style>*{transition:none!important}</style>"); if(!state.projects.some(p=>p.name==="AUDIT")){ await demoLoad("bedroom"); const p=proj(); delete p.showcase; delete p.demo; p.name="AUDIT";
   const keep=Object.keys(p.configs).filter((n,i)=>[0,6,9].includes(i)); for(const n of Object.keys(p.configs)) if(!keep.includes(n)){delete p.configs[n]; if(p.layout)delete p.layout[n];}
   p.pieces=p.pieces.filter(x=>keep.includes(x.modulo)); state.seenIntro=1; persist(); }
  state.settings.intro=0; window.__snap=JSON.stringify(state); window.__view=0;
  window.__fx=0; window.__fxl=[]; const hit=(k)=>{window.__fx++; if(window.__fxl.length<6)window.__fxl.push(k)};
  new MutationObserver(L=>{for(const m of L){const e=m.target.nodeType===1?m.target:m.target.parentElement; if(!e)continue; if(e.id==="vTip"||e.closest&&e.closest("#vTip,.vfoot.tip"))continue; if(m.type==="attributes"&&m.attributeName==="class"&&e.classList.contains("vfoot"))continue; if(m.type==="attributes"&&/^(aria-label|tabindex|data-auto-lbl)$/.test(m.attributeName))continue; if(m.type==="attributes"&&m.oldValue===e.getAttribute(m.attributeName))continue; hit(m.type+":"+(e.id||e.className||e.tagName));}}).observe(document.documentElement,{subtree:true,childList:true,attributes:true,characterData:true,attributeOldValue:true});
  const oc=HTMLInputElement.prototype.click; HTMLInputElement.prototype.click=function(){ if(this.type==="file"){hit("file");return;} return oc.call(this)}; const ac=HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click=function(){hit("anchor"); if(this.download) return; };
  const oo=window.open; window.open=u=>{hit("open");return oo(u)}; window.print=()=>hit("print"); if(navigator.share) navigator.share=async()=>hit("share"); try{navigator.clipboard.writeText=async()=>hit("clip")}catch(e){}
  window.addEventListener("scroll",()=>hit("scroll"),true); window.addEventListener("gl3d-select",()=>hit("select")); 
  document.addEventListener("click",e=>{const a=e.target.closest("a[href]"); if(a&&!/^#/.test(a.getAttribute("href"))){hit("link "+a.getAttribute("href"));e.preventDefault();}},true);
  window.__glk=()=>GL3D.ok?JSON.stringify([GL3D.state,VIEW.yaw,VIEW.pitch,VIEW.zoom,!!GL3D.asmInfo(),__A.R().sig.length]):"";
  window.__reset=(v)=>{ const s=JSON.parse(window.__snap); for(const k of Object.keys(state)) delete state[k]; Object.assign(state,s); try{applyLang()}catch(e){} document.body.classList.contains("client-on")&&clientClose&&clientClose(); if($("bldView").classList.contains("full")) $("btnPrevBig").click(); document.querySelectorAll(".zoomview,.updBar,.rv-card").forEach(e=>e.remove()); {const n=$("dlgNo"),o=$("dlgOverlay"); if(o&&getComputedStyle(o).display!=="none"){ if(n) HTMLElement.prototype.click.call(n);}} closeSheets(); if(GL3D.asmInfo())GL3D.stopAssemble(); if(ownKeys){} asmSel=""; setView(v); };
  var ownKeys=0;
  window.__vis=(root)=>[...root.querySelectorAll("button,[role=button],a[href],summary,select,input[type=checkbox],input[type=radio],.card[data-go]")].filter(e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);return r.width>0&&r.height>0&&c.visibility!=="hidden"&&(!e.checkVisibility||e.checkVisibility())&&!e.disabled&&!e.closest("[hidden]")});
  window.__key=(e)=>e.id?"#"+e.id:(e.closest("[id]")||{}).id+">"+e.tagName.toLowerCase()+[...e.attributes].filter(a=>/^data-/.test(a.name)&&a.name!=="data-auto-lbl").map(a=>"["+a.name+"="+a.value.slice(0,24)+"]").join("")+"|"+(e.textContent||e.value||"").trim().replace(/\s+/g," ").slice(0,28);
 }); };
await setup();
const roots=()=>pg.evaluate(()=>{const s=[...document.querySelectorAll(".sheet.on")].pop();return s?"#"+s.id:"#v-"+currentView});
const list=(sel)=>pg.evaluate(s=>{const r=s==="BODY"?document.body:document.querySelector(s);const m=new Map();window.__vis(r).forEach(e=>{const k=window.__key(e).replace(/=[^\]]*\d[^\]]*\]/g,"=N]");if(!m.has(k))m.set(k,window.__key(e))});return [...m.values()]},sel);
const click=async(sel,key)=>{ log.length=0; let pre; for(let q=0;q<4;q++){ pre=await pg.evaluate(([s,k])=>{const r=s==="BODY"?document.body:document.querySelector(s);if(!r)return{gone:1};const e=window.__vis(r).find(x=>window.__key(x)===k);if(!e)return{gone:1};e.scrollIntoView({block:"center",inline:"center"});const b=e.getBoundingClientRect();const x=b.left+b.width/2,y=b.top+b.height/2;const h=document.elementFromPoint(x,y);const cov=!(h&&(h===e||e.contains(h)||h.contains(e)||(h.closest("label")&&h.closest("label").contains(e))));window.__fx=0;window.__fxl=[];window.__g0=window.__glk();
   window.__sel=e.tagName==="SELECT"?1:0; if(window.__sel){const o=[...e.options].filter(o=>!o.disabled);const n=o[(e.selectedIndex+1)%o.length];if(n&&o.length>1){e.value=n.value;e.dispatchEvent(new Event("input",{bubbles:true}));e.dispatchEvent(new Event("change",{bubbles:true}));}else window.__sel=2;}
   return{x,y,cov:cov?((h&&(h.id||h.className||h.tagName))+""):"",sel:window.__sel,ison:e.classList.contains("on")||e.getAttribute("aria-pressed")==="true"}},[sel,key]); if(pre.gone||!pre.cov||pre.sel)break; await pg.waitForTimeout(220); }
  if(pre.gone)return{gone:1}; await pg.waitForTimeout(30);
  if(!pre.sel){ if(pre.cov) await pg.evaluate(([s,k])=>{const r=s==="BODY"?document.body:document.querySelector(s);const e=window.__vis(r).find(x=>window.__key(x)===k);if(e)e.click()},[sel,key]); else await pg.mouse.click(pre.x,pre.y); }
  await pg.waitForTimeout(260); let post; try{ post=await pg.evaluate(()=>({fx:window.__fx,l:window.__fxl,g:window.__glk()!==window.__g0,sheet:([...document.querySelectorAll(".sheet.on")].pop()||{}).id||"",view:currentView,toast:$("toast").classList.contains("on")?$("toast").textContent:"",client:document.body.classList.contains("client-on")})); }catch(e){post={nav:1}}
  return Object.assign(pre,post,{errs:log.slice()}); };
let badN=0; const out=[]; const rep=(path,k,r)=>{ if(r.cov) dirty=true; const f=[]; if(r.errs&&r.errs.length)f.push("ERR "+[...new Set(r.errs)].join(" || ").slice(0,500)); if(r.cov)f.push("COVERED by "+r.cov); if(!r.fx&&!r.g&&!r.nav&&r.sel!==2)f.push(r.sel?"LISTĂ: se citește la salvare":r.ison?"DEJA ALES":"DEAD"); if(r.nav)f.push("NAV"); if(/undefined|NaN|\bnull\b/.test(r.toast||""))f.push("TOAST "+r.toast); out.push([path,k,f.join(" ; "),r.sheet||r.view,r.toast||""]); if(f.length){ const tx=path+" → "+k+" :: "+f.join(" ; "), ok=OK_LIST.find(x=>x[0].test(tx)); if(!ok&&/ERR |DEAD|TOAST/.test(f.join(" "))) badN++; console.log(tx+(ok?"  ["+ok[1]+"]":"")); } };
const reload=async()=>{ await pg.evaluate(()=>{ try{const s=JSON.parse(window.__snap); s.settings=Object.assign({},s.settings,{intro:0,introSound:0}); for(const k of Object.keys(state)) delete state[k]; Object.assign(state,s); persist();}catch(e){} }).catch(()=>{}); await pg.goto(url); await pg.waitForFunction(()=>window.MAT_LOADED===true&&window.GL3D&&window.GL3D.ok); await pg.waitForTimeout(700); await pg.evaluate(()=>closeSheets()); await setup(); };
const alive=async()=>{ if(!await pg.evaluate(()=>!!window.__reset).catch(()=>0)){ await pg.goto(url); await pg.waitForFunction(()=>window.MAT_LOADED===true&&window.GL3D); await pg.waitForTimeout(3200); await pg.evaluate(()=>closeSheets()); await setup(); } };
let dirty=false; const goto=async(path)=>{ await alive(); if(dirty){ await reload(); dirty=false; } await pg.evaluate(([v,m])=>{window.__reset(v); const sm=document.getElementById("siteMode"); if(sm) sm.hidden=true; if(m==="client") clientOpen(); if(m==="site") EBSiteUI.open();},[base,view]); if(MODE[view]) await pg.waitForTimeout(450); await pg.waitForTimeout(view==="build"?420:120); for(const [sel,k] of path){ const r=await click(sel,k); if(r.gone)return false; } return true; };
await goto([]); const open0=await pg.evaluate(v=>{document.querySelectorAll(v+" details").forEach(d=>d.open=true)},ROOT_SEL); await pg.waitForTimeout(200);
let L=await list(ROOT_SEL); if(view==="projects") L=L.concat(await list("header")); L=L.filter((_,i)=>i%+ns===+sh); let n=0; const sheets=new Set();
for(const k of L){ try{ if(Date.now()-T0>LIM){console.log("TIMEOUT at",k,n,"/",L.length);break;} n++; const root=k.startsWith("#")&&!0?"BODY":"BODY"; await goto([]); await pg.evaluate(v=>{document.querySelectorAll(v+" details").forEach(d=>d.open=true)},ROOT_SEL); let r=await click("BODY",k); if(r.gone)continue; rep(view,k,r);
 if((r.client&&view!=="client")||view!=="site"&&await pg.evaluate(()=>[...document.querySelectorAll("#siteMode,#roomView,.dlg-ov,.zoomview")].some(e=>getComputedStyle(e).display!=="none"))) dirty=true;
 if(r.sheet&&!sheets.has(r.sheet)){ sheets.add(r.sheet); const s1="#"+r.sheet; const L2=await list(s1); for(const k2 of L2){ if(Date.now()-T0>LIM)break; if(!await goto([["BODY",k]]))break; let r2=await click(s1,k2); if(r2.gone)continue; if(r2.cov){dirty=true; if(await goto([["BODY",k]])) {const q=await click(s1,k2); if(!q.gone) r2=q;}} rep(view+"/"+r.sheet,k2,r2);
   if(r2.sheet&&!sheets.has(r2.sheet)){ sheets.add(r2.sheet); const s2="#"+r2.sheet; for(const k3 of await list(s2)){ if(Date.now()-T0>LIM)break; if(!await goto([["BODY",k],[s1,k2]]))break; const r3=await click(s2,k3); if(r3.gone)continue; rep(view+"/"+r.sheet+"/"+r2.sheet,k3,r3);} } } } }catch(e){ if(!/not a function|destroyed|navigat/i.test(e.message)) throw e; console.log('SKIP',k,e.message.slice(0,80)); dirty=true; await alive(); } }
console.log("DONE",view,"clicks",out.length,"sheets",[...sheets].join(","));await close();process.exit(badN?1:0);})().catch(e=>{console.log("FAIL",e.message.slice(0,900));process.exit(1)});
