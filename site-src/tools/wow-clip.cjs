/* Clip «wow» (≈16 s, 9:16): toată bucătăria demo (27 de module, 280 de piese) se montează singură în întuneric, pe un riser;
   la «drop» ultima piesă se așază, se aprind LED-urile; apoi reveal-ul foto-realist (video Gemini al lui Liviu) și cardul final. Sunet sintetizat (wow-audio.py).
     node site-src/tools/wow-clip.cjs frames   → vid-wow/seq/f_NNNN.jpg + meta.json (momentul «drop»)       (camera: CAM mai jos)
     node site-src/tools/wow-clip.cjs mux      → vid-wow/ebanist-wow.mp4  (cere vid-wow/gemini-reveal.mp4; PIPER_PY = python cu numpy)
   Proiectul: vid-boom/proj.json (kitchen-boom-clip.cjs). Revealul NU e proiectul din aplicație — în descriere se spune «AI-generated». */
const {chromium}=require("/opt/node22/lib/node_modules/playwright");
const http=require("http"),fs=require("fs"),path=require("path"),cp=require("child_process");
const MODE=process.argv[2]||"frames", root=path.resolve(__dirname,"../.."), OUT=path.join(root,"vid-wow");
const FPS=24, ASM_MS=+(process.env.ASM_MS||7000), POST_S=+(process.env.POST_S||2.6);
fs.mkdirSync(path.join(OUT,"seq"),{recursive:true});
/* cameră: [t(s), yaw, pitch, zoom] — interpolat neted; înainte de drop se apropie și coboară, după drop împinge încet */
const CAM=JSON.parse(process.env.CAM||"null")||[[0,-1.05,.95,1.35],[3.5,-.55,.85,1.15],[ASM_MS/1000,.25,.66,1.3],[ASM_MS/1000+POST_S,.45,.56,1.55]];

if(MODE==="mux"){
  const meta=JSON.parse(fs.readFileSync(path.join(OUT,"meta.json"),"utf8")), n=fs.readdirSync(path.join(OUT,"seq")).length, durA=n/FPS, drop=meta.drop;
  const B_DUR=5.0, X1=.7, C_DUR=3.0, X2=.9, cutB=durA-X1, endC=cutB+B_DUR-X2, total=endC+C_DUR;
  const ord=fs.existsSync(path.join(OUT,"order.json"))?JSON.parse(fs.readFileSync(path.join(OUT,"order.json"),"utf8")):null;
  fs.writeFileSync(path.join(OUT,"audio.json"),JSON.stringify({drop,total,cutB,endT:endC,order:ord&&ord.order,ms:ord&&ord.ms}));
  cp.execFileSync(process.env.PIPER_PY||"python3",[path.join(__dirname,"wow-audio.py"),path.join(OUT,"audio.json"),path.join(OUT,"audio.wav")],{stdio:"inherit"});
  const logo=path.join(root,"site/video/ebanist-logo-512.png"), F="/usr/share/fonts/opentype/inter/Inter-Bold.otf", FB="/usr/share/fonts/opentype/inter/Inter-Black.otf";
  /* gradare: teal în umbre, cald în lumini, contrast, bloom, vignetă, granulație; flash scurt la drop */
  const grade=`eq=contrast=1.14:saturation=1.1:gamma=0.93,colorbalance=rs=.04:gs=-.01:bs=-.04:rh=.05:bh=-.05,split[a][b];[b]gblur=sigma=22,eq=brightness=-0.06:contrast=1.35[bl];[a][bl]blend=all_mode=screen:all_opacity=.26,vignette=PI/3.6,noise=alls=7:allf=t,eq=brightness='0.34*exp(-(t-${drop.toFixed(3)})*10)*gte(t,${drop.toFixed(3)})':eval=frame`;
  const fc=[
   `[0:v]fps=${FPS},${grade}[a]`,
   `[1:v]trim=0:${B_DUR},setpts=PTS-STARTPTS,scale=1080:1920:flags=lanczos,fps=${FPS},eq=contrast=1.05:saturation=1.05,vignette=PI/5,noise=alls=5:allf=t[b]`,
   `color=c=0x05100c:s=1080x1920:r=${FPS}:d=${C_DUR+1}[bg]`,
   `[2:v]scale=300:-1,format=rgba[lg]`,
   `[bg][lg]overlay=(W-w)/2:690,drawtext=fontfile=${FB}:text='E B A N I S T':fontsize=64:fontcolor=white:x=(w-text_w)/2:y=1050,drawtext=fontfile=${F}:text='ebanist.com':fontsize=44:fontcolor=0x9be7b9:x=(w-text_w)/2:y=1150,fade=t=in:st=0:d=0.6,format=yuv420p[c]`,
   `[a][b]xfade=transition=fade:duration=${X1}:offset=${cutB.toFixed(3)}[ab0]`,
   `[ab0]drawtext=fontfile=${FB}:text='E B A N I S T':fontsize=30:fontcolor=white@0.78:borderw=2:bordercolor=black@0.35:x=w-text_w-54:y=150:enable='lt(t,${endC.toFixed(3)})'[ab]`,
   `[ab][c]xfade=transition=fade:duration=${X2}:offset=${endC.toFixed(3)}[v]`];
  cp.execFileSync("ffmpeg",["-loglevel","error","-y","-framerate",String(FPS),"-i",path.join(OUT,"seq","f_%04d.jpg"),"-i",path.join(OUT,"gemini-reveal.mp4"),"-i",logo,"-i",path.join(OUT,"audio.wav"),
    "-filter_complex",fc.join(";")+`;[3:a]loudnorm=I=-14:TP=-1.0:LRA=11[aud]`,"-map","[v]","-map","[aud]","-t",total.toFixed(2),
    "-c:v","libx264","-crf","18","-preset","medium","-pix_fmt","yuv420p","-r",String(FPS),"-c:a","aac","-b:a","192k","-movflags","+faststart",path.join(OUT,"ebanist-wow.mp4")],{stdio:"inherit"});
  console.log("gata",total.toFixed(1)+" s, drop la",drop.toFixed(2)+" s"); process.exit(0);
}

const PROJ=JSON.parse(fs.readFileSync(path.join(root,"vid-boom/proj.json"),"utf8"));
const srv=http.createServer((q,r)=>{let f=path.join(root,decodeURIComponent(q.url.split("?")[0]));if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,"index.html");
 if(!fs.existsSync(f)){r.statusCode=404;return r.end()}const ext=path.extname(f);r.setHeader("content-type",{".html":"text/html",".js":"text/javascript",".json":"application/json",".css":"text/css",".svg":"image/svg+xml",".woff2":"font/woff2",".webp":"image/webp",".png":"image/png"}[ext]||"application/octet-stream");r.end(fs.readFileSync(f))}).listen(8807,async()=>{
 const b=await chromium.launch({args:["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--no-sandbox"]});
 const ctx=await b.newContext({viewport:{width:540,height:960},deviceScaleFactor:2});
 await ctx.addInitScript(()=>{try{localStorage.setItem("ebanist_lic",JSON.stringify({kind:"stripe",key:"comp_TESTTESTTESTTESTTESTTEST",status:"active",activated:true,checkedAt:Date.now()}))}catch(e){}});
 const pg=await ctx.newPage();pg.on("pageerror",e=>console.log("ERR",String(e).slice(0,200)));pg.setDefaultTimeout(900000);
 await pg.goto("http://localhost:8807/app/index.html?lang=en");await pg.waitForFunction(()=>window.MAT_LOADED===true);await pg.waitForTimeout(3000);
 await pg.locator('#btnIntroGo').click({timeout:1500}).catch(()=>{});
 await pg.evaluate(([P])=>{closeSheets();const S=state.settings;S.matBody="antracite_storm_grey_19";S.matFront="blue_avio_23196mn_19";S.matBack="antracite_storm_grey_19";
   state.projects.push(P);state.activeId=P.id;setView("build");document.body.classList.add("vp-full");$("bldView").classList.add("full");GL3D.resize();
   /* camera bucătăriei (cutii + podea închisă pe 4 colțuri), ca la kitchen-clip.cjs; LED-urile camerei prin roomLeds() */
   const bx=roomBoxes(),RL=roomLayout(),fr=RL.frames,floor=fr.map(f=>{const q=toRoom(f,0,0,0);return [q.x,q.y]});
   const sv=proj().survey.walls,last=fr[fr.length-1],lw=+sv[sv.length-1].len;
   if(fr.length===sv.length&&lw>0){const e=toRoom(last,lw,0,0);floor.push([e.x,e.y])}
   window.__cfg={matBody:state.settings.matBody,matFront:state.settings.matFront};
   const r0=GL3D.render;GL3D.render=function(cfg,o){return r0.call(this,window.__cfg,Object.assign({},o,{boxes:bx,room:{floor},leds:(typeof roomLeds==="function"?roomLeds():undefined)}))};
   GL3D.render(window.__cfg,{explode:0});
   GL3D.set({mode:"real",hw:false,holes:false,dims:false,edges:false,warm:true,ledOn:false,open:false,explode:0})},[PROJ]);
 await pg.waitForTimeout(1500);
 await pg.evaluate(()=>{VIEW.zoom=1.3;VIEW.pitch=.9});
 await pg.evaluate(([ms])=>GL3D.offlineBegin({w:1080,h:1920,bg:"dark",yaw:-1.05,ms,fps:24}),[ASM_MS]);
 const info0=await pg.evaluate(()=>GL3D.asmInfo&&GL3D.asmInfo()); console.log("elemente montaj:",info0&&info0.items);
 if(process.env.ORDER_ONLY){fs.writeFileSync(path.join(OUT,"order.json"),JSON.stringify({items:info0.items,order:info0.order,ms:ASM_MS}));await pg.evaluate(()=>GL3D.offlineEnd());await b.close();srv.close();console.log("order.json scris");return}
 const camAt=t=>{const c=CAM;if(t<=c[0][0])return c[0].slice(1);for(let i=1;i<c.length;i++)if(t<=c[i][0]){const a=c[i-1],b2=c[i],k=(t-a[0])/(b2[0]-a[0]),s=k*k*(3-2*k);return [1,2,3].map(j=>a[j]+(b2[j]-a[j])*s)}return c[c.length-1].slice(1)};
 let i=0, asmEnd=null, t0=Date.now(); const maxN=Math.round((ASM_MS/1000+POST_S+1.5)*FPS);
 for(;i<maxN;i++){
   const t=i/FPS, [yaw,pit,zm]=camAt(t);
   await pg.evaluate(([y,p,z])=>{VIEW.yaw=y;VIEW.pitch=p;VIEW.zoom=z},[yaw,pit,zm]);
   const r=await pg.evaluate(()=>GL3D.offlineFrame(false));
   if(!r.assembling&&asmEnd==null){asmEnd=i;await pg.evaluate(()=>GL3D.set({ledOn:true}))}   /* drop: se aprind LED-urile */
   fs.writeFileSync(path.join(OUT,"seq","f_"+String(i+1).padStart(4,"0")+".jpg"),Buffer.from(r.data.split(",")[1],"base64"));
   if(i%24===0) console.log("cadru",i,"/",maxN,Math.round((Date.now()-t0)/1000)+"s");
   if(asmEnd!=null&&i>=asmEnd+Math.round(POST_S*FPS)) break;
 }
 fs.writeFileSync(path.join(OUT,"meta.json"),JSON.stringify({frames:i+1,asmEnd,drop:(asmEnd||0)/FPS,items:info0&&info0.items}));
 await pg.evaluate(()=>GL3D.offlineEnd()); await b.close();srv.close();console.log("frames gata",i+1,"drop la",((asmEnd||0)/FPS).toFixed(2)+" s");
});
