// Per-chapter lo-fi settings for the procedural music engine (systems/audio.js).
//   bpm      tempo (lo-fi sits around 70–90)
//   chords   one chord per bar, MIDI note numbers, voiced around middle C
//   swing    0.5 = straight 16ths, ~0.6 = laid-back hip-hop swing
//   drums    'soft' | 'full' | 'driving'
//   melody   chance per beat of a sparse melody note (0–1)
//   mood     'warm' | 'dreamy' | 'tense' — sets filter brightness + reverb

const C = (...n) => n;
export const LEVEL_MUSIC = [
  // 1 Server Room — classic Fmaj7 → Em7 → Dm7 → Cmaj7
  { bpm: 78, swing: 0.6, drums: 'soft', melody: 0.18, mood: 'warm',
    chords: [C(53, 57, 60, 64), C(52, 55, 59, 62), C(50, 53, 57, 60), C(48, 52, 55, 59)] },
  // 2 K8s Cluster — ii–V–I–vi in Bb
  { bpm: 82, swing: 0.6, drums: 'full', melody: 0.22, mood: 'warm',
    chords: [C(48, 51, 55, 58), C(53, 57, 60, 63), C(46, 50, 53, 57), C(55, 58, 62, 65)] },
  // 3 Pipeline HQ — dreamy Ebmaj7 → Dm7 → Cm9 → Bbmaj7
  { bpm: 76, swing: 0.62, drums: 'soft', melody: 0.25, mood: 'dreamy',
    chords: [C(51, 55, 58, 62), C(50, 53, 57, 60), C(48, 51, 55, 62), C(46, 50, 53, 57)] },
  // 4 Cloud Ops — bright Gmaj9 → Em9 → Cmaj7 → D6
  { bpm: 84, swing: 0.58, drums: 'full', melody: 0.25, mood: 'warm',
    chords: [C(55, 59, 62, 69), C(52, 55, 59, 66), C(48, 52, 55, 59), C(50, 54, 57, 59)] },
  // 5 Infra Deep — deep Am9 → Fmaj7 → Dm9 → E7
  { bpm: 74, swing: 0.62, drums: 'soft', melody: 0.15, mood: 'dreamy',
    chords: [C(45, 52, 55, 59), C(53, 57, 60, 64), C(50, 53, 57, 64), C(52, 56, 59, 62)] },
  // 6 GitOps — Dmaj7 → Bm7 → Gmaj7 → A7sus
  { bpm: 86, swing: 0.58, drums: 'full', melody: 0.28, mood: 'warm',
    chords: [C(50, 54, 57, 61), C(47, 50, 54, 57), C(55, 59, 62, 66), C(57, 62, 64, 67)] },
  // 7 Observability — Cmaj9 → Am7 → Fmaj9 → G6
  { bpm: 80, swing: 0.6, drums: 'full', melody: 0.3, mood: 'dreamy',
    chords: [C(48, 52, 59, 62), C(45, 52, 55, 60), C(53, 57, 64, 67), C(55, 59, 62, 64)] },
  // 8 Databases — minor Cm7 → Abmaj7 → Fm9 → G7b9
  { bpm: 84, swing: 0.58, drums: 'full', melody: 0.22, mood: 'tense',
    chords: [C(48, 51, 55, 58), C(44, 48, 51, 55), C(53, 56, 60, 67), C(55, 59, 62, 68)] },
  // 9 Incident — tense Em9 → Cmaj7#11 → Am7 → B7
  { bpm: 90, swing: 0.55, drums: 'driving', melody: 0.3, mood: 'tense',
    chords: [C(52, 55, 59, 66), C(48, 52, 54, 59), C(45, 52, 55, 60), C(47, 51, 54, 57)] },
  // 10 Meltdown — dark Dm9 → Bbmaj7 → Gm7 → A7
  { bpm: 92, swing: 0.55, drums: 'driving', melody: 0.35, mood: 'tense',
    chords: [C(50, 53, 57, 64), C(46, 50, 53, 57), C(43, 50, 53, 58), C(45, 49, 52, 55)] },
];
