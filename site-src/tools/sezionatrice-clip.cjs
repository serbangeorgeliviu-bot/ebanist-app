/* Clip „Alla sezionatrice” (9:16, voce italiană Kokoro), 100% aplicația reală, fără AI.
   Proiectul demo "+(process.env.DEMO||"test/golden/bucatarie-U-demo.json")+" → Taglio → zona di difetto → modo sezionatrice (D-232/D-233).
     node site-src/tools/sezionatrice-clip.cjs app   ecrane + texte → vid-sez/app, vid-sez/ov
     node site-src/tools/sezionatrice-clip.cjs mux   voce Kokoro + ffmpeg → vid-sez/ebanist-sezionatrice-it.mp4 */
const {chromium}=require("/opt/node22/lib/node_modules/playwright");
const http=require("http"),fs=require("fs"),path=require("path"),cp=require("child_process");
const MODE=process.argv[2]||"app",root=path.resolve(__dirname,"../.."),OUT=path.join(root,"vid-sez"),FPS=24;
const KOKORO=process.env.KOKORO_DIR||"/tmp/tts/kokoro",VOICE=process.env.KOKORO_VOICE||"im_nicola";
const SC=[ /* [cheie, secunde, titlu, subtitlu] */
 ["s1",2.8,"Il piano di taglio","pezzi sistemati sui pannelli"],
 ["s2",3.2,"Zone di difetto","segna un nodo o un graffio sul pannello"],
 ["s3",2.6,"Il piano si adatta","i pezzi evitano la zona"],
 ["s4",3.0,"Modo sezionatrice","un pezzo alla volta, misure grandi"],
 ["s5",2.6,"Segna tagliato","e passa al pezzo successivo"],
 ["s6",2.6,"Pannello dopo pannello","sai sempre a che punto sei"]];
const srv=http.createServer((q,r)=>{let f=path.join(root,decodeURIComponent(q.url.split("?")[0]));if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,"index.html");
 if(!fs.existsSync(f)){r.statusCode=404;return r.end()}const ext=path.extname(f);r.setHeader("content-type",{".html":"text/html",".js":"text/javascript",".json":"application/json",".css":"text/css",".svg":"image/svg+xml",".woff2":"font/woff2",".webp":"image/webp",".png":"image/png"}[ext]||"application/octet-stream");r.end(fs.readFileSync(f))});
const sh=(c,a)=>{const r=cp.spawnSync(c,a,{stdio:"inherit"});if(r.status)throw new Error(c+" a eșuat")};
fs.mkdirSync(OUT,{recursive:true});

if(MODE==="mux"){
 const enc=["-r",String(FPS),"-c:v","libx264","-crf","20","-preset","medium","-pix_fmt","yuv420p","-g",String(FPS*2)];
 const parts=[];
 SC.forEach(([k,sec],i)=>{const n=Math.round(sec*FPS),f=path.join(OUT,"part-"+k+".mp4"),dir=i%2?"1+0.06*(1-on/"+n+")":"1+0.06*on/"+n;
  sh("ffmpeg",["-loglevel","error","-y","-loop","1","-framerate",String(FPS),"-i",path.join(OUT,"app",k+".png"),"-loop","1","-framerate",String(FPS),"-i",path.join(OUT,"ov","cap-"+k+".png"),
   "-filter_complex","[0:v]scale=2160:3840,zoompan=z='"+dir+"':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1080x1920:fps="+FPS+"[a];[1:v]format=rgba,fade=t=in:st=0.15:d=0.3:alpha=1[b];[a][b]overlay=0:0:shortest=1[o]","-map","[o]","-frames:v",String(n),...enc,f]);parts.push(f)});
 const nb=Math.round(3.2*FPS),bp=path.join(OUT,"part-banner.mp4");
 sh("ffmpeg",["-loglevel","error","-y","-loop","1","-framerate",String(FPS),"-i",path.join(root,"site/promo/ebanist-story-google-play-it.jpg"),
  "-vf","scale=2160:3840,zoompan=z='1+0.04*on/"+nb+"':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1080x1920:fps="+FPS+",fade=t=in:st=0:d=0.5","-frames:v",String(nb),...enc,bp]);parts.push(bp);
 const lst=path.join(OUT,"parts.txt");fs.writeFileSync(lst,parts.map(x=>"file '"+x+"'").join("\n"));
 const silent=path.join(OUT,"silent.mp4");sh("ffmpeg",["-loglevel","error","-y","-f","concat","-safe","0","-i",lst,"-c","copy",silent]);
 const dur=+cp.execSync("ffprobe -v error -show_entries format=duration -of csv=p=0 "+silent).toString();
 const st=[];let t0=0;SC.forEach(x=>{st.push(t0);t0+=Math.round(x[1]*FPS)/FPS});
 const cues=[{start:.3,avail:2.4,text:"Il taglio dei pannelli, senza errori."},{start:st[1]+.2,avail:3,text:"Segna un difetto sul pannello."},{start:st[2]+.2,avail:2.4,text:"I pezzi lo evitano."},{start:st[3]+.2,avail:5.6,text:"E in sezionatrice, un pezzo alla volta, con le misure grandi."},{start:st[5]+.1,avail:2.4,text:"Sempre sai a che punto sei."},{start:t0+.4,avail:3,text:"Ora su Google Play, e su ebanist punto com."}];
 fs.writeFileSync(path.join(OUT,"cues.json"),JSON.stringify(cues));
 const wav=path.join(OUT,"voice.wav");
 sh("python3",[path.join(__dirname,"tiktok-voice.py"),path.join(OUT,"cues.json"),wav,String(dur),"kokoro:"+VOICE+":"+KOKORO+":it"]);
 const out=path.join(OUT,"ebanist-sezionatrice-it.mp4");
 sh("ffmpeg",["-loglevel","error","-y","-i",silent,"-i",wav,"-filter_complex","[1:a]loudnorm=I=-16:TP=-1.5:LRA=9[a]","-map","0:v","-map","[a]","-c:v","copy","-c:a","aac","-b:a","160k","-ar","44100","-t",dur.toFixed(2),"-movflags","+faststart",out]);
 console.log("gata",out,dur.toFixed(1)+" s");process.exit(0);
}

srv.listen(8821,async()=>{
 const b=await chromium.launch({args:["--no-sandbox"]});
 const ctx=await b.newContext({viewport:{width:540,height:960},deviceScaleFactor:2});
 await ctx.addInitScript(()=>{try{localStorage.setItem("ebanist_lic",JSON.stringify({kind:"stripe",key:"comp_TESTTESTTESTTESTTESTTEST",status:"active",activated:true,checkedAt:Date.now()}))}catch(e){}});
 const pg=await ctx.newPage();pg.on("pageerror",e=>console.log("ERR",String(e).slice(0,200)));pg.setDefaultTimeout(60000);
 await pg.goto("http://localhost:8821/app/index.html?lang=it");await pg.waitForFunction(()=>window.MAT_LOADED===true);await pg.waitForTimeout(3000);
 await pg.locator('#btnIntroGo').click({timeout:1500}).catch(()=>{});
 const shots=path.join(OUT,"app");fs.mkdirSync(shots,{recursive:true});
 const DEMO=JSON.parse(fs.readFileSync(path.join(root,""+(process.env.DEMO||"test/golden/bucatarie-U-demo.json")+""),"utf8"));
 await pg.evaluate(D=>{D.pieces=D.pieces.filter(x=>x.materiale==="White"||x.materiale==="Bianco").slice(0,24);D.name="Cucina";D.client="";state.projects.push(D);state.activeId=D.id;D.defects=[];D.saw=undefined;persist();setView("nest")},DEMO);await pg.waitForTimeout(2500);
 const shot=async k=>{await pg.waitForTimeout(700);await pg.screenshot({path:path.join(shots,k+".png")});console.log("shot",k)};
 await shot("s1");
 await pg.click("#btnDef");await pg.waitForTimeout(800);
 await pg.fill("#defX","300");await pg.fill("#defY","350");await pg.fill("#defW","450");await pg.fill("#defH","180");await pg.fill("#defNote","nodo");
 await pg.evaluate(()=>{["defX","defY","defW","defH"].forEach(i=>document.getElementById(i).dispatchEvent(new Event("input",{bubbles:true})))});
 await shot("s2");
 await pg.click("#defAdd");await pg.waitForTimeout(800);
 await pg.evaluate(()=>closeSheets());await pg.waitForTimeout(800);
 await pg.evaluate(()=>window.scrollTo(0,0));await shot("s3");
 await pg.click("#btnSaw");await pg.waitForTimeout(1200);await shot("s4");
 await pg.click('[data-saw="mark"]');await pg.waitForTimeout(400);await shot("s5");
 await pg.click('[data-saw="next"]').catch(()=>{});await pg.waitForTimeout(500);
 for(let i=0;i<3;i++){await pg.click('[data-saw="mark"]').catch(()=>{});await pg.waitForTimeout(150);await pg.click('[data-saw="next"]').catch(()=>{});await pg.waitForTimeout(150)}
 await shot("s6");
 fs.mkdirSync(path.join(OUT,"ov"),{recursive:true});
 await pg.evaluate(()=>{document.body.innerHTML="";document.body.style.cssText="margin:0;background:transparent;overflow:hidden";document.documentElement.style.background="transparent";
  const st=document.createElement("style");st.textContent="html::before,html::after,body::before,body::after{display:none!important;content:none!important}html,body{background-image:none!important}";document.head.appendChild(st)});
 const FF="font-family:Barlow,system-ui,sans-serif;";
 const cap=(a,c,low)=>low?`<div style="${FF}position:fixed;left:14px;right:14px;bottom:6px;padding:7px 14px;border-radius:12px;background:rgba(14,59,42,.95);color:#fff;font-weight:700;font-size:21px;line-height:1.15;text-align:center">${a} · <span style="font-weight:500;font-size:17px;opacity:.9">${c}</span></div>`:`<div style="${FF}position:fixed;left:14px;right:14px;bottom:96px;padding:12px 16px;border-radius:14px;background:rgba(14,59,42,.93);color:#fff;font-weight:700;font-size:26px;line-height:1.2;text-align:center;box-shadow:0 6px 24px rgba(0,0,0,.35)">${a}<div style="font-weight:500;font-size:18px;opacity:.88;margin-top:4px">${c}</div></div>`;
 for(const [k,,a,c] of SC){await pg.evaluate(h=>{document.body.innerHTML=h;document.body.style.background="transparent"},cap(a,c,/^s[456]$/.test(k)));await pg.screenshot({path:path.join(OUT,"ov","cap-"+k+".png"),omitBackground:true})}
 await b.close();srv.close();console.log("gata");
});
