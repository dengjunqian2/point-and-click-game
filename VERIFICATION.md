# VERIFICATION — The Clockwork Lighthouse v40

**Version:** v40 — "The Moon over the Storm Bell" (sk40) off the Storm Bell
**Date:** 2026-12-07 (built ~17:17–17:32 CST)
**Base:** byte-identical copy of v39 (`diff -r` clean at build start)
**Builder session:** 30142664-6aa7-47f8-9c81-52f0c9ae7919

## Summary

v40 adds one new scene — **The Moon over the Storm Bell (sk40)** — a small
offshoot of the Storm Bell: Wren watches the dusk moon rise over the
keeper's fog bell, brass below and gold above. This version also lands
the **painter restructure v31–v39 all deferred**: a const `J` tables the
×95 `</g>`+`<g>` boilerplate across 34 painters and saves **1,038 B** —
the first four-figure diet since the early versions, and the last lever
of its kind (the post-expansion scan finds 25 B of theoretical remainder,
all of it not worth a const def). Net growth **−240 B** against v39
(the diet pays for the expansion with 240 B to spare), and dossier text
**163,528 B** — **312 B** under the 163,840 B absolute cap. All gates
pass on the final code, first time, twice. No bug caught by the gates
this version.

## Diet (−1,038 B — real, the last structural lever)

Fresh scan `devtools/analyze-v40.mjs` (all four src files) found the one
lever v31–v39 deferred: the `</g>`+`<g>` boundary between adjacent bare
groups in the scene painters. It is byte-identical at 97 use sites —
95 bare `<g>` plus 2 with attributes (`<g ${GD} opacity="0.4">`,
`<g ${G3} ${O8}>`) — all with 4-space indents on both lines. A const
`J` holding the exact 15-byte span `    </g>\n    <g` (a template
literal, so no backslash escape is involved) replaces each site with
`${J}` (4 bytes) and keeps the generated SVG **byte-identical by
construction** — this is a const-substitution, not a merge: the groups
stay in the output, only the source shrinks. 97 × 11 B = 1,067 B gross,
minus the 29 B def = **−1,038 B**. render.js 76,419 → 75,381 B.

- The def sits right before `function moon` (line 279):
  `const J = \`    </g>\n    <g\`;` (two lines, no comment — v39
  lesson: a comment line counts in a helper's cost).
- The 2 [0,4] variants (zero indent before `</g>`) cannot use `J` —
  J's leading 4 spaces would add 4 spaces to the output — and a second
  const for them would cost ~25 B to save 14 B. Left alone.
- The `</g>` NOT followed by `<g>` (×91) and the `</g></g>` (×2) are
  closers, not boundaries — no lever there.
- Post-expansion re-scan: the only remaining boundary is the J def
  itself, plus the 2 [0,4] variants (25 B theoretical, not worth a
  def). **The `</g>`+`<g>` boilerplate is now SPENT — do not retry it.**
- Already-tabled / spent: wren(), sw(), gg30(), gw(), gs() (v39),
  gull+gw tail, planks ×3 wash, R4/R6 consts.

Do NOT retry: W8 (never defined), postcardMark rotate(-6), speaker
constants via script (barred by transcript authorship), BACK map, gg40(),
ggG, gr/wr, fig/mg, win() (premise wrong — the path painter has only ONE
window rect, not 4), L() mixed-key helper, btn(), C2; col() string args
already applied; K4 const stale; gg30() for nest/tidepool (d=40 vs 30 —
would change the render); bare stroke-width counts (const-def lines, not
use sites); toX label derivation (~100 B); (w,h) size table (~25 B); dusk
sky-id constant (breaks render-compare); main.js tail-go() folding (not
attempted); L4 lookout dusk-ification; L10 run()/tail-folding (loses 192 B);
L11 audio sfx table (wash); `Object.keys(DIALS)` (gives ids, not scenes —
v31 trap); combined steps body (group-order bug); const-def
self-substitution (v31 L6 trap); `<g>`-wrap helpers (v33 wash).

### Diet verification (on the untouched copy, before expanding)

- render-compare **92/92 identical** vs v39 (46 scenes × 2 states).
- determinism collect exactly **785 ×2** (v39's FINAL count — the
  diet-check baseline is always the previous version's FINAL determinism
  count), won, 10 items incl. keeperSketch.
- no-collect **175 ×2**, won.
- Const audit (v28 script): `J` is defined once (`const J = ...`, line
  279) and used 97×; `J` does NOT appear in the missing list. The only
  "missing" hits are the known false positives KR/H40/W18 (defs share a
  line) plus function names the script does not know are functions.
- LINES / ITEMS / SCENES deep-equal v39 (implicit in the 92/92 renders
  plus the exact event counts; the v40 copy was byte-identical to v39).

### Diet near-misses (caught by byte math, before any gate ran)

1. **Const-def self-substitution (v31 L6 trap, re-learned).** The first
   `${J}` edit matched the J def itself (lines 279–280) before any real
   site — the def's own span is the first occurrence in the file. It
   turned the def into the self-referential `const J = \`${J}\`;`
   (TDZ error at runtime). Fixed immediately by restoring the literal
   def, and the remaining edits used an old_text ending in `>` so the
   def (which ends in backtick) could never match again.
2. **Four extra spaces on the attribute sites.** The first draft of
   the 2 attribute-site edits wrote `    ${J} ...` with leading spaces
   — but J already starts with 4 spaces, so the output would have
   gained 4 spaces before `</g>` at those 2 sites. The byte math gave
   it away (−7 B instead of −11 B per site). Fixed by dropping the
   leading spaces before any gate ran. **Lesson for v41: when a const
   already contains leading whitespace, the call site must NOT repeat
   it — and a per-site saving that does not equal the predicted 11 B
   means the output changed.**

## Expansion — The Moon over the Storm Bell (sk40)

**Parent:** the Storm Bell (sk26). Parent hotspot `toStormMoon`
(60,60,220,140), centre (170,130) — sits on the dusk moon already drawn
by `ds('sk26', 65432, 40, 180)` in the stormBell painter (`dusk()` draws
the moon at (mx=180, my=110), r=38, halo r=60 — the moon spans x 142–218,
y 72–148, fully inside the rect), so **no parent-painter change** (v34
moon / v35 gull / v36 gull / v37 gull / v38 moon / v39 moon lesson,
re-confirmed a sixth time). Rect verified clean against all stormBell
hotspot centres and rects before writing: stormBell (x 580–700),
bellBeam (x 500–780), stormRope (x 620–660) — none overlaps the
(60,60,220,140) rect or contains its centre (170,130). Named `to` +
scene id from the start (v38 lesson — the GO derivation lower-cases only
the first letter after `to`, so `toStormMoon` → `stormMoon`).

**New scene:** stormMoon — `ds('sk40', 74747, 40, 180)` + one thin
cloud ellipse (the v34 moon-scene cloud, at (910,205)) + `gs()` (the
v39 helper — the painter reuses it, the cheapest scene shape yet).
The cloud sits between the two gulls (x 820–1000) and overlaps neither.
No new puzzle, item, or set.

**Hotspots (+5):** parent `toStormMoon` + in-scene stormMoon
(560,140,160,140, label derived 'Storm Moon'), stormMoonFar
(1020,160,160,110, label derived 'Storm Moon Far'), VW stormMoonSea,
B toStormBell. All 4 new keys grep-checked free before use; final LINES
261 keys, 0 duplicates (scoped check). In-scene hotspot labels are
derived from the ids again (v37 lesson — saves ~30 B vs explicit labels).
The big gull spans x 570–704, y 174–235 (v36 `gull(x,y,s)` span rule:
x −44s..+40s, y −16s..+22s), fully inside the stormMoon rect; the
distant gull from `gw()` spans x 1040–1116, y 206–240, fully inside the
stormMoonFar rect.

**Lines (+3):**

- stormMoon — 'The moon hangs over the storm bell — brass below, gold above.'
- stormMoonFar — 'A gull cuts across the moon, black against the gold.'
- stormMoonSea — 'Beyond the bell, the sea runs dark under the moon.'

**Playthrough tokens:** 5 tail `go()` calls in main.js after
`stormView` (`toStormMoon`, `stormMoon`, `stormMoonFar`, `stormMoonSea`,
`toStormBell`) — the stormBell is visited in the tail section (after
the steps loop, inside `if (collect)`), not in the steps string, so the
tokens are tail calls (+115 B, vs +71 B for steps-string tokens on a
steps-string parent) and collect-only by construction (the whole tail
runs only when collect is true, so no `|` prefixes are needed — the
same pattern as the highCloud moon offshoot). Each collect-only id
would be `|`-prefixed if it were in the steps string (v29 rule — not
applicable here, but recorded so v41 does not "fix" it).

**Cost, measured after EVERY edit** (dossier text bytes):

| edit | bytes |
|---|---|
| diet: `J` const (97 call sites) | **−1,038** |
| LINES +3 keys | +231 |
| parent hotspot + scene def | +312 |
| data.js total (net of diet) | **−495** |
| render.js painter (uses `gs()`) | **+140** |
| main.js tail tokens | **+115** |
| **net growth vs v39** | **−240** |

Dossier text 163,768 → **163,528 B** (headroom **312 B** to the
163,840 B cap). The diet is what makes v40 possible at all: without
it the expansion alone (+798 B) would have breached the cap by 726 B.

## Final counts

- **47 scenes, 274 hotspots, 393 lines / 261 groups**
- dossier text **163,528 B** (headroom 312 B), total 552,210 B,
  md5 `92587fbdc10704830ba74d5d9ba8353e`
- net growth vs v39: **−240 B** (163,768 → 163,528) — inside the
  +1,000 B cap with room to spare, and inside the absolute cap.

## Gates (all on final code)

- **Play-test: 397/397 ALL PASS ×2** (392 + 5 new Gate 2h12 checks;
  both runs exit 0, zero failures). New checks: 'moon over the storm
  bell reached', 'moon hangs over the storm bell', 'gull cuts across
  the moon', 'open sea seen from the moon', 'back to the storm bell
  from the moon' — all PASS, first time, twice. No bug caught this
  version.
- **Determinism: 795 ×2 identical** (785 + 10, as predicted).
- **No-collect: 175 ×2, won**, zero errors.
- **Render-compare (v39 vs v40): 90/92 identical** — only
  stormBell:fresh + stormBell:full differ (the intended new toStormMoon
  hotspot element); 2 new stormMoon renders; total 94.
- **Screenshots: exactly 4, each < 256 KiB**, freshly re-rendered,
  eyeballed — Wren visible in all four, never behind the dialogue box:
  1-cover `90495882…` (66,707 B), 2-dialogue `c484e21c…` (67,614 B),
  3-puzzle `b843fb19…` (80,176 B), 4-ending `134b8a09…` (70,907 B).
  (1-cover matches v39, 4-ending matches v39/v37, 3-puzzle matches
  v37 — animation-phase coincidence, per the v37 lesson: the staged
  shots do not include the new scene and the capture phase cycled back;
  content verified by eyeballing. 2-dialogue differs from v39 by 8
  bytes (67,614 vs 67,622) — animation phase, same shot. 3-puzzle
  "Keeper's Sketch" label overlap is the pre-existing v8 nit.)
- **Fresh-dir ×2: exit 0, byte-identical dossiers**, md5 `92587fbd…`
  across all three (main dossier rebuilt AFTER final screenshots per
  the v15 lesson, MAKEFUN_OUTPUT_DIR=out set per the v32 lesson).
- **README audit: PASS** — 3 badges with full repo path, real Markdown
  bounty link, "forty-seven" ×2, "forty-six" ×0, scene list + features
  paragraph updated.
- **Hotspot-centre audit: PASS** (only the 2 known benign overlaps:
  gullRock/rockPool, shore boat/knot1).
- **Extra real-UI visual check: 3/3 verbatim** (10-click path
  shore→path→boathouse→nest→door→study→lamp→balcony→stormBell→stormMoon;
  `visual-stormbell-stormmoon.jpg` + `visual-stormmoon.jpg` kept) —
  parent shot shows the dusk moon inside the toStormMoon rect with the
  bell, beam, ship and Wren clear; new scene renders correctly (big
  gull, thin cloud, distant gull, moon top-left, Wren clear of the box).
- verify-final fresh-vs-full is 0/47 — the known-meaningless check (HUD
  differs by design); the real render-compare is v39 vs v40 above.

### Diet scan detail (devtools/analyze-v40.mjs output, post-expansion)

render.js (75,521 B by wc, 1,785 lines after expansion):

- `</g>`+`<g>` boundaries left: the J def itself (×1) + the 2 [0,4]
  variants (7 B each — need their own const, not worth it). Total
  theoretical remainder 25 B. **Nothing left.**
- 2-line sequences: `</g>\n    <g>` is gone from the painters — every
  occurrence is now `${J}` (97×).
- data.js / main.js / engine.js: no repeat worth tabling (same as
  v33–v39).

## Edit locations (exact)

- game/src/render.js — `J` const def right before `function moon`
  (line 279); 97 `${J}` substitutions across 34 painters (tidepool 6,
  study 6, path 5, northPoint 5, cellar 5, cave 5, boathouse 4, arch 4,
  quarters 4, lookout 4, garden 4, rowboat 4, fogBank 3, lamp 3,
  highCloud 3, jetty 3, flagpole 3, gullRock 2, egg 2, wreck 2,
  soaringGull 2, shrine 2, beacon 2, brazier 2, balcony 2, stormBell 2,
  shore 1, nest 1, seaStack 1, figurehead 1, fogBell 1, door 1,
  jettyLamp 1, beaconSteps 1); `stormMoon(s)` painter directly after
  the `stormBell` painter (before `dawn`).
- game/src/data.js — LINES: 3 keys after `brazierMoonSea` (line 154);
  stormBell scene: `H('toStormMoon', 60, 60, 220, 140, 'The Moon Above')`
  after the `stormBell` hotspot; new `stormMoon` scene def directly
  after the `stormBell` def (before `garden`).
- game/src/main.js — 5 tail `go()` calls after `go('stormView')` in
  the collect-only tail section (before `go('toBalcony')`).
- README.md — "forty-six" → "forty-seven" (×2), scene list gains
  'the moon over the storm bell' after 'the storm bell' and 'watch the
  moon rise over the storm bell' after 'watch the moon rise over the
  brazier'.
- devtools/playtest.cjs — Gate 2h12 (5 checks) in Gate 5a2 after the
  stormView check.
- New devtools scripts: analyze-v40.mjs, verify-diet-v40.mjs,
  compare-render-v40.mjs, verify-final-v40.mjs, audit-v40.mjs,
  visual-v40.mjs (all written from the v39 scripts, paths edited
  directly — never by chained sed, v31 lesson).

## Gate commands (run in the v40 dir)

- Diet verification: `node devtools/verify-diet-v40.mjs`
- Render-compare: `node devtools/compare-render-v40.mjs`
- Audit: `node devtools/audit-v40.mjs`
- Const audit: `node devtools/audit-consts-v28.mjs` (run from the v40
  dir; `J` must not be in the missing list)
- Play-test ×2: `node devtools/playtest.cjs` (server on 8082)
- Final verification: `node devtools/verify-final-v40.mjs`
- Visual check: `node devtools/visual-v40.mjs`
- Screenshots: `node devtools/shots.cjs`
- Dossier: `MAKEFUN_OUTPUT_DIR=out node main.ts` then
  `node devtools/measure-dossier.mjs out/dossier.json`
- Fresh-dir ×2: copy dir to two fresh locations (drop `out/`), run
  main.ts with MAKEFUN_OUTPUT_DIR=out in each, compare md5s.

## Incidents

**No bug caught by the gates this version.** Two near-misses in the
diet itself, both caught by byte math before any gate ran (see Diet
near-misses above): (1) the first `${J}` edit hit the J def itself and
made it self-referential — the v31 L6 trap, re-learned; (2) the first
attribute-site drafts carried 4 extra leading spaces (−7 B instead of
−11 B per site). The `toStormMoon` label renders at y=52 overlapping
the HUD subtitle — same as v31–v39's top-row parent hotspots; not a
defect, do not fix. No service restart.

## Cleanup

Dev server killed by PID (20764); port 8082 verified dead (curl 000,
no listener in `ss`); port 8080 untouched and still answering (200) —
the space builder's v178 server (PID 19768), not mine, not restarted
or killed. Transients removed (two fresh copies in /tmp, dev-server.log).
Visual shots `visual-stormbell-stormmoon.jpg` +
`visual-stormmoon.jpg` kept as evidence.

## Notes for v41

- Diet-check baseline is **795 events**; next sky **sk41**.
- Headroom is **312 B** — the absolute 163,840 B dossier cap is the
  binding constraint again, and the diet is now FULLY SPENT: the J
  table was the last structural lever (post-expansion scan: 25 B
  theoretical remainder, not worth a const). A v41 expansion of the
  usual shape (~+800 B) would need a ~+490 B diet that does not
  exist. **Realistic v41 options: (a) a minimal 2-line expansion with
  the cheapest painter and no new hotspot art — still ~+600 B, over;
  (b) NO expansion — sign v40 as the final version.** Do not force a
  v41 expansion that breaches the cap; a cap breach is worse than no
  new scene. v39's warning stands, one version later: v40 is a strong
  final candidate.
- Remaining parents: arch (NO clean rect — its opening contains the
  arch centre (590,390)), cave, cellar, quarters, well (clean rect but
  underground); stormBell now has an offshoot. Prefer an outdoor
  parent so dusk('sk41', …) fits.
- Lessons from v40: (1) **A const that already contains leading
  whitespace must not be repeated at the call site** — the call site
  is `${J}`, not `    ${J}`; a per-site saving ≠ the predicted 11 B
  means the output changed. (2) **The first `${NAME}` edit can hit
  the def itself** — when batch-substituting a new const, anchor the
  first edits so the def cannot match (end the old_text in `>` here,
  or fix the def first and verify it last). (3) The ×95 boilerplate is
  SPENT (tabled by `J` at ×97); do not retry it. (4) Tail-go parents
  (stormBell, highCloud moon) cost ~+115 B for 5 tokens vs +71–74 B
  for steps-string tokens — prefer a steps-string parent when the
  budget is this tight. (5) Screenshot md5s can match an older version
  exactly (1-cover = v39, 3-puzzle = v37, 4-ending = v39/v37) —
  animation-phase coincidence; eyeball content, do not chase md5s.
  (6) Playtest Gate numbering: the newest offshoot gate is 2h12 (moon
  over the storm bell, in Gate 5a2); v41's gate is 2h13, placed
  wherever ITS parent is visited.
- Bundle must cover all builder sessions v1–v40 (v40 agent
  30142664-6aa7-47f8-9c81-52f0c9ae7919).
