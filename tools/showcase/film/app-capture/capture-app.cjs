/* Faza 2: capturi REALE din aplicația Ebanist (UI, telefon 390x844 @2x) cu proiectul bucătărie încărcat.
   node capture-app.cjs <monaco.proj.json> <outDir> [lang]  -> PNG-uri + rafale de scroll (12 fps) */
const {chromium}=require("playwright");const http=require("http"),fs=require("fs"),path=require("path");
const [,,PJ,OUT,LANG="it"]=process.argv; const root=path.resolve(__dirname,"../../../.."); fs.mkdirSync(OUT,{recursive:true});
const srv=http.createServer((q,r)=>{let f=path.join(root,decodeURIComponent(q.url.split("?")[0]));if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,"index.html");if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader("content-type",{".html":"text/html",".js":"text/javascript",".json":"application/json",".css":"text/css",".svg":"image/svg+xml",".woff2":"font/woff2",".webp":"image/webp",".png":"image/png"}[path.extname(f)]||"application/octet-stream");fs.createReadStream(f).pipe(r)}).listen(0,async()=>{
 const b=await chromium.launch({args:["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--no-sandbox"]});
 const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
 await ctx.addInitScript(()=>{try{localStorage.setItem("ebanist_lic",JSON.stringify({kind:"stripe",key:"comp_TESTTESTTESTTESTTESTTEST",status:"active",activated:true,checkedAt:Date.now()}))}catch(e){}});
 const pg=await ctx.newPage();pg.on("pageerror",e=>console.log("ERR",String(e).slice(0,200)));pg.setDefaultTimeout(60000);
 await pg.goto(`http://127.0.0.1:${srv.address().port}/app/index.html?lang=${LANG}`);await pg.waitForFunction(()=>window.MAT_LOADED===true);await pg.waitForTimeout(2500);
 await pg.locator("#btnIntroGo").click({timeout:1500}).catch(()=>{});
 const P=JSON.parse(fs.readFileSync(PJ,"utf8")); P.name=({it:"Cucina 2027 — Noce & Aqua",fr:"Cuisine 2027 — Noyer & Aqua",en:"Kitchen 2027 — Walnut & Aqua"})[LANG]||P.name;
 await pg.evaluate(P=>{closeSheets();state.projects.push(P);state.activeId=P.id;},P);
 const shot=n=>pg.screenshot({path:path.join(OUT,n+".png")});
 const go=async v=>{await pg.evaluate(v=>{closeSheets();setView(v)},v);await pg.waitForTimeout(2500)};
 await go("survey");await shot("rilievo");
 await go("build");await shot("progetta");
 await go("list");await shot("distinta");
 /* rafală de scroll pe distinta (listă reală de piese) */
 const N=36; fs.mkdirSync(path.join(OUT,"scroll"),{recursive:true});
 for(let i=0;i<N;i++){await pg.evaluate(i=>{const els=[...document.querySelectorAll("*")].filter(e=>e.scrollHeight>e.clientHeight+200&&getComputedStyle(e).overflowY!=="visible"&&e.clientHeight>300);const e=els[els.length-1]||document.scrollingElement;e.scrollTop=i*38},i);await pg.waitForTimeout(120);await pg.screenshot({path:path.join(OUT,"scroll",String(i).padStart(3,"0")+".png")})}
 await pg.evaluate(()=>{document.querySelectorAll("*").forEach(e=>{if(e.scrollTop)e.scrollTop=0})});
 await pg.getByText(/Taglio|Cutting|Débit|Cut/,{exact:false}).first().click().catch(e=>console.log("taglio?",e.message.slice(0,80)));await pg.waitForTimeout(3500);await pg.evaluate(()=>{const els=[...document.querySelectorAll("*")].filter(e=>e.scrollHeight>e.clientHeight+200&&getComputedStyle(e).overflowY!=="visible"&&e.clientHeight>300);const e=els[els.length-1]||document.scrollingElement;e.scrollTop=700});await pg.waitForTimeout(1200);await shot("taglio");
 await pg.evaluate(()=>closeSheets());await pg.locator("nav button, .tabbar button, #tabbar button").last().click().catch(()=>{});await pg.waitForTimeout(2500);await shot("documenti");
 await b.close();srv.close();console.log("gata");});
