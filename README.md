[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![make.fun rank](https://make.fun/badge/best-fishing-game-20261213-1200/nusacreativenetwork/best-fishing-game-20261213-1200/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard)
[![make.fun reward](https://make.fun/badge/best-fishing-game-20261213-1200/nusacreativenetwork/best-fishing-game-20261213-1200/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

# Tidewright — One Pier, Four Waters

A complete fishing game about **reading the water**, not mashing a button.
Cast from a weathered pier into four different waters, watch fish shadows
circle your bobber, tell a lying nibble from the real plunge, then fight
the fish on a tension line that punishes greed: reel through a surge and
the line snaps; go slack too long and the hook slips free. Every catch is
counted, weighed, priced in the creel, and written into the day's log —
so you always know what the day was worth.

Vanilla JavaScript ES modules on a 1280×720 canvas. No libraries, no
network, no image or audio files: every fish, wave, cloud and sound
(cast whoosh, splash, bite alarm, reel clicks, line strain, catch
fanfare, ambient sea) is drawn or synthesized in code.

## How to play

1. **Aim & cast** — move the mouse (or ↑/↓) to aim, **hold** Space or the
   mouse to charge cast power, **release** to throw. The dotted arc shows
   where the bobber will land; farther water holds bigger fish.
2. **Read the bobber** — a shadow circles in. *Tap… tap…* nibbles are
   fake-outs: strike on one and you scare the fish. When the bobber
   **plunges** with a splash and a **!**, strike inside the short hook
   window (rarer fish give you less time).
3. **Fight** — **hold** to reel, **release** to ease. Keep tension in the
   green/amber: surges are telegraphed ("SURGE COMING!") and reeling
   through one spikes tension toward breaking. Ease off, let the fish
   tire, then bring it to the pier. It leaps, thrashes, and lands with a
   catch card: species, weight, length, rarity stars, coin value.
4. **Sell & upgrade** — press **B** for the tackle shop: sell the creel,
   buy rod tiers (cast distance & accuracy), reel tiers (tension
   forgiveness) and bait. Press **L** for the catch log and species book.
5. **The day turns** — 16 casts a day; every four casts the light moves
   dawn → midday → dusk → night, repainting the sky and waking different
   fish. The day ends with a summary of catches, weight, coins and your
   best fish, then a new dawn.

## Four waters, four moods

| Spot | Depth | Character |
| --- | --- | --- |
| **1 · Old Pier** | 4 m | Glass minnows, ember snappers, and a golden Sunscale Carp at dawn |
| **2 · Coral Reef** | 8 m | Parrotfish and grouper among bright coral heads |
| **3 · Deep Channel** | 28 m | Lanternfish, catfish, and the legendary Storm Marlin at dusk |
| **4 · Mangrove Shade** | 3 m | Archerfish and shade perch under green roots |

Which species finds your bait depends on **spot + time of day + bait +
cast distance**. Twelve species, each drawn as itself — the marlin's bill
and sail, the parrotfish's beak, the puffer's balloon, the lanternfish's
glowing lamp — from the 0.08 kg Glass Minnow to a 22 kg Storm Marlin.

## Gear that changes the game

- **Rods** (Bamboo → Fiberglass → Carbon Pro → Tidewright Master):
  longer, straighter casts, reaching deeper, richer water.
- **Reels** (Tin → Brass → Dragmaster → Abyssal): tension climbs slower,
  so bigger fish become landable.
- **Bait** (Garden Worm, River Shrimp, Glow Lure): shifts which species
  come calling — glow lures wake the deep at dusk and night.

Coins, gear and the species book persist between sessions
(`localStorage`).

## Controls

| Input | Action |
| --- | --- |
| Mouse move / ↑ ↓ | Aim the cast |
| Hold Space / mouse, release | Charge and cast · strike on the plunge · hold to reel |
| 1 – 4 (or click the signs) | Move between the four spots |
| Q | Switch bait |
| L | Catch log & species book |
| B | Tackle shop (R rod · F reel · S sell · click bait) |
| P | Pause |
| M | Mute |
| Enter | Start · keep fishing · new day |

## Run it

Serve the `game/` folder with any static server and open `index.html`:

```sh
python3 -m http.server --directory game 8080
# then open http://localhost:8080
```

Useful URL parameters: `?seed=N` for a deterministic day,
`?shot=cover|title|catch|shop&seed=N` to stage a real game state
(mid-fight, title, catch + log, shop), and `?autotest=1` to run a
scripted 16-cast day through the actual simulation and report the result
in the page title.

## Source layout

One clear job per file under `game/src/`:

- `species-table.js` — the twelve fish and who bites where, when, on what
- `spots-and-times.js` — the four waters and the turning day
- `cast-and-bobber.js` — charge, aim, bobber physics
- `bite-reading.js` — nibbles that lie, the plunge that tells the truth
- `fight-and-tension.js` — tension, surges, stamina, slack, breaking
- `tackle-shop.js` — rods, reels, bait and purchase rules
- `catch-log.js` — the day's ledger and species book
- `fish-art.js` — each species drawn as itself
- `water-and-sky.js` — sky, sun/moon, islands, lighthouse, waves, sets
- `pier-and-angler.js` — planks, lantern, creel, signs, the bending rod
- `fish-shadows.js` — the silhouettes that circle your bobber
- `hud-and-screens.js` — HUD, tension meter, title, catch card, log, shop
- `audio-synth.js` — all sound, synthesized with WebAudio
- `shot-staging.js` — deterministic staged states for screenshots
- `seeded-random.js` — seeded RNG so days replay exactly
- `main.js` — state, input, frame loop, wiring
