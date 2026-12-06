/* Randare cinematică a bucătăriei Monaco (cadre JPG), din „Camera în 3D” a aplicației.
   node site-src/tools/monaco-render.cjs <proj.json> info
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
 if(MODE==="info"){
  const info=await pg.evaluate(()=>{const m={};window.__bx.forEach(x=>{const k=x.rmMod||("_"+x.kind);const o=m[k]||(m[k]={x0:1e9,x1:-1e9,y0:1e9,y1:-1e9,z0:1e9,z1:-1e9,n:0});["x","y","z"].forEach(a=>{o[a+"0"]=Math.min(o[a+"0"],x[a+"0"]);o[a+"1"]=Math.max(o[a+"1"],x[a+"1"])});o.n++});
    Object.values(m).forEach(o=>{for(const k in o) if(k!=="n") o[k]=Math.round(o[k])});return m});
  Object.entries(info).forEach(([k,o])=>console.log(k.padEnd(40),`x ${o.x0}..${o.x1}  y ${o.y0}..${o.y1}  z ${o.z0}..${o.z1}`));
  await b.close();srv.close();return;
 }
 /* frames */
 const SCN=JSON.parse(fs.readFileSync(SC,"utf8")), FPS=SCN.fps||24; const only=ONLY.split(",").filter(Boolean);
 const ease=k=>k*k*(3-2*k), lerp=(a,c,k)=>a+(c-a)*k;
 const camAt=(keys,t)=>{ if(t<=keys[0].t) return keys[0]; for(let i=1;i<keys.length;i++){ if(t<=keys[i].t){ const a=keys[i-1],c=keys[i],k=ease((t-a.t)/(c.t-a.t));
   return {tgt:[0,1,2].map(j=>lerp(a.tgt[j],c.tgt[j],k)),rad:lerp(a.rad,c.rad,k),yaw:lerp(a.yaw,c.yaw,k),pitch:lerp(a.pitch,c.pitch,k),zoom:1}; } } return keys[keys.length-1]; };
 const prog=(o,t)=>{ const [a,bb,c,d]=o.t; return t<=a?0:t<bb?ease((t-a)/(bb-a)):t<=c?1:t<d?1-ease((t-c)/(d-c)):0; };
 for(let i=0;i<2;i++){await pg.evaluate(()=>GL3D.capture(window.__cfg,{w:320,h:180,edges:false,warm:true,led:true}).img);await pg.waitForTimeout(2500)}
 if(!process.env.NOFX){await pg.evaluate(()=>{window.__WT=JSON.parse(JSON.stringify(proj().worktops))});await pg.addScriptTag({path:path.join(__dirname,"monaco-roomfx.js"),type:"module"});await pg.waitForFunction(()=>window.__ROOMFX_OK===true);
  for(let i=0;i<2;i++){await pg.evaluate(()=>GL3D.capture(window.__cfg,{w:320,h:180,edges:false,warm:true,led:true}).img);await pg.waitForTimeout(2000)}}
 for(const s of SCN.scenes){
  if(only.length&&!only.includes(s.name)) continue;
  const dir=path.join(OUTD,s.name); fs.rmSync(dir,{recursive:true,force:true}); fs.mkdirSync(dir,{recursive:true});
  const nf=Math.round(s.sec*FPS), step=+STEP; const t0=Date.now();
  for(let i=0;i<nf;i+=step){
   const t=i/FPS, c=camAt(s.cam,t), pm={};
   for(const o of (s.open||[])) for(const nm of o.mods){ pm[nm]=Math.max(pm[nm]||0,prog(o,t)) }
   const src=await pg.evaluate(([c,pm,W,H,led])=>{window.__PM=pm;window.__bx=roomBoxes();window.__CAMOV={tgt:c.tgt,rad:c.rad};
     return GL3D.capture(window.__cfg,{w:W,h:H,edges:false,warm:true,led:led,yaw:c.yaw,pitch:c.pitch,zoom:1}).img},[c,pm,W,H,s.led!==false]);
   fs.writeFileSync(path.join(dir,"f_"+String(Math.floor(i/step)+1).padStart(4,"0")+".jpg"),Buffer.from(src.split(",")[1],"base64"));
   if(i%(24*step)===0) console.log(s.name,i+"/"+nf,Math.round((Date.now()-t0)/1000)+"s");
  }
  console.log(s.name,"gata");
 }
 await b.close();srv.close();
});
