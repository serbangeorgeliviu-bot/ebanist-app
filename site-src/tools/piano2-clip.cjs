/* Clip «piano» v2 (≈20 s, 9:16, italiană, voce MarcoDeep ElevenLabs): hook foto-realist din Veo (masa de lucru, mâna cu markerul care rescrie cota) + text peste imagine,
   apoi graficul 5000 vs 4100 mm, ștampila «ORDINATO», demonstrația animată din aplicație (plan de tăiere cu avertisment) și finalul. Format după clipul de 25 mii din 3 oct.
     node site-src/tools/piano2-clip.cjs layers   → vid-piano/layers2/*.png
     node site-src/tools/piano2-clip.cjs mux      → vid-piano/ebanist-piano2-it.mp4
   Cere: vid-piano/veo/hook.mp4 (Veo, 9:16, 10 s, fără sunet), vid-piano/demoui/ (piano-demo.cjs ui), vid-piano/vo2/{l1..l5.wav,dur.json}, mostre CC0 în SFX_DIR.
   Scena cu clientul e reconstruită și marcată; imaginea Veo e generată cu AI (în descriere); nicio sumă în euro. */
const {chromium}=require("/opt/node22/lib/node_modules/playwright");
const fs=require("fs"),path=require("path"),cp=require("child_process");
const MODE=process.argv[2]||"layers", root=path.resolve(__dirname,"../.."), OUT=path.join(root,"vid-piano"), LY=path.join(OUT,"layers2"), FPS=24;
fs.mkdirSync(LY,{recursive:true});
const VODIR=process.env.VO_DIR||path.join(OUT,"vo3"), DUR=JSON.parse(fs.readFileSync(path.join(VODIR,"dur.json"),"utf8")), GAP=.20; let _t=.15;
const VO=DUR.map(d=>{const s=_t;_t+=d+GAP;return {start:+s.toFixed(3),dur:d}});
const T_END=+(VO[VO.length-1].start+VO[VO.length-1].dur+.8).toFixed(2);
const A0=0, B0=VO[1].start-.05, C0=VO[2].start-.05, D0=VO[3].start-.05, E0=VO[4].start-.05, F0=VO[5].start-.05;
/* strat: a,b = interval; slide = urcă (px); ghost = doar pentru sunet (fără imagine) */
const L=[
 {id:"a_tag",a:.20,b:B0},{id:"a_q",a:.12,b:B0},{id:"a_dim",a:2.2,b:B0,ghost:1},
 {id:"b_panel",a:B0,b:C0,slide:24},{id:"b_txt",a:B0+.15,b:C0},
 {id:"c_txt",a:C0,b:D0},{id:"c_stamp",a:C0+.95,b:D0,slide:0},
 {id:"d_top",a:D0,b:E0},{id:"d_phone",a:D0+.05,b:E0,ghost:1},{id:"d_warn",a:D0+1.5,b:E0,slide:30},
 {id:"e_txt",a:E0,b:F0},{id:"e_web",a:E0+.5,b:T_END},
 {id:"f_cta",a:F0,b:T_END,slide:34},{id:"f_note",a:F0+1.6,b:T_END,slide:14}];
if(MODE==="mux"){ muxAll(); process.exit(0); }

(async()=>{
 const b=await chromium.launch({args:["--no-sandbox"]});
 const ctx=await b.newContext({viewport:{width:432,height:768},deviceScaleFactor:2.5}); const pg=await ctx.newPage();
 const FF="font-family:Inter,'Noto Color Emoji',system-ui,sans-serif;";
 const logo="data:image/png;base64,"+fs.readFileSync(path.join(root,"site/video/ebanist-logo-512.png")).toString("base64");
 const W=(t,css)=>`<div style="position:absolute;left:0;right:0;text-align:center;${FF}${css}">${t}</div>`;
 const RED="#ff3b30", INK="#14213d", SH="text-shadow:0 2px 14px rgba(0,0,0,.85),0 0 2px rgba(0,0,0,.7)";
 const topBand=`<div style="position:absolute;left:0;right:0;top:0;height:330px;background:linear-gradient(rgba(0,0,0,.72),rgba(0,0,0,.45) 60%,rgba(0,0,0,0))"></div>`;
 const botBand=`<div style="position:absolute;left:0;right:0;bottom:0;height:340px;background:linear-gradient(rgba(0,0,0,0),rgba(0,0,0,.65) 60%,rgba(0,0,0,.78))"></div>`;
 const bars=`<div style="position:absolute;left:24px;right:24px;top:116px;height:150px;border-radius:18px;background:rgba(8,14,12,.78);border:1.5px solid rgba(255,255,255,.18);backdrop-filter:blur(6px)">
   <svg viewBox="0 0 384 150" style="position:absolute;inset:0;width:100%;height:100%"><text x="20" y="30" font-family="Inter" font-weight="800" font-size="13" fill="#f2d9a8">PIANO CUCINA  5000 mm</text><rect x="20" y="38" width="344" height="26" rx="3" fill="#c9a26b"/>
   <text x="20" y="92" font-family="Inter" font-weight="800" font-size="13" fill="#e8e4da">PANNELLO  4100 mm</text><rect x="20" y="100" width="282" height="26" rx="3" fill="#e8e4da"/><rect x="302" y="100" width="62" height="26" rx="3" fill="rgba(255,59,48,.18)" stroke="${RED}" stroke-width="2.4" stroke-dasharray="6 4"/>
   <text x="333" y="92" text-anchor="middle" font-family="Inter" font-weight="900" font-size="14" fill="${RED}">+900 mm</text></svg></div>`;
 const layers={
  a_tag:W("scena ricostruita",`top:64px;font-size:10.5px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:rgba(255,255,255,.7);${SH}`),
  a_q:topBand+W("Il cliente:",`top:92px;font-size:18px;font-weight:800;color:#f2d9a8;${SH}`)+W("«Voglio il piano della cucina in un pezzo solo.<br><span style='color:#ffd24a'>Cinque metri.</span>»",`top:124px;padding:0 24px;font-size:28px;font-weight:900;line-height:1.1;color:#fff;${SH}`)+`<div style="position:absolute;left:26px;top:252px;padding:6px 14px;border-radius:14px;background:rgba(0,0,0,.55);border:1.5px solid rgba(255,255,255,.2);${FF}font-size:40px;line-height:1.1">🤬<span style="font-size:12px;font-weight:900;letter-spacing:1px;color:#fff;vertical-align:middle"> #$!@</span></div>`,
  b_panel:bars,
  b_txt:botBand+W("Il pannello è lungo<br><span style='color:#ffd24a'>4,10 m.</span>",`top:498px;font-size:33px;font-weight:900;line-height:1.08;color:#fff;${SH}`),
  c_txt:botBand+W("Lo scopri",`top:500px;font-size:29px;font-weight:800;color:#fff;${SH}`)+W("DOPO aver ordinato.",`top:538px;font-size:37px;font-weight:900;color:${RED};letter-spacing:-.5px;${SH}`),
  c_stamp:`<div style="position:absolute;left:0;right:0;top:300px;text-align:center"><span style="display:inline-block;transform:rotate(-7deg);padding:6px 20px;border:5px solid ${RED};border-radius:10px;color:${RED};${FF}font-weight:900;font-size:46px;letter-spacing:4px;background:rgba(0,0,0,.35);text-shadow:0 0 16px rgba(255,59,48,.55)">ORDINATO</span></div>`,
  d_top:`<div style="position:absolute;left:0;right:0;top:0;height:230px;background:linear-gradient(rgba(5,16,12,.94),rgba(5,16,12,.78) 62%,rgba(5,16,12,0))"></div>`+W("Con Ebanist te lo dice",`top:70px;font-size:22px;font-weight:800;color:#fff`)+W("PRIMA.",`top:98px;font-size:50px;font-weight:900;color:#9be7b9;letter-spacing:-1px`),
  d_warn:`<div style="position:absolute;left:0;right:0;bottom:0;height:300px;background:linear-gradient(rgba(5,16,12,0),rgba(5,16,12,.86) 55%)"></div><div style="position:absolute;left:0;right:0;top:520px;text-align:center;${FF}"><div style="display:inline-block;padding:9px 24px;border-radius:14px;background:${RED};color:#fff;font-weight:900;font-size:34px;letter-spacing:2px;box-shadow:0 10px 30px rgba(255,59,48,.5)">NON ENTRA</div><div style="margin-top:10px;font-weight:800;font-size:15px;color:#fff;${SH}">Blat 5001 mm  ›  pannello 4100 mm</div></div>`,
  e_txt:W("Tu non scopri il problema",`top:246px;font-size:27px;font-weight:800;color:#fff`)+W("DOPO<br>aver ordinato.",`top:286px;font-size:54px;font-weight:900;line-height:1;color:#9be7b9;letter-spacing:-1px`),
  f_cta:W("E tu:",`top:130px;font-size:22px;font-weight:800;color:#f2d9a8`)+W("Qual è l'errore<br>più costoso",`top:166px;font-size:40px;font-weight:900;line-height:1.05;color:#fff;letter-spacing:-.5px`)+W("che hai scoperto <span style='color:#9be7b9'>DOPO</span>?",`top:262px;font-size:29px;font-weight:800;color:#fff`)+`<div style="position:absolute;left:0;right:0;top:340px;text-align:center;${FF}"><span style="display:inline-block;padding:11px 26px;border-radius:99px;background:rgba(155,231,185,.16);border:2px solid #9be7b9;color:#9be7b9;font-weight:900;font-size:22px;box-shadow:0 8px 26px rgba(155,231,185,.22)">Scrivilo nei commenti 👇</span></div>`,
  f_note:W("Rispondo ai migliori con un video",`top:420px;font-size:15px;font-weight:700;letter-spacing:.3px;color:rgba(255,255,255,.78)`),
  e_web:`<div style="position:absolute;left:0;right:0;top:520px;display:flex;justify-content:center;align-items:center;gap:12px;${FF}"><img src="${logo}" style="width:38px;height:38px;border-radius:10px"><span style="font-weight:800;font-size:22px;color:#9be7b9;letter-spacing:.5px">ebanist.com</span></div>`
 };
 const wrap=(h,bg)=>`<!doctype html><html><body style="margin:0;width:432px;height:768px;overflow:hidden;position:relative;background:${bg||"transparent"}"><div style="position:absolute;inset:0">${h}</div></body></html>`;
 for(const [id,h] of Object.entries(layers)){ await pg.setContent(wrap(h)); await pg.waitForFunction(()=>[...document.images].every(i=>i.complete)); await pg.waitForTimeout(140); await pg.screenshot({path:path.join(LY,id+".png"),omitBackground:true}); }
 await pg.setContent(wrap(`<div style="position:absolute;inset:0;background:radial-gradient(120% 60% at 50% 38%,#14573f 0%,#0b2a1e 45%,#05100c 100%)"></div><div style="position:absolute;inset:0;background:repeating-linear-gradient(115deg,rgba(255,255,255,.03) 0 2px,transparent 2px 22px)"></div>`,"#000")); await pg.screenshot({path:path.join(LY,"bg-green.png")});
 await b.close(); console.log("layers2 gata:",Object.keys(layers).length,"| T_END",T_END);
})();

function muxAll(){
  const PY=process.env.PIPER_PY||"python3", NAME=process.env.OUTNAME||"ebanist-piano2-it.mp4";
  fs.writeFileSync(path.join(OUT,"timeline2.json"),JSON.stringify({T_END,VO,L:L.map(l=>({id:l.id,a:l.a,b:l.b}))}));
  cp.execFileSync(PY,[path.join(__dirname,"piano-audio.py"),path.join(OUT,"timeline2.json"),VODIR,path.join(OUT,"audio2.wav")],{stdio:"inherit"});
  const dNF=fs.readdirSync(path.join(OUT,"demoui")).length, dDur=E0-D0, aDur=D0; /* A+B+C = footage până la D0 */
  const inp=["-i",path.join(OUT,"veo","hook.mp4"),"-i",path.join(OUT,"veo","short.mp4"),"-framerate",String(FPS),"-i",path.join(OUT,"demoui","f_%04d.png"),"-loop","1","-framerate",String(FPS),"-t",String(T_END-E0+.6),"-i",path.join(LY,"bg-green.png")];
  const fc=[], SC=`scale=1080:1920:flags=lanczos,setsar=1,fps=${FPS}`;
  /* A: schița (Veo, 0 → B0) · B: placa pe capre, ruleta pe lungime (short 10,6 s →) · C: capătul plăcii și ruleta în gol (short 15,5 s →) */
  fc.push(`[0:v]${SC},trim=0:${B0.toFixed(3)},setpts=PTS-STARTPTS[va1]`);
  fc.push(`[1:v]${SC},split=2[s1][s2]`);
  fc.push(`[s1]trim=10.6:${(10.6+(C0-B0)).toFixed(3)},setpts=PTS-STARTPTS[va2]`);
  fc.push(`[s2]trim=15.5:${(15.5+(D0-C0)).toFixed(3)},setpts=PTS-STARTPTS[va3]`);
  fc.push(`[va1][va2][va3]concat=n=3:v=1:a=0,eq=contrast=1.06:saturation=1.08,format=yuv420p[va]`);
  fc.push(`[2:v]scale=1080:1920,setsar=1,fps=${FPS},tpad=stop_mode=clone:stop_duration=${Math.max(0,dDur-dNF/FPS+.3).toFixed(3)},trim=0:${dDur.toFixed(3)},setpts=PTS-STARTPTS,format=yuv420p[vd]`);
  fc.push(`[3:v]scale=1080:1920,setsar=1,fps=${FPS},trim=0:${(T_END-E0).toFixed(3)},setpts=PTS-STARTPTS,format=yuv420p[ve]`);
  fc.push(`[va][vd][ve]concat=n=3:v=1:a=0[v0]`);
  let last="v0", k=4; const real=L.filter(l=>!l.ghost);
  real.forEach((l,i)=>{inp.push("-loop","1","-framerate",String(FPS),"-t",String(T_END+.5),"-i",path.join(LY,l.id+".png"));const n=k++, A=l.a.toFixed(3), B=l.b.toFixed(3), Y=(l.slide==null?34:l.slide);
    fc.push(`[${n}:v]format=rgba,fade=t=in:st=${A}:d=0.14:alpha=1,fade=t=out:st=${(l.b-.1).toFixed(3)}:d=0.1:alpha=1[l${i}]`);
    fc.push(`[${last}][l${i}]overlay=x=0:y='if(lt(t,${(l.a+.2).toFixed(3)}),(${(l.a+.2).toFixed(3)}-t)/0.2*${Y},0)':enable='between(t,${A},${B})':eval=frame[v${i+1}]`);last="v"+(i+1)});
  inp.push("-i",path.join(OUT,"audio2.wav"));
  fc.push(`[${last}]fps=${FPS},format=yuv420p[vout]`,`[${k}:a]loudnorm=I=-14:TP=-1.0:LRA=9[aout]`);
  cp.execFileSync("ffmpeg",["-loglevel","error","-y",...inp,"-filter_complex",fc.join(";"),"-map","[vout]","-map","[aout]","-t",String(T_END),"-c:v","libx264","-crf","18","-preset","medium","-pix_fmt","yuv420p","-r",String(FPS),"-c:a","aac","-b:a","192k","-movflags","+faststart",path.join(OUT,NAME)],{stdio:"inherit"});
  console.log("gata",path.join(OUT,NAME),T_END+" s; hook A..C",aDur.toFixed(2),"| demo",D0.toFixed(2),"–",E0.toFixed(2),"| final",E0.toFixed(2));
}
