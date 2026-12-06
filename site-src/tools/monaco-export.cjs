/* (copie a antetului din monaco-render.cjs) Randare cinematică a bucătăriei Monaco (cadre JPG), din „Camera în 3D” a aplicației.
   node site-src/tools/monaco-export.cjs <proj.json> export <out.json> <scenes.json>
   node site-src/tools/monaco-render.cjs <proj.json> frames <outDir> <scenes.json> [W H] [scenă,scenă] [pas]
   roomBoxes() e înlocuită la randare cu o copie în care ușile, clapele și sertarele se deschid PROGRESIV, pe fiecare modul (window.__PM[nume] = 0..1);
   aplicația livrată rămâne neschimbată (deschiderea ei e tot-sau-nimic). Texturile se încarcă asincron → randări de încălzire. */
const {chromium}=require("playwright");
const http=require("http"),fs=require("fs"),path=require("path");
const [,, PJ, MODE, OUTD, SC, W0="1280", H0="720", ONLY="", STEP="1"]=process.argv; const W=+W0,H=+H0;
const root=path.resolve(__dirname,"../..");
const srv=http.createServer((q,r)=>{let f=path.join(root,decodeURIComponent(q.url.split("?")[0]));if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,"index.html");
 if(!fs.existsSync(f)){r.statusCode=404;return r.end()}
 /* numai în scriptul de film: cârlig de cameră liberă în copia servită a viewerului; fișierul din repo rămâne neschimbat */
 if(path.basename(f)==="viewer3d.js"){let t=fs.readFileSync(f,"utf8");const a="function focusBounds() {\n  const st = R.st;";if(!t.includes(a))throw new Error("viewer3d.js s-a schimbat: cârligul __CAMOV nu se poate pune");
   const mo="R.renderer.toneMappingExposure = m.exp;";if(!t.includes(mo))throw new Error("applyMood s-a schimbat");t=t.replace(mo,mo+"\n  if (window.__MOODFX) window.__MOODFX(R, m);");
   t=t.replace(a,a+"\n  window.__R = R;\n  if (window.__CAMOV) { const o = window.__CAMOV; return { cx: o.tgt[0] * MM, cy: o.tgt[1] * MM, cz: o.tgt[2] * MM, rad: o.rad * MM, size: (R.full && R.full.size) || o.rad * MM }; }");
   r.setHeader("content-type","text/javascript");return r.end(t)}
 r.setHeader("content-type",{".html":"text/html",".js":"text/javascript",".json":"application/json",".css":"text/css",".svg":"image/svg+xml",".woff2":"font/woff2",".webp":"image/webp",".png":"image/png"}[path.extname(f)]||"application/octet-stream");fs.createReadStream(f).pipe(r)}).listen(0,async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_PATH||"/usr/bin/google-chrome",args:["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--no-sandbox"]});
 const ctx=await b.newContext({viewport:{width:960,height:540},deviceScaleFactor:1});
 await ctx.addInitScript(()=>{try{localStorage.setItem("ebanist_lic",JSON.stringify({kind:"stripe",key:"comp_TESTTESTTESTTESTTESTTEST",status:"active",activated:true,checkedAt:Date.now()}))}catch(e){}});
 const pg=await ctx.newPage();pg.on("console",m=>{const t=m.text();if(/^FX/.test(t))console.log(t)});pg.on("pageerror",e=>console.log("ERR",String(e).slice(0,200)));pg.setDefaultTimeout(600000);
 await pg.goto(`http://127.0.0.1:${srv.address().port}/app/index.html?lang=en`);await pg.waitForFunction(()=>window.MAT_LOADED===true);await pg.waitForTimeout(2500);
 await pg.locator("#btnIntroGo").click({timeout:1500}).catch(()=>{});
 const P=JSON.parse(fs.readFileSync(PJ,"utf8"));
 const patched=await pg.evaluate((P)=>{closeSheets();state.projects.push(P);state.activeId=P.id;
   setView("build");document.body.classList.add("vp-full");$("bldView").classList.add("full");GL3D.resize();
   let src=roomBoxes.toString(), n=0; const rep=(a,c)=>{ if(!src.includes(a)) throw new Error("patch: lipsește "+a.slice(0,60)); src=src.replace(a,c); n++; };
   rep("const p=proj(), out=[];","const p=proj(), out=[]; const PM=m=>((window.__PM||{})[m.name]||0);");
   rep("const sl=(grpD[b.grp].z1-grpD[b.grp].z0)*0.55;","const sl=(grpD[b.grp].z1-grpD[b.grp].z0)*0.55*PM(m);");
   rep("const rotp=[[0,0],[0,w],[th,w],[th,0]].map(t=>[hx+sgn*t[0], bz+t[1]]);","const AA=(Math.PI/2)*PM(m), cA=Math.cos(AA), sA=Math.sin(AA); const rotp=[[bx0,bz],[bx1,bz],[bx1,bz-th],[bx0,bz-th]].map(t=>{const vx=t[0]-hx, vz=t[1]-bz; return left?[hx+vx*cA-vz*sA, bz+vx*sA+vz*cA]:[hx+vx*cA+vz*sA, bz-vx*sA+vz*cA]});");
   rep("th=Math.min(90,Math.max(60,Lf.angle||90))*Math.PI/180;","th=Math.min(90,Math.max(60,Lf.angle||90))*Math.PI/180*PM(m);");
   rep("Q=rot1(Q,Lf.jointY,zf,Math.PI);","Q=rot1(Q,Lf.jointY,zf,Math.PI*PM(m));");
   rep("return [Pt[0],Pt[1]+Math.max(0,bodyTop-b.y0)+4,Pt[2]+25];","return [Pt[0],Pt[1]+(Math.max(0,bodyTop-b.y0)+4)*PM(m),Pt[2]+25*PM(m)];");
   (0,eval)("roomBoxes = "+src);   // eval indirect: vede let/const globale ale aplicației
   roomOpen=1; window.__PM={};
   const RL=roomLayout(),fr=RL.frames,floor=fr.map(f=>{const q=toRoom(f,0,0,0);return [q.x,q.y]});
   const sv=proj().survey.walls,last=fr[fr.length-1],lw=+sv[sv.length-1].len;if(fr.length===sv.length&&lw>0){const e=toRoom(last,lw,0,0);floor.push([e.x,e.y])}
   window.__floor=floor;
   GL3D.set({mode:"real",hw:false,holes:false,dims:false,edges:false,open:false,explode:0});
   const r0=GL3D.render;GL3D.render=function(cfg,o){return r0.call(this,cfg,Object.assign({},o,{boxes:window.__bx,room:{floor:window.__floor,tone:0xffffff},leds:roomLeds()}))};
   window.__cfg={matBody:state.settings.matBody,matFront:state.settings.matFront};
   window.__PM={}; window.__bx=roomBoxes();
   return n;
 },P);
 console.log("patch-uri:",patched);

 /* EXPORT pentru Blender: geometria exactă a camerei (aceleași cutii ca „Camera în 3D”), cadru cu cadru pentru elementele în mișcare */
 const SCN=JSON.parse(fs.readFileSync(SC,"utf8")), FPS=SCN.fps||24;
 await pg.evaluate(()=>GL3D.capture(window.__cfg,{w:320,h:180,edges:false,warm:true,led:true}).img);
 const data=await pg.evaluate(([SCN,FPS])=>{
  const ease=k=>k*k*(3-2*k), lerp=(a,c,k)=>a+(c-a)*k;
  const lerpV=(a,c,k)=>Array.isArray(a)?a.map((v,j)=>lerp(v,c[j],k)):lerp(a,c,k);
  const camAt=(keys,t)=>{ if(t<=keys[0].t) return keys[0]; for(let i=1;i<keys.length;i++){ if(t<=keys[i].t){ const a=keys[i-1],c=keys[i],k=ease((t-a.t)/(c.t-a.t));
    return {pos:lerpV(a.pos,c.pos,k),tgt:lerpV(a.tgt,c.tgt,k),lens:lerp(a.lens,c.lens,k),fs:lerp(a.fs,c.fs,k)}; } } return keys[keys.length-1]; };
  const prog=(o,t)=>{ const [a,b,c,d]=o.t; return t<=a?0:t<b?ease((t-a)/(b-a)):t<=c?1:t<d?1-ease((t-c)/(d-c)):0; };
  const geo=b=>JSON.stringify([b.x0,b.x1,b.y0,b.y1,b.z0,b.z1,b.pc,b.prism3||null]);
  const clean=b=>({kind:b.kind,role:b.rmRole||b.role||null,mod:b.rmMod||null,mat:b.mat||null,matId:b.matId||null,x0:b.x0,x1:b.x1,y0:b.y0,y1:b.y1,z0:b.z0,z1:b.z1,pc:b.pc||null,prism3:b.prism3||null,sub:b.sub||null});
  window.__PM={}; const base=roomBoxes().map(b=>b), baseG=base.map(geo);
  const frames=[]; let gf=0;
  for(const s of SCN.scenes){ const nf=Math.round(s.sec*FPS);
    for(let i=0;i<nf;i++,gf++){ const t=i/FPS, c=camAt(s.cam,t), pm={};
      for(const o of (s.open||[])) for(const nm of o.mods) pm[nm]=Math.max(pm[nm]||0,prog(o,t));
      window.__PM=pm; const bx=roomBoxes(); if(bx.length!==base.length) throw new Error("numărul de cutii s-a schimbat: "+bx.length+" vs "+base.length);
      const mv=[]; bx.forEach((b,k)=>{ if(geo(b)!==baseG[k]) mv.push([k,b.x0,b.x1,b.y0,b.y1,b.z0,b.z1,b.pc,b.prism3||null]) });
      const look=(s.clay_until==null)?'final':(t<s.clay_until?'clay':(t<s.clay_until+(s.wipe||1)?'both':'final')); frames.push({scene:s.name,f:gf,t:t,cam:c,mv,look}); } }
  window.__PM={};
  const mats={}; base.forEach(b=>{ for(const id of [b.mat,b.matId]) if(id&&typeof id==="string"&&!mats[id]){ try{ const m=matById(id); mats[id]=m?{nome:m.nome,hex:m.colore_hex||null,fam:m.famiglia||null,grana:m.grana||null}:null }catch(e){ mats[id]=null } } });
  const wt=JSON.parse(JSON.stringify(proj().worktops));
  const R=window.__R; const cam={fov:R.camera.fov};
  return {boxes:base.map(clean),frames,mats,leds:JSON.parse(JSON.stringify(roomLeds()||[])),worktops:wt,floor:window.__floor,floorTone:proj().floorTone,cam,heights:proj().survey.heights,walls:proj().survey.walls,fps:FPS};
 },[SCN,FPS]);
 fs.writeFileSync(OUTD,JSON.stringify(data));
 console.log("export:",data.boxes.length,"cutii,",data.frames.length,"cadre,",data.leds.length,"LED,",Object.keys(data.mats).length,"materiale, fov",data.cam.fov,"->",OUTD, Math.round(fs.statSync(OUTD).size/1e6)+" MB");
 await b.close();srv.close();
});
