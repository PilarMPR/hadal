// Lists that don't come from Wikidata, saved in .cache/ in the same shape as tools/fetch.mjs.
// Usage: node tools/sources.mjs nobel | bands | cities
//   nobel   Nobel Prize API (CC0)
//   bands   ListenBrainz: the 1,000 most played artists. MusicBrainz: which are groups, their other names, and bands from Spain (CC0)
//   cities  GeoNames cities1000 (CC BY 4.0, credit needed). Unzip cities1000.txt into .cache/src/ first
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
const UA = { "User-Agent": "trivia-list-builder/0.1 (static offline word lists)", Accept: "application/json" }, sleep = ms => new Promise(r => setTimeout(r, ms));
mkdirSync(".cache/src", { recursive: true });
const put = (id, v) => { writeFileSync(`.cache/${id}.json`, JSON.stringify(v)); console.log(`${id}: ${v.length}  ${v.slice(0, 8).map(x => x.en).join(", ")}`); };
async function get(url) {
  for (let k = 0; k < 12; k++) { const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(30000) }).catch(() => null); if (r?.ok) return r.json(); if (r && r.status >= 400 && r.status < 500 && r.status !== 429) throw Error(`${r.status} from ${new URL(url).host}: ${(await r.text()).slice(0, 200)}`); await sleep(2500 * (k + 1)); }
  throw Error("No answer from " + new URL(url).host);
}
const mode = process.argv[2];

if (mode === "nobel") for (const [id, cat] of [["peace", "pea"], ["nobel_lit", "lit"]]) {
  const l = (await get(`https://api.nobelprize.org/2.1/laureates?limit=500&nobelPrizeCategory=${cat}`)).laureates;
  put(id, l.map(x => { const en = (x.knownName || x.orgName).en, title = x.wikipedia?.english ? decodeURIComponent(x.wikipedia.english.split("/wiki/")[1]).replace(/_/g, " ") : en;
    return { q: +(x.wikidata?.id || "Q0").slice(1), n: 60, en, es: "", title, d: "", ae: [x.fullName?.en, x.penName, x.acronym, ...(x.nativeName ? [x.nativeName] : [])].filter(Boolean), as: [], org: !!x.orgName }; }));
}

if (mode === "bands") {   // MusicBrainz allows one request a second
  const top = (await get("https://api.listenbrainz.org/1/stats/sitewide/artists?range=all_time&count=1000")).payload.artists.filter(a => a.artist_mbid), plays = new Map(top.map(a => [a.artist_mbid, a.listen_count])), found = new Map();
  const F = ".cache/src/musicbrainz.json", saved = existsSync(F) ? JSON.parse(readFileSync(F, "utf8")) : {};   // finished requests are kept, so a stopped run picks up where it was
  const mb = async (query, offset = 0) => { const key = query + offset; if (!saved[key]) { const j = await get("https://musicbrainz.org/ws/2/artist?" + new URLSearchParams({ query, limit: 100, offset, fmt: "json" })); saved[key] = { count: j.count, artists: j.artists.map(a => ({ id: a.id, name: a.name, country: a.country, aliases: (a.aliases || []).map(x => ({ name: x.name })) })) }; writeFileSync(F, JSON.stringify(saved)); await sleep(1500); } return saved[key]; };
  const add = (a, spain) => found.has(a.id) || found.set(a.id, { q: 0, n: Math.round(12 + (plays.get(a.id) || 0) / 30000), en: a.name, es: a.name, title: a.name, d: "", ae: (a.aliases || []).map(x => x.name), as: [], spain,
    titles: spain ? [`es:${a.name} (banda)`, `es:${a.name} (grupo)`, `es:${a.name} (grupo musical)`, `${a.name} (band)`] : [`${a.name} (band)`, `${a.name} (group)`, `${a.name} (American band)`, `${a.name} (British band)`], bare: spain ? `es:${a.name}` : a.name });
  const ids = [...plays.keys()]; for (let i = 0; i < ids.length; i += 25) (await mb(`type:group AND arid:(${ids.slice(i, i + 25).join(" OR ")})`)).artists.forEach(a => add(a));
  console.log(`${found.size} groups among the 1,000 most played artists`);
  // A search returns 500 results at most, so bands from Spain are asked for by founding year
  for (const y of ["begin:[1900 TO 1979]", "begin:[1980 TO 1989]", "begin:[1990 TO 1999]", "begin:[2000 TO 2009]", "begin:[2010 TO 2030]", "NOT begin:[1900 TO 2030]"])
    for (let o = 0, n = 1; o < n && o < 500; o += 100) { const j = await mb(`type:group AND country:ES AND tag:[a TO z] AND ${y}`, o); if (!o) console.log(`Spain, ${y}: ${j.count}${j.count > 500 ? " (only the first 500 can be read)" : ""}`); n = j.count; j.artists.forEach(a => add(a, true)); }
  // Known here, but without a genre tag or a country in MusicBrainz. Only names it confirms as groups are kept
  const KNOWN = "Vetusta Morla|Izal|Platero y Tú|Nacha Pop|Duncan Dhu|Pereza|Danza Invisible|El Último de la Fila|Loquillo y los Trogloditas|M Clan|Taburete|Morat|Maná|Soda Stereo|Café Tacvba|Los Fabulosos Cadillacs|Dvicio|D'Nash|Los Chunguitos|Los Chichos|Carolina Durante|Shinova|Supersubmarina|Sidonie|Miss Caffeina|La Casa Azul|Ladilla Rusa|Ginebras|Cariño|Natos y Waor|Txarango|Oques Grasses|Sopa de Cabra|La La Love You|Sidecars|Despistaos|Tequila|Los Pecos|Los Enanitos Verdes|Caifanes|Molotov|Los Prisioneros|Aterciopelados|Reik|Camila|Jesse & Joy|Sin Bandera|RBD|Aventura|Calle 13|Los Tigres del Norte|Los Ángeles Azules|Hombres G|Medina Azahara|Topo|Asfalto|Obús|Barón Rojo|Ángeles del Infierno|La Unión|Olé Olé|Gabinete Caligari|Golpes Bajos|Los Toreros Muertos|No Me Pises Que Llevo Chanclas|Los Mojinos Escozíos|Tam Tam Go!|La Guardia|Revólver|Los Piratas|Australian Blonde|Fresones Rebeldes|Nena Daconte|El Barrio|Andy & Lucas|Los Caños|Siempre Así|Cantores de Híspalis|Los Manolos|Los Diablos|Fórmula V|Los Sirex|Los Mustang|Lone Star|Los Relámpagos|Los Canarios|Locomía|Parálisis Permanente|Aviador Dro|Kaka de Luxe|Derribos Arias|Ilegales|La Frontera|Tahúres Zurdos|Kortatu|Eskorbuto|Cicatriz|RIP|La Raíz|Zoo|Obrint Pas|La Gossa Sorda|Manel|Els Amics de les Arts|Antònia Font|Mishima|Lax'n'Busto|Sau|Veintiuno|Siloé|Niña Polaca|Alcalá Norte|Rufus T. Firefly|Biznaga|Triángulo de Amor Bizarro|El Columpio Asesino|Dorian|Delafé y las Flores Azules|Los Punsetes|Mujeres|Cala Vento|Marlena|Bomba Estéreo|Los Auténticos Decadentes|Bersuit Vergarabat|Los Pericos|Babasónicos|No Te Va Gustar|El Cuarteto de Nos|La Vela Puerca|Zoé|Kinky|Plastilina Mosh|Los Amigos Invisibles|Virus|Sui Generis|Sumo|Patricio Rey y sus Redonditos de Ricota".split("|");
  const key = s => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase(), HISP = new Set(["ES", "MX", "AR", "CO", "CL", "UY", "PE", "VE", "PR", "US", "DO"]);
  for (let i = 0; i < KNOWN.length; i += 5) { const part = KNOWN.slice(i, i + 5), j = await mb(`type:group AND (${part.map(n => `artist:"${n}"`).join(" OR ")})`);
    for (const n of part) { const c = j.artists.filter(a => [a.name, ...(a.aliases || []).map(x => x.name)].some(s => key(s) === key(n))), a = c.find(x => x.country === "ES") || c.find(x => HISP.has(x.country)) || c.find(x => !x.country); if (a) add({ ...a, name: n }, true); else console.log("not confirmed: " + n); } }
  put("band.mb", [...found.values()]);
}

if (mode === "cities") {
  const f = ".cache/src/cities1000.txt"; if (!existsSync(f)) throw Error("Unzip https://download.geonames.org/export/dump/cities1000.zip into .cache/src/");
  const rows = readFileSync(f, "utf8").split("\n").filter(Boolean).map(l => l.split("\t")).filter(r => !/^PPL[XHQW]$/.test(r[7])).map(r => ({ en: r[1], pop: +r[14], c: r[8], al: [r[2], ...r[3].split(",")].filter(a => a.length > 2 && a.length < 40 && !/^[A-Z]{3,4}$/.test(a) && /^[\p{Script=Latin}\p{P}\p{Zs}\p{M}]+$/u.test(a)) })).sort((a, b) => b.pop - a.pop);
  put("city.geo", rows.filter(r => r.pop >= 100000)); put("spanish_town.geo", rows.filter(r => r.c === "ES" && r.pop >= 500));
}
