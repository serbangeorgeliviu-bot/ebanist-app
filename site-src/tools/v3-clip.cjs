/* Clip v3 (cinematic, macro): trei cadre apropiate, fiecare un corp din bucătăria demo care se montează piesă cu piesă, apoi trece în MODUL TRANSPARENT:
   panourile devin sticlă și se văd balamalele, glisierele, conectorii și găurile. Apoi bucătăria întreagă (cadrele din vid-wow, accelerate), reveal-ul Gemini, cardul.
   Inspirat din clipurile virale analizate: acțiune din primul cadru, tăieturi la ~3 s, click-uri sincronizate cu fiecare piesă, fundal de studio, watermark mic, fără text.
     node site-src/tools/v3-clip.cjs frames   → vid-v3/seq/<scenă>/f_NNNN.jpg + meta.json     (ONLY=a,b pentru anumite scene; PROBE=1 → câteva cadre în vid-v3/probe)
     node site-src/tools/v3-clip.cjs mux      → vid-v3/ebanist-v3.mp4  (cere vid-wow/seq + vid-v3/gemini-reveal.mp4; PIPER_PY = python cu numpy)
   Proiectul: vid-boom/proj.json (kitchen-boom-clip.cjs). Calcularea momentelor de aterizare: viewer3d.js asmItems → piesa k aterizează la k·stag + dur. */
const {chromium}=require("/opt/node22/lib/node_modules/playwright");
const http=require("http"),fs=require("fs"),path=require("path"),cp=require("child_process");
const MODE=process.argv[2]||"frames", root=path.resolve(__dirname,"../.."), OUT=path.join(root,"vid-v3");
const FPS=24, BG=process.env.BG||"light";
fs.mkdirSync(path.join(OUT,"seq"),{recursive:true});
/* scene: cfg = corpul; asm = ms de montaj; cam = [yaw0,pitch0,zoom0, yaw1,pitch1,zoom1] pe toată scena; hold = secunde solid după montaj; hwS = secunde în modul transparent */
const SHOTS=[
 {name:"a",cfg:"Base con ante 2.4",   asm:1900,cam:[.9,.30,1.55,.35,.26,1.7],hold:.45,hwS:1.35},
 {name:"b",cfg:"Base con cassetti 2.1",asm:1900,cam:[-.7,.32,1.5,-.25,.3,1.65],hold:.45,hwS:1.35},
 {name:"c",cfg:"Colonna dispensa estraibile 3.4",asm:2300,cam:[.55,.22,1.3,.1,.2,1.45],hold:.45,hwS:1.6}];
const XF=.35;  /* secunde de dizolvare solid → transparent */

if(MODE==="mux"){ require("./v3-mux.cjs")({OUT,root,FPS}); process.exit(0); }

const PROJ=JSON.parse(fs.readFileSync(path.join(root,"vid-boom/proj.json"),"utf8"));
const srv=http.createServer((q,r)=>{let f=path.join(root,decodeURIComponent(q.url.split("?")[0]));if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,"index.html");
 if(!fs.existsSync(f)){r.statusCode=404;return r.end()}const ext=path.extname(f);r.setHeader("content-type",{".html":"text/html",".js":"text/javascript",".json":"application/json",".css":"text/css",".svg":"image/svg+xml",".woff2":"font/woff2",".webp":"image/webp",".png":"image/png"}[ext]||"application/octet-stream");r.end(fs.readFileSync(f))}).listen(8808,async()=>{
 const b=await chromium.launch({args:["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--no-sandbox"]});
 const ctx=await b.newContext({viewport:{width:540,height:960},deviceScaleFactor:2});
 await ctx.addInitScript(()=>{try{localStorage.setItem("ebanist_lic",JSON.stringify({kind:"stripe",key:"comp_TESTTESTTESTTESTTESTTEST",status:"active",activated:true,checkedAt:Date.now()}))}catch(e){}});
 const pg=await ctx.newPage();pg.on("pageerror",e=>console.log("ERR",String(e).slice(0,200)));pg.setDefaultTimeout(900000);
 await pg.goto("http://localhost:8808/app/index.html?lang=it");await pg.waitForFunction(()=>window.MAT_LOADED===true);await pg.waitForTimeout(3000);
 await pg.locator('#btnIntroGo').click({timeout:1500}).catch(()=>{});
 await pg.evaluate(([P])=>{closeSheets();const S=state.settings;S.matBody="antracite_storm_grey_19";S.matFront="blue_avio_23196mn_19";S.matBack="antracite_storm_grey_19";
   state.projects.push(P);state.activeId=P.id;setView("build");document.body.classList.add("vp-full");$("bldView").classList.add("full");GL3D.resize();
   /* amestec de două cadre (data-URL) cu alfa — pentru dizolvarea solid → transparent */
   window.__mix=(a,bUrl,k)=>new Promise(res=>{const A=new Image(),B=new Image();let n=0;const go=()=>{if(++n<2)return;const c=document.createElement("canvas");c.width=1080;c.height=1920;const g=c.getContext("2d");g.drawImage(B,0,0,1080,1920);g.globalAlpha=1-k;g.drawImage(A,0,0,1080,1920);res(c.toDataURL("image/jpeg",.93))};A.onload=B.onload=go;A.src=a;B.src=bUrl})},[PROJ]);
 const only=(process.env.ONLY||"").split(",").filter(Boolean), meta=fs.existsSync(path.join(OUT,"meta.json"))?JSON.parse(fs.readFileSync(path.join(OUT,"meta.json"),"utf8")):{shots:{}};
 for(const sh of SHOTS){
   if(only.length&&!only.includes(sh.name)) continue;
   const dir=path.join(OUT,process.env.PROBE?"probe":"seq",sh.name); fs.rmSync(dir,{recursive:true,force:true}); fs.mkdirSync(dir,{recursive:true});
   await pg.evaluate(cn=>{window.__room=null;window.__cfg=JSON.parse(JSON.stringify(proj().configs[cn]));
     if(!window.__patched){const r0=GL3D.render;GL3D.render=function(cfg,o){const o2=Object.assign({},o);delete o2.boxes;delete o2.room;delete o2.leds;return r0.call(this,window.__cfg,o2)};window.__patched=true}
     GL3D.render(window.__cfg,{explode:0});
     GL3D.set({mode:"real",hw:false,holes:false,dims:false,edges:false,warm:true,ledOn:true,open:false,explode:0})},sh.cfg);
   await pg.waitForTimeout(1200);
   await pg.evaluate(([c])=>{VIEW.yaw=c[0];VIEW.pitch=c[1];VIEW.zoom=c[2]},[sh.cam]);
   await pg.evaluate(([ms,bg,yaw])=>GL3D.offlineBegin({w:1080,h:1920,bg,yaw,ms,fps:24}),[sh.asm,BG,sh.cam[0]]);
   const info=await pg.evaluate(()=>GL3D.asmInfo&&GL3D.asmInfo());
   const nTot=Math.round((sh.asm/1000+.6+sh.hold+sh.hwS)*FPS);
   let asmEnd=null, sw=null, prevSolid=null, t0=Date.now(), i=0;
   for(;i<nTot+40;i++){
     const prog=Math.min(1,i/Math.max(1,nTot-1)), k=prog*prog*(3-2*prog);
     await pg.evaluate(([y,p,z])=>{VIEW.yaw=y;VIEW.pitch=p;VIEW.zoom=z},[0,1,2].map(j=>0).length?[sh.cam[0]+(sh.cam[3]-sh.cam[0])*k,sh.cam[1]+(sh.cam[4]-sh.cam[1])*k,sh.cam[2]+(sh.cam[5]-sh.cam[2])*k]:[0,0,1]);
     /* după montaj + hold: trecere în modul transparent (feronerie + găuri) */
     if(asmEnd!=null&&sw==null&&i>=asmEnd+Math.round(sh.hold*FPS)){sw=i;await pg.evaluate(()=>GL3D.set({mode:"hw",hw:true,holes:true,open:true}))}
     const r=await pg.evaluate(()=>GL3D.offlineFrame(false));
     if(!r.assembling&&asmEnd==null) asmEnd=i;
     let url=r.data;
     if(sw==null) prevSolid=url;
     else if(i<sw+Math.round(XF*FPS)) url=await pg.evaluate(([a,b2,k2])=>window.__mix(a,b2,k2),[prevSolid,r.data,(i-sw+1)/Math.round(XF*FPS)]);
     if(!process.env.PROBE||i%12===0||i===sw) fs.writeFileSync(path.join(dir,"f_"+String(i+1).padStart(4,"0")+".jpg"),Buffer.from(url.split(",")[1],"base64"));
     if(i%24===0) console.log(sh.name,"cadru",i,"/",nTot,Math.round((Date.now()-t0)/1000)+"s");
     if(sw!=null&&i>=sw+Math.round(sh.hwS*FPS)) break;
   }
   meta.shots[sh.name]={cfg:sh.cfg,frames:i+1,asmEnd,switchFrame:sw,items:info&&info.items,asm:sh.asm,hold:sh.hold};
   if(!process.env.PROBE) fs.writeFileSync(path.join(OUT,"meta.json"),JSON.stringify(meta));
   await pg.evaluate(()=>{GL3D.offlineEnd();GL3D.set({mode:"real",hw:false,holes:false,open:false})});
   console.log(sh.name,"gata",i+1,"cadre; montaj până la",(asmEnd/FPS).toFixed(2),"s, transparent de la",(sw/FPS).toFixed(2),"s");
 }
 await b.close();srv.close();
});
