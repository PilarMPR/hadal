# Hadal

Endless trivia dive in English and Spanish. Every question has lots of right answers: the rarer yours is, the deeper your submarine sinks. No ads, no accounts, no build step to play. Inspired by the daily game Krillion, with its own name, art and text.

## Rules
- 25 seconds per question.
- Six tiers: Basic 100 m, Shallow 150 m, Twilight 300 m, Midnight 600 m, Abyssal 850 m, Hadal 1,000 m.
- The dive ends on the **third basic answer** or the **second time you run out of time**.
- Three skips per dive. Each one sends you back up 100 m, even above the surface.
- An answer that isn't on the list costs nothing. Keep trying until the clock runs out.

All of these numbers are at the top of `game.js`, under `TUNE ME`.

## How answers are checked
The game never looks anything up while you play. `data.json` holds every accepted answer, with its English and Spanish names, other spellings and tier. Typing mistakes are forgiven: one letter in names of 5 to 8 letters, two in longer ones, but never the first letter or a number. If a guess like that would land on a Basic answer, the game asks first.

Tiers are set per question. Answers are sorted by how familiar they are (readers per day of the English Wikipedia article, and how many languages it exists in), then split so there are a few Basic answers and more in each deeper tier. Bands from Spain count readers of the Spanish Wikipedia too. Short closed lists, like the US states, are ranked by hand and stop at Abyssal.

## Run it locally
Run `py -m http.server` in this folder and open http://localhost:8000. Opening `index.html` directly won't work, because browsers block `data.json` that way.

## Files
- `index.html`, `game.js`: the page and the whole game.
- `data.json`: questions and answers. Built by the tools below, don't edit it by hand.
- `sw.js`: offline cache. **Bump `C` every time any file changes.**
- `tools/topics.mjs`: the open questions, one per line, with the Wikidata class behind each.
- `tools/handmade.json`: the closed lists.
- `tools/fixes.mjs`: hand corrections (answers to remove, add or rename).
- `tools/answers.txt`: typed answers and what the game should make of them.

## Change the questions
1. Edit `tools/topics.mjs` or `tools/fixes.mjs`.
2. `node tools/fetch.mjs lists`, then `download` (about 350 MB of reader counts, only once), then `views`. Results are kept in `.cache/`, so only new topics are downloaded. Delete a topic's file there to refresh it. Lists are asked for one at a time, and the script waits when the server says so.
   Nobel winners come from `node tools/sources.mjs nobel` instead. `node tools/sources.mjs bands` and `cities` add to the Wikidata lists. Run all three before `views`. If MusicBrainz is busy, run `bands` again: it picks up where it stopped.
3. `node tools/build.mjs` writes `data.json`.
4. `node tools/check.mjs <folder for screenshots>` plays the game in Chrome and checks the rules, the data and `answers.txt`.

If a player says "that should have counted", add the answer to `tools/fixes.mjs` and a line to `tools/answers.txt`.

## Licences
- Code: MIT (`LICENSE`).
- Most lists: Wikidata (CC0), read through [QLever](https://qlever.dev/wikidata). Readers per day: Wikimedia page view files.
- Bands: [MusicBrainz](https://musicbrainz.org) and [ListenBrainz](https://listenbrainz.org) (CC0). Nobel winners: [Nobel Prize API](https://www.nobelprize.org/about/developer-zone-2/) (CC0).
- Cities and Spanish towns: Wikidata plus [GeoNames](https://www.geonames.org), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Filtered and merged with the other sources.
- Country lists: [world-countries](https://github.com/mledoze/countries), ODbL 1.0.
- Font: Atkinson Hyperlegible Next, SIL Open Font License 1.1 (`fonts/OFL.txt`).
