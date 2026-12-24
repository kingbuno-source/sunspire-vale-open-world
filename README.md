# ☀ Sunspire Vale — an open-world quest

[![make.fun bounty](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/kingbuno-source/sunspire-vale-open-world/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/kingbuno-source/sunspire-vale-open-world/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)

**[▶ Bounty page](https://make.fun/bounty/best-open-world-game-20261224-0000)** ·
Entry for the make.fun house bounty **best-open-world-game-20261224-0000**
("Make the best open world game").

The Sun Gem has been stolen from the Snow Shrine and the lighthouse has gone
dark. You are the ranger who crosses the whole valley to set it right.

## The world

One hand-drawn 3600×2600 valley, eight labelled landmarks joined by roads:
**Market Town** with stalls and townsfolk, **Sunspire Castle**, the turning
**Windmill**, wheat fields, a pinewood, a river with two plank bridges, the
**Wayfarer Inn**, the **Harbor** with boats and crates, the striped
**Lighthouse**, the **Desert Ruin** and the snowy **Snow Shrine**. The minimap
and the full map (M) draw the same geography — if it is on the map, you can
walk to it.

## The quest chain (6 objectives)

1. Talk to Elder Mara in Market Town
2. Collect 5 sunberries by the Windmill
3. Defeat 3 slimes in the pinewood
4. Drive the horse-cart parcel across the south bridge to the Harbor
5. Light the Lighthouse lamp
6. Recover the Sun Gem from the Snow Shrine

Follow the golden route line and ◆ objective marker, with live distance in
metres. Finish for a completion screen with time, level, coins, kills and rank.

## Play

Open `game/index.html` in desktop Chrome (works offline, no assets, no
network), or run `node serve.ts` and visit http://localhost:8123/.

| Keys | Action |
| --- | --- |
| WASD / arrows | Move (drive when in the cart) |
| Shift | Run / gallop |
| Space / J | Sword swing |
| F / K | Sun spell (8 MP) |
| Q | Dash |
| E | Talk, gather, enter/exit the horse-cart |
| M | Full map with route + legend |
| H / P | Help / pause |
| 1–6 | Inventory (potion, key, map, gem, bread, torch) |
| Mouse | Click to walk there / strike toward cursor |

Systems: HP/MP/stamina with numbers, XP and levels, coins and loot, named
NPCs with speech bubbles and dialogue, slimes/wolves/skeletons with HP bars
and aggro, a driveable horse-cart with speedometer, day clock and weather,
WebAudio synth sound (X mutes), pause, game-over/respawn and free roam after
winning.

## Source layout

`game/src/` splits one job per file: `world-map.js` (geography),
`terrain.js` (biomes and architecture), `hero.js`, `npcs.js`, `enemies.js`,
`vehicle.js` (horse-cart), `quests.js`, `hud.js`, `minimap.js`,
`particles.js`, `audio.js`, `input.js`, `main.js` (loop, staging, tests hooks).
`main.ts` copies `game/` + `screenshots/` to the output directory and writes
`dossier.json` via the vendored kit helper. MIT licensed.
