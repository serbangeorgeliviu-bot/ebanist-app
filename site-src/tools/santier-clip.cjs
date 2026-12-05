/* Clip TikTok/Reels „Modul Șantier + fișa de montaj pas cu pas” (9:16, 1080×1920, fără voce, 7 limbi).
   Aplicația reală, pe viewport de telefon (540×960 @2x), proiect demo cu date fictive.
     node site-src/tools/santier-clip.cjs <ro|it|en|fr|de|es|pl>   → vid-santier/ebanist-santier-<limbă>.mp4
     node site-src/tools/santier-clip.cjs all                      → toate cele 7
   Ieșire în vid-santier/ (ignorat de git). Cere ffmpeg și Playwright cu Chromium.
   Pași: carduri + capturi în aplicație (cu inel de atingere), semnătura desenată cadru cu cadru, procesul-verbal și
   fișa de montaj randate din aplicație în mediu „print” (A4), apoi panoramate cu zoompan; textele sunt scrise în pagină. */
const {chromium}=require("/opt/node22/lib/node_modules/playwright");
const http=require("http"),fs=require("fs"),path=require("path"),cp=require("child_process");
const root=path.resolve(__dirname,"../.."), BASE=path.join(root,"vid-santier");
const ARG=process.argv[2]||"ro", LANGS=ARG==="all"?["ro","it","en","fr","de","es","pl"]:[ARG];
const FPS=24;
const CHROME=process.env.CHROME_PATH||null;

const T={
 ro:{h1:"Ebanist",h2:"Modul Șantier",h3:"Montaj și recepție, pe telefon",
  c1:"Tot ce-ți trebuie la fața locului",c2:"Un corp montat? O atingere.",c3:"Verifici, notezi defectele",c4:"Clientul semnează cu degetul",c5:"Procesul-verbal, gata de tipărit",c6:"Fișa de montaj, pas cu pas",c7:"Piesele numerotate și feroneria de care ai nevoie",
  e1:"Ebanist",e2:"Încearcă gratuit pe ebanist.com",
  u1:"Dulap dormitor",u2:"Comodă",u3:"Bibliotecă",d1:"Zgârietură pe ușa dreaptă",client:"Maria Rossi",proj:"Apartament demo"},
 it:{h1:"Ebanist",h2:"Modo cantiere",h3:"Montaggio e consegna, dal telefono",
  c1:"Tutto quello che serve sul posto",c2:"Mobile montato? Un tocco.",c3:"Controlli e annoti i difetti",c4:"Il cliente firma con il dito",c5:"Il verbale, pronto da stampare",c6:"Scheda di montaggio, passo dopo passo",c7:"Pezzi numerati e ferramenta che ti serve",
  e1:"Ebanist",e2:"Provalo gratis su ebanist.com",
  u1:"Armadio camera",u2:"Cassettiera",u3:"Libreria",d1:"Graffio sull'anta destra",client:"Maria Rossi",proj:"Appartamento demo",hk:"Montaggio finito.<br>E adesso?",q1:"Qual è l'errore che ti ha fatto perdere più tempo in cantiere?",q2:"Scrivilo nei commenti ↓"},
 en:{h1:"Ebanist",h2:"Site mode",h3:"Fitting and handover, on your phone",
  c1:"Everything you need on site",c2:"Unit fitted? One tap.",c3:"Run the checks, note any defects",c4:"The client signs with a finger",c5:"The handover record, ready to print",c6:"Step-by-step assembly sheet",c7:"Numbered parts and the hardware you need",
  e1:"Ebanist",e2:"Try it free at ebanist.com",
  u1:"Bedroom wardrobe",u2:"Chest of drawers",u3:"Bookcase",d1:"Scratch on the right door",client:"Maria Rossi",proj:"Demo apartment",hk:"Install done.<br>Now what?",q1:"What mistake cost you the most time on site?",q2:"Tell us in the comments ↓"},
 fr:{h1:"Ebanist",h2:"Mode chantier",h3:"Montage et réception, sur téléphone",
  c1:"Tout ce qu'il faut sur place",c2:"Meuble monté ? Une touche.",c3:"Vous contrôlez, vous notez les défauts",c4:"Le client signe du doigt",c5:"Le procès-verbal, prêt à imprimer",c6:"Fiche de montage, pas à pas",c7:"Pièces numérotées et quincaillerie nécessaire",
  e1:"Ebanist",e2:"À essayer gratuitement sur ebanist.com",
  u1:"Armoire chambre",u2:"Commode",u3:"Bibliothèque",d1:"Rayure sur la porte droite",client:"Maria Rossi",proj:"Appartement démo"},
 de:{h1:"Ebanist",h2:"Baustellen-Modus",h3:"Montage und Abnahme, am Handy",
  c1:"Alles, was Sie vor Ort brauchen",c2:"Möbel montiert? Ein Tipp.",c3:"Prüfen und Mängel notieren",c4:"Der Kunde unterschreibt mit dem Finger",c5:"Das Abnahmeprotokoll, druckfertig",c6:"Montageanleitung, Schritt für Schritt",c7:"Nummerierte Teile und der benötigte Beschlag",
  e1:"Ebanist",e2:"Kostenlos testen auf ebanist.com",
  u1:"Kleiderschrank Schlafzimmer",u2:"Kommode",u3:"Bücherregal",d1:"Kratzer an der rechten Tür",client:"Maria Rossi",proj:"Demo-Wohnung"},
 es:{h1:"Ebanist",h2:"Modo obra",h3:"Montaje y entrega, desde el móvil",
  c1:"Todo lo que necesitas en la obra",c2:"¿Mueble montado? Un toque.",c3:"Compruebas y anotas los defectos",c4:"El cliente firma con el dedo",c5:"El acta, lista para imprimir",c6:"Hoja de montaje, paso a paso",c7:"Piezas numeradas y el herraje que necesitas",
  e1:"Ebanist",e2:"Pruébalo gratis en ebanist.com",
  u1:"Armario dormitorio",u2:"Cómoda",u3:"Estantería",d1:"Arañazo en la puerta derecha",client:"Maria Rossi",proj:"Piso demo"},
 pl:{h1:"Ebanist",h2:"Tryb budowy",h3:"Montaż i odbiór, na telefonie",
  c1:"Wszystko, czego potrzebujesz na miejscu",c2:"Mebel zamontowany? Jedno dotknięcie.",c3:"Sprawdzasz i notujesz wady",c4:"Klient podpisuje palcem",c5:"Protokół odbioru, gotowy do druku",c6:"Instrukcja montażu krok po kroku",c7:"Numerowane elementy i potrzebne okucia",
  e1:"Ebanist",e2:"Wypróbuj za darmo na ebanist.com",
  u1:"Szafa do sypialni",u2:"Komoda",u3:"Regał",d1:"Rysa na prawych drzwiach",client:"Maria Rossi",proj:"Mieszkanie demo"}};

const MIME={".html":"text/html",".js":"text/javascript",".json":"application/json",".css":"text/css",".svg":"image/svg+xml",".woff2":"font/woff2",".webp":"image/webp",".png":"image/png"};
const sh=(cmd,args)=>cp.execFileSync(cmd,args,{stdio:["ignore","ignore","inherit"]});

async function makeOne(L,b,port){
 const D=path.join(BASE,L), S=path.join(D,"shots"); fs.rmSync(D,{recursive:true,force:true}); fs.mkdirSync(S,{recursive:true});
 const X=T[L]; const parts=[]; let ns=0;
 const LIC=()=>{try{Object.defineProperty(window,"state",{configurable:true,get:()=>{try{return state}catch(e){return undefined}}})}catch(e){}try{localStorage.setItem("ebanist_lic",JSON.stringify({kind:"stripe",key:"comp_TESTTESTTESTTESTTESTTEST",status:"active",activated:true,checkedAt:Date.now()}))}catch(e){}};
 const ctx=await b.newContext({viewport:{width:540,height:960},deviceScaleFactor:2,hasTouch:true,isMobile:true,locale:L});
 await ctx.addInitScript(LIC);
 const pg=await ctx.newPage(); pg.on("pageerror",e=>console.log("ERR",L,String(e).slice(0,160))); pg.setDefaultTimeout(30000);
 const w=ms=>pg.waitForTimeout(ms);
 await pg.goto(`http://localhost:${port}/app/index.html?lang=${L}`); await pg.waitForFunction(()=>window.MAT_LOADED===true); await w(2500);
 await pg.locator("#btnIntroGo").click({timeout:1500}).catch(()=>{}); await w(300);
 /* proiect demo (date fictive): trei corpuri */
 const info=await pg.evaluate(([L,X])=>{state.lang=L;state.langChosen=1;persist();applyLang();closeSheets();
   const q=proj();q.name=X.proj;q.client=X.client;q.pieces=[];q.configs={};q.layout={};
   const c0={matBody:"antracite_storm_grey_19",matFront:"nogal_victoria_19",matBack:"antracite_storm_grey_19"};
   generateInto(q,{...PRESETS.armadio,name:X.u1,L:1400,H:2300,P:620,drawers:3,doors:2,shelves:3,...c0});
   generateInto(q,{...PRESETS.cassettiera,name:X.u2,...c0});
   generateInto(q,{...PRESETS.libreria,name:X.u3,...c0});
   q.name=X.proj;q.client=X.client;q.site=null;persist();setView("projects");
   return EBSite.units(q,isAccPiece).map(u=>u.id+":"+u.name)},[L,X]);
 await w(600);
 const css=`#vcap{position:fixed;left:16px;right:16px;bottom:34px;z-index:2147483647;padding:14px 18px;border-radius:18px;background:rgba(14,59,42,.95);color:#fff;font:700 27px/1.18 Barlow,system-ui,sans-serif;text-align:center;box-shadow:0 8px 28px rgba(0,0,0,.45)}
 #vring{position:fixed;z-index:2147483647;width:86px;height:86px;margin:-43px 0 0 -43px;border-radius:50%;border:5px solid #d9c9a3;background:rgba(217,201,163,.28);pointer-events:none}`;
 await pg.addStyleTag({content:css});
 const cap=t=>pg.evaluate(t=>{let d=document.getElementById("vcap");if(!t){if(d)d.remove();return}if(!d){d=document.createElement("div");d.id="vcap";document.body.appendChild(d)}d.textContent=t},t);
 let grp="hook";
 const shot=async(name,dur)=>{const f=path.join(S,String(++ns).padStart(3,"0")+"-"+name+".png");await pg.screenshot({path:f});parts.push({f,dur,g:grp});return f};
 const ring=async(sel,i)=>{const r=await pg.evaluate(([s,i])=>{const e=document.querySelectorAll(s)[i||0];const b=e.getBoundingClientRect();let d=document.getElementById("vring");if(!d){d=document.createElement("div");d.id="vring";document.body.appendChild(d)}d.style.left=(b.left+b.width*.78)+"px";d.style.top=(b.top+b.height/2)+"px";return 1},[sel,i||0]);return r};
 const unring=()=>pg.evaluate(()=>{const d=document.getElementById("vring");if(d)d.remove()});
 /* tap cu inel: cadrul cu inel, apoi rezultatul */
 const tap=async(sel,i,name,d1,d2)=>{await ring(sel,i);await shot(name+"-r",d1||.35);await unring();await pg.locator(sel).nth(i||0).click();await w(180);await shot(name,d2||.7)};
 const SHEET=(name,dur,zoom)=>parts.push({sheet:name,dur,zoom});
 /* 0. hook */
 const card=(a,bb,c)=>pg.evaluate(([a,bb,c])=>{let d=document.getElementById("vcard");if(!d){d=document.createElement("div");d.id="vcard";document.body.appendChild(d)}
   d.style.cssText="position:fixed;inset:0;z-index:2147483646;background:#0e3b2a;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:20px;font-family:Barlow,system-ui,sans-serif;text-align:center;padding:40px";
   d.innerHTML=a?`<div style="font:700 26px Barlow;letter-spacing:12px;opacity:.8">EBANIST</div><div style="font:800 62px/1.05 Barlow">${a}</div><div style="font:500 30px/1.25 Barlow;opacity:.92">${bb||""}</div>${c?`<div style="margin-top:14px;font:700 30px Barlow;color:#d9c9a3">${c}</div>`:""}`:"";d.style.display=a?"flex":"none"},[a,bb,c]);
 await card(X.h2,X.h3);await shot("hook",2.2);await card("");
 grp="home";
 /* 1. ecranul Șantier */
 await pg.evaluate(()=>EBSiteUI.open());await w(300);await cap(X.c1);await shot("home",2.0);
 grp="mount";
 /* 2. Montaj: câte o atingere pe corp */
 await ring('[data-sm="mount"]',0);await shot("home-r",.35);await unring();await pg.locator('[data-sm="mount"]').click();await w(200);await cap(X.c2);await shot("mount0",1.0);
 for(let i=0;i<3;i++) await tap("[data-mount]",i,"mount"+(i+1),.35,i<2?.55:1.1);
 grp="checks";
 /* 3. Recepție: verificări, defect, nume, semnătură */
 await pg.locator('[data-sm="home"]').click();await w(150);
 await ring('[data-sm="receipt"]',0);await cap(X.c3);await shot("home2-r",.4);await unring();await pg.locator('[data-sm="receipt"]').click();await w(250);await shot("rc0",.8);
 for(let i=1;i<=7;i++){await pg.locator(`[data-check="${i}"]`).click();await w(60);if(i===2||i===4||i===7) await shot("chk"+i,.5)}
 await pg.locator("#smDef").fill(X.d1);await w(120);await shot("def-typed",.8);
 await pg.locator('[data-sm="defadd"]').click();await w(150);
 await pg.locator("#smName").scrollIntoViewIfNeeded();await w(100);
 grp="sign";
 await pg.locator(".sm-body").evaluate(e=>e.scrollTo(0,e.scrollHeight));await w(200);await cap(X.c4);await shot("sign-empty",.8);
 /* semnătura: mișcări de mouse (pointer events), un cadru la câteva puncte */
 const box=await pg.locator("#smPad").boundingBox();
 const pts=[];for(let i=0;i<=60;i++){const k=i/60;pts.push([box.x+box.width*(.1+.8*k),box.y+box.height*(.5+.28*Math.sin(k*Math.PI*3.2)*(1-.35*k)-.08*Math.cos(k*9))])}
 await pg.mouse.move(pts[0][0],pts[0][1]);await pg.mouse.down();
 for(let i=1;i<pts.length;i++){await pg.mouse.move(pts[i][0],pts[i][1],{steps:2});if(i%12===0)await shot("sig"+i,.18)}
 await pg.mouse.up();await w(150);await shot("sig-done",.7);
 await ring(".sm-btn:not(.alt)",0);await shot("sign-r",.35);await unring();
 await pg.locator('[data-sm="sign"]').click();await w(300);
 await pg.locator(".sm-body").evaluate(e=>e.scrollTo(0,e.scrollHeight));await w(200);await cap(X.c5);await shot("signed",1.3);
 await cap("");
 /* 4. documentele (procesul-verbal și fișa de montaj), în mediu print, la lățime de telefon (560 px) */
 const pd=await ctx.newPage(); await pd.setViewportSize({width:560,height:1600}); await pd.emulateMedia({media:"print"}); pd.setDefaultTimeout(60000);
 await pd.goto(`http://localhost:${port}/app/index.html?lang=${L}`); await pd.waitForFunction(()=>window.MAT_LOADED===true); await pd.waitForTimeout(2500);
 await pd.evaluate(()=>{try{document.getElementById("btnIntroGo")&&document.getElementById("btnIntroGo").click()}catch(e){}});
 const docs=await pd.evaluate(()=>({pv:EBSiteUI.pvHtml(proj()),mont:montDoc(proj())}));
 const grab=async(html,name)=>{await pd.evaluate(h=>{const a=document.getElementById("printArea");a.innerHTML=h;a.style.cssText="padding:14px 16px;background:#fff"},html);await pd.waitForTimeout(600);
   const f=path.join(S,name+".png");await pd.screenshot({path:f,fullPage:true});
   const m=await pd.evaluate(()=>{const g=q=>{const e=document.querySelector("#printArea "+q);return e?Math.round(e.getBoundingClientRect().top+scrollY):null};return {h:document.documentElement.scrollHeight,cover:g(".m-cover"),steps:g(".m-steps"),sign:g(".m-sign")}});
   return {f,m}};
 const pvF=await grab(docs.pv,"doc-pv"), mtF=await grab(docs.mont,"doc-mont");
 await pd.close();
 await ctx.close();
 return {L,D,S,parts,pvF,mtF,X,info};
}

function stillsToVideo(parts,out,D){
 /* concat demuxer: fiecare captură are durata ei; ultima se repetă */
 const lst=path.join(D,"stills.txt"); let s="";
 parts.forEach(p=>{s+=`file '${p.f}'\nduration ${p.dur}\n`}); s+=`file '${parts[parts.length-1].f}'\n`;
 fs.writeFileSync(lst,s);
 sh("ffmpeg",["-loglevel","error","-y","-f","concat","-safe","0","-i",lst,"-vf",`fps=${FPS},scale=1080:1920:flags=lanczos,format=yuv420p`,"-c:v","libx264","-crf","18","-preset","medium",out]);
}
/* document randat la 560 px @2x (1120 px lățime): se aduce la 980 px pe fundal închis și se derulează vertical (crop cu y în timp).
   y0, y1 = poziții în px CSS ai paginii (se înmulțesc cu 2·980/1120 = 1,75); caption = text suprapus (PNG transparent). */
function docScroll(png,out,sec,y0,y1,capPng){
 const K=1.75, a=Math.max(0,Math.round(y0*K)), z=Math.max(0,Math.round(y1*K));
 const fl=`scale=980:-2:flags=lanczos,pad=1080:'max(ih+420,1920+${z+60})':50:160:color=0x2f3430,crop=1080:1920:0:'${a}+(${z}-${a})*min(1,t/${sec})',format=yuv420p`;
 const args=["-loglevel","error","-y","-loop","1","-framerate",String(FPS),"-i",png];
 if(capPng){args.push("-i",capPng,"-filter_complex",`[0:v]${fl}[a];[a][1:v]overlay=0:0[o]`,"-map","[o]")}
 else args.push("-vf",fl);
 args.push("-t",String(sec),"-r",String(FPS),"-c:v","libx264","-crf","18","-preset","medium","-pix_fmt","yuv420p",out);sh("ffmpeg",args);
}

(async()=>{
 fs.mkdirSync(BASE,{recursive:true});
 const srv=http.createServer((q,r)=>{let f=path.join(root,decodeURIComponent(q.url.split("?")[0]));if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,"index.html");
  if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader("content-type",MIME[path.extname(f)]||"application/octet-stream");r.end(fs.readFileSync(f))});
 await new Promise(r=>srv.listen(0,r)); const port=srv.address().port;
 const opts={args:["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--no-sandbox"]}; if(CHROME) opts.executablePath=CHROME;
 const b=await chromium.launch(opts);
 for(const L of LANGS){
  const R=await makeOne(L,b,port), {D,X}=R, vids=[];
  const VOICE=process.env.VOICE_DIR&&process.env.HOOK_CLIP&&(L==="it"||L==="en");
  const DUR={it:[4.206,3.082,2.429,2.926,2.194,2.194,3.161,5.878],en:[4.206,3.082,2.351,3.004,2.038,2.429,2.769,5.146]}[L];
  const probe=f=>parseFloat(cp.execFileSync("ffprobe",["-v","error","-show_entries","format=duration","-of","csv=p=0",f]).toString());
  const ctx=await b.newContext({viewport:{width:1080,height:1920},deviceScaleFactor:1}); const pg=await ctx.newPage();
  const F="font-family:Barlow,system-ui,sans-serif;";
  const png=async(file,html,opaque)=>{await pg.setContent(`<html><body style="margin:0;background:${opaque?"#0e3b2a":"transparent"}">${html}</body></html>`);await pg.waitForTimeout(250);await pg.screenshot({path:file,omitBackground:!opaque})};
  const capHtml=t=>`<div style="${F}position:fixed;left:40px;right:40px;bottom:70px;padding:30px 38px;border-radius:34px;background:rgba(14,59,42,.95);color:#fff;font-weight:700;font-size:58px;line-height:1.15;text-align:center;box-shadow:0 14px 50px rgba(0,0,0,.45)">${t}</div>`;
  await png(path.join(D,"cap6.png"),capHtml(X.c6));await png(path.join(D,"cap7.png"),capHtml(X.c7));await png(path.join(D,"cap5.png"),capHtml(X.c5));
  await png(path.join(D,"card-end.png"),`<div style="${F}position:fixed;inset:0;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:34px;text-align:center;padding:90px"><div style="font-weight:700;font-size:44px;letter-spacing:20px;opacity:.8">EBANIST</div><div style="font-weight:800;font-size:96px;line-height:1.05">${X.h2}</div><div style="font-weight:500;font-size:56px;line-height:1.2;opacity:.92">${X.e2}</div></div>`,true);
  await png(path.join(D,"card-q.png"),`<div style="${F}position:fixed;inset:0;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:40px;text-align:center;padding:90px"><div style="font-weight:700;font-size:44px;letter-spacing:20px;opacity:.8">EBANIST</div><div style="font-weight:800;font-size:84px;line-height:1.1">${X.q1}</div><div style="font-weight:700;font-size:64px;color:#d9c9a3">${X.q2}</div><div style="margin-top:30px;font-weight:500;font-size:48px;opacity:.9">${X.e2}</div></div>`,true);
  await png(path.join(D,"hook-txt.png"),`<div style="${F}position:fixed;left:50px;right:50px;bottom:360px;color:#fff;font-weight:800;font-size:112px;line-height:1.04;text-align:center;text-shadow:0 6px 36px rgba(0,0,0,.85),0 2px 6px rgba(0,0,0,.9)">${X.hk}</div>`);
  await ctx.close();
  const cues=[]; let t=0; const addV=f=>{vids.push(f);const d=probe(f);const st=t;t+=d;return st};
  if(VOICE){
    /* hook cinematic (vidIQ), 6 s, fără sunetul propriu al clipului în mix-ul final: îl păstrăm doar ca ambianță */
    const vh=path.join(D,"p0.mp4");
    sh("ffmpeg",["-loglevel","error","-y","-i",process.env.HOOK_CLIP,"-i",path.join(D,"hook-txt.png"),"-filter_complex",`[0:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=${FPS},trim=duration=6,setpts=PTS-STARTPTS[a];[a][1:v]overlay=0:0:enable='between(t,0.4,5.6)',fade=t=in:st=0:d=0.3,format=yuv420p[o]`,"-map","[o]","-t","6","-an","-c:v","libx264","-crf","18",vh]);
    cues.push([addV(vh)+0.45,0]);
    /* ecranele aplicației, pe grupe, întinse să încapă replica fiecărui grup */
    [["home",1],["mount",2],["checks",3],["sign",4]].forEach(([g,li])=>{
      const ps=R.parts.filter(x=>x.g===g), tot=ps.reduce((a,x)=>a+x.dur,0), need=DUR[li]+0.7, k=Math.max(1,need/tot);
      const f=path.join(D,"g-"+g+".mp4"); stillsToVideo(ps.map(x=>({f:x.f,dur:+(x.dur*k).toFixed(3)})),f,D); cues.push([addV(f)+0.2,li]);
    });
    const pv=R.pvF.m, mt=R.mtF.m;
    const v2=path.join(D,"p2.mp4"); docScroll(R.pvF.f,v2,3.2,0,Math.max(0,pv.h-1000),path.join(D,"cap5.png")); cues.push([addV(v2)+0.2,5]);
    const v3=path.join(D,"p3.mp4"); docScroll(R.mtF.f,v3,3.6,0,Math.min((mt.cover||0)+200,900),path.join(D,"cap6.png")); cues.push([addV(v3)+0.2,6]);
    const v4=path.join(D,"p4.mp4"); docScroll(R.mtF.f,v4,3.2,Math.max(0,(mt.steps||1500)-40),(mt.steps||1500)+900,path.join(D,"cap7.png")); addV(v4);
    const v5=path.join(D,"p5.mp4"); sh("ffmpeg",["-loglevel","error","-y","-loop","1","-framerate",String(FPS),"-i",path.join(D,"card-q.png"),"-t","7.2","-vf","scale=1080:1920,format=yuv420p","-c:v","libx264","-crf","18",v5]); cues.push([addV(v5)+0.4,7]);
  } else {
    const v1=path.join(D,"p1.mp4"); stillsToVideo(R.parts,v1,D); vids.push(v1);
    const pv=R.pvF.m, mt=R.mtF.m;
    const v2=path.join(D,"p2.mp4"); docScroll(R.pvF.f,v2,3.0,0,Math.max(0,pv.h-1000),path.join(D,"cap5.png")); vids.push(v2);
    const v3=path.join(D,"p3.mp4"); docScroll(R.mtF.f,v3,3.2,0,Math.min((mt.cover||0)+200,900),path.join(D,"cap6.png")); vids.push(v3);
    const v4=path.join(D,"p4.mp4"); docScroll(R.mtF.f,v4,4.0,Math.max(0,(mt.steps||1500)-40),(mt.steps||1500)+900,path.join(D,"cap7.png")); vids.push(v4);
    const v5=path.join(D,"p5.mp4"); sh("ffmpeg",["-loglevel","error","-y","-loop","1","-framerate",String(FPS),"-i",path.join(D,"card-end.png"),"-t","2.6","-vf","scale=1080:1920,format=yuv420p","-c:v","libx264","-crf","18",v5]); vids.push(v5);
  }
  const lst=path.join(D,"parts.txt"); fs.writeFileSync(lst,vids.map(x=>`file '${x}'`).join("\n"));
  const out=path.join(BASE,`ebanist-santier-${L}.mp4`);
  sh("ffmpeg",["-loglevel","error","-y","-f","concat","-safe","0","-i",lst,"-c:v","libx264","-crf","20","-preset","medium","-pix_fmt","yuv420p","-r",String(FPS),"-movflags","+faststart",out]);
  if(VOICE){
    const silent=out.replace(".mp4","-mute.mp4"); fs.renameSync(out,silent);
    const args=["-loglevel","error","-y","-i",silent,"-i",process.env.HOOK_CLIP];
    cues.forEach(([st,li])=>args.push("-i",path.join(process.env.VOICE_DIR,L+li+".mp3")));
    const fc=[`[1:a]atrim=0:5.8,afade=t=out:st=4.8:d=1,volume=0.28[amb]`];
    cues.forEach(([st,li],i)=>fc.push(`[${i+2}:a]adelay=${Math.round(st*1000)}|${Math.round(st*1000)},volume=1.15[v${i}]`));
    fc.push(`[amb]${cues.map((_,i)=>`[v${i}]`).join("")}amix=inputs=${cues.length+1}:normalize=0:duration=longest,loudnorm=I=-16:TP=-1.5:LRA=9[a]`);
    args.push("-filter_complex",fc.join(";"),"-map","0:v","-map","[a]","-c:v","copy","-c:a","aac","-b:a","160k","-ar","44100","-shortest","-movflags","+faststart",out);
    sh("ffmpeg",args);
  }
  const dur=cp.execFileSync("ffprobe",["-v","error","-show_entries","format=duration","-of","csv=p=0",out]).toString().trim();
  console.log("gata",out,dur+"s",JSON.stringify(R.info));
 }
 await b.close();srv.close();
})().catch(e=>{console.error(e);process.exit(1)});
