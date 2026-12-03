/* Demonstrația animată din aplicație pentru clipul «piano»: (1) bucătăria în 3D, cu blatul care nu încape marcat în roșu (GL3D.flag), camera împinge spre blat;
   (2) fila «Piano di taglio»: derulare fluidă spre avertisment, cu bannerul care pulsează. Totul din aplicația reală, în italiană; fără sume în euro.
     node site-src/tools/piano-demo.cjs 3d [probe]   → vid-piano/demo3d/f_NNNN.jpg  (1080×1920)
     node site-src/tools/piano-demo.cjs ui [probe]   → vid-piano/demoui/f_NNNN.png  (1080×1920)  */
const {chromium}=require("/opt/node22/lib/node_modules/playwright");
const http=require("http"),fs=require("fs"),path=require("path");
const MODE=process.argv[2]||"3d", PROBE=process.argv[3]==="probe", root=path.resolve(__dirname,"../.."), OUT=path.join(root,"vid-piano"), FPS=24;
const PROJ=JSON.parse(fs.readFileSync(path.join(root,"vid-boom/proj.json"),"utf8"));
const srv=http.createServer((q,r)=>{let f=path.join(root,decodeURIComponent(q.url.split("?")[0]));if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,"index.html");
 if(!fs.existsSync(f)){r.statusCode=404;return r.end()}const ext=path.extname(f);r.setHeader("content-type",{".html":"text/html",".js":"text/javascript",".json":"application/json",".css":"text/css",".svg":"image/svg+xml",".woff2":"font/woff2",".webp":"image/webp",".png":"image/png"}[ext]||"application/octet-stream");r.end(fs.readFileSync(f))}).listen(8813,async()=>{
 const b=await chromium.launch({args:["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--no-sandbox"]});
 const ctx=await b.newContext({viewport:{width:432,height:768},deviceScaleFactor:2.5});
 await ctx.addInitScript(()=>{try{localStorage.setItem("ebanist_lic",JSON.stringify({kind:"stripe",key:"comp_TESTTESTTESTTESTTESTTEST",status:"active",activated:true,checkedAt:Date.now()}))}catch(e){}});
 const pg=await ctx.newPage();pg.on("pageerror",e=>console.log("ERR",String(e).slice(0,200)));pg.setDefaultTimeout(300000);
 await pg.goto("http://localhost:8813/app/index.html?lang="+(process.env.DEMO_LANG||"it")+"");await pg.waitForFunction(()=>window.MAT_LOADED===true);await pg.waitForTimeout(3000);
 await pg.locator('#btnIntroGo').click({timeout:1500}).catch(()=>{});
 await pg.evaluate(([P])=>{closeSheets();const S=state.settings;S.matBody="antracite_storm_grey_19";S.matFront="blue_avio_23196mn_19";S.matBack="antracite_storm_grey_19";state.projects.push(P);state.activeId=P.id;persist()},[PROJ]);
 const sm=k=>k*k*(3-2*k);
 if(MODE==="3d"){
  const dir=path.join(OUT,"demo3d"); fs.rmSync(dir,{recursive:true,force:true}); fs.mkdirSync(dir,{recursive:true});
  await pg.evaluate(()=>{setView("build");document.body.classList.add("vp-full");$("bldView").classList.add("full");GL3D.resize();
    const bx=roomBoxes(),RL=roomLayout(),fr=RL.frames,floor=fr.map(f=>{const q=toRoom(f,0,0,0);return [q.x,q.y]});
    const sv=proj().survey.walls,last=fr[fr.length-1],lw=+sv[sv.length-1].len;if(fr.length===sv.length&&lw>0){const e=toRoom(last,lw,0,0);floor.push([e.x,e.y])}
    window.__cfg={matBody:state.settings.matBody,matFront:state.settings.matFront};
    const r0=GL3D.render;GL3D.render=function(cfg,o){return r0.call(this,window.__cfg,Object.assign({},o,{boxes:bx,room:{floor},leds:(typeof roomLeds==="function"?roomLeds():undefined)}))};
    GL3D.render(window.__cfg,{explode:0});GL3D.set({mode:"real",hw:false,holes:false,dims:false,edges:false,warm:true,ledOn:true,open:false,explode:0});
    GL3D.flag(["Blat"]); });
  await pg.waitForTimeout(1500);
  const NF=Math.round(4.6*FPS), CAM=[[-.55,.95,1.05],[.35,.7,1.6]];
  for(let i=0;i<NF;i++){ if(PROBE&&![0,NF>>1,NF-1].includes(i)) continue; const k=sm(i/(NF-1)), L=j=>CAM[0][j]+(CAM[1][j]-CAM[0][j])*k;
    const src=await pg.evaluate(([y,p,z])=>GL3D.capture(window.__cfg,{w:1080,h:1920,edges:false,warm:true,led:true,yaw:y,pitch:p,zoom:z}).img,[L(0),L(1),L(2)]);
    fs.writeFileSync(path.join(dir,"f_"+String(i+1).padStart(4,"0")+".jpg"),Buffer.from(src.split(",")[1],"base64")); if(i%24===0)console.log("3d",i,"/",NF); }
 } else {
  const dir=path.join(OUT,process.env.DEMO_LANG&&process.env.DEMO_LANG!=="it"?"demoui-"+process.env.DEMO_LANG:"demoui"); fs.rmSync(dir,{recursive:true,force:true}); fs.mkdirSync(dir,{recursive:true});
  await pg.evaluate(()=>{setView("nest");render&&render()}); await pg.waitForTimeout(3000);
  await pg.evaluate(()=>{document.querySelectorAll("*").forEach(e=>{const c=getComputedStyle(e);if(c.position==="fixed")e.style.display="none"});window.scrollTo(0,0)});
  const NF=Math.round(4.4*FPS);
  const y1=await pg.evaluate(()=>{const w=document.querySelector(".nestwarn");return w?w.getBoundingClientRect().top+window.scrollY-250:0});
  console.log("scroll fino a",y1);
  for(let i=0;i<NF;i++){ if(PROBE&&![0,NF>>1,NF-1].includes(i)) continue; const k=sm(Math.min(1,i/(NF*.55))), pulse=(Math.sin(i/NF*Math.PI*6)+1)/2;
    await pg.evaluate(([y,pl])=>{window.scrollTo(0,y);const w=document.querySelector(".nestwarn");if(w){w.style.boxShadow=`0 0 0 ${2+3*pl}px rgba(255,59,48,${.55+.4*pl}),0 0 ${12+26*pl}px rgba(255,59,48,${.35+.4*pl})`;w.style.transition="none"}},[y1*k,pulse]);
    await pg.screenshot({path:path.join(dir,"f_"+String(i+1).padStart(4,"0")+".png")}); if(i%24===0)console.log("ui",i,"/",NF); }
 }
 await b.close();srv.close();console.log(MODE,"gata");
});
