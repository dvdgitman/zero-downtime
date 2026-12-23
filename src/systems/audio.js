// Procedural audio — Web Audio API only, no sound files.
import { LEVEL_MUSIC } from '../data/music.js';
import { getVolume, setVolumePref } from './save.js';

let ctx = null;

export const audio = {
  sfx: true,
  music: true,
  volume: getVolume(),
  playing: false,
};

function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

// Browsers only allow audio after a user gesture; unlock on the first one.
['pointerdown', 'keydown', 'touchstart'].forEach(evt =>
  window.addEventListener(evt, () => { try { ac(); } catch { /* no audio */ } }, { once: true, passive: true }));

function osc(a, type, freq, dest) {
  const o = a.createOscillator(); const g = a.createGain();
  o.type = type; if (freq) o.frequency.value = freq;
  o.connect(g); g.connect(dest || a.destination);
  return [o, g];
}
function noise(a, seconds, amp, shape) {
  const buf = a.createBuffer(1, Math.max(1, Math.floor(a.sampleRate * seconds)), a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * amp * (shape ? shape(i) : 1);
  const src = a.createBufferSource(); src.buffer = buf;
  return src;
}

export function playSound(type) {
  if (!audio.sfx) return;
  try {
    const a = ac(); const now = a.currentTime;
    if (type === 'correct') {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        const o = a.createOscillator(); const g = a.createGain(); const bp = a.createBiquadFilter();
        bp.type = 'bandpass'; bp.frequency.value = f * 1.5; bp.Q.value = 1;
        o.type = 'triangle'; o.connect(bp); bp.connect(g); g.connect(a.destination);
        const t = now + i * 0.07;
        o.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.18, t + 0.02); g.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
        o.start(t); o.stop(t + 0.4);
      });
      const [os, gs] = osc(a, 'sine', 2093);
      gs.gain.setValueAtTime(0.08, now + 0.15); gs.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
      os.start(now + 0.15); os.stop(now + 0.65);
    } else if (type === 'wrong') {
      const [o1, g1] = osc(a, 'sawtooth');
      o1.frequency.setValueAtTime(280, now); o1.frequency.exponentialRampToValueAtTime(80, now + 0.35);
      g1.gain.setValueAtTime(0.18, now); g1.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
      o1.start(now); o1.stop(now + 0.45);
      const [o2, g2] = osc(a, 'square');
      o2.frequency.setValueAtTime(210, now + 0.05); o2.frequency.exponentialRampToValueAtTime(70, now + 0.35);
      g2.gain.setValueAtTime(0.10, now + 0.05); g2.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
      o2.start(now + 0.05); o2.stop(now + 0.45);
      const src = noise(a, 0.08, 0.4);
      const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 800;
      const ng = a.createGain(); src.connect(lp); lp.connect(ng); ng.connect(a.destination);
      ng.gain.setValueAtTime(0.25, now); ng.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      src.start(now); src.stop(now + 0.1);
    } else if (type === 'interact') {
      const [o, g] = osc(a, 'square');
      o.frequency.setValueAtTime(440, now); o.frequency.linearRampToValueAtTime(880, now + 0.05);
      g.gain.setValueAtTime(0.08, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      o.start(now); o.stop(now + 0.15);
    } else if (type === 'levelup') {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
        const [o, g] = osc(a, 'triangle', f); const t = now + i * 0.1;
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.2, t + 0.04); g.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
        o.start(t); o.stop(t + 0.55);
      });
      [523, 659, 784, 1047].forEach((f, i) => {
        const [o, g] = osc(a, 'triangle', f); const t = now + i * 0.1;
        g.gain.setValueAtTime(0.18, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
        o.start(t); o.stop(t + 0.35);
      });
    } else if (type === 'streak') {
      const [o, g] = osc(a, 'sine');
      o.frequency.setValueAtTime(600, now); o.frequency.linearRampToValueAtTime(1200, now + 0.2);
      g.gain.setValueAtTime(0.15, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      o.start(now); o.stop(now + 0.4);
    } else if (type === 'freeze') {
      [1568, 1318.5, 1046.5].forEach((f, i) => {
        const [o, g] = osc(a, 'sine', f); const t = now + i * 0.06;
        g.gain.setValueAtTime(0.1, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
        o.start(t); o.stop(t + 0.45);
      });
    } else if (type === 'gunshot') {
      const [o, g] = osc(a, 'sawtooth');
      o.frequency.setValueAtTime(180, now); o.frequency.exponentialRampToValueAtTime(40, now + 0.08);
      g.gain.setValueAtTime(0.3, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      o.start(now); o.stop(now + 0.15);
      const src = noise(a, 0.06, 0.4); const ng = a.createGain();
      ng.gain.setValueAtTime(0.2, now); ng.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      src.connect(ng); ng.connect(a.destination); src.start(now); src.stop(now + 0.06);
    } else if (type === 'uwu') {
      [880, 1046, 1318, 1046, 880].forEach((f, i) => {
        const [o, g] = osc(a, 'sine', f); const t = now + i * 0.12;
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.12, t + 0.04); g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
        o.start(t); o.stop(t + 0.25);
      });
      const src = noise(a, 0.06, 0.15, i => Math.sin(i / 20));
      const bp = a.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2000;
      const gn = a.createGain(); src.connect(bp); bp.connect(gn); gn.connect(a.destination);
      gn.gain.setValueAtTime(0.08, now + 0.5); gn.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
      src.start(now + 0.5); src.stop(now + 0.65);
    }
  } catch { /* audio unavailable */ }
}

/** Squeaky speech for the easter-egg NPCs. */
export function playUwuVoice() {
  if (!audio.sfx || !window.speechSynthesis) return;
  try {
    speechSynthesis.cancel();
    const phrases = ['uwu', 'oniichan', 'yamate', 'kawaii', 'senpai notice me', 'uwu what is this', 'hewwo', 'oniichan yamate'];
    const utt = new SpeechSynthesisUtterance(phrases[Math.floor(Math.random() * phrases.length)]);
    const voices = speechSynthesis.getVoices();
    const v = voices.find(x => /female|woman|girl|zira|samantha|karen|moira|tessa|fiona|victoria/i.test(x.name))
      || voices.find(x => /en/i.test(x.lang)) || voices[0];
    if (v) utt.voice = v;
    utt.pitch = 2.0; utt.rate = 0.85; utt.volume = 0.7;
    speechSynthesis.speak(utt);
  } catch { /* no speech */ }
}

// ── Music: procedural lo-fi ──────────────────────────────────────────────────
// Rhodes-style keys, warm bass, swung soft drums, sparse melody and vinyl
// crackle, all through a low-pass "tape" filter. One chord per bar; settings
// per chapter in data/music.js. A look-ahead scheduler queues notes ~150 ms
// ahead so timing stays tight even when the main thread is busy.

const midi = n => 440 * Math.pow(2, (n - 69) / 12);
let bus = null;        // { out, tape, verb, crackle, nodes }
let step = 0;          // 16th-note counter
let nextTime = 0;
let tick = null;
let cfg = LEVEL_MUSIC[0];

function impulse(a, seconds, decay) {
  const len = Math.floor(a.sampleRate * seconds);
  const buf = a.createBuffer(2, len, a.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
  }
  return buf;
}

function crackleBuffer(a) {
  const len = a.sampleRate * 4;
  const buf = a.createBuffer(1, len, a.sampleRate); const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    let v = (Math.random() * 2 - 1) * 0.012;                       // hiss
    if (Math.random() < 0.0006) v += (Math.random() * 2 - 1) * 0.6; // pops
    d[i] = v;
  }
  return buf;
}

function buildBus(a) {
  const out = a.createGain(); out.gain.value = audio.volume; out.connect(a.destination);
  const comp = a.createDynamicsCompressor();
  comp.threshold.value = -18; comp.ratio.value = 3; comp.attack.value = 0.01; comp.release.value = 0.25;
  comp.connect(out);
  const tape = a.createBiquadFilter(); tape.type = 'lowpass'; tape.Q.value = 0.4;
  tape.connect(comp);
  const verb = a.createConvolver(); verb.buffer = impulse(a, 2.6, 2.4);
  const verbGain = a.createGain(); verbGain.gain.value = 0.32;
  verb.connect(verbGain); verbGain.connect(tape);
  // Vinyl crackle loop
  const crackle = a.createBufferSource(); crackle.buffer = crackleBuffer(a); crackle.loop = true;
  const cHp = a.createBiquadFilter(); cHp.type = 'highpass'; cHp.frequency.value = 1200;
  const cG = a.createGain(); cG.gain.value = 0.5;
  crackle.connect(cHp); cHp.connect(cG); cG.connect(comp); crackle.start();
  // Slow "wow" on the tape filter
  const lfo = a.createOscillator(); lfo.frequency.value = 0.12;
  const lfoG = a.createGain(); lfoG.gain.value = 250; lfo.connect(lfoG); lfoG.connect(tape.frequency); lfo.start();
  return { out, tape, verb, crackle, lfo, nodes: [comp, tape, verb, verbGain, crackle, cHp, cG, lfo, lfoG] };
}

/** Electric-piano note: sine + soft octave + bell partial, slow tremolo. */
function keys(a, t, note, dur, vel = 0.05) {
  const f = midi(note);
  const g = a.createGain(); g.connect(bus.tape); g.connect(bus.verb);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel, t + 0.012);
  g.gain.exponentialRampToValueAtTime(vel * 0.45, t + 0.35); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
  const trem = a.createOscillator(); trem.frequency.value = 4.2; const tg = a.createGain(); tg.gain.value = vel * 0.15;
  trem.connect(tg); tg.connect(g.gain);
  const parts = [[1, 1], [2, 0.18], [3.01, 0.05]];
  for (const [mul, amp] of parts) {
    const o = a.createOscillator(); o.type = 'sine'; o.frequency.value = f * mul;
    o.detune.value = (Math.random() - 0.5) * 8;
    const pg = a.createGain(); pg.gain.value = amp;
    if (mul > 2) { pg.gain.setValueAtTime(amp, t); pg.gain.exponentialRampToValueAtTime(0.0001, t + 0.25); }
    o.connect(pg); pg.connect(g); o.start(t); o.stop(t + dur + 0.05);
  }
  trem.start(t); trem.stop(t + dur + 0.05);
}

function bass(a, t, note, dur, vel = 0.16) {
  const o = a.createOscillator(); o.type = 'triangle'; o.frequency.value = midi(note);
  const s = a.createOscillator(); s.type = 'sine'; s.frequency.value = midi(note);
  const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420;
  const g = a.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel, t + 0.02);
  g.gain.exponentialRampToValueAtTime(vel * 0.5, t + dur * 0.6); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
  const sg = a.createGain(); sg.gain.value = 0.8;
  o.connect(lp); s.connect(sg); sg.connect(lp); lp.connect(g); g.connect(bus.tape);
  o.start(t); s.start(t); o.stop(t + dur + 0.05); s.stop(t + dur + 0.05);
}

function kick(a, t, vel = 0.5) {
  const o = a.createOscillator(); o.type = 'sine';
  o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
  const g = a.createGain(); g.gain.setValueAtTime(vel, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
  o.connect(g); g.connect(bus.tape); o.start(t); o.stop(t + 0.4);
}

function snare(a, t, vel = 0.22) {
  const n = noise(a, 0.25, 1, i => Math.exp(-i / (a.sampleRate * 0.05)));
  const bp = a.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1700; bp.Q.value = 0.7;
  const g = a.createGain(); g.gain.value = vel;
  n.connect(bp); bp.connect(g); g.connect(bus.tape); g.connect(bus.verb); n.start(t); n.stop(t + 0.25);
  const o = a.createOscillator(); o.type = 'triangle'; o.frequency.setValueAtTime(190, t); o.frequency.exponentialRampToValueAtTime(140, t + 0.08);
  const og = a.createGain(); og.gain.setValueAtTime(vel * 0.5, t); og.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
  o.connect(og); og.connect(bus.tape); o.start(t); o.stop(t + 0.12);
}

function hat(a, t, vel = 0.05, open = false) {
  const len = open ? 0.22 : 0.05;
  const n = noise(a, len, 1, i => Math.exp(-i / (a.sampleRate * (open ? 0.06 : 0.012))));
  const hp = a.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 7500;
  const g = a.createGain(); g.gain.value = vel;
  n.connect(hp); hp.connect(g); g.connect(bus.tape); n.start(t); n.stop(t + len);
}

function scheduleStep(a, t) {
  const bar = Math.floor(step / 16), s = step % 16;
  const chord = cfg.chords[bar % cfg.chords.length];
  const beatLen = 60 / cfg.bpm;
  const human = () => (Math.random() - 0.5) * 0.012;

  // Keys: chord on 1, a soft re-voice on the "and" of 2 or 3, sometimes rolled
  if (s === 0) chord.forEach((n, i) => keys(a, t + i * 0.018 + human(), n, beatLen * 3.6, 0.045));
  if (s === (bar % 2 ? 10 : 6) && Math.random() < 0.7) chord.slice(1).forEach((n, i) => keys(a, t + i * 0.012, n + 12 * (i === 2 ? 0 : 0), beatLen * 1.6, 0.025));

  // Bass: root on 1, fifth/octave pickup later in the bar
  let root = chord[0]; while (root < 36) root += 12; while (root > 47) root -= 12;
  if (s === 0) bass(a, t, root, beatLen * 1.6);
  if (s === 7 && Math.random() < 0.6) bass(a, t, root + 7, beatLen * 0.6, 0.1);
  if (s === 10) bass(a, t, root + (Math.random() < 0.5 ? 12 : 0), beatLen * 1.3, 0.13);

  // Drums (boom-bap): kick 1 + "and of 2", snare laid back on 2 and 4, swung hats
  const d = cfg.drums;
  if (s === 0 || s === 10 || (d !== 'soft' && s === 7 && Math.random() < 0.5) || (d === 'driving' && s === 8)) kick(a, t, s === 0 ? 0.55 : 0.42);
  if (s === 4 || s === 12) snare(a, t + 0.018, d === 'soft' ? 0.15 : 0.22);
  if (d !== 'soft' && s === 15 && Math.random() < 0.25) snare(a, t, 0.06);           // ghost
  if (s % 2 === 0 && (d !== 'soft' || s % 4 === 0)) hat(a, t + human(), (s % 4 === 0 ? 0.05 : 0.032) * (d === 'driving' ? 1.3 : 1));
  if (d === 'driving' && s % 2 === 1 && Math.random() < 0.35) hat(a, t, 0.02);
  if (s === 14 && bar % 2 === 1) hat(a, t, 0.03, true);

  // Melody: sparse chord tones an octave up, echoed by the reverb
  if (s % 4 === 2 && Math.random() < cfg.melody) {
    const pick = chord[1 + Math.floor(Math.random() * (chord.length - 1))] + 12;
    keys(a, t + human(), pick, beatLen * 1.4, 0.03);
  }
}

function pump() {
  if (!bus || !ctx) return;
  const a = ctx;
  const sixteenth = 60 / cfg.bpm / 4;
  while (nextTime < a.currentTime + 0.15) {
    const swingOffset = step % 2 === 1 ? sixteenth * (cfg.swing - 0.5) * 2 : 0;
    try { scheduleStep(a, nextTime + swingOffset); } catch { /* audio unavailable */ }
    nextTime += sixteenth;
    step++;
  }
}

export function startMusic(levelIndex = 0) {
  stopMusic();
  cfg = LEVEL_MUSIC[Math.min(levelIndex, LEVEL_MUSIC.length - 1)];
  if (!audio.music || !audio.sfx) return;
  try {
    const a = ac();
    bus = buildBus(a);
    bus.tape.frequency.value = cfg.mood === 'tense' ? 2600 : cfg.mood === 'dreamy' ? 1900 : 2300;
    bus.out.gain.setValueAtTime(0, a.currentTime);
    bus.out.gain.linearRampToValueAtTime(audio.volume, a.currentTime + 1.5);   // fade in
    step = 0; nextTime = a.currentTime + 0.1;
    audio.playing = true;
    pump(); tick = setInterval(pump, 25);
  } catch { /* audio unavailable */ }
}

export function stopMusic() {
  clearInterval(tick); tick = null;
  audio.playing = false;
  if (bus && ctx) {
    const b = bus; const t = ctx.currentTime;
    b.out.gain.cancelScheduledValues(t); b.out.gain.setValueAtTime(b.out.gain.value, t); b.out.gain.linearRampToValueAtTime(0, t + 0.4);
    bus = null;
    setTimeout(() => { try { b.crackle.stop(); b.lfo.stop(); b.out.disconnect(); } catch { /* gone */ } }, 1500);
  }
}

export function setVolume(v) {
  audio.volume = parseFloat(v);
  if (bus && ctx) bus.out.gain.setTargetAtTime(audio.volume, ctx.currentTime, 0.05);
  setVolumePref(audio.volume);
}
