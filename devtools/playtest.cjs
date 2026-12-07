// The Clockwork Lighthouse — automated play-test. Serves game/ on
// port 8082, plays the whole game through real clicks in a real
// browser, and checks every gate: full puzzle chain, wrong safe code,
// determinism (same play-through twice, identical event log), and the
// ending. Exits non-zero on any failure.
const { chromium } = require('/home/hatch/workspace/pwtest2/node_modules/playwright-core');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const PORT = 8082;
const URL = `http://localhost:${PORT}/index.html`;

let failures = 0;
function check(name, ok, extra = '') {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${extra ? ' — ' + extra : ''}`);
  if (!ok) failures += 1;
}

async function advanceDialogue(page) {
  // The dawn ending now runs 14 lines (ending + eleven extra lines), so
  // the cap must clear 14 advances: 16 leaves headroom for the next
  // version's extra ending line too.
  for (let i = 0; i < 16; i++) {
    const dlg = await page.$('[data-action="next-line"]');
    if (!dlg) return;
    await dlg.click();
    await page.waitForTimeout(60);
  }
  throw new Error('dialogue did not close after 16 advances');
}

async function clickHotspot(page, id) {
  await advanceDialogue(page);
  await page.click(`[data-hotspot="${id}"]`, { timeout: 5000 });
  await page.waitForTimeout(80);
}

// The dialogue line currently on screen ('' when none).
async function dialogueText(page) {
  return page.evaluate(() => window.__game.state.dialogue ? window.__game.state.dialogue.text : '');
}

async function sceneIs(page, name) {
  return page.evaluate((n) => window.__game.state.scene === n, name);
}

// The objective line the game writes into #status (scene + objective +
// dialogue). Used to prove the objective actually tracks progress.
async function objectiveIs(page, text) {
  return (await page.evaluate(() => document.getElementById('status').textContent)).includes(text);
}

async function main() {
  const server = spawn('node', ['serve.ts', '--port', String(PORT)], { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'] });
  let serverLog = '';
  server.stdout.on('data', (d) => { serverLog += d; });
  server.stderr.on('data', (d) => { serverLog += d; });
  try {
    // Wait for the server to answer.
    for (let i = 0; i < 50; i++) {
      try {
        const res = await fetch(URL);
        if (res.ok) break;
      } catch { /* not up yet */ }
      await new Promise((r) => setTimeout(r, 200));
    }
    const browser = await chromium.launch({
      executablePath: process.env.HOME + '/.cache/ms-playwright/chromium-1148/chrome-linux/chrome',
      args: ['--no-sandbox'],
    });
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    const errors = [];
    page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
    page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
    page.on('requestfailed', (r) => errors.push('requestfailed: ' + r.url()));

    await page.goto(URL, { waitUntil: 'load' });
    await page.waitForFunction(() => window.__shotReady === true, null, { timeout: 30000 });

    // --- Gate 1: intro + shore ---
    await advanceDialogue(page);
    check('intro dialogue closes', (await page.$('[data-action="next-line"]')) === null);
    await clickHotspot(page, 'gull');
    await clickHotspot(page, 'boat');
    const inv1 = await page.evaluate(() => window.__game.state.inventory.slice());
    check('brass key taken from rowboat', inv1.includes('brassKey'), JSON.stringify(inv1));
    await clickHotspot(page, 'feather1');
    check('first gull feather taken on the shore', await page.evaluate(() => window.__game.state.feathers.includes('feather1')));
    await clickHotspot(page, 'feather1');
    check('feather is clickable only once', await page.evaluate(() => window.__game.state.feathers.length === 1));
    await clickHotspot(page, 'glass2');
    check('first piece of sea glass taken in the shallows', await page.evaluate(() => window.__game.state.glass.includes('glass2')));
    await clickHotspot(page, 'glass2');
    check('sea glass is clickable only once', await page.evaluate(() => window.__game.state.glass.length === 1));
    await clickHotspot(page, 'knot1');
    check('first driftwood knot taken on the shore', await page.evaluate(() => window.__game.state.driftwood.includes('knot1')));
    await clickHotspot(page, 'knot1');
    check('driftwood knot is clickable only once', await page.evaluate(() => window.__game.state.driftwood.length === 1));
    // --- Gate 1b: the wooden jetty ---
    await clickHotspot(page, 'toJetty');
    check('wooden jetty reached', await sceneIs(page, 'jetty'));
    await clickHotspot(page, 'mooring');
    check('mooring post examined', (await dialogueText(page)).includes('mooring post'));
    await clickHotspot(page, 'button1');
    check('first brass button taken on the jetty', await page.evaluate(() => window.__game.state.buttons.includes('button1')));
    await clickHotspot(page, 'button1');
    check('button is clickable only once', await page.evaluate(() => window.__game.state.buttons.length === 1));
    await clickHotspot(page, 'glass3');
    check('second piece of sea glass taken on the jetty', await page.evaluate(() => window.__game.state.glass.length === 2));
    await clickHotspot(page, 'glass3');
    check('jetty sea glass is clickable only once', await page.evaluate(() => window.__game.state.glass.length === 2));
    await clickHotspot(page, 'knot2');
    check('second driftwood knot taken on the jetty', await page.evaluate(() => window.__game.state.driftwood.length === 2));
    await clickHotspot(page, 'knot2');
    check('jetty driftwood knot is clickable only once', await page.evaluate(() => window.__game.state.driftwood.length === 2));
    // --- Gate 1b2: the rowboat, off the jetty ---
    await clickHotspot(page, 'toRowboat');
    check('rowboat reached', await sceneIs(page, 'rowboat'));
    await clickHotspot(page, 'rowboat');
    check('keeper’s rowboat examined', (await dialogueText(page)).includes('rowboat'));
    await clickHotspot(page, 'oars');
    check('oars examined', (await dialogueText(page)).includes('oars'));
    await clickHotspot(page, 'bailer');
    check('tin bailer examined', (await dialogueText(page)).includes('bailer'));
    await clickHotspot(page, 'tideLine');
    check('tide line examined', (await dialogueText(page)).includes('tide line'));
    // --- Gate 2h9: the gull over the rowboat, off the rowboat ---
    await clickHotspot(page, 'toBoatGull');
    check('gull over the rowboat reached', await sceneIs(page, 'boatGull'));
    await clickHotspot(page, 'boatGull');
    check('gull circles above the rowboat', (await dialogueText(page)).includes('circles above the rowboat'));
    await clickHotspot(page, 'boatGullFar');
    check('far gull rides the same wind', (await dialogueText(page)).includes('same wind'));
    await clickHotspot(page, 'boatGullSea');
    check('open sea seen from the gull', (await dialogueText(page)).includes('Past the gulls'));
    await clickHotspot(page, 'toRowboat');
    check('back to the rowboat from the gull', await sceneIs(page, 'rowboat'));
    await clickHotspot(page, 'toJetty');
    check('back to the jetty from the rowboat', await sceneIs(page, 'jetty'));
    await clickHotspot(page, 'toShore');
    check('back to the shore from the jetty', await sceneIs(page, 'shore'));
    // --- Gate 1b3: the jetty lamp, off the jetty ---
    await clickHotspot(page, 'toJetty');
    check('wooden jetty reached for the lamp', await sceneIs(page, 'jetty'));
    await clickHotspot(page, 'toJettyLamp');
    check('jetty lamp reached', await sceneIs(page, 'jettyLamp'));
    await clickHotspot(page, 'jettyLamp');
    check('jetty lamp examined', (await dialogueText(page)).includes('little lamp'));
    await page.click('[data-action="next-line"]');
    await page.waitForTimeout(60);
    check('lamp glass salt-clouded, flame steady', (await dialogueText(page)).includes('salt-clouded'));
    await clickHotspot(page, 'lampFlame');
    check('lamp flames examined', (await dialogueText(page)).includes('Two small flames'));
    await clickHotspot(page, 'lampPost');
    check('lamp post examined', (await dialogueText(page)).includes('tar-black'));
    await clickHotspot(page, 'lampView');
    check('open sea seen from the jetty lamp', (await dialogueText(page)).includes('Past the little lamp'));
    await clickHotspot(page, 'toJetty');
    check('back to the jetty from the lamp', await sceneIs(page, 'jetty'));
    await clickHotspot(page, 'toShore');
    check('back to the shore from the jetty after the lamp', await sceneIs(page, 'shore'));
    // --- Gate 1b4: the moths at the lamp, off the jetty lamp ---
    await clickHotspot(page, 'toJetty');
    check('wooden jetty reached for the moths', await sceneIs(page, 'jetty'));
    await clickHotspot(page, 'toJettyLamp');
    check('jetty lamp reached for the moths', await sceneIs(page, 'jettyLamp'));
    await clickHotspot(page, 'toMoths');
    check('moths at the lamp reached', await sceneIs(page, 'moths'));
    await clickHotspot(page, 'moths');
    check('moths examined', (await dialogueText(page)).includes('Moths dance'));
    await clickHotspot(page, 'mothWing');
    check('moth wing examined', (await dialogueText(page)).includes('dust on its wings'));
    await clickHotspot(page, 'mothSea');
    check('the sea below seen from the moths', (await dialogueText(page)).includes('Meridian’s lanterns'));
    await clickHotspot(page, 'toJettyLamp');
    check('back to the jetty lamp from the moths', await sceneIs(page, 'jettyLamp'));
    await clickHotspot(page, 'toJetty');
    check('back to the jetty from the lamp after the moths', await sceneIs(page, 'jetty'));
    await clickHotspot(page, 'toShore');
    check('back to the shore from the jetty after the moths', await sceneIs(page, 'shore'));
    // --- Gate 1c: the tide pool ---
    await clickHotspot(page, 'toTidepool');
    check('tide pool reached', await sceneIs(page, 'tidepool'));
    await clickHotspot(page, 'bottle');
    check('keeper’s bottled note read', await page.evaluate(() => window.__game.state.flags.bottleRead === true));
    await clickHotspot(page, 'crab');
    await clickHotspot(page, 'feather2');
    check('second feather taken in the tide pool', await page.evaluate(() => window.__game.state.feathers.length === 2));
    await clickHotspot(page, 'knot3');
    check('third driftwood knot taken in the tide pool', await page.evaluate(() => window.__game.state.driftwood.length === 3));
    // --- Gate 1c2: the stone arch, off the tide pool ---
    await clickHotspot(page, 'toArch');
    check('stone arch reached', await sceneIs(page, 'arch'));
    await clickHotspot(page, 'arch');
    check('stone arch examined', (await dialogueText(page)).includes('arch of stone'));
    await page.click('[data-action="next-line"]');
    await page.waitForTimeout(60);
    check('keeper’s mark mentioned at the arch', (await dialogueText(page)).includes('carved a mark'));
    await clickHotspot(page, 'archGulls');
    check('gulls above the arch', (await dialogueText(page)).includes('Gulls crowd'));
    await clickHotspot(page, 'archMark');
    check('carved mark found in the arch', (await dialogueText(page)).includes('carved mark'));
    await clickHotspot(page, 'archPool');
    check('rock pool under the arch', (await dialogueText(page)).includes('rock pool'));
    await clickHotspot(page, 'toTidepool');
    check('back to the tide pool from the arch', await sceneIs(page, 'tidepool'));
    // --- Gate 1d: the tide cave, off the tide pool ---
    await clickHotspot(page, 'toCave');
    check('tide cave reached', await sceneIs(page, 'cave'));
    await clickHotspot(page, 'cavePool');
    check('still pool examined in the cave', (await dialogueText(page)).includes('still pool'));
    await clickHotspot(page, 'glass1');
    check('third piece of sea glass taken in the cave', await page.evaluate(() => window.__game.state.glass.length === 3));
    await clickHotspot(page, 'glass1');
    check('cave sea glass is clickable only once', await page.evaluate(() => window.__game.state.glass.length === 3));
    // --- Gate 1e: the tide clock, in the cave ---
    await clickHotspot(page, 'tideMarks');
    check('carved tide marks read in the cave', (await dialogueText(page)).includes('Seven'));
    await clickHotspot(page, 'tideClock');
    check('tide clock dial opens', await page.evaluate(() => window.__game.state.tideOpen_ui === true));
    // Wrong hour first: from 12, three cycles land on 3.
    await page.click('[data-tide]');
    await page.click('[data-tide]');
    await page.click('[data-tide]');
    check('tide clock dial cycles to 3', await page.evaluate(() => window.__game.state.tideHour === 3));
    await page.click('[data-action="tide-try"]');
    await page.waitForTimeout(100);
    check('wrong tide hour (3) rejected', await page.evaluate(() => window.__game.state.flags.tideSolved !== true));
    check('wrong tide hour leaves the pool dark', (await dialogueText(page)).includes('pool stays dark'));
    await advanceDialogue(page);
    // Right hour: from 3, four more cycles land on 7.
    await page.click('[data-tide]');
    await page.click('[data-tide]');
    await page.click('[data-tide]');
    await page.click('[data-tide]');
    check('tide clock dial cycles to 7', await page.evaluate(() => window.__game.state.tideHour === 7));
    await page.click('[data-action="tide-try"]');
    await page.waitForTimeout(100);
    check('tide clock set to seven', await page.evaluate(() => window.__game.state.flags.tideSolved === true));
    await advanceDialogue(page);
    await clickHotspot(page, 'tideClock');
    check('tide clock stands solved after opening', (await dialogueText(page)).includes('seven'));
    await clickHotspot(page, 'toTidepool');
    check('back to the tide pool from the cave', await sceneIs(page, 'tidepool'));
    // --- Gate 1c3: the soaring gull, off the tide pool ---
    await clickHotspot(page, 'toSoaringGull');
    check('soaring gull reached', await sceneIs(page, 'soaringGull'));
    await clickHotspot(page, 'soaringGull');
    check('soaring gull heard', (await dialogueText(page)).includes('Kree!'));
    await page.click('[data-action="next-line"]');
    await page.waitForTimeout(60);
    check('soaring gull watched from below', (await dialogueText(page)).includes('higher than the lamp'));
    await clickHotspot(page, 'towerBelow');
    check('tower seen small from above', (await dialogueText(page)).includes('small as a toy'));
    await clickHotspot(page, 'seaBelow');
    check('calm sea seen from above', (await dialogueText(page)).includes('calm as glass'));
    await clickHotspot(page, 'moonHigh');
    check('high moon seen', (await dialogueText(page)).includes('fat and gold'));
    // --- Gate 2h8: the high view, off the soaring gull ---
    await clickHotspot(page, 'toHighView');
    check('high view reached', await sceneIs(page, 'highView'));
    await clickHotspot(page, 'highGull');
    check('high gull hangs on the wind', (await dialogueText(page)).includes('hangs on the wind'));
    await clickHotspot(page, 'highTower');
    check('tower seen small from the high view', (await dialogueText(page)).includes('one bright eye'));
    await clickHotspot(page, 'highSea');
    check('open sea seen from the high view', (await dialogueText(page)).includes('Past the gull'));
    await clickHotspot(page, 'toSoaringGull');
    check('back to the soaring gull from the high view', await sceneIs(page, 'soaringGull'));
    await clickHotspot(page, 'toTidepool');
    check('back to the tide pool from the soaring gull', await sceneIs(page, 'tidepool'));
    await clickHotspot(page, 'toShore');
    check('back to the shore', await sceneIs(page, 'shore'));
    await clickHotspot(page, 'gate');
    check('gate opens with the brass key', await page.evaluate(() => window.__game.state.flags.gateOpen === true));
    check('objective advances after the gate', await objectiveIs(page, 'Find oil for the great lamp.'));
    await clickHotspot(page, 'toPath');
    check('cliff path reached', await sceneIs(page, 'path'));

    // --- Gate 2: the path ---
    await clickHotspot(page, 'hut');
    check('oil can taken from the hut', await page.evaluate(() => window.__game.state.inventory.includes('oilCan')));
    check('objective advances after the oil', await objectiveIs(page, 'Read the keeper’s logbook in the study.'));
    await clickHotspot(page, 'signpost');
    await clickHotspot(page, 'telescope');
    check('ship seen through the telescope', await page.evaluate(() => window.__game.state.flags.shipSeen === true));
    await clickHotspot(page, 'card1');
    check('first postcard taken on the path', await page.evaluate(() => window.__game.state.postcards.includes('card1')));
    await clickHotspot(page, 'card1');
    check('postcard is clickable only once', await page.evaluate(() => window.__game.state.postcards.length === 1));
    // --- Gate 2a: the fog bell, off the path ---
    await clickHotspot(page, 'toFogBell');
    check('fog bell reached', await sceneIs(page, 'fogBell'));
    await clickHotspot(page, 'fogBell');
    check('fog bell examined', (await dialogueText(page)).includes('brass, green with salt'));
    await page.click('[data-action="next-line"]');
    await page.waitForTimeout(60);
    check('fog bell hangs silent in clear weather', (await dialogueText(page)).includes('hangs silent'));
    await clickHotspot(page, 'bellFrame');
    check('bell frame examined', (await dialogueText(page)).includes('oak posts'));
    await clickHotspot(page, 'bellRope');
    check('bell rope examined', (await dialogueText(page)).includes('frayed'));
    await clickHotspot(page, 'bellView');
    check('the sea below seen from the bell post', (await dialogueText(page)).includes('whole bay opens out'));
    // --- Gate 2a1: the fog bank, off the fog bell ---
    await clickHotspot(page, 'toFogBank');
    check('fog bank reached', await sceneIs(page, 'fogBank'));
    await clickHotspot(page, 'fogBank');
    check('fog bank examined', (await dialogueText(page)).includes('thick as wool'));
    await clickHotspot(page, 'fogDrift');
    check('fog drift examined', (await dialogueText(page)).includes('Only the bell can find'));
    await clickHotspot(page, 'fogLights');
    check('lights in the fog examined', (await dialogueText(page)).includes('Meridian’s lanterns'));
    await clickHotspot(page, 'fogHorn');
    check('fog horn examined', (await dialogueText(page)).includes('ring it'));
    await clickHotspot(page, 'fogSea');
    check('sea under the fog examined', (await dialogueText(page)).includes('only a sound'));
    await clickHotspot(page, 'toFogBell');
    check('back to the fog bell from the fog bank', await sceneIs(page, 'fogBell'));
    await clickHotspot(page, 'toPath');
    check('back to the path from the fog bell', await sceneIs(page, 'path'));
    await clickHotspot(page, 'toBoathouse');
    check('boathouse reached', await sceneIs(page, 'boathouse'));

    // --- Gate 2b: the boathouse (quest first, rope later) ---
    await clickHotspot(page, 'fisherman');
    check('fisherman gives the compass quest', (await dialogueText(page)).includes('apprentice'));
    await clickHotspot(page, 'workbench');
    await clickHotspot(page, 'rainBarrel');
    check('rain barrel examined behind the boathouse', (await dialogueText(page)).includes('rain barrel'));
    await clickHotspot(page, 'noteBoathouse');
    check('keeper’s third note read in the boathouse', (await dialogueText(page)).includes('All my years'));
    await clickHotspot(page, 'feather3');
    check('third feather taken in the boathouse', await page.evaluate(() => window.__game.state.feathers.length === 3));
    await clickHotspot(page, 'knot4');
    check('fourth driftwood knot taken in the boathouse', await page.evaluate(() => window.__game.state.driftwood.length === 4));
    await clickHotspot(page, 'toNest');
    check('cliff-top nest reached', await sceneIs(page, 'nest'));

    // --- Gate 2c: the nest without a rope, then with one ---
    await clickHotspot(page, 'nest');
    check('nest too far without a rope', (await dialogueText(page)).includes('too far'));
    await clickHotspot(page, 'gulls');
    await clickHotspot(page, 'feather4');
    check('fourth feather taken at the nest', await page.evaluate(() => window.__game.state.feathers.length === 4));
    await clickHotspot(page, 'toBoathouse');
    await clickHotspot(page, 'rope');
    check('rope taken from the hook', await page.evaluate(() => window.__game.state.inventory.includes('rope')));
    await clickHotspot(page, 'fisherman');
    check('fisherman waits for the compass', (await dialogueText(page)).includes('Rope first'));
    await clickHotspot(page, 'toNest');
    await clickHotspot(page, 'nest');
    check('compass taken from the nest', await page.evaluate(() => window.__game.state.inventory.includes('compass')));
    await clickHotspot(page, 'toBoathouse');
    await clickHotspot(page, 'fisherman');
    check('compass returned, polished lens given', await page.evaluate(() => {
      const inv = window.__game.state.inventory;
      return inv.includes('polishedLens') && !inv.includes('compass');
    }));
    await clickHotspot(page, 'fisherman');
    check('fisherman tells the cellar hint', (await dialogueText(page)).includes('cellar'));
    await clickHotspot(page, 'fisherman');
    check('fisherman hints at the feather locations', (await dialogueText(page)).includes('feather'));
    await clickHotspot(page, 'fisherman');
    check('fisherman hints at the postcard locations', (await dialogueText(page)).includes('Postcard'));
    await clickHotspot(page, 'fisherman');
    check('fisherman hints at the sea-chest letters', (await dialogueText(page)).includes('sea chest'));
    await clickHotspot(page, 'fisherman');
    check('fisherman hints at the button locations', (await dialogueText(page)).includes('Brass buttons'));
    await clickHotspot(page, 'fisherman');
    check('fisherman hints at the weather vane', (await dialogueText(page)).includes('east wind'));
    await clickHotspot(page, 'fisherman');
    check('fisherman hints at the sea-glass locations', (await dialogueText(page)).includes('Sea glass'));
    await clickHotspot(page, 'fisherman');
    check('fisherman hints at the tide clock', (await dialogueText(page)).includes('tide clock'));
    await clickHotspot(page, 'fisherman');
    check('fisherman hints at the driftwood locations', (await dialogueText(page)).includes('Driftwood knots'));
    await clickHotspot(page, 'fisherman');
    check('fisherman hints at the signal flag', (await dialogueText(page)).includes('Signal flags'));
    await clickHotspot(page, 'toNest');
    check('back to the nest', await sceneIs(page, 'nest'));
    // --- Gate 2d: the sea shrine, off the nest ---
    await clickHotspot(page, 'toShrine');
    check('sea shrine reached', await sceneIs(page, 'shrine'));
    await clickHotspot(page, 'shrine');
    check('stone shrine examined', (await dialogueText(page)).includes('stone shrine'));
    await clickHotspot(page, 'ribbons');
    check('faded ribbons examined', (await dialogueText(page)).includes('Ribbons'));
    await clickHotspot(page, 'noteShrine');
    check('keeper’s fourth note read at the shrine', (await dialogueText(page)).includes('east wind'));
    await clickHotspot(page, 'glass4');
    check('fourth piece of sea glass taken at the shrine', await page.evaluate(() => window.__game.state.glass.length === 4));
    await clickHotspot(page, 'glass4');
    check('shrine sea glass is clickable only once', await page.evaluate(() => window.__game.state.glass.length === 4));
    // --- Gate 2d2: the first star, off the shrine ---
    await clickHotspot(page, 'toFirstStar');
    check('first star reached', await sceneIs(page, 'firstStar'));
    await clickHotspot(page, 'firstStar');
    check('first star examined', (await dialogueText(page)).includes('wished on it'));
    await clickHotspot(page, 'starGull');
    check('gull by the star examined', (await dialogueText(page)).includes('heading home'));
    await clickHotspot(page, 'starSea');
    check('the sea below seen from the first star', (await dialogueText(page)).includes('Meridian’s lanterns'));
    await clickHotspot(page, 'toShrine');
    check('back to the shrine from the first star', await sceneIs(page, 'shrine'));
    await clickHotspot(page, 'toNest');
    check('back to the nest from the shrine', await sceneIs(page, 'nest'));
    // --- Gate 2e: the flagpole, off the nest ---
    await clickHotspot(page, 'toFlagpole');
    check('flagpole reached', await sceneIs(page, 'flagpole'));
    await clickHotspot(page, 'flag');
    check('signal flag examined', (await dialogueText(page)).includes('signal flag'));
    await clickHotspot(page, 'flagView');
    check('the sea below seen from the flagpole', (await dialogueText(page)).includes('Meridian'));
    await clickHotspot(page, 'flagRope');
    check('halyard examined', (await dialogueText(page)).includes('halyard'));
    // --- Gate 2e2: the signal flags, at the flagpole ---
    await clickHotspot(page, 'signalFlag');
    check('signal flag dial opens', await page.evaluate(() => window.__game.state.flagOpen_ui === true));
    // Wrong colour first: from WHITE, one cycle lands on BLUE.
    await page.click('[data-flag]');
    check('signal flag dial cycles to BLUE', await page.evaluate(() => window.__game.state.flagColor === 1));
    await page.click('[data-action="flag-try"]');
    await page.waitForTimeout(100);
    check('wrong signal flag colour (BLUE) rejected', await page.evaluate(() => window.__game.state.flags.flagSolved !== true));
    check('wrong flag colour is the wrong colour', (await dialogueText(page)).includes('wrong colour'));
    await advanceDialogue(page);
    // Right colour: from BLUE, one more cycle lands on RED.
    await page.click('[data-flag]');
    check('signal flag dial cycles to RED', await page.evaluate(() => window.__game.state.flagColor === 2));
    await page.click('[data-action="flag-try"]');
    await page.waitForTimeout(100);
    check('signal flag raised red', await page.evaluate(() => window.__game.state.flags.flagSolved === true));
    await advanceDialogue(page);
    await clickHotspot(page, 'signalFlag');
    check('red flag stands raised after opening', (await dialogueText(page)).includes('red flag flies'));
    // --- Gate 2e3: the weathercock, off the flagpole ---
    await clickHotspot(page, 'toWeathercock');
    check('weathercock reached', await sceneIs(page, 'weathercock'));
    await clickHotspot(page, 'weathercock');
    check('brass cock examined', (await dialogueText(page)).includes('weather eye'));
    await clickHotspot(page, 'weathercockArrow');
    check('brass arrow examined', (await dialogueText(page)).includes('points east'));
    await clickHotspot(page, 'weathercockView');
    check('the rock below seen from the weathercock', (await dialogueText(page)).includes('Meridian’s lanterns'));
    await clickHotspot(page, 'toFlagpole');
    check('back to the flagpole from the weathercock', await sceneIs(page, 'flagpole'));
    await clickHotspot(page, 'toNest');
    check('back to the nest from the flagpole', await sceneIs(page, 'nest'));
    // --- Gate 2f: the cliff-top beacon, off the nest ---
    await clickHotspot(page, 'toBeacon');
    check('cliff-top beacon reached', await sceneIs(page, 'beacon'));
    await clickHotspot(page, 'beacon');
    check('stone beacon examined', (await dialogueText(page)).includes('stone beacon'));
    await clickHotspot(page, 'beaconView');
    check('the sea below seen from the beacon', (await dialogueText(page)).includes('Meridian'));
    await clickHotspot(page, 'knot5');
    check('fifth driftwood knot taken at the beacon', await page.evaluate(() => window.__game.state.driftwood.length === 5));
    await clickHotspot(page, 'knot5');
    check('beacon driftwood knot is clickable only once', await page.evaluate(() => window.__game.state.driftwood.length === 5));
    // --- Gate 2f2: the beacon steps, off the beacon ---
    await clickHotspot(page, 'toBeaconSteps');
    check('beacon steps reached', await sceneIs(page, 'beaconSteps'));
    await clickHotspot(page, 'beaconSteps');
    check('beacon steps examined', (await dialogueText(page)).includes('Stone steps'));
    await page.click('[data-action="next-line"]');
    await page.waitForTimeout(60);
    check('keeper counted his climbs on the steps', (await dialogueText(page)).includes('one gull per year'));
    await clickHotspot(page, 'stepsView');
    check('the sea below seen from the steps', (await dialogueText(page)).includes('Meridian’s lights'));
    await clickHotspot(page, 'stepsGull');
    check('gull on the steps', (await dialogueText(page)).includes('owns this staircase'));
    await clickHotspot(page, 'stepsMark');
    check('worn step found', (await dialogueText(page)).includes('worn deeper'));
    // --- Gate 2f3: the steps' foot, off the beacon steps ---
    await clickHotspot(page, 'toStepsFoot');
    check('steps foot reached', await sceneIs(page, 'stepsFoot'));
    await clickHotspot(page, 'stepsFoot');
    check('steps foot examined', (await dialogueText(page)).includes('tide comes right up'));
    await clickHotspot(page, 'footPool');
    check('rock pool at the foot examined', (await dialogueText(page)).includes('clear as glass'));
    await clickHotspot(page, 'footSea');
    check('sea at the steps examined', (await dialogueText(page)).includes('patient as the tide'));
    await clickHotspot(page, 'footGull');
    check('gull at the foot examined', (await dialogueText(page)).includes('owns this staircase, same as the one above'));
    await clickHotspot(page, 'footMark');
    check('keeper’s mark on the lowest step found', (await dialogueText(page)).includes('worn almost smooth'));
    await clickHotspot(page, 'toBeaconSteps');
    check('back to the beacon steps from the foot', await sceneIs(page, 'beaconSteps'));
    await clickHotspot(page, 'toBeacon');
    check('back to the beacon from the steps', await sceneIs(page, 'beacon'));
    await clickHotspot(page, 'toNest');
    check('back to the nest from the beacon', await sceneIs(page, 'nest'));
    // --- Gate 2h6: the iron brazier, off the beacon ---
    await clickHotspot(page, 'toBeacon');
    check('beacon reached for the brazier', await sceneIs(page, 'beacon'));
    await clickHotspot(page, 'toBrazier');
    check('iron brazier reached', await sceneIs(page, 'brazier'));
    await clickHotspot(page, 'brazier');
    check('iron brazier examined', (await dialogueText(page)).includes('washtub'));
    await page.click('[data-action="next-line"]');
    await page.waitForTimeout(60);
    check('brazier bowl black with forty years of fires', (await dialogueText(page)).includes('forty years of fires'));
    await clickHotspot(page, 'coals');
    check('cold coals examined', (await dialogueText(page)).includes('Cold coals'));
    await clickHotspot(page, 'brazierView');
    check('open sea seen from the brazier', (await dialogueText(page)).includes('Past the brazier'));
    await clickHotspot(page, 'brazierMark');
    check('carved mark found on the brazier stone', (await dialogueText(page)).includes('keeper’s mark'));
    // --- Gate 2h11: the moon over the brazier, off the brazier ---
    await clickHotspot(page, 'toBrazierMoon');
    check('moon over the brazier reached', await sceneIs(page, 'brazierMoon'));
    await clickHotspot(page, 'brazierMoon');
    check('moon hangs over the brazier', (await dialogueText(page)).includes('moon hangs over the brazier'));
    await clickHotspot(page, 'brazierMoonFar');
    check('gull crosses the moon', (await dialogueText(page)).includes('crosses the moon'));
    await clickHotspot(page, 'brazierMoonSea');
    check('open sea seen from the moon', (await dialogueText(page)).includes('sea runs dark'));
    await clickHotspot(page, 'toBrazier');
    check('back to the brazier from the moon', await sceneIs(page, 'brazier'));
    await clickHotspot(page, 'toBeacon');
    check('back to the beacon from the brazier', await sceneIs(page, 'beacon'));
    await clickHotspot(page, 'toNest');
    check('back to the nest from the beacon after the brazier', await sceneIs(page, 'nest'));
    // --- Gate 2g: the north point, off the nest ---
    await clickHotspot(page, 'toNorthPoint');
    check('north point reached', await sceneIs(page, 'northPoint'));
    await clickHotspot(page, 'northPoint');
    check('rocky point examined', (await dialogueText(page)).includes('far tip'));
    await page.click('[data-action="next-line"]');
    await page.waitForTimeout(60);
    check('Meridian close at hand from the point', (await dialogueText(page)).includes('count her lanterns'));
    await clickHotspot(page, 'cairn');
    check('stone cairn examined', (await dialogueText(page)).includes('cairn of stones'));
    await clickHotspot(page, 'waves');
    check('breaking waves examined', (await dialogueText(page)).includes('break white'));
    await clickHotspot(page, 'ship');
    check('Meridian examined from the point', (await dialogueText(page)).includes('three-masted'));
    await clickHotspot(page, 'toNest');
    check('back to the nest from the north point', await sceneIs(page, 'nest'));
    // --- Gate 2h: the sea stack, off the north point ---
    await clickHotspot(page, 'toNorthPoint');
    check('north point reached again', await sceneIs(page, 'northPoint'));
    await clickHotspot(page, 'toSeaStack');
    check('sea stack reached', await sceneIs(page, 'seaStack'));
    await clickHotspot(page, 'seaStack');
    check('sea stack examined', (await dialogueText(page)).includes('broken tooth'));
    await page.click('[data-action="next-line"]');
    await page.waitForTimeout(60);
    check('keeper saw the stack coming home', (await dialogueText(page)).includes('coming home'));
    await clickHotspot(page, 'stackGulls');
    check('gulls on the stack examined', (await dialogueText(page)).includes('shoulder to shoulder'));
    await clickHotspot(page, 'stackView');
    check('open sea seen from the stack', (await dialogueText(page)).includes('burning small and steady'));
    await clickHotspot(page, 'stackBase');
    check('stack base examined', (await dialogueText(page)).includes('black with weed'));
    await clickHotspot(page, 'toNorthPoint');
    check('back to the north point from the sea stack', await sceneIs(page, 'northPoint'));
    await clickHotspot(page, 'toNest');
    check('back to the nest from the north point after the sea stack', await sceneIs(page, 'nest'));
    // --- Gate 2h3: the gull rock, off the sea stack ---
    await clickHotspot(page, 'toNorthPoint');
    check('north point reached for the gull rock', await sceneIs(page, 'northPoint'));
    await clickHotspot(page, 'toSeaStack');
    check('sea stack reached on the way to the gull rock', await sceneIs(page, 'seaStack'));
    await clickHotspot(page, 'toGullRock');
    check('gull rock reached', await sceneIs(page, 'gullRock'));
    await clickHotspot(page, 'gullRock');
    check('gull rock examined', (await dialogueText(page)).includes('flat as a table'));
    await page.click('[data-action="next-line"]');
    await page.waitForTimeout(60);
    check('keeper counted the gulls on the rock', (await dialogueText(page)).includes('forty-one'));
    await clickHotspot(page, 'gullColony');
    check('gull colony examined', (await dialogueText(page)).includes('more gulls than'));
    await clickHotspot(page, 'rockPool');
    check('rock pool examined', (await dialogueText(page)).includes('still as glass'));
    await clickHotspot(page, 'rockView');
    check('open sea seen from the gull rock', (await dialogueText(page)).includes('Past the gull rock'));
    await clickHotspot(page, 'toSeaStack');
    check('back to the sea stack from the gull rock', await sceneIs(page, 'seaStack'));
    await clickHotspot(page, 'toNorthPoint');
    check('back to the north point from the sea stack after the gull rock', await sceneIs(page, 'northPoint'));
    await clickHotspot(page, 'toNest');
    check('back to the nest from the north point after the gull rock', await sceneIs(page, 'nest'));
    // --- Gate 2h5: the speckled egg, off the gull rock ---
    await clickHotspot(page, 'toNorthPoint');
    check('north point reached for the egg', await sceneIs(page, 'northPoint'));
    await clickHotspot(page, 'toSeaStack');
    check('sea stack reached on the way to the egg', await sceneIs(page, 'seaStack'));
    await clickHotspot(page, 'toGullRock');
    check('gull rock reached on the way to the egg', await sceneIs(page, 'gullRock'));
    await clickHotspot(page, 'toEgg');
    check('speckled egg reached', await sceneIs(page, 'egg'));
    await clickHotspot(page, 'egg');
    check('speckled egg examined', (await dialogueText(page)).includes('speckled'));
    await page.click('[data-action="next-line"]');
    await page.waitForTimeout(60);
    check('egg is still warm', (await dialogueText(page)).includes('still warm'));
    await clickHotspot(page, 'eggNest');
    check('egg nest examined', (await dialogueText(page)).includes('twigs'));
    await clickHotspot(page, 'eggFeather');
    check('egg feather examined', (await dialogueText(page)).includes('gull feather'));
    await clickHotspot(page, 'eggView');
    check('open sea seen from the egg', (await dialogueText(page)).includes('Past the egg'));
    // --- Gate 2h7: the mother gull, off the speckled egg ---
    await clickHotspot(page, 'toMotherGull');
    check('mother gull reached', await sceneIs(page, 'motherGull'));
    await clickHotspot(page, 'motherGull');
    check('mother gull comes home', (await dialogueText(page)).includes('wide wings'));
    await clickHotspot(page, 'motherEgg');
    check('mother egg examined', (await dialogueText(page)).includes('speckled and warm'));
    await clickHotspot(page, 'motherSea');
    check('open sea seen from the mother gull', (await dialogueText(page)).includes('Past the nest'));
    await clickHotspot(page, 'toEgg');
    check('back to the speckled egg from the mother gull', await sceneIs(page, 'egg'));
    await clickHotspot(page, 'toGullRock');
    check('back to the gull rock from the egg', await sceneIs(page, 'gullRock'));
    await clickHotspot(page, 'toSeaStack');
    check('back to the sea stack from the gull rock after the egg', await sceneIs(page, 'seaStack'));
    await clickHotspot(page, 'toNorthPoint');
    check('back to the north point from the sea stack after the egg', await sceneIs(page, 'northPoint'));
    await clickHotspot(page, 'toNest');
    check('back to the nest from the north point after the egg', await sceneIs(page, 'nest'));
    // --- Gate 2h2: the wreck, off the north point ---
    await clickHotspot(page, 'toNorthPoint');
    check('north point reached for the wreck', await sceneIs(page, 'northPoint'));
    await clickHotspot(page, 'toWreck');
    check('the wreck reached', await sceneIs(page, 'wreck'));
    await clickHotspot(page, 'wreck');
    check('wrecked fishing boat examined', (await dialogueText(page)).includes('split like a dropped plate'));
    await page.click('[data-action="next-line"]');
    await page.waitForTimeout(60);
    check('keeper rang the bell for the wreck', (await dialogueText(page)).includes('rang the bell for her'));
    await clickHotspot(page, 'wreckGulls');
    check('gulls on the wreck examined', (await dialogueText(page)).includes('bold as thieves'));
    await clickHotspot(page, 'wreckView');
    check('open sea seen past the wreck', (await dialogueText(page)).includes('Past the wreck'));
    await clickHotspot(page, 'wreckMast');
    check('broken mast examined', (await dialogueText(page)).includes('snapped clean off'));
    await clickHotspot(page, 'toNorthPoint');
    check('back to the north point from the wreck', await sceneIs(page, 'northPoint'));
    await clickHotspot(page, 'toNest');
    check('back to the nest from the north point after the wreck', await sceneIs(page, 'nest'));
    // --- Gate 2h4: the figurehead, off the wreck ---
    await clickHotspot(page, 'toNorthPoint');
    check('north point reached for the figurehead', await sceneIs(page, 'northPoint'));
    await clickHotspot(page, 'toWreck');
    check('the wreck reached on the way to the figurehead', await sceneIs(page, 'wreck'));
    await clickHotspot(page, 'toFigurehead');
    check('figurehead reached', await sceneIs(page, 'figurehead'));
    await clickHotspot(page, 'figurehead');
    check('figurehead examined', (await dialogueText(page)).includes('wooden mermaid'));
    await page.click('[data-action="next-line"]');
    await page.waitForTimeout(60);
    check('keeper carved the figurehead himself', (await dialogueText(page)).includes('carved her himself'));
    await clickHotspot(page, 'figureheadFace');
    check('her painted face examined', (await dialogueText(page)).includes('still painted'));
    await clickHotspot(page, 'figureheadLantern');
    check('her little lantern examined', (await dialogueText(page)).includes('carried a light'));
    await clickHotspot(page, 'figureheadView');
    check('open sea seen from the figurehead', (await dialogueText(page)).includes('Past the figurehead'));
    // --- Gate 2h10: the moon over the figurehead, off the figurehead ---
    await clickHotspot(page, 'toFigureMoon');
    check('moon over the figurehead reached', await sceneIs(page, 'figureMoon'));
    await clickHotspot(page, 'figureMoon');
    check('moon hangs over the figurehead', (await dialogueText(page)).includes('painted eyes catch the gold'));
    await clickHotspot(page, 'figureMoonFar');
    check('gull crosses the moon', (await dialogueText(page)).includes('black against the gold'));
    await clickHotspot(page, 'figureMoonSea');
    check('open sea seen from the moon', (await dialogueText(page)).includes('Past the figurehead'));
    await clickHotspot(page, 'toFigurehead');
    check('back to the figurehead from the moon', await sceneIs(page, 'figurehead'));
    await clickHotspot(page, 'toWreck');
    check('back to the wreck from the figurehead', await sceneIs(page, 'wreck'));
    await clickHotspot(page, 'toNorthPoint');
    check('back to the north point from the wreck after the figurehead', await sceneIs(page, 'northPoint'));
    await clickHotspot(page, 'toNest');
    check('back to the nest from the north point after the figurehead', await sceneIs(page, 'nest'));
    await clickHotspot(page, 'toDoor');
    check('lighthouse door reached', await sceneIs(page, 'door'));

    // --- Gate 3: the cat + the door + the garden ---
    await clickHotspot(page, 'cat');
    await clickHotspot(page, 'cat');
    await clickHotspot(page, 'cat');
    await clickHotspot(page, 'cat');
    await clickHotspot(page, 'cat');
    await clickHotspot(page, 'cat');
    await clickHotspot(page, 'cat');
    await clickHotspot(page, 'cat');
    await clickHotspot(page, 'cat');
    await clickHotspot(page, 'cat');
    await clickHotspot(page, 'cat');
    await clickHotspot(page, 'cat');
    await clickHotspot(page, 'cat');
    await clickHotspot(page, 'cat');
    await clickHotspot(page, 'cat');
    check('cat talks fifteen times', await page.evaluate(() => window.__game.state.catTalks === 15));
    await clickHotspot(page, 'board');
    await clickHotspot(page, 'card2');
    check('second postcard taken at the door', await page.evaluate(() => window.__game.state.postcards.length === 2));
    await clickHotspot(page, 'toGarden');
    check('lighthouse garden reached', await sceneIs(page, 'garden'));
    await clickHotspot(page, 'bench');
    check('keeper’s first note read on the bench', (await dialogueText(page)).includes('Salt'));
    await clickHotspot(page, 'roses');
    await clickHotspot(page, 'sundial');
    await clickHotspot(page, 'button3');
    check('second brass button taken in the garden', await page.evaluate(() => window.__game.state.buttons.length === 2));
    await clickHotspot(page, 'glass5');
    check('fifth piece of sea glass taken in the garden', await page.evaluate(() => window.__game.state.glass.length === 5));
    await clickHotspot(page, 'glass5');
    check('garden sea glass is clickable only once', await page.evaluate(() => window.__game.state.glass.length === 5));
    // --- Gate 3a: the old well, off the garden ---
    await clickHotspot(page, 'toWell');
    check('old well reached', await sceneIs(page, 'well'));
    await clickHotspot(page, 'well');
    check('old well examined', (await dialogueText(page)).includes('stone well'));
    await page.click('[data-action="next-line"]');
    await page.waitForTimeout(60);
    check('well rope still tied', (await dialogueText(page)).includes('rope is still tied'));
    await clickHotspot(page, 'bucket');
    check('tin bucket examined', (await dialogueText(page)).includes('tin bucket'));
    await clickHotspot(page, 'wellRope');
    check('well rope examined', (await dialogueText(page)).includes('little roof'));
    await clickHotspot(page, 'moss');
    check('moss on the well examined', (await dialogueText(page)).includes('Moss grows'));
    await clickHotspot(page, 'toGarden');
    check('back to the garden from the well', await sceneIs(page, 'garden'));
    await clickHotspot(page, 'toDoor');
    check('back to the door from the garden', await sceneIs(page, 'door'));
    await clickHotspot(page, 'doorEnter');
    check('keeper’s study reached', await sceneIs(page, 'study'));

    // --- Gate 4: study + safe (wrong code first, then right) ---
    await clickHotspot(page, 'desk');
    check('logbook read, combination learned', await page.evaluate(() => window.__game.state.flags.logRead === true && window.__game.state.inventory.includes('logbook')));
    check('objective advances after the logbook', await objectiveIs(page, 'Open the safe: three gulls, one cat, four chimes.'));
    // --- Gate 4a: the keeper's quarters + the sea chest ---
    await clickHotspot(page, 'toQuarters');
    check('keeper’s quarters reached', await sceneIs(page, 'quarters'));
    await clickHotspot(page, 'bunk');
    await clickHotspot(page, 'chest');
    check('sea chest dial opens', await page.evaluate(() => window.__game.state.chestOpen_ui === true));
    // Wrong letters A-A-A must fail.
    await page.click('[data-action="chest-try"]');
    await page.waitForTimeout(100);
    check('wrong chest letters (AAA) rejected', await page.evaluate(() => window.__game.state.flags.chestOpen !== true));
    await advanceDialogue(page);
    // One cycle of the first dial proves the wheels turn.
    await page.click('[data-chest="0"]');
    check('chest dial cycles A to B', await page.evaluate(() => window.__game.state.chestLetters[0] === 'B'));
    // Right letters S-E-A: the keeper's notes spell SEA.
    await page.evaluate(() => { window.__game.state.chestLetters = ['S', 'E', 'A']; });
    await page.click('[data-action="chest-try"]');
    await page.waitForTimeout(100);
    check('sea chest opens on S-E-A', await page.evaluate(() => window.__game.state.flags.chestOpen === true));
    check('keeper’s letter in satchel', await page.evaluate(() => window.__game.state.inventory.includes('keeperLetter')));
    await advanceDialogue(page);
    await clickHotspot(page, 'chest');
    check('sea chest stands open after opening', (await dialogueText(page)).includes('stands open'));
    await clickHotspot(page, 'quartersWindow');
    await clickHotspot(page, 'feather5');
    check('fifth feather taken in the quarters', await page.evaluate(() => window.__game.state.feathers.length === 5));
    await clickHotspot(page, 'button5');
    check('third brass button taken in the quarters', await page.evaluate(() => window.__game.state.buttons.length === 3));
    await clickHotspot(page, 'toStudy');
    check('back to the study from the quarters', await sceneIs(page, 'study'));
    // --- Gate 4b: the cellar ---
    await clickHotspot(page, 'toCellar');
    check('cellar reached', await sceneIs(page, 'cellar'));
    await clickHotspot(page, 'crate');
    check('spare wick taken from the crate', await page.evaluate(() => window.__game.state.inventory.includes('spareWick')));
    await clickHotspot(page, 'lantern');
    check('storm lantern lit with the spare wick', await page.evaluate(() => {
      const inv = window.__game.state.inventory;
      return inv.includes('stormLantern') && !inv.includes('spareWick') && window.__game.state.flags.lanternReady === true;
    }));
    await clickHotspot(page, 'tally');
    await clickHotspot(page, 'coat');
    await clickHotspot(page, 'card4');
    check('third postcard taken in the cellar', await page.evaluate(() => window.__game.state.postcards.length === 3));
    await clickHotspot(page, 'button2');
    check('fourth brass button taken in the cellar', await page.evaluate(() => window.__game.state.buttons.length === 4));
    await clickHotspot(page, 'toStudy');
    check('back to the study', await sceneIs(page, 'study'));
    await clickHotspot(page, 'portrait');
    await clickHotspot(page, 'musicbox');
    await clickHotspot(page, 'card3');
    check('fourth postcard taken in the study', await page.evaluate(() => window.__game.state.postcards.length === 4));
    await clickHotspot(page, 'safe');
    check('safe dial opens', await page.evaluate(() => window.__game.state.safeOpen_ui === true));
    // Wrong code 1-1-1 must fail.
    await page.click('[data-safe="0"]');
    await page.click('[data-safe="1"]');
    await page.click('[data-safe="2"]');
    await page.click('[data-action="safe-try"]');
    await page.waitForTimeout(100);
    check('wrong safe code (111) rejected', await page.evaluate(() => window.__game.state.flags.safeOpen !== true));
    await advanceDialogue(page);
    // Right code 3-1-4: dial is at 1-1-1; cycle to 3-1-4.
    await page.click('[data-safe="0"]');
    await page.click('[data-safe="0"]');
    await page.click('[data-safe="2"]');
    await page.click('[data-safe="2"]');
    await page.click('[data-safe="2"]');
    await page.click('[data-action="safe-try"]');
    await page.waitForTimeout(100);
    check('safe opens on 3-1-4', await page.evaluate(() => window.__game.state.flags.safeOpen === true));
    check('flint + crank in satchel', await page.evaluate(() => {
      const inv = window.__game.state.inventory;
      return inv.includes('flint') && inv.includes('crank');
    }));
    await advanceDialogue(page);
    await clickHotspot(page, 'stairs');
    check('lamp room reached', await sceneIs(page, 'lamp'));

    // --- Gate 4c: the tower lookout + the weather vane ---
    await clickHotspot(page, 'toLookout');
    check('tower lookout reached', await sceneIs(page, 'lookout'));
    await clickHotspot(page, 'weatherVane');
    check('weather vane dial opens', await page.evaluate(() => window.__game.state.vaneOpen_ui === true));
    // Wrong direction first: cycle N -> E -> S -> W, then try.
    await page.click('[data-vane]');
    await page.click('[data-vane]');
    await page.click('[data-vane]');
    check('vane dial cycles to W', await page.evaluate(() => window.__game.state.vaneDir === 3));
    await page.click('[data-action="vane-try"]');
    await page.waitForTimeout(100);
    check('wrong vane position (W) rejected', await page.evaluate(() => window.__game.state.flags.vaneSolved !== true));
    await advanceDialogue(page);
    // Right direction: W -> N -> E, then try.
    await page.click('[data-vane]');
    await page.click('[data-vane]');
    check('vane dial cycles to E', await page.evaluate(() => window.__game.state.vaneDir === 1));
    await page.click('[data-action="vane-try"]');
    await page.waitForTimeout(100);
    check('weather vane points east', await page.evaluate(() => window.__game.state.flags.vaneSolved === true));
    check('keeper’s sketch in satchel', await page.evaluate(() => window.__game.state.inventory.includes('keeperSketch')));
    await advanceDialogue(page);
    await clickHotspot(page, 'weatherVane');
    check('vane stands solved after opening', (await dialogueText(page)).includes('points east'));
    await clickHotspot(page, 'shipLights');
    check('ship’s lights seen from the east', (await dialogueText(page)).includes('from the east'));
    await clickHotspot(page, 'noteLookout');
    check('keeper’s second note read on the lookout', (await dialogueText(page)).includes('Even the gulls'));
    await clickHotspot(page, 'card5');
    check('fifth postcard taken on the lookout', await page.evaluate(() => window.__game.state.postcards.length === 5));
    await clickHotspot(page, 'card5');
    check('lookout postcard is clickable only once', await page.evaluate(() => window.__game.state.postcards.length === 5));
    // --- Gate 4d: the high cloud, off the lookout ---
    await clickHotspot(page, 'toHighCloud');
    check('high cloud reached', await sceneIs(page, 'highCloud'));
    await clickHotspot(page, 'highCloud');
    check('high cloud drifts slow as a held breath', (await dialogueText(page)).includes('held breath'));
    await clickHotspot(page, 'cloudEdge');
    check('cloud’s edge bright as a cut coin', (await dialogueText(page)).includes('cut coin'));
    await clickHotspot(page, 'cloudShadow');
    check('cloud’s shadow like a slow dark ship', (await dialogueText(page)).includes('slow dark ship'));
    await clickHotspot(page, 'farSea');
    check('far sea only a darker blue', (await dialogueText(page)).includes('darker blue'));
    await clickHotspot(page, 'moonlit');
    check('moon paves the way home', (await dialogueText(page)).includes('paves the way home'));
    // --- Gate 4d2: the moon over the cloud, off the high cloud ---
    await clickHotspot(page, 'toMoon');
    check('moon over the cloud reached', await sceneIs(page, 'moon'));
    await clickHotspot(page, 'moon');
    check('moon examined', (await dialogueText(page)).includes('big enough to hold'));
    await clickHotspot(page, 'moonCloud');
    check('thin cloud crosses the moon', (await dialogueText(page)).includes('crosses the moon'));
    await clickHotspot(page, 'moonSea');
    check('the sea below seen from the moon', (await dialogueText(page)).includes('Meridian’s lanterns'));
    await clickHotspot(page, 'toHighCloud');
    check('back to the high cloud from the moon', await sceneIs(page, 'highCloud'));
    await clickHotspot(page, 'toLookout');
    check('back to the lookout from the high cloud', await sceneIs(page, 'lookout'));
    await clickHotspot(page, 'toLamp');
    check('back to the lamp room', await sceneIs(page, 'lamp'));
    await clickHotspot(page, 'button4');
    check('fifth brass button taken in the lamp room', await page.evaluate(() => window.__game.state.buttons.length === 5));
    await clickHotspot(page, 'button4');
    check('lamp button is clickable only once', await page.evaluate(() => window.__game.state.buttons.length === 5));

    // --- Gate 5a: the lamp room balcony, off the lamp room ---
    await clickHotspot(page, 'toBalcony');
    check('lamp room balcony reached', await sceneIs(page, 'balcony'));
    await clickHotspot(page, 'balcony');
    check('iron balcony examined', (await dialogueText(page)).includes('iron balcony'));
    await page.click('[data-action="next-line"]');
    await page.waitForTimeout(60);
    check('keeper stood on the balcony every night', (await dialogueText(page)).includes('counting ships'));
    await clickHotspot(page, 'balconyView');
    check('the sea below seen from the balcony', (await dialogueText(page)).includes('Meridian’s lights'));
    await clickHotspot(page, 'balconyGull');
    check('gull on the rail', (await dialogueText(page)).includes('rides the wind'));
    await clickHotspot(page, 'balconyRail');
    check('iron railing worn smooth', (await dialogueText(page)).includes('worn smooth'));
    // --- Gate 5a2: the storm bell, off the balcony ---
    await clickHotspot(page, 'toStormBell');
    check('storm bell reached', await sceneIs(page, 'stormBell'));
    await clickHotspot(page, 'stormBell');
    check('storm bell examined', (await dialogueText(page)).includes('brass bell'));
    await page.click('[data-action="next-line"]');
    await page.waitForTimeout(60);
    check('bell clapper worn smooth as a river stone', (await dialogueText(page)).includes('river stone'));
    await clickHotspot(page, 'bellBeam');
    check('bell beam examined', (await dialogueText(page)).includes('tarred black'));
    await clickHotspot(page, 'stormRope');
    check('bell rope examined', (await dialogueText(page)).includes('salt-stiff'));
    await clickHotspot(page, 'stormView');
    check('open sea seen from the storm bell', (await dialogueText(page)).includes('Past the bell'));
    // --- Gate 2h12: the moon over the storm bell, off the storm bell ---
    await clickHotspot(page, 'toStormMoon');
    check('moon over the storm bell reached', await sceneIs(page, 'stormMoon'));
    await clickHotspot(page, 'stormMoon');
    check('moon hangs over the storm bell', (await dialogueText(page)).includes('moon hangs over the storm bell'));
    await clickHotspot(page, 'stormMoonFar');
    check('gull cuts across the moon', (await dialogueText(page)).includes('cuts across the moon'));
    await clickHotspot(page, 'stormMoonSea');
    check('open sea seen from the moon', (await dialogueText(page)).includes('sea runs dark under the moon'));
    await clickHotspot(page, 'toStormBell');
    check('back to the storm bell from the moon', await sceneIs(page, 'stormBell'));
    await clickHotspot(page, 'toBalcony');
    check('back to the balcony from the storm bell', await sceneIs(page, 'balcony'));
    await clickHotspot(page, 'toLamp');
    check('back to the lamp room from the balcony', await sceneIs(page, 'lamp'));

    // --- Gate 5: the lamp, three steps ---
    await clickHotspot(page, 'lens');
    check('polished lens fitted in the prisms', await page.evaluate(() => window.__game.state.flags.lensFitted === true));
    await clickHotspot(page, 'window');
    await clickHotspot(page, 'lamp');
    check('lamp oiled', await page.evaluate(() => window.__game.state.flags.lampOiled === true));
    await clickHotspot(page, 'lamp');
    check('lamp lit by flint', await page.evaluate(() => window.__game.state.flags.lampLit === true));
    await clickHotspot(page, 'lamp');
    check('lamp wound by crank', await page.evaluate(() => window.__game.state.flags.lampWound === true));
    // Dawn scene arrives ~1.2 s after winding.
    await page.waitForFunction(() => window.__game.state.scene === 'dawn', null, { timeout: 10000 });
    check('dawn ending scene reached', await sceneIs(page, 'dawn'));
    check('objective shows the win at dawn', await objectiveIs(page, 'Dawn breaks. The Meridian is safe.'));
    await advanceDialogue(page);
    check('ending panel shown', (await page.$('[data-action="restart"]')) !== null);
    check('all ten items collected', await page.evaluate(() => window.__game.state.inventory.length === 10));
    check('all five feathers collected', await page.evaluate(() => window.__game.state.feathers.length === 5));
    check('all five postcards collected', await page.evaluate(() => window.__game.state.postcards.length === 5));
    check('all five buttons collected', await page.evaluate(() => window.__game.state.buttons.length === 5));
    check('all five pieces of sea glass collected', await page.evaluate(() => window.__game.state.glass.length === 5));
    check('all five driftwood knots collected', await page.evaluate(() => window.__game.state.driftwood.length === 5));
    check('ending mentions the polished lens', await page.evaluate(() => window.__game.state.log.some((e) => e.startsWith('line:Wren:The polished lens throws'))));
    check('ending mentions the storm lantern', await page.evaluate(() => window.__game.state.log.some((e) => e.startsWith('line:Wren:The storm lantern burns'))));
    check('ending mentions the feathers', await page.evaluate(() => window.__game.state.log.some((e) => e.startsWith('line:Wren:Five white feathers'))));
    check('ending mentions the postcards', await page.evaluate(() => window.__game.state.log.some((e) => e.startsWith('line:Wren:Five postcards'))));
    check('ending mentions the keeper’s letter', await page.evaluate(() => window.__game.state.log.some((e) => e.startsWith('line:Wren:The keeper’s last letter'))));
    check('ending mentions the buttons', await page.evaluate(() => window.__game.state.log.some((e) => e.startsWith('line:Wren:Five brass buttons'))));
    check('ending mentions the keeper’s sketch', await page.evaluate(() => window.__game.state.log.some((e) => e.startsWith('line:Wren:The keeper’s sketch'))));
    check('ending mentions the sea glass', await page.evaluate(() => window.__game.state.log.some((e) => e.startsWith('line:Wren:Five pieces of sea glass'))));
    check('ending mentions the tide clock', await page.evaluate(() => window.__game.state.log.some((e) => e.startsWith('line:Wren:The tide clock stands'))));
    check('ending mentions the driftwood knots', await page.evaluate(() => window.__game.state.log.some((e) => e.startsWith('line:Wren:Five driftwood knots'))));
    check('ending mentions the signal flag', await page.evaluate(() => window.__game.state.log.some((e) => e.startsWith('line:Wren:The signal flag flies'))));

    // --- Gate 6: determinism — same scripted play-through twice ---
    const log1 = await page.evaluate(() => JSON.stringify(window.__game.playthrough().log));
    const log2 = await page.evaluate(() => JSON.stringify(window.__game.playthrough().log));
    check('deterministic play-through (identical event logs)', log1 === log2, `${JSON.parse(log1).length} events`);
    const won = await page.evaluate(() => { const r = window.__game.playthrough(); return r.state.won === true && r.state.scene === 'dawn'; });
    check('scripted play-through wins the game', won);
    const noF = await page.evaluate(() => window.__game.playthrough(false));
    check('game is winnable without the feathers', noF.state.won === true && noF.state.scene === 'dawn' && noF.state.feathers.length === 0);
    check('no-feather run has no feather events', !noF.log.some((e) => e.startsWith('feather:')));
    check('game is winnable without the postcards', noF.state.postcards.length === 0);
    check('no-postcard run has no postcard events', !noF.log.some((e) => e.startsWith('postcard:')));
    check('game is winnable without opening the sea chest', noF.state.flags.chestOpen !== true);
    check('no-chest run has no chest events', !noF.log.some((e) => e.startsWith('chest:')));
    check('no-chest run has no keeper’s letter', !noF.state.inventory.includes('keeperLetter'));
    check('game is winnable without the buttons', noF.state.buttons.length === 0);
    check('no-button run has no button events', !noF.log.some((e) => e.startsWith('button:')));
    check('game is winnable without setting the weather vane', noF.state.flags.vaneSolved !== true);
    check('no-vane run has no vane events', !noF.log.some((e) => e.startsWith('vane:')));
    check('no-vane run has no keeper’s sketch', !noF.state.inventory.includes('keeperSketch'));
    check('game is winnable without the sea glass', noF.state.glass.length === 0);
    check('no-glass run has no glass events', !noF.log.some((e) => e.startsWith('glass:')));
    check('game is winnable without setting the tide clock', noF.state.flags.tideSolved !== true);
    check('no-tide run has no tide events', !noF.log.some((e) => e.startsWith('tide:')));
    check('game is winnable without the driftwood knots', noF.state.driftwood.length === 0);
    check('no-driftwood run has no driftwood events', !noF.log.some((e) => e.startsWith('driftwood:')));
    check('game is winnable without raising the signal flag', noF.state.flags.flagSolved !== true);
    check('no-flag run has no signal-flag events', !noF.log.some((e) => e.startsWith('flag:open-ui') || e.startsWith('flag:color=') || e.startsWith('flag:try:')));
    const noF2 = await page.evaluate(() => JSON.stringify(window.__game.playthrough(false).log));
    check('no-feather play-through is deterministic too', noF2 === JSON.stringify(noF.log), `${JSON.parse(noF2).length} events`);

    // --- Gate 7: no page errors anywhere ---
    check('zero console/page/request errors', errors.length === 0, errors.join(' | '));

    await browser.close();
  } finally {
    server.kill();
  }
  console.log(failures === 0 ? 'PLAYTEST ALL PASS' : `PLAYTEST ${failures} FAILURE(S)`);
  process.exitCode = failures === 0 ? 0 : 1;
}

main().catch((e) => { console.error('PLAYTEST CRASH:', e); process.exit(1); });
