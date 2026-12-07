// Engine: state, clicks, inventory, dialogue, dials, lamp sequence. Pure logic; rendering in render.js, text in data.js.
import { LINES, SAFE_CODE, CHEST_CODE, VANE_DIRS, VANE_CODE, TIDE_CODE, FLAG_COLORS, FLAG_CODE, objectiveFor } from './data.js';

export function freshState() {
  const s = {
    scene: 'shore',
    inventory: [],
    selected: null,
    flags: {},
    dialogue: null,         // { who, text } currently shown, or null
    queue: [],
    catTalks: 0,
    feathers: [],
    postcards: [],
    buttons: [],
    glass: [],
    driftwood: [],
    log: [],                // event log for the determinism check
    started: false,
  };
  // Dial fields derive from DIALS (arrays cloned per state).
  for (const [t, , f, r] of Object.values(DIALS)) {
    s[t + 'Open_ui'] = false;
    s[f] = Array.isArray(r) ? r.slice() : r;
  }
  return s;
}

export function hasItem(s, id) { return s.inventory.includes(id); }
export function giveItem(s, id) {
  if (!hasItem(s, id)) { s.inventory.push(id); s.log.push('take:' + id); }
}
export function removeItem(s, id) {
  const i = s.inventory.indexOf(id);
  if (i >= 0) { s.inventory.splice(i, 1); s.log.push('give:' + id); }
  if (s.selected === id) s.selected = null;
}
export function say(s, linesKey) {
  const lines = LINES[linesKey];
  if (!lines || lines.length === 0) return;
  s.queue = lines.map(([who, text]) => ({ who, text }));
  nextLine(s);
}
export function nextLine(s) {
  if (s.queue.length > 0) {
    s.dialogue = s.queue.shift();
    s.log.push('line:' + s.dialogue.who + ':' + s.dialogue.text.slice(0, 24));
  } else {
    s.dialogue = null;
  }
}
// Dawn ending, plus one extra line per side chain earned, in game order.
export function sayEnding(s) {
  say(s, 'ending');
  const EXTRA = [
    ['flag', 'lensFitted', 'endingLens'],
    ['flag', 'lanternReady', 'endingLantern'],
    ['set', 'feathers', 'endingFeathers'],
    ['set', 'postcards', 'endingPostcards'],
    ['set', 'buttons', 'endingButtons'],
    ['flag', 'chestOpen', 'endingLetter'],
    ['flag', 'vaneSolved', 'endingVane'],
    ['set', 'glass', 'endingGlass'],
    ['flag', 'tideSolved', 'endingTide'],
    ['set', 'driftwood', 'endingDriftwood'],
    ['flag', 'flagSolved', 'endingFlag'],
  ];
  for (const [kind, name, key] of EXTRA) {
    if (kind === 'flag' ? s.flags[name] : s[name].length === 5) {
      s.queue.push({ who: 'Wren', text: LINES[key][0][1] });
    }
  }
}
export function goScene(s, scene) {
  s.scene = scene;
  s.selected = null;
  for (const [tag] of Object.values(DIALS)) s[tag + 'Open_ui'] = false;
  s.dialogue = null;
  s.queue = [];
  s.log.push('scene:' + scene);
}

// One collectible, counted in the HUD: take once, one extra dawn line when all five are found.
function collect(s, arr, tag, id, key, again) {
  if (!arr.includes(id)) { arr.push(id); s.log.push(tag + id); say(s, key); }
  else say(s, again);
  return true;
}
// One collectible path for all five sets: the dialogue key derives
// from the scene (prefix + scene short name; tidepool -> Tide,
// boathouse -> Boat); the set and log tag from the id prefix.
const CKSC = { tidepool: 'Tide', boathouse: 'Boat' };
const WRAP = { card: 'postcard', knot: 'driftwood' };
const ARR = { card: 'postcards', glass: 'glass', knot: 'driftwood' };
function colFn(s, id, pre) {
  const sc = CKSC[s.scene] || (s.scene[0].toUpperCase() + s.scene.slice(1));
  return collect(s, s[ARR[pre] || (pre + 's')], (WRAP[pre] || pre) + ':', id, pre + sc, pre + 'Again');
}

// Say-only hotspots: any id with a dialogue key, except the seven
// handled elsewhere (dials, take-once, switch cases).
const SPECIAL = ['bottle', 'telescope', 'lantern', 'lens', 'crate', 'weatherVane', 'chest'];
// Hotspots that only change scene. Most 'toX' ids derive their scene
// (toTidepool -> tidepool); only the two exceptions are listed, and
// toPath stays in the switch below (it has the gate check).
const GO = { doorEnter: 'study', stairs: 'lamp' };
const goDest = (id) => GO[id] || (id !== 'toPath' && id.startsWith('to') ? id[2].toLowerCase() + id.slice(3) : undefined);
// Tomas's hint chain, in order: first unset flag is the hint he gives; the dialogue key is tomas3..tomas12 in the same order.
const TOMAS_HINTS = ['tomasCellarHint', 'tomasFeatherHint',
  'tomasPostcardHint', 'tomasChestHint', 'tomasButtonHint',
  'tomasVaneHint', 'tomasGlassHint', 'tomasTideHint',
  'tomasDriftHint', 'tomasSignalHint'];

// Hotspots that only take an item once: flag -> item -> first-take line -> already-taken line.
const TAKE = { boat: ['keyFound', 'brassKey', 'boatKey', 'boatEmpty'],
  hut: ['oilFound', 'oilCan', 'hutOil', 'hutEmpty'],
  desk: ['logRead', 'logbook', 'deskLogbook', 'deskAgain'],
  crate: ['wickTaken', 'spareWick', 'crate', 'crateAgain'],
  nest: ['compassFound', 'compass', 'nestCompass', 'nestEmpty', 'rope', 'nestFar'],
  rope: [null, 'rope', 'ropeTake', 'ropeAgain'] };
// Flag + say-once hotspots: flag -> first line -> already-read line
// (telescope's already-read line differs; bottle repeats its own line).
const FS = { bottle: ['bottleRead', 'bottle'], telescope: ['shipSeen', 'telescope', 'telescopeAgain'] };

// The five dials open the same way: tag -> solved flag -> shown field -> reset value (cloned if an array) -> already-solved line.
const DIALS = { tideClock: ['tide', 'tideSolved', 'tideHour', 12, 'tideAgain'],
  signalFlag: ['flag', 'flagSolved', 'flagColor', 0, 'flagAgain'],
  weatherVane: ['vane', 'vaneSolved', 'vaneDir', 0, 'vaneAgain'],
  chest: ['chest', 'chestOpen', 'chestLetters', ['A', 'A', 'A'], 'chestEmpty'],
  safe: ['safe', 'safeOpen', 'safeDigits', [0, 0, 0], 'safeEmpty'] };

// Lamp lights in three stages: progress flag -> item needed -> works line -> missing line.
const LAMP = [['lampOiled', 'oilCan', 'lampOiled', 'lampNeedOil'],
  ['lampLit', 'flint', 'lampLit', 'lampNeedFlint'],
  ['lampWound', 'crank', 'lampWound', 'lampNeedCrank']];

// The one entry point for hotspot clicks. Returns true if handled.
export function clickHotspot(s, id) {
  s.log.push('click:' + id);
  if (LINES[id] && !SPECIAL.includes(id)) { say(s, id); return true; }
  const dest = goDest(id);
  if (dest) { goScene(s, dest); return true; }
  if (/^(feather|card|button|glass|knot)\d$/.test(id)) return colFn(s, id, id.replace(/\d+$/, ''));
  const tk = TAKE[id];
  if (tk) {
    const done = tk[0] ? s.flags[tk[0]] : hasItem(s, tk[1]);
    if (done) say(s, tk[3]);
    else if (!tk[4] || hasItem(s, tk[4])) {
      if (tk[0]) s.flags[tk[0]] = true;
      giveItem(s, tk[1]); say(s, tk[2]);
    } else say(s, tk[5]);
    return true;
  }
  const fs = FS[id];
  if (fs) {
    if (!s.flags[fs[0]]) { s.flags[fs[0]] = true; say(s, fs[1]); }
    else say(s, fs[2] || fs[1]);
    return true;
  }
  const dl = DIALS[id];
  if (dl) {
    if (s.flags[dl[1]]) { say(s, dl[4]); return true; }
    s[dl[0] + 'Open_ui'] = true;
    s[dl[2]] = Array.isArray(dl[3]) ? dl[3].slice() : dl[3];
    s.log.push(dl[0] + ':open-ui');
    return true;
  }
  switch (id) {
    case 'gate':
      if (s.flags.gateOpen) { say(s, 'gateOpen'); return true; }
      if (s.selected === 'brassKey' || hasItem(s, 'brassKey')) {
        s.flags.gateOpen = true;
        s.log.push('flag:gateOpen');
        say(s, 'gateOpen');
      } else say(s, 'gateLocked');
      return true;
    case 'toPath':
      if (s.flags.gateOpen) goScene(s, 'path');
      else say(s, 'gateBlocked');
      return true;
    case 'fisherman': {
      if (hasItem(s, 'compass')) {
        removeItem(s, 'compass');
        s.flags.compassReturned = true;
        giveItem(s, 'polishedLens');
        say(s, 'fishermanThanks');
      } else if (s.flags.compassReturned) {
        const hi = TOMAS_HINTS.findIndex((f) => !s.flags[f]);
        if (hi >= 0) { s.flags[TOMAS_HINTS[hi]] = true; say(s, 'tomas' + (hi + 3)); }
        else say(s, 'fishermanAgain');
      } else if (hasItem(s, 'rope')) say(s, 'fisherman2');
      else say(s, 'fisherman1');
      return true;
    }
    case 'gulls': say(s, 'nestGulls'); return true;
    case 'cat':
      say(s, 'cat' + (s.catTalks % 15 + 1));
      s.catTalks += 1;
      return true;
    case 'bench': say(s, 'noteGarden'); return true;
    case 'lantern':
      if (s.flags.lanternReady) { say(s, 'lanternAgain'); return true; }
      if (hasItem(s, 'spareWick')) {
        removeItem(s, 'spareWick');
        s.flags.lanternReady = true;
        s.log.push('flag:lanternReady');
        giveItem(s, 'stormLantern');
        say(s, 'lanternWick');
      } else say(s, 'lantern');
      return true;
    case 'lamp': return clickLamp(s);
    case 'lens':
      if (hasItem(s, 'polishedLens') && !s.flags.lensFitted) {
        s.flags.lensFitted = true;
        s.log.push('flag:lensFitted');
        say(s, 'lensFitted');
      } else if (s.flags.lensFitted) say(s, 'lensFittedAgain');
      else say(s, s.flags.lampWound ? 'lensLit' : 'lens');
      return true;
    default: return false;
  }
}

function clickLamp(s) {
  for (const [f, item, okKey, needKey] of LAMP) {
    if (!s.flags[f]) {
      if (hasItem(s, item)) {
        s.flags[f] = true;
        s.log.push('flag:' + f);
        say(s, okKey);
      } else say(s, needKey);
      return true;
    }
  }
  return true;
}

// Safe dial: cycle a digit, or try the code.
export function safeCycle(s, idx) {
  s.safeDigits[idx] = (s.safeDigits[idx] + 1) % 10;
  s.log.push('safe:digit' + idx + '=' + s.safeDigits[idx]);
}
// All five dials try the same way: compare shown with code; on success set the flag, close the panel, give rewards, say the open line. `solved` defaults to tag + 'Open'; vane/tide/flag solve to tag + 'Solved'.
function tryDial(s, tag, shown, code, give, solved) {
  const ok = Array.isArray(code) ? shown.every((d, i) => d === code[i]) : shown === code;
  s.log.push(tag + ':try:' + (Array.isArray(shown) ? shown.join('') : shown) + (ok ? ':ok' : ':no'));
  if (ok) {
    s.flags[solved || tag + 'Open'] = true;
    s[tag + 'Open_ui'] = false;
    for (const g of give) giveItem(s, g);
    say(s, tag + 'Open');
  } else say(s, tag + 'Wrong');
  return ok;
}
export function safeTry(s) { return tryDial(s, 'safe', s.safeDigits, SAFE_CODE, ['flint', 'crank']); }

// Chest dial: cycle a letter (A–Z); the word is SEA — first letters of the three keeper's notes.
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
export function chestCycle(s, idx) {
  const cur = LETTERS.indexOf(s.chestLetters[idx]);
  s.chestLetters[idx] = LETTERS[(cur + 1) % 26];
  s.log.push('chest:letter' + idx + '=' + s.chestLetters[idx]);
}
export function chestTry(s) { return tryDial(s, 'chest', s.chestLetters, CHEST_CODE, ['keeperLetter']); }

export function selectItem(s, id) {
  s.selected = s.selected === id ? null : id;
  s.log.push('select:' + (s.selected ?? 'none'));
}

// Vane dial: cycle N->E->S->W; it must point east (the keeper's shrine note: the east wind).
export function vaneCycle(s) {
  s.vaneDir = (s.vaneDir + 1) % 4;
  s.log.push('vane:dir=' + VANE_DIRS[s.vaneDir]);
}
export function vaneTry(s) { return tryDial(s, 'vane', VANE_DIRS[s.vaneDir], VANE_DIRS[VANE_CODE], ['keeperSketch'], 'vaneSolved'); }

// Tide dial: cycle the hour; the hand must stand at seven (the pool carving: the tide turns).
export function tideCycle(s) {
  s.tideHour = (s.tideHour % 12) + 1;
  s.log.push('tide:hour=' + s.tideHour);
}
export function tideTry(s) { return tryDial(s, 'tide', s.tideHour, TIDE_CODE, [], 'tideSolved'); }

// Flag dial: cycle WHITE->BLUE->RED->GOLD; it must be red (red as the keeper's scarf).
export function flagCycle(s) {
  s.flagColor = (s.flagColor + 1) % 4;
  s.log.push('flag:color=' + FLAG_COLORS[s.flagColor]);
}
export function flagTry(s) { return tryDial(s, 'flag', FLAG_COLORS[s.flagColor], FLAG_COLORS[FLAG_CODE], [], 'flagSolved'); }

export function objective(s) { return objectiveFor(s); }
