/**
 * Cozy music-box / kalimba lo-fi background music loop synthesized via Web Audio API.
 * Inspired by warm romantic major-7 / minor-7 chords (Just the Two of Us vibe).
 * Supports smooth 1.2s fade-in, smooth fade-out, and automatic audio ducking.
 */

const TARGET_VOLUME = 0.12;
const DUCK_VOLUME = 0.03;
const FADE_IN_SEC = 1.2;
const FADE_OUT_SEC = 0.45;
const STEP_MS = 380; // ~79 BPM gentle eighth-note sway

// Warm romantic chord progression (Hz): Dbmaj7 -> C7 -> Fm7 -> Eb7 -> Dbmaj7 -> C7 -> Fm9 -> Eb9
const CHORDS: { bass: number; keys: number[] }[] = [
  { bass: 138.59, keys: [277.18, 349.23, 415.3, 523.25] }, // Dbmaj7
  { bass: 130.81, keys: [261.63, 329.63, 392.0, 466.16] }, // C7
  { bass: 174.61, keys: [261.63, 311.13, 349.23, 415.3] }, // Fm7
  { bass: 155.56, keys: [233.08, 311.13, 349.23, 392.0] }, // Eb
  { bass: 138.59, keys: [277.18, 349.23, 415.3, 523.25] }, // Dbmaj7
  { bass: 130.81, keys: [261.63, 329.63, 392.0, 466.16] }, // C7
  { bass: 174.61, keys: [349.23, 415.3, 523.25, 622.25] }, // Fm7 high
  { bass: 174.61, keys: [311.13, 415.3, 523.25, 698.46] }, // Fm9 cozy shimmer
];

// Sweet twinkling music-box melody notes aligned with the 8 bars (4 beats each = 32 steps)
const MELODY_PATTERN: (number | null)[] = [
  // Bar 1 (Dbmaj7)
  698.46, null, 622.25, 523.25,
  // Bar 2 (C7)
  659.25, null, 587.33, 466.16,
  // Bar 3 (Fm7)
  622.25, null, 523.25, null,
  // Bar 4 (Eb)
  466.16, 523.25, 587.33, null,
  // Bar 5 (Dbmaj7)
  698.46, null, 830.61, 698.46,
  // Bar 6 (C7)
  659.25, null, 523.25, 587.33,
  // Bar 7 (Fm7)
  622.25, 523.25, 698.46, null,
  // Bar 8 (Fm9)
  783.99, null, 622.25, null,
];

class CozyMusicEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private timerId: number | null = null;
  private duckTimerId: number | null = null;
  private stepIndex = 0;
  private playing = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playKalimbaNote(freq: number, gainPeak: number, duration: number, type: OscillatorType = 'sine') {
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(gainPeak, now + 0.018);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(env);
    env.connect(master);

    osc.start(now);
    osc.stop(now + duration + 0.04);
  }

  private playMusicBoxPluck(freq: number, gainPeak: number, duration: number) {
    // Fundamental sine + gentle bell harmonic for authentic music-box / kalimba feel
    this.playKalimbaNote(freq, gainPeak, duration, 'sine');
    this.playKalimbaNote(freq * 2, gainPeak * 0.22, duration * 0.45, 'triangle');
  }

  private tick() {
    if (!this.playing || !this.ctx) return;

    const barIndex = Math.floor(this.stepIndex / 4) % CHORDS.length;
    const beatInBar = this.stepIndex % 4;
    const chord = CHORDS[barIndex];

    // Warm soft bass pulse on beat 0 and beat 2
    if (beatInBar === 0) {
      this.playKalimbaNote(chord.bass, 0.42, 1.55, 'sine');
      this.playKalimbaNote(chord.bass * 2, 0.14, 1.2, 'triangle');
    } else if (beatInBar === 2) {
      this.playKalimbaNote(chord.bass * 1.5, 0.2, 0.9, 'sine');
    }

    // Gentle arpeggiated kalimba chord
    const keyFreq = chord.keys[beatInBar % chord.keys.length];
    this.playKalimbaNote(keyFreq, 0.26, 0.95, 'sine');

    // Delicate music-box melody note
    const melFreq = MELODY_PATTERN[this.stepIndex % MELODY_PATTERN.length];
    if (melFreq) {
      this.playMusicBoxPluck(melFreq, 0.24, 1.05);
    }

    this.stepIndex = (this.stepIndex + 1) % MELODY_PATTERN.length;
  }

  public start() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    if (this.playing) return;
    this.playing = true;

    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
    this.masterGain.gain.linearRampToValueAtTime(TARGET_VOLUME, now + FADE_IN_SEC);

    this.tick();
    this.timerId = window.setInterval(() => this.tick(), STEP_MS);
  }

  public stop() {
    if (!this.playing) return;
    this.playing = false;

    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
    if (this.duckTimerId !== null) {
      window.clearTimeout(this.duckTimerId);
      this.duckTimerId = null;
    }

    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
      this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + FADE_OUT_SEC);
    }
  }

  /** Smoothly lowers music to 0.03 for durationMs so chimes/meows/kisses shine clearly */
  public duck(durationMs = 1200) {
    if (!this.playing || !this.ctx || !this.masterGain) return;

    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
    this.masterGain.gain.linearRampToValueAtTime(DUCK_VOLUME, now + 0.09);

    if (this.duckTimerId !== null) {
      window.clearTimeout(this.duckTimerId);
    }

    this.duckTimerId = window.setTimeout(() => {
      if (!this.playing || !this.ctx || !this.masterGain) return;
      const t = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(t);
      this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), t);
      this.masterGain.gain.linearRampToValueAtTime(TARGET_VOLUME, t + 0.45);
      this.duckTimerId = null;
    }, durationMs);
  }

  public isPlaying(): boolean {
    return this.playing;
  }
}

export const musicEngine = new CozyMusicEngine();
