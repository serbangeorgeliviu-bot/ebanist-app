/* Cardul final al clipului v3: trei telefoane cu ecrane REALE din aplicație (3D, Rezumat, Listă), cifre reale din proiectul demo, Google Play + ebanist.com.
   NU conține rating: pagina publică din Play nu arată încă unul pentru Ebanist (verificat 29.11.2026), iar o valoare inventată n-are ce căuta într-un clip.
   Ieșire (vid-v3/card/): bg.png (opac, fără telefoane), phones.png (transparent, telefoanele), facts.json. Montajul le animă în v3-mux.cjs.
     node site-src/tools/v3-card.cjs */
const {chromium}=require("/opt/node22/lib/node_modules/playwright");
const http=require("http"),fs=require("fs"),path=require("path");
const root=path.resolve(__dirname,"../.."), OUT=path.join(root,"vid-v3","card"); fs.mkdirSync(OUT,{recursive:true});
const PROJ=JSON.parse(fs.readFileSync(path.join(root,"vid-boom/proj.json"),"utf8"));
const srv=http.createServer((q,r)=>{let f=path.join(root,decodeURIComponent(q.url.split("?")[0]));if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,"index.html");
 if(!fs.existsSync(f)){r.statusCode=404;return r.end()}const ext=path.extname(f);r.setHeader("content-type",{".html":"text/html",".js":"text/javascript",".json":"application/json",".css":"text/css",".svg":"image/svg+xml",".woff2":"font/woff2",".webp":"image/webp",".png":"image/png"}[ext]||"application/octet-stream");r.end(fs.readFileSync(f))}).listen(8809,async()=>{
 const b=await chromium.launch({args:["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--no-sandbox"]});
 const ctx=await b.newContext({viewport:{width:432,height:768},deviceScaleFactor:2.5});
 await ctx.addInitScript(()=>{try{localStorage.setItem("ebanist_lic",JSON.stringify({kind:"stripe",key:"comp_TESTTESTTESTTESTTESTTEST",status:"active",activated:true,checkedAt:Date.now()}))}catch(e){}});
 const pg=await ctx.newPage();pg.on("pageerror",e=>console.log("ERR",String(e).slice(0,200)));pg.setDefaultTimeout(120000);
 await pg.goto("http://localhost:8809/app/index.html?lang=en");await pg.waitForFunction(()=>window.MAT_LOADED===true);await pg.waitForTimeout(2500);
 await pg.locator('#btnIntroGo').click({timeout:1500}).catch(()=>{});
 const facts=await pg.evaluate(([P])=>{closeSheets();const S=state.settings;S.matBody="antracite_storm_grey_19";S.matFront="blue_avio_23196mn_19";S.matBack="antracite_storm_grey_19";
   state.projects.push(P);state.activeId=P.id;persist();const p=proj(),t=computeTotals(p);return {pcs:t.panelPcs,sqm:t.panelArea,edge:t.edge,modules:Object.keys(p.configs).filter(n=>!/worktop|top della|blat/i.test(n)).length}},[PROJ]);
 fs.writeFileSync(path.join(OUT,"facts.json"),JSON.stringify(facts)); console.log(JSON.stringify(facts));
 const shots={};
 /* ecranele reale: 3D (Proiectează), Rezumat (fără suma în euro: prețul materialului din demo e implicit), Listă */
 await pg.evaluate(()=>{setView("build");render&&render()}); await pg.waitForTimeout(4500); await pg.screenshot({path:path.join(OUT,"s3d.png")});
 await pg.evaluate(()=>{setView("summary");render();document.querySelectorAll("#sumKpis .kpi.hl").forEach(e=>e.style.visibility="hidden");["hwTable","costTable"].forEach(i=>{const e=document.getElementById(i);if(e)e.style.display="none"})}); await pg.waitForTimeout(900); await pg.screenshot({path:path.join(OUT,"ssum.png")});
 await pg.evaluate(()=>{setView("list");render()}); await pg.waitForTimeout(900); await pg.screenshot({path:path.join(OUT,"slist.png")});
 const logo="data:image/png;base64,"+fs.readFileSync(path.join(root,"site/video/ebanist-logo-512.png")).toString("base64");
 const img=n=>"data:image/png;base64,"+fs.readFileSync(path.join(OUT,n+".png")).toString("base64");
 const page2=await ctx.newPage(); await page2.setViewportSize({width:432,height:768});
 const FF="font-family:Inter,Barlow,system-ui,sans-serif;";
 const phone=(src,w,x,y,rot,z,glow)=>`<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${w*768/432}px;border-radius:${w*.13}px;background:#0b1511;padding:${w*.028}px;box-sizing:border-box;transform:rotate(${rot}deg);z-index:${z};box-shadow:0 ${w*.12}px ${w*.35}px rgba(0,0,0,.55)${glow?`,0 0 ${w*.5}px rgba(155,231,185,.22)`:""};border:1.5px solid rgba(255,255,255,.16)"><div style="width:100%;height:100%;border-radius:${w*.105}px;overflow:hidden;background:#082219"><img src="${src}" style="width:100%;height:100%;object-fit:cover;object-position:top"></div><div style="position:absolute;top:${w*.045}px;left:50%;width:${w*.22}px;height:${w*.045}px;margin-left:${-w*.11}px;border-radius:9px;background:#05100c"></div></div>`;
 const html=(withPhones,withText)=>`<!doctype html><html><body style="margin:0;width:432px;height:768px;overflow:hidden;${withText?"background:radial-gradient(120% 60% at 50% 38%,#14573f 0%,#0b2a1e 45%,#05100c 100%);":"background:transparent;"}${FF}color:#fff;position:relative">
  ${withText?`<div style="position:absolute;inset:0;background:repeating-linear-gradient(115deg,rgba(255,255,255,.025) 0 2px,transparent 2px 22px)"></div>
  <div style="position:absolute;top:62px;left:0;right:0;display:flex;flex-direction:column;align-items:center;gap:6px">
    <img src="${logo}" style="width:40px;height:40px;border-radius:11px;box-shadow:0 4px 14px rgba(0,0,0,.4)">
    <div style="font-weight:900;font-size:13px;letter-spacing:7px;opacity:.9">EBANIST</div></div>
  <div style="position:absolute;top:128px;left:0;right:0;text-align:center;font-weight:900;font-size:29px;line-height:1.05;letter-spacing:-.5px">Design it. Cut it.<br><span style="color:#9be7b9">Build it.</span></div>
  <div style="position:absolute;top:192px;left:0;right:0;text-align:center;font-weight:500;font-size:12px;opacity:.78">Furniture design, cut lists &amp; assembly sheets</div>
  <div style="position:absolute;left:0;right:0;top:508px;display:flex;justify-content:center;gap:7px;flex-wrap:wrap;padding:0 18px">${["22 furniture types","3D view","Cut lists","7 languages"].map(t=>`<span style="padding:5px 10px;border-radius:99px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.18);font-size:10.5px;font-weight:700">${t}</span>`).join("")}</div>
  <div style="position:absolute;left:0;right:0;top:550px;display:flex;justify-content:center;gap:10px;padding:0 18px">
    <div style="display:flex;align-items:center;gap:8px;padding:9px 14px;border-radius:12px;background:#fff;color:#0b2a1e;font-weight:800;font-size:12.5px"><span style="font-size:15px">&#9654;</span><span style="line-height:1.05"><span style="font-size:8px;font-weight:600;opacity:.7;display:block">GET IT ON</span>Google Play</span></div>
    <div style="display:flex;align-items:center;gap:8px;padding:9px 14px;border-radius:12px;background:rgba(155,231,185,.16);border:1.5px solid #9be7b9;color:#9be7b9;font-weight:800;font-size:13.5px"><span style="line-height:1.05"><span style="font-size:8px;font-weight:600;opacity:.8;display:block;color:#fff">OPEN IN BROWSER</span>ebanist.com</span></div></div>
  <div style="position:absolute;left:0;right:0;top:612px;text-align:center;font-size:11.5px;opacity:.7">Free to start &middot; Android &amp; Web</div>`:""}
  ${withPhones?`${phone(img("ssum"),122,48,238,-9,1,false)}${phone(img("slist"),122,262,238,9,1,false)}${phone(img("s3d"),156,138,222,0,2,true)}`:""}
  </body></html>`;
 for(const [name,wp,wt] of [["bg",false,true],["phones",true,false]]){
   await page2.setContent(html(wp,wt)); await page2.waitForFunction(()=>[...document.images].every(i=>i.complete)); await page2.waitForTimeout(300);
   await page2.screenshot({path:path.join(OUT,name+".png"),omitBackground:!wt}); console.log(name,"ok");
 }
 await b.close();srv.close();
});
