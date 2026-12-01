/* Clip «Quanti preventivi GRATIS hai regalato quest'anno?» (≈13 s, 9:16, italiană, voce Kokoro im_nicola): dezbatere de breaslă, nu ură față de oameni.
   Hook cu text mare → mini-scenă de chat cu clientul (marcată «scena ricostruita») → «Ogni volta.» → «Il tuo tempo NON è gratis.» → aplicația (numere reale din Riepilogo, fără sume în euro)
   → întrebarea care împarte comentariile: «Preventivo gratis… o con acconto?». Concept din analiza comentariilor de pe TikTok-ul italienesc (clientul care negociază / lucrul gratis = dușmanul comun).
     node site-src/tools/preventivo-clip.cjs layers   → vid-prev/layers/*.png (transparent) + bg-*.png
     node site-src/tools/preventivo-clip.cjs mux      → vid-prev/ebanist-preventivo-it.mp4   (cere vid-v3/card/ssum.png, slist.png din v3-card.cjs; mostre CC0 în SFX_DIR)
   Reguli: nicio afirmație despre timp/preț care nu poate fi verificată; scena de chat e declarată reconstruită; nicio sumă în euro. */
const {chromium}=require("/opt/node22/lib/node_modules/playwright");
const fs=require("fs"),path=require("path"),cp=require("child_process");
const MODE=process.argv[2]||"layers", root=path.resolve(__dirname,"../.."), OUT=path.join(root,"vid-prev"), LY=path.join(OUT,"layers"), FPS=24;
fs.mkdirSync(LY,{recursive:true});
const T_END=15.3;
/* cronologie (s): fiecare strat apare la `a`, dispare la `b`; slide = urcă de jos; pop = ușor zoom */
const L=[
 {id:"h1",a:.10,b:3.05,y:0},{id:"h2",a:.35,b:3.05,y:0},{id:"h3",a:.95,b:3.05,y:0,big:1},{id:"h4",a:1.45,b:3.05,y:0},
 {id:"c0",a:3.15,b:5.95,y:0},{id:"c1",a:3.30,b:5.95,y:0},{id:"c2",a:4.30,b:5.95,y:0},{id:"c3",a:5.25,b:5.95,y:0},
 {id:"og",a:6.00,b:7.70,y:0,big:1},
 {id:"tt",a:7.75,b:9.65,y:0,big:1},
 {id:"pr",a:9.70,b:12.40,y:0},{id:"ph",a:9.80,b:12.40,y:60},
 {id:"fin",a:12.45,b:T_END,y:0},{id:"web",a:13.1,b:T_END,y:0}];
const BG=[{id:"red",a:0,b:9.65},{id:"green",a:9.65,b:T_END}];
if(MODE==="mux"){ require("./preventivo-mux.cjs")({OUT,LY,root,FPS,L,BG,T_END}); process.exit(0); }

(async()=>{
 const b=await chromium.launch({args:["--no-sandbox"]});
 const ctx=await b.newContext({viewport:{width:432,height:768},deviceScaleFactor:2.5});
 const pg=await ctx.newPage();
 const FF="font-family:Inter,'Barlow',system-ui,sans-serif;";
 const logo="data:image/png;base64,"+fs.readFileSync(path.join(root,"site/video/ebanist-logo-512.png")).toString("base64");
 const img=n=>"data:image/png;base64,"+fs.readFileSync(path.join(root,"vid-v3/card",n+".png")).toString("base64");
 const W=(t,css)=>`<div style="position:absolute;left:0;right:0;text-align:center;${FF}${css}">${t}</div>`;
 const bubble=(side,txt,y,delay)=>`<div style="position:absolute;${side==="r"?"right:22px":"left:22px"};top:${y}px;max-width:300px;padding:12px 16px;border-radius:20px;${side==="r"?"border-bottom-right-radius:6px;background:#0a84ff;color:#fff":"border-bottom-left-radius:6px;background:#2c2f2e;color:#fff"};${FF}font-weight:600;font-size:18.5px;line-height:1.28;box-shadow:0 6px 20px rgba(0,0,0,.45)">${txt}</div>`;
 const phone=(src,w,x,y,rot,z)=>`<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${w*768/432}px;border-radius:${w*.13}px;background:#0b1511;padding:${w*.028}px;box-sizing:border-box;transform:rotate(${rot}deg);z-index:${z};box-shadow:0 ${w*.12}px ${w*.35}px rgba(0,0,0,.55),0 0 ${w*.5}px rgba(155,231,185,.22);border:1.5px solid rgba(255,255,255,.16)"><div style="width:100%;height:100%;border-radius:${w*.105}px;overflow:hidden;background:#082219"><img src="${src}" style="width:100%;height:100%;object-fit:cover;object-position:top"></div></div>`;
 const RED="#ff3b30";
 const layers={
  h1:W("QUANTI",`top:92px;font-weight:900;font-size:50px;color:#fff;letter-spacing:-1px`),
  h2:W("PREVENTIVI",`top:146px;font-weight:900;font-size:50px;color:#fff;letter-spacing:-1px`),
  h3:W("GRATIS",`top:206px;font-weight:900;font-size:98px;color:${RED};transform:rotate(-3deg);letter-spacing:-3px;text-shadow:0 6px 30px rgba(255,59,48,.45)`),
  h4:W("HAI REGALATO<br>QUEST'ANNO?",`top:330px;font-weight:900;font-size:36px;color:#fff;line-height:1.08`),
  c0:W("scena ricostruita",`top:76px;font-size:11px;font-weight:600;letter-spacing:2px;text-transform:uppercase;color:rgba(255,255,255,.55)`),
  c1:bubble("l","Buongiorno, mi farebbe un preventivo per la cucina? Gratis eh.",112),
  c2:bubble("r","Certo! Ci passo la serata.",232),
  c3:`<div style="position:absolute;left:0;right:0;top:312px;text-align:center;${FF}font-size:11px;font-weight:700;color:rgba(255,255,255,.5);letter-spacing:1px">2 GIORNI DOPO</div>`+bubble("l","Grazie, ne ho trovato uno che costa meno.",340),
  og:W("OGNI<br>VOLTA.",`top:215px;font-weight:900;font-size:92px;color:${RED};line-height:.95;letter-spacing:-3px;text-shadow:0 6px 30px rgba(255,59,48,.4)`),
  tt:W("Il tuo tempo",`top:190px;font-weight:800;font-size:40px;color:#fff`)+W("NON È<br>GRATIS.",`top:244px;font-weight:900;font-size:78px;color:${RED};line-height:.95;letter-spacing:-2px`),
  pr:W("Con Ebanist parti da",`top:78px;font-weight:700;font-size:22px;color:#fff`)+W("NUMERI VERI",`top:108px;font-weight:900;font-size:44px;color:#9be7b9;letter-spacing:-1px`)+`<div style="position:absolute;left:0;right:0;top:558px;display:flex;justify-content:center;gap:8px;${FF}">${["pezzi","pannelli","ferramenta"].map(t=>`<span style="padding:6px 14px;border-radius:99px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.2);font-size:13px;font-weight:800;color:#fff">${t}</span>`).join("")}</div>`,
  ph:phone(img("ssum"),150,30,170,-8,1)+phone(img("slist"),150,252,170,8,1),
  fin:W("E tu?",`top:150px;font-weight:900;font-size:64px;color:#fff;letter-spacing:-1px`)+W("Preventivo <span style='color:"+RED+"'>gratis</span>…",`top:244px;font-weight:900;font-size:40px;color:#fff`)+W("…o con <span style='color:#9be7b9'>acconto</span>?",`top:306px;font-weight:900;font-size:40px;color:#fff`),
  web:`<div style="position:absolute;left:0;right:0;top:556px;display:flex;justify-content:center;align-items:center;gap:12px;${FF}"><img src="${logo}" style="width:34px;height:34px;border-radius:9px"><span style="font-weight:800;font-size:19px;color:#9be7b9;letter-spacing:.5px">ebanist.com</span></div>`
 };
 const wrap=(h,bg)=>`<!doctype html><html><body style="margin:0;width:432px;height:768px;overflow:hidden;position:relative;background:${bg||"transparent"}">${h}</body></html>`;
 const DY={h1:95,h2:95,h3:95,h4:95,c0:95,c1:95,c2:95,c3:95,og:70,tt:60,pr:0,ph:30,fin:70,web:0};
 for(const [id,h] of Object.entries(layers)){ await pg.setContent(wrap(`<div style="position:absolute;inset:0;transform:translateY(${DY[id]||0}px)">${h}</div>`)); await pg.waitForFunction(()=>[...document.images].every(i=>i.complete)); await pg.waitForTimeout(120); await pg.screenshot({path:path.join(LY,id+".png"),omitBackground:true}); }
 const bgs={red:"radial-gradient(110% 60% at 50% 38%,#4a0f0c 0%,#1b0a09 55%,#080303 100%)",green:"radial-gradient(120% 60% at 50% 38%,#14573f 0%,#0b2a1e 45%,#05100c 100%)"};
 for(const [id,c] of Object.entries(bgs)){ await pg.setContent(wrap(`<div style="position:absolute;inset:0;background:repeating-linear-gradient(115deg,rgba(255,255,255,.03) 0 2px,transparent 2px 22px)"></div>`,c)); await pg.screenshot({path:path.join(LY,"bg-"+id+".png")}); }
 await b.close(); console.log("layers gata:",Object.keys(layers).length,"+2 fundaluri");
})();
