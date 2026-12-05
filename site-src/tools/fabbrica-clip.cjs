/* Clip „Dal pannello al mobile” (9:16, 1080×1920, voce nativă + muzică, IT și EN): tăiere → găurire → montaj.
   Aplicația reală, cu o cameră virtuală (zoom in/out/pan, în vector pe foaia A4 de găurire), 3D cu găuri și explozie,
   două scene AI cinematice (vidIQ), tranziții și muzică.
     VOICE_DIR=… HOOK_CLIP=… BROLL1=… BROLL2=… MUSIC=… node site-src/tools/fabbrica-clip.cjs <it|en> [frames3d]
   Ieșire în vid-fabbrica/ (ignorat de git): 3d/ (cadrele 3D, comune ambelor limbi), <limbă>/…, ebanist-fabbrica-<limbă>.mp4.
   Scenele (durate fixe, aceleași în ambele limbi; replicile se așază la începutul scenei):
     0 hook AI · 1 atelier AI · 2 TĂIERE (planul de tăiere) · 3 GĂURIRE (3D cu găuri) · 4 foaia A4 de găurire (camera)
     5 montaj AI · 6 3D: piesele se strâng · 7 fișa de montaj (coperta numerotată, apoi pașii) · 8 întrebarea (comentarii) */
const {chromium}=require("/opt/node22/lib/node_modules/playwright");
const http=require("http"),fs=require("fs"),path=require("path"),cp=require("child_process");
const root=path.resolve(__dirname,"../.."), BASE=path.join(root,"vid-fabbrica");
const L=process.argv[2]||"it", ONLY3D=process.argv[3]==="frames3d";
const FPS=24, XD=0.4, CHROME=process.env.CHROME_PATH||null;
const E=process.env;
const sh=(c,a)=>cp.execFileSync(c,a,{stdio:["ignore","ignore","inherit"]});
const probe=f=>parseFloat(cp.execFileSync("ffprobe",["-v","error","-show_entries","format=duration","-of","csv=p=0",f]).toString());
const sm=k=>k<=0?0:k>=1?1:k*k*(3-2*k);

/* durate (s) și replicile care cad pe scene */
const DUR=[6.0,5.0,6.2,4.9,6.6,3.6,3.8,5.4,7.0];
const CUE={0:[0,.4],1:[1,.3],2:[2,.35],3:[3,.35],4:[4,.35],6:[5,.3],8:[6,.5]};

const T={
 it:{badge:["1 · TAGLIO","2 · FORATURA","3 · MONTAGGIO"],hook:["TAGLIO","FORATURA","MONTAGGIO"],
  cut:["I pezzi sul pannello","L'ordine dei tagli"],
  hole:["Ogni foro, sul pannello"],
  sheet:["Quote dal bordo all'asse del foro","Dettaglio ingrandito","Tabella delle lavorazioni","Scheda di foratura"],
  asm:["Pezzi numerati","Passo dopo passo","Ti dice cosa serve"],
  q1:"Qual è l'errore che ti ha fatto perdere più tempo in cantiere?",q2:"Scrivilo nei commenti ↓",e2:"Provalo gratis su ebanist.com",
  name:"Armadio camera",proj:"Appartamento demo"},
 en:{badge:["1 · CUTTING","2 · DRILLING","3 · ASSEMBLY"],hook:["CUTTING","DRILLING","ASSEMBLY"],
  cut:["Parts laid out on the panel","The order of the cuts"],
  hole:["Every hole, on the panel"],
  sheet:["Dimensions from the edge to the hole axis","Enlarged detail","Operations table","Drilling sheet"],
  asm:["Numbered parts","Step by step","Tells you what you need"],
  q1:"What mistake cost you the most time on site?",q2:"Tell us in the comments ↓",e2:"Try it free at ebanist.com",
  name:"Bedroom wardrobe",proj:"Demo apartment"}}[L];
const MIME={".html":"text/html",".js":"text/javascript",".json":"application/json",".css":"text/css",".svg":"image/svg+xml",".woff2":"font/woff2",".webp":"image/webp",".png":"image/png"};
const F="font-family:Barlow,system-ui,sans-serif;";

/* cameră: pagina 1080×1920 cu un conținut (html) și chei {t,s,x,y}: x,y = punctul conținutului (0–1) care ajunge în centrul ecranului,
   s = scara față de conținutul pus pe lățimea 1080. Un cadru JPEG pe 1/24 s. */
async function camera(b,html,cw,ch,keys,outDir,opts){
 const nWant=Math.round(keys[keys.length-1].t*FPS);
 if(process.env.REUSE&&fs.existsSync(outDir)&&fs.readdirSync(outDir).length>=nWant) return nWant;
 fs.rmSync(outDir,{recursive:true,force:true});fs.mkdirSync(outDir,{recursive:true});
 const pg=await b.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:1});
 await pg.setContent(`<html><head><style>html,body{margin:0;background:${(opts&&opts.bg)||"radial-gradient(120% 90% at 50% 40%,#16402f 0%,#0b1f17 70%)"};width:1080px;height:1920px;overflow:hidden}#c{position:absolute;left:0;top:0;width:${cw}px;height:${ch}px;transform-origin:0 0;${(opts&&opts.shadow)?"box-shadow:0 30px 120px rgba(0,0,0,.7);":""}}</style></head><body><div id="c">${html}</div></body></html>`);
 await pg.waitForTimeout(600);
 const total=keys[keys.length-1].t, n=Math.round(total*FPS);
 for(let i=0;i<n;i++){
  const t=i/FPS; let a=keys[0],bk=keys[0];
  for(let k=0;k<keys.length-1;k++){ if(t>=keys[k].t){a=keys[k];bk=keys[k+1]} }
  const u=bk.t>a.t?sm((t-a.t)/(bk.t-a.t)):1;
  const s=a.s+(bk.s-a.s)*u, x=a.x+(bk.x-a.x)*u, y=a.y+(bk.y-a.y)*u;
  const k0=1080/cw, S=s*k0;
  await pg.evaluate(([S,tx,ty])=>{document.getElementById("c").style.transform=`translate(${tx}px,${ty}px) scale(${S})`},[S,540-x*cw*S,960-y*ch*S]);
  await pg.screenshot({path:path.join(outDir,String(i+1).padStart(5,"0")+".jpg"),type:"jpeg",quality:90});
 }
 await pg.close(); return n;
}

async function main(){
 fs.mkdirSync(BASE,{recursive:true});
 const D=path.join(BASE,L), S3=path.join(BASE,"3d"); fs.mkdirSync(D,{recursive:true}); fs.mkdirSync(S3,{recursive:true});
 const srv=http.createServer((q,r)=>{let f=path.join(root,decodeURIComponent(q.url.split("?")[0]));if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,"index.html");
  if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader("content-type",MIME[path.extname(f)]||"application/octet-stream");r.end(fs.readFileSync(f))});
 await new Promise(r=>srv.listen(0,r)); const port=srv.address().port;
 const opts={args:["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--no-sandbox"]}; if(CHROME) opts.executablePath=CHROME;
 const b=await chromium.launch(opts);
 const ctx=await b.newContext({viewport:{width:540,height:960},deviceScaleFactor:2,hasTouch:true,isMobile:true,locale:L});
 await ctx.addInitScript(()=>{try{localStorage.setItem("ebanist_lic",JSON.stringify({kind:"stripe",key:"comp_TESTTESTTESTTESTTESTTEST",status:"active",activated:true,checkedAt:Date.now()}))}catch(e){}});
 const pg=await ctx.newPage(); pg.on("pageerror",e=>console.log("ERR",String(e).slice(0,160))); pg.setDefaultTimeout(60000);
 await pg.goto(`http://localhost:${port}/app/index.html?lang=${L}`); await pg.waitForFunction(()=>window.MAT_LOADED===true); await pg.waitForTimeout(2500);
 await pg.locator("#btnIntroGo").click({timeout:1500}).catch(()=>{});
 await pg.evaluate(([L,X])=>{state.lang=L;state.langChosen=1;persist();applyLang();closeSheets();
   const q=proj();q.pieces=[];q.configs={};q.layout={};
   window.__cfg={...PRESETS.armadio,name:X.name,L:1400,H:2300,P:620,drawers:3,doors:2,shelves:3,hang:1,matBody:"antracite_storm_grey_19",matFront:"nogal_victoria_19",matBack:"antracite_storm_grey_19",hwSel:{man:"haf_bar128"}};
   generateInto(q,window.__cfg);q.name=X.proj;q.client="";persist();setView("build");GL3D.render(window.__cfg,{explode:0});},[L,T]);
 await pg.waitForTimeout(1500);

 /* ---- cadrele 3D (comune): găurire și montaj ---- */
 const FR3=(name,n,fn)=>{ const dir=path.join(S3,name); fs.mkdirSync(dir,{recursive:true}); return {dir,n,fn} };
 const spot=(type,pick,dz)=>pg.evaluate(([type,pick,dz])=>{const M=GL3D.model();const hs=M.ops.hw.filter(h=>h.type===type);const h=hs[Math.min(hs.length-1,Math.floor(hs.length*pick))];const pc=M.ops.pieces.find(q=>String(q.pk)===String(h.piece));const c=[0,1,2].map(i=>(pc.min[i]+pc.max[i])/2);return {pk:pc.pk,off:[0,1,2].map(i=>h.w[i]-c[i]+(i===2?dz:0))}},[type,pick,dz||0]);
 const lerp=(a,b,u)=>a+(b-a)*u;
 async function render3d(name,sec,pose){
  const n=Math.round(sec*FPS), dir=path.join(S3,name); fs.mkdirSync(dir,{recursive:true});
  if(fs.readdirSync(dir).length>=n) return n;
  for(let i=0;i<n;i++){
   const u=sm(n>1?i/(n-1):0), P=pose(u,i/(n-1));
   const img=await pg.evaluate(([P,W,H])=>{ if(P.focus) GL3D.focusOn(P.focus.pk,P.focus.rad,P.focus.off); else GL3D.focusOn(null);
     return GL3D.capture(window.__cfg,{w:W,h:H,yaw:P.yaw,pitch:P.pitch,zoom:P.zoom,hw:!!P.hw,holes:!!P.holes,mode:P.mode||"real",open:false,explode:P.explode||0,edges:false}).img},[P,1080,1920]);
   fs.writeFileSync(path.join(dir,String(i+1).padStart(5,"0")+".jpg"),Buffer.from(img.split(",")[1],"base64"));
  }
  console.log("3d",name,n); return n;
 }
 const hg=await spot("cerniera",.4);
 const n3a=await render3d("holes",DUR[3],(u,r)=>({yaw:lerp(.1,1.15,u),pitch:lerp(.3,.18,u),zoom:lerp(1.3,1.95,u),explode:lerp(.7,.3,u),hw:true,holes:true,mode:"hw"}));
 const n3b=await render3d("assemble",DUR[6],(u)=>({yaw:lerp(.95,.35,u),pitch:lerp(.32,.2,u),zoom:lerp(1.25,1.5,u),explode:lerp(1,0,u),hw:false,holes:false,mode:"real"}));
 if(ONLY3D){await b.close();srv.close();return}

 /* ---- foaia A4 de găurire (SVG), planul de tăiere, fișa de montaj ---- */
 const sheetSvg=await pg.evaluate(()=>{const q=proj();const M=asmModules(q)[0][1];let best=M.ops.pieces[0];for(const x of M.ops.pieces){if((x.operations||[]).length>(best.operations||[]).length)best=x}return partSheetSvg(M,best,5,1,1,"A4")});
 /* nest: capturi ale cardului panoului, cu și fără ordinea tăieturilor */
 await pg.evaluate(()=>setView("nest")); await pg.waitForTimeout(1500);
 const nestShot=async(file)=>{const box=await pg.evaluate(()=>{const s=document.querySelector("#nestOut svg");const c=s.closest("div");c.scrollIntoView({block:"start"});const r=c.getBoundingClientRect();return {x:Math.max(0,r.left),y:Math.max(0,r.top),width:Math.min(540-Math.max(0,r.left),r.width),height:r.height}});await pg.waitForTimeout(300);await pg.screenshot({path:file,clip:box});return box};
 await pg.evaluate(()=>{document.querySelectorAll("#nestOut .cutseq,#nestOut .cutlay").forEach(()=>{})});
 const nestA=path.join(D,"nest-a.png"), nestB=path.join(D,"nest-b.png");
 const boxA=await nestShot(nestA);
 const hadCuts=await pg.evaluate(()=>{const b=[...document.querySelectorAll("button,.chip,.pill")].find(x=>/ordine|order/i.test(x.textContent||""));if(b){b.click();return true}return false});
 await pg.waitForTimeout(500); const boxB=await nestShot(nestB);
 /* fișa de montaj, în mediu print, la lățime de telefon */
 const pd=await ctx.newPage(); await pd.setViewportSize({width:560,height:1600}); await pd.emulateMedia({media:"print"});
 await pd.goto(`http://localhost:${port}/app/index.html?lang=${L}`); await pd.waitForFunction(()=>window.MAT_LOADED===true); await pd.waitForTimeout(2500);
 const mont=await pd.evaluate(()=>montDoc(proj()));
 await pd.evaluate(h=>{const a=document.getElementById("printArea");a.innerHTML=h;a.style.cssText="padding:14px 16px;background:#fff"},mont); await pd.waitForTimeout(800);
 const montPng=path.join(D,"mont.png"); const mm=await pd.evaluate(()=>{const g=q=>{const e=document.querySelector("#printArea "+q);return e?Math.round(e.getBoundingClientRect().top+scrollY):null};
   const fig=[...document.querySelectorAll("#printArea .m-cover img")].map(e=>{const r=e.getBoundingClientRect();return {y:Math.round(r.top+scrollY),h:Math.round(r.height),x:Math.round(r.left),w:Math.round(r.width)}});
   return {h:document.documentElement.scrollHeight,steps:g(".m-steps"),cover:g(".m-cover"),fig}});
 await pd.close();
 /* aceeași pagină, dar la dsf 3 pentru un raster clar: se rerandează într-un context separat */
 const c3=await b.newContext({viewport:{width:560,height:1600},deviceScaleFactor:3,locale:L}); await c3.addInitScript(()=>{try{localStorage.setItem("ebanist_lic",JSON.stringify({kind:"stripe",key:"comp_TESTTESTTESTTESTTESTTEST",status:"active",activated:true,checkedAt:Date.now()}))}catch(e){}});
 const p3=await c3.newPage(); await p3.emulateMedia({media:"print"}); p3.setDefaultTimeout(60000);
 await p3.goto(`http://localhost:${port}/app/index.html?lang=${L}`); await p3.waitForFunction(()=>window.MAT_LOADED===true); await p3.waitForTimeout(2500);
 await p3.evaluate(h=>{const a=document.getElementById("printArea");a.innerHTML=h;a.style.cssText="padding:14px 16px;background:#fff"},mont); await p3.waitForTimeout(800);
 await p3.screenshot({path:montPng,fullPage:true}); await c3.close(); await ctx.close();
 const sz=(f)=>{const o=cp.execFileSync("ffprobe",["-v","error","-show_entries","stream=width,height","-of","csv=p=0",f]).toString().trim().split(",");return {w:+o[0],h:+o[1]}};

 /* ---- scenele cu cameră ---- */
 const dataUri=f=>"data:image/png;base64,"+fs.readFileSync(f).toString("base64");
 const scn=[]; // {dir,n}
 /* 2: tăiere */
 {const a=sz(nestA), b2=sz(nestB), cw=1080, ch=Math.round(1080*a.h/a.w);
  const html=`<div style="position:relative;width:${cw}px;height:${ch}px;background:#fff"><img src="${dataUri(nestA)}" style="position:absolute;inset:0;width:100%;height:100%"><img id="b" src="${dataUri(nestB)}" style="position:absolute;inset:0;width:100%;height:100%;opacity:0"></div>`;
  /* ordinea tăieturilor apare la mijloc: se face în două treceri (jumătate din cadre cu A, jumătate cu B) */
  const keys=[{t:0,s:1.05,x:.5,y:.3},{t:2.6,s:1.5,x:.55,y:.45},{t:6.2,s:1.25,x:.5,y:.5}];
  const dirA=path.join(D,"s2"); const n=await camera(b,html,cw,ch,keys,dirA,{bg:"radial-gradient(120% 90% at 50% 40%,#16402f 0%,#0b1f17 70%)"});
  if(hadCuts){ const html2=html.replace('opacity:0','opacity:1'); const dirB=path.join(D,"s2b"); await camera(b,html2,cw,ch,keys,dirB,{});
    /* după 3,0 s se trece la varianta cu ordinea tăieturilor */
    const from=Math.round(3.0*FPS); for(let i=from;i<n;i++) fs.copyFileSync(path.join(dirB,String(i+1).padStart(5,"0")+".jpg"),path.join(dirA,String(i+1).padStart(5,"0")+".jpg")); }
  scn[2]={dir:dirA,n}; }
 /* 4: foaia A4 de găurire, în vector, cu zoom in/out */
 {const cw=1080, ch=Math.round(1080*210/297);
  const html=sheetSvg.replace('width="297mm" height="210mm"',`style="width:${cw}px;height:${ch}px;display:block"`);
  const keys=[{t:0,s:.96,x:.5,y:.5},{t:1.3,s:2.5,x:.30,y:.19},{t:2.7,s:2.5,x:.62,y:.19},{t:3.8,s:2.7,x:.27,y:.58},{t:5.0,s:2.4,x:.84,y:.28},{t:6.6,s:.96,x:.5,y:.5}];
  const n=await camera(b,html,cw,ch,keys,path.join(D,"s4"),{shadow:true}); scn[4]={dir:path.join(D,"s4"),n}; }
 /* 7: fișa de montaj: coperta cu imaginile numerotate, apoi pașii */
 {const m=sz(montPng), cw=1080, ch=Math.round(1080*m.h/m.w), K=cw/560, fig=mm.fig&&mm.fig[1]||null;
  const html=`<img src="${dataUri(montPng)}" style="display:block;width:${cw}px;height:${ch}px">`;
  const fy=fig?(fig.y+fig.h/2)*K/ch:.1, fx=fig?(fig.x+fig.w/2)*K/cw:.5;
  const sy=(mm.steps||1500)*K/ch;
  const keys=[{t:0,s:1.0,x:.5,y:(fig?fy:.08)+.0},{t:1.5,s:1.9,x:fx,y:fy},{t:2.2,s:1.9,x:fx,y:fy},{t:3.0,s:1.15,x:.5,y:sy+.012},{t:5.4,s:1.35,x:.5,y:sy+.045}];
  const n=await camera(b,html,cw,ch,keys,path.join(D,"s7"),{bg:"#fff"}); scn[7]={dir:path.join(D,"s7"),n}; }
 /* 8: întrebarea, cu o împingere ușoară */
 {const html=`<div style="${F}width:1080px;height:1920px;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:44px;text-align:center;padding:90px;box-sizing:border-box"><div style="font-weight:700;font-size:44px;letter-spacing:20px;opacity:.8">EBANIST</div><div style="font-weight:800;font-size:88px;line-height:1.1">${T.q1}</div><div style="font-weight:700;font-size:68px;color:#d9c9a3">${T.q2}</div><div style="margin-top:30px;font-weight:500;font-size:48px;opacity:.9">${T.e2}</div></div>`;
  const keys=[{t:0,s:1.0,x:.5,y:.5},{t:7.0,s:1.07,x:.5,y:.5}];
  const n=await camera(b,html,1080,1920,keys,path.join(D,"s8"),{}); scn[8]={dir:path.join(D,"s8"),n}; }
 await b.close(); srv.close();

 /* ---- suprapuneri (PNG transparente) ---- */
 const b2=await chromium.launch(opts); const pgo=await b2.newPage({viewport:{width:1080,height:1920}});
 const png=async(file,html)=>{await pgo.setContent(`<html><body style="margin:0;background:transparent">${html}</body></html>`);await pgo.waitForTimeout(200);await pgo.screenshot({path:file,omitBackground:true})};
 const badge=(t)=>`<div style="${F}position:fixed;left:44px;top:84px;padding:20px 36px;border-radius:60px;background:#d9c9a3;color:#0e3b2a;font-weight:800;font-size:60px;letter-spacing:2px;box-shadow:0 10px 36px rgba(0,0,0,.45)">${t}</div>`;
 const pill=(t)=>`<div style="${F}position:fixed;left:50px;right:50px;bottom:120px;padding:26px 36px;border-radius:32px;background:rgba(14,59,42,.94);color:#fff;font-weight:700;font-size:56px;line-height:1.15;text-align:center;box-shadow:0 14px 50px rgba(0,0,0,.5)">${t}</div>`;
 const big=(t)=>`<div style="${F}position:fixed;left:0;right:0;top:760px;text-align:center;color:#fff;font-weight:800;font-size:150px;letter-spacing:6px;text-shadow:0 8px 40px rgba(0,0,0,.9),0 2px 8px rgba(0,0,0,.9)">${t}</div>`;
 const OV=path.join(D,"ov"); fs.mkdirSync(OV,{recursive:true});
 const files={};
 for(let i=0;i<3;i++){ await png(path.join(OV,"badge"+i+".png"),badge(T.badge[i])); await png(path.join(OV,"hook"+i+".png"),big(T.hook[i])); }
 const caps={cut0:T.cut[0],cut1:T.cut[1],hole0:T.hole[0],sh0:T.sheet[0],sh1:T.sheet[1],sh2:T.sheet[2],as0:T.asm[0],as1:T.asm[1],as2:T.asm[2]};
 for(const k in caps) await png(path.join(OV,"cap-"+k+".png"),pill(caps[k]));
 await b2.close();
 const O=n=>path.join(OV,n+".png");
 /* plan de suprapuneri pe scenă: [png, a, b] în secunde din scenă */
 const OVL={
  0:[[O("hook0"),.5,5.7],[O("hook1"),1.5,5.7],[O("hook2"),2.5,5.7]],
  2:[[O("badge0"),.2,6.2],[O("cap-cut0"),.5,3.0],[O("cap-cut1"),3.1,6.1]],
  3:[[O("badge1"),.2,4.9],[O("cap-hole0"),.6,4.7]],
  4:[[O("badge1"),.2,6.6],[O("cap-sh0"),1.4,3.5],[O("cap-sh1"),3.8,4.9],[O("cap-sh2"),5.0,6.5]],
  6:[[O("badge2"),.2,3.8]],
  7:[[O("badge2"),.0,5.4],[O("cap-as0"),.6,2.6],[O("cap-as1"),3.0,4.4],[O("cap-as2"),4.5,5.4]]
 };
 /* ---- scenele ca mp4 ---- */
 const parts=[]; const mk=i=>path.join(D,"scene"+i+".mp4");
 for(let i=0;i<9;i++){
  const out=mk(i), dur=DUR[i];
  const base=[], fc=[]; let last;
  if(i===0||i===1||i===5){ const src=i===0?E.HOOK_CLIP:i===1?E.BROLL1:E.BROLL2, ss=i===5?1.0:0;
    base.push("-ss",String(ss),"-i",src);
    fc.push(`[0:v]scale=w='trunc(1124*(1+0.10*t/${dur})/2)*2':h=-2:eval=frame,crop=1080:1920,fps=${FPS},trim=duration=${dur},setpts=PTS-STARTPTS,format=yuv420p[v0]`); }
  else { base.push("-framerate",String(FPS),"-i",path.join(scn[i]?scn[i].dir:path.join(S3,i===3?"holes":"assemble"),"%05d.jpg")); fc.push(`[0:v]fps=${FPS},scale=1080:1920,trim=duration=${dur},setpts=PTS-STARTPTS,format=yuv420p[v0]`); }
  /* scena 6 = cadrele 3D de montaj; scena 3 = cadrele 3D de găurire */
  last="v0"; const ov=OVL[i]||[]; let k=1;
  ov.forEach(([f,a,bb])=>{ base.push("-loop","1","-framerate",String(FPS),"-t",String(dur),"-i",f);
    fc.push(`[${k}:v]format=rgba,fade=t=in:st=${a}:d=0.25:alpha=1,fade=t=out:st=${Math.max(a+.3,bb-.25)}:d=0.25:alpha=1[o${k}]`);
    fc.push(`[${last}][o${k}]overlay=0:0:format=auto[v${k}]`); last="v"+k; k++; });
  sh("ffmpeg",["-loglevel","error","-y",...base,"-filter_complex",fc.join(";"),"-map","["+last+"]","-t",String(dur),"-r",String(FPS),"-c:v","libx264","-crf","18","-preset","medium","-pix_fmt","yuv420p",out]);
  parts.push(out);
 }
 /* ---- xfade ---- */
 const TR=["fade","slideleft","circleopen","fade","zoomin","fadeblack","wiperight","fade"];
 const ins=[]; parts.forEach(p=>ins.push("-i",p));
 let fcx=[], lastV="0:v", Lcum=DUR[0]; const starts=[0];
 for(let i=1;i<9;i++){ const off=+(Lcum-XD).toFixed(3); fcx.push(`[${lastV}][${i}:v]xfade=transition=${TR[i-1]}:duration=${XD}:offset=${off}[x${i}]`); lastV="x"+i; starts.push(off); Lcum=Lcum+DUR[i]-XD; }
 const silent=path.join(D,"all-mute.mp4");
 sh("ffmpeg",["-loglevel","error","-y",...ins,"-filter_complex",fcx.join(";"),"-map","["+lastV+"]","-r",String(FPS),"-c:v","libx264","-crf","18","-preset","medium","-pix_fmt","yuv420p",silent]);
 /* ---- audio: voce pe scene + muzică cu ducking ---- */
 const out=path.join(BASE,`ebanist-fabbrica-${L}.mp4`);
 const total=probe(silent), a=["-loglevel","error","-y","-i",silent,"-stream_loop","-1","-i",E.MUSIC];
 const cues=Object.entries(CUE).map(([sc,[li,dl]])=>[+sc,li,starts[+sc]+(+sc?XD/2:0)+dl]);
 cues.forEach(([sc,li,st])=>a.push("-i",path.join(E.VOICE_DIR,L+li+".mp3")));
 const fa=[`[1:a]atrim=0:${total.toFixed(2)},asetpts=PTS-STARTPTS,afade=t=in:st=0:d=1,afade=t=out:st=${(total-1.6).toFixed(2)}:d=1.6,volume=0.55[mus]`];
 cues.forEach(([sc,li,st],i)=>fa.push(`[${i+2}:a]adelay=${Math.round(st*1000)}|${Math.round(st*1000)},volume=1.2[v${i}]`));
 fa.push(`${cues.map((_,i)=>`[v${i}]`).join("")}amix=inputs=${cues.length}:normalize=0,asplit=2[vox][vsc]`);
 fa.push(`[mus][vsc]sidechaincompress=threshold=0.04:ratio=9:attack=30:release=500[duck]`);
 fa.push(`[duck][vox]amix=inputs=2:normalize=0:duration=longest,alimiter=limit=0.95,loudnorm=I=-15:TP=-1.5:LRA=9[a]`);
 a.push("-filter_complex",fa.join(";"),"-map","0:v","-map","[a]","-c:v","copy","-c:a","aac","-b:a","192k","-ar","44100","-t",total.toFixed(2),"-movflags","+faststart",out);
 sh("ffmpeg",a);
 console.log("gata",out,total.toFixed(1)+"s","tăieri:",hadCuts);
}
main().catch(e=>{console.error(e);process.exit(1)});
