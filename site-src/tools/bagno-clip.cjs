/* Clip „Il Bagno” (9:16, voce italiană Kokoro). Structura (cerută de Liviu, 20.12.2026):
   1) baia filmată lent (clip AI, vid-bagno/ai/bagno-ai.mp4, marcat ca AI în postare)
   2) piesele izolate în 3D din aplicația reală: închis → deschis → transparent cu găuri
   3) ecrane reale din aplicație
   4) bannerul „Ora su Google Play” din site/promo
   Etape (ieșire în vid-bagno/, ignorat de git):
     node site-src/tools/bagno-clip.cjs still    un cadru pe modul (verificare)
     node site-src/tools/bagno-clip.cjs frames   cadrele 3D → seq/<scenă>/
     node site-src/tools/bagno-clip.cjs app      ecrane din aplicație + texte (PNG) → app/, ov/
     node site-src/tools/bagno-clip.cjs mux      voce (Kokoro) + ffmpeg → ebanist-bagno-it.mp4
   Nota tehnică: texturile materialelor se încarcă asincron; primul modul randat după o schimbare de material ieșea negru.
   De aceea fiecare modul face o randare de încălzire + pauză înainte de captură. */
const {chromium}=require("/opt/node22/lib/node_modules/playwright");
const http=require("http"),fs=require("fs"),path=require("path"),cp=require("child_process");
const MODE=process.argv[2]||"still",root=path.resolve(__dirname,"../.."),OUT=path.join(root,"vid-bagno"),FPS=24;
const KOKORO=process.env.KOKORO_DIR||"/tmp/tts/kokoro",VOICE=process.env.KOKORO_VOICE||"im_nicola";
const sm=k=>k*k*(3-2*k),L=(a,b,k)=>a+(b-a)*k;
const MAT_FRONT="blue_avio_23196mn_19",MAT_BODY="rovere_wood_lime_classic_k2414ah_19";
/* scene 3D: ph = faze după fracțiunea k din scenă; fiecare fază poate schimba open/mode/hw/holes/led */
const SEGS=[
 {name:"vanity",front:"piena",n2:1,btn:"#btnVanity",sec:6.2,yaw:[.6,-.5],pitch:[.25,.2],zoom:[.95,1.25],
  ph:[{to:.22,open:false,mode:"real"},{to:.55,open:true,mode:"real"},{to:1,open:true,mode:"hw",hw:true,holes:true}]},
 {name:"mirror",front:"shaker",btn:"#btnMirror",sec:3.4,yaw:[.35,-.3],pitch:[.1,.12],zoom:[.95,1.2],ph:[{to:1,open:true,mode:"real",led:true,warm:true}]}];
const T={ c1:["Dal progetto al mobile","chiuso, aperto, in trasparenza"],c2:["Base sotto lavabo","cassetto sotto il sifone, foro per lo scarico"],c3:["Specchio con LED","luce integrata, ripiani a misura"],c4:["Colonna bagno","ripiani e ante calcolati"],
 a1:["Scegli la soluzione","misure del lavabo e del sifone"],a2:["Il mobile è pronto","pezzi, fori e ferramenta"],a3:["Distinta di taglio","tutto calcolato dalle tue misure"]};
const srv=http.createServer((q,r)=>{let f=path.join(root,decodeURIComponent(q.url.split("?")[0]));if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,"index.html");
 if(!fs.existsSync(f)){r.statusCode=404;return r.end()}const ext=path.extname(f);r.setHeader("content-type",{".html":"text/html",".js":"text/javascript",".json":"application/json",".css":"text/css",".svg":"image/svg+xml",".woff2":"font/woff2",".webp":"image/webp",".png":"image/png"}[ext]||"application/octet-stream");r.end(fs.readFileSync(f))});
const sh=(c,a)=>{const r=cp.spawnSync(c,a,{stdio:"inherit"});if(r.status)throw new Error(c+" a eșuat")};
fs.mkdirSync(OUT,{recursive:true});

if(MODE==="mux"){
 const total=+(process.env.TOTAL||0)||0;
 const part=(n)=>path.join(OUT,"part-"+n+".mp4");
 const ai=path.join(OUT,"ai","bagno-ai3.mp4"); if(!fs.existsSync(ai)) throw new Error("lipsește "+ai);
 const enc=["-r",String(FPS),"-c:v","libx264","-crf","20","-preset","medium","-pix_fmt","yuv420p","-g",String(FPS*2)];
 const fit=["scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1"];
 /* 1. baia AI: 10 s, ușor mai caldă, cu vignetă */
 sh("ffmpeg",["-loglevel","error","-y","-i",ai,"-vf",fit[0]+",vignette=PI/5,eq=contrast=1.04:saturation=1.05,fps="+FPS,"-an",...enc,part(1)]);
 /* 2. scenele 3D, cu titlu */
 const parts3=[];
 SEGS.forEach((s,i)=>{const n=Math.round(s.sec*FPS),d=n/FPS,f=path.join(OUT,"part-3d"+i+".mp4"),ov=path.join(OUT,"ov","cap-"+s.name+".png");
  sh("ffmpeg",["-loglevel","error","-y","-framerate",String(fs.readdirSync(path.join(OUT,"seq",s.name)).length/s.sec),"-i",path.join(OUT,"seq",s.name,"f_%04d.jpg"),"-loop","1","-framerate",String(FPS),"-i",ov,
   "-filter_complex","[0:v]vignette=PI/4.5,eq=contrast=1.05:brightness=-0.03,fps="+FPS+"[a];[1:v]format=rgba,fade=t=in:st=0.2:d=0.3:alpha=1[b];[a][b]overlay=0:0:shortest=1[o]","-map","[o]","-frames:v",String(n),...enc,f]);parts3.push(f)});
 /* 3. ecranele din aplicație: zoom lent pe fiecare */
 const AS=[["a1",2.4],["a2",2.4],["a3",2.4]],partsA=[];
 AS.forEach(([k,sec],i)=>{const n=Math.round(sec*FPS),f=path.join(OUT,"part-app"+i+".mp4");
  sh("ffmpeg",["-loglevel","error","-y","-loop","1","-framerate",String(FPS),"-i",path.join(OUT,"app",k+".png"),"-loop","1","-framerate",String(FPS),"-i",path.join(OUT,"ov","cap-"+k+".png"),
   "-filter_complex","[0:v]scale=2160:3840,zoompan=z='1+0.06*on/"+n+"':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1080x1920:fps="+FPS+"[a];[1:v]format=rgba,fade=t=in:st=0.2:d=0.3:alpha=1[b];[a][b]overlay=0:0:shortest=1[o]","-map","[o]","-frames:v",String(n),...enc,f]);partsA.push(f)});
 /* 4. banner: imaginea existentă, fade + zoom ușor, 3.2 s */
 const nb=Math.round(3.2*FPS);
 sh("ffmpeg",["-loglevel","error","-y","-loop","1","-framerate",String(FPS),"-i",path.join(root,"site/promo/ebanist-story-google-play-it.jpg"),
  "-vf","scale=2160:3840,zoompan=z='1+0.04*on/"+nb+"':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1080x1920:fps="+FPS+",fade=t=in:st=0:d=0.5","-frames:v",String(nb),...enc,part(4)]);
 const all=[part(1),...parts3,...partsA,part(4)];
 const lst=path.join(OUT,"parts.txt");fs.writeFileSync(lst,all.map(x=>"file '"+x+"'").join("\n"));
 const silent=path.join(OUT,"silent.mp4");sh("ffmpeg",["-loglevel","error","-y","-f","concat","-safe","0","-i",lst,"-c","copy",silent]);
 const dur=+cp.execSync("ffprobe -v error -show_entries format=duration -of csv=p=0 "+silent).toString();
 const t3=10, tA=t3+SEGS.reduce((a,s)=>a+Math.round(s.sec*FPS)/FPS,0), tE=tA+AS.reduce((a,x)=>a+Math.round(x[1]*FPS)/FPS,0);
 const cues=[{start:.9,avail:7,text:"Un bagno su misura."},{start:t3+.3,avail:8,text:"Ogni mobile, pezzo per pezzo: chiuso, aperto, in trasparenza."},{start:tA+.2,avail:6,text:"Misure, forature e distinta di taglio, nell'app Ebanist."},{start:tE+.4,avail:3,text:"Ora su Google Play, e su ebanist punto com."}];
 fs.writeFileSync(path.join(OUT,"cues.json"),JSON.stringify(cues));
 const wav=path.join(OUT,"voice.wav");
 sh(process.env.PIPER_PY||"python3",[path.join(__dirname,"tiktok-voice.py"),path.join(OUT,"cues.json"),wav,String(dur),"kokoro:"+VOICE+":"+KOKORO+":it"]);
 /* sonor: ambianța clipului AI (10 s, buclă încet în rest, mai încet) + voce */
 const out=path.join(OUT,"ebanist-bagno-it.mp4");
 sh("ffmpeg",["-loglevel","error","-y","-i",silent,"-i",wav,"-stream_loop","-1","-i",ai,
  "-filter_complex","[2:a]volume=0.55,afade=t=in:d=0.5,atrim=0:"+dur.toFixed(2)+",afade=t=out:st="+(dur-1.2).toFixed(2)+":d=1.2[amb];[1:a]volume=1.0[v];[amb][v]amix=inputs=2:duration=longest:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=9[a]",
  "-map","0:v","-map","[a]","-c:v","copy","-c:a","aac","-b:a","160k","-ar","44100","-t",dur.toFixed(2),"-movflags","+faststart",out]);
 console.log("gata",out,dur.toFixed(1)+" s");process.exit(0);
}

srv.listen(8821,async()=>{
 const b=await chromium.launch({args:["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--no-sandbox"]});
 const ctx=await b.newContext({viewport:{width:540,height:960},deviceScaleFactor:2});
 await ctx.addInitScript(()=>{try{localStorage.setItem("ebanist_lic",JSON.stringify({kind:"stripe",key:"comp_TESTTESTTESTTESTTESTTEST",status:"active",activated:true,checkedAt:Date.now()}))}catch(e){}});
 const pg=await ctx.newPage();pg.on("pageerror",e=>console.log("ERR",String(e).slice(0,200)));pg.setDefaultTimeout(60000);
 await pg.goto("http://localhost:8821/app/index.html?lang=it");await pg.waitForFunction(()=>window.MAT_LOADED===true);await pg.waitForTimeout(3000);
 await pg.locator('#btnIntroGo').click({timeout:1500}).catch(()=>{});
 const shots=path.join(OUT,"app");fs.mkdirSync(shots,{recursive:true});
 if(MODE==="app"){await pg.evaluate(()=>{const q=proj();q.pieces=[];q.configs={};q.layout={};q.name="Bagno";window.__bt=1;persist();setView("build")});await pg.waitForTimeout(800)}
 for(const s of SEGS){
  await pg.evaluate(()=>{closeSheets();setView("build")});await pg.waitForTimeout(300);
  await pg.evaluate(([f,bd])=>{state.settings.matFront=f;state.settings.matBody=bd},[MAT_FRONT,MAT_BODY]);
  await pg.evaluate(()=>{try{LAYOUT_KEYS.concat(FIT_KEYS||[]).forEach(k=>{delete buildCfg[k]})}catch(e){console.log("reset",e)}});
  await pg.click(s.btn);await pg.waitForTimeout(500);
  if(s.name==="vanity"){await pg.selectOption("#vn_layout","drawer");await pg.selectOption("#vn_upper","door")}
  if(MODE==="app"&&s.name==="vanity"){await pg.screenshot({path:path.join(shots,"a1.png")})}
  await pg.click("#dlgYes");await pg.waitForTimeout(900);
  if(!(await pg.evaluate(()=>!document.getElementById("dlgOverlay").classList.contains("on")))){console.log(s.name,"dialog rămas deschis");continue}
  if(MODE==="app"&&s.name==="vanity"){await pg.evaluate(([f,bd])=>{$("bMatBody").value=bd;$("bMatFront").value=f;const e=$("bFront");if(e){e.value="piena";e.dispatchEvent(new Event("change"))};try{if(buildCfg.drawerBlocks&&buildCfg.drawerBlocks[0])buildCfg.drawerBlocks[0].n=2}catch(x){}
   ["bMatBody","bMatFront"].forEach(i=>$(i).dispatchEvent(new Event("change")))},[MAT_FRONT,MAT_BODY]);await pg.waitForTimeout(2500);await pg.screenshot({path:path.join(shots,"a2.png")})}
  if(MODE==="app"){
   if(process.env.GEN&&!process.env.GEN.split(",").includes(s.name))continue;
   console.log("generate",s.name,s.front);pg.on("console",m=>{if(m.text().startsWith("K "))console.log(m.text())});await pg.evaluate(([f,bd,fr,fx])=>{const e=$("bFront");if(e){e.value=fr;e.dispatchEvent(new Event("change"))}const c=cfgFromForm();console.log("K",Object.keys(c).filter(k=>/^(partitions|depthProfile|fronts|customCuts|drawerBlocks|backCols|backRails|fillers)$/.test(k)).join(","));c.matFront=f;c.matBody=bd;c.front=fr;if(fx.flute){c.flute=1;c.fluteW=10;c.fluteP=24}if(fx.n2&&c.drawerBlocks&&c.drawerBlocks[0])c.drawerBlocks[0].n=2;const q=proj();if(!window.__bt){q.pieces=[];q.configs={};q.layout={};q.name="Bagno";window.__bt=1}generateInto(q,c);persist()},[MAT_FRONT,MAT_BODY,s.front,{flute:s.flute,n2:s.n2}]);
   await pg.waitForTimeout(600);continue}
  await pg.evaluate(fr=>{const e=$("bFront");if(e){e.value=fr;e.dispatchEvent(new Event("change"))}},s.front);
  s.cfg=await pg.evaluate(()=>JSON.parse(JSON.stringify(cfgFromForm())));
  s.cfg.matFront=MAT_FRONT;s.cfg.matBody=MAT_BODY;s.cfg.front=s.front;if(s.flute){s.cfg.flute=1;s.cfg.fluteW=10;s.cfg.fluteP=24}if(s.n2&&s.cfg.drawerBlocks&&s.cfg.drawerBlocks[0])s.cfg.drawerBlocks[0].n=2;
  fs.mkdirSync(path.join(OUT,"seq",s.name),{recursive:true});
  await pg.evaluate(()=>{setView("build");document.body.classList.add("vp-full");$("bldView").classList.add("full");GL3D.resize()});
  await pg.waitForTimeout(800);
  /* încălzire: texturile se încarcă asincron */
  await pg.evaluate(c=>GL3D.capture(c,{w:270,h:480,edges:false,yaw:.3,pitch:.2,zoom:1,mode:"real",open:true}).img,s.cfg);await pg.waitForTimeout(2500);
  const nf=MODE==="still"?1:Math.round(s.sec*FPS);
  for(let i=0;i<nf;i++){
   const k=MODE==="still"?.5:(nf>1?i/(nf-1):0);const e=sm(k);
   const ph=s.ph.find(p=>k<=p.to)||s.ph[s.ph.length-1];
   const o={yaw:L(s.yaw[0],s.yaw[1],e),pitch:L(s.pitch[0],s.pitch[1],e),zoom:L(s.zoom[0],s.zoom[1],e),open:process.env.OPEN==="0"?false:!!ph.open,mode:ph.mode,hw:!!ph.hw,holes:!!ph.holes,edges:ph.mode==="hw",led:process.env.OPEN==="0"?false:ph.led,warm:!!ph.warm,w:1080,h:1920};
   const src=await pg.evaluate(([cfg,o])=>GL3D.capture(cfg,o).img,[s.cfg,o]);
   const f=MODE==="still"?path.join(OUT,"still-"+s.name+".jpg"):path.join(OUT,"seq",s.name,"f_"+String(i+1).padStart(4,"0")+".jpg");
   fs.writeFileSync(f,Buffer.from(src.split(",")[1],"base64"));
   if(i%24===0)console.log(s.name,i+"/"+nf);
  }
  console.log(s.name,"ok",nf);
  await pg.evaluate(()=>{document.body.classList.remove("vp-full");$("bldView").classList.remove("full")});
 }
 if(MODE==="app"){
  const shots2=path.join(OUT,"app");
  await pg.evaluate(()=>setView("build"));await pg.waitForTimeout(1500);
  await pg.evaluate(()=>setView("list"));await pg.waitForTimeout(1500);await pg.screenshot({path:path.join(shots2,"a3.png")});
  /* texte suprapuse (PNG transparent), pe pagina golită */
  fs.mkdirSync(path.join(OUT,"ov"),{recursive:true});
  await pg.evaluate(()=>{document.body.innerHTML="";document.body.style.cssText="margin:0;background:transparent;overflow:hidden";document.documentElement.style.background="transparent";
   const st=document.createElement("style");st.textContent="html::before,html::after,body::before,body::after{display:none!important;content:none!important}html,body{background-image:none!important}";document.head.appendChild(st)});
  const FF="font-family:Barlow,system-ui,sans-serif;";
  const cap=(a,c)=>`<div style="${FF}position:fixed;left:14px;right:14px;bottom:96px;padding:12px 16px;border-radius:14px;background:rgba(14,59,42,.93);color:#fff;font-weight:700;font-size:26px;line-height:1.2;text-align:center;box-shadow:0 6px 24px rgba(0,0,0,.35)">${a}<div style="font-weight:500;font-size:18px;opacity:.88;margin-top:4px">${c}</div></div>`;
  const map={vanity:T.c2,mirror:T.c3,column:T.c4,a1:T.a1,a2:T.a2,a3:T.a3};
  for(const [k,v] of Object.entries(map)){
   await pg.evaluate(h=>{document.body.innerHTML=h;document.body.style.background="transparent"},cap(v[0],v[1]));
   await pg.screenshot({path:path.join(OUT,"ov","cap-"+k+".png"),omitBackground:true});
  }
  console.log("app + texte gata");
 }
 await b.close();srv.close();
});
