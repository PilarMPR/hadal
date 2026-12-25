// Checks Hadal in a real Chrome, no libraries needed. It starts its own server and browser and closes both.
// Usage: node tools/check.mjs [folder for screenshots]
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os"; import { extname, join, normalize } from "node:path";
const OUT = process.argv[2]; if (OUT) mkdirSync(OUT, { recursive: true });
let pass = 0, fail = 0; const ok = (name, c, info = "") => { c ? pass++ : fail++; if (!c || !/^judge/.test(name)) console.log((c ? "PASS " : "FAIL ") + name + (info ? "  -> " + info : "")); };
const sleep = ms => new Promise(r => setTimeout(r, ms));

const TYPE = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".png": "image/png", ".woff2": "font/woff2", ".webmanifest": "application/manifest+json" };
const web = createServer((q, r) => { const p = normalize(decodeURIComponent(q.url.split("?")[0])).replace(/^[\\/]+/, "") || "index.html"; if (p.includes("..") || !existsSync(p)) { r.writeHead(404); return r.end(); } r.writeHead(200, { "Content-Type": TYPE[extname(p)] || "text/plain" }); r.end(readFileSync(p)); });
await new Promise(r => web.listen(0, "127.0.0.1", r)); const BASE = `http://127.0.0.1:${web.address().port}/`;
const exe = [process.env.ProgramFiles, process.env["ProgramFiles(x86)"], process.env.LOCALAPPDATA].map(d => d && join(d, "Google/Chrome/Application/chrome.exe")).find(p => p && existsSync(p));
const prof = mkdtempSync(join(tmpdir(), "hadal-check-")), chrome = spawn(exe, ["--headless=new", "--remote-debugging-port=0", "--user-data-dir=" + prof, "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
const url = await new Promise((r, j) => { let s = ""; chrome.stderr.on("data", d => { s += d; const k = s.match(/ws:\/\/\S+/); if (k) r(k[0]); }); setTimeout(() => j(Error("Chrome did not start")), 15000); });
const ws = new WebSocket(url); await new Promise(r => ws.onopen = r);
let id = 0; const wait = {}, errors = [], hosts = new Set();
ws.onmessage = e => { const d = JSON.parse(e.data); if (d.id) { wait[d.id]?.(d); delete wait[d.id]; }
  if (d.method === "Runtime.exceptionThrown") errors.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text);
  if (d.method === "Log.entryAdded" && d.params.entry.level === "error") errors.push(d.params.entry.text);
  if (d.method === "Network.requestWillBeSent") hosts.add(new URL(d.params.request.url).host); };
const cmd = (method, params = {}, sessionId) => new Promise((r, j) => { const i = ++id; wait[i] = d => d.error ? j(Error(method + " " + d.error.message)) : r(d.result); ws.send(JSON.stringify({ id: i, method, params, ...(sessionId ? { sessionId } : {}) })); });
async function page(w, h) {
  const { targetId } = await cmd("Target.createTarget", { url: "about:blank" }), { sessionId: s } = await cmd("Target.attachToTarget", { targetId, flatten: true });
  for (const d of ["Runtime", "Log", "Page", "Network"]) await cmd(d + ".enable", {}, s);
  await cmd("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: w < 600 }, s); await cmd("Emulation.setFocusEmulationEnabled", { enabled: true }, s);
  const p = { ev: async x => { const r = await cmd("Runtime.evaluate", { expression: x, awaitPromise: true, returnByValue: true, userGesture: true }, s); if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description); return r.result.value; },
    shot: async n => { if (!OUT) return; await sleep(500); const r = await cmd("Page.captureScreenshot", { format: "png" }, s); writeFileSync(join(OUT, n + ".png"), Buffer.from(r.data, "base64")); }, size: (w, h) => cmd("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: w < 600 }, s) };
  await cmd("Page.navigate", { url: BASE }, s); for (let i = 0; i < 60 && !(await p.ev("typeof DATA!=='undefined'&&DATA.length>0&&phase==='home'").catch(() => 0)); i++) await sleep(150); return p;
}
// Plays answers of a chosen tier through the real form
const HELP = `window.useTier=n=>{const a=P.a.find(x=>x[2]===n&&!x[6]&&!R.log.some(l=>l.n===x[0])&&judge(x[0],P)===x);if(!a)return null;document.querySelector("#a").value=a[0];document.querySelector("form.ans").requestSubmit();return a[0]};
window.click=a=>{const b=document.querySelector('#in [data-a="'+a+'"]');if(!b)throw Error("no button "+a);b.click()};window.txt=()=>document.querySelector("#in").innerText;window.wait=()=>{askedAt=-1e9;okAt=0};window.nap=ms=>new Promise(r=>setTimeout(r,ms));
window.playTier=async n=>{for(let k=0;k<30;k++){const r=useTier(n);if(r)return r;R.turn++;deal();ask()}throw Error("no tier "+n)}`;
try {
  const A = await page(390, 844), B = await page(390, 844); for (const p of [A, B]) { await p.ev(HELP); await p.ev(`S.lang="en";home()`); }

  async function data() {
    const d = JSON.parse(await A.ev(`(()=>{const bad=[],lop=[];let same=0;for(const q of DATA){if(!q.id||q.q.length!==2||!CATS[q.c]||q.a.length<12)bad.push(q.id);for(const a of q.a)if(!a[0]||!a[1]||!(a[2]>=1&&a[2]<=6)||norm(a[0])==="")bad.push(q.id+":"+a[0]);const n=[1,2,3,4,5,6].map(t=>q.a.filter(a=>a[2]===t).length);if(!n[0]||(q.a[0][4]?!n[5]:!(n[3]+n[4]+n[2])))lop.push(q.id+" "+n);const miss=q.a.filter(a=>!judge(a[0],q)||!judge(a[1],q)).length;same+=miss}return JSON.stringify({n:DATA.length,ids:new Set(DATA.map(q=>q.id)).size,bad,lop,same})})()`));
    ok("every question is complete, with 12+ answers", !d.bad.length && d.ids === d.n, `${d.n} questions ${d.bad.slice(0, 6)}`); ok("every question has basic and very rare answers", !d.lop.length, d.lop.slice(0, 5).join(" / ")); ok("every listed answer is accepted when typed", d.same === 0, d.same + " refused");
    const list = readFileSync("tools/answers.txt", "utf8").split("\n").filter(l => l.trim() && l[0] !== "#").map(l => l.split("|").map(s => s.trim()));
    const res = JSON.parse(await A.ev(`JSON.stringify(${JSON.stringify(list)}.map(([q,typed])=>{const p=DATA.find(d=>d.id===q);if(!p)return "NO QUESTION";const a=judge(typed,p);return a?a[0]+" t"+a[2]:"rejected"}))`)); let good = 0;
    list.forEach(([q, typed, want], i) => { const r = res[i], hit = want === "no" ? r === "rejected" : want.split("/").includes(r.replace(/ t\d$/, "")); if (hit) good++; ok(`judge ${q}: ${typed}`, hit, `${r}, wanted ${want}`); }); console.log(`     ${good}/${list.length} typed answers judged correctly`);
  }
  async function rules() {
    await B.ev(`click("dive")`); ok("a dive starts with a 25 s clock and 3 skips", await B.ev(`phase==="ask"&&R.sk===3&&Math.abs(R.end-Date.now()-25000)<900`)); await B.shot("ask-phone");
    const wrong = await B.ev(`(()=>{const d=R.d;document.querySelector("#a").value="zzqxv";document.querySelector("form.ans").requestSubmit();return R.d===d&&R.b===0&&phase==="ask"&&txt().includes("No penalty")})()`); ok("an answer off the list costs nothing", wrong);
    const s = JSON.parse(await B.ev(`(()=>{const o=[];wait();click("skip");click("skip");o.push(R.sk,R.d);for(let i=0;i<2;i++){const id=P.id;wait();click("skip");o.push(R.d,P.id!==id)}return JSON.stringify([...o,document.querySelector('[data-a=skip]').disabled,R.sk])})()`)); ok("a double tap can't waste a skip; 3 skips, 100 m back each, then no more", s.join() === "2,-100,-200,true,-300,true,true,0", s.join()); await sleep(1500); await B.shot("above-surface");
    const g = JSON.parse(await B.ev(`(async()=>{const o=[];for(const n of [6,4,2]){const d=R.d;await playTier(n);o.push(R.d-d);if(n===6)window.__r=1;await nap(420);if(n!==6)click("next");else{await nap(1500);}if(n===6)break}return JSON.stringify(o)})()`)); ok("a Hadal answer sinks you 1,000 m", g[0] === 1000, g.join()); await B.shot("result-phone");
    const tm = JSON.parse(await B.ev(`(async()=>{click("next");R.end=Date.now()-1;await nap(200);const a=[phase,R.o,!!S.run,txt().includes("spare tank")];await nap(400);click("next");await nap(50);const b=phase;R.end=Date.now()-1;await nap(200);const c=[R.o,S.run,!!document.querySelector('[data-a=finish]')];await nap(400);click("finish");return JSON.stringify([a,b,c,phase,txt().includes("ran out of time twice")])})()`)); ok("the 1st timeout is forgiven, the 2nd ends the dive", JSON.stringify(tm) === JSON.stringify([["result", 1, true, true], "ask", [2, null, true], "over", true]), JSON.stringify(tm));
    const bs = JSON.parse(await B.ev(`(async()=>{click("dive");const o=[];for(let i=0;i<3;i++){await playTier(1);o.push(R.b,!!document.querySelector('[data-a=finish]'));await nap(420);if(i<2)click("next")}click("finish");return JSON.stringify([...o,phase,R.d,txt().includes("Three basic")])})()`)); ok("the 3rd basic answer ends the dive", bs.join() === "1,false,2,false,3,true,over,300,true", bs.join()); await B.shot("over-phone");
    const lg = await B.ev(`(async()=>{click("dive");for(let i=0;i<40;i++){await playTier(3+i%4);okAt=0;click("next")}const r=[phase,R.log.length,new Set(R.used).size,R.used.length].join();click("quit");click("quit");await nap(450);click("quit");click("quit");const still=phase;await nap(450);click("quit");return still==="ask"&&phase==="over"?r:"quit broken"})()`); ok("40 good answers in a row and the dive goes on, no repeated question", /^ask,40,(\d+),\1$/.test(lg), lg);
    const rs = await B.ev(`(async()=>{click("home");click("dive");const id=P.id;home();const has=!!document.querySelector('[data-a=resume]');click("resume");const same=P.id===id&&phase==="ask";S.run.end=Date.now()-5000;home();click("resume");await nap(200);return [has,same,phase,R.o].join()})()`); ok("leaving and resuming doesn't stop the clock", rs === "true,true,result,1", rs);
    const bk = await B.ev(`(async()=>{S.board=[];S.run=null;home();click("dive");for(let i=0;i<3;i++){await playTier(1);if(i<2){wait();click("next")}}const n=S.board.length,saved=JSON.parse(localStorage.hadal1).board.length;home();click("dive");await playTier(6);home();click("dive");return [n,saved,S.board.length,S.board[0].d].join()})()`); ok("a finished or replaced dive is always saved", bk === "1,1,2,1000", bk);
    const ty = await B.ev(`(()=>{R.log=[];R.b=0;R.d=0;P=DATA.find(q=>q.id==="hS30");ask();const go=v=>{document.querySelector("#a").value=v;document.querySelector("form.ans").requestSubmit()};go("Californa");const a=[phase,R.b,txt().includes("Did you mean")];go("Californa");return [...a,phase,R.b].join()})()`); ok("a typo that would cost a life asks first", ty === "ask,0,true,result,1", ty);
    const lr = await B.ev(`(async()=>{await nap(100);const a=document.querySelector("#live").textContent;home();click("how");return a.includes("Basic")&&document.activeElement.tagName==="H2"})()`); ok("screen readers hear the result, focus follows the screen", lr);
    await B.ev(`S.lang="es";home()`); await B.shot("home-es"); ok("Spanish screens", await B.ev(`(()=>{click("dive");const r=txt().includes(P.q[1]);home();click("how");const h=txt().includes("Cómo funciona");click("home");click("about");const a=txt().includes("Krillion");click("home");click("board");const b=txt().includes("Mejores inmersiones");click("home");return r&&h&&a&&b})()`));
    const lp = JSON.parse(await B.ev(`(async()=>{const on=[];for(const l of ['en','es']){S.lang=l;home();on.push(!!document.querySelector('.links a[href="legal.html#'+l+'"]'));click('about');on.push(!!document.querySelector('#in a[href="legal.html#'+l+'"]'));click('home')}const d=new DOMParser().parseFromString(await(await fetch('legal.html')).text(),'text/html');return JSON.stringify([on.every(Boolean),['notice','privacy','storage','terms','aviso','privacidad','cookies','condiciones'].every(i=>d.getElementById(i)),[...d.querySelectorAll('a[href^="#"]')].every(a=>d.getElementById(a.hash.slice(1))),d.body.textContent.includes(KEY),!d.querySelector('script')])})()`)); ok("legal page: linked in both languages, all sections, names the storage key", lp.every(Boolean), lp.join());
    await B.ev(`S.lang="en";home()`); await B.shot("home-phone"); await B.size(1280, 800); await B.shot("home-desktop"); await B.ev(`click("dive")`); await B.shot("ask-desktop"); await B.ev(`R.d=goal=sub=7200;0`); await sleep(400); await B.shot("deep-desktop"); await B.size(740, 360); await B.shot("landscape");
    ok("nothing overflows sideways", await B.ev(`document.querySelector("#panel").scrollWidth<=innerWidth`));
  }
  await Promise.all([data(), rules()]);
  ok("no errors in the console", !errors.length, errors.slice(0, 3).join(" | ")); ok("the game talks to no other site", [...hosts].every(h => h === "" || h === new URL(BASE).host), [...hosts].join());
} catch (e) { fail++; console.log("FAIL the check stopped: " + e.stack); }
console.log(`\n${pass} passed, ${fail} failed`);
await cmd("Browser.close").catch(() => {}); await Promise.race([new Promise(r => chrome.once("exit", r)), sleep(4000)]); web.close(); try { rmSync(prof, { recursive: true, force: true, maxRetries: 5 }); } catch (e) {}
process.exit(fail ? 1 : 0);
