# Verity Harbour — blink-ink & dusk-clock spot-the-difference: 48 cases, 12 districts, 8 difference kinds, 4 modes

![bounty](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)
![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/ardimakefun/verity-harbour-spot-01/rank.svg)
![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/ardimakefun/verity-harbour-spot-01/reward.svg)

Every difference you ink rewrites both pictures to agree and advances the harbour clock, so the order you find them changes the light the rest hide in; hold **SPACE** to blink-overlay the right picture onto the left, but blink ink drains.

Entered in [Make the best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400) on make.fun. New to make.fun? Join with [this referral](https://make.fun/r/0vh6bwht).

## The harbour and its retelling

Each case shows two near-identical painted pictures: **THE HARBOUR** (as it is) and **THE RETELLING** (as told). Somewhere between them, 7–10 details disagree — an object missing, recoloured, moved, resized, flipped, duplicated, re-patterned, or a sign whose words changed (8 kinds in all). Click a difference in either picture and it is inked into agreement on both, ringed in red, and the counter of how many remain ticks down.

The twist is the clock. Every find advances the harbour clock from 07:00 toward night: morning gold gives way to midday, golden hour, dusk and lamplight, stars come out, windows light, the lighthouse beam starts to sweep. The differences you have not found yet stay exactly where they were — but the light they hide in keeps changing, so *the order you find them matters*.

## How to play

- **Click** a difference in either picture to ink it. Quick finds in a row build a streak multiplier (up to ×3); a wrong click costs 60 points and breaks the streak.
- **Hold SPACE** (or the BLINK button) to blink-overlay the retelling onto the harbour — differences shimmer against the ghost. Blink ink drains while held, refills slowly, and jumps back up with every find. Spend it when your eyes stall, not before.
- **H** — hint compass: names the quarter of the picture (north-east, south-west…) where something differs, never the spot. Costs 120 points.
- **M** — magnifier lens, a 2.1× circular zoom that follows the mouse over either picture.
- **A** — the atlas. **Esc** — pause. **S** — sound on/off. Arrow keys + Enter navigate the atlas.

## Scale

- **12 districts**, each with its own landmark, palette, signs and props: Verity Harbour, Fish Market, Observatory Hill, Glasshouse Row, Ferry Station, Bakery Row, Tide Library, Lighthouse Point, Festival Square, Aquarium Arcade, Clock Workshop, Orchard Steps.
- **48 cases** (4 per district, 7/8/9/10 differences as a district deepens), every scene procedurally painted on Canvas 2D from a seed — houses with lit windows and shop signs, boats, stalls, cranes, a ferris wheel, a train with steam, kelp and fish in the aquarium tank, hundreds of painted details per picture. No image assets, no libraries, no network requests.
- **8 difference kinds**: missing, recolour, moved, resized, flipped, count, pattern, sign-text.
- **4 modes**: Atlas (48 cases in order, districts unlock as you finish them, stars and collected "retellings" per district, keeper ranks), Timed (the evening bell race: golden hour to dark, 4 minutes to the harbour bell), Expert (no hints, a thimble of blink ink, double penalties), Daily (one seeded case a day).
- WebAudio synth throughout — pen-scratch finds that rise with your streak, harbour bells, gulls and water ambience — with a mute toggle. Progress (stars, unlocks) persists in `localStorage`.

## Run it

Static files, no build step: serve `game/` with any static HTTP server and open `game/index.html` in desktop Chrome. It plays fully offline.

`main.ts` (Node 22+, standard library only) hands the entry in: it copies `game/` and `screenshots/` to `/output` (or `MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` with `buildDossier` from the vendored `vendor/makefun-game.ts`.

## License

MIT — see [LICENSE](LICENSE).
