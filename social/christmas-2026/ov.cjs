const fs=require('fs');const {chromium}=require('playwright');
const b=f=>fs.readFileSync(f).toString('base64');
const ff=(s,x,st)=>`@font-face{font-family:F;font-style:${st};src:url(data:font/woff2;base64,${b(`package/files/fraunces-${s}-400-${st}.woff2`)});unicode-range:${x}}`;
const LAT='U+0000-00FF,U+2000-206F',EXT='U+0100-02BA,U+1E00-1E9F';
const mark=fs.readFileSync('../../app/icons/ebanist-mark.svg','utf8').replace(/width="[\d.]+" height="[\d.]+"/,'width="74" height="74"');
const css=['normal','italic'].map(s=>ff('latin',LAT,s)+ff('latin-ext',EXT,s)).join('')+`*{margin:0}body{width:1080px;height:1920px;background:transparent;color:#FBF1E0;font-family:F;text-align:center;position:relative}
div{position:absolute;left:0;right:0}.sh{text-shadow:0 2px 26px rgba(20,10,4,.65)}`;
const H={title:`<div class="sh" style="top:222px;font-size:114px;letter-spacing:-.01em;line-height:1">Merry Christmas</div>`,
brand:`<div class="sh" style="top:356px;display:flex;justify-content:center;align-items:center;gap:18px;font:italic 46px F;color:#EBCF9E">from <span style="display:inline-flex;height:62px;align-items:center;margin-right:-6px">${mark.replace(/74/g,'60')}</span> <span style="font-style:normal">Ebanist</span></div>`,
langs:`<div class="sh" style="top:1648px;font-size:36px;line-height:1.5;color:#F3E2C6">Buon Natale · Joyeux Noël · Crăciun fericit<br>Feliz Navidad · Frohe Weihnachten · Wesołych Świąt</div>`};
(async()=>{const br=await chromium.launch();for(const k in H){const p=await br.newPage({viewport:{width:1080,height:1920}});await p.setContent(`<style>${css}</style>${H[k]}`);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(400);await p.screenshot({path:`ov_${k}.png`,omitBackground:true});}await br.close()})();
