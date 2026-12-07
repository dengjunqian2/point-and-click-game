[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/dengjunqian2/point-and-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/dengjunqian2/point-and-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

# The Clockwork Lighthouse

A complete, original point-and-click adventure. You are Wren, the
keeper's apprentice, arriving at Gull Rock at dusk: the great lamp is
dark and the ship *Meridian* is running for the rocks. Explore forty-seven
painted scenes — the shore, the wooden jetty, the jetty lamp, the moths at the lamp, the rowboat, the gull over the rowboat, the tide pool, the soaring gull, the high view, the stone arch, the tide
cave, the cliff path, the fog bell, the fog bank, the boathouse, the cliff-top nest, the north point, the sea stack, the gull rock, the speckled egg, the mother gull, the wreck, the figurehead, the flagpole, the weathercock, the cliff-top beacon, the iron brazier, the moon over the brazier, the beacon steps, the steps' foot, the sea shrine, the first star,
the lighthouse door, the lighthouse garden, the old well, the keeper's study, the
keeper's quarters, the cellar, the lamp room, the lamp room balcony, the storm bell, the moon over the storm bell, the tower lookout, the high cloud, the moon over the cloud, and
the dawn — find the brass key, the lamp oil, the flint and the winding
crank, help Tomas the fisherman get his brass compass back from the
gulls' nest, fit his polished lens in the lamp room, fetch a spare wick
from the cellar and light the old storm lantern, gather five white gull
feathers hidden across the rock, find five lighthouse postcards the old
keeper wrote to the sea, gather five brass buttons from the keeper's
lost coat, gather five pieces of sea glass the sea threw up on the rock,
gather five driftwood knots the tide left on the rock,
walk the wooden jetty to read the mooring post, step up to the jetty lamp to see the keeper’s little harbour light, watch the moths dance in the lamp glow, visit the fog bell on the
cliff path to see the keeper's brass bell for foggy days, walk out to the fog bank to see the Meridian's lights dim in the mist, slip into the tide cave
to read the still pool and set the tide clock to seven by the moon, walk through the stone arch to read the keeper's carved mark, watch the soaring gull ride the wind high above the tide pool, climb higher still to hang on the wind above the rock, climb to the
flagpole to read the keeper's faded signal flag and raise his red signal flag, climb up to the weathercock to see the keeper's brass cock turning in the wind, climb to the cliff-top beacon to see the keeper's second light, step up to the iron brazier to see the keeper's cold coals and his carved mark, walk out to the north point to see the Meridian close at hand, walk out to the sea stack to see the gulls nesting on the rock pillar, walk down the beacon steps to read the worn step, walk to the foot of the steps to see where the tide comes right up to the lowest step, climb to the tower lookout to set the weather
vane to the east wind and keep the keeper's sketch of the *Meridian*, drift up to the high cloud to see the moon pave the way home, gaze up at the moon over the cloud, step out onto the lamp room balcony to watch the sea from the tower, step up to the storm bell to hear the keeper’s brass bell for foggy days, draw a bucket from the old well in the garden,
visit the sea shrine where the keeper left his fourth note, walk out to the wreck to see the fishing boat the sea gave up, walk out to the gull rock to count the gulls on the low rock, visit the speckled egg in the gull's nest on the low rock, watch the mother gull come home to her egg, follow the gull circling above the rowboat, walk out to the figurehead to see the wreck's carved mermaid still watching the sea, watch the moon rise over the figurehead, watch the moon rise over the brazier, watch the moon rise over the storm bell, crack the keeper's safe
(three gulls, one cat, four chimes: 3–1–4), open his locked sea chest
with the word his three notes spell (S–E–A), read the keeper's tally
on the cellar wall and his bottled note in the tide pool, and light
the lamp before the ship strikes the rocks. Features: forty-seven scenes,
twelve inventory objects (ten in the satchel at the end — the compass
goes home to Tomas and the wick is spent lighting the lantern), five
hidden gull feathers, five hidden lighthouse postcards, five brass
buttons, five pieces of sea glass and five driftwood knots to collect,
a three-step lamp-lighting puzzle, a combination safe, a three-letter
sea-chest puzzle, a weather-vane puzzle, a tide-clock puzzle, a signal-flag puzzle, a talking lighthouse cat, a fisherman with a lost
compass, dialogue throughout, and a real ending.

See [the bounty page](https://make.fun/bounty/best-point-and-click-game-20261206-2000).

## How to play

Open `game/index.html` in a desktop browser (or run `node serve.ts`
and visit http://localhost:8082). Click the glowing outlines to
examine, take, and use things; click an object in your satchel to
select it, then click the world to use it there. Follow the objective
line at the top. No network is needed; the game runs entirely from
its own files.

## Layout

- `main.ts` — the hand-in program (Node 22): copies `game/` and
  `screenshots/` to the output directory and writes `dossier.json`.
- `vendor/makefun-game.ts` — the make.fun dossier library, copied
  from the kit unchanged.
- `game/index.html` — the game shell.
- `game/src/data.js` — items, scenes, hotspots, and all dialogue.
- `game/src/engine.js` — state, clicks, inventory, the safe dial,
  the sea-chest dial, the weather-vane dial, the tide-clock dial, the
  signal-flag dial, and the lamp-lighting sequence.
- `game/src/render.js` — the painted SVG scenes and the HUD.
- `game/src/audio.js` — synthesized sound effects (WebAudio, no
  audio files).
- `game/src/main.js` — bootstrap, input wiring, and the
  deterministic play-through hook.
- `game/src/shots.js` — staged states for the four screenshots.
- `devtools/` — the automated play-test and screenshot capture.
