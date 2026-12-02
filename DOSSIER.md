# Dossier — Four Seasons Garden (source outline for the judge)

**Entry:** an original gardening game. One HTML page, one JS file, one CSS
file. No frameworks, no libraries, no network, no copied assets — every
pixel is drawn in code on a `<canvas>`.

## What the player does

1. Buy/plant seeds (12 kinds) in 24 soil beds.
2. Water with the watering can, feed with fertilizer, clear with the shovel.
3. Crops pass 4 visible stages (seed → sprout → growing → ripe/`READY!`)
   and are harvested into a basket, then sold for coins.
4. Time flows: 24-second days, 4-day seasons (Spring → Summer → Autumn →
   Winter), daily weather (sunny / cloudy / rainy). Rain waters for free.
   Season changes the whole palette (sky, hills, trees, ground) and each
   crop's growth rate.
5. Goals, coins, a seed shop, a harvest basket, and a season calendar are
   always on screen; progress auto-saves locally.

## How the code is organised

- `game/index.html` — static layout: top bar (coins / day / weather /
  season calendar), sidebar (seed shop, harvest basket, goals), canvas,
  tool bar. No remote resources.
- `game/game.js` (~530 lines, plain JS, no dependencies):
  - `PLANTS` — 12 crops with price, sell value, grow time, best season.
  - `tick(dt)` — day/season/weather clock, growth math (water ×2,
    season 1.5×/1.0×/0.6×, fertilizer ×1.6), goal checks, autosave.
  - `actOnPlot` / `harvestPlot` — the five tools.
  - `draw()` — procedural canvas art: sky, sun/moon, drifting clouds,
    hills, fence, seasonal trees, soil beds, plants per stage (stems,
    leaves, buds, fruit emoji), sparkles, rain, night tint.
  - `renderSidebar` / `renderTopbar` — shop, basket, goals, calendar.
  - Tiny WebAudio blips (mutable), localStorage save (throttled).
- `game/style.css` — panels, cards, tool bar.
- `main.ts` — grader entrypoint: checks the bundle is present, offline
  and has ≥3 real screenshots; exits 0.

## Screenshots (all real renders of this code)

- `01-garden-overview.png` — full garden, every growth stage at once,
  watering can in hand, seed + harvest inventories, season calendar.
- `02-planting.png` — planting and watering a tomato seed (empty garden).
- `03-harvest.png` — harvesting a ripe tomato (basket +1, toast, tooltip).
- `04-autumn.png` — the same garden in autumn colours.
