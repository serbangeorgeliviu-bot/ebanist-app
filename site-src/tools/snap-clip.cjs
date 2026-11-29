/* Clip „piesele se prind” (loop, cinematic, 9:16): montajul animat al unui corp din bucătăria demo, cadru cu cadru (GL3D.offlineBegin/Frame/End),
   fundal întunecat + lumină caldă + LED, apoi sertarele se deschid. Gradarea de culoare (vignetă, granulație, bloom) și sunetul se fac la `mux`.
     node site-src/tools/snap-clip.cjs frames   → vid-snap/seq/f_NNNN.jpg  (+ vid-snap/meta.json: cadrul la care montajul se termină)
     node site-src/tools/snap-clip.cjs mux      → vid-snap/ebanist-snap.mp4   (SFX „click” sincronizat cu piesele, fără muzică: muzica se pune din TikTok)
   Proiectul: vid-boom/proj.json (kitchen-boom-clip.cjs). Corpul: env CFG (implicit „Colonna dispensa estraibile 3.4”). */
const {chromium}=require("/opt/node22/lib/node_modules/playwright");
const http=require("http"),fs=require("fs"),path=require("path"),cp=require("child_process");
const MODE=process.argv[2]||"frames", root=path.resolve(__dirname,"../.."), OUT=path.join(root,"vid-snap");
const FPS=24, CFG=process.env.CFG||"Colonna dispensa estraibile 3.4", ASM_MS=+(process.env.ASM_MS||6500), HOLD_S=+(process.env.HOLD_S||3.5);
fs.mkdirSync(path.join(OUT,"seq"),{recursive:true});

if(MODE==="mux"){
  const meta=JSON.parse(fs.readFileSync(path.join(OUT,"meta.json"),"utf8")), n=fs.readdirSync(path.join(OUT,"seq")).length, dur=n/FPS;
  /* sunet: click sec pe fiecare piesă (momentele din meta.json), plus o pulsație joasă; sintetizat cu numpy, fără muzică licențiată */
  const py=`
import numpy as np, wave, json, sys
sr=44100; d=${dur}; N=int(sr*(d+.5)); t=np.arange(N)/sr; out=np.zeros(N)
m=json.load(open("${path.join(OUT,"meta.json")}"))
rng=np.random.default_rng(7)
for ts in m["landings"]:
    i=int(ts*sr); L=int(.09*sr)
    if i+L>=N: continue
    tt=np.arange(L)/sr
    click=np.sin(2*np.pi*(1900-9000*tt)*tt)*np.exp(-tt*70)*.55+rng.standard_normal(L)*np.exp(-tt*140)*.22
    thump=np.sin(2*np.pi*(95-250*tt)*tt)*np.exp(-tt*38)*.7
    out[i:i+L]+=click[:L]+thump[:L]
# pulsație joasă (drone) care crește până la final, apoi o respirație
env=np.clip(t/${(ASM_MS/1000).toFixed(2)},0,1)**1.5
out+=np.sin(2*np.pi*55*t)*.10*env+np.sin(2*np.pi*82.4*t)*.06*env
# whoosh la deschiderea sertarelor
o=int(m["openAt"]*sr); W=int(1.4*sr)
if o+W<N:
    w=rng.standard_normal(W)*np.hanning(W)*.12; k=np.ones(60)/60; out[o:o+W]+=np.convolve(w,k,"same")
out=np.clip(out*.9,-1,1)
w=wave.open("${path.join(OUT,"sfx.wav")}","wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((out*32767).astype(np.int16).tobytes()); w.close()`;
  fs.writeFileSync(path.join(OUT,"sfx.py"),py);
  cp.execFileSync(process.env.PIPER_PY||"python3",[path.join(OUT,"sfx.py")],{stdio:"inherit"});
  /* gradare cinematică: contrast + căldură, vignetă, bloom discret (blur peste luminoase), granulație fină */
  const vf=["eq=contrast=1.12:saturation=1.08:gamma=0.95","colorbalance=rs=.03:gs=0:bs=-.03:rm=.04:gm=.0:bm=-.04","split[a][b];[b]gblur=sigma=18,eq=brightness=-0.05:contrast=1.3[bl];[a][bl]blend=all_mode=screen:all_opacity=.22","vignette=PI/4.2","noise=alls=7:allf=t"].join(",").replace("split[a][b];[b]","split[a][b];[b]");
  const out=path.join(OUT,"ebanist-snap.mp4");
  cp.execFileSync("ffmpeg",["-loglevel","error","-y","-framerate",String(FPS),"-i",path.join(OUT,"seq","f_%04d.jpg"),"-i",path.join(OUT,"sfx.wav"),
    "-filter_complex","[0:v]"+vf+"[v];[1:a]loudnorm=I=-16:TP=-1.5:LRA=7[a]","-map","[v]","-map","[a]","-c:v","libx264","-crf","19","-preset","medium","-pix_fmt","yuv420p","-r",String(FPS),"-c:a","aac","-b:a","160k","-shortest","-movflags","+faststart",out],{stdio:"inherit"});
  console.log("gata",out,dur.toFixed(1)+" s"); process.exit(0);
}

const PROJ=JSON.parse(fs.readFileSync(path.join(root,"vid-boom/proj.json"),"utf8"));
const srv=http.createServer((q,r)=>{let f=path.join(root,decodeURIComponent(q.url.split("?")[0]));if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,"index.html");
 if(!fs.existsSync(f)){r.statusCode=404;return r.end()}const ext=path.extname(f);r.setHeader("content-type",{".html":"text/html",".js":"text/javascript",".json":"application/json",".css":"text/css",".svg":"image/svg+xml",".woff2":"font/woff2",".webp":"image/webp",".png":"image/png"}[ext]||"application/octet-stream");r.end(fs.readFileSync(f))}).listen(8806,async()=>{
 const b=await chromium.launch({args:["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--no-sandbox"]});
 const ctx=await b.newContext({viewport:{width:540,height:960},deviceScaleFactor:2});
 await ctx.addInitScript(()=>{try{localStorage.setItem("ebanist_lic",JSON.stringify({kind:"stripe",key:"comp_TESTTESTTESTTESTTESTTEST",status:"active",activated:true,checkedAt:Date.now()}))}catch(e){}});
 const pg=await ctx.newPage();pg.on("pageerror",e=>console.log("ERR",String(e).slice(0,200)));pg.setDefaultTimeout(900000);
 await pg.goto("http://localhost:8806/app/index.html?lang=en");await pg.waitForFunction(()=>window.MAT_LOADED===true);await pg.waitForTimeout(3000);
 await pg.locator('#btnIntroGo').click({timeout:1500}).catch(()=>{});
 const names=await pg.evaluate(([P,CFG])=>{closeSheets();const S=state.settings;S.matBody="antracite_storm_grey_19";S.matFront="blue_avio_23196mn_19";S.matBack="antracite_storm_grey_19";
   state.projects.push(P);state.activeId=P.id;setView("build");document.body.classList.add("vp-full");$("bldView").classList.add("full");GL3D.resize();
   return Object.keys(proj().configs).filter(n=>/pantry|3\.4|Colonna dispensa/i.test(n))},[PROJ,CFG]);
 console.log("module posibile:",names);
 const cfgName=PROJ.configs[CFG]?CFG:names[0];
 await pg.evaluate(cn=>{window.__cfg=JSON.parse(JSON.stringify(proj().configs[cn]));
  /* aplicația re-desenează camera întreagă după setView: tăiem camera/cutiile din orice randare și o ținem pe corpul ales */
  const r0=GL3D.render;GL3D.render=function(cfg,o){const o2=Object.assign({},o);delete o2.boxes;delete o2.room;delete o2.leds;return r0.call(this,window.__cfg,o2)};
  GL3D.render(window.__cfg,{explode:0});GL3D.set({mode:"real",hw:false,holes:false,dims:false,edges:false,warm:true,ledOn:true})},cfgName);
 await pg.waitForTimeout(1500);
 await pg.evaluate(([z,pt])=>{VIEW.zoom=z;VIEW.pitch=pt},[+(process.env.ZOOM||1.5),+(process.env.PITCH||.32)]);
 const nOff=await pg.evaluate(([ms])=>{const r=GL3D.offlineBegin({w:1080,h:1920,bg:"dark",yaw:-0.55,ms,fps:24});return r},[ASM_MS]);
 const info0=await pg.evaluate(()=>GL3D.asmInfo&&GL3D.asmInfo());
 console.log("offline",JSON.stringify(nOff),cfgName,"elemente montaj:",info0&&info0.items);
 const landings=[]; let i=0, asmEnd=null, openAt=null, t0=Date.now();
 const maxN=Math.round((ASM_MS/1000+HOLD_S+1)*FPS);
 for(;i<maxN;i++){
   const openNow=asmEnd!=null&&i>=asmEnd+Math.round(.6*FPS);
   const r=await pg.evaluate(o=>GL3D.offlineFrame(o),openNow);
   if(openNow&&openAt==null) openAt=i/FPS;
   if(!r.assembling&&asmEnd==null) asmEnd=i;
   fs.writeFileSync(path.join(OUT,"seq","f_"+String(i+1).padStart(4,"0")+".jpg"),Buffer.from(r.data.split(",")[1],"base64"));
   if(i%24===0) console.log("cadru",i,"/",maxN,Math.round((Date.now()-t0)/1000)+"s");
   if(asmEnd!=null&&i>=asmEnd+Math.round(HOLD_S*FPS)) break;
 }
 /* momentele „click”: vine din ordinea și durata fiecărui element (asmInfo) — aproximare uniformă pe durata montajului */
 const nItems=(info0&&info0.items)||0;
 const asmSec=(asmEnd||0)/FPS;
 for(let k=0;k<(nItems||40);k++) landings.push(0.2+(asmSec-0.5)*(k/Math.max(1,(nItems||40)-1))**0.9);
 fs.writeFileSync(path.join(OUT,"meta.json"),JSON.stringify({cfg:cfgName,frames:i+1,asmEndFrame:asmEnd,openAt:openAt||asmSec+.6,landings,items:nItems}));
 await pg.evaluate(()=>GL3D.offlineEnd());
 await b.close();srv.close();console.log("frames gata",i+1,"cadre; montaj",asmSec.toFixed(1)+" s");
});
