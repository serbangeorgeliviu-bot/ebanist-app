/* Clip ASMR v4 (≈17 s, 9:16, fără voce și muzică): scenele din aplicație sunt INTERCALATE cu atelierul, fiecare după operația pe care o reprezintă:
   fierăstrău → planul de tăiere (18 panouri, 280 de piese) · CNC → găurile calculate (modul transparent) · cantuire → bucătăria întreagă · Domino → montajul unui corp piesă cu piesă · corpul gata → feroneria în transparență · card.
     node site-src/tools/asmr4-clip.cjs   → vid-asmr/ebanist-asmr4-it.mp4
   Cere: vid-asmr/veo/edge.mp4, vid-wow/seq, vid-piano/demoui, vid-v3/seq/{b,c}, vid-asmr/layers/endcard.png, mostre CC0 în SFX_DIR. */
const {chromium}=require("/opt/node22/lib/node_modules/playwright");
const fs=require("fs"),path=require("path"),cp=require("child_process");
const root=path.resolve(__dirname,"../.."), OUT=path.join(root,"vid-asmr"), LANG=process.env.CLIP_LANG||"it", LY=path.join(OUT,"layers4"+(LANG==="it"?"":"-"+LANG)), V3=path.join(root,"vid-v3"), FPS=24; fs.mkdirSync(LY,{recursive:true});
const meta=JSON.parse(fs.readFileSync(path.join(V3,"meta.json"),"utf8")).shots;
const SEQ={ui:["vid-piano/"+(LANG==="it"?"demoui":"demoui-"+LANG)+"/f_%04d.png"],c:["vid-v3/seq/c/f_%04d.jpg"],wow:["vid-wow/seq/f_%04d.jpg"],b:["vid-v3/seq/b/f_%04d.jpg"]};
/* v = fragment Veo (src, dur, zoom); a = scenă din aplicație (sursa, cadrele f0..f1, viteza sp, grade = corecție de culoare) */
const IT=[
 {k:"v",src:3.60,dur:1.00,z:+1},
 {k:"a",s:"ui",f0:1,f1:56,sp:1.2,cap:"c2"},
 {k:"v",src:1.00,dur:.80,z:+1},
 {k:"a",s:"c",f0:60,f1:109,sp:1.2,grade:1,cap:"c5"},
 {k:"v",src:11.40,dur:.70,z:+1,gain:2.3,fx:"hiss"},{k:"v",src:13.35,dur:.70,z:-1,gain:2.4,fx:"chips"},
 {k:"a",s:"wow",f0:110,f1:210,sp:1.8,cap:"c1"},
 {k:"v",src:5.33,dur:.50,z:+1},{k:"v",src:6.05,dur:.48,z:-1},
 {k:"a",s:"b",f0:1,f1:60,sp:1.15,grade:1,cap:"c3",asm:1},
 {k:"v",src:7.40,dur:1.30,z:+1,cap:"t2"},
 {k:"a",s:"b",f0:61,f1:94,sp:1.0,grade:1,cap:"c4",sw:1}];
let t=0; IT.forEach(x=>{x.dur=x.k==="v"?x.dur:(x.f1-x.f0+1)/FPS/x.sp; x.out=+t.toFixed(3); t+=x.dur}); const tEnd=+t.toFixed(3), END_D=2.6, T_END=+(tEnd+END_D).toFixed(2);
const V=IT.filter(x=>x.k==="v"), cuts=IT.slice(1).map(x=>x.out);
const iD=IT.findIndex(x=>x.src===5.33), punches=[IT[iD].out+(5.43-IT[iD].src),IT[iD+1].out+(6.15-IT[iD+1].src)].map(x=>+x.toFixed(3));
const extras=V.filter(x=>x.fx).map(x=>({type:x.fx,t:x.out,dur:x.dur}));
const ticks=[],pulses=[],switches=[],whooshes=cuts.filter((_,i)=>IT[i+1].k==="a");
IT.forEach(x=>{ if(x.k!=="a")return;
 if(x.s==="wow") for(let u=x.out+.3;u<x.out+x.dur-.15;u+=.085) ticks.push(+u.toFixed(3));
 if(x.s==="ui") [0,1,2].forEach(j=>{const f=106*(1/12+j/3); if(f>x.f0&&f<x.f1) pulses.push(+(x.out+(f-x.f0)/FPS/x.sp).toFixed(3))});
 if(x.s==="c") switches.push(+(x.out+(70-x.f0)/FPS/x.sp).toFixed(3));
 if(x.sw) switches.push(+(x.out+.04).toFixed(3));
});
const ab=IT.find(x=>x.asm);
const tl={T_END,pieces:V.map(s=>({src:s.src,dur:s.dur,out:s.out,gain:s.gain||1})),extras,cuts,punches,ticks,pulses,whooshes,switches,endT:tEnd,
 app:{t0:ab.out,items:meta.b.items,asm:meta.b.asm,sp:ab.sp}};
(async()=>{
 const b=await chromium.launch({args:["--no-sandbox"]}); const ctx=await b.newContext({viewport:{width:432,height:768},deviceScaleFactor:2.5}); const pg=await ctx.newPage();
 const FF="font-family:Inter,system-ui,sans-serif;", SH="text-shadow:0 2px 14px rgba(0,0,0,.9),0 0 2px rgba(0,0,0,.7)";
 const Wd=(x,css)=>`<div style="position:absolute;left:0;right:0;text-align:center;${FF}${css}">${x}</div>`;
 const wrap=h=>`<!doctype html><html><body style="margin:0;width:432px;height:768px;overflow:hidden;position:relative;background:transparent"><div style="position:absolute;inset:0">${h}</div></body></html>`;
 const band=`<div style="position:absolute;left:0;right:0;bottom:0;height:280px;background:linear-gradient(rgba(0,0,0,0),rgba(0,0,0,.6) 70%)"></div>`;
 const cap=(x,top=520)=>band+Wd(x,`top:${top}px;padding:0 24px;font-size:27px;font-weight:800;color:#fff;${SH}`);
 const pill=x=>Wd(`<span style="display:inline-block;padding:10px 18px;border-radius:16px;background:rgba(6,18,12,.92);border:1px solid rgba(155,231,185,.4)">${x}</span>`,`top:578px;font-size:20px;font-weight:800;color:#fff`);
 const TX={it:{t1:"Prima di tagliare…",t2:"…lo calcoli in <span style='color:#9be7b9'>Ebanist</span>.",c1:"Cucina intera, pezzo per pezzo.",c2:"Piano di taglio: <span style='color:#9be7b9'>18 pannelli</span>, 280 pezzi.",c3:"Ogni pezzo, calcolato.",c4:"Anche la ferramenta, in trasparenza.",c5:"Le forature, già calcolate.",e1:"Calcolato prima.<br><span style='color:#9be7b9'>Tagliato giusto.</span>",e2:"Provalo gratis · Android e Web"},
  en:{t1:"Before you cut…",t2:"…you calculate it in <span style='color:#9be7b9'>Ebanist</span>.",c1:"The whole kitchen, piece by piece.",c2:"Cutting plan: <span style='color:#9be7b9'>18 boards</span>, 280 pieces.",c3:"Every piece, calculated.",c4:"Even the hardware, see-through.",c5:"The drilling, already calculated.",e1:"Calculated first.<br><span style='color:#9be7b9'>Cut right.</span>",e2:"Try it free · Android & Web"}}[LANG];
 const layers={t1:Wd(TX.t1,`top:100px;font-size:28px;font-weight:900;color:#fff;letter-spacing:.3px;${SH}`),
  t2:band+Wd(TX.t2,`top:500px;font-size:31px;font-weight:900;color:#fff;${SH}`),
  c1:cap(TX.c1), c2:pill(TX.c2), c3:cap(TX.c3), c4:cap(TX.c4), c5:cap(TX.c5)};
 const logo="data:image/png;base64,"+fs.readFileSync(path.join(root,"site/video/ebanist-logo-512.png")).toString("base64");
 layers.endcard=`<div style="position:absolute;inset:-5px;background:radial-gradient(120% 60% at 50% 38%,#14573f 0%,#0b2a1e 45%,#05100c 100%)"></div><div style="position:absolute;inset:0;background:repeating-linear-gradient(115deg,rgba(255,255,255,.03) 0 2px,transparent 2px 22px)"></div>
   <div style="position:absolute;left:0;right:0;top:250px;display:flex;flex-direction:column;align-items:center;gap:14px;${FF}"><img src="${logo}" style="width:84px;height:84px;border-radius:20px;box-shadow:0 8px 28px rgba(0,0,0,.5)"><div style="font-weight:900;font-size:20px;letter-spacing:8px;color:#fff">EBANIST</div>
   <div style="margin-top:14px;font-weight:900;font-size:34px;color:#fff;text-align:center;line-height:1.1">${TX.e1}</div>
   <div style="margin-top:14px;padding:9px 22px;border-radius:99px;border:2px solid #9be7b9;background:rgba(155,231,185,.14);font-weight:800;font-size:20px;color:#9be7b9">ebanist.com</div><div style="font-size:12px;font-weight:600;color:rgba(255,255,255,.65)">${TX.e2}</div></div>`;
 for(const [id,h] of Object.entries(layers)){ await pg.setContent(id==="endcard"?`<!doctype html><html><body style="margin:0;width:432px;height:768px;overflow:hidden;position:relative;background:#000">${h}</body></html>`:wrap(h)); await pg.waitForTimeout(90); await pg.screenshot({path:path.join(LY,id+".png"),omitBackground:id!=="endcard"}); }
 await b.close();
 const clean=path.join(OUT,"veo-clean2.wav");
 cp.execFileSync("ffmpeg",["-loglevel","error","-y","-i",path.join(OUT,"veo","edge.mp4"),"-vn","-af","highpass=f=35,equalizer=f=298.6:t=q:w=40:g=-13,equalizer=f=597.5:t=q:w=40:g=-11,equalizer=f=895.9:t=q:w=40:g=-9,afftdn=nr=9:nf=-45:tn=1,acompressor=threshold=-26dB:ratio=3:attack=4:release=70:makeup=3,equalizer=f=3500:t=q:w=0.8:g=3,volume=1.5,alimiter=limit=0.92:level=0","-ar","48000","-ac","2",clean]);
 fs.writeFileSync(path.join(OUT,"timeline4"+LANG+".json"),JSON.stringify(tl));
 cp.execFileSync(process.env.PIPER_PY||"python3",[path.join(__dirname,"asmr4-audio.py"),clean,path.join(OUT,"timeline4"+LANG+".json"),path.join(OUT,"audio4"+LANG+".wav")],{stdio:"inherit"});
 const grade=`eq=contrast=1.12:saturation=1.1:gamma=0.94,colorbalance=rs=.04:gs=-.01:bs=-.04:rh=.05:bh=-.05,split[a1][b1];[b1]gblur=sigma=22,eq=brightness=-0.06:contrast=1.35[bl];[a1][bl]blend=all_mode=screen:all_opacity=.24,vignette=PI/3.8,noise=alls=6:allf=t`;
 const inp=["-i",path.join(OUT,"veo","edge.mp4")], fc=[]; let n=1;
 const nV=V.length; fc.push(`[0:v]scale=1080:1920:flags=lanczos,setsar=1,fps=${FPS},split=${nV}${V.map((_,i)=>`[s${i}]`).join("")}`);
 let vi=0; const lab=[];
 IT.forEach((x,i)=>{
  if(x.k==="v"){const m=Math.round(x.dur*FPS), z0=x.z>0?1:1.11, z1=x.z>0?1.11:1;
   fc.push(`[s${vi}]trim=${x.src}:${(x.src+x.dur+.05).toFixed(3)},setpts=PTS-STARTPTS,trim=end_frame=${m},zoompan=z='${z0}+(${z1}-${z0})*on/${m}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1080x1920:fps=${FPS},format=yuv420p,setsar=1[x${i}]`); vi++;}
  else{inp.push("-framerate",String(FPS),"-start_number",String(x.f0),"-i",path.join(root,SEQ[x.s][0])); const idx=n++;
   fc.push(`[${idx}:v]trim=end_frame=${x.f1-x.f0+1},setpts=PTS/${x.sp},fps=${FPS},scale=1080:1920,setsar=1,${x.grade?grade+",":""}format=yuv420p[x${i}]`);}
  lab.push(`[x${i}]`)});
 fc.push(`${lab.join("")}concat=n=${IT.length}:v=1:a=0,fps=${FPS},settb=1/${FPS}[c0]`);
 const fl=cuts.map(c=>`0.20*exp(-(t-${c})*22)*gte(t,${c})`).join("+");
 fc.push(`[c0]eq=brightness='${fl}':eval=frame,format=yuv420p[v0f]`);
 inp.push("-loop","1","-framerate",String(FPS),"-t",String(END_D+.6),"-i",path.join(LY,"endcard.png")); const ie=n++; fc.push(`[${ie}:v]scale=1080:1920,setsar=1,fps=${FPS},format=yuv420p,settb=1/${FPS}[ve]`);
 const L=[{id:"t1",a:.1,b:.95}]; IT.forEach(x=>{if(x.cap)L.push({id:x.cap,a:x.out+.12,b:x.out+x.dur-(x.sw?.4:.05)})});
 let last="v0f"; L.forEach((l,i)=>{inp.push("-loop","1","-framerate",String(FPS),"-t",String(T_END+.5),"-i",path.join(LY,l.id+".png"));const q=n++;
   fc.push(`[${q}:v]format=rgba,fade=t=in:st=${l.a.toFixed(3)}:d=0.15:alpha=1,fade=t=out:st=${Math.max(l.a+.2,l.b-.15).toFixed(3)}:d=0.12:alpha=1[l${i}]`,`[${last}][l${i}]overlay=0:0:enable='between(t,${l.a.toFixed(3)},${l.b.toFixed(3)})':shortest=1[o${i}]`);last="o"+i});
 fc.push(`[${last}][ve]xfade=transition=fade:duration=0.35:offset=${(tEnd-.35).toFixed(3)},format=yuv420p[vout]`);
 inp.push("-i",path.join(OUT,"audio4"+LANG+".wav")); fc.push(`[${n}:a]loudnorm=I=-14:TP=-1.0:LRA=11[aout]`);
 cp.execFileSync("ffmpeg",["-loglevel","error","-y",...inp,"-filter_complex",fc.join(";"),"-map","[vout]","-map","[aout]","-t",String(T_END),"-c:v","libx264","-crf","20","-preset","medium","-pix_fmt","yuv420p","-r",String(FPS),"-c:a","aac","-b:a","192k","-movflags","+faststart",path.join(OUT,"ebanist-asmr4-"+LANG+".mp4")],{stdio:"inherit"});
 console.log("gata",T_END+" s | card de la",tEnd,"| tăieturi",cuts.map(x=>+x.toFixed(2)).join(","));
})();
