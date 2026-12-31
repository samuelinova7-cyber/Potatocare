/**
 * Synthesized magical kawaii audio effects using Web Audio API.
 * Requires zero external audio assets and initializes safely on user interaction.
 */

let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;

  if (!sharedCtx) {
    sharedCtx = new AudioCtx();
  }
  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  options: {
    type?: OscillatorType;
    gain?: number;
    endFreq?: number;
    attack?: number;
  } = {}
) {
  const { type = 'sine', gain = 0.14, endFreq, attack = 0.012 } = options;
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const env = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
  }

  env.gain.setValueAtTime(0.0001, now);
  env.gain.linearRampToValueAtTime(gain, now + attack);
  env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(env);
  env.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.04);
}

/** Crystalline coin / potion chime (plim-plom!) */
export function playPotionChime(enabled = true) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  playTone(ctx, 659.25, 0, 0.22, { type: 'sine', gain: 0.14 }); // E5
  playTone(ctx, 830.61, 0.08, 0.24, { type: 'triangle', gain: 0.12 }); // G#5
  playTone(ctx, 987.77, 0.16, 0.28, { type: 'sine', gain: 0.14 }); // B5
  playTone(ctx, 1318.51, 0.24, 0.42, { type: 'sine', gain: 0.12 }); // E6 sparkle
  playTone(ctx, 1318.51, 0.24, 0.2, { type: 'triangle', gain: 0.06 });
}

/** Short cheerful Game Boy / Nintendo style Level Up fanfare */
export function playLevelUpFanfare(enabled = true) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const notes = [
    { f: 523.25, t: 0.0, d: 0.11 }, // C5
    { f: 659.25, t: 0.1, d: 0.11 }, // E5
    { f: 783.99, t: 0.2, d: 0.11 }, // G5
    { f: 1046.5, t: 0.31, d: 0.18 }, // C6
    { f: 783.99, t: 0.49, d: 0.12 }, // G5
    { f: 1046.5, t: 0.62, d: 0.45 }, // C6 held
  ];

  notes.forEach((n) => {
    playTone(ctx, n.f, n.t, n.d, { type: 'square', gain: 0.065, attack: 0.008 });
    playTone(ctx, n.f * 0.5, n.t, n.d, { type: 'triangle', gain: 0.09, attack: 0.008 });
  });
  // Twinkle overtone on final chord
  playTone(ctx, 1318.51, 0.62, 0.48, { type: 'sine', gain: 0.08 });
  playTone(ctx, 1567.98, 0.68, 0.42, { type: 'sine', gain: 0.07 });
}

/** Sparkling chime for completing every dose of the day */
export function playDayCompleteFanfare(enabled = true) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const arp = [587.33, 739.99, 880, 1174.66, 1479.98, 1760];
  arp.forEach((f, idx) => {
    playTone(ctx, f, idx * 0.065, 0.36, { type: 'sine', gain: 0.1 });
  });
}

/** Cute bouncy pop sound when petting Batatinha */
export function playPetPop(enabled = true) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  playTone(ctx, 360, 0, 0.11, {
    type: 'sine',
    gain: 0.15,
    endFreq: 760,
    attack: 0.006,
  });
  playTone(ctx, 720, 0.06, 0.09, {
    type: 'triangle',
    gain: 0.06,
    endFreq: 980,
    attack: 0.005,
  });
}

/** Cute synthesized kitten meow (pitchMultiplier differentiates each kitten) */
export function playMeow(enabled = true, pitchMultiplier = 1) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const env = ctx.createGain();

  osc.type = 'sawtooth';
  const base = 560 * pitchMultiplier;
  osc.frequency.setValueAtTime(base * 0.85, now);
  osc.frequency.exponentialRampToValueAtTime(base * 1.48, now + 0.085);
  osc.frequency.exponentialRampToValueAtTime(base * 1.18, now + 0.22);
  osc.frequency.exponentialRampToValueAtTime(base * 0.72, now + 0.36);

  filter.type = 'bandpass';
  filter.Q.setValueAtTime(3.2, now);
  filter.frequency.setValueAtTime(base * 1.5, now);
  filter.frequency.exponentialRampToValueAtTime(base * 2.1, now + 0.1);
  filter.frequency.exponentialRampToValueAtTime(base * 1.1, now + 0.36);

  env.gain.setValueAtTime(0.0001, now);
  env.gain.linearRampToValueAtTime(0.11, now + 0.035);
  env.gain.setValueAtTime(0.1, now + 0.16);
  env.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);

  osc.connect(filter);
  filter.connect(env);
  env.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.42);
}

/** Soft descending bloop when undoing a check */
export function playUndo(enabled = true) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  playTone(ctx, 480, 0, 0.14, { type: 'sine', gain: 0.1, endFreq: 310 });
}

/** Gentle UI click sparkle */
export function playSoftClick(enabled = true) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  playTone(ctx, 880, 0, 0.07, { type: 'sine', gain: 0.07, endFreq: 1020 });
}

/** Festive affectionate twinkle when Shepard cheers for Potato */
export function playShepardCheer(enabled = true) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  playTone(ctx, 783.99, 0, 0.14, { type: 'triangle', gain: 0.09 }); // G5
  playTone(ctx, 1046.5, 0.07, 0.18, { type: 'sine', gain: 0.11 }); // C6
  playTone(ctx, 1318.51, 0.14, 0.28, { type: 'sine', gain: 0.1 }); // E6
  playTone(ctx, 1567.98, 0.21, 0.34, { type: 'triangle', gain: 0.06 }); // G6
}

/** Short sweet ascending pop/kiss sound for Shepard's kiss on Potato */
export function playKissSound(enabled = true) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  // Cute mwah/pop swoop
  playTone(ctx, 320, 0, 0.11, {
    type: 'sine',
    gain: 0.14,
    endFreq: 980,
    attack: 0.008,
  });
  playTone(ctx, 640, 0.05, 0.09, {
    type: 'triangle',
    gain: 0.06,
    endFreq: 1280,
    attack: 0.006,
  });
  // Gentle sparkling overtone
  playTone(ctx, 1396.91, 0.11, 0.24, { type: 'sine', gain: 0.08 }); // F6
  playTone(ctx, 1760.0, 0.17, 0.32, { type: 'sine', gain: 0.07 }); // A6
}

/** Magical discovery chime when unlocking the Secret Stage (Level 1 -> Level 2) */
export function playSecretUnlockSound(enabled = true) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const seq = [523.25, 622.25, 783.99, 932.33, 1046.5, 1318.51, 1567.98];
  seq.forEach((freq, i) => {
    playTone(ctx, freq, i * 0.07, 0.42, { type: 'triangle', gain: 0.1 });
    playTone(ctx, freq * 1.5, i * 0.07 + 0.02, 0.24, { type: 'sine', gain: 0.045 });
  });
}

/** Cute sparkling water droplet splash when logging hydration */
export function playWaterSplash(enabled = true) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  playTone(ctx, 420, 0, 0.1, { type: 'sine', gain: 0.12, endFreq: 980, attack: 0.005 });
  playTone(ctx, 560, 0.06, 0.12, { type: 'sine', gain: 0.1, endFreq: 1220, attack: 0.006 });
  playTone(ctx, 1046.5, 0.12, 0.22, { type: 'triangle', gain: 0.05 });
}

/** Quick soft chime when catching a droplet in the secret mini-game */
export function playGameCatch(enabled = true) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  playTone(ctx, 740, 0, 0.09, { type: 'sine', gain: 0.09, endFreq: 1120, attack: 0.005 });
}

/** Gentle soft boop when hitting a sleepy cloud in the secret mini-game */
export function playGameBump(enabled = true) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  playTone(ctx, 290, 0, 0.16, { type: 'triangle', gain: 0.1, endFreq: 170, attack: 0.008 });
}

/** Warm acoustic guitar chord strum (cycles through sweet cozy chords!) */
let strumIndex = 0;
const GUITAR_CHORDS: number[][] = [
  [196.0, 246.94, 293.66, 392.0, 493.88], // Gmaj
  [164.81, 246.94, 293.66, 392.0, 493.88], // Em7
  [130.81, 196.0, 246.94, 329.63, 392.0], // Cmaj7
  [146.83, 220.0, 293.66, 369.99, 440.0], // D
];

export function playGuitarStrum(enabled = true) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const chord = GUITAR_CHORDS[strumIndex % GUITAR_CHORDS.length];
  strumIndex += 1;

  chord.forEach((freq, idx) => {
    const startOffset = idx * 0.042;
    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const body = ctx.createBiquadFilter();
    const env = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.004, now + 0.015);
    osc.frequency.exponentialRampToValueAtTime(freq, now + 0.1);

    body.type = 'lowpass';
    body.frequency.setValueAtTime(2200, now);
    body.frequency.exponentialRampToValueAtTime(640, now + 0.85);
    body.Q.setValueAtTime(1.1, now);

    const peak = 0.1 - idx * 0.008;
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peak, now + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 1.15);

    osc.connect(body);
    body.connect(env);
    env.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 1.22);
  });
}

/** Sparkling unboxing chime when Shepard hands over the guitar gift */
export function playGiftOpenSound(enabled = true) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
  notes.forEach((freq, i) => {
    playTone(ctx, freq, i * 0.055, 0.36, { type: 'sine', gain: 0.095 });
    playTone(ctx, freq * 0.5, i * 0.055, 0.25, { type: 'triangle', gain: 0.05 });
  });
  window.setTimeout(() => playGuitarStrum(enabled), 320);
}
