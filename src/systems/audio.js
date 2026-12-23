// Procedural audio — Web Audio API only, no sound files (same synth as v1).
import { LEVEL_MUSIC } from '../data/music.js';
import { getVolume, setVolumePref } from './save.js';

let ctx = null;
let musicGain = null;
let scheduler = null;
let beat = 0;
let startTime = 0;
let bpmBeat = 60 / 128;
let musicCfg = LEVEL_MUSIC[0];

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

// ── Music ────────────────────────────────────────────────────────────────────
function scheduleBeat() {
  try {
    const a = ac(); const lm = musicCfg;
    const now = startTime + beat * bpmBeat;
    const bar = Math.floor(beat / 16); const step = beat % 16;
    const out = musicGain;

    if (step % (lm.kickEvery || 4) === 0) {
      const [o, g] = osc(a, 'sine', 0, out);
      o.frequency.setValueAtTime(120, now); o.frequency.exponentialRampToValueAtTime(40, now + 0.15);
      g.gain.setValueAtTime(0.28, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      o.start(now); o.stop(now + 0.22);
    }
    {
      const src = noise(a, 0.05, 0.15); const hp = a.createBiquadFilter(); const g = a.createGain();
      hp.type = 'highpass'; hp.frequency.value = 8000;
      src.connect(hp); hp.connect(g); g.connect(out);
      g.gain.setValueAtTime(step % 4 === 2 ? 0.2 : 0.08, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
      src.start(now); src.stop(now + 0.06);
    }
    if (step % 2 === 0) {
      const [o, g] = osc(a, 'square', lm.bass[Math.floor(step / 2) % lm.bass.length] * (bar % 2 === 0 ? 1 : 1.5), out);
      const vol = lm.vibe === 'heavy' || lm.vibe === 'epic' ? 0.12 : lm.vibe === 'ambient' ? 0.05 : 0.08;
      g.gain.setValueAtTime(vol, now); g.gain.exponentialRampToValueAtTime(0.001, now + bpmBeat * 1.8);
      o.start(now); o.stop(now + bpmBeat * 2);
    }
    const melChance = lm.vibe === 'urgent' ? 0.7 : lm.vibe === 'ambient' || lm.vibe === 'mysterious' ? 0.2 : 0.35;
    if (step % 2 === 0 && Math.random() < melChance) {
      const type = lm.vibe === 'mysterious' || lm.vibe === 'deep' ? 'sine' : 'triangle';
      const idx = Math.min(Math.floor(Math.random() * 6) + 4, lm.scale.length - 1);
      const [o, g] = osc(a, type, lm.scale[idx] * (lm.vibe === 'urgent' || lm.vibe === 'epic' ? 2 : 1), out);
      const dur = bpmBeat * (Math.random() > 0.6 ? 1 : 0.5);
      g.gain.setValueAtTime(lm.vibe === 'epic' ? 0.10 : 0.06, now); g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      o.start(now); o.stop(now + dur + 0.01);
    }
    if (step === 0) {
      [261.63, 329.63, 392.0].forEach(f => {
        const [o, g] = osc(a, 'sine', f * (bar % 4 === 2 ? 1.189 : 1), out);
        g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(0.04, now + bpmBeat * 2); g.gain.linearRampToValueAtTime(0, now + bpmBeat * 8);
        o.start(now); o.stop(now + bpmBeat * 8 + 0.1);
      });
    }
    beat++;
    const nextIn = (startTime + beat * bpmBeat - a.currentTime) * 1000;
    scheduler = setTimeout(scheduleBeat, Math.max(0, nextIn - 50));
  } catch { /* audio unavailable */ }
}

export function startMusic(levelIndex = 0) {
  stopMusic();
  musicCfg = LEVEL_MUSIC[Math.min(levelIndex, LEVEL_MUSIC.length - 1)];
  if (!audio.music || !audio.sfx) return;
  try {
    const a = ac();
    if (!musicGain) { musicGain = a.createGain(); musicGain.connect(a.destination); }
    musicGain.gain.setValueAtTime(audio.volume, a.currentTime);
    bpmBeat = 60 / musicCfg.bpm;
    startTime = a.currentTime + 0.1;
    beat = 0;
    audio.playing = true;
    scheduleBeat();
  } catch { /* audio unavailable */ }
}

export function stopMusic() {
  clearTimeout(scheduler); scheduler = null;
  audio.playing = false;
  // Fade the bus instead of tracking every node; already-scheduled notes die quietly.
  if (musicGain && ctx) {
    const g = musicGain; const t = ctx.currentTime;
    g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + 0.05);
    musicGain = null;
    setTimeout(() => { try { g.disconnect(); } catch { /* gone */ } }, 3000);
  }
}

export function setVolume(v) {
  audio.volume = parseFloat(v);
  if (musicGain && ctx) musicGain.gain.setValueAtTime(audio.volume, ctx.currentTime);
  setVolumePref(audio.volume);
}
