// Turns the raw lists in .cache/ and the hand-made lists into data.json, the only file the game reads answers from.
// Usage: node tools/build.mjs
// data.json: [{id, c: category, q: [English, Spanish], f?: [fact en, fact es], a: [[en, es, tier 1-6, readers per day or -1, Wikidata number or 0, other spellings], ...]}]
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { TOPICS } from "./topics.mjs";
import { FIX, MUST, NOT, TRIM } from "./fixes.mjs";

const read = f => JSON.parse(readFileSync(f, "utf8"));
export const norm = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ø/g, "o").replace(/ł/g, "l").replace(/ß/g, "ss").replace(/æ/g, "ae").replace(/œ/g, "oe").replace(/[ðđ]/g, "d").replace(/þ/g, "th").replace(/['’`´ʻʼ.]/g, "").replace(/[^\p{L}\p{N}+#]+/gu, " ").trim();
const latin = s => /^[\p{Script=Latin}\p{N}\p{P}\p{S}\p{Zs}\p{M}]+$/u.test(s);
const bare = s => s.replace(/\s*\(.*?\)\s*$/, "").trim();
const cap = s => s[0].toUpperCase() + s.slice(1);
const V = existsSync(".cache/_views.json") ? read(".cache/_views.json") : {};

// Words that must appear in Wikidata's one-line description for a person to be ranked and shown as an example.
// Anyone else on the list (George W. Bush also paints) is still accepted when typed.
const JOB = { painter: /paint|artist/, painter_es: /paint|artist/, writer_es: /writ|poet|novel|playwright|author|dramat|essay/, actor_es: /act(or|ress)/, singer_es: /sing|musician|tenor|soprano|rapper/, novelist: /novel|writ|author/, poet: /poet/, composer: /compos|pianist/, physicist: /physic|scientist|astronom/, mathematician: /mathemat|geomet|scientist|physicist/, philosopher: /philos|thinker/, astronaut: /astronaut|cosmonaut|space|pilot/, director: /direct|filmmaker/, f1: /rac|driver|formula|motor/, tennis: /tennis/, chessplayer: /chess/, footballer: /football|soccer/, rapper: /rap|hip/, museum: /museum|galler|collection/, architect: /architect/, explorer: /explor|navigat|conquist|travel|sail/ };
const SPAIN = /spanish|spain|catalan|basque|galicia|valencia|castil|andalu|canar|astur|mallorc|aragon|navarr/;
const PEOPLE = new Set([...Object.keys(JOB).filter(k => k !== "museum"), "peace", "nobel_lit"]);
const TAXA = new Set("mammal bird reptile amphibian fish insect shark snake dinosaur primate".split(" "));
const QUAL = /\s(com[uú]n|dom[eé]stic[oa]|europe[oa]|euroasi[aá]tic[oa]|occidental)$/i, QUALE = /^(common|domestic|european|eurasian|western|house)\s/i;

// "Thames" for River Thames, "Waterloo" for Battle of Waterloo, "Baikal" for Lago Baikal
const PRE = /^(the|lake|mount|river|battle of|siege of|gulf of|sea of|isle of|treaty of|lago|laguna|monte|r[ií]o|mar|isla|volc[aá]n|batalla|sitio|asedio|guerra|castillo|alc[aá]zar|puente|desierto|parque nacional|museo|teorema|catedral|imperio|golfo|constelaci[oó]n|queso|gato|perro|hueso|salsa)( (de los|de las|de la|del|de|the))? (?=\S{3})/i;
const POST = / (river|lake|bridge|castle|desert|national park|sea|islands?|cheese|cat|dog|museum|theorem|empire|airlines|airways|war|sauce|syndrome|disease|dynasty|mountains?|gulf|canal|volcano|building|tower|bone)$/i;
/* Tiers. Items are sorted from most to least familiar and cut on a curve: a few basics, then each band bigger than the last. */
function rank(items) {
  const n = items.length, b = Math.max(1, Math.min(15, n * .12)), cut = [0, 1, 2, 3, 4].map(k => b * (n / b) ** (k / 5));
  items.sort((x, y) => y.fam - x.fam).forEach((x, i) => { x.t = 1; while (x.t < 6 && i + 1 > Math.round(cut[x.t - 1])) x.t++; });
}
// Latin names count, but make poor examples of what you could have said
const dull = (x, t) => TAXA.has(t.id) && t.id !== "dinosaur" && x.t > 2 && /(idae|inae|formes|oidea|[a-z]{3}(us|is|ae|um|es|ops|ia|ys|ura|odon))$/.test(x.en) && !/tortoise|octopus|walrus|hippopotamus|platypus/i.test(x.en);
function fromWikidata(t) {
  const raw = read(`.cache/${t.id}.json`), extra = `.cache/${t.id}.common.json`;
  if (existsSync(extra)) { const has = new Set(raw.map(x => x.q)); raw.push(...read(extra).filter(x => !has.has(x.q) && (!MUST[t.id + ".common"] || MUST[t.id + ".common"].test((x.d + " " + x.title).toLowerCase())))); }
  if (t.id === "reptile") { const birds = new Set(["bird", "bird.common", "dinosaur"].flatMap(k => existsSync(`.cache/${k}.json`) ? read(`.cache/${k}.json`).map(x => x.q) : [])); raw.splice(0, raw.length, ...raw.filter(x => !birds.has(x.q))); }
  for (const [title, es, q, n, ...al] of FIX.add[t.id] || []) { const x = raw.find(x => bare(x.title) === bare(title)); if (x) { x.es = es || x.es; x.n = Math.max(x.n, n); x.ae.push(...al); } else raw.push({ title, en: title, es, q, n, d: "", ae: al, as: [] }); }
  // Bands from MusicBrainz: extra spellings for the ones Wikidata has, and the ones it lacks
  if (existsSync(`.cache/${t.id}.mb.json`)) { const key = s => norm(bare(s || "")).replace(/^(the|los|las|la|el) /, ""), by = new Map(raw.flatMap(x => [x.en, x.title, x.es].filter(Boolean).map(s => [key(s), x]))); let n = 0;
    for (const x of read(`.cache/${t.id}.mb.json`)) { const w = by.get(key(x.en)); if (w) { w.ae.push(x.en, ...x.ae); if (x.spain) w.home = x; } else { by.set(key(x.en), x); raw.push(x); n++; } } console.log(`  ${t.id}: ${n} added from MusicBrainz`); }
  const drop = new Set((FIX.drop[t.id] || []).map(norm)), items = [];
  const self = new Set([t.en, t.es].map(s => norm(s).split(" ").pop()));
  // Towns from GeoNames that Wikidata's list lacks. Their fame is estimated from population, using the towns both lists have.
  if (t.id === "city") { const big = new Set(read(".cache/city.geo.json").filter(g => g.c === "ES").flatMap(g => [g.en, ...g.al].map(norm))), has = new Set(raw.map(x => x.q)); raw.push(...read(".cache/spanish_town.json").filter(x => !has.has(x.q) && x.n >= 60 && (big.has(norm(x.en)) || big.has(norm(x.es))))); }
  const geo = `.cache/${t.id}.geo.json`; let popFam = null;
  if (existsSync(geo)) { const G = read(geo), by = new Map(), known = new Set(raw.flatMap(x => [x.en, x.es, x.title, ...x.ae, ...x.as].map(a => norm((a || "").replace(/, .*$/, ""))))); G.forEach(g => by.has(norm(g.en)) || by.set(norm(g.en), g));
    const pts = raw.filter(x => x.title in V && by.has(norm(x.en))).map(x => [Math.log(by.get(norm(x.en)).pop + 1), Math.log(V[x.title] + 3) + 1.1 * Math.log(x.n)]), mx = pts.reduce((s, p) => s + p[0], 0) / pts.length, my = pts.reduce((s, p) => s + p[1], 0) / pts.length, k = pts.reduce((s, p) => s + (p[0] - mx) * (p[1] - my), 0) / pts.reduce((s, p) => s + (p[0] - mx) ** 2, 0);
    popFam = pop => my + k * (Math.log(pop + 1) - mx) - 1.5;   // a little lower: missing from Wikidata's best-known 1200
    const seen = new Set(); raw.push(...G.filter(g => { const n = norm(g.en); return !known.has(n) && !seen.has(n) && seen.add(n); }).map(g => ({ q: 0, n: 1, en: g.en, es: g.en, title: g.en, d: "", ae: g.al.slice(0, 8), as: [], pop: g.pop })));
    console.log(`  ${t.id}: ${pts.length} towns matched, ${seen.size} added from GeoNames`); }
  // Groups from Spain are ranked by Spanish Wikipedia readers, times 6 because it has far fewer than the English one
  const home = x => { const s = Math.max(0, ...x.titles.filter(k => k.startsWith("es:")).map(k => V[k] || 0)); return 6 * (s || (/ |^(Extremoduro|Amaral|Camela|Fangoria|Izal|Chambao|Mocedades)$/.test(x.en) ? V[x.bare] || 0 : Math.min(V[x.bare] || 0, 40))); };
  let late = 0;
  for (const x of raw) {
    if (!(x.title in V) && !x.titles && !x.pop) late++;
    if (MUST[t.id] && x.d && !MUST[t.id].test(x.d.toLowerCase())) continue;
    if (NOT[t.id] && NOT[t.id].test((x.d || "").toLowerCase()) || /^anexo:/i.test(x.es) || / at the .*(olympic|games)/i.test(x.title)) continue;
    const [cutE, cutS] = TRIM[t.id] || [], title = bare(x.title) === "Washington, D.C." || !cutE ? bare(x.title) : bare(x.title).replace(cutE, ""), en = cap(title); let es = x.es && latin(x.es) ? bare(x.es) : ""; if (cutS && es) es = es.replace(cutS, "");
    if (/^(list of|lists of|category:|q\d+$)/i.test(title) || drop.has(norm(title)) || self.has(norm(title)) || !latin(title)) continue;
    // Spanish animal labels are often the Latin name: show the first real Spanish name instead
    if (TAXA.has(t.id) && (!es || x.ae.some(a => norm(a) === norm(es)) || norm(es) === norm(x.en) || /^[A-Z][a-z]+ [a-z]+(us|a|is|um|i|ae|ens|er|or|es|on)$/.test(es) || /idae$|iformes$/.test(es)))
      es = x.as.find(a => latin(a) && !/^[A-Z]\.? /.test(a) && norm(a) !== norm(es) && !x.ae.some(b => norm(b) === norm(a)) && !/^[A-Z]\w+ \w+(us|is|um|ae|ensis)$|(idae|inae|formes|oidea)$/.test(a)) || es;
    const al = new Set([x.en, x.es, x.title, bare(x.title), ...x.ae, ...x.as].filter(a => a && a.length < 46 && latin(a) && !/^q\d+$/i.test(a) && a !== "vistas"));
    for (const a of [...al]) { if (QUAL.test(a)) al.add(a.replace(QUAL, "")); if (QUALE.test(a)) al.add(a.replace(QUALE, "")); al.add(bare(a)); }
    for (const a of [en, es || en, ...al]) for (const s of [a.replace(PRE, ""), a.replace(POST, "")]) if (s !== a && s.length > 2) al.add(s);
    // Bands: "Queen (band)" if that article exists, otherwise the plain name
    let v = V[x.title] ?? -1, shown = v; if (x.titles) { const s = Math.max(...x.titles.map(k => V[k] || 0)); v = s || V[x.bare] || 0; if (!s && x.spain && !/ /.test(x.en)) v = Math.min(v, 40); shown = x.spain ? -1 : v; } const local = x.spain ? x : x.home; if (local) { const h = home(local); if (h > v) { v = h; shown = -1; } if (h > 300) x.n = Math.max(x.n, 30); } if (x.pop) shown = -1;
    items.push({ shown, org: x.org, en, es: es ? cap(es) : en, al, v, q: x.q, n: x.n, soft: (!!JOB[t.id] && !JOB[t.id].test((x.d || "").toLowerCase())) || (/^(painter|writer|actor|singer)_es$/.test(t.id) && !SPAIN.test((x.d || "").toLowerCase())), fam: x.pop ? popFam(x.pop) : Math.log((v < 0 ? 3 : v) + 3) + 1.1 * Math.log(x.n) });
  }
  // Same Spanish name with and without accents: show the accented one
  for (const x of items) { const k = norm(x.es), c = [...x.al].filter(a => norm(a) === k).sort((a, b) => b.normalize("NFD").length - a.normalize("NFD").length)[0]; if (c && c.normalize("NFD").length > x.es.normalize("NFD").length) x.es = cap(c); }
  if (late) console.log(`  ${t.id}: ${late} answers have no reader count yet, run "node tools/fetch.mjs views"`);
  const main = items.filter(x => !x.soft); rank(main);
  const soft = items.filter(x => x.soft); soft.forEach(x => { const i = main.findIndex(m => m.fam <= x.fam); x.t = i < 0 ? 6 : main[i].t; });
  let all = [...main, ...soft].sort((a, b) => b.fam - a.fam);
  // Surnames count for the best-known person who has them
  if (PEOPLE.has(t.id)) for (const x of all) if (!x.org) for (const nm of [x.en, x.es]) { if (x.t < 5 && nm.split(" ").length > 2) x.al.add(nm.split(" ").slice(-2).join(" ")); const w = bare(nm).replace(/,? (Jr|Sr|II|III)\.?$/, "").split(" "); if (w.length > 1) { x.al.add(w.at(-1)); if (/^(de|da|van|von|di|del|della|la|le|el)$/i.test(w.at(-2))) x.al.add(w.slice(-2).join(" ")); if (/_es$/.test(t.id) && w.length > 2) x.al.add(w.at(-2)); } }
  for (const [name, ...more] of FIX.alias[t.id] || []) { const x = all.find(y => norm(y.en) === norm(name)); if (x) more.forEach(a => x.al.add(a)); else console.log(`  alias target not found: ${t.id} / ${name}`); }
  for (const [name, es] of FIX.es[t.id] || []) { const x = all.find(y => norm(y.en) === norm(name)); if (x) { x.es = es; x.al.add(es); } else console.log(`  Spanish name target not found: ${t.id} / ${name}`); }
  // One spelling belongs to one answer. Full names win over nicknames, then the better-known answer wins.
  const own = new Map(); for (const [name, ...more] of FIX.alias[t.id] || []) { const x = all.find(y => norm(y.en) === norm(name)); if (x) more.forEach(a => { own.set(norm(a), x); all.forEach(y => { if (y !== x && norm(y.es) === norm(a)) y.es = y.en; }); }); }
  for (const pass of [0, 1]) for (const x of all) for (const a of pass ? x.al : [x.en, x.es]) { const k = norm(a); if (k && !own.has(k)) own.set(k, x); }
  const spell = new Map(); for (const [k, x] of own) (spell.get(x) || spell.set(x, []).get(x)).push(k);
  return all.filter(x => own.get(norm(x.en)) === x).map(x => [x.en, x.es, x.t, x.shown, x.q, spell.get(x).filter(k => k !== norm(x.en) && k !== norm(x.es)).slice(0, 14).join("|"), ...(x.soft || dull(x, t) ? [1] : [])]);
}

const out = [], hand = read("tools/handmade.json");
for (const t of TOPICS) {
  if (!existsSync(`.cache/${t.id}.json`)) { console.log("no list for " + t.id); continue; }
  const a = fromWikidata(t); if (a.length < 12) { console.log(`skipped ${t.id}: only ${a.length} answers`); continue; }
  out.push({ id: t.id, c: t.cat, q: [t.en, t.es], a });
}
for (const h of hand) {   // ranked by hand, 1-5
  const n = h.a.length, lo = Math.min(...h.a.map(x => x.t)), items = h.a.map(x => ({ x, t: x.t === lo ? 1 : x.t }));   // closed lists stop at Abyssal: nothing on them is one in a million
  const own = new Set(items.flatMap(({ x }) => [norm(x.en), norm(x.es)])), seen = new Set();
  if (n >= 12) out.push({ id: h.id, c: h.c, q: h.q, ...(h.f ? { f: h.f } : {}), a: items.map(({ x, t }) => [x.en, x.es, t, -1, 0, [...new Set(x.al.map(norm))].filter(k => k && !own.has(k) && !seen.has(k) && seen.add(k)).join("|")]) });
}
const s = "[\n" + out.map(x => JSON.stringify(x)).join(",\n") + "\n]\n";
writeFileSync("data.json", s);
console.log(`${out.length} questions, ${out.reduce((n, x) => n + x.a.length, 0)} answers, ${(s.length / 1e6).toFixed(2)} MB`);
