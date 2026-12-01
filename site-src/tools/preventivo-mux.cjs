/* Montajul clipului «preventivo»: voce Kokoro (it) + stratele din layers/ pe fundal roșu→verde, sunet cu mostre CC0. Apelat de preventivo-clip.cjs mux. */
const fs=require("fs"),path=require("path"),cp=require("child_process");
module.exports=function({OUT,LY,root,FPS,L,BG,T_END}){
  const KOKORO=process.env.KOKORO_DIR||"/tmp/tts/kokoro", VOICE=process.env.KOKORO_VOICE||"im_nicola", PY=process.env.PIPER_PY||"python3";
  const cues=[[.20,2.85,"Quanti preventivi gratis hai regalato quest'anno?"],[6.05,1.55,"Ogni singola volta."],[7.80,1.80,"Il tuo tempo non è gratis."],
              [9.85,2.35,"Con Ebanist parti da numeri veri."],[12.55,2.25,"E tu? Preventivo gratis… o con acconto?"]];
  fs.writeFileSync(path.join(OUT,"cues.json"),JSON.stringify(cues.map(([start,avail,text])=>({start,avail,text}))));
  cp.execFileSync(PY,[path.join(__dirname,"tiktok-voice.py"),path.join(OUT,"cues.json"),path.join(OUT,"voice.wav"),String(T_END),"kokoro:"+VOICE+":"+KOKORO+":it"],{stdio:"inherit"});
  fs.writeFileSync(path.join(OUT,"cues-audio.json"),JSON.stringify(cues.map(([start,dur])=>({start,dur}))));
  cp.execFileSync(PY,[path.join(__dirname,"preventivo-audio.py"),path.join(OUT,"voice.wav"),path.join(OUT,"audio.wav"),String(T_END),path.join(OUT,"cues-audio.json")],{stdio:"inherit"});
  const inp=[],fc=[]; let k=0;
  const add=(f)=>{inp.push("-loop","1","-framerate",String(FPS),"-t",String(T_END+.5),"-i",f);return k++};
  const ir=add(path.join(LY,"bg-red.png")), ig=add(path.join(LY,"bg-green.png"));
  fc.push(`[${ir}:v]format=rgba[b0]`,`[${ig}:v]format=rgba,fade=t=in:st=${BG[1].a}:d=0.45:alpha=1[b1]`,`[b0][b1]overlay=enable='gte(t,${BG[1].a})'[v0]`);
  let last="v0";
  L.forEach((l,i)=>{const n=add(path.join(LY,l.id+".png")), A=l.a.toFixed(3), B=l.b.toFixed(3), Y=(l.y||0)+34;
    fc.push(`[${n}:v]format=rgba,fade=t=in:st=${A}:d=0.13:alpha=1,fade=t=out:st=${(l.b-.12).toFixed(3)}:d=0.12:alpha=1[l${i}]`);
    fc.push(`[${last}][l${i}]overlay=x=0:y='if(lt(t,${(l.a+.18).toFixed(3)}),(${(l.a+.18).toFixed(3)}-t)/0.18*${Y},0)':enable='between(t,${A},${B})':eval=frame[v${i+1}]`); last="v"+(i+1)});
  inp.push("-i",path.join(OUT,"audio.wav"));
  fc.push(`[${last}]scale=1080:1920,fps=${FPS},format=yuv420p[vout]`,`[${k}:a]loudnorm=I=-14:TP=-1.0:LRA=9[aout]`);
  cp.execFileSync("ffmpeg",["-loglevel","error","-y",...inp,"-filter_complex",fc.join(";"),"-map","[vout]","-map","[aout]","-t",String(T_END),"-c:v","libx264","-crf","18","-preset","medium","-pix_fmt","yuv420p","-r",String(FPS),"-c:a","aac","-b:a","192k","-movflags","+faststart",path.join(OUT,"ebanist-preventivo-it.mp4")],{stdio:"inherit"});
  console.log("gata",path.join(OUT,"ebanist-preventivo-it.mp4"),T_END+" s");
};
