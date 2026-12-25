"use strict";
/* ==== TUNE ME ==== */
const TIME = 25;                              // seconds per question
const POINTS = [0, 10, 15, 30, 60, 85, 100];  // points per tier: basic, shallow, twilight, midnight, abyssal, hadal
const METRES = 10;                            // metres per point
const MAX_BASICS = 3;                         // the 3rd basic answer ends the dive
const MAX_TIMEOUTS = 2;                       // the 2nd time the clock runs out ends the dive
const SKIPS = 3, SKIP_COST = 100;             // skips per dive, and the metres each one sends you back up
const WIKI_SHARE = .72;                       // chance of a big open list instead of a short closed one

/* ==== TEXT ==== */
const T = { en: {
  tag: "Name something nobody else would. The rarer the answer, the deeper you sink.", dive: "Dive", resume: "Resume dive", board: "Best dives", how: "How it works", about: "About and privacy", legal: "Legal, privacy and terms", soundOn: "Sound: on", soundOff: "Sound: off",
  best: d => `Your deepest dive: ${d}`, tiers: ["", "Basic", "Shallow", "Twilight", "Midnight", "Abyssal", "Hadal"],
  ph: "Type any answer that fits", send: "Send", skip: n => `Skip, −${SKIP_COST} m (${n} left)`, quit: "End dive",
  no: a => `“${a}” isn’t on our list. No penalty, try another.`, said: a => `You’ve already used ${a} on this dive.`, cheeky: "Nice try. That’s just the question again.",
  mean: a => `Did you mean ${a}? It’s a basic answer. Send again to use it.`, quit2: "Tap again to end", skipped: `Skipped. You float up ${SKIP_COST} m.`, next: "Next question", see: "See your dive", more: "You could have said", readers: n => n < 1 ? "Almost nobody reads about it." : `About ${n.toLocaleString("en")} ${n === 1 ? "person reads" : "people read"} about it every day.`, read: "Read about it",
  basicLeft: n => n === 1 ? "One more basic answer ends the dive." : `Basic answer. ${n} more and the dive is over.`, timeT: "Out of air", time1: "That was your spare tank. Run out of time again and the dive is over.", time2: "Second time. That’s all the air you had.",
  over: "Dive over", overB: "Three basic answers. The sub is too light to sink any further.", overT: "You ran out of time twice.", overQ: "You came back up.", newBest: "New personal best!", short: d => `${d} short of your best.`, rarest: "Rarest find", again: "Dive again", home: "Home", share: "Copy result", copied: "Copied. Paste it to a friend.", copyThis: "Copy this:", shareT: (d, r) => `Hadal: I sank to ${d}${r ? ` thanks to “${r}”` : ""}.`,
  none: "No dives yet. The sea is waiting.", back: "Back", clear: "Erase everything", clear2: "Tap again to erase", answers: n => `${n} ${n === 1 ? "answer" : "answers"}`, passed: n => `Reached ${n}`, nextL: (n, d) => `${n} at ${d}`,
  hudB: n => `Basic answers: ${n} of ${MAX_BASICS}`, hudT: n => `Times out of time: ${n} of ${MAX_TIMEOUTS}`, loading: "Filling the ballast tanks…", loadErr: "The question list didn’t load. Check your connection and reload the page.",
  hP: [`Each question has loads of right answers and ${TIME} seconds on the clock. Say one nobody else would think of.`, "Rarer answers sink you deeper, from 100 m for a basic one to 1,000 m for a Hadal one.", "The dive has no fixed length. It ends on your third basic answer, or the second time you run out of time.", `You have ${SKIPS} skips. Each one sends you back up ${SKIP_COST} m, even above the surface.`, "An answer that isn’t on our list costs nothing. Keep trying until the clock runs out. Small spelling mistakes are fine (get the first letter right), and English and Spanish names both count.", "The clock keeps running if you leave the page."],
  hR: "Rarity is worked out in advance, question by question, from how many people read the English Wikipedia article and how many languages it exists in. Towns without an article count are ranked by population, and bands also by how often they’re played. Short lists, like the US states, are ranked by hand.",
  aP: ["Hadal is a free game made for friends and family. No ads, no accounts, no cookies, no tracking.", "<b>Stays on your device:</b> your best dives, language, sound setting and any dive in progress, in this browser’s local storage. Erase them any time from Best dives. The browser also keeps a copy of the game itself, so it works offline.", "<b>Sent anywhere:</b> nothing you type. Answers are checked on your device against a list that comes with the game. The page itself is served by GitHub Pages, which logs your IP address for security. “Read about it” links open Wikidata, which forwards you to Wikipedia.", "The game is provided as it is, with no warranty. The lists come from public data and can have gaps or mistakes.", "Inspired by the daily game Krillion. Not affiliated with it, or with Wikimedia.", "Code: MIT licence. Lists: Wikidata, MusicBrainz, ListenBrainz and the Nobel Prize API (CC0), cities from GeoNames (CC BY 4.0), article readers from Wikipedia. Country lists: world-countries (ODbL). Font: Atkinson Hyperlegible Next (SIL Open Font Licence)."]
}, es: {
  tag: "Di algo que no diría nadie más. Cuanto más rara la respuesta, más te hundes.", dive: "Sumergirse", resume: "Seguir la inmersión", board: "Mejores inmersiones", how: "Cómo funciona", about: "Información y privacidad", legal: "Aviso legal, privacidad y condiciones", soundOn: "Sonido: sí", soundOff: "Sonido: no",
  best: d => `Tu inmersión más profunda: ${d}`, tiers: ["", "Básica", "Superficial", "Crepuscular", "Medianoche", "Abisal", "Hadal"],
  ph: "Escribe algo que encaje", send: "Enviar", skip: n => `Saltar, −${SKIP_COST} m (quedan ${n})`, quit: "Terminar",
  no: a => `«${a}» no está en nuestra lista. No penaliza, prueba otra.`, said: a => `Ya has usado ${a} en esta inmersión.`, cheeky: "Buen intento. Eso es repetir la pregunta.",
  mean: a => `¿Querías decir ${a}? Es una respuesta básica. Envía otra vez para usarla.`, quit2: "Toca otra vez para terminar", skipped: `Pregunta saltada. Subes ${SKIP_COST} m.`, next: "Siguiente pregunta", see: "Ver tu inmersión", more: "Podrías haber dicho", readers: n => n < 1 ? "Casi nadie lee sobre esto." : n === 1 ? "Más o menos 1 persona lee sobre esto al día." : `Unas ${n.toLocaleString("es")} personas leen sobre esto al día.`, read: "Leer más",
  basicLeft: n => n === 1 ? "Otra respuesta básica y se acaba la inmersión." : `Respuesta básica. Con ${n} más se acaba la inmersión.`, timeT: "Sin aire", time1: "Esa era la botella de reserva. Si te quedas sin tiempo otra vez, se acaba la inmersión.", time2: "Segunda vez. No quedaba más aire.",
  over: "Fin de la inmersión", overB: "Tres respuestas básicas. El submarino pesa demasiado poco para seguir bajando.", overT: "Te has quedado sin tiempo dos veces.", overQ: "Has vuelto a la superficie.", newBest: "¡Nuevo récord personal!", short: d => `A ${d} de tu récord.`, rarest: "Tu hallazgo más raro", again: "Otra inmersión", home: "Inicio", share: "Copiar resultado", copied: "Copiado. Pégaselo a alguien.", copyThis: "Copia esto:", shareT: (d, r) => `Hadal: he bajado a ${d}${r ? ` gracias a «${r}»` : ""}.`,
  none: "Todavía no hay inmersiones. El mar te espera.", back: "Volver", clear: "Borrar todo", clear2: "Toca otra vez para borrar", answers: n => `${n} ${n === 1 ? "respuesta" : "respuestas"}`, passed: n => `Has llegado a ${n}`.replace(" a el ", " al "), nextL: (n, d) => `${n}, a ${d}`,
  hudB: n => `Respuestas básicas: ${n} de ${MAX_BASICS}`, hudT: n => `Veces sin tiempo: ${n} de ${MAX_TIMEOUTS}`, loading: "Llenando los tanques de lastre…", loadErr: "No se ha cargado la lista de preguntas. Revisa la conexión y recarga la página.",
  hP: [`Cada pregunta tiene un montón de respuestas correctas y ${TIME} segundos de reloj. Di una que no se le ocurriría a nadie más.`, "Las respuestas raras te hunden más: desde 100 m con una básica hasta 1000 m con una Hadal.", "La inmersión no tiene una duración fija. Se acaba con tu tercera respuesta básica o la segunda vez que te quedas sin tiempo.", `Puedes saltar ${SKIPS} preguntas. Cada salto te sube ${SKIP_COST} m, incluso por encima de la superficie.`, "Si una respuesta no está en nuestra lista, no pasa nada. Sigue probando hasta que se acabe el tiempo. Se aceptan pequeñas faltas de ortografía (con la primera letra bien) y nombres en español y en inglés.", "El reloj sigue corriendo si sales de la página."],
  hR: "La rareza se calcula de antemano, pregunta por pregunta, según cuánta gente lee el artículo de la Wikipedia en inglés y en cuántos idiomas existe. Los pueblos y ciudades sin ese dato van por población, y en los grupos de música cuenta también cuánto se escuchan. Las listas cortas, como los estados de EE. UU., están clasificadas a mano.",
  aP: ["Hadal es un juego gratuito para amigos y familia. Sin anuncios, sin cuentas, sin cookies y sin rastreo.", "<b>Se queda en tu dispositivo:</b> tus mejores inmersiones, el idioma, el sonido y la inmersión a medias, en el almacenamiento local de este navegador. Puedes borrarlo cuando quieras desde Mejores inmersiones. El navegador guarda también una copia del propio juego para que funcione sin conexión.", "<b>Se envía fuera:</b> nada de lo que escribes. Las respuestas se comprueban en tu dispositivo con una lista que viene con el juego. La página la sirve GitHub Pages, que registra tu dirección IP por seguridad. Los enlaces «Leer más» abren Wikidata, que te lleva a Wikipedia.", "El juego se ofrece tal cual, sin garantías. Las listas salen de datos públicos y pueden tener huecos o errores.", "Inspirado en el juego diario Krillion. Sin relación con él ni con Wikimedia.", "Código: licencia MIT. Listas: Wikidata, MusicBrainz, ListenBrainz y la API de los Premios Nobel (CC0), ciudades de GeoNames (CC BY 4.0) y lectores por artículo de Wikipedia. Listas de países: world-countries (ODbL). Tipografía: Atkinson Hyperlegible Next (SIL Open Font Licence)."]
} };
const QUIP = { en: [, ["{a}. The seagulls said that too.", "{a}? A sardine could have told you that.", "Everyone on the beach shouted {a}.", "{a}. You’re still wearing armbands."], ["Clever. About as clever as everyone else.", "That’s the one people pick to sound interesting."], ["Now it’s getting dark.", "Good one. Your ears just popped."], ["The lamp is the only light down here.", "Who even knows that? You do."], ["Strange things live at this depth. You fit in.", "Beautifully unnecessary knowledge."], ["Nobody says that. Nobody.", "Something enormous just nodded at you."]],
  es: [, ["{a}. Eso también lo han dicho las gaviotas.", "¿{a}? Te lo podría haber dicho una sardina.", "Toda la playa ha gritado {a}.", "{a}. Todavía llevas los manguitos."], ["Qué listo. Igual de listo que todo el mundo.", "Es la que se dice para quedar bien."], ["Ya se va la luz.", "Buena. Se te acaban de taponar los oídos."], ["Aquí abajo solo alumbra tu foco.", "¿Quién sabe eso? Tú."], ["A esta profundidad vive gente rara. Encajas.", "Conocimiento preciosamente innecesario."], ["Eso no lo dice nadie. Nadie.", "Algo enorme acaba de asentir."]] };
const CATS = { Nature: "Naturaleza", Food: "Comida", Science: "Ciencia", Geography: "Geografía", People: "Personas", Works: "Obras", Culture: "Cultura", History: "Historia" };
// Real depths, in metres. Past the bottom of the ocean the sub keeps going into the rock.
const MARKS = [[40, "the limit for recreational divers", "el límite del buceo recreativo"], [200, "the twilight zone", "la zona crepuscular"], [1000, "the midnight zone", "la zona de medianoche"], [3800, "the wreck of the Titanic", "los restos del Titanic"], [4000, "the abyssal zone", "la zona abisal"], [6000, "the hadal zone", "la zona hadal"], [8849, "Mount Everest, upside down", "el Everest puesto del revés"], [10935, "Challenger Deep, the bottom of the ocean", "el abismo Challenger, el fondo del océano"], [12262, "the deepest hole ever drilled", "el agujero más profundo jamás perforado"], [35000, "the base of the Earth’s crust", "la base de la corteza terrestre"], [100000, "one hundred kilometres down", "los cien kilómetros"]];

/* ==== STATE ==== */
const KEY = "hadal1", $ = s => document.querySelector(s), esc = s => String(s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
let S = { lang: /^es/i.test(navigator.language || "") ? "es" : "en", mute: false, board: [], run: null };
// Saved data is checked field by field: a damaged save, or one written by another page on this address, must not break the game or put code in it
function tidy(o) {
  const int = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi, str = v => typeof v === "string" && v.length < 200, list = v => Array.isArray(v) ? v : [], out = { ...S }; if (!o || typeof o !== "object") return out;
  if (o.lang === "en" || o.lang === "es") out.lang = o.lang; out.mute = o.mute === true;
  out.board = list(o.board).filter(b => b && int(b.d, -1e4, 1e8) && int(b.a, 0, 1e5) && str(b.n) && str(b.s)).map(b => ({ d: b.d, a: b.a, n: b.n, s: b.s, w: +b.w || 0 })).sort((a, b) => b.d - a.d).slice(0, 20);
  const r = o.run; if (r && int(r.seed, 0, 2 ** 31) && int(r.turn, 0, 1e5) && int(r.d, -1e4, 1e8) && int(r.b, 0, MAX_BASICS - 1) && int(r.o, 0, MAX_TIMEOUTS - 1) && int(r.sk, 0, SKIPS))
    out.run = { seed: r.seed, turn: r.turn, d: r.d, b: r.b, o: r.o, sk: r.sk, used: list(r.used).filter(str), log: list(r.log).filter(l => l && str(l.n) && str(l.s) && int(l.t, 1, 6)).map(l => ({ n: l.n, s: l.s, t: l.t })), pid: str(r.pid) ? r.pid : null, end: Math.min(+r.end || 0, Date.now() + TIME * 1000) };
  return out;
}
try { S = tidy(JSON.parse(localStorage.getItem(KEY))); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const t = () => T[S.lang], L = () => S.lang === "es" ? 1 : 0, m = d => Math.round(d).toLocaleString(S.lang === "es" ? "es-ES" : "en-GB").replace("-", "−") + " m";
let DATA = [], R = null, P = null, phase = "home", okAt = 0;
const pick = a => a[Math.random() * a.length | 0];
const rng = (seed, n) => { let a = (seed ^ Math.imul(n + 1, 0x9E3779B1)) >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let x = Math.imul(a ^ a >>> 15, 1 | a); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; };

/* ==== JUDGE ==== */
// Same clean-up as norm() in tools/build.mjs: keep the two in step.
const norm = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ø/g, "o").replace(/ł/g, "l").replace(/ß/g, "ss").replace(/æ/g, "ae").replace(/œ/g, "oe").replace(/[ðđ]/g, "d").replace(/þ/g, "th").replace(/['’`´ʻʼ.]/g, "").replace(/[^\p{L}\p{N}+#]+/gu, " ").trim();
const lev = (a, b, max) => { if (Math.abs(a.length - b.length) > max) return max + 1; let p = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); if (Math.min(...q) > max) return max + 1; p = q; } return p[b.length]; };
const slack = n => n < 5 ? 0 : n < 9 ? 1 : 2;
const ART = /^(the|an?|el|la|los|las|una?) /;
const forms = x => { const a = new Set([x, x.replace(ART, "")]); for (const y of [...a]) { if (y.length > 3) { a.add(y.replace(/s$/, "")); a.add(y.replace(/es$/, "")); a.add(y.replace(/ies$/, "y")); a.add(y + "s"); } } return [...a]; };
let typo = false;   // true when the last judged answer only matched after forgiving a typo
const digits = s => s.replace(/\D/g, "");
let KNOWN = null;   // well-known names from every question: typing one exactly is never "a typo" of something else
function index(q) { if (q.ix) return q.ix; const ix = new Map(); q.a.forEach(a => [norm(a[0]), norm(a[1])].forEach(k => ix.has(k) || ix.set(k, a))); q.a.forEach(a => a[5] && a[5].split("|").forEach(k => ix.has(k) || ix.set(k, a))); return q.ix = ix; }
function judge(txt, q) {
  const x = norm(txt), ix = index(q); typo = false; if (!x) return null;
  for (const f of forms(x)) if (ix.has(f)) return ix.get(f);
  KNOWN ??= new Set(DATA.flatMap(d => d.a.filter(a => a[2] < 5).flatMap(a => [norm(a[0]), norm(a[1])])));
  if (KNOWN.has(x)) return null;
  let best = null, bd = 9; for (const f of [x, x.replace(ART, "")]) for (const [k, a] of ix) { if (k[0] !== f[0] || digits(k) !== digits(f)) continue; const s = slack(Math.min(k.length, f.length)); if (!s) continue; const d = lev(f, k, s); if (d <= s && (d < bd || d === bd && a[2] < best[2])) { bd = d; best = a; } }
  typo = !!best; return best;
}

/* ==== GAME ==== */
function deal() {
  const r = rng(R.seed, R.turn); let pool = [];
  for (let k = 0; k < 9 && !pool.length; k++) { const wiki = r() < WIKI_SHARE; pool = DATA.filter(q => !/^h[A-Z]/.test(q.id) === wiki && !R.used.includes(q.id)); }
  if (!pool.length) { R.used = R.used.slice(-20); return deal(); }
  P = pool[r() * pool.length | 0]; R.pid = P.id; R.used.push(P.id); R.end = Date.now() + TIME * 1000;
}
let askedAt = 0, maybe = "";
const early = () => performance.now() < askedAt + 400;   // a double tap on the button that was here before
function start() { audio(); if (S.run) bank(S.run); R = { seed: Math.random() * 2 ** 31 | 0, turn: 0, used: [], d: 0, b: 0, o: 0, sk: SKIPS, log: [] }; sub = goal = seen = 0; deal(); ask(); }
function resume() { audio(); R = S.run; sub = goal = R.d; seen = Math.max(0, R.d); if (R.pid) P = DATA.find(q => q.id === R.pid); if (!R.pid || !P) deal(); ask(); }
function ask(note) {
  phase = "ask"; askedAt = performance.now(); maybe = ""; S.run = R; save(); hud();
  render(`<div class="top"><span class="dim sm">${esc(L() ? CATS[P.c] || P.c : P.c)}</span><button class="skip" data-a="skip" ${R.sk ? "" : "disabled"}>${t().skip(R.sk)}</button></div>
  <h2 id="q">${esc(P.q[L()])}</h2><form class="ans"><input class="inp" id="a" aria-labelledby="q" aria-describedby="msg" autocomplete="off" autocorrect="off" autocapitalize="sentences" spellcheck="false" enterkeyhint="send" maxlength="80" placeholder="${t().ph}"><button class="go">${t().send}</button></form>
  <div id="msg" role="status">${note || ""}</div><button class="txt" data-a="quit">${t().quit}</button>`);
  $("#a").focus({ preventScroll: true }); if (note) tell(note);
}
function say(s) { const e = $("#msg"); if (e) e.textContent = s; }
function submit() {
  if (phase !== "ask") return; if (Date.now() >= R.end) return timeout();
  const inp = $("#a"), txt = inp.value.trim(), x = norm(txt); if (!x) return;
  const a = judge(txt, P), again = () => { inp.select(); inp.focus(); beep([200, 150], .09); };
  if (!a) { say((" " + norm(P.q[L()]) + " ").includes(" " + x + " ") ? t().cheeky : t().no(txt)); return again(); }
  if (typo && a[2] === 1 && maybe !== x) { maybe = x; say(t().mean(a[L()])); return again(); }   // never lose a life to a guess about a typo
  if (R.log.some(l => l.q && a[4] ? l.q === a[4] : l.n === a[0])) { say(t().said(a[L()])); return again(); }
  land(a);
}
function land(a) {
  const tier = a[2], gain = POINTS[tier] * METRES; R.d += gain; goal = R.d; R.log.push({ n: a[0], s: a[1], t: tier, q: a[4] });
  let note = ""; if (tier === 1) { R.b++; if (R.b < MAX_BASICS) note = t().basicLeft(MAX_BASICS - R.b); }
  dropSound(tier); const over = R.b >= MAX_BASICS; tell(`${a[L()]}: ${t().tiers[tier]}, +${m(gain)}. ${over ? t().overB : note}`);
  const wiki = a[4] ? `<div class="card"><b>${esc(a[L()])}</b>${a[3] >= 0 ? `<p class="sm">${t().readers(a[3])}</p>` : ""}<a class="sm" href="https://www.wikidata.org/wiki/Special:GoToLinkedPage/${L() ? "es" : "en"}wiki/Q${a[4] | 0}" target="_blank" rel="noopener">${t().read}</a></div>` : P.f ? `<div class="card sm">${esc(P.f[L()])}</div>` : "";
  after(over, `<div class="top"><div class="tier" style="color:var(--t${tier})">${t().tiers[tier]}</div><div class="gain" style="color:var(--t${tier})">+${m(gain)}</div></div>
  <p class="quip">${esc(pick(QUIP[S.lang][tier]).replaceAll("{a}", a[L()]))}</p>${note ? `<p class="warn">${note}</p>` : ""}${wiki}${examples(a, tier)}`, over ? "b" : "");
}
function timeout() {
  R.o++; beep([300, 220, 150], .18); const over = R.o >= MAX_TIMEOUTS; tell(`${t().timeT}. ${over ? t().time2 : t().time1}`);
  after(over, `<div class="tier warn">${t().timeT}</div><p class="quip">${over ? t().time2 : t().time1}</p>${examples(null, 3)}`, over ? "t" : "");
}
// A few answers that would have gone deeper, with their tier
function examples(a, tier) {
  const from = Math.min(6, tier + 1), pool = P.a.filter(x => x !== a && !x[6] && x[2] >= from).slice(0, 160).sort(() => Math.random() - .5).slice(0, 4).sort((x, y) => x[2] - y[2]);
  return pool.length ? `<p class="dim sm" style="margin-top:12px">${t().more}</p><ul class="ex">${pool.map(x => `<li><span>${esc(x[L()])}</span><b style="color:var(--t${x[2]})">${t().tiers[x[2]]}</b></li>`).join("")}</ul>` : "";
}
function after(over, html, why) {
  phase = "result"; okAt = performance.now() + 350; document.activeElement?.blur?.(); R.turn++; R.pid = null; R.why = why; if (over) bank(R); S.run = over ? null : R; save(); hud();
  render(html + `<div class="row"><button class="go" data-a="${over ? "finish" : "next"}">${over ? t().see : t().next}</button></div>`);
  setTimeout(() => $("#in .go")?.focus({ preventScroll: true }), 360);
}
function next() { if (performance.now() < okAt || phase !== "result") return; deal(); ask(); }
function skip() { if (phase !== "ask" || !R.sk || early()) return; if (Date.now() >= R.end) return timeout(); R.sk--; R.d -= SKIP_COST; goal = R.d; R.turn++; beep([330, 440, 587], .08, "sine"); deal(); ask(t().skipped); }
// Puts a dive on the board, once. Done as soon as the dive ends, so closing the page can't lose it.
function bank(r) {
  if (r.done) return; r.done = 1; r.old = S.board[0]?.d ?? null; if (!r.log.length) return; const top = r.log.slice().sort((a, b) => b.t - a.t)[0];
  S.board.push({ d: r.d, a: r.log.length, n: top.n, s: top.s, w: Date.now() }); S.board.sort((a, b) => b.d - a.d); S.board.length = Math.min(20, S.board.length);
}
function finish() {
  if (performance.now() < okAt && phase === "result") return; phase = "over"; bank(R); const old = R.old;
  S.run = null; save(); hud(); const nm = x => L() ? x.s : x.n, nb = R.log.length && (old === null ? R.d > 0 : R.d > old);
  render(`<h2>${t().over}: ${m(R.d)}</h2><p class="dim" style="margin-top:4px">${{ b: t().overB, t: t().overT }[R.why] || t().overQ}</p>
  ${nb || old !== null && old > R.d ? `<p class="quip">${nb ? t().newBest : t().short(m(old - R.d))}</p>` : ""}
  ${R.log.length ? `<ul class="ex log">${R.log.map(l => `<li><span>${esc(nm(l))}</span><b style="color:var(--t${l.t})">${t().tiers[l.t]}</b></li>`).join("")}</ul>` : ""}
  <div class="row"><button data-a="share">${t().share}</button><button class="go" data-a="dive">${t().again}</button></div><div id="msg" role="status" class="info"></div><button class="txt" data-a="home">${t().home}</button>`); land1();
}
async function share() {
  const top = R.log.slice().sort((a, b) => b.t - a.t)[0], text = t().shareT(m(R.d), top && top.t > 2 ? (L() ? top.s : top.n) : "") + "\n" + R.log.map(l => ["", "⬜", "🟩", "🟦", "🟪", "🟧", "🟥"][l.t]).join("") + (location.protocol === "https:" ? "\n" + location.href.split(/[#?]/)[0] : "");
  try { await navigator.clipboard.writeText(text); say(t().copied); } catch (e) { $("#msg").innerHTML = `${t().copyThis}<textarea class="inp" readonly rows="4">${esc(text)}</textarea>`; $("#msg textarea").select(); }
}

/* ==== SCREENS ==== */
function render(h) { $("#in").innerHTML = h; $("#panel").scrollTop = 0; $("#fuse").hidden = phase !== "ask"; document.documentElement.lang = S.lang; }
function tell(s) { const e = $("#live"); e.textContent = ""; setTimeout(() => e.textContent = s, 60); }   // read out by screen readers
const land1 = () => { const h = $("#in h1, #in h2"); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } };   // new screen: move focus to its title
const head = s => `<div class="top"><h2>${s}</h2><button class="txt" data-a="home">${t().back}</button></div>`;
function home() {
  phase = "home"; R = null; sub = goal = seen = 0; $("#pass").classList.remove("on"); hud(); const best = S.board[0];
  render(`<div class="top"><h1>Hadal</h1><div class="lang" role="group" aria-label="Language / Idioma"><button data-l="en" aria-pressed="${!L()}">EN</button><button data-l="es" aria-pressed="${!!L()}">ES</button></div></div>
  <p style="margin-top:8px">${t().tag}</p>${best ? `<p class="dim sm" style="margin-top:6px">${t().best(m(best.d))}</p>` : ""}
  <div class="row">${S.run ? `<button class="go" data-a="resume">${t().resume}</button><button data-a="dive">${t().dive}</button>` : `<button class="go" data-a="dive">${t().dive}</button>`}</div>
  <div class="links"><button class="txt" data-a="how">${t().how}</button><button class="txt" data-a="board">${t().board}</button><button class="txt" data-a="mute">${S.mute ? t().soundOff : t().soundOn}</button><button class="txt" data-a="about">${t().about}</button><a class="txt" href="legal.html#${L() ? "es" : "en"}">${t().legal}</a></div>`);
}
function board() { phase = "board"; render(head(t().board) + (S.board.length ? `<table>${S.board.map((b, i) => `<tr><td>${i + 1}</td><td>${t().answers(b.a)}${b.n ? `<br><span class="dim sm">${t().rarest}: ${esc(L() ? b.s : b.n)}</span>` : ""}</td><td>${m(b.d)}</td></tr>`).join("")}</table>` : `<p style="margin-top:8px">${t().none}</p>`) + `<div class="row"><button class="txt" data-a="clear">${t().clear}</button></div>`); }
function how() { phase = "how"; render(head(t().how) + t().hP.map(p => `<p class="para">${p}</p>`).join("") + `<ul class="ex" style="margin-top:14px">${[1, 2, 3, 4, 5, 6].map(i => `<li><b style="color:var(--t${i})">${t().tiers[i]}</b><span>+${m(POINTS[i] * METRES)}</span></li>`).join("")}</ul><p class="para dim sm">${t().hR}</p>`); }
function about() { phase = "about"; render(head(t().about) + t().aP.map(p => `<p class="para">${p}</p>`).join("") + `<p class="para"><a href="legal.html#${L() ? "es" : "en"}">${t().legal}</a></p>`); }
const pips = (n, max, d) => Array.from({ length: max }, (_, i) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="${i < n ? "#ff7a5c" : "none"}" stroke="${i < n ? "#ff7a5c" : "#9fc4c6"}" stroke-width="2"/></svg>`).join("");
function hud() {
  $("#hud").hidden = !R; if (!R) return;
  $("#lives").innerHTML = `<div title="${t().hudB(R.b)}">${pips(R.b, MAX_BASICS, "M12 3C8 9 6 12 6 15a6 6 0 0 0 12 0c0-3-2-6-6-12z")}<span class="sr">${t().hudB(R.b)}</span></div><div title="${t().hudT(R.o)}">${pips(R.o, MAX_TIMEOUTS, "M7 3h10v3l-4 6 4 6v3H7v-3l4-6-4-6z")}<span class="sr">${t().hudT(R.o)}</span></div>`;
}
let armed = 0;
// Two taps, at least 400 ms apart, for anything that can't be undone
function sure(b, label) { if (armed && performance.now() - armed > 400) { armed = 0; return true; } if (!armed) { armed = performance.now(); b.textContent = label; } return false; }
const ACT = { dive: start, resume, home, board, how, about, next, finish, skip, share, quit(b) { if (early()) return; if (!sure(b, t().quit2)) return; R.why = "q"; okAt = 0; finish(); }, mute() { S.mute = !S.mute; save(); home(); $('[data-a="mute"]').focus(); }, clear(b) { if (!sure(b, t().clear2)) return; S = { lang: S.lang, mute: false, board: [], run: null }; try { localStorage.removeItem(KEY); } catch (e) {} board(); } };
document.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.l) { S.lang = b.dataset.l; save(); home(); return $(`[data-l="${S.lang}"]`).focus(); } const a = b.dataset.a; if (!a) return; if (a !== "clear" && a !== "quit") armed = 0; ACT[a]?.(b); if (/^(home|board|how|about)$/.test(a)) land1(); });
document.addEventListener("submit", e => { e.preventDefault(); submit(); });

/* ==== SOUND ==== */
let ac; function audio() { if (S.mute) return; try { ac = ac || new (window.AudioContext || webkitAudioContext)(); ac.resume(); } catch (e) {} }
function beep(ns, d = .1, type = "triangle", vol = .11) { if (S.mute || !ac) return; ns.forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + i * d; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(vol, s); g.gain.exponentialRampToValueAtTime(.001, s + d * 1.9); o.connect(g).connect(ac.destination); o.start(s); o.stop(s + d * 2); }); }
const dropSound = k => k === 1 ? beep([196, 185, 175], .15, "sawtooth", .04) : beep([784, 659, 523, 392, 330, 262, 196].slice(0, k + 1), .1, "sine", .13);

/* ==== OCEAN ==== */
const cv = $("#c"), X = cv.getContext("2d"), still = matchMedia("(prefers-reduced-motion:reduce)").matches; let W = 0, H = 0, sub = 0, goal = 0, seen = 0, tick = 0, bubbles = [];
const PX = .16;   // canvas pixels per metre
const h1 = n => { let x = Math.imul(n ^ 0x5bd1e995, 0x27d4eb2d); x ^= x >>> 15; x = Math.imul(x, 0x85ebca6b); return ((x ^ x >>> 13) >>> 0) / 4294967296; };
const WATER = [[-600, [146, 206, 214]], [-1, [196, 228, 214]], [0, [46, 158, 170]], [200, [20, 110, 134]], [1000, [10, 58, 84]], [4000, [6, 26, 46]], [6000, [5, 14, 28]], [10900, [4, 8, 16]], [11000, [46, 26, 24]], [35000, [92, 34, 20]], [100000, [150, 54, 18]]];
function water(d) { let i = 1; while (i < WATER.length - 1 && d > WATER[i][0]) i++; const [a, p] = WATER[i - 1], [b, q] = WATER[i], k = Math.max(0, Math.min(1, (d - a) / (b - a))); return p.map((v, j) => v + (q[j] - v) * k); }
function subArt(x, y) {
  const f = (c, a, b, w, h) => { X.fillStyle = c; X.fillRect(x + a, y + b, w, h); };
  f("#c9962e", -9, -5, 18, 11); f("#c9962e", -11, -3, 22, 7); f("#ffd76a", -9, -5, 18, 3); f("#ffd76a", -11, -3, 22, 2); f("#8f6618", -9, 4, 18, 2); f("#c9962e", -3, -9, 7, 4); f("#ffd76a", -3, -9, 7, 1); f("#3d5a66", 2, -13, 1, 4); f("#3d5a66", 2, -13, 4, 1);
  f("#24404c", 2, -3, 7, 6); f("#a8ecec", 3, -2, 5, 4); f("#ffffff", 4, -2, 2, 1); f("#24404c", -6, -1, 3, 3); f("#a8ecec", -5, 0, 1, 1); f("#6d4c10", -14, -1, 3, 2); const s = (tick * 14 | 0) % 2 ? 3 : 1; f("#e8f4ee", -15, -s, 1, s * 2 + 1); f("#ff7a5c", -11, 6, 5, 2); f("#ff7a5c", 5, 6, 5, 2);
}
function fish(x, y, dir, c, s) { X.fillStyle = c; const b = (a, v, w, h) => X.fillRect(dir > 0 ? x + a * s : x - (a + w) * s, y + v * s, w * s, h * s); b(-2, -1, 4, 3); b(2, 0, 1, 1); b(-3, 0, 1, 1); b(-4, -1, 1, 3); b(-1, -2, 2, 1); X.fillStyle = "#04141c"; b(1, 0, 1, 1); }
function jelly(x, y, c) { X.fillStyle = c; X.fillRect(x - 3, y - 3, 7, 1); X.fillRect(x - 4, y - 2, 9, 3); for (let i = -3; i <= 3; i += 2) for (let k = 0; k < 7; k++) if ((k + i + (tick * 3 | 0)) % 3) X.fillRect(x + i + Math.round(Math.sin(tick * 2 + k * .7 + i)), y + 1 + k, 1, 1); }
function resize() { const r = $("#sea").getBoundingClientRect(), z = r.width > 900 ? 4 : 3; W = Math.max(60, Math.ceil(r.width / z)); H = Math.max(30, Math.ceil(r.height / z)); cv.width = W; cv.height = H; }
new ResizeObserver(resize).observe($("#sea"));
function draw(dt) {
  tick += still ? 0 : dt; const gap = goal - sub, step = still || Math.abs(gap) < 1 ? gap : gap * Math.min(1, dt * 1.9) + Math.sign(gap) * Math.min(Math.abs(gap), dt * 12); sub += step;
  const sx = Math.round(W * (R ? .42 : .68)), sy = Math.round(H * .5 + Math.sin(tick * 1.4) * 1.5), top = sub * PX - H * .5;   // top = world pixel at the top of the canvas
  for (let y = 0; y < H; y += 3) { const c = water((top + y) / PX); X.fillStyle = `rgb(${c.map(v => v | 0)})`; X.fillRect(0, y, W, 3); }
  const surf = Math.round(-top);
  if (surf > -4 && surf < H + 4) { X.fillStyle = "#e8f4ee"; for (let x = 0; x < W; x++) X.fillRect(x, surf + Math.round(Math.sin(x * .13 + tick * 1.6) * 1.4), 1, 1); X.fillStyle = "#fff3cf"; if (surf > 24) { X.beginPath(); X.arc(W * .16, surf - 34, 7, 0, 7); X.fill(); } }
  if (sub < 1100) for (let i = 0; i < 5; i++) { const a = Math.max(0, .1 - sub / 11000) * (1 + .4 * Math.sin(tick * .6 + i * 2)); X.fillStyle = `rgba(255,255,255,${a})`; const x0 = W * (i * .23 - .05) + Math.sin(tick * .2 + i) * 6, y0 = Math.max(0, surf); if (y0 < H) { X.beginPath(); X.moveTo(x0, y0); X.lineTo(x0 + 12, y0); X.lineTo(x0 + 40 + H * .3, H); X.lineTo(x0 + 8 + H * .3, H); X.fill(); } }
  // marine snow, or sparks of rock once past the sea floor
  const n = W * H / 300 | 0; for (let i = 0; i < n; i++) { const f = .5 + h1(i * 3) * .5, u = H + 10; let y = (h1(i * 57) * u - top * f + tick * 2 * f) % u; if (y < 0) y += u; if (y < surf) continue; X.fillStyle = sub > 10935 ? "rgba(255,150,80,.35)" : `rgba(232,244,238,${.12 + h1(i) * .3})`; X.fillRect((h1(i * 31) * W + Math.sin(tick * .4 + i) * 2) | 0, y | 0, 1, 1); }
  // sea life, placed by depth: fish near the top, jellyfish and glowing things below
  const a0 = Math.max(1, Math.floor((top - 12) / 34)), a1 = Math.ceil((top + H + 12) / 34); for (let i = a0; i <= a1; i++) { const d = i * 34 / PX; if (d > 10800 || h1(i * 9) < .18) continue; const y = Math.round(i * 34 - top), dir = h1(i * 5) < .5 ? -1 : 1, u = W + 40; let x = (h1(i * 13) * u + dir * tick * (3 + h1(i) * 7)) % u; if (x < 0) x += u; x = x - 20 | 0;
    if (d < 900) for (let k = 0; k < 4; k++) fish(x + k * 11, y + (k % 2 ? 5 : -3) + h1(i * 7 + k) * 3 | 0, dir, ["#ff9a7a", "#ffd76a", "#d5f0e4"][i % 3], 1); else if (h1(i * 21) < .5) jelly(x, y, ["#c59be0", "#7fd6d8", "#ff9a7a"][i % 3]); else { fish(x, y, dir, d > 4000 ? "#1d3a4d" : "#2f6a80", 2); X.fillStyle = "#c8ffd9"; X.fillRect(x + dir * 9, y - 5 + Math.round(Math.sin(tick * 3 + i)), 2, 2); X.fillStyle = "#4d8f8f"; X.fillRect(Math.min(x + dir * 5, x + dir * 9), y - 5, 4, 1); } }
  const floor = Math.round(10935 * PX - top); if (floor < H + 6) { for (let x = 0; x < W; x++) { const y = floor + 9 + Math.round(h1(x >> 2) * 3 + Math.sin(x * .09) * 3); X.fillStyle = "#5a4438"; X.fillRect(x, y, 1, 3); } }
  if (R && S.board[0]) { const y = Math.round(S.board[0].d * PX - top); if (y > 0 && y < H) { X.fillStyle = "#ffd76a"; for (let x = 0; x < W; x += 6) X.fillRect(x, y, 3, 1); } }
  if (sub > 500) { const g = X.createLinearGradient(sx + 10, 0, sx + 75, 0), a = Math.min(.42, sub / 6000); g.addColorStop(0, `rgba(255,232,160,${a})`); g.addColorStop(1, "rgba(255,232,160,0)"); X.fillStyle = g; X.beginPath(); X.moveTo(sx + 10, sy); X.lineTo(sx + 75, sy - 16); X.lineTo(sx + 75, sy + 24); X.fill(); }
  if (step > .4 && !still && bubbles.length < 60) bubbles.push({ x: sx - 8 + Math.random() * 16, y: sy - 8, l: .5 + Math.random() }); bubbles = bubbles.filter(b => (b.l -= dt) > 0); X.fillStyle = "#d5f0e4"; for (const b of bubbles) { b.y -= dt * (22 + step * 9); X.fillRect(b.x | 0, b.y | 0, b.l > .7 ? 2 : 1, b.l > .7 ? 2 : 1); }
  subArt(sx, sy);
  if (R) {
    $("#depth").textContent = m(sub); const nx = MARKS.find(k => k[0] > sub + 1); $("#next").textContent = nx ? t().nextL(nx[1 + L()], m(nx[0])) : "";
    if (sub > seen) { const k = MARKS.filter(k => k[0] > seen && k[0] <= sub).pop(); seen = sub; if (k) { const e = $("#pass"); e.textContent = t().passed(k[1 + L()]); e.classList.add("on"); clearTimeout(draw.k); draw.k = setTimeout(() => e.classList.remove("on"), 2800); } }
  }
}
let last = performance.now(), sec = 0;
function loop(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  if (phase === "ask") { const left = (R.end - Date.now()) / 1000, f = $("#fuse"); f.firstElementChild.style.transform = `scaleX(${Math.max(0, Math.min(1, left / TIME))})`; f.classList.toggle("low", left < 7); const c = Math.ceil(left); if (c !== sec) { sec = c; $("#clock").textContent = Math.max(0, c); if (c > 0 && c <= 5) beep([660], .05, "square", .03); } if (left <= 0) timeout(); }
  draw(dt); requestAnimationFrame(loop);
}

// iPhones slide the keyboard over the page: keep the game inside the part you can see
if (window.visualViewport) { const fit = () => { const v = visualViewport, a = $("#app"); if (v.scale > 1.05) return; a.style.height = v.height + "px"; a.style.top = v.offsetTop + "px"; }; visualViewport.addEventListener("resize", fit); visualViewport.addEventListener("scroll", fit); }

/* ==== START ==== */
resize(); render(`<h1>Hadal</h1><p style="margin-top:8px">${t().loading}</p>`); requestAnimationFrame(loop);
const ready = fetch("data.json").then(r => { if (!r.ok) throw Error(r.status); return r.json(); }).then(d => { DATA = d; home(); }).catch(() => render(`<h1>Hadal</h1><p class="warn" style="margin-top:8px">${t().loadErr}</p>`));
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
