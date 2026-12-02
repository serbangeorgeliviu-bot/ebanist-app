/* Clip «Il cliente vuole il piano di 5 metri» (≈19 s, 9:16, italiană, voce ElevenLabs «MarcoTrox» prin vidIQ): formatul clipului câștigător din 3 oct.
   «Il cliente: …» (durere recunoscută) → dovada instantă în aplicație (avertismentul real «pezzi non entrano nel pannello») → «Tu non scopri il problema dopo aver ordinato.»
   Datele sunt din proiectul demo (blat 5001×599 vs. panou 4100×600, fișa «Layout»); scena cu clientul e reconstruită (marcată). Nicio sumă în euro.
     node site-src/tools/piano-clip.cjs capture   → vid-piano/shots/ (ecranul «Layout» în italiană + avertismentul)
     node site-src/tools/piano-clip.cjs layers    → vid-piano/layers/*.png
     node site-src/tools/piano-clip.cjs mux       → vid-piano/ebanist-piano-it.mp4   (cere vid-piano/vo/l1..l5.wav: replici tăiate din vidiq_voiceover_generate)
   Sunet: mostre CC0 din SFX_DIR (vezi v3-audio2.py) + vocea; fundal coborât sub voce. */
const {chromium}=require("/opt/node22/lib/node_modules/playwright");
const http=require("http"),fs=require("fs"),path=require("path"),cp=require("child_process");
const MODE=process.argv[2]||"capture", root=path.resolve(__dirname,"../.."), OUT=path.join(root,"vid-piano"), SH=path.join(OUT,"shots"), LY=path.join(OUT,"layers"), FPS=24;
fs.mkdirSync(SH,{recursive:true}); fs.mkdirSync(LY,{recursive:true});
/* cronologie: replicile (durate reale după tăierea tăcerilor) cu pauze de 0,2 s */
const VODIR=process.env.VO_DIR||path.join(OUT,"vo"), OUTNAME=process.env.OUTNAME||"ebanist-piano-it.mp4";
const VO_DUR=fs.existsSync(path.join(VODIR,"dur.json"))?JSON.parse(fs.readFileSync(path.join(VODIR,"dur.json"),"utf8")):[4.534,2.888,3.135,4.362,2.835], GAP=.20; let _t=.15; const VO=VO_DUR.map(d=>{const s=_t;_t+=d+GAP;return {start:s,dur:d}});
const T_END=+(VO[4].start+VO[4].dur+.7).toFixed(2);
const A=[0,VO[1].start-.05], B=[VO[1].start-.05,VO[2].start-.05], C=[VO[2].start-.05,VO[3].start-.05], D=[VO[3].start-.05,VO[4].start-.05], E=[VO[4].start-.05,T_END];
const L=[ /* id, de la, până la, urcă (px) */
 {id:"a_q",a:.10,b:A[1]},{id:"a_dim",a:1.9,b:C[1]+.0,slide:0},{id:"a_tag",a:.30,b:A[1]},
 {id:"b_panel",a:B[0],b:C[1]},{id:"b_txt",a:B[0]+.1,b:B[1]+.0},
 {id:"c_txt",a:C[0],b:C[1]},{id:"c_stamp",a:C[0]+.9,b:C[1]},
 {id:"d_top",a:D[0],b:D[1]},{id:"d_phone",a:D[0]+.05,b:D[1],slide:70},{id:"d_warn",a:D[0]+1.2,b:D[1],slide:30},
 {id:"e_txt",a:E[0],b:T_END},{id:"e_web",a:E[0]+.5,b:T_END}];
const BG=[{id:"wood",a:0,b:D[0]},{id:"green",a:D[0],b:T_END}];
if(MODE==="mux"){ require("./piano-mux.cjs")({OUT,LY,root,FPS,L,BG,T_END,VO,VODIR,OUTNAME}); process.exit(0); }

const PROJ=JSON.parse(fs.readFileSync(path.join(root,"vid-boom/proj.json"),"utf8"));
const srv=http.createServer((q,r)=>{let f=path.join(root,decodeURIComponent(q.url.split("?")[0]));if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,"index.html");
 if(!fs.existsSync(f)){r.statusCode=404;return r.end()}const ext=path.extname(f);r.setHeader("content-type",{".html":"text/html",".js":"text/javascript",".json":"application/json",".css":"text/css",".svg":"image/svg+xml",".woff2":"font/woff2",".webp":"image/webp",".png":"image/png"}[ext]||"application/octet-stream");r.end(fs.readFileSync(f))}).listen(8812,async()=>{
 const b=await chromium.launch({args:["--no-sandbox"]});
 const ctx=await b.newContext({viewport:{width:432,height:768},deviceScaleFactor:2.5});
 await ctx.addInitScript(()=>{try{localStorage.setItem("ebanist_lic",JSON.stringify({kind:"stripe",key:"comp_TESTTESTTESTTESTTESTTEST",status:"active",activated:true,checkedAt:Date.now()}))}catch(e){}});
 const pg=await ctx.newPage();pg.on("pageerror",e=>console.log("ERR",String(e).slice(0,200)));pg.setDefaultTimeout(120000);
 if(MODE==="capture"){
  await pg.goto("http://localhost:8812/app/index.html?lang=it");await pg.waitForFunction(()=>window.MAT_LOADED===true);await pg.waitForTimeout(2500);
  await pg.locator('#btnIntroGo').click({timeout:1500}).catch(()=>{});
  const info=await pg.evaluate(([P])=>{closeSheets();const S=state.settings;S.matBody="antracite_storm_grey_19";S.matFront="blue_avio_23196mn_19";S.matBack="antracite_storm_grey_19";
    state.projects.push(P);state.activeId=P.id;persist();setView("nest");render&&render();const v=document.getElementById("v-nest");const w=v.querySelector(".nestwarn");
    return {warn:w?w.innerText:"",kpis:[...v.querySelectorAll(".kpi")].map(e=>e.innerText.replace(/\n/g," "))}},[PROJ]);
  console.log(JSON.stringify(info)); fs.writeFileSync(path.join(OUT,"facts.json"),JSON.stringify(info,null,1));
  await pg.waitForTimeout(2500); await pg.evaluate(()=>{window.scrollTo(0,0);const v=document.getElementById("v-nest");const w=v.querySelector(".nestwarn");if(w)w.scrollIntoView({block:"center"})});
  await pg.waitForTimeout(600); await pg.screenshot({path:path.join(SH,"nest.png")});
  const wl=pg.locator(".nestwarn").first(); if(await wl.count()){await wl.screenshot({path:path.join(SH,"warn.png")})}
  await b.close();srv.close();console.log("capture gata");return;
 }
 /* layers */
 const FF="font-family:Inter,'Barlow',system-ui,sans-serif;";
 const logo="data:image/png;base64,"+fs.readFileSync(path.join(root,"site/video/ebanist-logo-512.png")).toString("base64");
 const img=n=>"data:image/png;base64,"+fs.readFileSync(path.join(SH,n+".png")).toString("base64");
 const W=(t,css)=>`<div style="position:absolute;left:0;right:0;text-align:center;${FF}${css}">${t}</div>`;
 const RED="#ff3b30", INK="#14213d";
 /* hârtie milimetrică: 5000 mm = 320 px; panou 4100 mm = 262 px; depășire 900 mm = 58 px */
 const dim=`<svg viewBox="0 0 432 768" style="position:absolute;inset:0;width:100%;height:100%"><defs><marker id="ah" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="${INK}"/></marker><marker id="ah2" markerWidth="8" markerHeight="8" refX="2" refY="4" orient="auto-start-reverse"><path d="M0,0 L8,4 L0,8 z" fill="${INK}"/></marker></defs>
   <rect x="56" y="318" width="320" height="38" rx="3" fill="#c9a26b" stroke="${INK}" stroke-width="2.2"/><text x="216" y="342" text-anchor="middle" font-family="Inter" font-weight="800" font-size="13" fill="${INK}">PIANO CUCINA</text>
   <line x1="56" y1="298" x2="376" y2="298" stroke="${INK}" stroke-width="2.4" marker-start="url(#ah2)" marker-end="url(#ah)"/><text x="216" y="288" text-anchor="middle" font-family="Inter" font-weight="900" font-size="19" fill="${INK}">5000 mm</text></svg>`;
 const panel=`<svg viewBox="0 0 432 768" style="position:absolute;inset:0;width:100%;height:100%"><rect x="56" y="396" width="262" height="30" rx="3" fill="#e8e4da" stroke="${INK}" stroke-width="2.2"/><text x="187" y="416" text-anchor="middle" font-family="Inter" font-weight="800" font-size="12.5" fill="${INK}">PANNELLO 4100 mm</text>
   <rect x="318" y="396" width="58" height="30" rx="3" fill="rgba(255,59,48,.16)" stroke="${RED}" stroke-width="2.4" stroke-dasharray="6 4"/><text x="347" y="387" text-anchor="middle" font-family="Inter" font-weight="900" font-size="13" fill="${RED}">+900 mm</text>
   <line x1="376" y1="360" x2="376" y2="396" stroke="${RED}" stroke-width="1.6" stroke-dasharray="3 3"/></svg>`;
 const phone=(src,w,x,y,rot)=>`<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${w*768/432}px;border-radius:${w*.13}px;background:#0b1511;padding:${w*.028}px;box-sizing:border-box;transform:rotate(${rot}deg);box-shadow:0 ${w*.12}px ${w*.35}px rgba(0,0,0,.55),0 0 ${w*.5}px rgba(155,231,185,.22);border:1.5px solid rgba(255,255,255,.16)"><div style="width:100%;height:100%;border-radius:${w*.105}px;overflow:hidden;background:#082219"><img src="${src}" style="width:100%;height:100%;object-fit:cover;object-position:top"></div></div>`;
 const layers={
  a_tag:W("scena ricostruita",`top:64px;font-size:10.5px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:rgba(255,255,255,.6)`),
  a_q:W("Il cliente:",`top:92px;font-size:17px;font-weight:800;color:#f2d9a8`)+W("«Voglio il piano della cucina in un pezzo solo.<br><span style='color:#ffd24a'>Cinque metri.</span>»",`top:122px;padding:0 26px;font-size:27px;font-weight:900;line-height:1.12;color:#fff;text-shadow:0 3px 16px rgba(0,0,0,.6)`),
  a_dim:dim, b_panel:panel,
  b_txt:W("Il pannello è lungo<br><span style='color:#ffd24a'>4,10 m.</span>",`top:522px;font-size:31px;font-weight:900;line-height:1.1;color:#fff;text-shadow:0 3px 16px rgba(0,0,0,.65)`),
  c_txt:W("Lo scopri",`top:518px;font-size:29px;font-weight:800;color:#fff;text-shadow:0 3px 16px rgba(0,0,0,.65)`)+W("DOPO aver ordinato.",`top:556px;font-size:36px;font-weight:900;color:${RED};text-shadow:0 3px 18px rgba(0,0,0,.7);letter-spacing:-.5px`),
  c_stamp:`<div style="position:absolute;left:128px;top:434px;transform:rotate(-6deg);padding:3px 14px;border:3.5px solid ${RED};border-radius:8px;color:${RED};${FF}font-weight:900;font-size:26px;letter-spacing:3px;background:rgba(0,0,0,.18);text-shadow:0 0 14px rgba(255,59,48,.5)">ORDINATO</div>`,
  d_top:W("Con Ebanist te lo dice",`top:78px;font-size:22px;font-weight:800;color:#fff`)+W("PRIMA.",`top:108px;font-size:50px;font-weight:900;color:#9be7b9;letter-spacing:-1px`),
  d_phone:phone(img("nest"),176,128,180,0),
  d_warn:`<div style="position:absolute;left:18px;right:18px;top:496px;border-radius:16px;overflow:hidden;box-shadow:0 10px 36px rgba(0,0,0,.6),0 0 0 3px ${RED};background:#2b1717"><img src="${img("warn")}" style="width:100%;display:block"></div>`,
  e_txt:W("Tu non scopri il problema",`top:176px;font-size:27px;font-weight:800;color:#fff`)+W("DOPO<br>aver ordinato.",`top:216px;font-size:54px;font-weight:900;line-height:1;color:#9be7b9;letter-spacing:-1px`),
  e_web:`<div style="position:absolute;left:0;right:0;top:450px;display:flex;justify-content:center;align-items:center;gap:12px;${FF}"><img src="${logo}" style="width:38px;height:38px;border-radius:10px"><span style="font-weight:800;font-size:22px;color:#9be7b9;letter-spacing:.5px">ebanist.com</span></div>`
 };
 const DY={a_q:20,a_tag:20,a_dim:0,b_panel:0,b_txt:0,c_txt:0,c_stamp:0,d_top:20,d_phone:0,d_warn:0,e_txt:70,e_web:70};
 const wrap=(h,bg,dy)=>`<!doctype html><html><body style="margin:0;width:432px;height:768px;overflow:hidden;position:relative;background:${bg||"transparent"}"><div style="position:absolute;inset:0;transform:translateY(${dy||0}px)">${h}</div></body></html>`;
 const pg2=await ctx.newPage();
 for(const [id,h] of Object.entries(layers)){ await pg2.setContent(wrap(h,null,DY[id])); await pg2.waitForFunction(()=>[...document.images].every(i=>i.complete)); await pg2.waitForTimeout(120); await pg2.screenshot({path:path.join(LY,id+".png"),omitBackground:true}); }
 const grid="linear-gradient(rgba(60,90,140,.22) 1px,transparent 1px),linear-gradient(90deg,rgba(60,90,140,.22) 1px,transparent 1px)";
 const wood=`<div style="position:absolute;inset:0;background:repeating-linear-gradient(92deg,#2b1c11 0 14px,#33220f 14px 15px,#281a10 15px 31px),#2b1c11"></div><div style="position:absolute;inset:0;background:radial-gradient(90% 60% at 50% 45%,rgba(0,0,0,0) 0%,rgba(0,0,0,.55) 100%)"></div>
   <div style="position:absolute;left:32px;top:236px;width:368px;height:260px;transform:rotate(-1.2deg);background:#f4efe2;${/* hârtie */""}background-image:${grid};background-size:16px 16px;box-shadow:0 14px 40px rgba(0,0,0,.6)"></div>`;
 const green=`<div style="position:absolute;inset:0;background:radial-gradient(120% 60% at 50% 38%,#14573f 0%,#0b2a1e 45%,#05100c 100%)"></div><div style="position:absolute;inset:0;background:repeating-linear-gradient(115deg,rgba(255,255,255,.03) 0 2px,transparent 2px 22px)"></div>`;
 for(const [id,h] of [["wood",wood],["green",green]]){ await pg2.setContent(wrap(h,"#000")); await pg2.screenshot({path:path.join(LY,"bg-"+id+".png")}); }
 await b.close();srv.close();console.log("layers gata:",Object.keys(layers).length,"+2 fundaluri; T_END",T_END);
});
