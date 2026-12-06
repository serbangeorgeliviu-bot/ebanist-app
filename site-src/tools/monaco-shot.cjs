/* Cadre de probă / randare pentru clipul Monaco. Proiectul vine din KEEP (monaco.proj.json), construit cu tools/showcase-build.cjs monaco --no-write.
   node site-src/tools/monaco-shot.cjs <proj.json> <out.jpg> '<json opțiuni capture>' [cfgName|room] [WxH] */
const {chromium}=require("playwright");
const http=require("http"),fs=require("fs"),path=require("path");
const [,, PJ, OUTF, OPT="{}", WHICH="room", SZ="1600x900"]=process.argv; const [W,H]=SZ.split("x").map(Number);
const root=path.resolve(__dirname,"../..");
const srv=http.createServer((q,r)=>{let f=path.join(root,decodeURIComponent(q.url.split("?")[0]));if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,"index.html");
 if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader("content-type",{".html":"text/html",".js":"text/javascript",".json":"application/json",".css":"text/css",".svg":"image/svg+xml",".woff2":"font/woff2",".webp":"image/webp",".png":"image/png"}[path.extname(f)]||"application/octet-stream");fs.createReadStream(f).pipe(r)}).listen(0,async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_PATH||"/usr/bin/google-chrome",args:["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--no-sandbox"]});
 const ctx=await b.newContext({viewport:{width:960,height:540},deviceScaleFactor:1});
 await ctx.addInitScript(()=>{try{localStorage.setItem("ebanist_lic",JSON.stringify({kind:"stripe",key:"comp_TESTTESTTESTTESTTESTTEST",status:"active",activated:true,checkedAt:Date.now()}))}catch(e){}});
 const pg=await ctx.newPage();pg.on("pageerror",e=>console.log("ERR",String(e).slice(0,200)));pg.setDefaultTimeout(300000);
 await pg.goto(`http://127.0.0.1:${srv.address().port}/app/index.html?lang=en`);await pg.waitForFunction(()=>window.MAT_LOADED===true);await pg.waitForTimeout(2500);
 await pg.locator("#btnIntroGo").click({timeout:1500}).catch(()=>{});
 const P=JSON.parse(fs.readFileSync(PJ,"utf8"));
 await pg.evaluate(([P,which])=>{closeSheets();state.projects.push(P);state.activeId=P.id;const S=state.settings;
   setView("build");document.body.classList.add("vp-full");$("bldView").classList.add("full");GL3D.resize();
   const bx=roomBoxes(),RL=roomLayout(),fr=RL.frames,floor=fr.map(f=>{const q=toRoom(f,0,0,0);return [q.x,q.y]});
   const sv=proj().survey.walls,last=fr[fr.length-1],lw=+sv[sv.length-1].len;if(fr.length===sv.length&&lw>0){const e=toRoom(last,lw,0,0);floor.push([e.x,e.y])}
   GL3D.set({mode:"real",hw:false,holes:false,dims:false,edges:false,open:false,explode:0});
   const r0=GL3D.render;GL3D.render=function(cfg,o){return r0.call(this,cfg,window.__room?Object.assign({},o,{boxes:bx,room:{floor,tone:proj().floorTone},leds:(typeof roomLeds==="function"?roomLeds():undefined)}):o)};
   if(which==="room"){window.__room=true;window.__cfg={matBody:S.matBody,matFront:S.matFront}}else{window.__room=null;window.__cfg=JSON.parse(JSON.stringify(proj().configs[which]))}
 },[P,WHICH]);
 await pg.waitForTimeout(1500);
 const o=JSON.parse(OPT);
 /* texturile materialelor se încarcă asincron: prima randare iese cu culori de rezervă */
 for(let i=0;i<2;i++){await pg.evaluate(([W,H])=>GL3D.capture(window.__cfg,{w:320,h:180,edges:false,warm:true,led:true}).img,[W,H]);await pg.waitForTimeout(2500)}
 const src=await pg.evaluate(([o,W,H])=>GL3D.capture(window.__cfg,Object.assign({w:W,h:H,edges:false,warm:true,led:true},o)).img,[o,W,H]);
 fs.writeFileSync(OUTF,Buffer.from(src.split(",")[1],"base64"));console.log("scris",OUTF);
 await b.close();srv.close();
});
