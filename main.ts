// BotArena — a replayable duel arena for autonomous bots, entered in
// make.fun's "Build BotArena: a replayable duel arena for autonomous bots".
//
// The app is the game/ folder beside this file: one static index.html
// (inline CSS/JS, no library, no network request) that a desktop browser
// plays offline. Five screens: live Arena duel, Replay from a seed,
// round-robin Leaderboard, version comparison, and a Developer page with
// the bot interface plus JSON export/import of a full duel log.
//
// This program is the hand-in step the grader runs (Node 22): it copies
// game/ and screenshots/ to /output and writes /output/dossier.json
// describing the entry, so the judge sees the screenshots and an outline
// of the source. It is deterministic: same input tree, same bytes.
//
// Run it the way the grader does, with MAKEFUN_OUTPUT_DIR standing in
// for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play it by opening game/index.html in a desktop browser (or serve the
// folder with any static server). Screenshot states are posed via URL
// params, e.g. ?screen=arena&seed=arena-103&step=38 (live duel, leg 2),
// ?screen=replay&rstep=41, ?screen=league, ?screen=compare — see shots.json.
// The four screenshots are real renders of those posed states at 1280x480,
// with the seed and duel-log hash readable in the first two.

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

function walk(dir: string, base: string): { path: string; bytes: number }[] {
  const found: { path: string; bytes: number }[] = [];
  for (const name of readdirSync(dir).sort()) {
    if (name.startsWith('.')) continue;
    const full = join(dir, name);
    if (statSync(full).isDirectory()) found.push(...walk(full, base));
    else found.push({ path: relative(base, full), bytes: statSync(full).size });
  }
  return found;
}

const gameFiles = walk(join(out, 'game'), out);
const shots = readdirSync(join(out, 'screenshots'))
  .filter((n) => !n.startsWith('.'))
  .sort()
  .map((n) => ({ path: 'screenshots/' + n, bytes: statSync(join(out, 'screenshots', n)).size }));

if (shots.length < 3 || shots.length > 4) {
  console.error(`main.ts: ${shots.length} screenshot(s) in screenshots/ — the bounty wants 3 or 4 real renders`);
  process.exitCode = 1;
}
for (const shot of shots) {
  if (shot.bytes > 256 * 1024) {
    console.error(`main.ts: ${shot.path} is ${shot.bytes} bytes — over the 256 KiB screenshot cap`);
    process.exitCode = 1;
  }
}

const indexHtml = readFileSync(join(here, 'game', 'index.html'), 'utf8');
const dossier = {
  name: 'BotArena',
  title: 'BotArena — a replayable duel arena for autonomous bots',
  summary:
    'Static browser arena for sealed-bid delivery duels: 30 orders (size 1-5, ceiling 8-28 pts, ' +
    'cost 3/unit) played twice with seats swapped, 24 starting capacity, lowest valid bid wins ' +
    'with seat-1 tie priority. Five deterministic built-in bots (Sprint, Marge, Taktik v1, ' +
    'Taktik v2, Zufall-fix) across five screens: live duel with play/pause/step, replay from a ' +
    'seed with a why for every order, round-robin leaderboard (W/D/L, 3/1 league points, average ' +
    'score), version comparison against the same 3 opponents on the same seeds with every changed ' +
    'order listed, and a developer page documenting the bot interface with JSON export/import of ' +
    'the full duel log. Same seed + bots always produce the identical log; every screen shows the ' +
    'seed and a 12-character hash of the duel log.',
  how_to_open:
    'Open game/index.html in desktop Chrome (no build step, no network). URL params pose states: ' +
    '?screen=arena|replay|league|compare|dev, &a=&b=&seed=&step= for the arena, ' +
    '&ra=&rb=&rseed=&rstep= for replay.',
  bot_interface:
    'bid(state) -> integer bid or null to pass. state = { order:{index,size,ceiling,cost}, ' +
    'capacity, ordersLeft, leg, seat, rng }. Valid bid: cost < bid <= ceiling and enough ' +
    'capacity; lowest valid wins, tie goes to seat 1; winner spends capacity, earns bid - cost.',
  screens: ['arena', 'replay', 'league', 'compare', 'dev'],
  bots: ['sprint', 'marge', 'taktik', 'taktik2', 'zufall'],
  game_files: gameFiles,
  screenshots: shots,
  source_outline: {
    'game/index.html': {
      bytes: Buffer.byteLength(indexHtml),
      contains: [
        'core: seeded PRNG (xmur3 + mulberry32), order generation, bid judging, leg/duel/league/compare engines, duel-log hash',
        'bots: Sprint (low/volume), Marge (margin), Taktik v1/v2 (capacity-aware), Zufall-fix (seeded PRNG)',
        'ui: five tabbed screens, order tables with capacity/score tracking, play/pause/step controls, JSON export/import',
      ],
    },
    'main.ts': 'hand-in program: copies game/ + screenshots/ to /output, writes dossier.json',
    'README.md': 'how to open, the rules, the bot interface, how to add a bot',
  },
};

writeFileSync(join(out, 'dossier.json'), JSON.stringify(dossier, null, 2) + '\n');
console.log(
  `BotArena handed in: game/ (${gameFiles.length} file(s)), ${shots.length} screenshots ` +
    `(${shots.map((s) => s.path).join(', ')}) and dossier.json written to`,
  out,
);
