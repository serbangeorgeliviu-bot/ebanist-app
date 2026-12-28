/* Proba aplicației pe emulator (.github/workflows/android-emulator.yml).
   Instalează APK-ul de debug, intră în WebView prin DevTools și verifică
   „Mărimea textului" (D-321): pagina se îngustează cu scara, nimic nu iese
   din ecran, rotirea și repornirea o păstrează, „normală" dă pagina de la
   început, iar PDF-ul tipărit e același la orice mărime. */
import { execFileSync } from "node:child_process";
import { writeFileSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";

const APK = process.argv[2], OUT = process.env.OUT || ".", PKG = "com.domusrenov.ebanist";
const pause = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
/* legătura cu emulatorul cade uneori o clipă (repornirea ca root, procesor încărcat): se reia numai pentru asta */
function adb(...a) {
  for (let i = 0; ; i++) {
    try { return execFileSync("adb", a, { maxBuffer: 1 << 28, timeout: 120000 }); }
    catch (e) { if (i >= 20 || !/offline|not found|error: closed|no devices/.test(e.message)) throw e; pause(3000); }
  }
}
const sh = (c) => adb("shell", c).toString().trim();
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let bad = 0;
/* la cădere rămâne jurnalul telefonului, altfel nu se vede de ce */
const dump = () => { try { writeFileSync(`${OUT}/logcat.txt`, execFileSync("adb", ["logcat", "-d"], { maxBuffer: 1 << 28, timeout: 20000 })); } catch (e) { console.log("  fără logcat: " + e.message.slice(0, 80)); } };
process.on("uncaughtException", (e) => { console.log("✗ " + e.message.slice(0, 400)); dump(); process.exit(1); });
const ok = (n, c, d) => { console.log((c ? "✓ " : "✗ ") + n + (d === undefined ? "" : "  → " + JSON.stringify(d))); if (!c) bad++; };
const shot = (n) => writeFileSync(`${OUT}/${n}.png`, adb("exec-out", "screencap", "-p"));
/* captura după ce ecranul s-a liniștit: trei imagini la rând identice (fără bara de stare, cu ceasul) */
async function calm(n) {
  const cap = () => createHash("md5").update(adb("exec-out", "screencap").subarray(16 + 1080 * 4 * 130)).digest("hex");
  let a = "", same = 0; const t = Date.now();
  while (same < 2 && Date.now() - t < 30000) { await wait(1200); const b = cap(); same = b === a ? same + 1 : 0; a = b; }
  shot(n); if (same < 2) console.log("  " + n + ": ecranul încă se schimba după 30 s"); return same >= 2;
}
/* numele comenzii diferă între versiuni: cea necunoscută se ignoră */
const rotate = (r) => sh(`settings put system user_rotation ${r}; wm user-rotation lock ${r} >/dev/null 2>&1; wm set-user-rotation lock ${r} >/dev/null 2>&1; true`);

let ws, seq = 0; const pend = new Map();
async function connect() {
  for (let i = 0; i < 90; i++) {
    try {
      const pid = sh(`pidof ${PKG}`);
      adb("forward", "tcp:9333", `localabstract:webview_devtools_remote_${pid}`);
      const L = await (await fetch("http://127.0.0.1:9333/json")).json(), p = L.find((x) => String(x.url).startsWith("https://ebanist.com/app"));
      if (p) {
        ws = new WebSocket(p.webSocketDebuggerUrl.replace(/^ws:\/\/[^/]*/, "ws://127.0.0.1:9333"));
        await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
        ws.onclose = () => { for (const f of pend.values()) f({ closed: true }); pend.clear(); }; ws.onmessage = (e) => { const m = JSON.parse(e.data), f = pend.get(m.id); if (typeof f === "function") { pend.delete(m.id); f(m); } };
        if (!await ev("!!window.__old") && await ready()) { await wait(3000); return; }
        ws.close();
      }
    } catch (e) { /* încă pornește */ }
    await wait(1000);
  }
  shot("nu-porneste"); throw new Error("WebView-ul nu a încărcat aplicația");
}
const ev = (x) => new Promise((r, j) => {
  const id = ++seq, t = setTimeout(() => j(new Error("fără răspuns: " + x.slice(0, 60))), 90000);
  pend.set(id, (m) => { clearTimeout(t); const q = m.result; if (!q || q.exceptionDetails) j(new Error(JSON.stringify(q || m).slice(0, 400))); else r(q.result.value); });
  ws.send(JSON.stringify({ id, method: "Runtime.evaluate", params: { expression: x, awaitPromise: true, returnByValue: true } }));
});
const start = async () => { sh(`am start -n ${PKG}/.MainActivity`); await connect(); };
const size = () => ev("[innerWidth,Math.round(visualViewport.scale*100)/100,Math.round(visualViewport.width)]");
/* aplicația încărcată, cu funcțiile text* din ramura de probat (emulatorul încarcă pagina publicată) */
const TEXT = readFileSync(new URL("../../app/index.html", import.meta.url), "utf8").match(/\nfunction textNat[\s\S]*?\nfunction textCan\(\)[^\n]*/)[0];
async function ready() {
  for (let k = 0; k < 90; k++) {
    if (await ev("window.MAT_LOADED===true&&!!proj()&&!window.__old").catch(() => false)) {
      await ev(TEXT + ";0"); await ev("closeSheets()"); await wait(700); return true;
    }
    await wait(500);
  }
  return false;
}
/* setTextScale reface fereastra: legătura se ia de la capăt, cu WebView-ul nou */
const scale = async (pct) => { await ev(`(window.__old=1,setTimeout(()=>EbanistAndroid.setTextScale(${pct}),50),0)`); await wait(1500); await connect(); };
const near = (a, b) => Math.abs(a - b) <= 2;
/* fiecare ecran pe rând: ce iese din lățime și cât a durat; captura după ce pagina s-a desenat */
async function over(n) {
  const o = [];
  for (const v of ["projects", "build", "list", "nest", "summary"]) {
    const t = Date.now(), [s, w] = await ev(`(setView("${v}"),scrollTo(0,0),[document.documentElement.scrollWidth,innerWidth])`);
    if (s > w + 1) o.push([v, s, w]);
    await calm(n + "-" + v); console.log(`  ${n} ${v}: ${Date.now() - t} ms`);
  }
  await ev('setView("projects")'); return o;
}

/* PDF-ul pe care îl vede dialogul de tipărire: ia fișierul din printspooler (emulator cu root) */
async function pdf(n) {
  sh("find /data/data/com.android.printspooler /data/user_de/0/com.android.printspooler -type f -name '*.pdf' -exec rm -f {} + 2>/dev/null; true");
  await ev(`(()=>{setView("list");PRINT_CAPTURE=[];$("btnPdf").click();const h=PRINT_CAPTURE[0]||"";PRINT_CAPTURE=null;if(h.length<2000)throw new Error("distinta nu s-a făcut");$("printArea").innerHTML=h;EbanistAndroid.print("proba")})()`);
  let f = "";
  for (let i = 0; i < 30 && !f; i++) { await wait(1000); f = sh("find /data/data/com.android.printspooler /data/user_de/0/com.android.printspooler -type f -name '*.pdf' -size +2k 2>/dev/null | head -1; true"); }
  await wait(2500); shot("tiparire-" + n);
  let b = null; if (f) { b = adb("exec-out", "cat", f); writeFileSync(`${OUT}/${n}.pdf`, b); }
  sh("input keyevent 4"); await wait(4000); shot("dupa-" + n);
  /* pagina trebuie să trăiască după dialog: ceasurile și desenarea merg */
  const live = await Promise.race([ev("new Promise(r=>setTimeout(()=>requestAnimationFrame(()=>r(document.visibilityState)),50))").catch((e) => e.message), wait(15000).then(() => "oprită")]);
  ok("după dialogul de tipărire pagina merge mai departe (" + n + ")", live === "visible", live);
  console.log("  în față:", sh("dumpsys activity activities | grep -m2 -i 'ResumedActivity'; true"));
  return b;
}
const shape = (b) => { if (!b) return null; const s = b.toString("latin1"); return { pages: (s.match(/\/Type\s*\/Page\b/g) || []).length, bytes: b.length }; };

adb("install", "-r", "-g", APK); try { adb("root"); } catch (e) { console.log("  fără root"); }
await wait(3000); console.log("  legătura:", sh("id -un"));
/* emulatorul nu are placă video: 3D-ul desenat pe procesor îl oprește. Aici se probează așezarea paginii, deci WebGL e stins de la pornire */
sh("echo '_ --disable-3d-apis' > /data/local/tmp/webview-command-line; chmod 644 /data/local/tmp/webview-command-line");
sh("settings put system accelerometer_rotation 0; settings put system user_rotation 0");
/* fără rețea aplicația arată „No connection" și proba n-are ce proba: se așteaptă ca telefonul să găsească adresa */
for (let i = 0; !/^PING /m.test(sh("ping -c1 -W1 ebanist.com 2>&1; true")); i++) { if (i > 40) throw new Error("emulatorul nu are rețea (DNS)"); await wait(2000); }
await start();
console.log("WebView:", await ev("navigator.userAgent"), "· WebGL:", await ev(`!!document.createElement("canvas").getContext("webgl")`));
const w0 = await size(); shot("normala"); ok("fără alegere: pagina are lățimea ecranului", w0[1] === 1 && (await ev("EbanistAndroid.textScale()")) === 100, w0);
{ const o = await over("t100"); ok("fără alegere: nimic nu iese din ecran (martor)", !o.length, o); }
for (const s of [115, 130]) {
  await scale(s); const t = Date.now(); let w;
  do { await wait(300); w = await size(); } while (!(near(w[0], w0[0] * 100 / s) && near(w[2], w[0])) && Date.now() - t < 20000);
  console.log(`  reașezată în ${Date.now() - t} ms (emulator fără placă video)`); await calm("text-" + s);
  ok(`text ${s} %: pagina se reașază pe lățimea ecranului`, near(w[0], w0[0] * 100 / s) && near(w[2], w[0]), w);
  const o = await over("t" + s); ok(`text ${s} %: nimic nu iese din ecran`, !o.length, o);
}
rotate(1); await wait(6000); const r = await size(); await calm("culcat-130");
ok("culcat: scara rămâne", r[0] > w0[0] && near(r[2], r[0]), r);
rotate(0); await wait(6000); const r2 = await size(); ok("înapoi în picioare: la fel", near(r2[0], w0[0] / 1.3), r2);
sh(`am force-stop ${PKG}`); await wait(1000); await start(); const r3 = await size(); shot("repornita-130");
ok("după repornire: scara rămâne", near(r3[0], w0[0] / 1.3) && near(r3[2], r3[0]), r3);
/* prin Setări, ca omul: se alege, se închide foaia, pagina revine la mărimea nouă; de opt ori la rând */
for (const [i, v] of ["1.15", "1", "1.3", "1", "1.15", "1.3", "1.15", "1"].entries()) {
  const was = ["1.3", "1.15", "1", "1.3", "1", "1.15", "1.3", "1.15"][i];
  const open = await ev(`(window.__old=1,$("btnSettings").click(),[$("sTextBox").hidden,$("sText").value])`);
  if (i < 2) await calm("setari-" + was);
  await ev(`($("sText").focus(),$("sText").value="${v}",$("sText").dispatchEvent(new Event("change")),closeSheets(),textApply(),0)`);
  await wait(2000); await connect(); const w = await size(); await wait(3000); const w2 = await size();
  ok(`Setări → ${v}: aplicată și rămâne`, !open[0] && open[1] === was && near(w[0], w0[0] / v) && near(w[2], w[0]) && String(w) === String(w2), [open, w, w2]);
}
const z = await size(); await calm("inapoi-normala"); ok("«normală» dă pagina de la început", z[0] === w0[0] && z[1] === 1, z);
/* tiparul la urmă: dialogul Android stă peste aplicație și îi oprește pagina */
const p0 = await pdf("pdf-100"); await scale(130); await wait(1500); const p1 = await pdf("pdf-130");
ok("documentul tipărit e același la text mare", p0 && p1 && shape(p0).pages === shape(p1).pages && Math.abs(p0.length - p1.length) < p0.length * .02, [shape(p0), shape(p1)]);
ok("aplicația nu a căzut", !/FATAL EXCEPTION/.test(adb("logcat", "-d", "-b", "crash").toString()));
if (bad) dump();
process.exit(bad ? 1 : 0);
