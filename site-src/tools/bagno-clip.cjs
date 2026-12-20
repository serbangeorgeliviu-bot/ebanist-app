/* Clip „Novità: il Bagno” (9:16, voce italiană Kokoro). Aplicația reală: baza sub lavoar, dulapul cu oglindă și LED, coloana.
   node site-src/tools/bagno-clip.cjs still   un cadru pe modul (vid-bagno/still-*.jpg), pentru verificare
   node site-src/tools/bagno-clip.cjs frames  toate cadrele → vid-bagno/seq/<scenă>/ */
const {chromium}=require("/opt/node22/lib/node_modules/playwright");
const http=require("http"),fs=require("fs"),path=require("path");
const MODE=process.argv[2]||"still",root=path.resolve(__dirname,"../.."),OUT=path.join(root,"vid-bagno"),FPS=24;
const sm=k=>k*k*(3-2*k);
const SEGS=[
 {name:"vanity",btn:"#btnVanity",sec:5,from:{yaw:.5,pitch:.25,zoom:.95},to:{yaw:-.4,pitch:.2,zoom:1.1},open:false},
 {name:"mirror",btn:"#btnMirror",sec:5,from:{yaw:.35,pitch:.1,zoom:.95},to:{yaw:-.3,pitch:.12,zoom:1.1},open:true},
 {name:"column",btn:"#btnColumn",sec:5,from:{yaw:.5,pitch:.15,zoom:1.2},to:{yaw:-.4,pitch:.15,zoom:1.4},open:true}];
const srv=http.createServer((q,r)=>{let f=path.join(root,decodeURIComponent(q.url.split("?")[0]));if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,"index.html");
 if(!fs.existsSync(f)){r.statusCode=404;return r.end()}const ext=path.extname(f);r.setHeader("content-type",{".html":"text/html",".js":"text/javascript",".json":"application/json",".css":"text/css",".svg":"image/svg+xml",".woff2":"font/woff2",".webp":"image/webp",".png":"image/png"}[ext]||"application/octet-stream");r.end(fs.readFileSync(f))}).listen(8821,async()=>{
 const b=await chromium.launch({args:["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--no-sandbox"]});
 const ctx=await b.newContext({viewport:{width:540,height:960},deviceScaleFactor:2});
 await ctx.addInitScript(()=>{try{localStorage.setItem("ebanist_lic",JSON.stringify({kind:"stripe",key:"comp_TESTTESTTESTTESTTESTTEST",status:"active",activated:true,checkedAt:Date.now()}))}catch(e){}});
 const pg=await ctx.newPage();pg.on("pageerror",e=>console.log("ERR",String(e).slice(0,200)));pg.setDefaultTimeout(60000);
 await pg.goto("http://localhost:8821/app/index.html?lang=it");await pg.waitForFunction(()=>window.MAT_LOADED===true);await pg.waitForTimeout(3000);
 await pg.locator('#btnIntroGo').click({timeout:1500}).catch(()=>{});
 for(const s of SEGS){
  await pg.evaluate(()=>{closeSheets();setView("build")});await pg.waitForTimeout(300);
  await pg.evaluate(()=>{state.settings.matFront="rovere_wood_lime_classic_k2414ah_19"});await pg.click(s.btn);await pg.waitForTimeout(300);await pg.click("#dlgYes");await pg.waitForTimeout(800);
  const ok=await pg.evaluate(()=>!document.getElementById("dlgOverlay").classList.contains("on"));
  if(!ok){console.log(s.name,"dialog rămas deschis");continue}
  s.cfg=await pg.evaluate(()=>JSON.parse(JSON.stringify(cfgFromForm())));(global.CF=global.CF||{})[s.name]=s.cfg;s.cfg.matFront="blue_avio_23196mn_19";s.cfg.matBody=process.env.BODY||"rovere_wood_lime_classic_k2414ah_19";for(const k of (process.env.DEL||"").split(",").filter(Boolean))delete s.cfg[k];
  fs.mkdirSync(path.join(OUT,"seq",s.name),{recursive:true});
  await pg.evaluate(()=>{setView("build");document.body.classList.add("vp-full");$("bldView").classList.add("full");GL3D.resize()});
  await pg.waitForTimeout(800);
  const nf=MODE==="still"?1:Math.round(s.sec*FPS);
  for(let i=0;i<nf;i++){
   const k=MODE==="still"?.5:sm(i/(nf-1));const L=x=>s.from[x]+(s.to[x]-s.from[x])*k;
   const src=await pg.evaluate(([cfg,o])=>GL3D.capture(cfg,Object.assign({w:1080,h:1920,edges:false},o)).img,[s.cfg,{yaw:L("yaw"),pitch:L("pitch"),zoom:L("zoom"),open:s.open,mode:"real"}]);
   const f=MODE==="still"?path.join(OUT,"still-"+s.name+".jpg"):path.join(OUT,"seq",s.name,"f_"+String(i+1).padStart(4,"0")+".jpg");
   fs.writeFileSync(f,Buffer.from(src.split(",")[1],"base64"));
  }
  if(s.name==="vanity")console.log("MATS",JSON.stringify(await pg.evaluate(c=>{GL3D.render(c,{});const M=GL3D.model();return [...new Set(M.ops.pieces.map(x=>x.role+":"+x.mat))]},s.cfg)));
  console.log(s.name,"ok",nf,Object.entries(s.cfg).filter(([k,v])=>/^mat/.test(k)).map(x=>x.join("=")).join(" "));
  await pg.evaluate(()=>{document.body.classList.remove("vp-full");$("bldView").classList.remove("full")});
 }
if(CF.vanity&&CF.mirror){for(const k of new Set([...Object.keys(CF.vanity),...Object.keys(CF.mirror)])){const a=JSON.stringify(CF.vanity[k]),m=JSON.stringify(CF.mirror[k]);if(a!==m&&/./i.test(k))console.log("DIFF",k,a,m)}}
 await b.close();srv.close();
});
