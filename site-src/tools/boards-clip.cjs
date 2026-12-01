/* Clip «How 18 boards become a kitchen» (≈33 s, 9:16, engleză, voce Kokoro): metoda greșită (o grămadă de plăci și o presupunere) → aplicația numără 280 de piese →
   18 plăci noi, câte o hartă de tăiere reală din tabul «Layout» → avertismentul «1 piece does not fit» (blatul de 5001 mm pe placa de 4100 mm) → montajul bucătăriei → reveal Gemini → card.
   Toate numerele sunt cele din aplicație (computeTotals/panelUsage/nest), citite la rulare și scrise în facts.json; nicio sumă în euro.
     node site-src/tools/boards-clip.cjs shots   → vid-boards/shots/*.png + facts.json (capturi reale din tab «Layout», carduri)
     node site-src/tools/boards-clip.cjs mux     → vid-boards/ebanist-boards.mp4   (cere vid-v3/seq/a, vid-wow/seq, vid-v3/gemini-reveal.mp4, vid-v3/card)
   Voce: KOKORO_DIR (implicit /tmp/tts/kokoro), BOARDS_VOICE (implicit bm_george). Sunet: boards-audio.py (mostre CC0 din SFX_DIR). */
const {chromium}=require("/opt/node22/lib/node_modules/playwright");
const http=require("http"),fs=require("fs"),path=require("path"),cp=require("child_process");
const MODE=process.argv[2]||"shots", root=path.resolve(__dirname,"../.."), OUT=path.join(root,"vid-boards"), SH=path.join(OUT,"shots");
const FPS=24; fs.mkdirSync(SH,{recursive:true});
if(MODE==="mux"){ require("./boards-mux.cjs")({OUT,SH,root,FPS}); process.exit(0); }

const PROJ=JSON.parse(fs.readFileSync(path.join(root,"vid-boom/proj.json"),"utf8"));
const srv=http.createServer((q,r)=>{let f=path.join(root,decodeURIComponent(q.url.split("?")[0]));if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,"index.html");
 if(!fs.existsSync(f)){r.statusCode=404;return r.end()}const ext=path.extname(f);r.setHeader("content-type",{".html":"text/html",".js":"text/javascript",".json":"application/json",".css":"text/css",".svg":"image/svg+xml",".woff2":"font/woff2",".webp":"image/webp",".png":"image/png"}[ext]||"application/octet-stream");r.end(fs.readFileSync(f))}).listen(8811,async()=>{
 const b=await chromium.launch({args:["--no-sandbox"]});
 const ctx=await b.newContext({viewport:{width:432,height:768},deviceScaleFactor:2.5});
 await ctx.addInitScript(()=>{try{localStorage.setItem("ebanist_lic",JSON.stringify({kind:"stripe",key:"comp_TESTTESTTESTTESTTESTTEST",status:"active",activated:true,checkedAt:Date.now()}))}catch(e){}});
 const pg=await ctx.newPage();pg.on("pageerror",e=>console.log("ERR",String(e).slice(0,200)));pg.setDefaultTimeout(120000);
 await pg.goto("http://localhost:8811/app/index.html?lang=en");await pg.waitForFunction(()=>window.MAT_LOADED===true);await pg.waitForTimeout(2500);
 await pg.locator('#btnIntroGo').click({timeout:1500}).catch(()=>{});
 /* tab «Layout» (nest): hărțile reale ale plăcilor */
 const facts=await pg.evaluate(([P])=>{closeSheets();const S=state.settings;S.matBody="antracite_storm_grey_19";S.matFront="blue_avio_23196mn_19";S.matBack="antracite_storm_grey_19";
   state.projects.push(P);state.activeId=P.id;persist();setView("nest");render&&render();
   const v=document.getElementById("v-nest"),t=computeTotals(proj()),PU=panelUsage(proj());
   const kp=[...v.querySelectorAll(".kpi")].map(e=>e.innerText.replace(/\n/g," ").trim());
   const warn=(v.querySelector(".nestwarn")||{}).innerText||"";
   const boxes=[...v.querySelectorAll(".panelbox")].map(e=>e.innerText.split("\n").slice(0,2).join(" | "));
   return {kpis:kp,warn,boxes:boxes.length,firstBox:boxes[0],pcs:t.panelPcs,interi:Object.keys(PU).filter(k=>!PU[k].acc).reduce((s,k)=>s+PU[k].neu,0)}},[PROJ]);
 await pg.waitForTimeout(2500);
 fs.writeFileSync(path.join(OUT,"facts.json"),JSON.stringify(facts,null,1)); console.log(JSON.stringify(facts));
 await pg.setViewportSize({width:432,height:1700});
 await pg.evaluate(()=>{document.querySelectorAll("*").forEach(e=>{const c=getComputedStyle(e);if(c.position==="fixed"&&e.id!=="__keep")e.style.display="none"});window.scrollTo(0,0)});
 await pg.waitForTimeout(800);
 const n=await pg.locator(".panelbox").count(); console.log("panelbox:",n);
 const boardInfo=[];
 for(let i=0;i<n;i++){
   const el=pg.locator(".panelbox").nth(i); await el.scrollIntoViewIfNeeded();
   const head=await el.evaluate(e=>{let p=e.previousElementSibling,txt="";for(let k=0;k<3&&p;k++,p=p.previousElementSibling){if(/Panel \d+\/\d+/.test(p.innerText||"")){txt=p.innerText;break}}return txt.split("\n").filter(Boolean).slice(0,2).join(" · ")});
   boardInfo.push(head); await el.screenshot({path:path.join(SH,"board"+String(i+1).padStart(2,"0")+".png")});
 }
 fs.writeFileSync(path.join(OUT,"boards.json"),JSON.stringify(boardInfo,null,1));
 const wl=pg.locator(".nestwarn").first(); if(await wl.count()){await wl.scrollIntoViewIfNeeded();await wl.screenshot({path:path.join(SH,"warn.png")})}
 const kl=pg.locator(".kpis").first(); if(await kl.count()){await kl.scrollIntoViewIfNeeded();await kl.screenshot({path:path.join(SH,"kpis.png")})}
 await b.close();srv.close();console.log("shots gata; plăci:",n);
});
