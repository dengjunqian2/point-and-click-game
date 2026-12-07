// Rendering: painted SVG scenes, HUD, inventory strip, dialogue box, dials, ending.
import { SCENES, ITEMS, objectiveFor, VANE_DIRS, FLAG_COLORS } from './data.js';

const W = 1280, H = 800;

// Shared stroke pairs, interpolated verbatim into the painted SVG.
const G3 = 'stroke="#c9a86a" stroke-width="3"';
const D2 = 'stroke="#4a3220" stroke-width="2"';
const G4 = 'stroke="#c9a86a" stroke-width="4"';
const G2 = 'stroke="#c9a86a" stroke-width="2"';
const D3 = 'stroke="#4a3220" stroke-width="3"';
const E4 = 'stroke="#3a2c1c" stroke-width="4"';
const E3 = 'stroke="#3a2c1c" stroke-width="3"';
const E6 = 'stroke="#3a2c1c" stroke-width="6"';
const E2 = 'stroke="#3a2c1c" stroke-width="2"';
const S3 = 'stroke="#3a3a34" stroke-width="3"';
const N3 = 'stroke="#2c2118" stroke-width="3"';
const N2 = 'stroke="#2c2118" stroke-width="2"';
const M3 = 'stroke="#5a5a54" stroke-width="3"';
const P15 = 'stroke="#8a8474" stroke-width="1.5"';
const V3 = 'stroke="#2c2a3a" stroke-width="3"';

// Shared fill colours, interpolated verbatim into the painted SVG.
const DK = 'fill="#3a2c1c"';
const GD = 'fill="#c9a86a"';
const FL = 'fill="#ffd682"';
const CR = 'fill="#e8e2d0"';
const WD = 'fill="#6b4a2f"';
const BR = 'fill="#4a3220"';
const DB = 'fill="#2c2118"';
const RK = 'fill="#3c3a4a"';
const SE = 'fill="#2c4a63"';
const TA = 'fill="#8a6a44"';
const RD = 'fill="#b03a2e"';
const NF = 'fill="none"';
const LC = 'stroke-linecap="round"';
// Shared stroke pairs, second wave.
const L2 = 'stroke="#d8c49a" stroke-width="2"';
const B4 = 'stroke="#a8895a" stroke-width="4"';
const Q2 = 'stroke="#c9c2ae" stroke-width="2"';
const S2 = 'stroke="#3a3a34" stroke-width="2"';
const P2 = 'stroke="#8a8474" stroke-width="2"';
const C3 = 'stroke="#e8e2d0" stroke-width="3"';
const E8 = 'stroke="#3a2c1c" stroke-width="8"';
const G6 = 'stroke="#c9a86a" stroke-width="6"';
const U6 = 'stroke="#5a4632" stroke-width="6"';
const G5 = 'stroke="#c9a86a" stroke-width="5"';
const T2 = 'stroke="#3a4a5e" stroke-width="2"';
const F2 = 'stroke="#ffd682" stroke-width="2"';

// v28 attribute consts: bare stroke widths, more fills, opacities, misc.
const W2 = 'stroke-width="2"';
const W3 = 'stroke-width="3"';
const W4 = 'stroke-width="4"';
const WA = 'stroke-width="1.5"';
const W5 = 'stroke-width="5"';
const W6 = 'stroke-width="6"';
const W7 = 'stroke-width="7"';
const WH = 'fill="#eef2f6"';
const SD = 'fill="#7d5a3a"';
const NV = 'fill="#1c2233"';
const LT = 'fill="#8a6a4a"';
const AM = 'fill="#e8a33d"';
const BR2 = 'fill="#5a3a22"';
const BL = 'fill="#1c1f28"';
const SL = 'fill="#2c3247"';
const DK2 = 'fill="#4a2c18"';
const GR = 'fill="#5a5a54"';
const TE = 'fill="#2e4a5e"';
const PA = 'fill="#f2ead6"';
const NB = 'fill="#1c2340"';
const SG = 'fill="#7d8a94"';
const DK3 = 'fill="#0e1a26"';
const SA = 'fill="#c9c2ae"';
const OR = 'fill="#c97b2e"';
const PL = 'fill="#f2ddb0"';
const CH = 'fill="#3a3f4a"';
const PG = 'fill="#f2e6c8"';
const ST = 'fill="#6b6a62"';
const YW = 'fill="#ffe9b0"';
const O8 = 'opacity="0.8"';
const O25 = 'opacity="0.25"'; const O35 = 'opacity="0.35"'; const O9 = 'opacity="0.9"';
const A8 = 'stroke="#8a6a3a"'; const F5 = 'fill="#f5d98a"';
const O7 = 'opacity="0.7"';
const O5 = 'opacity="0.5"';
const O6 = 'opacity="0.6"'; const O85 = 'opacity="0.85"';
const CF = 'class="flame"';
const H16 = 'height="16"'; const CB = 'class="btn"'; const W12 = 'width="12"';
const H26 = 'height="26"';
const H34 = 'height="34"';
const X6 = 'cx="640"';
const W16 = 'width="16"';
const W10 = 'width="10"';
const WW = 'width="1280"';
const TM = 'text-anchor="middle"';
const TN = 'text-anchor="end"';
const FT13 = '700 13px Georgia';
const K5 = 'stroke="#5a4632"'; const KR = 'stroke="#b03a2e"';
const H44 = 'height="44"'; const H40 = 'height="40"'; const W18 = 'width="18"';
const sg = () => `</g>
    ${ship2()}
    ${gw2(980, 220, 0.9, 200)}`;
const sw = () => `</g>
    ${ship2()}
    ${gw()}`;
const se = () => gw2(830, 200, 1.0, 200);
const gg2 = () => `${ground(640, '#2c3324', 30)}
    ${ground(680, '#24301e', 24)}`;

function esc(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// One small lit flame dot (r = 4, or r for the two bigger ones).
function fl(x, y, r = 4, c = ' class="flame"') {
  return `<circle cx="${x}" cy="${y}" r="${r}" ${FL}${c}/>`;
}

// One soft ground shadow ellipse.
function sh(x, y, rx, ry) {
  return `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="rgba(0,0,0,0.35)"/>`;
}

// Two matching dots (eyes, button holes, crate knobs): same y, radius, fill.
function eyes2(x1, x2, y, r, c) {
  return `<circle cx="${x1}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x2}" cy="${y}" r="${r}" fill="${c}"/>`;
}

// Wide rock slab, shared by the gull rock and the figurehead.
function slab() {
  return `<path d="M180 640 L240 500 L1040 500 L1100 640 Z" ${RK}/>
      <path d="M240 500 L1040 500" ${NF} ${M3}/>
      <path d="M300 560 L980 560 M260 600 L1020 600" ${V3}/>`;
}

// One centred text line; font/fill omitted when empty.
function tx(x, y, f, c, s) {
  return `<text x="${x}" y="${y}" ${TM}${f ? ` font="${f}"` : ''}${c ? ` fill="${c}"` : ''}>${s}</text>`;
}

// Shared <g> openers: translate, with or without a scale.
function tg(x, y, s) { return `<g transform="translate(${x} ${y}) scale(${s})">`; }
function tr(x, y) { return `<g transform="translate(${x} ${y})">`; }

// Wren: hooded cloak, red scarf, hand lantern; default spot (380, 600, 1.1).
function wren(x = 380, y = 600, s = 1.1) {
  return tg(x, y, s) + `
    ${sh(0, 96, 26, 7)}
    <path d="M-16 96 L-12 40 Q-12 22 0 20 Q12 22 12 40 L16 96 Z" ${TE}/>
    <circle cx="0" cy="14" r="13" ${TE}/>
    <path d="M-13 12 Q0 -2 13 12 L13 4 Q0 -10 -13 4 Z" fill="#243b4c"/>
    <path d="M-12 26 Q0 20 12 26 L12 34 Q0 28 -12 34 Z" ${RD}/>
    <path d="M10 30 L26 26 L24 34 L10 36 Z" ${RD}/>
    ${eyes2(-5, 5, 12, 2, '#ffe9b0')}
    <rect x="24" y="52" width="4" ${H26} fill="#5a4632"/>
    <rect x="18" y="46" ${W16} height="14" rx="3" ${FL} ${CF}/>
    <rect x="18" y="44" ${W16} height="4" rx="2" ${DK}/>
  </g>`;
}

function cat(x, y, s = 1) {
  // Outer g positions; inner g bobs (a CSS transform would replace positioning).
  return `${tg(x, y, s)}<g class="bob">
    ${sh(0, 34, 34, 9)}
    <path d="M-30 34 Q-34 6 -12 4 Q0 -2 12 4 Q34 6 30 34 Q0 40 -30 34 Z" ${OR}/>
    <path d="M-16 -2 L-20 -16 L-8 -8 Z" ${OR}/><path d="M16 -2 L20 -16 L8 -8 Z" ${OR}/>
    <path d="M-16 -2 L-18 -12 L-10 -7 Z" fill="#e8a860"/><path d="M16 -2 L18 -12 L10 -7 Z" fill="#e8a860"/>
    <circle cx="26" cy="18" r="12" ${OR}/>
    ${eyes2(22, 30, 16, 2, '#1c2436')}
    <path d="M34 24 Q44 20 46 10" stroke="#c97b2e" ${W7} ${NF} ${LC}/>
    <path d="M-28 20 L-40 16 M-28 26 L-40 26 M28 22 L40 18" stroke="#f2d8a8" ${WA}/>
  </g></g>`;
}

function gull(x, y, s = 1) {
  // Same split as the cat.
  return `${tg(x, y, s)}<g class="bob">
    <ellipse cx="0" cy="0" rx="26" ry="12" ${WH}/>
    <circle cx="20" cy="-8" r="9" ${WH}/>
    <path d="M28 -8 L40 -5 L28 -2 Z" ${AM}/>
    <circle cx="23" cy="-10" r="1.8" fill="#1c2436"/>
    <path d="M-22 -2 Q-34 -16 -44 -12 Q-30 -4 -22 2 Z" fill="#dfe6ec"/>
    <path d="M-6 10 L-10 22 M6 10 L10 22" stroke="#e8a33d" stroke-width="2.5"/>
  </g></g>`;
}

function featherMark(x, y) {
  // A small white gull feather lying on the ground.
  return tr(x, y) + `
    <path d="M0 0 Q16 -18 34 -16 Q32 4 12 10 Q4 10 0 0 Z" ${PA} stroke="#c9c2ae" stroke-width="1"/>
    <path d="M2 -2 Q18 -14 32 -14" ${P15} ${NF}/>
  </g>`;
}

function postcardMark(x, y) {
  // A small cream postcard, slightly turned, with a red stamp corner.
  return `<g transform="translate(${x} ${y}) rotate(-6)">
    <rect x="0" y="0" width="52" ${H34} rx="3" ${PA} ${P15}/>
    <rect x="38" y="4" ${W10} height="12" ${RD}/>
    <path d="M5 8 L32 8 M5 14 L32 14 M5 20 L26 20" ${P15}/>
  </g>`;
}

function buttonMark(x, y) {
  // A small brass button, four holes, catching the light.
  return tr(x, y) + `
    <circle cx="14" cy="14" r="15" ${GD} ${A8} ${W2}/>
    <circle cx="14" cy="14" r="10" ${NF} stroke="#a8895a" ${WA}/>
    ${eyes2(10, 18, 10, 2, '#5a4632')}
    ${eyes2(10, 18, 18, 2, '#5a4632')}
  </g>`;
}

function seaGlassMark(x, y, color) {
  // Frosted sea-glass shard, half-buried, with a soft white glint.
  return tr(x, y) + `
    <path d="M4 26 L10 6 L24 0 L34 12 L30 28 L16 32 Z" fill="${color}" stroke="#ffffff" stroke-width="1" opacity="0.92"/>
    <path d="M10 8 L22 4 M12 20 L26 14" stroke="#ffffff" stroke-width="1.2" ${O6}/>
  </g>`;
}

function knotMark(x, y) {
  // Gnarled driftwood knot, grey as old bone, two stub branches.
  return tr(x, y) + `
    <ellipse cx="18" cy="24" rx="20" ry="12" fill="#6b5a44" stroke="#4a3c2a" ${W2}/>
    <path d="M6 20 Q0 10 6 4 M30 18 Q38 8 32 2" stroke="#6b5a44" ${W6} ${NF} ${LC}/>
    <path d="M10 22 Q18 16 26 22 M14 28 Q20 24 28 28" stroke="#4a3c2a" ${WA} ${NF} ${O8}/>
    <circle cx="18" cy="22" r="3" fill="#4a3c2a"/>
  </g>`;
}

// Tomas the fisherman: oilskin coat, flat cap, grey beard, boots.
function tomas(x, y, s = 1) {
  return tg(x, y, s) + `
    ${sh(0, 140, 30, 8)}
    <path d="M-18 140 L-14 70 Q-14 50 0 48 Q14 50 14 70 L18 140 Z" fill="#4a3a28"/>
    <path d="M-16 74 L-20 140 L-12 140 L-10 74 Z" ${DK}/>
    <rect x="-22" y="120" ${W12} height="20" ${DB}/>
    <rect x="10" y="120" ${W12} height="20" ${DB}/>
    <path d="M14 62 L34 58 L32 68 L14 70 Z" fill="#4a3a28"/>
    <circle cx="0" cy="38" r="14" fill="#e8c9a0"/>
    <path d="M-12 44 Q0 62 12 44 L12 54 Q0 68 -12 54 Z" fill="#d8d0c0"/>
    <path d="M-14 32 Q0 18 14 32 L14 26 Q0 12 -14 26 Z" ${SL}/>
    <rect x="-16" y="26" width="32" height="5" rx="2" ${SL}/>
    ${eyes2(-5, 5, 36, 2, '#1c2436')}
  </g>`;
}

function sky(id, top, mid, bot) {
  return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${top}"/><stop offset="0.55" stop-color="${mid}"/><stop offset="1" stop-color="${bot}"/>
  </linearGradient></defs><rect width="${W}" height="${H}" fill="url(#${id})"/>`;
}
function stars(n, seed) {
  let out = '';
  let x = seed;
  for (let i = 0; i < n; i++) {
    x = (x * 16807) % 2147483647;
    const sx = 20 + (x % 1240), sy = 16 + ((x >> 3) % 260);
    const r = 0.8 + ((x >> 6) % 10) / 9;
    out += `<circle cx="${sx}" cy="${sy}" r="${r.toFixed(1)}" fill="#f4ecd8" ${O85}/>`;
  }
  return out;
}
function sea(y, c1 = '#2c4a63', c2 = '#22384e') {
  return `<rect y="${y}" width="${W}" height="${H - y}" fill="${c1}"/>
  <path d="M0 ${y + 26} Q160 ${y + 12} 320 ${y + 26} T640 ${y + 26} T960 ${y + 26} T1280 ${y + 26} L1280 ${H} L0 ${H} Z" fill="${c2}" opacity="0.55"/>
  <path d="M0 ${y + 60} Q200 ${y + 46} 400 ${y + 60} T800 ${y + 60} T1280 ${y + 60} L1280 ${H} L0 ${H} Z" fill="#ffffff" opacity="0.08"/>`;
}
function ground(y, fill, d = 26) { return `<path d="M0 ${y} Q320 ${y - d} 640 ${y} T1280 ${y} L1280 ${H} L0 ${H} Z" fill="${fill}"/>`; }
// Full-width floor band at y 640, shared by four indoor scenes.
function band(c) { return `<path d="M0 640 L1280 640 L1280 800 L0 800 Z" fill="${c}"/>`; }
// Far gull + Wren at the default shore spot, shared by five sea scenes.
function gw() { return `${gull(1080, 220, 0.9)}\n    ${wren(200)}`; }
function gs() { return `${gull(640, 200, 1.6)}\n    ${gw()}`; }

// The two ground bands the rowboat, shrine, flagpole and beacon share.
function gg30() { return ground(620, '#4a4030', 30) + '\n    ' + ground(660, '#3e3527', 30); }
const J = `    </g>
    <g`;
function moon(x, y, r, h, ho = 0.15, o = 0.9) {
  return glow(x, y, r, o) + '\n    ' + glow(x, y, h, ho);
}
function glow(x, y, r, o = 0.9) {
  return `<circle cx="${x}" cy="${y}" r="${r}" ${PL} opacity="${o}"/>`;
}
function horizon(y) {
  return `<path d="M0 ${y} L1280 ${y}" ${L2} ${O35}/>`;
}
function tower(b) {
  return `<path d="M1120 ${b} L1140 300 L1170 300 L1190 ${b} Z" ${SL}/>
      <path d="M1110 300 L1200 300 L1180 250 L1130 250 Z" ${NV}/>`;
}

// Steps trapezoid; tide adds the stepsFoot line.
function steps(tide) {
  return `<g>
      <path d="M420 300 L760 300 L820 620 L360 620 Z" ${GR} ${S3}/>
      <path d="M420 300 L760 300 M410 380 L770 380 M400 460 L780 460 M380 540 L800 540" ${S3}/>
      <path d="M560 320 L570 360 M620 400 L630 440" ${G2} ${O7}/>${tide ? `
      <path d="M370 600 L810 600" ${L2} ${O5}/>` : ''}
    </g>`;
}
// Worn step block.
function stepMark() {
  return `<g>
      <path d="M300 540 L480 540 L480 660 L300 660 Z" fill="#4a4030" ${S3}/>
      <ellipse cx="390" cy="540" rx="90" ry="12" ${SE}/>
      <path d="M360 600 L390 570 L420 600 L405 600 L410 625 L390 612 L370 625 L375 600 Z" ${AM}/>
    </g>`;
}

// Jetty-lamp + storm-bell floor: one band + two plank lines.
function floor() { return band('#6b4a2f') + '\n      <path d="M0 660 L1280 660 M0 700 L1280 700 M0 740 L1280 740" ' + D2 + '/>\n      <path d="M560 640 L540 800 M720 640 L740 800" ' + D2 + '/>'; }

// Gull + Wren ending, shared by the sea painters.
function gw2(x, y, s, w) { return gull(x, y, s) + '\n    ' + wren(w); }

// Tower + lamp flame, shared by the shore, the nest and the shrine.
function towerLamp(b, o) {
  return `<g>
      ${tower(b)}
      <rect x="1150" y="330" ${W10} ${H26} ${FL} ${CF} opacity="${o}"/>
    </g>`;
}

// Dusk sky + stars + moon + sea + horizon; seaY = 0 means no sea. Joins use newline + 4 spaces, keeping renders byte-identical.
function dusk(id, seed, n, mx, seaY = 520, my = 110, mr = 38, mh = 60, ho = 0.15) {
  const top = sky(id, '#1c2340', '#4a3a5e', '#8a5a52')
    + '\n    ' + stars(n, seed)
    + '\n    ' + moon(mx, my, mr, mh, ho);
  return seaY
    ? top + '\n    ' + sea(seaY) + '\n    ' + horizon(seaY)
    : top;
}
// dusk sky + sea floor.
function ds(id, seed, n, mx) { return dusk(id, seed, n, mx) + '\n    ' + seaFloor(); }

// Indoor opening: dark room, ceiling band, beam line.
function interior() {
  return full('#241d16') + `
    <rect ${WW} height="120" fill="#1a140e"/>
    <rect x="0" y="120" ${WW} height="8" ${DK}/>`;
}
// One full-screen rect.
function full(c) { return `<rect ${WW} height="${H}" fill="${c}"/>`; }

// The plank wall shared by the garden and the well scenes.
function wall() {
  return `<rect x="0" y="380" ${WW} height="260" fill="#3a3226"/>
      <path d="M0 380 L1280 380 M0 440 L1280 440 M0 500 L1280 500 M0 560 L1280 560" stroke="#2c2518" ${W3}/>
      ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<path d="M${i * 170} 380 L${i * 170} 640" stroke="#2c2518" ${W3}/>`).join('')}`;
}

// Two rocks + the little gold gull-star; shared by five outdoor scenes.
function rockPair(cx2, rx1 = 80, ry1 = 22, rx2 = 100, ry2 = 24) {
  return `<ellipse cx="180" cy="660" rx="${rx1}" ry="${ry1}" ${RK}/>
      <ellipse cx="${cx2}" cy="690" rx="${rx2}" ry="${ry2}" ${RK}/>
      <path d="M180 648 L184 658 L196 658 L187 665 L191 676 L180 669 L169 676 L173 665 L164 658 L176 658 Z" ${AM}/>`;
}

// Wooden crate front; shared by cellar, quarters, lookout.
function planks() {
  return `<path d="M40 640 L230 640 L230 700 L40 700 Z" ${DK}/>
      <path d="M40 660 L230 660 M40 680 L230 680" ${N3}/>`;
}

// Two-masted ship, three lit lanterns; shared by sea stack and fog bell.
function ship2() {
  return `<g>
      <path d="M1000 420 L1160 420 L1140 450 L1020 450 Z" ${SL}/>
      <path d="M1040 420 L1040 360 M1100 420 L1100 350" ${E4}/>
      <path d="M1040 360 L1100 400 L1040 400 Z" ${CR}/>
      <path d="M1100 350 L1150 400 L1100 400 Z" ${CR}/>
      ${fl(1030, 412)}
      ${fl(1090, 412)}
      ${fl(1140, 412)}
    </g>`;
}

// Dark sea floor with wave line; shared by sea stack and fog bell.
function seaFloor() {
  return `<g>
      <path d="M0 640 Q320 600 640 640 T1280 640 L1280 800 L0 800 Z" ${RK}/>
      <path d="M0 660 Q260 636 520 660 T1280 660 L1280 800 L0 800 Z" fill="#2c2a3a"/>
      <path d="M80 640 Q140 620 200 640 T320 640" ${C3} ${NF} ${O7}/>
    </g>`;
}

// Peaked tent, two posts, three lights; shared by lookout and flagpole.
function tent() {
  return `<g>
      <path d="M700 540 L740 500 L800 500 L840 540 Z" ${CR} opacity="0.95"/>
      <path d="M700 540 L740 500 L770 520 L800 500 L840 540 L840 556 L700 556 Z" ${DK}/>
      <rect x="748" y="470" ${W10} ${H34} ${DK}/>
      <rect x="782" y="460" ${W10} ${H44} ${DK}/>
      ${fl(770, 522, 4, '')}
      ${fl(724, 530, 3, '')}
      ${fl(816, 530, 3, '')}
    </g>`;
}

// Tilted keeper's note, 46x30, lines +10/+17/+24, rotate centre (x+23, y+15); garden note is wider and stays inline.
function note(x, y, rot) {
  return `<g transform="rotate(${rot} ${x + 23} ${y + 15})">
      <rect x="${x}" y="${y}" width="46" height="30" rx="3" ${PA} ${P15}/>
      <path d="M${x + 6} ${y + 10} L${x + 40} ${y + 10} M${x + 6} ${y + 17} L${x + 40} ${y + 17} M${x + 6} ${y + 24} L${x + 34} ${y + 24}" ${P15}/>
    </g>`;
}

// A still pool: outer ellipse, inner ellipse, one wave line.
function pool(cx, cy, rx, ry, irx, iry, hw, dip) {
  return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" ${SE} stroke="#3c3a4a" ${W4}/>
      <ellipse cx="${cx}" cy="${cy - 4}" rx="${irx}" ry="${iry}" fill="#4a7a94" ${O7}/>
      <path d="M${cx - hw} ${cy - 4} Q${cx} ${cy - dip} ${cx + hw} ${cy - 4}" stroke="#d8e8f0" ${W2} ${O5} ${NF}/>`;
}

const PAINTERS = {
  shore(s) {
    return `${dusk('sk1', 12345, 46, 1080, 470, 120, 42, 66, 0.16)}
    <path d="M0 640 Q200 600 420 640 T900 640 T1280 640 L1280 800 L0 800 Z" fill="#5a4a38"/>
    <path d="M0 660 Q260 636 520 660 T1280 660 L1280 800 L0 800 Z" fill="#4a3c2e"/>
    <g>${[120, 300, 520, 760, 980, 1180].map((x, i) => `<ellipse cx="${x}" cy="${672 + (i % 2) * 14}" rx="${46 + i * 4}" ry="16" ${RK}/>`).join('')}</g>
    <g>
      <path d="M90 600 L110 560 L330 560 L350 600 Q220 616 90 600 Z" ${WD}/>
      <path d="M96 566 L344 566 L330 560 L110 560 Z" ${SD}/>
      <path d="M150 560 L170 540 L230 540 L250 560 Z" ${TA}/>
      <circle cx="210" cy="552" r="14" ${GD} ${K5} ${W2}/>
      <circle cx="210" cy="552" r="5" fill="#5a4632"/>
    </g>
    ${gull(600, 210, 1.1)}
    <g>
      <ellipse cx="120" cy="515" rx="72" ry="22" ${SE} stroke="#3c3a4a" ${W3}/>
      <ellipse cx="120" cy="512" rx="54" ry="15" fill="#4a7a94" ${O7}/>
      <path d="M120 498 L124 510 L137 510 L127 518 L131 530 L120 523 L109 530 L113 518 L103 510 L116 510 Z" ${AM}/>
${J}>
      <path d="M880 560 L880 330 L1070 330 L1070 560" ${NF} stroke="#3a2c1c" stroke-width="10"/>
      <path d="M890 340 L1060 340 M890 390 L1060 390 M890 440 L1060 440 M890 490 L1060 490" ${E6}/>
      <path d="M920 340 L920 550 M960 340 L960 550 M1000 340 L1000 550 M1040 340 L1040 550" stroke="#3a2c1c" ${W5}/>
      <circle cx="975" cy="440" r="12" ${GD} ${K5} ${W3}/>
      ${s.flags.gateOpen ? '<path d="M1070 330 L1180 380 L1180 560 L1070 560" fill="none" stroke="#3a2c1c" stroke-width="8" opacity="0.6"/>' : ''}
    </g>
    ${towerLamp(640, s.flags.lampWound ? 1 : 0.25)}
    <g>
      <path d="M720 560 L740 480 L850 480 L870 560 Z" ${WD} ${D2}/>
      <path d="M730 530 L860 530 M725 500 L855 500" ${D2}/>
      ${eyes2(745, 845, 478, 5, '#3a2c1c')}
    </g>
    ${s.feathers.includes('feather1') ? '' : featherMark(300, 500)}
    ${s.glass.includes('glass2') ? '' : seaGlassMark(455, 505, '#6fb7a6')}
    ${s.driftwood.includes('knot1') ? '' : knotMark(180, 640)}
    ${wren(380, 600, 1.15)}`;
  },
  path(s) {
    return `${sky('sk2', '#232a4d', '#5a4460', '#96604f')}
    ${stars(40, 777)}
    ${glow(180, 110, 36, 0.85)}
    ${sea(430, '#33506b', '#263e56')}
    <path d="M820 430 L880 380 L900 430 Z M960 430 L1030 360 L1100 430 Z" ${RK}/>
    ${ground(560, '#4a4030', 40)}
    ${ground(600, '#3e3527', 30)}
    <g>
      <path d="M50 640 L50 200 L60 200 L60 640 Z" ${DK}/>
      <path d="M150 640 L150 200 L160 200 L160 640 Z" ${DK}/>
      <rect x="45" y="190" width="120" height="14" rx="4" ${BR}/>
      <path d="M80 204 L80 236 Q80 252 105 252 Q130 252 130 236 L130 204 Z" ${GD} ${A8} ${W2}/>
      <circle cx="105" cy="254" r="5" fill="#8a6a3a"/>
      <path d="M105 252 L105 290" ${G3}/>
${J}>
      <path d="M110 590 L130 400 L350 400 L370 590 Z" ${WD}/>
      <path d="M100 400 L370 400 L330 340 L140 340 Z" ${BR}/>
      <rect x="200" y="470" width="70" height="120" ${DB}/>
      <rect x="150" y="430" width="60" height="50" ${FL} opacity="0.75"/>
      <path d="M150 430 L180 405 L210 430 Z" ${DB}/>
${J}>
      <rect x="528" y="420" ${W10} height="170" ${BR}/>
      <rect x="470" y="420" width="130" ${H34} rx="6" ${SD} ${D2}/>
      <rect x="470" y="466" width="130" ${H34} rx="6" ${SD} ${D2}/>
      ${tx(535, 443, FT13, '#f2e6c8', 'GULL ROCK')}
      ${tx(535, 489, FT13, '#f2e6c8', 'LAMP ↑')}
${J}>
      <rect x="780" y="380" width="14" height="210" fill="#5a4632"/>
      <rect x="700" y="350" width="180" ${H34} rx="16" ${GD} ${K5} ${W3}/>
      <circle cx="700" cy="367" r="18" ${SE} ${G3}/>
      <circle cx="700" cy="367" r="9" fill="#8fb8d8" ${O8}/>
${J}>
      <path d="M990 590 L1010 400 L1190 400 L1210 590 Z" ${WD}/>
      <path d="M980 400 L1200 400 L1160 340 L1020 340 Z" ${BR}/>
      <rect x="1070" y="470" width="70" height="120" ${DB}/>
      <rect x="1030" y="430" width="50" ${H40} ${FL} ${O7}/>
      <path d="M1030 430 L1055 408 L1080 430 Z" ${DB}/>
      <circle cx="1105" cy="500" r="6" ${GD}/>
${J}>
      <path d="M880 470 L960 430 L1040 470 L1040 500 L880 500 Z" ${DB}/>
      <rect x="920" y="440" ${W16} ${H26} ${FL} ${O85}/>
      <rect x="970" y="440" ${W16} ${H26} ${FL} ${O7}/>
    </g>
    ${s.postcards.includes('card1') ? '' : postcardMark(905, 612)}
    ${wren(420, 610)}`;
  },
  boathouse(s) {
    const hasRope = s.inventory.includes('rope');
    return `${interior()}
    <g>
      <circle cx="850" cy="210" r="64" ${NB} ${E6}/>
      <circle cx="850" cy="210" r="52" ${SE}/>
      ${glow(832, 192, 14)}
      <path d="M800 230 Q850 218 900 230" ${L2} ${O5}/>
${J}>
      <rect x="1060" y="220" width="180" height="180" rx="8" ${SE} stroke="#4a3220" ${W4}/>
      <rect x="1072" y="232" width="156" height="156" fill="#8a5a52"/>
      ${glow(1150, 280, 26, 0.85)}
      <path d="M1072 340 Q1150 310 1228 340 L1228 388 L1072 388 Z" fill="#5a4030"/>
      <path d="M1150 232 L1150 388" stroke="#4a3220" ${W4}/>
${J}>
      <rect x="900" y="420" width="220" height="18" rx="4" ${BR2}/>
      <rect x="912" y="438" ${W16} height="150" ${DK2}/>
      <rect x="1092" y="438" ${W16} height="150" ${DK2}/>
      <path d="M920 420 L940 380 L1000 380 L1020 420 Z" ${SG}/>
      <rect x="1040" y="392" width="60" height="28" rx="4" ${TA} ${D2}/>
      <circle cx="1070" cy="406" r="10" ${GD}/>
      <path d="M950 420 L970 400" ${E4} ${LC}/>
${J}>
      <path d="M640 150 L640 190 L636 210 L644 210 L644 190 Z" ${DK}/>
      <rect x="628" y="210" width="24" ${H34} rx="4" ${DK}/>
      <rect x="632" y="214" ${W16} ${H26} ${FL} ${CF}/>
${J}>
      <ellipse cx="1205" cy="580" rx="52" ry="12" ${SE}/>
      <path d="M1153 580 L1153 680 Q1153 696 1205 696 Q1257 696 1257 680 L1257 580 Z" ${WD} ${D3}/>
      <path d="M1153 610 L1257 610 M1153 640 L1257 640 M1153 670 L1257 670" ${D2}/>
      <ellipse cx="1205" cy="580" rx="44" ry="8" ${NB}/>
    </g>
    ${note(765, 425, -5)}
    ${hasRope ? '' : `<g>
      <path d="M210 300 L210 322" ${E4}/>
      <circle cx="210" cy="330" r="6" ${DK}/>
      <circle cx="210" cy="368" r="42" ${NF} stroke="#c9a86a" stroke-width="9"/>
      <circle cx="210" cy="368" r="30" ${NF} stroke="#a8895a" ${W7}/>
      <circle cx="210" cy="368" r="18" ${NF} ${G6}/>
      <path d="M248 396 Q262 420 250 440" ${G6} ${NF} ${LC}/>
    </g>`}
    ${ground(620, '#3a2c1c', 20)}
    <path d="M0 660 L1280 660 M0 700 L1280 700" ${N3}/>
    <g>
      <ellipse cx="760" cy="600" rx="46" ry="34" ${BR2} ${E3}/>
      <path d="M714 580 Q760 566 806 580 M714 600 L806 600" ${E2}/>
    </g>
    ${tomas(370, 460, 1.15)}
    ${s.feathers.includes('feather3') ? '' : featherMark(600, 565)}
    ${s.driftwood.includes('knot4') ? '' : knotMark(65, 605)}
    ${wren(240)}`;
  },
  nest(s) {
    const compassThere = !s.flags.compassFound;
    return `${dusk('sk5', 4242, 44, 180, 560, 120, 40, 62, 0.16)}
    <g>
      <path d="M1040 300 L1100 210 L1160 170 L1230 190 L1280 220 L1280 300 Z" ${RK}/>
      <ellipse cx="1160" cy="180" rx="24" ry="9" ${GR}/>
      <ellipse cx="1160" cy="169" rx="17" ry="7" fill="#6b6b64"/>
      <ellipse cx="1160" cy="160" rx="10" ry="5" fill="#7d7d74"/>
    </g>
    ${towerLamp(560, 0.35)}
    ${ground(620, '#4a4030', 40)}
    ${ground(660, '#3e3527', 30)}
    <g>
      <ellipse cx="180" cy="640" rx="70" ry="20" ${RK}/>
      <ellipse cx="900" cy="680" rx="90" ry="24" ${RK}/>
      <path d="M420 560 L460 480 L700 480 L740 560 Z" fill="#5a4a38"/>
      <path d="M420 560 L740 560 L720 600 L440 600 Z" fill="#4a3c2e"/>
${J}>
      <ellipse cx="610" cy="500" rx="110" ry="26" ${WD} ${D3}/>
      <ellipse cx="610" cy="496" rx="86" ry="18" ${BR}/>
      <path d="M540 500 Q610 478 680 500 M560 508 Q610 490 660 508" stroke="#8a6a44" ${W3} ${NF}/>
      <ellipse cx="580" cy="494" rx="14" ry="10" ${CR}/>
      <ellipse ${X6} cy="494" rx="14" ry="10" ${CR}/>
      <circle cx="576" cy="492" r="2" ${TA}/><circle cx="584" cy="496" r="2" ${TA}/>
      <circle cx="636" cy="492" r="2" ${TA}/><circle cx="644" cy="496" r="2" ${TA}/>
      ${compassThere ? `<g><circle cx="610" cy="490" r="14" ${SE} ${G3}/><path d="M610 480 L614 490 L610 500 L606 490 Z" ${CR}/><circle cx="610" cy="490" r="3" ${RD}/></g>` : ''}
    </g>
    ${gull(880, 200, 1.1)}
    ${gull(760, 150, 0.85)}
    ${s.feathers.includes('feather4') ? '' : featherMark(950, 565)}
    ${wren(320)}`;
  },
  northPoint(s) {
    return `${dusk('sk17', 5555, 46, 180)}
    <g>
      <path d="M700 395 L960 395 L940 420 L720 420 Z" ${DK}/>
      <path d="M760 395 L760 310 M830 395 L830 300 M900 395 L900 320" ${E4}/>
      <path d="M760 310 L830 360 L760 360 Z" ${CR}/>
      <path d="M830 300 L900 360 L830 360 Z" ${CR}/>
      <path d="M900 320 L940 360 L900 360 Z" ${CR}/>
      ${fl(770, 388)}
      ${fl(850, 388)}
      ${fl(920, 388)}
${J}>
      <path d="M400 660 L460 530 L540 500 L620 545 L720 510 L720 660 Z" ${RK}/>
      <path d="M460 530 L540 500 L620 545" ${NF} ${M3}/>
      <path d="M420 640 Q500 620 580 640 T720 640" ${C3} ${NF} ${O7}/>
${J}>
      <ellipse cx="980" cy="545" rx="58" ry="15" ${GR}/>
      <ellipse cx="980" cy="520" rx="45" ry="12" fill="#6b6b64"/>
      <ellipse cx="980" cy="498" rx="33" ry="10" fill="#7d7d74"/>
      <ellipse cx="980" cy="480" rx="21" ry="8" fill="#8a8a7e"/>
${J}>
      <path d="M1080 640 L1095 420 L1110 380 L1140 380 L1155 420 L1170 640 Z" ${RK}/>
      <path d="M1095 420 L1155 420" ${M3}/>
      <path d="M1100 380 L1125 360 L1150 380 Z" ${CR}/>
${J}>
      <path d="M240 640 Q300 620 360 640 T420 640" ${C3} ${NF} ${O8}/>
      <path d="M260 655 Q320 640 380 655" stroke="#e8e2d0" ${W2} ${NF} ${O6}/>
${J}>
      <path d="M770 650 L950 650 L930 615 L790 615 Z" ${BR}/>
      <path d="M860 615 L845 555" ${E4}/>
      <path d="M845 555 L885 600 L845 600 Z" ${CR} ${O6}/>
      <path d="M800 618 L808 645 M840 618 L848 645 M880 618 L888 645 M915 618 L923 645" ${N2}/>
    </g>
    ${gw2(980, 360, 0.9, 200)}`;
  },
  seaStack(s) {
    return `${ds('sk19', 8888, 44, 1120)}
    <g>
      <path d="M560 640 L580 340 L600 300 L660 300 L680 340 L700 640 Z" ${RK}/>
      <path d="M580 340 L600 300 L660 300 L680 340" ${NF} ${M3}/>
      <path d="M575 420 L685 420 M570 500 L690 500 M565 580 L695 580" ${V3}/>
      <path d="M600 300 L630 270 L660 300 Z" ${CR}/>
      ${fl(620, 290)}
${J}>
      <path d="M40 640 L70 580 L230 580 L260 640 Z" ${RK}/>
      <path d="M70 580 L150 560 L230 580" ${NF} ${M3}/>
      <ellipse cx="120" cy="575" rx="16" ry="8" ${CR}/>
      <ellipse cx="180" cy="572" rx="16" ry="8" ${CR}/>
    </g>
    ${ship2()}
    ${gull(600, 250, 0.85)}
    ${gull(665, 245, 0.8)}
    ${gw()}`;
  },
  gullRock(s) {
    return `${ds('sk21', 11223, 42, 180)}
    <g>
      ${slab()}
      <ellipse cx="420" cy="498" rx="18" ry="9" ${CR}/>
      <ellipse ${X6} cy="498" rx="18" ry="9" ${CR}/>
      <ellipse cx="860" cy="498" rx="18" ry="9" ${CR}/>
${J}>
      <ellipse cx="290" cy="585" rx="52" ry="14" ${BR}/>
      <ellipse cx="290" cy="580" rx="42" ry="11" fill="#5a4028"/>
      <path d="M250 578 Q290 566 330 578 M258 585 Q290 574 322 585" ${E2} ${NF}/>
      <ellipse cx="290" cy="566" rx="13" ry="16" fill="#f2e8d0"/>
      <circle cx="286" cy="560" r="1.5" ${LT}/>
      <circle cx="294" cy="568" r="1.5" ${LT}/>
      <circle cx="290" cy="573" r="1" ${LT}/>
${J}>
      <ellipse cx="700" cy="600" rx="90" ry="18" fill="#4a7a94" ${O8}/>
      <ellipse cx="700" cy="598" rx="60" ry="12" fill="#6b9ab0" ${O8}/>
      <circle cx="700" cy="596" r="8" ${PL} ${O9}/>
    ${sw()}`;
  },
  egg(s) {
    return `${ds('sk23', 23456, 40, 180)}
    <g>
      ${slab()}
${J}>
      <ellipse ${X6} cy="560" rx="210" ry="52" ${BR}/>
      <ellipse ${X6} cy="545" rx="185" ry="42" fill="#5a4028"/>
      <path d="M470 540 Q640 500 810 540 M500 560 Q640 525 780 560 M540 575 Q640 545 740 575" ${E3} ${NF}/>
      <ellipse ${X6} cy="470" rx="55" ry="65" fill="#f2e8d0"/>
      <circle cx="620" cy="450" r="3" ${LT}/>
      <circle cx="655" cy="480" r="3" ${LT}/>
      <circle ${X6} cy="505" r="2" ${LT}/>
      <circle cx="665" cy="445" r="2" ${LT}/>
      <circle cx="615" cy="495" r="2" ${LT}/>
${J}>
      <path d="M880 340 Q900 300 920 340 Q900 380 880 340 Z" ${CR}/>
      <path d="M900 340 L900 380" stroke="#9aa0a8" ${W2}/>
    ${sw()}`;
  },
  wreck(s) {
    return `${ds('sk20', 31337, 44, 1120)}
    <g>
      <path d="M400 640 L420 440 L760 420 L780 640 Z" ${BR}/>
      <path d="M420 440 L760 420" ${N3}/>
      <path d="M440 500 L740 485 M450 560 L735 548" ${N2}/>
      <path d="M560 430 L540 640 M640 425 L650 640" ${N2}/>
${J}>
      <path d="M700 430 L645 230" ${E6}/>
      <path d="M645 230 L720 300 L660 320 Z" ${CR} ${O7}/>
      <path d="M690 320 L730 260" ${E3}/>
${J}>
      <path d="M50 640 L80 580 L230 580 L260 640 Z" ${RK}/>
      <path d="M120 580 L150 530 L180 580 Z" ${WD}/>
      <circle cx="150" cy="522" r="12" ${GD}/>
      <path d="M150 534 L150 580" stroke="#6b4a2f" ${W4}/>
    </g>
    ${gull(600, 180, 0.9)}
    ${gull(680, 160, 0.85)}
    ${gw()}`;
  },
  figurehead(s) {
    return `${ds('sk22', 24680, 42, 180)}
    <g>
      ${slab()}
${J}>
      <path d="M560 500 L600 380 L680 380 L720 500 Z" ${WD}/>
      <path d="M600 380 L640 300 L680 380 Z" ${TA}/>
      <circle ${X6} cy="290" r="16" ${GD}/>
      ${eyes2(634, 646, 288, 2, '#1c2436')}
      <path d="M700 380 L740 340" stroke="#6b4a2f" ${W6} ${LC}/>
      <rect x="736" y="316" width="14" height="20" rx="3" ${FL} ${CF}/>
    ${sw()}`;
  },
  figureMoon(s) {
    return `${ds('sk38', 52525, 40, 180)}
    <ellipse cx="910" cy="205" rx="90" ry="12" ${WH} ${O85}/>
    ${gs()}`;
  },
  fogBell(s) {
    return `${ds('sk18', 27182, 42, 1120)}
    <g>
      <ellipse cx="170" cy="180" rx="70" ry="14" ${WH} opacity="0.55"/>
      <ellipse cx="140" cy="168" rx="40" ry="10" ${WH} ${O5}/>
      <ellipse cx="200" cy="168" rx="34" ry="9" ${WH} ${O5}/>
${J}>
      <path d="M480 640 L480 300 L496 300 L496 640 Z" ${DK}/>
      <path d="M780 640 L780 300 L796 300 L796 640 Z" ${DK}/>
      <rect x="470" y="280" width="336" height="20" rx="4" ${BR}/>
      <path d="M600 300 L600 380 Q600 410 638 410 Q676 410 676 380 L676 300 Z" ${GD} ${A8} ${W3}/>
      <circle cx="638" cy="414" r="7" fill="#8a6a3a"/>
      <path d="M638 410 L638 500" ${G3}/>
      <circle cx="638" cy="506" r="6" ${GD}/>
    ${sw()}`;
  },
  fogBank(s) {
    return `${dusk('sk29', 41313, 42, 1080)}
    <g>
      <ellipse cx="700" cy="260" rx="150" ry="34" ${WH} ${O9}/>
      <ellipse cx="620" cy="236" rx="80" ry="22" ${WH} ${O85}/>
      <ellipse cx="780" cy="236" rx="70" ry="20" ${WH} ${O85}/>
      <ellipse cx="700" cy="284" rx="120" ry="18" ${SL} ${O5}/>
${J}>
      <ellipse cx="200" cy="470" rx="90" ry="14" ${CR} ${O35}/>
      <ellipse cx="230" cy="486" rx="55" ry="10" ${CR} opacity="0.3"/>
${J}>
      <circle cx="1020" cy="340" r="7" ${F5}/>
      <circle cx="1080" cy="330" r="6" ${F5} opacity="0.8"/>
      <circle cx="1020" cy="340" r="14" ${F5} ${O25}/>
      <circle cx="1080" cy="330" r="12" ${F5} opacity="0.2"/>
${J}>
      <path d="M1040 600 L1060 600 L1072 576 L1028 576 Z" ${GD} ${A8} ${W3}/>
      <path d="M1050 600 L1050 640" ${GD} ${W3}/>
    </g>
    ${seaFloor()}
    ${wren(200)}`;
  },
  cellar(s) {
    const wickThere = !s.flags.wickTaken;
    const lanternThere = !s.flags.lanternReady;
    return `${full('#1e1812')}
    <rect ${WW} height="110" fill="#171209"/>
    <rect x="0" y="110" ${WW} height="8" ${DK}/>
    <g>
      <rect x="0" y="118" ${WW} height="522" fill="#241d16"/>
      ${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${i * 220} 118 L${i * 220} 640" ${N3}/>`).join('')}
      <path d="M0 240 L1280 240 M0 380 L1280 380 M0 520 L1280 520" ${N3}/>
    </g>
    ${band('#171209')}
    <g>
      <rect x="290" y="230" ${W10} ${H40} ${DK}/>
      <rect x="282" y="268" width="26" ${H34} rx="4" ${DK}/>
      <rect x="288" y="258" width="14" ${H16} rx="3" ${FL} ${CF}/>
${J}>
      <path d="M680 110 L680 210" ${E4}/>
      ${lanternThere ? `<g>
        <rect x="648" y="210" width="64" height="90" rx="8" ${SE} ${G3}/>
        <rect x="656" y="220" width="48" height="60" fill="#141824"/>
        <circle cx="680" cy="250" r="10" ${CH}/>
        <rect x="664" y="288" width="32" height="8" ${BL}/>
      </g>` : `<g>
        <circle cx="680" cy="216" r="6" ${DK}/>
        <circle cx="680" cy="250" r="34" ${FL} opacity="0.12"/>
      </g>`}
${J}>
      <rect x="130" y="500" width="280" height="110" rx="8" ${WD} ${D3}/>
      <path d="M130 530 L410 530 M130 570 L410 570" ${D3}/>
      <path d="M130 500 L410 500 L380 470 L160 470 Z" ${SD} ${D2}/>
      ${wickThere ? `<g><circle cx="270" cy="452" r="20" ${NF} ${G6}/><circle cx="270" cy="452" r="11" ${NF} ${B4}/></g>` : ''}
      <circle cx="370" cy="452" r="12" ${CH} ${G2}/>
${J}>
      ${[[920, 940, 960, 980], [1000, 1020, 1040, 1060], [1080, 1100]].map((g) => `<path d="${g.map((x) => `M${x} 320 L${x} 420`).join(' ')}" stroke="#c9c2ae" ${W3}/>`).join('\n      ')}
      <path d="M920 330 L985 415 M1000 330 L1065 415" ${Q2} ${O8}/>
${J}>
      <circle cx="1150" cy="388" r="6" ${DK}/>
      <path d="M1120 400 L1120 560 Q1120 592 1150 592 Q1180 592 1180 560 L1180 400 Q1150 384 1120 400 Z" fill="#4a3a28"/>
      <path d="M1128 410 L1128 560 M1172 410 L1172 560" ${E2}/>
      <path d="M1120 420 L1100 470 M1180 420 L1200 470" stroke="#4a3a28" stroke-width="10" ${LC}/>
${J}>
      ${planks()}
    </g>
    ${s.postcards.includes('card4') ? '' : postcardMark(725, 512)}
    ${s.buttons.includes('button2') ? '' : buttonMark(505, 622)}
    ${wren()}`;
  },
  tidepool(s) {
    return `${dusk('sk6', 31337, 40, 1080, 470, 120, 40, 62, 0.16)}
    <g>
      <path d="M450 260 Q420 230 390 250 Q420 258 450 260 Z" ${WH}/>
      <path d="M450 260 Q480 230 510 250 Q480 258 450 260 Z" ${WH}/>
      <ellipse cx="450" cy="260" rx="16" ry="5" ${WH}/>
${J}>
      ${ground(620, '#4a4030', 40)}
      ${ground(660, '#3e3527', 30)}
${J}>
      ${rockPair(900, 90, 26, 110, 28)}
${J}>
      ${pool(560, 560, 150, 34, 120, 24, 80, 20)}
${J}>
      <path d="M540 520 L600 520 L610 540 L530 540 Z" fill="#3a6a3a" ${O9}/>
      <rect x="590" y="512" width="26" height="18" rx="4" ${WD}/>
      <circle cx="560" cy="510" r="10" ${TA} ${O8}/>
${J}>
      <path d="M880 600 L880 580 L900 580 L900 600 Z" ${RD}/>
      <ellipse cx="890" cy="610" rx="34" ry="20" ${RD}/>
      <path d="M856 600 Q840 580 820 590 M924 600 Q940 580 960 590" ${KR} ${W6} ${NF} ${LC}/>
      ${eyes2(878, 902, 604, 2.5, '#1c2436')}
      <path d="M856 620 L830 640 M924 620 L950 640 M870 626 L860 648 M910 626 L920 648" ${KR} ${W3} ${LC}/>
${J}>
      <path d="M40 620 L40 540 Q40 480 105 480 Q170 480 170 540 L170 620 Z" ${RK} ${V3}/>
      <path d="M65 620 L65 555 Q65 510 105 510 Q145 510 145 555 L145 620 Z" fill="#0e0a06"/>
      <path d="M40 620 L170 620 L170 640 L40 640 Z" fill="#4a4030"/>
    </g>
    ${s.feathers.includes('feather2') ? '' : featherMark(300, 605)}
    ${s.driftwood.includes('knot3') ? '' : knotMark(1005, 605)}
    ${wren(320)}`;
  },
  soaringGull(s) {
    return `${dusk('sk27', 7777, 40, 180)}
    <g>
      <ellipse cx="980" cy="170" rx="120" ry="24" ${CR} ${O25}/>
      <ellipse cx="1020" cy="192" rx="90" ry="18" ${CR} opacity="0.2"/>
${J}>
      <path d="M640 300 Q520 220 400 260 Q520 280 640 300 Z" ${WH}/>
      <path d="M640 300 Q760 220 880 260 Q760 280 640 300 Z" ${WH}/>
      <ellipse ${X6} cy="300" rx="60" ry="18" ${WH}/>
      <circle cx="690" cy="292" r="14" ${WH}/>
      <path d="M702 292 L726 296 L702 300 Z" ${AM}/>
      <circle cx="694" cy="290" r="2" fill="#1c2436"/>
${J}>
      <ellipse cx="620" cy="512" rx="70" ry="12" ${RK}/>
      <path d="M612 512 L616 470 L624 470 L628 512 Z" ${SL}/>
      <path d="M614 470 L626 470 L622 458 L618 458 Z" ${NV}/>
      <circle cx="620" cy="462" r="3" ${FL} ${CF}/>
    </g>
    ${seaFloor()}
    ${gw2(1080, 280, 0.9, 200)}`;
  },
  highView(s) {
    return `${ds('sk36', 36363, 40, 180)}
    <g>
      <path d="M612 520 L616 478 L624 478 L628 520 Z" ${SL}/>
      <path d="M614 478 L626 478 L622 466 L618 466 Z" ${NV}/>
      <circle cx="620" cy="470" r="3" ${FL} ${CF}/>
    </g>
    ${gs()}`;
  },
  arch(s) {
    return `${dusk('sk7', 42424, 40, 1080, 470, 120, 40, 62, 0.16)}
    <g>
      ${ground(600, '#4a4030', 25)}
      ${ground(640, '#3e3527', 25)}
${J}>
      <path d="M420 540 L420 360 Q420 280 590 280 Q760 280 760 360 L760 540 L700 540 L700 380 Q700 330 590 330 Q480 330 480 380 L480 540 Z" ${RK} ${V3}/>
      <path d="M440 520 L440 370 Q440 300 590 300 Q740 300 740 370 L740 520" stroke="#2c2a3a" ${W2} ${NF} ${O5}/>
${J}>
      ${gull(740, 190, 1)}
      ${gull(830, 215, 0.9)}
      ${gull(905, 180, 0.8)}
${J}>
      <ellipse cx="390" cy="625" rx="110" ry="30" ${RK} ${V3}/>
      <path d="M380 615 L384 625 L392 625 L386 631 L389 639 L380 634 L371 639 L374 631 L368 625 L376 625 Z" ${AM}/>
      <text x="402" y="632" font-size="16" fill="#d8c49a">W</text>
${J}>
      ${pool(260, 655, 110, 26, 88, 18, 60, 16)}
    </g>
    ${wren(140, 620)}`;
  },
  cave(s) {
    return `${full('#14100a')}
    <g>
      <path d="M0 120 L200 120 L160 640 L0 640 Z" fill="#241c12"/>
      <path d="M1280 120 L1080 120 L1120 640 L1280 640 Z" fill="#241c12"/>
      <path d="M200 120 L1080 120 L1040 640 L240 640 Z" fill="#2a2013"/>
      <path d="M300 120 L320 180 L340 120 Z M700 120 L720 170 L740 120 Z M1000 120 L1020 190 L1040 120 Z" fill="#2a2013" ${E2}/>
${J}>
      <ellipse ${X6} cy="300" rx="180" ry="110" ${NB} stroke="#3a3a34" ${W4}/>
      <ellipse ${X6} cy="300" rx="150" ry="88" ${SE}/>
      ${glow(600, 270, 22, 0.85)}
      <path d="M500 320 Q640 300 780 320" ${L2} ${O5}/>
${J} ${GD} opacity="0.4">
      <ellipse cx="360" cy="400" rx="14" ry="18"/>
      <ellipse cx="344" cy="378" rx="4" ry="10"/><ellipse cx="354" cy="374" rx="4" ry="11"/>
      <ellipse cx="364" cy="374" rx="4" ry="11"/><ellipse cx="374" cy="378" rx="4" ry="10"/>
${J}>
      <circle cx="990" cy="330" r="52" ${SE} ${G4}/>
      ${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => {
        const a = (i * 30 * Math.PI) / 180;
        const x1 = 990 + 44 * Math.sin(a), y1 = 330 - 44 * Math.cos(a);
        const x2 = 990 + 50 * Math.sin(a), y2 = 330 - 50 * Math.cos(a);
        return `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)}" ${G2}/>`;
      }).join('')}
      <g transform="rotate(${(s.tideHour % 12) * 30} 990 330)">
        <path d="M990 330 L990 294" stroke="#ffd682" ${W4} ${LC}/>
      </g>
      <circle cx="990" cy="330" r="6" ${GD}/>
${J} ${G3} ${O8}>
      ${[0, 1, 2, 3, 4, 5, 6].map((i) => `<path d="M${296 + i * 12} 330 L${296 + i * 12} 352"/>`).join('')}
      <circle cx="392" cy="338" r="8" ${NF} ${G2}/>
${J}>
      ${pool(800, 540, 170, 36, 140, 26, 100, 20)}
      ${glow(800, 530, 6)}
      ${s.flags.tideSolved ? '<ellipse cx="800" cy="536" rx="150" ry="30" fill="#ffd682" opacity="0.28"/>' : ''}
    </g>
    ${s.glass.includes('glass1') ? '' : seaGlassMark(505, 590, '#7fb069')}
    ${wren()}`;
  },
  door(s) {
    return `${sky('sk3', '#1a2038', '#3c3450', '#6e4a48')}
    ${stars(36, 999)}
    ${sea(560)}
    ${ground(620, '#3e3527', 30)}
    <g>
      <path d="M560 640 L580 240 L700 240 L720 640 Z" fill="#3a3f55"/>
      <path d="M540 240 L740 240 L720 170 L560 170 Z" fill="#2a2f42"/>
      <rect x="600" y="190" width="80" ${H34} rx="6" ${FL} ${CF} ${O35}/>
      <path d="M560 170 L720 170 L700 120 L580 120 Z" ${NV}/>
      <rect x="610" y="300" width="60" height="110" rx="8" ${NV} ${G4}/>
      <circle cx="668" cy="356" r="6" ${GD}/>
      <path d="M580 240 L700 240 L700 640 L580 640 Z" fill="#2a2f42" ${O35}/>
${J}>
      <rect x="410" y="300" width="190" height="130" rx="8" ${WD} ${D3}/>
      <rect x="420" y="315" width="170" height="100" ${PG}/>
      ${tx(505, 340, '700 15px Georgia', '#3a2c1c', 'NOTICE')}
      ${tx(505, 364, '13px Georgia', '#3a2c1c', 'Lamp oil — the hut.')}
      ${tx(505, 384, '13px Georgia', '#3a2c1c', 'Flint &amp; crank — the safe.')}
      ${tx(505, 404, '13px Georgia', '#3a2c1c', 'Mind the gulls.')}
    </g>
    ${ground(640, '#33291d', 20)}
    <g>
      <path d="M1050 450 L1050 320 Q1145 280 1240 320 L1240 450" ${NF} ${E8}/>
      <path d="M1062 330 L1062 450 M1100 312 L1100 450 M1140 312 L1140 450 M1178 330 L1178 450" ${E4}/>
      <path d="M1050 370 L1240 370" ${E3}/>
      <circle cx="1150" cy="392" r="8" ${GD}/>
    </g>
    ${s.postcards.includes('card2') ? '' : postcardMark(975, 512)}
    ${cat(250, 620, 1.15)}
    ${wren(380, 600, 1.15)}`;
  },
  study(s) {
    return `${interior()}
    <g>
      <rect x="60" y="150" width="140" height="200" rx="10" ${DK}/>
      <rect x="70" y="160" width="120" height="180" ${FL} opacity="0.12"/>
      <circle cx="130" cy="210" r="60" ${GD} ${O25}/>
${J}>
      <rect x="280" y="180" width="120" height="200" rx="6" ${BR} ${N3}/>
      <rect x="292" y="192" width="96" height="176" fill="#2e2118"/>
      <circle cx="340" cy="280" r="16" ${NB} ${G2}/>
      <circle cx="372" cy="300" r="4" ${GD}/>
      <path d="M280 380 L400 380" ${N2}/>
${J}>
      <rect x="130" y="430" width="330" height="30" rx="6" ${BR2}/>
      <rect x="140" y="460" ${W18} height="150" ${DK2}/>
      <rect x="430" y="460" ${W18} height="150" ${DK2}/>
      <rect x="150" y="380" width="110" height="50" rx="4" ${PG} ${D2}/>
      <path d="M160 395 L250 395 M160 408 L250 408 M160 421 L230 421" ${E2}/>
      <path d="M300 400 L320 380 L360 380 L380 400 L380 430 L300 430 Z" ${SD} ${D2}/>
      <circle cx="340" cy="392" r="10" ${FL} ${CF}/>
      <rect x="330" y="400" width="20" ${H26} ${DK}/>
${J}>
      <rect x="560" y="180" width="160" height="200" rx="6" ${GD} ${K5} ${W4}/>
      <rect x="572" y="192" width="136" height="176" ${TE}/>
      <circle ${X6} cy="250" r="34" fill="#e8c9a0"/>
      <path d="M606 250 Q640 228 674 250 L674 240 Q640 214 606 240 Z" ${CR}/>
      <path d="M600 368 L600 320 Q640 296 680 320 L680 368 Z" ${TE}/>
      ${eyes2(626, 654, 248, 3, '#1c2436')}
      <path d="M628 268 Q640 274 652 268" stroke="#1c2436" ${W2} ${NF}/>
${J}>
      <rect x="820" y="380" width="200" height="220" rx="10" fill="#3c3f4a" stroke="#1c1f28" ${W4}/>
      <rect x="840" y="400" width="160" height="180" rx="6" fill="#2a2d38" ${G2}/>
      <circle cx="920" cy="470" r="34" ${BL} ${G3}/>
      <circle cx="920" cy="470" r="10" ${GD}/>
      <rect x="900" y="540" width="40" height="14" rx="4" ${GD}/>
      ${s.flags.safeOpen ? '<path d="M1000 400 L1060 430 L1060 560 L1000 580 Z" fill="#1c1f28" ' + G2 + '/>' : ''}
${J}>
      <rect x="1080" y="480" width="130" height="110" rx="8" ${WD} ${D2}/>
      <circle cx="1145" cy="510" r="22" ${GD} ${D2}/>
      <circle cx="1145" cy="510" r="6" ${BR}/>
      <path d="M1080 480 L1210 480 L1210 500 L1080 500 Z" ${SD}/>
${J}>
      <rect x="1120" y="220" width="130" height="200" ${DB}/>
      <path d="M1120 220 L1250 220 M1120 260 L1250 260 M1120 300 L1250 300 M1120 340 L1250 340" ${G3} ${O7}/>
      <path d="M1120 220 L1120 420 M1250 220 L1250 420" ${E6}/>
    </g>
    ${band('#2c2118')}
    <g>
      <rect x="1060" y="660" width="180" height="70" rx="6" ${BR} ${N3}/>
      <path d="M1060 683 L1240 683 M1060 706 L1240 706" ${N2}/>
      <circle cx="1150" cy="695" r="9" ${NF} ${G3}/>
    </g>
    ${s.postcards.includes('card3') ? '' : postcardMark(725, 572)}
    ${wren(500)}`;
  },
  quarters(s) {
    return `${interior()}
    <g>
      <rect x="0" y="128" ${WW} height="512" fill="#2a2118"/>
      ${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${i * 220} 128 L${i * 220} 640" stroke="#241d16" ${W3}/>`).join('')}
      <path d="M0 260 L1280 260 M0 400 L1280 400" stroke="#241d16" ${W3}/>
    </g>
    ${band('#1a140e')}
    <g>
      <circle cx="990" cy="250" r="72" ${NB} ${E6}/>
      <circle cx="990" cy="250" r="58" ${SE}/>
      ${glow(968, 228, 16)}
      <path d="M940 270 Q990 258 1040 270" ${L2} ${O5}/>
      <path d="M990 192 L990 308 M932 250 L1048 250" ${E4}/>
${J}>
      <rect x="130" y="460" width="280" height="30" rx="6" ${BR2}/>
      <rect x="140" y="490" ${W18} height="120" ${DK2}/>
      <rect x="380" y="490" ${W18} height="120" ${DK2}/>
      <rect x="140" y="420" width="260" height="46" rx="8" ${CR} ${Q2}/>
      <path d="M140 440 L400 440" ${Q2}/>
      <rect x="140" y="466" width="120" ${H44} rx="6" ${TE}/>
      <rect x="330" y="466" width="70" ${H44} rx="6" ${RD}/>
      <circle cx="250" cy="443" r="12" ${GD}/>
${J}>
      <rect x="560" y="520" width="260" height="100" rx="8" ${WD} ${D3}/>
      <path d="M560 550 L820 550 M560 585 L820 585" ${D3}/>
      <path d="M560 520 L820 520 L790 490 L590 490 Z" ${SD} ${D2}/>
      <rect x="670" y="540" width="40" height="30" rx="4" ${GD} ${D2}/>
      <circle cx="690" cy="555" r="5" ${BR}/>
${J}>
      <rect x="1120" y="300" ${W10} height="60" ${DK}/>
      <rect x="1112" y="358" width="26" ${H34} rx="4" ${DK}/>
      <rect x="1118" y="348" width="14" ${H16} rx="3" ${FL} ${CF}/>
${J}>
      ${planks()}
    </g>
    ${s.feathers.includes('feather5') ? '' : featherMark(300, 665)}
    ${s.buttons.includes('button5') ? '' : buttonMark(585, 655)}
    ${wren()}`;
  },
  lamp(s) {
    const lit = s.flags.lampLit, wound = s.flags.lampWound;
    return `${full('#191423')}
    <rect ${WW} height="110" fill="#120e1a"/>
    <g>
      <rect x="110" y="200" width="200" height="240" rx="10" ${DK3} stroke="#3a4a5e" ${W4}/>
      <path d="M110 280 L310 280 M110 360 L310 360" stroke="#3a4a5e" ${W3}/>
      ${glow(160, 240, 10, 0.8)}
      <path d="M140 420 Q210 380 280 420" stroke="#5a7a94" ${W3} ${NF}/>
${J}>
      <rect x="480" y="150" width="320" height="330" rx="14" fill="#2a2f42" ${G4}/>
      <rect x="500" y="170" width="280" height="290" rx="10" fill="#141824"/>
      ${wound ? `<g class="beam"><path d="M640 300 L1280 180 L1280 420 Z" ${FL} opacity="0.28"/><path d="M640 300 L0 200 L0 400 Z" ${FL} opacity="0.18"/></g>` : ''}
      <g>
        <path d="M640 190 L700 250 L700 350 L640 410 L580 350 L580 250 Z" fill="${lit ? '#ffe9b0' : '#3a4a5e'}" ${G3} class="${lit ? 'flame' : ''}"/>
        <path d="M640 190 L700 250 L640 300 L580 250 Z" fill="${lit ? '#fff3c8' : '#2a3444'}" ${O85}/>
        <path d="M640 410 L700 350 L640 300 L580 350 Z" fill="${lit ? '#ffd682' : '#232c3c'}" ${O85}/>
        ${lit ? '<circle cx="640" cy="300" r="26" fill="#fff8d8" class="flame"/>' : ''}
      </g>
      <rect x="600" y="410" width="80" height="30" rx="6" ${BL} ${G2}/>
      <circle ${X6} cy="425" r="10" fill="${wound ? '#ffd682' : '#3a3f4a'}" ${G2}/>
      ${tx(640, 470, FT13, '#e8e2d0', wound ? 'THE LAMP BURNS' : s.flags.lampLit ? 'FLAME LIT — WIND IT' : s.flags.lampOiled ? 'OILED — NEEDS A SPARK' : 'DARK AND THIRSTY')}
${J}>
      <rect x="850" y="260" width="180" height="180" rx="10" ${NV} ${G3}/>
      ${[0, 1, 2].map((i) => `<path d="M880 ${290 + i * 50} L1000 ${290 + i * 50} L960 ${320 + i * 50} L880 ${320 + i * 50} Z" fill="${lit ? '#ffe9b0' : '#3a4a5e'}" opacity="${lit ? 0.95 : 0.7}"/>`).join('')}
    </g>
    ${band('#14101c')}
    <g>
      <path d="M1120 450 L1120 330 Q1150 305 1180 330 L1180 450 Z" ${DK3} ${G3}/>
      <circle cx="1168" cy="395" r="4" ${GD}/>
${J}>
      <path d="M1080 640 L1102 480 M1140 640 L1118 480" ${U6} ${LC}/>
      <path d="M1086 600 L1132 600 M1090 560 L1126 560 M1094 520 L1122 520" ${K5} ${W4} ${LC}/>
    </g>
    ${s.buttons.includes('button4') ? '' : buttonMark(205, 590)}
    ${wren(330)}`;
  },
  lookout(s) {
    return `${sky('sk7', '#141a30', '#3c3450', '#6e4a48')}
    ${stars(38, 5150)}
    ${moon(180, 110, 36, 58, 0.15, 0.85)}
    ${sea(560)}
    ${horizon(560)}
    <g stroke="#d8e8f0" ${WA} opacity="0.22">
      ${[100, 420, 740, 1060].map((b) => `<path d="M${b} 80 L${b - 24} 180 M${b + 60} 260 L${b + 36} 360 M${b - 40} 420 L${b - 64} 520"/>`).join('\n      ')}
${J}>
      <ellipse cx="170" cy="215" rx="65" ry="20" ${WH} opacity="0.55"/>
      <ellipse cx="205" cy="230" rx="45" ry="14" ${WH} ${O5}/>
    </g>
    ${tent()}
    <g>
      <path d="M900 360 L900 200" ${G5} ${LC}/>
      <path d="M860 220 L940 220" ${G4} ${LC}/>
      <g transform="rotate(${[-90, 0, 90, 180][s.vaneDir]} 900 220)">
        <path d="M940 220 L920 212 L920 228 Z" ${GD}/>
      </g>
      <path d="M900 200 L912 214 L900 226 L888 214 Z" ${GD}/>
      <circle cx="900" cy="360" r="8" ${GD}/>
${J}>
      ${fl(725, 522)}
      ${fl(770, 516)}
      ${fl(815, 522)}
      <circle cx="770" cy="519" r="16" ${FL} opacity="0.12"/>
${J}>
      ${ground(640, '#2c2118', 40)}
      ${ground(660, '#241a12', 30)}
      <ellipse ${X6} cy="668" rx="150" ry="22" ${FL} opacity="0.22"/>
${J}>
      ${planks()}
    </g>
    ${note(1010, 505, 8)}
    ${s.postcards.includes('card5') ? '' : postcardMark(270, 577)}
    ${wren()}`;
  },
  highCloud(s) {
    return `${dusk('sk28', 31313, 42, 180)}
    <g>
      <ellipse cx="640" cy="290" rx="150" ry="30" ${WH} ${O9}/>
      <ellipse cx="570" cy="268" rx="80" ry="20" ${WH} ${O85}/>
      <ellipse cx="710" cy="268" rx="70" ry="18" ${WH} ${O85}/>
      <ellipse cx="640" cy="312" rx="120" ry="16" ${SL} ${O5}/>
${J}>
      <ellipse cx="850" cy="345" rx="80" ry="14" ${CR} opacity="0.3"/>
      <ellipse cx="880" cy="360" rx="55" ry="10" ${CR} ${O25}/>
${J}>
      <ellipse cx="300" cy="470" rx="90" ry="16" ${BL} opacity="0.45"/>
      <ellipse cx="320" cy="488" rx="60" ry="10" ${BL} opacity="0.4"/>
${J}>
      <ellipse cx="180" cy="530" rx="70" ry="8" ${FL} opacity="0.3"/>
      <ellipse cx="180" cy="552" rx="50" ry="6" ${FL} ${O25}/>
      <ellipse cx="180" cy="572" rx="34" ry="5" ${FL} opacity="0.2"/>
    </g>
    ${seaFloor()}
    ${gw2(1080, 220, 0.9, 200)}`;
  },
  garden(s) {
    return `${dusk('sk8', 8888, 40, 1120, 0)}
    <g>
      <path d="M120 640 L140 280 L170 280 L190 640 Z" ${SL}/>
      <path d="M110 280 L200 280 L180 230 L130 230 Z" ${NV}/>
      <rect x="150" y="310" ${W10} ${H26} ${FL} ${CF} opacity="0.3"/>
${J}>
      ${wall()}
    </g>
    ${gg2()}
    <g>
      <ellipse cx="800" cy="470" rx="110" ry="70" fill="#2c4a2c"/>
      <ellipse cx="760" cy="440" rx="60" ry="44" fill="#35562f"/>
      <ellipse cx="850" cy="440" rx="56" ry="42" fill="#35562f"/>
      <circle cx="740" cy="440" r="9" ${RD}/><circle cx="780" cy="420" r="8" fill="#c94a3e"/>
      <circle cx="820" cy="446" r="9" ${RD}/><circle cx="860" cy="424" r="8" fill="#c94a3e"/>
      <circle cx="800" cy="470" r="7" ${RD}/>
${J}>
      <rect x="980" y="560" width="140" ${H26} rx="4" ${ST}/>
      <rect x="1030" y="490" width="40" height="70" rx="4" ${ST}/>
      <circle cx="1050" cy="478" r="34" fill="#8a8f96" ${M3}/>
      <path d="M1050 478 L1068 458" stroke="#2c2118" ${W4} ${LC}/>
      <circle cx="1050" cy="478" r="5" ${DB}/>
${J}>
      <rect x="300" y="470" width="260" height="18" rx="6" ${WD}/>
      <rect x="310" y="488" ${W16} height="70" ${BR}/>
      <rect x="534" y="488" ${W16} height="70" ${BR}/>
      <rect x="300" y="488" width="260" height="10" rx="4" ${BR2}/>
      <g transform="rotate(-4 360 448)"><rect x="330" y="436" width="56" ${H34} rx="3" ${PA} ${P15}/><path d="M336 446 L380 446 M336 453 L380 453 M336 460 L372 460" ${P15}/></g>
${J}>
      ${sh(90, 648, 72, 12)}
      <path d="M34 530 L146 530 L146 648 L34 648 Z" fill="#5a5148"/>
      <path d="M34 530 L146 530 L146 552 L34 552 Z" fill="#6b6258"/>
      <ellipse cx="90" cy="530" rx="56" ry="11" ${DK3}/>
      <ellipse cx="90" cy="530" rx="42" ry="7" fill="#1c3247"/>
      <rect x="50" y="492" ${W10} height="42" ${DK}/>
      <rect x="120" y="492" ${W10} height="42" ${DK}/>
      <path d="M44 488 L136 488 L136 500 L44 500 Z" ${BR}/>
      <path d="M90 500 L90 530" ${G3}/>
      <rect x="76" y="536" width="28" height="18" rx="3" ${WD} ${D2}/>
    </g>
    ${gull(900, 220, 0.9)}
    ${s.buttons.includes('button3') ? '' : buttonMark(645, 590)}
    ${s.glass.includes('glass5') ? '' : seaGlassMark(265, 645, '#a8c686')}
    ${wren()}`;
  },
  well(s) {
    return `${dusk('sk16', 4242, 38, 180, 0)}
    <g>
      ${wall()}
    </g>
    ${gg2()}
    <g>
      ${sh(640, 656, 220, 16)}
      <path d="M440 460 L840 460 L840 656 L440 656 Z" fill="#5a5148"/>
      <path d="M440 460 L840 460 L840 492 L440 492 Z" fill="#6b6258"/>
      <path d="M440 492 L840 492 L840 520 L440 520 Z" fill="#4a4038"/>
      <ellipse ${X6} cy="460" rx="200" ry="34" ${DK3}/>
      <ellipse ${X6} cy="460" rx="150" ry="22" fill="#1c3247"/>
      <rect x="500" y="330" ${W18} height="130" ${DK}/>
      <rect x="762" y="330" ${W18} height="130" ${DK}/>
      <path d="M480 322 L800 322 L800 342 L480 342 Z" ${BR}/>
      <path d="M470 322 L640 270 L810 322 Z" ${DB}/>
      <path d="M640 342 L640 472" ${G4}/>
      <rect x="612" y="470" width="56" ${H44} rx="4" ${WD} ${D2}/>
      <ellipse cx="540" cy="560" rx="46" ry="18" fill="#4a6b3a" ${O8}/>
      <ellipse cx="750" cy="600" rx="56" ry="20" fill="#4a6b3a" ${O8}/>
      <ellipse cx="700" cy="565" rx="30" ry="12" fill="#557a42" ${O8}/>
    </g>
    ${gw2(760, 300, 0.9, 300)}`;
  },
  jetty(s) {
    return `${dusk('sk9', 20207, 42, 180, 430)}
    <g>
      <path d="M920 420 L950 380 L1040 380 L1070 420 L1070 436 L920 436 Z" ${DB}/>
      <rect x="960" y="340" ${W12} ${H44} ${DB}/>
      <rect x="1010" y="330" ${W12} height="54" ${DB}/>
      <path d="M950 340 L950 380 M1022 330 L1022 380" stroke="#2c2118" ${W4}/>
      ${fl(966, 400, 5)}
      ${fl(1016, 396, 5)}
      <circle cx="990" cy="410" r="4" ${FL} ${O8}/>
${J}>
      <path d="M180 800 L480 430 L640 430 L900 800 Z" ${WD} ${D3}/>
      <path d="M423 500 L689 500 M358 580 L745 580 M293 660 L802 660 M229 740 L858 740" ${D2}/>
      <path d="M560 430 L540 800" ${D2}/>
${J}>
      <rect x="500" y="330" ${W18} height="100" ${DK}/>
      <rect x="622" y="330" ${W18} height="100" ${DK}/>
      <rect x="500" y="330" width="140" height="8" ${DK}/>
      <path d="M518 338 L622 338 Q570 360 518 338" ${G2} ${NF}/>
      <rect x="562" y="346" ${W16} ${H26} rx="3" ${SE} ${G2}/>
      <rect x="566" y="350" width="8" ${H16} ${FL} ${CF}/>
${J}>
      <path d="M690 660 L710 660 L706 690 L694 690 Z" ${SG} ${T2}/>
      <path d="M692 660 Q700 646 708 660" stroke="#3a4a5e" ${W3} ${NF}/>
    </g>
    ${s.buttons.includes('button1') ? '' : buttonMark(505, 590)}
    ${s.glass.includes('glass3') ? '' : seaGlassMark(705, 622, '#6a8fb0')}
    ${s.driftwood.includes('knot2') ? '' : knotMark(845, 622)}
    ${wren()}`;
  },
  jettyLamp(s) {
    return `${ds('sk25', 54321, 40, 180)}
    <g>
      ${floor()}
${J}>
      <rect x="610" y="330" width="60" height="310" ${DK}/>
      <rect x="590" y="310" width="100" height="24" rx="4" ${BR}/>
      <path d="M600 310 L640 250 L680 310 Z" ${DB}/>
      <rect x="596" y="256" width="88" height="56" rx="8" ${SE} ${G3}/>
      <rect x="606" y="264" width="68" ${H40} rx="4" ${FL} ${CF} ${O8}/>
      ${fl(626, 284, 5)}
      ${fl(654, 284, 5)}
      <circle ${X6} cy="284" r="12" ${FL} ${O5}/>
      <path d="M670 130 Q652 112 636 122 Q650 130 670 130 Q690 130 704 122 Q688 112 670 130 Z" ${WH}/>
    ${sg()}`;
  },
  rowboat(s) {
    return `${dusk('sk13', 80808, 40, 1080, 470, 110, 40, 62, 0.16)}
    ${gg30()}
    <g>
      ${rockPair(1150)}
${J}>
      <path d="M240 480 L240 640" ${E8} ${LC}/>
      <path d="M220 480 L260 480" ${E6} ${LC}/>
      <path d="M240 500 Q340 560 440 520" ${G3} ${NF}/>
${J}>
      <path d="M430 500 L450 560 L730 560 L750 500 Q590 480 430 500 Z" ${WD} ${D3}/>
      <path d="M430 500 L750 500 L740 480 L440 480 Z" ${SD} ${D2}/>
      <path d="M480 500 L480 545 M600 500 L600 545 M700 500 L700 545" ${D2}/>
      <rect x="520" y="515" width="140" height="14" rx="4" ${BR2}/>
      <rect x="560" y="500" width="60" height="12" rx="4" ${SD}/>
${J}>
      <path d="M760 400 L900 480" stroke="#8a6a44" ${W7} ${LC}/>
      <path d="M900 480 L930 500 L910 510 L880 490 Z" ${TA}/>
      <path d="M770 500 L900 410" stroke="#8a6a44" ${W7} ${LC}/>
      <path d="M900 410 L930 390 L910 380 L880 400 Z" ${TA}/>
${J}>
      <path d="M1000 580 L1040 580 L1036 620 L1004 620 Z" ${SG} ${T2}/>
      <path d="M1000 580 L1040 580 L1030 566 L1010 566 Z" fill="#8a9aa4"/>
    </g>
    ${gw2(900, 200, 1.0)}`;
  },
  boatGull(s) {
    return `${ds('sk37', 42424, 40, 180)}
    <ellipse cx="910" cy="205" rx="90" ry="12" ${WH} ${O85}/>
    ${gs()}`;
  },
  shrine(s) {
    return `${dusk('sk10', 17171, 42, 1120, 560)}
    <path d="M170 100 L176 124 L200 130 L176 136 L170 160 L164 136 L140 130 L164 124 Z" ${FL}/>
    ${towerLamp(560, 0.3)}
    ${gg30()}
    <g>
      ${rockPair(900)}
${J}>
      <rect x="480" y="480" width="280" ${H40} rx="6" ${GR} ${S2}/>
      <rect x="500" y="430" width="240" height="50" rx="6" ${ST} ${S2}/>
      <rect x="530" y="380" width="180" height="50" rx="6" fill="#7d7a72" ${S2}/>
      <path d="M560 380 L560 340 Q620 310 680 340 L680 380 Z" fill="#8a8f96" ${S2}/>
      <path d="M600 320 L640 332 L600 344 L580 332 Z" ${WH}/>
      <circle ${X6} cy="328" r="3" fill="#1c2436"/>
      <ellipse cx="620" cy="410" rx="40" ry="14" ${SA} ${P2}/>
      <ellipse cx="620" cy="406" rx="28" ry="8" ${PA}/>
      <circle cx="620" cy="452" r="8" ${FL} ${CF}/>
      <rect x="616" y="452" width="8" height="22" ${DK}/>
${J}>
      <rect x="890" y="380" ${W10} height="160" ${BR}/>
      <rect x="860" y="372" width="70" height="10" rx="4" ${BR}/>
      <path d="M866 382 Q830 400 836 430" ${KR} ${W5} ${NF} ${LC}/>
      <path d="M880 382 Q880 410 868 436" stroke="#e8a33d" ${W5} ${NF} ${LC}/>
      <path d="M896 382 Q920 402 914 428" stroke="#7d8a94" ${W5} ${NF} ${LC}/>
      <path d="M910 382 Q936 396 932 420" stroke="#c94a3e" ${W5} ${NF} ${LC}/>
    </g>
    ${note(1010, 505, 6)}
    ${gull(760, 210, 0.9)}
    ${s.glass.includes('glass4') ? '' : seaGlassMark(785, 665, '#e8f0e8')}
    ${wren()}`;
  },
  flagpole(s) {
    return `${dusk('sk11', 60606, 40, 1080, 560, 110, 40, 62, 0.16)}
    ${tent()}
    ${gg30()}
    <g>
      ${rockPair(900)}
${J}>
      <path d="M300 640 L300 180" stroke="#4a3220" stroke-width="8" ${LC}/>
      <circle cx="300" cy="176" r="8" ${GD}/>
      <path d="M300 190 L420 210 L300 250 Z" ${RD} ${O9}/>
      <path d="M300 210 L380 222" stroke="#e8e2d0" ${W2} ${O6}/>
      <path d="M300 640 L340 640 L320 600 Z" ${DK}/>
${J}>
      <path d="M300 84 L300 168" ${G3} ${W3}/>
      <path d="M280 128 L320 128" ${G3} ${W2}/>
      <path d="M320 128 L310 124 L310 132 Z" ${GD}/>
${J}>
      <path d="M280 480 L280 640 M340 480 L340 640" ${G3}/>
      <circle cx="310" cy="480" r="10" ${GD}/>
    </g>
    ${gw2(900, 200, 1.0)}`;
  },
  beacon(s) {
    return `${dusk('sk12', 70707, 40, 180, 560)}
    <g>
      <path d="M820 540 L840 500 L900 500 L920 540 Z" ${DB}/>
      <rect x="850" y="470" ${W12} ${H34} ${DB}/>
      <rect x="880" y="460" ${W12} ${H44} ${DB}/>
      <circle cx="856" cy="522" r="4" ${FL}/>
      <circle cx="886" cy="522" r="4" ${FL}/>
      <circle cx="870" cy="516" r="4" ${FL}/>
    </g>
    ${gg30()}
    <g>
      ${rockPair(1150)}
${J}>
      <path d="M500 640 L520 340 L740 340 L760 640 Z" ${GR} ${S3}/>
      <path d="M500 640 L760 640 M510 520 L750 520 M515 420 L745 420" ${S3}/>
      <path d="M460 340 L800 340 L780 300 L480 300 Z" ${ST} ${S3}/>
      <path d="M560 300 L560 260 L700 260 L700 300 Z" ${DB} ${G3}/>
      <ellipse cx="630" cy="262" rx="78" ry="14" ${BL} ${G3}/>
      <path d="M590 262 L600 240 L610 262 M640 262 L650 238 L660 262" stroke="#3a3f4a" ${W4} ${NF} ${LC}/>
${J}>
      <rect x="900" y="580" width="160" ${H16} rx="6" ${WD}/>
      <rect x="910" y="600" width="140" ${H16} rx="6" ${BR2}/>
      <rect x="920" y="620" width="120" ${H16} rx="6" ${WD}/>
      <path d="M900 588 L1060 588 M910 608 L1050 608 M920 628 L1040 628" ${D2}/>
    </g>
    ${gull(1000, 200, 0.9)}
    ${s.driftwood.includes('knot5') ? '' : knotMark(925, 645)}
    ${wren()}`;
  },
  brazier(s) {
    return `${ds('sk24', 34567, 40, 180)}
    <g>
      <path d="M400 640 L460 480 L820 480 L880 640 Z" ${GR} ${S3}/>
      <path d="M460 480 L820 480 M470 560 L810 560" ${S3}/>
${J}>
      <path d="M520 480 L760 480 L740 420 L540 420 Z" ${DB} ${G3}/>
      <ellipse ${X6} cy="420" rx="120" ry="22" ${BL} ${G3}/>
      <ellipse cx="600" cy="415" rx="18" ry="10" ${CH}/>
      <ellipse ${X6} cy="418" rx="22" ry="11" fill="#2c2a3a"/>
      <ellipse cx="680" cy="415" rx="18" ry="10" ${CH}/>
      <path d="M580 415 L590 400 L600 415 M630 418 L640 402 L650 418" ${M3} ${NF} ${LC}/>
${J}>
      <path d="M470 600 Q510 560 550 600" ${Q2} ${NF}/>
      <circle cx="510" cy="580" r="4" ${GD}/>
    ${sg()}`;
  },
  brazierMoon(s) {
    return `${ds('sk39', 63636, 40, 180)}
    <ellipse cx="910" cy="205" rx="90" ry="12" ${WH} ${O85}/>
    ${gs()}`;
  },
  beaconSteps(s) {
    return `${dusk('sk14', 31313, 40, 1080)}
    ${steps()}
    ${stepMark()}
    <g>
      ${pool(610, 600, 60, 14, 48, 10, 30, 8)}
${J}>
      <ellipse cx="950" cy="620" rx="80" ry="20" ${RK}/>
      <path d="M950 610 L954 620 L966 620 L957 627 L961 638 L950 631 L939 638 L943 627 L934 620 L946 620 Z" ${AM}/>
    </g>
    ${se()}`;
  },
  stepsFoot(s) {
    return `${ds('sk30', 51515, 42, 1080)}
    ${steps(1)}
    <g>
      ${pool(260, 600, 110, 26, 88, 18, 60, 16)}
    </g>
    ${stepMark()}
    ${se()}`;
  },
  weathercock(s) {
    return `${ds('sk31', 61616, 40, 180)}
    <g>
      <path d="M640 640 L640 240" stroke="#4a3220" stroke-width="8" ${LC}/>
      <circle cx="640" cy="236" r="6" ${GD}/>
      <ellipse cx="640" cy="212" rx="34" ry="13" ${DB}/>
      <circle cx="672" cy="200" r="9" ${DB}/>
      <path d="M680 200 L692 204 L680 208 Z" ${RD}/>
      <path d="M610 208 Q596 192 600 178 M614 210 Q604 198 606 186 M618 212 Q612 200 614 190" ${DB} ${W3} ${NF} ${LC}/>
      <path d="M560 250 L720 250" ${G3} ${W3}/>
      <path d="M720 250 L700 242 L700 258 Z" ${GD}/>
    </g>
    ${gw2(900, 200, 1.0, 200)}`;
  },
  firstStar(s) {
    return `${ds('sk32', 71717, 40, 180)}
    <path d="M640 140 L654 186 L700 200 L654 214 L640 260 L626 214 L580 200 L626 186 Z" ${FL}/>
    ${gw2(900, 200, 1.0, 200)}`;
  },
  moths(s) {
    return `${ds('sk33', 81818, 40, 180)}
    <circle cx="640" cy="210" r="56" ${FL} ${O5}/>
    <path d="M640 210 Q622 192 606 202 Q620 210 640 210 Q660 210 674 202 Q658 192 640 210 Z" ${WH}/>
    <path d="M910 205 Q899 194 890 200 Q899 205 910 205 Q921 205 930 200 Q921 194 910 205 Z" ${WH}/>
    ${gw()}`;
  },
  moon(s) {
    return `${ds('sk34', 91919, 40, 180)}
    <circle cx="640" cy="200" r="104" fill="#fff3c8" ${O25}/>
    <circle cx="640" cy="200" r="80" ${WH}/>
    <circle cx="612" cy="176" r="13" fill="#e8dcb0" ${O8}/>
    <ellipse cx="910" cy="205" rx="90" ry="12" ${WH} ${O85}/>
    ${gw()}`;
  },
  motherGull(s) {
    return `${ds('sk35', 12121, 40, 180)}
    <g>
      <ellipse ${X6} cy="560" rx="180" ry="48" ${BR}/>
      <ellipse ${X6} cy="475" rx="48" ry="58" fill="#f2e8d0"/>
      <circle cx="622" cy="455" r="3" ${LT}/>
    </g>
    ${gs()}`;
  },
  balcony(s) {
    return `${dusk('sk15', 4242, 42, 180)}
    <g>
      <path d="M0 300 L260 300 L260 620 L0 620 Z" fill="#241d16" ${E4}/>
      <path d="M60 620 L60 380 Q130 340 200 380 L200 620 Z" ${DK3} ${G3}/>
      <circle cx="185" cy="500" r="4" ${GD}/>
${J}>
      <path d="M530 120 L530 142" ${G3}/>
      <path d="M505 142 Q505 212 530 212 Q555 212 555 142 Z" ${TA} ${G3}/>
      <circle cx="530" cy="220" r="6" ${GD}/>
${J}>
      <path d="M40 540 L1240 540" ${U6}/>
      <path d="${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `M${80 + i * 160} 540 L${80 + i * 160} 620`).join(' ')}" ${U6} ${LC}/>
    </g>
    <path d="M0 620 L1280 620 L1280 800 L0 800 Z" fill="#3e3527"/>
    ${se()}`;
  },
  stormBell(s) {
    return `${ds('sk26', 65432, 40, 180)}
    <g>
      ${floor()}
${J}>
      <rect x="540" y="230" width="36" height="410" ${DK}/>
      <rect x="704" y="230" width="36" height="410" ${DK}/>
      <rect x="520" y="200" width="240" height="36" rx="6" ${BR}/>
      <path d="M596 236 Q596 330 640 330 Q684 330 684 236 Z" ${TA} ${G3}/>
      <circle ${X6} cy="338" r="8" ${GD}/>
      <path d="M640 356 Q636 500 640 640" ${B4} ${NF}/>
    ${sg()}`;
  },
  stormMoon(s) {
    return `${ds('sk40', 74747, 40, 180)}
    <ellipse cx="910" cy="205" rx="90" ry="12" ${WH} ${O85}/>
    ${gs()}`;
  },
  dawn() {
    return `${sky('sk4', '#2a2a55', '#c97b4a', '#f2c96a')}
    <circle cx="980" cy="180" r="70" fill="#fff3c8"/>
    <circle cx="980" cy="180" r="110" fill="#fff3c8" ${O25}/>
    ${sea(480, '#7a6a8a', '#5a4a6e')}
    <path d="M0 480 L1280 480" stroke="#ffe9b0" ${W2} ${O5}/>
    <g>
      ${tower(640)}
      <g class="beam"><path d="M1155 280 L1280 200 L1280 360 Z" ${YW} ${O5}/><path d="M1155 280 L700 240 L700 380 Z" ${YW} ${O35}/></g>
      <rect x="1145" y="300" width="20" ${H26} fill="#fff3c8" ${CF}/>
${J}>
      <path d="M300 500 L330 460 L420 460 L450 500 L450 520 L300 520 Z" ${DK}/>
      <rect x="350" y="420" width="14" ${H44} ${DK}/>
      <rect x="380" y="400" width="14" height="64" ${DK}/>
      <path d="M330 460 L330 400 L360 420 L360 460 Z" ${CR}/>
      <path d="M394 400 L394 460 L420 440 L420 460 Z" ${CR}/>
      <path d="M300 520 L450 520 L440 540 L310 540 Z" ${DB}/>
    </g>
    ${ground(640, '#3e3527', 30)}
    ${wren(560, 610, 1.2)}
    ${cat(700, 650, 1.1)}`;
  },
};

// Item icons, keyed by item id.
const ICONS = {
  brassKey: `<circle cx="34" cy="20" r="9" ${NF} ${G4}/><path d="M40 26 L58 44 M52 38 L58 32 M48 42 L54 36" ${G4} ${LC}/>`,
  oilCan: `<rect x="16" y="22" width="36" ${H26} rx="4" ${SG} ${T2}/><path d="M52 26 L62 18 L62 30 Z" ${SG}/><rect x="24" y="12" ${W12} height="12" rx="3" fill="#5a6a74"/>`,
  flint: `<path d="M18 44 L40 14 L56 26 L36 52 Z" fill="#8a8f96" stroke="#3a3f4a" ${W2}/><path d="M44 18 L58 40" ${G4} ${LC}/><path d="M52 14 L56 22 M58 20 L50 24" ${F2}/>`,
  crank: `<circle cx="30" cy="30" r="12" ${NF} ${G4}/><circle cx="30" cy="30" r="4" ${GD}/><path d="M30 30 L52 14" ${G4} ${LC}/><circle cx="54" cy="12" r="5" ${TA}/>`,
  logbook: `<rect x="16" y="12" width="36" ${H40} rx="3" ${WD} ${E2}/><path d="M22 22 L46 22 M22 30 L46 30 M22 38 L40 38" stroke="#f2e6c8" ${W2}/>`,
  rope: `<circle cx="34" cy="30" r="16" ${NF} ${G5}/><circle cx="34" cy="30" r="9" ${NF} ${B4}/><path d="M48 38 Q58 48 52 56" ${G4} ${NF} ${LC}/>`,
  compass: `<circle cx="34" cy="30" r="17" ${SE} ${G4}/><path d="M34 16 L40 30 L34 44 L28 30 Z" ${CR}/><path d="M34 30 L34 16" ${KR} stroke-width="2.5"/>`,
  polishedLens: `<ellipse cx="34" cy="30" rx="18" ry="24" fill="#bfe0f2" ${G3} opacity="0.95"/><path d="M24 16 Q30 26 26 38" stroke="#ffffff" ${W3} ${NF} ${O8}/><circle cx="40" cy="22" r="3" fill="#ffffff" ${O8}/>`,
  spareWick: `<circle cx="34" cy="32" r="13" ${NF} ${G5}/><circle cx="34" cy="32" r="6" ${NF} ${B4}/><path d="M46 40 Q56 48 50 56" ${G4} ${NF} ${LC}/>`,
  stormLantern: `<path d="M26 10 Q34 4 42 10" ${G3} ${NF}/><rect x="22" y="12" width="24" ${H34} rx="4" ${SE} ${G2}/><rect x="26" y="16" ${W16} height="22" ${FL} ${CF}/><rect x="20" y="46" width="28" height="6" rx="2" ${BL}/>`,
  keeperLetter: `<rect x="14" y="18" width="40" ${H26} rx="3" ${PG} ${P2}/><path d="M14 20 L34 34 L54 20" ${P2} ${NF}/><circle cx="47" cy="38" r="5" ${RD}/>`,
  keeperSketch: `<rect x="14" y="12" width="40" ${H40} rx="3" ${PG} ${P2}/><path d="M18 42 L18 26 L24 30 L30 20 L38 28 L44 22 L50 42 Z" ${SE}/><path d="M18 42 L50 42" stroke="#2c4a63" ${W2}/><path d="M32 16 L32 28 M28 18 L36 18" ${P15}/>`,
};
function itemIcon(id) { return '<g>' + (ICONS[id] || '') + '</g>'; }

function hotspotsSvg(s) {
  const def = SCENES[s.scene];
  return def.hotspots.map((h) => {
    const hidden = (h.id === 'boat' && s.flags.keyFound && s.scene === 'shore');
    if (hidden) return '';
    return `<g class="hotspot" data-hotspot="${h.id}" tabindex="0" role="button" aria-label="${esc(h.label)}">
      <rect class="hl" x="${h.x}" y="${h.y}" width="${h.w}" height="${h.h}" rx="10"/>
      <text class="lbl" x="${h.x + h.w / 2}" y="${h.y - 8}" ${TM}>${esc(h.label)}</text>
    </g>`;
  }).join('');
}

function hud(s) {
  const def = SCENES[s.scene];
  const obj = objectiveFor(s);
  let out = `<g>
    <rect x="0" y="0" ${WW} height="52" fill="rgba(10,12,26,0.82)"/>
    <text x="20" y="22" font="700 19px Georgia" ${YW}>THE CLOCKWORK LIGHTHOUSE</text>
    <text x="20" y="42" font="13px Georgia" ${SA}>${esc(def.name)} — ${esc(def.hint)}</text>
    <text x="1260" y="30" ${TN} font="italic 14px Georgia" ${SA}>${esc(obj)}</text>
    <text x="1260" y="46" ${TN} font="${FT13}" ${YW}>Feathers ${s.feathers.length}/5 · Postcards ${s.postcards.length}/5 · Buttons ${s.buttons.length}/5 · Sea Glass ${s.glass.length}/5 · Driftwood ${s.driftwood.length}/5</text>
  </g>`;
  // Inventory strip
  out += `<g><rect x="0" y="700" ${WW} height="100" fill="rgba(10,12,26,0.85)"/>
    <text x="20" y="728" font="${FT13}" ${SA}>SATCHEL</text>`;
  const items = s.inventory.map((id) => ({...ITEMS[id], id}));
  items.forEach((it, i) => {
    const x = 120 + i * 92;
    const sel = s.selected === it.id;
    out += `<g class="invslot${sel ? ' sel' : ''}" data-item="${it.id}" tabindex="0" role="button" aria-label="${esc(it.name)}">
      <rect class="frame" x="${x}" y="712" width="80" height="76" rx="8" ${NV} stroke="#5a5a6a" ${W2}/>
      <g transform="translate(${x + 8} 720)">${itemIcon(it.id)}</g>
      <text x="${x + 40}" y="782" ${TM}>${esc(it.name)}</text>
    </g>`;
  });
  if (items.length === 0) {
    out += `<text x="120" y="756" font="italic 14px Georgia" fill="#8a8474">Empty — click the world to find what you need.</text>`;
  }
  out += `<text x="1260" y="796" ${TN} font="12px Georgia" fill="#8a8474">Click an object, then click the world to use it.</text></g>`;
  // Dialogue box
  if (s.dialogue) {
    const lines = wrapText(s.dialogue.text, 96);
    const h = 78 + lines.length * 22;
    out += `<g class="dlg" data-action="next-line">
      <rect x="440" y="${700 - h - 14}" width="800" height="${h}" rx="10" fill="rgba(16,18,36,0.95)" stroke="#ffd682" ${WA}/>
      <text class="who" x="464" y="${700 - h + 12}">${esc(s.dialogue.who.toUpperCase())}</text>
      ${lines.map((ln, i) => `<text x="464" y="${700 - h + 40 + i * 22}">${esc(ln)}</text>`).join('')}
      <text x="1216" y="${700 - 24}" ${TN} font="italic 13px Georgia" ${SA}>click to continue ▸</text>
    </g>`;
  }
  return out;
}

function wrapText(text, max) {
  const words = text.split(' ');
  const lines = [];
  let cur = '';
  for (const w of words) {
    if ((cur + ' ' + w).trim().length > max && cur) { lines.push(cur); cur = w; }
    else cur = (cur + ' ' + w).trim();
  }
  if (cur) lines.push(cur);
  return lines.slice(0, 4);
}

// Button rect (rx 8).
function brect(x, y, w, h) { return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>`; }

function dialPanel(title, sub, wheels, key, tryLabel) {
  return `<g>
    <rect x="0" y="0" width="1280" height="800" fill="rgba(6,8,18,0.6)"/>
    <rect x="440" y="220" width="400" height="300" rx="12" ${NV} ${F2}/>
    ${tx(640, 260, '700 20px Georgia', '#ffe9b0', title)}
    ${tx(640, 286, 'italic 14px Georgia', '#c9c2ae', sub)}
    ${wheels}
    <g ${CB} data-action="${key}-try">${brect(540, 420, 200, 52)}${tx(640, 454, '', '', tryLabel)}</g>
    <g ${CB} data-action="${key}-close">${brect(540, 484, 200, 36)}${tx(640, 508, FT13, '', 'Step away')}</g>
  </g>`;
}

// The three-wheel dials (safe, sea chest) share one wheel row.
function dial3(title, sub, key, tryLabel, attr, vals) {
  return dialPanel(title, sub, [0, 1, 2].map((i) => `<g ${CB} data-${attr}="${i}">
      ${brect(500 + i * 90, 310, 70, 80)}
      ${tx(535 + i * 90, 362, '700 40px Georgia', '#ffe9b0', vals[i])}
    </g>`).join(''), key, tryLabel);
}

function safeDial(s) {
  if (!s.safeOpen_ui) return '';
  return dial3('THE IRON SAFE', 'Three gulls, one cat, four chimes.', 'safe', 'TRY THE NUMBER', 'safe', s.safeDigits);
}

function chestDial(s) {
  if (!s.chestOpen_ui) return '';
  return dial3('THE SEA CHEST', 'Three letter dials — the keeper’s notes know the word.', 'chest', 'TRY THE LETTERS', 'chest', s.chestLetters);
}

// The single-wheel dials (vane, tide clock) share one wide button.
function wheel1(key, label) {
  return `<g ${CB} data-${key}="0">
      ${brect(555, 310, 170, 80)}
      ${tx(640, 362, '700 40px Georgia', '#ffe9b0', label)}
    </g>`;
}

function vaneDial(s) {
  if (!s.vaneOpen_ui) return '';
  const arrows = { N: '↑', E: '→', S: '↓', W: '←' };
  return dialPanel('THE WEATHER VANE', 'The Meridian rides in on the east wind.', wheel1('vane', VANE_DIRS[s.vaneDir] + ' ' + arrows[VANE_DIRS[s.vaneDir]]), 'vane', 'SET THE VANE');
}

function tideDial(s) {
  if (!s.tideOpen_ui) return '';
  return dialPanel('THE TIDE CLOCK', 'The keeper set it by the moon.', wheel1('tide', s.tideHour), 'tide', 'SET THE HAND');
}

function flagDial(s) {
  if (!s.flagOpen_ui) return '';
  const swatch = { WHITE: '#f2ead6', BLUE: '#4a7ab0', RED: '#b03a2e', GOLD: '#e8a33d' };
  return dialPanel('THE SIGNAL FLAGS', 'The keeper only ever raised the red one.', `<g ${CB} data-flag="0">
      ${brect(555, 310, 170, 80)}
      <rect x="575" y="330" width="40" ${H40} rx="4" style="fill:${swatch[FLAG_COLORS[s.flagColor]]};stroke:#5a5a6a;stroke-width:2"/>
      ${tx(672, 358, '700 24px Georgia', '#ffe9b0', FLAG_COLORS[s.flagColor])}
    </g>`, 'flag', 'SET THE FLAG');
}

function endingScreen(s) {
  if (!s.won) return '';
  return `<g>
    <rect x="0" y="0" width="1280" height="800" fill="rgba(6,8,18,0.55)" pointer-events="none"/>
    <rect x="290" y="200" width="700" height="330" rx="14" fill="rgba(16,18,36,0.96)" ${F2}/>
    ${tx(640, 260, '700 34px Georgia', '#ffe9b0', 'DAWN BREAKS')}
    ${tx(640, 310, '17px Georgia', '#f2ead6', 'The beam sweeps the sea — and there she is:')}
    ${tx(640, 338, '17px Georgia', '#f2ead6', 'the Meridian, turning safe away from the rocks.')}
    ${tx(640, 380, 'italic 16px Georgia', '#c9c2ae', '“Mrrp. Told you. In that order.” — Marmalade')}
    ${tx(640, 410, '17px Georgia', '#f2ead6', 'The lamp is lit. The ship is safe. You are the keeper now.')}
    <g ${CB} data-action="restart">${brect(540, 450, 200, 52)}<text x="640" y="484" ${TM}>PLAY AGAIN</text></g>
  </g>`;
}

export function render(s) {
  const painter = PAINTERS[s.scene];
  let svg = painter ? painter(s) : '';
  svg += hotspotsSvg(s);
  svg += safeDial(s);
  svg += chestDial(s);
  svg += vaneDial(s);
  svg += tideDial(s);
  svg += flagDial(s);
  svg += hud(s);
  svg += endingScreen(s);
  return svg;
}
