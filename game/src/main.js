// Bootstrap: state, rendering, input, shot staging, deterministic self-test hook.
import { freshState, clickHotspot, nextLine, safeCycle, safeTry, chestCycle, chestTry, vaneCycle, vaneTry, tideCycle, tideTry, flagCycle, flagTry, selectItem, objective, sayEnding } from './engine.js';
import { render } from './render.js';
import { say } from './engine.js';
import { sfx } from './audio.js';
import { stageShot } from './shots.js';

const svg = document.getElementById('game');
const status = document.getElementById('status');

let state = freshState();

function draw() {
  svg.innerHTML = render(state);
  status.textContent = `${state.scene}. ${objective(state)}${state.dialogue ? ' ' + state.dialogue.who + ': ' + state.dialogue.text : ''}`;
  wire();
}

function wire() {
  // One click wire for every selector; dials reuse it below.
  const on = (sel, fn) => svg.querySelectorAll(sel).forEach((el) => el.addEventListener('click', () => { fn(el); }));
  on('[data-hotspot]', (el) => {
    const id = el.getAttribute('data-hotspot');
    if (state.dialogue) { nextLine(state); draw(); return; }
    clickHotspot(state, id);
    sfx(state.flags.lampWound ? 'win' : 'click');
    if (state.flags.lampWound && !state.won) {
      state.won = true;
      state.log.push('won');
      sfx('win');
      setTimeout(() => { state.scene = 'dawn'; sayEnding(state); draw(); }, 1200);
    }
    draw();
  });
  on('[data-item]', (el) => {
    selectItem(state, el.getAttribute('data-item'));
    sfx('click');
    draw();
  });
  on('[data-action="next-line"]', () => { nextLine(state); sfx('click'); draw(); });
  // One dial, three wires (cycle, try, close); all five dials share the shape.
  function wireDial(key, cycle, tryFn) {
    on('[data-' + key + ']', (el) => { cycle(state, el); sfx('click'); draw(); });
    on('[data-action="' + key + '-try"]', () => { const ok = tryFn(state); sfx(ok ? 'open' : 'wrong'); draw(); });
    on('[data-action="' + key + '-close"]', () => { state[key + 'Open_ui'] = false; draw(); });
  }
  for (const [key, cycle, tryFn] of [['safe', safeCycle, safeTry], ['chest', chestCycle, chestTry], ['vane', vaneCycle, vaneTry], ['tide', tideCycle, tideTry], ['flag', flagCycle, flagTry]]) {
    wireDial(key, (s, el) => cycle(s, Number(el.getAttribute('data-' + key))), tryFn);
  }
  on('[data-action="restart"]', () => {
    state = freshState();
    state.started = true;
    draw();
  });
}

// Deterministic play-through: same clicks every time, returns the event log. collect=true gathers everything and solves every puzzle; collect=false skips them, still winnable.
export function playthrough(collect = true) {
  const s = freshState();
  s.started = true;
  // Drain the dialogue box, and click a hotspot then drain it.
  const drain = () => { while (s.dialogue) nextLine(s); };
  const go = (id) => { clickHotspot(s, id); drain(); };
  // Steps as one string: ids separated by spaces; a leading | marks a
  // collect-only id (dropped when collect is false).
  const steps = `
boat |feather1 |glass2 |knot1 |toJetty |mooring |button1 |glass3 |knot2 |toRowboat |rowboat |oars |bailer |tideLine |toBoatGull |boatGull |boatGullFar |boatGullSea |toRowboat |toJetty |toShore
|toJetty |toJettyLamp |jettyLamp |lampFlame |lampPost |lampView |toMoths |moths |mothWing |mothSea |toJettyLamp |toJetty |toShore
toTidepool
bottle crab
|feather2
|knot3
|toArch |arch |archGulls |archMark |archPool |toTidepool
|toCave |cavePool |tideMarks |tideClock |glass1 |toTidepool
|toSoaringGull |soaringGull |towerBelow |seaBelow |moonHigh |toHighView |highGull |highTower |highSea |toSoaringGull |toTidepool
toShore
gate toPath
hut signpost telescope
|card1
|toFogBell |fogBell |bellFrame |bellRope |bellView |toFogBank |fogBank |fogDrift |fogLights |fogHorn |fogSea |toFogBell |toPath
toBoathouse
fisherman workbench rainBarrel
|noteBoathouse
|feather3
|knot4
toNest
nest gulls
|feather4
toBoathouse
rope fisherman toNest
nest toBoathouse
fisherman fisherman
|fisherman |fisherman |fisherman |fisherman |fisherman |fisherman |fisherman |fisherman
toNest
|toShrine |shrine |ribbons |noteShrine |glass4 |toFirstStar |firstStar |starGull |starSea |toShrine |toNest
|toFlagpole |flag |flagView |flagRope |signalFlag |toWeathercock |weathercock |weathercockArrow |weathercockView |toFlagpole |toNest
|toBeacon |beacon |beaconView |knot5 |toBeaconSteps |beaconSteps |stepsView |stepsGull |stepsMark |toStepsFoot |stepsFoot |footPool |footSea |footGull |footMark |toBeaconSteps |toBeacon |toNest
|toBeacon |toBrazier |brazier |coals |brazierView |brazierMark |toBrazierMoon |brazierMoon |brazierMoonFar |brazierMoonSea |toBrazier |toBeacon |toNest
|toNorthPoint |northPoint |cairn |waves |ship
|toSeaStack |seaStack |stackGulls |stackView |stackBase |toNorthPoint |toNest
|toNorthPoint |toSeaStack |toGullRock |gullRock |gullColony |rockPool |rockView |toSeaStack |toNorthPoint |toNest
|toNorthPoint |toSeaStack |toGullRock |toEgg |egg |eggNest |eggFeather |eggView |toMotherGull |motherGull |motherEgg |motherSea |toEgg |toGullRock |toSeaStack |toNorthPoint |toNest
|toNorthPoint |toWreck |toFigurehead |figurehead |figureheadFace |figureheadLantern |figureheadView |toFigureMoon |figureMoon |figureMoonFar |figureMoonSea |toFigurehead |toWreck |toNorthPoint |toNest
toDoor
cat cat cat cat cat cat cat cat cat board
|card2
|toGarden |bench |roses |sundial |button3 |glass5 |toWell |well |bucket |wellRope |moss |toGarden |toDoor
doorEnter
desk
|toQuarters |bunk |chest |quartersWindow |feather5 |button5 |toStudy
toCellar crate lantern tally coat
|card4 |button2
toStudy
portrait musicbox
|card3
safe
`.trim().split(/\s+/).filter((id) => collect || id[0] !== '|').map((id) => id.replace(/^\|/, ''));
  for (const id of steps) {
    clickHotspot(s, id);
    if (id === 'chest' && collect) {
      s.chestLetters = ['S', 'E', 'A'];
      chestTry(s);
    }
    if (id === 'tideClock' && collect) {
      s.tideHour = 7;
      tideTry(s);
    }
    if (id === 'signalFlag' && collect) {
      s.flagColor = 2;
      flagTry(s);
    }
    drain();
  }
  s.safeDigits = [3, 1, 4];
  safeTry(s);
  drain();
  clickHotspot(s, 'stairs');
  if (collect) {
    go('toLookout');
    go('weatherVane');
    s.vaneDir = 1;
    vaneTry(s);
    drain();
    go('shipLights');
    go('noteLookout');
    go('card5');
    go('toHighCloud');
    go('highCloud');
    go('cloudEdge');
    go('cloudShadow');
    go('farSea');
    go('moonlit');
    go('toMoon');
    go('moon');
    go('moonCloud');
    go('moonSea');
    go('toHighCloud');
    go('toLookout');
    go('toLamp');
    go('button4');
    go('toBalcony');
    go('balcony');
    go('balconyView');
    go('balconyGull');
    go('balconyRail');
    go('toStormBell');
    go('stormBell');
    go('bellBeam');
    go('stormRope');
    go('stormView');
    go('toStormMoon');
    go('stormMoon');
    go('stormMoonFar');
    go('stormMoonSea');
    go('toStormBell');
    go('toBalcony');
    go('toLamp');
  }
  clickHotspot(s, 'lens'); // fits the polished lens
  clickHotspot(s, 'window');
  go('lamp'); // oil
  go('lamp'); // flint
  go('lamp'); // crank -> wound
  s.won = true;
  s.scene = 'dawn';
  sayEnding(s);
  drain();
  return { state: s, log: s.log };
}

// Test hooks (used by devtools only, never by the game itself).
window.__game = {
  get state() { return state; },
  playthrough,
  freshState,
  clickHotspot,
  sayEnding,
};

// Stage a screenshot (?shot=cover|dialogue|puzzle|ending) then signal ready.
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) {
  stageShot(state, shot);
  state.started = true;
  draw();
  requestAnimationFrame(() => { window.__shotReady = true; });
} else {
  state.started = true;
  draw();
  say(state, 'intro');
  draw();
  window.__shotReady = true;
}
