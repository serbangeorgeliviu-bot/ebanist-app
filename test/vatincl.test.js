/* D-201 — feroneria cu TVA: devizul o aduce la net numai când setarea e bifată; implicit = ca înainte */
const test=require("node:test"), assert=require("node:assert"), fs=require("node:fs");
const src=fs.readFileSync(__dirname+"/../app/index.html","utf8");
test("projectCosts scoate TVA din feronerie numai cu hwVatIncl",()=>{
  assert.match(src,/const hwF=\(S\.hwVatIncl&&S\.iva>0\)\?1\/\(1\+S\.iva\/100\):1;/);
  assert.match(src,/hwF===1\?i:Object\.assign\(\{\},i,\{price:i\.price\*hwF,tot:i\.tot\*hwF\}\)/);
});
test("setarea are text în toate cele 7 limbi",()=>{
  for(const l of ["it","ro","en","fr","de","pl","es"]) assert.match(src,new RegExp("Object\\.assign\\(I18N\\."+l+",\\{\"hwVatInclL\""));
  assert.match(src,/id="sHwVatIncl"/); assert.match(src,/S\.hwVatIncl=\$\("sHwVatIncl"\)\.checked\?1:0/);
});
