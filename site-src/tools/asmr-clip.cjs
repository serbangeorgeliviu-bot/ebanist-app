/* Clip ASMR (≈22 s, 9:16, italiană, fără voce și fără muzică): scena fizică din Veo (CNC, fierăstrău pe șină, îmbinare, sertar; sunet nativ curățat) →
   aplicația Ebanist în mișcare (montaj 3D cu lovituri tactile sincronizate, apoi modul transparent cu feroneria) → card.
     node site-src/tools/asmr-clip.cjs mux   → vid-asmr/ebanist-asmr-it.mp4
   Cere: vid-asmr/veo/main.mp4, vid-v3/seq/{b,c}/ + vid-v3/meta.json (v3-clip.cjs frames), vid-v3/card (logo), mostre CC0. Curățarea sunetului din Veo: zumzetul de 298,6 Hz și armonicile (598, 896 Hz) tăiate fin,
   filtru trece-sus 35 Hz, reducere de zgomot, limitare (vârful era −0,1 dB). Sunetul din Veo era dual-mono: nu-l lățesc artificial, ca să rămână compatibil mono. */
const {chromium}=require("/opt/node22/lib/node_modules/playwright");
const fs=require("fs"),path=require("path"),cp=require("child_process");
const root=path.resolve(__dirname,"../.."), OUT=path.join(root,"vid-asmr"), LY=path.join(OUT,"layers"), V3=path.join(root,"vid-v3"), FPS=24; fs.mkdirSync(LY,{recursive:true});
const meta=JSON.parse(fs.readFileSync(path.join(V3,"meta.json"),"utf8")).shots, dB=meta.b.frames/FPS, dC=meta.c.frames/FPS, VEO=10.0;
const tB=VEO, tC=VEO+dB, tEnd=VEO+dB+dC, END_D=3.4, T_END=+(tEnd+END_D).toFixed(2);
const shots=[{t0:tB,items:meta.b.items,asm:meta.b.asm,switchT:tB+meta.b.switchFrame/FPS},{t0:tC,items:meta.c.items,asm:meta.c.asm,switchT:tC+meta.c.switchFrame/FPS}];
(async()=>{
 const b=await chromium.launch({args:["--no-sandbox"]}); const ctx=await b.newContext({viewport:{width:432,height:768},deviceScaleFactor:2.5}); const pg=await ctx.newPage();
 const FF="font-family:Inter,'Noto Color Emoji',system-ui,sans-serif;", SH="text-shadow:0 2px 14px rgba(0,0,0,.9),0 0 2px rgba(0,0,0,.7)";
 const logo="data:image/png;base64,"+fs.readFileSync(path.join(root,"site/video/ebanist-logo-512.png")).toString("base64");
 const W=(t,css)=>`<div style="position:absolute;left:0;right:0;text-align:center;${FF}${css}">${t}</div>`;
 const wrap=(h,bg)=>`<!doctype html><html><body style="margin:0;width:432px;height:768px;overflow:hidden;position:relative;background:${bg||"transparent"}"><div style="position:absolute;inset:0">${h}</div></body></html>`;
 const layers={
  t1:W("Prima di tagliare…",`top:92px;font-size:26px;font-weight:800;letter-spacing:.3px;color:#fff;${SH}`),
  t2:`<div style="position:absolute;left:0;right:0;bottom:0;height:300px;background:linear-gradient(rgba(0,0,0,0),rgba(0,0,0,.6) 70%)"></div>`+W("…lo calcoli in <span style='color:#9be7b9'>Ebanist</span>.",`top:488px;font-size:30px;font-weight:900;color:#fff;${SH}`),
  wm:W("E B A N I S T",`top:70px;font-size:12px;font-weight:900;letter-spacing:2px;color:rgba(255,255,255,.8);${SH}`),
  tb:`<div style="position:absolute;left:0;right:0;bottom:0;height:260px;background:linear-gradient(rgba(0,0,0,0),rgba(0,0,0,.55) 70%)"></div>`+W("Ogni pezzo, calcolato.",`top:520px;font-size:28px;font-weight:800;color:#fff;${SH}`),
  tc:`<div style="position:absolute;left:0;right:0;bottom:0;height:260px;background:linear-gradient(rgba(0,0,0,0),rgba(0,0,0,.55) 70%)"></div>`+W("Anche la ferramenta, in trasparenza.",`top:520px;padding:0 24px;font-size:26px;font-weight:800;color:#fff;${SH}`)
 };
 for(const [id,h] of Object.entries(layers)){ await pg.setContent(wrap(h)); await pg.waitForTimeout(100); await pg.screenshot({path:path.join(LY,id+".png"),omitBackground:true}); }
 await pg.setContent(wrap(`<div style="position:absolute;inset:0;background:radial-gradient(120% 60% at 50% 38%,#14573f 0%,#0b2a1e 45%,#05100c 100%)"></div><div style="position:absolute;inset:0;background:repeating-linear-gradient(115deg,rgba(255,255,255,.03) 0 2px,transparent 2px 22px)"></div>
   <div style="position:absolute;left:0;right:0;top:250px;display:flex;flex-direction:column;align-items:center;gap:14px;${FF}"><img src="${logo}" style="width:84px;height:84px;border-radius:20px;box-shadow:0 8px 28px rgba(0,0,0,.5)"><div style="font-weight:900;font-size:20px;letter-spacing:8px;color:#fff">EBANIST</div>
   <div style="margin-top:14px;font-weight:900;font-size:34px;color:#fff;text-align:center;line-height:1.1">Calcolato prima.<br><span style="color:#9be7b9">Tagliato giusto.</span></div>
   <div style="margin-top:14px;padding:9px 22px;border-radius:99px;border:2px solid #9be7b9;background:rgba(155,231,185,.14);font-weight:800;font-size:20px;color:#9be7b9">ebanist.com</div><div style="font-size:12px;font-weight:600;color:rgba(255,255,255,.65)">Provalo gratis · Android e Web</div></div>`,"#000")); await pg.waitForTimeout(150); await pg.screenshot({path:path.join(LY,"endcard.png")});
 await b.close();
 /* sunet Veo curățat */
 const veoClean=path.join(OUT,"veo-clean.wav");
 cp.execFileSync("ffmpeg",["-loglevel","error","-y","-i",path.join(OUT,"veo","main.mp4"),"-vn","-af","highpass=f=35,equalizer=f=298.6:t=q:w=40:g=-13,equalizer=f=597.5:t=q:w=40:g=-11,equalizer=f=895.9:t=q:w=40:g=-9,afftdn=nr=9:nf=-45:tn=1,alimiter=limit=0.9:level=0,volume=1.6,alimiter=limit=0.92:level=0","-ar","48000","-ac","2",veoClean]);
 fs.writeFileSync(path.join(OUT,"timeline.json"),JSON.stringify({T_END,shots,endT:tEnd}));
 cp.execFileSync(process.env.PIPER_PY||"python3",[path.join(__dirname,"asmr-audio.py"),veoClean,path.join(OUT,"timeline.json"),path.join(OUT,"audio.wav")],{stdio:"inherit"});
 const grade=`eq=contrast=1.12:saturation=1.1:gamma=0.94,colorbalance=rs=.04:gs=-.01:bs=-.04:rh=.05:bh=-.05,split[a1][b1];[b1]gblur=sigma=22,eq=brightness=-0.06:contrast=1.35[bl];[a1][bl]blend=all_mode=screen:all_opacity=.24,vignette=PI/3.8,noise=alls=6:allf=t`;
 const inp=["-i",path.join(OUT,"veo","main.mp4"),"-framerate",String(FPS),"-i",path.join(V3,"seq","b","f_%04d.jpg"),"-framerate",String(FPS),"-i",path.join(V3,"seq","c","f_%04d.jpg"),"-loop","1","-framerate",String(FPS),"-t",String(END_D+.6),"-i",path.join(LY,"endcard.png")];
 const fc=[`[0:v]scale=1080:1920:flags=lanczos,setsar=1,fps=${FPS},trim=0:${VEO},setpts=PTS-STARTPTS,format=yuv420p[va]`,
  `[1:v]fps=${FPS},setsar=1,${grade},format=yuv420p[vb]`,`[2:v]fps=${FPS},setsar=1,${grade},format=yuv420p[vc]`,
  `[va][vb][vc]concat=n=3:v=1:a=0,fps=${FPS},settb=1/${FPS}[v0]`,
  `[3:v]scale=1080:1920,setsar=1,fps=${FPS},format=yuv420p,settb=1/${FPS}[ve]`];
 let last="v0", k=4; const L=[{id:"t1",a:.5,b:3.2},{id:"t2",a:7.7,b:VEO-.1},{id:"wm",a:VEO+.1,b:tEnd},{id:"tb",a:tB+.5,b:tC-.05},{id:"tc",a:tC+.5,b:tEnd-.05}];
 L.forEach((l,i)=>{inp.push("-loop","1","-framerate",String(FPS),"-t",String(T_END+.5),"-i",path.join(LY,l.id+".png"));const n=k++;
   fc.push(`[${n}:v]format=rgba,fade=t=in:st=${l.a.toFixed(3)}:d=0.25:alpha=1,fade=t=out:st=${(l.b-.2).toFixed(3)}:d=0.2:alpha=1[l${i}]`,`[${last}][l${i}]overlay=0:0:enable='between(t,${l.a.toFixed(3)},${l.b.toFixed(3)})':shortest=1[o${i}]`);last="o"+i});
 fc.push(`[${last}][ve]xfade=transition=fade:duration=0.45:offset=${(tEnd-.45).toFixed(3)},format=yuv420p[vout]`);
 inp.push("-i",path.join(OUT,"audio.wav")); fc.push(`[${k}:a]loudnorm=I=-15:TP=-1.0:LRA=11[aout]`);
 cp.execFileSync("ffmpeg",["-loglevel","error","-y",...inp,"-filter_complex",fc.join(";"),"-map","[vout]","-map","[aout]","-t",String(T_END),"-c:v","libx264","-crf","18","-preset","medium","-pix_fmt","yuv420p","-r",String(FPS),"-c:a","aac","-b:a","192k","-movflags","+faststart",path.join(OUT,"ebanist-asmr-it.mp4")],{stdio:"inherit"});
 console.log("gata",path.join(OUT,"ebanist-asmr-it.mp4"),T_END+" s | app de la",tB.toFixed(2),"| card de la",tEnd.toFixed(2));
})();
