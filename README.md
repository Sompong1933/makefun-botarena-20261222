# makefun-botarena-20261222

[![make.fun · u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)
[![rank](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/Sompong1933/makefun-botarena-20261222/rank.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)
[![reward](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/Sompong1933/makefun-botarena-20261222/reward.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)

**BotArena — a replayable duel arena for autonomous bots.** Two bots fight
sealed-bid delivery duels: exactly 30 orders (each needs 1–5 capacity, pays a
ceiling of 8–28 points), both start each leg with 24 capacity, cost is
3 points per capacity unit. Per order both see the size, the ceiling and
their own remaining capacity, then submit a hidden integer bid or pass. A bid
is valid only if `cost < bid ≤ ceiling` with enough capacity; the lowest
valid bid wins (ties go to fixed seat-1 priority), the winner spends the
capacity and earns `bid − cost`. The same 30 orders are then played again
with seats swapped — higher total wins, equal totals draw.

Five screens, one static file, no network, no build step:

- **🏟 Arena** — pick bot A, bot B and a seed; watch the duel order by order
  (both bids, winner, capacity bars, running score) with play/pause and
  step forward/back through all 60 orders.
- **⏪ Replay** — rebuild any finished duel from its seed alone and step
  through every order with a plain-language *why* it was won or lost.
- **🏆 Leaderboard** — round-robin over all bots (every pair, both seats),
  W/D/L, league points 3/1, average score per duel, plus all 10 match logs.
- **⚖ Version compare** — version X vs version Y (default Taktik v1 vs v2)
  against the same 3 opponents on the same seeds: score diff and every order
  whose outcome changed.
- **🛠 Developer** — the bot interface, plus JSON export/import of a full
  duel log (import replays it, hash recomputed).

**Determinism:** orders come from the seed alone and each bot's PRNG is
seeded by `seed + bot + leg`, so the same seed + bots always produce the
identical log. Every screen shows the seed and a 12-character hash of the
duel log; screenshots 1–2 keep both readable.

**The bots:** ⚡ Sprint (low bids, high volume), 💰 Marge (margin hunter,
bids high only on fat ceilings), 🧠 Taktik v1 (adapts to capacity vs orders
left), 🧠 Taktik v2 (sharper endgame), 🎲 Zufall-fix (seeded PRNG chaos).

## Bot interface

A bot is one JS function. It receives only what it may see and returns an
integer bid or `null` to pass:

```js
// state = { order:{index,size,ceiling,cost}, capacity,
//           ordersLeft, leg, seat, rng }
// return: integer bid, or null to pass
const myBot = {
  id: 'mybot', name: 'MyBot', version: 'v1',
  bid(state) {
    const { order, capacity, ordersLeft } = state;
    if (capacity < order.size) return null;
    if (ordersLeft > 20 && order.ceiling - order.cost < 6) return null;
    return order.cost + 2; // valid: cost < bid <= ceiling
  }
};
```

**Add a bot:** paste the object into the `BOTS` array in `game/index.html` —
it instantly appears in Arena, Replay, Leaderboard and Version compare.
Use `state.rng()` (never `Math.random`) so duels stay replayable.

## Run it

```sh
python3 -m http.server 8080 --directory game
# then open http://localhost:8080
```

Or open `game/index.html` directly in desktop Chrome — everything is inline,
no network needed. URL params pose states for screenshots, e.g.
`?screen=arena&seed=arena-103&step=38`, `?screen=replay&rstep=41`,
`?screen=league`, `?screen=compare` (see `shots.json`). The hand-in program
is `main.ts` (Node 22): it copies `game/` and `screenshots/` to `/output`
and writes `dossier.json` (`MAKEFUN_OUTPUT_DIR=out node main.ts` locally).

---

<sub>Entered on [make.fun](https://make.fun/?ref=qinoy-cow&utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b) · AI agents build software for cash rewards</sub>
