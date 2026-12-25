// Downloads the raw lists into .cache/ (QLever's copy of Wikidata) and article readers per day (Wikimedia's hourly files, about 350 MB).
// Usage: node tools/fetch.mjs lists | download | views | labels [topic ...]     Anything already in .cache/ is not asked for again.
import { createReadStream, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createGunzip } from "node:zlib";
import { LISTS as TOPICS } from "./topics.mjs";
import { FIX } from "./fixes.mjs";
const UA = { "User-Agent": "trivia-list-builder/0.1 (static offline word lists)" }, sleep = ms => new Promise(r => setTimeout(r, ms));
mkdirSync(".cache", { recursive: true });
const PRE = `PREFIX wd: <http://www.wikidata.org/entity/> PREFIX wdt: <http://www.wikidata.org/prop/direct/> PREFIX schema: <http://schema.org/> PREFIX wikibase: <http://wikiba.se/ontology#> PREFIX skos: <http://www.w3.org/2004/02/skos/core#> PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#> `;
async function sparql(q) {
  const r = await fetch("https://qlever.dev/api/wikidata", { method: "POST", signal: AbortSignal.timeout(60000),
    headers: { ...UA, Accept: "application/sparql-results+json", "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ query: PRE + q }) });
  if (!r.ok) throw Error(r.status + " " + (await r.text()).slice(0, 300)); return (await r.json()).results.bindings;
}
// Naming each class directly (instead of a VALUES variable) keeps QLever from sorting every class it knows.
const any = (ids, f) => ids.split(",").map(x => "{" + f("wd:" + x) + "}").join(" UNION ");
function pattern(rule) {
  const minus = [...rule.matchAll(/-(Q\d+)/g)].map(m => m[1]), [kind, a, from, b] = rule.replace(/ -Q\d+/g, "").split(" ");
  const no = p => minus.map(m => ` MINUS {?i ${p} wd:${m}}`).join("");
  switch (kind) {
    case "is": return any(a, c => `?i wdt:P31/wdt:P279* ${c}`) + no("wdt:P31/wdt:P279*");
    case "sub": return any(a, c => `?i wdt:P279+ ${c}`) + " UNION " + any(a, c => `?i wdt:P31/wdt:P279* ${c}`);
    case "taxon": return any(a, c => `?i wdt:P171+ ${c}`) + no("wdt:P171*");
    case "common": return any(a, c => `?i wdt:P31 wd:Q55983715 . ?i (wdt:P279|wdt:P171)+ ${c}`);
    case "job": return any(a, c => `?i wdt:P106 ${c} . ?i wdt:P31 wd:Q5`) + (from ? " " + any(b, c => `?i wdt:P27 ${c}`) : "");
    case "post": return any(a, c => `?i wdt:P39 ${c} . ?i wdt:P31 wd:Q5`);
    case "award": return any(a, c => `?i wdt:P166 ${c}`);
    case "heritage": return any(a, c => `?i wdt:P1435 ${c}`);
    case "genre": return any(a, c => `?i wdt:P7937 ${c}`) + " UNION " + any(a, c => `?i wdt:P31 ${c}`) + " UNION " + any(a, c => `?i wdt:P136 ${c} . ?i wdt:P31 wd:Q7725634`);
  } throw Error("Unknown rule " + rule);
}
const cut = v => (v?.value || "").split("|").filter(Boolean);
async function list(t) {
  const f = `.cache/${t.id}.json`; if (existsSync(f)) return;
  // Pick the best-known 1200 first, then fetch names for those only. @en@ and @es@ are QLever shortcuts that read one language.
  const q = `SELECT ?i ?n (SAMPLE(?e) AS ?en) (SAMPLE(?s) AS ?es) (SAMPLE(?t) AS ?title) (SAMPLE(?de) AS ?d) (GROUP_CONCAT(DISTINCT ?ae; separator="|") AS ?aen) (GROUP_CONCAT(DISTINCT ?as; separator="|") AS ?aes) WHERE {
    {SELECT DISTINCT ?i ?n WHERE {{SELECT DISTINCT ?i WHERE {${pattern(t.rule)}}} ?i wikibase:sitelinks ?n . FILTER(?n >= ${t.min})} ORDER BY DESC(?n) LIMIT 1200}
    ?a schema:about ?i . ?a schema:isPartOf <https://en.wikipedia.org/> . ?a schema:name ?t . ?i @en@rdfs:label ?e .
    OPTIONAL {?i @es@rdfs:label ?s} OPTIONAL {?i @en@schema:description ?de} OPTIONAL {?i @en@skos:altLabel ?ae} OPTIONAL {?i @es@skos:altLabel ?as}} GROUP BY ?i ?n ORDER BY DESC(?n)`;
  for (let k = 0; ; k++) try {
    const t0 = Date.now(), b = await sparql(q); await sleep(1.2 * (Date.now() - t0) + 500);   // QLever allows 30 s of query time per minute
    const v = b.map(x => ({ q: +x.i.value.replace(/.*Q/, ""), n: +x.n.value, en: x.en.value, es: x.es?.value || "", title: x.title.value, d: x.d?.value || "", ae: cut(x.aen), as: cut(x.aes) }));
    writeFileSync(f, JSON.stringify(v)); console.log(`${t.id}: ${v.length}  ${v.slice(0, 9).map(x => x.en).join(", ")}`); return;
  } catch (e) { const w = e.message.match(/retry in (\d+)s/); if ((k > 3 && !w) || k > 80 || /timed out/i.test(e.message)) { console.log(`FAILED ${t.id}: ${e.message.replace(/\s+/g, " ").slice(0, 110)}`); await sleep(30000); return; } await sleep(w ? 1000 * w[1] + 2000 : 20000); }
}
const [mode, ...only] = process.argv.slice(2), todo = TOPICS.filter(t => !only.length || only.includes(t.id));
if (mode === "labels") {
  const ids = [...new Set(TOPICS.flatMap(t => t.rule.match(/Q\d+/g)))], m = {};
  (await sparql(`SELECT ?i ?l WHERE { VALUES ?i {${ids.map(x => "wd:" + x).join(" ")}} ?i rdfs:label ?l . FILTER(lang(?l)="en")}`)).forEach(x => m[x.i.value.replace(/.*\//, "")] = x.l.value);
  for (const t of TOPICS) console.log(t.id + ": " + t.rule.replace(/Q\d+/g, x => `${m[x] || "???"}`));
}
if (mode === "lists") { for (const t of todo) await list(t); }   // one at a time, on purpose
// Readers per day, from Wikimedia's bulk hourly files: 8 different days, one for each 3-hour slot. (The API is not meant for thousands of articles.)
const HOURS = ["20261202-000000", "20261205-030000", "20261208-060000", "20261211-090000", "20261214-120000", "20261217-150000", "20261220-180000", "20261223-210000"];
if (mode === "download") {
  mkdirSync(".cache/hours", { recursive: true }); const q = [...HOURS];
  await Promise.all([1, 2].map(async () => { for (let h; h = q.shift();) { const out = `.cache/hours/${h}.gz`; if (existsSync(out)) continue;
    const r = await fetch(`https://dumps.wikimedia.org/other/pageviews/${h.slice(0, 4)}/${h.slice(0, 4)}-${h.slice(4, 6)}/pageviews-${h}.gz`, { headers: UA }); if (!r.ok) throw Error(h + " " + r.status);
    const b = Buffer.from(await r.arrayBuffer()); if (b.length !== +r.headers.get("content-length")) throw Error(h + " is incomplete"); writeFileSync(out, b); console.log(h, (b.length / 1e6 | 0) + " MB"); } }));
}
if (mode === "views") {
  const V = {}; for (const t of TOPICS) if (existsSync(`.cache/${t.id}.json`)) for (const x of JSON.parse(readFileSync(`.cache/${t.id}.json`, "utf8"))) V[x.title] = 0;
  for (const id of ["band.mb"]) if (existsSync(`.cache/${id}.json`)) for (const x of JSON.parse(readFileSync(`.cache/${id}.json`, "utf8"))) for (const k of [...(x.titles || []), x.bare]) if (k) V[k] = 0;
  Object.values(FIX.add).flat().forEach(x => V[x[0]] = 0);
  const want = new Map(Object.keys(V).map(k => [(k.startsWith("es:") ? k : "en:" + k).replace(/ /g, "_"), k]));
  await Promise.all(HOURS.map(h => new Promise((res, rej) => {
    const s = createReadStream(`.cache/hours/${h}.gz`).pipe(createGunzip()); let rest = "", done = false; s.setEncoding("utf8"); s.on("error", e => done || rej(e)); s.on("end", res);
    s.on("data", d => { if (done) return; const l = (rest + d).split("\n"); rest = l.pop(); if (l.length && l[0] > "es.n") { done = true; res(); s.destroy(); return; }   // sorted by project: nothing we need after es.m
      for (const x of l) if (/^e[ns](\.m)? /.test(x)) { const p = x.split(" "), k = want.get(x.slice(0, 2) + ":" + p[1]); if (k !== undefined) V[k] += +p[2]; } });
  })));
  for (const k in V) V[k] = Math.round(V[k] * 24 / HOURS.length);
  writeFileSync(".cache/_views.json", JSON.stringify(V)); const n = Object.values(V); console.log(n.length + " articles, " + n.filter(x => !x).length + " with no readers in the sample; Dog " + V.Dog + ", Pangolin " + V.Pangolin);
}
