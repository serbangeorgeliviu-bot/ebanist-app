/* Import rapid CSV/TSV cu mapare de coloane (D-234, 5.153.0). Modul PUR: fără DOM, fără stare.
   parse(text,delim?) → {rows,delim} | {error}; autoMap; build → rânduri validate + piese.
   Cotele rămân în mm la precizie completă (fără rotunjire); fără eval, fără innerHTML. */
(function(root){
  "use strict";
  var MAX_ROWS=5000, MAX_CHARS=2000000, MAX_DIM=100000, MAX_QTY=9999;
  var FIELDS=["modulo","elemento","lung","larg","pz","bordo","materiale"];

  /* text sigur: fără caractere de control și fără < >, spații colapsate, lungime limitată */
  function clean(s,max){
    s=String(s==null?"":s).replace(/[\u0000-\u001F\u007F-\u009F\u200B-\u200F\u2028-\u202E\u2066-\u2069\uFEFF<>]/g," ").replace(/\s+/g," ").trim();
    return s.length>max?s.slice(0,max):s;
  }

  /* număr în mm: «1200», «1200.5», «1200,5», «1 200,5», «1.200,5», «1,200.5», «600mm». Respinge notația științifică,
     semnele și textul. Un singur separator = zecimal (cu o grupă de exact 3 cifre după punct rămâne zecimal: «1.200» = 1,2). */
  function num(s){
    if(s==null) return NaN;
    var x=String(s).replace(/[\s\u00A0\u202F']/g,"").replace(/mm$/i,"");
    if(!x||!/^[0-9.,]+$/.test(x)) return NaN;
    var d=x.lastIndexOf("."), c=x.lastIndexOf(",");
    if(d>=0&&c>=0){
      var dec=d>c?".":",", grp=d>c?",":".";
      if(x.split(dec).length!==2) return NaN;
      var ip=x.split(dec)[0], fp=x.split(dec)[1];
      if(!/^\d{1,3}(?:[.,]\d{3})*$/.test(ip)||ip.indexOf(dec)>=0||!/^\d+$/.test(fp)) return NaN;
      return parseFloat(ip.split(grp).join("")+"."+fp);
    }
    var sep=d>=0?".":(c>=0?",":"");
    if(!sep){ return /^\d+$/.test(x)?parseFloat(x):NaN; }
    var parts=x.split(sep);
    if(parts.length!==2||!/^\d*$/.test(parts[0])||!/^\d+$/.test(parts[1])) return NaN;
    return parseFloat((parts[0]||"0")+"."+parts[1]);
  }

  /* tokenizer RFC-4180 simplificat: ghilimele duble, "" = ghilimea, delimitator și rând nou în câmp citat */
  function split(text,delim){
    var rows=[],row=[],f="",q=false,i=0,n=text.length,any=false;
    while(i<n){
      var ch=text[i];
      if(q){
        if(ch==='"'){ if(text[i+1]==='"'){ f+='"'; i+=2; continue; } q=false; i++; continue; }
        f+=ch; i++; continue;
      }
      if(ch==='"'&&f.trim()===""){ f=""; q=true; any=true; i++; continue; }
      if(ch===delim){ row.push(f.trim()); f=""; any=true; i++; continue; }
      if(ch==="\r"||ch==="\n"){
        if(ch==="\r"&&text[i+1]==="\n") i++;
        row.push(f.trim()); f=""; i++;
        if(row.some(function(c){return c!=="";})) rows.push(row);
        row=[]; any=false; continue;
      }
      f+=ch; i++; any=true;
    }
    if(any||f!==""||row.length){ row.push(f.trim()); if(row.some(function(c){return c!=="";})) rows.push(row); }
    return rows;
  }

  /* delimitatorul: cel cu număr constant și > 0 de apariții (în afara ghilimelelor) pe primele rânduri; la egalitate tab > ; > , */
  function detect(text){
    var lines=[],cur="",q=false;
    for(var i=0;i<text.length&&lines.length<12;i++){
      var ch=text[i];
      if(ch==='"') q=!q;
      if(!q&&(ch==="\n"||ch==="\r")){ if(cur.trim()) lines.push(cur); cur=""; if(ch==="\r"&&text[i+1]==="\n") i++; continue; }
      cur+=ch;
    }
    if(cur.trim()&&lines.length<12) lines.push(cur);
    var best=",",bestScore=-1;
    ["\t",";",","].forEach(function(d){
      var counts=lines.map(function(l){ var k=0,qq=false; for(var j=0;j<l.length;j++){ if(l[j]==='"') qq=!qq; else if(!qq&&l[j]===d) k++; } return k; });
      if(!counts.length||counts[0]===0) return;
      var same=counts.filter(function(c){return c===counts[0];}).length;
      var score=same*100+Math.min(counts[0],20);
      if(score>bestScore){ best=d; bestScore=score; }
    });
    return best;
  }

  function parse(text,delim){
    text=String(text==null?"":text).replace(/^\uFEFF/,"");
    if(!text.trim()) return {error:"empty"};
    if(text.length>MAX_CHARS) return {error:"big"};
    var d=delim||detect(text);
    var rows=split(text,d);
    if(!rows.length) return {error:"empty"};
    if(rows.length>MAX_ROWS+1) return {error:"rows"};
    return {rows:rows,delim:d};
  }

  var SYN={
    modulo:["modulo","modul","module","corp","corpo","cabinet","korpus","modulo/corp","grup","group"],
    elemento:["elemento","element","piesa","piece","part","pezzo","pieza","nume","name","nom","designation","désignation","descrizione","description","bezeichnung","teil","nazwa","denumire","denominazione","czesc","formatka","bauteil"],
    lung:["lung","lungime","lungimea","length","len","long","longueur","lunghezza","lunghez","länge","lange","długość","dlugosc","dlugość","largo","longitud"],
    larg:["larg","latime","lățime","latimea","lățimea","width","wid","largeur","larghezza","breite","szerokość","szerokosc","ancho","anchura"],
    pz:["pz","pezzi","buc","bucati","bucăți","qty","quantity","qta","quantità","quantita","quantité","quantite","anzahl","menge","stück","stuck","ilość","ilosc","sztuk","cantitate","cantitatea","numar","liczba","cantidad","cant","nr","n","q","x"],
    bordo:["bordo","bordi","cant","cantuire","edge","edges","edgeband","chant","chants","kante","kanten","okleina","canto","cantos","bordatura"],
    materiale:["materiale","material","materiał","matériau","materiau","werkstoff","materia","mat","panel","placa","placă","board"]
  };
  /* fără diacritice: «Piesă», «Pièce» și «Część» se recunosc ca «piesa», «piece», «czesc» (D-317) */
  function key(s){ return String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/ł/g,"l").replace(/[\s_\-.()\[\]\/:*]+/g,"").replace(/mm$/,""); }
  var SYNK={}; FIELDS.forEach(function(f){ SYNK[f]=SYN[f].map(key); });

  /* prima linie e antet dacă nicio celulă nu e număr și măcar una seamănă a nume de coloană */
  function hasHeader(rows){
    if(!rows.length) return false;
    var r=rows[0];
    var numeric=r.some(function(c){ return c!==""&&!isNaN(num(c)); });
    if(numeric) return false;
    return r.some(function(c){ var k=key(c); return /^[Llw]$/.test(String(c).trim())||FIELDS.some(function(f){ return SYNK[f].indexOf(k)>=0; }); });
  }

  /* maparea implicită: după antet (sinonime în 7 limbi), altfel după formă: cele două formate vechi ale aplicației */
  function autoMap(rows,header){
    var m={}; FIELDS.forEach(function(f){ m[f]=-1; });
    var ncol=rows.reduce(function(a,r){ return Math.max(a,r.length); },0);
    if(header){
      var used={};
      rows[0].forEach(function(c,i){
        var k=key(c); if(!k) return;
        /* literele singure: L = lungime, l = lățime (convenția din atelier), W = lățime */
        var t0=String(c).trim();
        if(t0==="L"&&m.lung<0){ m.lung=i; used[i]=1; return; }
        if((t0==="l"||t0==="W"||t0==="w")&&m.larg<0){ m.larg=i; used[i]=1; return; }
        for(var t=0;t<FIELDS.length;t++){ var f=FIELDS[t]; if(m[f]<0&&!used[i]&&SYNK[f].indexOf(k)>=0){ m[f]=i; used[i]=1; break; } }
      });
      return m;
    }
    var data=rows.slice(0,20);
    function isN(i){ var v=data.filter(function(r){ return r[i]!==undefined&&r[i]!==""; }); return v.length>0&&v.filter(function(r){ return !isNaN(num(r[i])); }).length*2>=v.length; }
    if(ncol>=5&&isN(2)&&isN(3)){ m.modulo=0; m.elemento=1; m.lung=2; m.larg=3; m.pz=4; if(ncol>5) m.bordo=5; if(ncol>6) m.materiale=6; }
    else if(ncol>=2&&isN(0)&&isN(1)){ m.lung=0; m.larg=1; if(ncol>2) m.pz=2; if(ncol>3) m.bordo=3; if(ncol>4) m.materiale=4; }
    return m;
  }

  function mapOk(m){ return m&&m.lung>=0&&m.larg>=0&&m.lung!==m.larg; }

  var BORDO_RE=/^(?:[0-9]{1,2}\s*[LC])(?:\s*\+\s*[0-9]{1,2}\s*[LC])*$/i;

  /* validează rândurile; opts: {header,defMat,matResolve(label)→label|null,defModulo,defElemento}.
     Fiecare rând: {line (1-based în fișier), ok, errors:[cod], warnings:[cod], piece|null, cells} */
  function build(rows,m,opts){
    opts=opts||{};
    var start=opts.header?1:0, items=[], ok=0, bad=0, warn=0;
    var defMat=opts.defMat||"";
    for(var i=start;i<rows.length;i++){
      var r=rows[i], errs=[], wr=[], c=function(f){ return m[f]>=0&&m[f]<r.length?r[m[f]]:""; };
      var lung=num(c("lung")), larg=num(c("larg"));
      if(!(lung>0)||!isFinite(lung)) errs.push("lung"); else if(lung>MAX_DIM) errs.push("big");
      if(!(larg>0)||!isFinite(larg)) errs.push("larg"); else if(larg>MAX_DIM&&errs.indexOf("big")<0) errs.push("big");
      var pz=1, rawPz=c("pz");
      if(m.pz>=0&&rawPz!==""){
        var q=num(rawPz);
        if(!isFinite(q)||q<1||Math.floor(q)!==q||q>MAX_QTY) errs.push("pz"); else pz=q;
      }
      if(!errs.length&&(/^\d{1,3}[.,]\d{3}$/.test(c("lung").replace(/\s/g,""))&&lung<10||/^\d{1,3}[.,]\d{3}$/.test(c("larg").replace(/\s/g,""))&&larg<10)) wr.push("amb");
      var bordo=clean(c("bordo"),24); if(bordo==="—"||bordo==="-"||bordo==="–") bordo="";
      if(bordo&&!BORDO_RE.test(bordo)) wr.push("bordo");
      var mat=clean(c("materiale"),80), material=defMat;
      if(mat){
        var res=opts.matResolve?opts.matResolve(mat):mat;
        if(res) material=res; else wr.push("mat");
      }
      var piece=null;
      if(!errs.length){
        piece={modulo:clean(c("modulo"),40)||opts.defModulo||"Import",elemento:clean(c("elemento"),60)||opts.defElemento||"Pezzo",
          lung:lung,larg:larg,pz:pz,bordo:bordo,materiale:material};
        ok++; if(wr.length) warn++;
      } else bad++;
      items.push({line:i+1,ok:!errs.length,errors:errs,warnings:wr,piece:piece,cells:r});
    }
    return {items:items,okCount:ok,badCount:bad,warnCount:warn};
  }

  root.EBCsv={FIELDS:FIELDS,MAX_ROWS:MAX_ROWS,MAX_CHARS:MAX_CHARS,MAX_DIM:MAX_DIM,MAX_QTY:MAX_QTY,
    clean:clean,num:num,split:split,detect:detect,parse:parse,hasHeader:hasHeader,autoMap:autoMap,mapOk:mapOk,build:build};
})(typeof window!=="undefined"?window:globalThis);
