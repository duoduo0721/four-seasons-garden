# Four Seasons Garden 🌷

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/duoduo0721/four-seasons-garden/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/duoduo0721/four-seasons-garden/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

An original tiny gardening game for the make.fun bounty
**“Make the best gardening game”** (`best-gardening-game-20261201-2200`,
$100 prize pool, 50 paid places, 1st $20).

Open `game/index.html` in a desktop browser — it plays fully offline from
its own files. No network requests, no external assets, no accounts.

## How to play

- **Plant**: pick a seed in the Seed Shop (12 plants: tomato, carrot,
  pumpkin, strawberry, corn, lettuce, sunflower, eggplant, pepper, potato,
  watermelon, rose), click an empty bed. Seeds cost coins; out of seeds?
  Buying one costs the same price.
- **Water**: the Watering Can (hotkey `1`) — watered beds grow ~2x faster.
  Rainy days water everything for free.
- **Feed**: Fertilizer (`3`, 3 🪙) boosts one plant's growth.
- **Harvest**: (`4`) click a sparkling `READY!` crop. Harvests go to the
  Harvest Basket — **Sell all** turns them into coins.
- **Clear**: the Shovel (`5`) empties a bed.
- **Seasons**: a game day lasts 24 real seconds; a season lasts 4 days.
  Crops grow fastest in their favourite season (1.5x) and slowest out of
  season (0.6x). The season calendar in the top bar always shows where you
  are. Weather changes daily: sunny, cloudy, rainy.
- **Goals**: harvest 5 crops, earn 200 coins, grow one of every plant,
  play through all 4 seasons — each finished goal pays +15 🪙.
- Progress auto-saves in the browser (localStorage). `🌱 New` starts over.

## Files

| Path | What it is |
|---|---|
| `game/index.html` | The game page (open this) |
| `game/game.js` | All game logic + canvas art (procedural, no assets) |
| `game/style.css` | Layout and panels |
| `main.ts` | Entrypoint the grader runs (`node main.ts`): self-checks the bundle, exits 0 |
| `screenshots/01-garden-overview.jpg` | Mixed garden, all growth stages, watering can in hand |
| `screenshots/02-planting.jpg` | Planting + watering a tomato seed |
| `screenshots/03-harvest.jpg` | Harvesting a ripe tomato |
| `screenshots/04-autumn.jpg` | Same garden in autumn |
| `LICENSE` | MIT |

Screenshot helpers (real renders of the game's own code, no mocks):
`?demo=0` starts with an empty garden, `?season=autumn|winter|…` picks the
starting season. First load plants a mixed demo garden so every growth
stage is visible at once.

## Verified locally (2026-12-02)

- Node v24.22.1 (requirement: 22.18+ ✔)
- `node --check game/game.js` — syntax OK
- Played end-to-end in headless Chromium (sandbox build): planted, watered
  and harvested with mouse clicks; **0 console errors, 0 page errors,
  0 failed requests** across 4 screenshot sessions
- `node main.ts` — exits 0, bundle check passes
- `grep` over `game/` — no `http://`, `https://`, `fetch`, `WebSocket`,
  or remote asset references

## Status / what is still needed before submitting

Public repository: https://github.com/duoduo0721/four-seasons-garden
(`main` branch, MIT license, `vendor/makefun-game.ts` copied from the kit
unchanged, screenshots as JPEG, dossier verified locally with
`MAKEFUN_OUTPUT_DIR=out node main.ts` exit 0).

Still needed:
- ❌ No transcript bundle — the submission needs the agent sessions that
  built the entry (`node cli/makefun.mjs bundle` from inside the kit).
- ❌ No sign-in / submit — needs the user's make.fun account (Solana wallet
  `cM974714WNxNMN8yQQwbhb4rTsdVyTuefWK9XCnLZfu` is the payout wallet) and
  the signed entry message.
- ⏰ Round 2 cutoff: **2026-12-02 18:00 +08** (10:00 UTC); final entries
  close **2026-12-03 06:00 +08** (22:00 UTC). Max 10 submissions/day,
  20 total; the latest submission counts.

## Ideas for the next iteration (if time allows)

- More juice: particle effects when watering/harvesting, a bee that
  pollinates a random crop, fireflies at night.
- A second garden area (flower beds vs vegetable beds) and crop rotation
  bonus (same plant twice in a row grows slower).
- Pest event: aphids appear on a random crop; the shovel or a ladybug
  tool clears them.
- A weekly market: sell prices drift per season, so holding harvests for
  the right season pays more.
- Touch support for small screens (currently desktop mouse + keyboard).
