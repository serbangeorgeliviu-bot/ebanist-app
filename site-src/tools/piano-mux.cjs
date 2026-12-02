/* Montajul clipului «piano»: fundal lemn→verde, straturile din layers/, vocea (replici tăiate) și sunetul (piano-audio.py). Apelat de piano-clip.cjs mux. */
const fs=require("fs"),path=require("path"),cp=require("child_process");
module.exports=function({OUT,LY,root,FPS,L,BG,T_END,VO}){
  const PY=process.env.PIPER_PY||"python3";
  const ev={T_END,VO,L:L.map(l=>({id:l.id,a:l.a,b:l.b})),BG};
  fs.writeFileSync(path.join(OUT,"timeline.json"),JSON.stringify(ev));
  cp.execFileSync(PY,[path.join(__dirname,"piano-audio.py"),path.join(OUT,"timeline.json"),path.join(OUT,"vo"),path.join(OUT,"audio.wav")],{stdio:"inherit"});
  const inp=[],fc=[]; let k=0; const add=f=>{inp.push("-loop","1","-framerate",String(FPS),"-t",String(T_END+.5),"-i",f);return k++};
  const iw=add(path.join(LY,"bg-wood.png")), ig=add(path.join(LY,"bg-green.png"));
  fc.push(`[${iw}:v]format=rgba[b0]`,`[${ig}:v]format=rgba,fade=t=in:st=${BG[1].a.toFixed(3)}:d=0.35:alpha=1[b1]`,`[b0][b1]overlay=enable='gte(t,${BG[1].a.toFixed(3)})'[v0]`);
  let last="v0";
  L.forEach((l,i)=>{const n=add(path.join(LY,l.id+".png")),A=l.a.toFixed(3),B=l.b.toFixed(3),Y=(l.slide==null?34:l.slide);
    fc.push(`[${n}:v]format=rgba,fade=t=in:st=${A}:d=0.14:alpha=1,fade=t=out:st=${(l.b-.1).toFixed(3)}:d=0.1:alpha=1[l${i}]`);
    fc.push(`[${last}][l${i}]overlay=x=0:y='if(lt(t,${(l.a+.2).toFixed(3)}),(${(l.a+.2).toFixed(3)}-t)/0.2*${Y},0)':enable='between(t,${A},${B})':eval=frame[v${i+1}]`);last="v"+(i+1)});
  inp.push("-i",path.join(OUT,"audio.wav"));
  fc.push(`[${last}]scale=1080:1920,fps=${FPS},format=yuv420p[vout]`,`[${k}:a]loudnorm=I=-14:TP=-1.0:LRA=9[aout]`);
  cp.execFileSync("ffmpeg",["-loglevel","error","-y",...inp,"-filter_complex",fc.join(";"),"-map","[vout]","-map","[aout]","-t",String(T_END),"-c:v","libx264","-crf","18","-preset","medium","-pix_fmt","yuv420p","-r",String(FPS),"-c:a","aac","-b:a","192k","-movflags","+faststart",path.join(OUT,"ebanist-piano-it.mp4")],{stdio:"inherit"});
  console.log("gata",path.join(OUT,"ebanist-piano-it.mp4"),T_END+" s");
};
