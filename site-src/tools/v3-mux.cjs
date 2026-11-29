/* Montajul clipului v3: [macro a][macro b][macro c][bucătăria întreagă ×1,5] → reveal Gemini → card; gradare, watermark, sunet (v3-audio.py). Apelat de v3-clip.cjs mux. */
const fs=require("fs"),path=require("path"),cp=require("child_process");
module.exports=function({OUT,root,FPS}){
  const meta=JSON.parse(fs.readFileSync(path.join(OUT,"meta.json"),"utf8")).shots, names=["a","b","c"];
  const WOW=path.join(root,"vid-wow"), heroN=fs.readdirSync(path.join(WOW,"seq")).length, SPEED=1.5;
  const wowMeta=JSON.parse(fs.readFileSync(path.join(WOW,"meta.json"),"utf8")), order=JSON.parse(fs.readFileSync(path.join(WOW,"order.json"),"utf8"));
  const durS=names.map(n=>meta[n].frames/FPS), starts=[0,durS[0],durS[0]+durS[1]], heroT=durS[0]+durS[1]+durS[2], heroDur=heroN/FPS/SPEED;
  const dropT=heroT+wowMeta.drop/SPEED, X1=.7, B_DUR=4.2, X2=.9, C_DUR=3.6;
  const cutB=heroT+heroDur-X1, endC=cutB+B_DUR-X2, total=endC+C_DUR;
  const shots=names.map((n,i)=>{const m=meta[n];return {t0:starts[i],items:m.items,asm:m.asm,switchT:starts[i]+m.switchFrame/FPS}});
  fs.writeFileSync(path.join(OUT,"audio.json"),JSON.stringify({total,shots,heroT,dropT,cutB,endT:endC,speed:SPEED,order:order.order,ms:order.ms}));
  cp.execFileSync(process.env.PIPER_PY||"python3",[path.join(__dirname,process.env.AUDIO_PY||"v3-audio2.py"),path.join(OUT,"audio.json"),path.join(OUT,"audio.wav")],{stdio:"inherit"});
  const logo=path.join(root,"site/video/ebanist-logo-512.png"), F="/usr/share/fonts/opentype/inter/Inter-Bold.otf", FB="/usr/share/fonts/opentype/inter/Inter-Black.otf";
  const flash=`eq=brightness='0.34*exp(-(t-${dropT.toFixed(3)})*10)*gte(t,${dropT.toFixed(3)})':eval=frame`;
  const grade=`eq=contrast=1.14:saturation=1.1:gamma=0.93,colorbalance=rs=.04:gs=-.01:bs=-.04:rh=.05:bh=-.05,split[a1][b1];[b1]gblur=sigma=22,eq=brightness=-0.06:contrast=1.35[bl];[a1][bl]blend=all_mode=screen:all_opacity=.26,vignette=PI/3.6,noise=alls=7:allf=t,${flash}`;
  const inp=[];
  names.forEach(n=>inp.push("-framerate",String(FPS),"-i",path.join(OUT,"seq",n,"f_%04d.jpg")));
  inp.push("-framerate",String(FPS*SPEED),"-i",path.join(WOW,"seq","f_%04d.jpg"),"-i",path.join(OUT,"gemini-reveal.mp4"),"-loop","1","-framerate",String(FPS),"-t",String(C_DUR+1),"-i",path.join(OUT,"card","bg.png"),"-loop","1","-framerate",String(FPS),"-t",String(C_DUR+1),"-i",path.join(OUT,"card","phones.png"),"-i",path.join(OUT,"audio.wav"));
  const fc=[
   ...names.map((n,i)=>`[${i}:v]fps=${FPS},setsar=1,format=yuv420p[s${i}]`),
   `[3:v]fps=${FPS},setsar=1,format=yuv420p[s3]`,
   `[s0][s1][s2][s3]concat=n=4:v=1:a=0[m]`,
   `[m]${grade},fps=${FPS},settb=1/${FPS}[g]`,
   `[4:v]trim=0:${B_DUR},setpts=PTS-STARTPTS,scale=1080:1920:flags=lanczos,fps=${FPS},eq=contrast=1.05:saturation=1.05,vignette=PI/5,noise=alls=5:allf=t,format=yuv420p,settb=1/${FPS}[b]`,
   `[5:v]scale=1080:1920,fps=${FPS},format=yuv420p,settb=1/${FPS}[cbg]`,
   `[6:v]scale=1080:1920,fps=${FPS},format=rgba,fade=t=in:st=0.15:d=0.5:alpha=1[cph]`,
   `[cbg][cph]overlay=x=0:y='110*pow(max(0,1-t/0.75),2)':eval=frame:format=auto,fade=t=in:st=0:d=0.5,format=yuv420p,settb=1/${FPS}[c]`,
   `[g][b]xfade=transition=fade:duration=${X1}:offset=${cutB.toFixed(3)}[gb0]`,
   `[gb0]drawtext=fontfile=${FB}:text='E B A N I S T':fontsize=30:fontcolor=white@0.78:borderw=2:bordercolor=black@0.35:x=w-text_w-54:y=150:enable='lt(t,${endC.toFixed(3)})'[gb]`,
   `[gb][c]xfade=transition=fade:duration=${X2}:offset=${endC.toFixed(3)}[v]`,
   `[7:a]loudnorm=I=-14:TP=-1.0:LRA=11[aud]`];
  cp.execFileSync("ffmpeg",["-loglevel","error","-y",...inp,"-filter_complex",fc.join(";"),"-map","[v]","-map","[aud]","-t",total.toFixed(2),
    "-c:v","libx264","-crf","18","-preset","medium","-pix_fmt","yuv420p","-r",String(FPS),"-c:a","aac","-b:a","192k","-movflags","+faststart",path.join(OUT,"ebanist-v3.mp4")],{stdio:"inherit"});
  console.log("gata",total.toFixed(1)+" s; macro",durS.map(x=>x.toFixed(2)).join("+"),"| hero",heroT.toFixed(2),"| drop",dropT.toFixed(2),"| reveal",cutB.toFixed(2),"| card",endC.toFixed(2));
};
