// Screenshot staging: deterministic game states for the four hand-in screenshots.
import { LINES } from './data.js';

// One list of collectible ids: all('feather', 5) is the five feathers.
const all = (p, n) => Array.from({ length: n }, (_, i) => p + (i + 1));
// One call sets all five collectible lists (the five full sets late-game staged shots share).
const allSets = (state, n) => {
  state.feathers = all('feather', n);
  state.postcards = all('card', n);
  state.buttons = all('button', n);
  state.glass = all('glass', n);
  state.driftwood = all('knot', n);
};
// The full satchel, shared by the puzzle and ending staged shots.
const FULL = ['brassKey', 'oilCan', 'rope', 'logbook', 'flint', 'crank', 'polishedLens', 'stormLantern', 'keeperLetter', 'keeperSketch'];
// Flags every late-game staged shot shares; the ending adds lampWound. Spread copies, so staged states never alias.
const F = {
  keyFound: true, oilFound: true, gateOpen: true, shipSeen: true,
  logRead: true, safeOpen: true, lampOiled: true, lampLit: true,
  compassFound: true, compassReturned: true, lensFitted: true,
  wickTaken: true, lanternReady: true, bottleRead: true, chestOpen: true,
  vaneSolved: true,
};

// Sets `state` to a fixed, hand-chosen moment; main.js then signals window.__shotReady.
export function stageShot(state, shot) {
  state.dialogue = null;
  state.queue = [];
  state.selected = null;
  state.safeOpen_ui = false;
  allSets(state, 0);
  if (shot === 'cover') {
    // 1-cover: opening shore, Wren by the rowboat, key + oil found (two objects in the strip).
    state.scene = 'shore';
    state.inventory = ['brassKey', 'oilCan'];
    state.flags = { keyFound: true, oilFound: true, gateOpen: true };
    state.dialogue = { who: 'Wren', text: LINES.intro[0][1] };
  } else if (shot === 'dialogue') {
    // 2-dialogue: garden, bench + keeper's first note, 4/5 of each set found (the fifth of each is still out there).
    state.scene = 'garden';
    state.inventory = ['brassKey', 'oilCan', 'rope', 'logbook'];
    state.flags = { keyFound: true, oilFound: true, gateOpen: true, shipSeen: true, compassFound: true, compassReturned: true, logRead: true };
    allSets(state, 4);
    state.dialogue = { who: 'Keeper’s note', text: LINES.noteGarden[0][1] };
  } else if (shot === 'puzzle') {
    // 3-puzzle: the lamp room, lamp oiled and lit, lens fitted, crank selected.
    state.scene = 'lamp';
    state.inventory = FULL;
    state.flags = { ...F };
    allSets(state, 5);
    state.selected = 'crank';
    state.dialogue = { who: 'Wren', text: 'The flint catches! A small flame shivers in the great lamp. Now — the crank.' };
  } else if (shot === 'ending') {
    // 4-ending: dawn, lamp burning, ship safe.
    state.scene = 'dawn';
    state.inventory = FULL;
    state.flags = { ...F, lampWound: true };
    allSets(state, 5);
    state.won = true;
  } else {
    state.scene = 'shore';
  }
  state.log.push('shot:' + shot);
}
