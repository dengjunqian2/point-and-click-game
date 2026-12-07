// Tiny WebAudio synth: clicks, chimes, lamp's waking chord. No audio files.
let ctx = null;
let muted = false;

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', vol = 0.08, when = 0) {
  if (muted) return;
  const c = ac();
  if (!c) return;
  const t = c.currentTime + when;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + dur + 0.05);
}

export function sfx(name) {
  try {
    if (name === 'click') tone(660, 0.07, 'triangle', 0.05);
    else if (name === 'take') { tone(523, 0.1, 'sine', 0.07); tone(784, 0.14, 'sine', 0.07, 0.08); }
    else if (name === 'open') { tone(392, 0.12, 'triangle', 0.06); tone(587, 0.16, 'triangle', 0.06, 0.09); }
    else if (name === 'wrong') tone(196, 0.18, 'sawtooth', 0.04);
    else if (name === 'flame') { tone(880, 0.2, 'sine', 0.06); tone(1174, 0.3, 'sine', 0.05, 0.1); }
    else if (name === 'win') {
      [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.35, 'sine', 0.07, i * 0.14));
    }
  } catch { /* audio is decoration; never break the game */ }
}

export function toggleMute() { muted = !muted; return muted; }
