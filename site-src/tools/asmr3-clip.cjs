/* Clip ASMR v3 (≈19 s, 9:16, fără voce și fără muzică). Corectat după verificarea imaginilor Veo: ordinea de atelier e acum cea reală
   (fierăstrău → CNC → cantuire → îmbinare Domino → corpul gata), apoi aplicația LIVE: bucătăria întreagă care se montează, planul de tăiere în mișcare
   (cifre reale: 18 panouri, 280 de piese; avertismentul „1 pezzo non entra”), montajul unui corp cu trecere în modul transparent. Sunetele de «sertar» și «sticlă» sunt scoase.
     node site-src/tools/asmr3-clip.cjs   → vid-asmr/ebanist-asmr3-it.mp4
   Cere: vid-asmr/veo/edge.mp4, vid-wow/seq, vid-piano/demoui (piano-demo.cjs ui), vid-v3/seq/b + meta.json, vid-asmr/layers/endcard.png, mostre CC0 în SFX_DIR. */
const {chromium}=require("/opt/node22/lib/node_modules/playwright");
const fs=require("fs"),path=require("path"),cp=require("child_process");
const root=path.resolve(__dirname,"../.."), OUT=path.join(root,"vid-asmr"), LY=path.join(OUT,"layers3"), V3=path.join(root,"vid-v3"), FPS=24; fs.mkdirSync(LY,{recursive:true});
const meta=JSON.parse(fs.readFileSync(path.join(V3,"meta.json"),"utf8")).shots;
/* Veo, în ordinea reală: tăiere cu fierăstrăul pe șină → CNC → cantuire (adeziv + bandă, apoi frezare) → Domino → corpul gata */
const SEG=[{src:3.60,dur:.65,z:+1},{src:1.00,dur:.80,z:+1},{src:11.40,dur:.70,z:+1,gain:2.3,fx:"hiss"},{src:13.35,dur:.70,z:-1,gain:2.4,fx:"chips"},
 {src:5.33,dur:.50,z:+1},{src:6.05,dur:.48,z:-1},{src:7.40,dur:1.30,z:+1}];
let t=0; SEG.forEach(s=>{s.out=+t.toFixed(3); t+=s.dur}); const tApp=+t.toFixed(3);
const W0=20, WN=196, WSP=2.2, dW=WN/FPS/WSP, UN=106, USP=1.25, dU=UN/FPS/USP, dB=meta.b.frames/FPS, END_D=2.6;
const tW=tApp, tU=+(tW+dW).toFixed(3), tB=+(tU+dU).toFixed(3), tEnd=+(tB+dB).toFixed(3), T_END=+(tEnd+END_D).toFixed(2);
const cuts=SEG.slice(1).map(s=>s.out).concat([tW,tU,tB]); const iD=SEG.findIndex(x=>x.src===5.33); const punches=[SEG[iD].out+(5.43-SEG[iD].src),SEG[iD+1].out+(6.15-SEG[iD+1].src)].map(x=>+x.toFixed(3)); const iG=SEG.length-1;
const extras=SEG.filter(x=>x.fx).map(x=>({type:x.fx,t:x.out,dur:x.dur}));
const ticks=[]; for(let x=tW+.35;x<tU-.2;x+=.085) ticks.push(+x.toFixed(3));
const pulses=[0,1,2].map(k=>+(tU+dU*(1/12+k/3)).toFixed(3));
const tl={T_END,pieces:SEG.map(s=>({src:s.src,dur:s.dur,out:s.out,gain:s.gain||1})),extras,cuts,punches,riserEnd:tApp,ticks,pulses,tU,
 app:{t0:tB,items:meta.b.items,asm:meta.b.asm},switches:[+(tB+meta.b.switchFrame/FPS).toFixed(3)],endT:tEnd};
(async()=>{
 const b=await chromium.launch({args:["--no-sandbox"]}); const ctx=await b.newContext({viewport:{width:432,height:768},deviceScaleFactor:2.5}); const pg=await ctx.newPage();
 const FF="font-family:Inter,system-ui,sans-serif;", SH="text-shadow:0 2px 14px rgba(0,0,0,.9),0 0 2px rgba(0,0,0,.7)";
 const Wd=(x,css)=>`<div style="position:absolute;left:0;right:0;text-align:center;${FF}${css}">${x}</div>`;
 const wrap=h=>`<!doctype html><html><body style="margin:0;width:432px;height:768px;overflow:hidden;position:relative;background:transparent"><div style="position:absolute;inset:0">${h}</div></body></html>`;
 const band=`<div style="position:absolute;left:0;right:0;bottom:0;height:280px;background:linear-gradient(rgba(0,0,0,0),rgba(0,0,0,.6) 70%)"></div>`;
 const cap=(x,top=520)=>band+Wd(x,`top:${top}px;padding:0 24px;font-size:27px;font-weight:800;color:#fff;${SH}`);
 const layers={t1:Wd("Prima di tagliare…",`top:100px;font-size:28px;font-weight:900;color:#fff;letter-spacing:.3px;${SH}`),
  t2:band+Wd("…lo calcoli in <span style='color:#9be7b9'>Ebanist</span>.",`top:500px;font-size:31px;font-weight:900;color:#fff;${SH}`),
  wm:Wd("E B A N I S T",`top:70px;font-size:12px;font-weight:900;letter-spacing:2px;color:rgba(255,255,255,.8);${SH}`),
  c1:cap("Cucina intera, pezzo per pezzo."), c2:Wd(`<span style="display:inline-block;padding:10px 18px;border-radius:16px;background:rgba(6,18,12,.92);border:1px solid rgba(155,231,185,.4)">Piano di taglio: <span style='color:#9be7b9'>18 pannelli</span>, 280 pezzi.</span>`,`top:578px;font-size:20px;font-weight:800;color:#fff`),
  c3:cap("Ogni pezzo, calcolato."), c4:cap("Anche la ferramenta, in trasparenza.")};
 for(const [id,h] of Object.entries(layers)){ await pg.setContent(wrap(h)); await pg.waitForTimeout(90); await pg.screenshot({path:path.join(LY,id+".png"),omitBackground:true}); }
 await b.close();
 const clean=path.join(OUT,"veo-clean2.wav");
 cp.execFileSync("ffmpeg",["-loglevel","error","-y","-i",path.join(OUT,"veo","edge.mp4"),"-vn","-af","highpass=f=35,equalizer=f=298.6:t=q:w=40:g=-13,equalizer=f=597.5:t=q:w=40:g=-11,equalizer=f=895.9:t=q:w=40:g=-9,afftdn=nr=9:nf=-45:tn=1,acompressor=threshold=-26dB:ratio=3:attack=4:release=70:makeup=3,equalizer=f=3500:t=q:w=0.8:g=3,volume=1.5,alimiter=limit=0.92:level=0","-ar","48000","-ac","2",clean]);
 fs.writeFileSync(path.join(OUT,"timeline3.json"),JSON.stringify(tl));
 cp.execFileSync(process.env.PIPER_PY||"python3",[path.join(__dirname,"asmr3-audio.py"),clean,path.join(OUT,"timeline3.json"),path.join(OUT,"audio3.wav")],{stdio:"inherit"});
 const grade=`eq=contrast=1.12:saturation=1.1:gamma=0.94,colorbalance=rs=.04:gs=-.01:bs=-.04:rh=.05:bh=-.05,split[a1][b1];[b1]gblur=sigma=22,eq=brightness=-0.06:contrast=1.35[bl];[a1][bl]blend=all_mode=screen:all_opacity=.24,vignette=PI/3.8,noise=alls=6:allf=t`;
 const inp=["-i",path.join(OUT,"veo","edge.mp4"),
  "-framerate",String(FPS),"-start_number",String(W0),"-i",path.join(root,"vid-wow","seq","f_%04d.jpg"),
  "-framerate",String(FPS),"-i",path.join(V3,"seq","b","f_%04d.jpg"),
  "-framerate",String(FPS),"-i",path.join(root,"vid-piano","demoui","f_%04d.png"),
  "-loop","1","-framerate",String(FPS),"-t",String(END_D+.6),"-i",path.join(OUT,"layers","endcard.png")];
 const fc=[`[0:v]scale=1080:1920:flags=lanczos,setsar=1,fps=${FPS},split=${SEG.length}${SEG.map((_,i)=>`[s${i}]`).join("")}`];
 SEG.forEach((s,i)=>{const n=Math.round(s.dur*FPS), z0=s.z>0?1:1.11, z1=s.z>0?1.11:1;
   fc.push(`[s${i}]trim=${s.src}:${(s.src+s.dur+.05).toFixed(3)},setpts=PTS-STARTPTS,trim=end_frame=${n},zoompan=z='${z0}+(${z1}-${z0})*on/${n}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1080x1920:fps=${FPS},format=yuv420p,setsar=1[v${i}]`)});
 fc.push(`[1:v]trim=end_frame=${WN},setpts=PTS/${WSP},fps=${FPS},scale=1080:1920,setsar=1,format=yuv420p[vw]`,
  `[2:v]fps=${FPS},setsar=1,${grade},format=yuv420p[vb]`,
  `[3:v]trim=end_frame=${UN},setpts=PTS/${USP},fps=${FPS},scale=1080:1920,setsar=1,format=yuv420p[vu]`);
 fc.push(`${SEG.map((_,i)=>`[v${i}]`).join("")}[vw][vu][vb]concat=n=${SEG.length+3}:v=1:a=0,fps=${FPS},settb=1/${FPS}[c0]`);
 const fl=cuts.map(c=>`0.20*exp(-(t-${c})*22)*gte(t,${c})`).join("+");
 fc.push(`[c0]eq=brightness='${fl}':eval=frame,format=yuv420p[v0f]`,`[4:v]scale=1080:1920,setsar=1,fps=${FPS},format=yuv420p,settb=1/${FPS}[ve]`);
 let last="v0f", k=5; const sw=tl.switches[0];
 const L=[{id:"t1",a:.15,b:1.45},{id:"t2",a:SEG[iG].out+.02,b:tApp-.05},{id:"wm",a:tApp+.1,b:tU-.05},{id:"wm",a:tB+.1,b:tEnd},{id:"c1",a:tW+.3,b:tU-.05},{id:"c2",a:tU+.3,b:tB-.05},{id:"c3",a:tB+.4,b:sw-.05},{id:"c4",a:sw+.15,b:tEnd-.05}];
 L.forEach((l,i)=>{inp.push("-loop","1","-framerate",String(FPS),"-t",String(T_END+.5),"-i",path.join(LY,l.id+".png"));const n=k++;
   fc.push(`[${n}:v]format=rgba,fade=t=in:st=${l.a.toFixed(3)}:d=0.18:alpha=1,fade=t=out:st=${(l.b-.15).toFixed(3)}:d=0.15:alpha=1[l${i}]`,`[${last}][l${i}]overlay=0:0:enable='between(t,${l.a.toFixed(3)},${l.b.toFixed(3)})':shortest=1[o${i}]`);last="o"+i});
 fc.push(`[${last}][ve]xfade=transition=fade:duration=0.35:offset=${(tEnd-.35).toFixed(3)},format=yuv420p[vout]`);
 inp.push("-i",path.join(OUT,"audio3.wav")); fc.push(`[${k}:a]loudnorm=I=-14:TP=-1.0:LRA=11[aout]`);
 cp.execFileSync("ffmpeg",["-loglevel","error","-y",...inp,"-filter_complex",fc.join(";"),"-map","[vout]","-map","[aout]","-t",String(T_END),"-c:v","libx264","-crf","18","-preset","medium","-pix_fmt","yuv420p","-r",String(FPS),"-c:a","aac","-b:a","192k","-movflags","+faststart",path.join(OUT,"ebanist-asmr3-it.mp4")],{stdio:"inherit"});
 console.log("gata",T_END+" s | kitchen",tW,"| plan",tU,"| corp",tB,"| card",tEnd);
})();
