/**
 * Cozy music-box, acoustic guitar & bedtime lullaby background music engine
 * synthesized via Web Audio API.
 * Supports three modes:
 *  - 'cozy': warm gentle ~79 BPM music-box / kalimba loop
 *  - 'acoustic': soft fingerpicked acoustic guitar arpeggio (~75 BPM, warm wood filter)
 *  - 'lullaby': slow sleepy ~54 BPM (~0.68x tempo) with low-pass filter and no harsh ducking
 */
import type { MusicMode } from '../types';

const COZY_BASE_VOLUME = 0.14;
const ACOUSTIC_BASE_VOLUME = 0.15;
const LULLABY_BASE_VOLUME = 0.09;
const DUCK_RATIO = 0.25;
const FADE_IN_SEC = 1.2;
const FADE_OUT_SEC = 0.55;
const COZY_STEP_MS = 380; // ~79 BPM
const ACOUSTIC_STEP_MS = 400; // ~75 BPM relaxed acoustic strum/fingerpick
const LULLABY_STEP_MS = 560; // ~0.68x slower for bedtime lullaby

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

// Acoustic guitar sweet folk progression in G major (warm & inviting for a singer/guitarist!)
const ACOUSTIC_CHORDS: { bass: number; strings: number[] }[] = [
  { bass: 196.0, strings: [246.94, 293.66, 392.0, 493.88] }, // Gmaj
  { bass: 164.81, strings: [246.94, 293.66, 392.0, 493.88] }, // Em7
  { bass: 130.81, strings: [196.0, 246.94, 329.63, 392.0] }, // Cmaj7
  { bass: 146.83, strings: [220.0, 293.66, 369.99, 440.0] }, // D
  { bass: 196.0, strings: [246.94, 293.66, 392.0, 587.33] }, // Gadd9
  { bass: 164.81, strings: [246.94, 329.63, 392.0, 493.88] }, // Em
  { bass: 130.81, strings: [246.94, 293.66, 329.63, 493.88] }, // Cmaj9
  { bass: 146.83, strings: [220.0, 293.66, 369.99, 523.25] }, // D7 gentle resolve
];

const MELODY_PATTERN: (number | null)[] = [
  698.46, null, 622.25, 523.25,
  659.25, null, 587.33, 466.16,
  622.25, null, 523.25, null,
  466.16, 523.25, 587.33, null,
  698.46, null, 830.61, 698.46,
  659.25, null, 523.25, 587.33,
  622.25, 523.25, 698.46, null,
  783.99, null, 622.25, null,
];

class CozyMusicEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private filterNode: BiquadFilterNode | null = null;
  private timerId: number | null = null;
  private duckTimerId: number | null = null;
  private stepIndex = 0;
  private playing = false;
  private mode: MusicMode = 'cozy';
  private volumeMultiplier = 0.78;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.filterNode = this.ctx.createBiquadFilter();
      this.filterNode.type = 'lowpass';
      this.filterNode.frequency.setValueAtTime(this.getFilterFreq(), this.ctx.currentTime);
      this.filterNode.Q.setValueAtTime(0.75, this.ctx.currentTime);

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);

      this.filterNode.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private getFilterFreq(): number {
    if (this.mode === 'lullaby') return 620;
    if (this.mode === 'acoustic') return 1850;
    return 2800;
  }

  private getTargetVolume(): number {
    const base =
      this.mode === 'lullaby'
        ? LULLABY_BASE_VOLUME
        : this.mode === 'acoustic'
          ? ACOUSTIC_BASE_VOLUME
          : COZY_BASE_VOLUME;
    return Math.max(0.0001, base * this.volumeMultiplier);
  }

  private getStepMs(): number {
    if (this.mode === 'lullaby') return LULLABY_STEP_MS;
    if (this.mode === 'acoustic') return ACOUSTIC_STEP_MS;
    return COZY_STEP_MS;
  }

  private applyFilterForMode(duration = 0.7) {
    if (!this.ctx || !this.filterNode) return;
    const now = this.ctx.currentTime;
    this.filterNode.frequency.cancelScheduledValues(now);
    this.filterNode.frequency.setValueAtTime(
      Math.max(100, this.filterNode.frequency.value),
      now
    );
    this.filterNode.frequency.exponentialRampToValueAtTime(this.getFilterFreq(), now + duration);
  }

  private playKalimbaNote(
    freq: number,
    gainPeak: number,
    duration: number,
    type: OscillatorType = 'sine'
  ) {
    const ctx = this.ctx;
    const dest = this.filterNode;
    if (!ctx || !dest) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    const attack = this.mode === 'lullaby' ? 0.06 : 0.018;
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(gainPeak, now + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(env);
    env.connect(dest);

    osc.start(now);
    osc.stop(now + duration + 0.06);
  }

  private playAcousticPluck(
    freq: number,
    gainPeak: number,
    duration: number,
    startOffset = 0
  ) {
    const ctx = this.ctx;
    const dest = this.filterNode;
    if (!ctx || !dest) return;

    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const stringFilter = ctx.createBiquadFilter();
    const env = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.003, now + 0.012);
    osc.frequency.exponentialRampToValueAtTime(freq, now + 0.08);

    overtone.type = 'sine';
    overtone.frequency.setValueAtTime(freq * 2, now);

    stringFilter.type = 'lowpass';
    stringFilter.frequency.setValueAtTime(2100, now);
    stringFilter.frequency.exponentialRampToValueAtTime(520, now + duration * 0.85);
    stringFilter.Q.setValueAtTime(0.9, now);

    const overtoneGain = ctx.createGain();
    overtoneGain.gain.setValueAtTime(0.22, now);
    overtoneGain.gain.exponentialRampToValueAtTime(0.01, now + duration * 0.5);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(gainPeak, now + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(stringFilter);
    overtone.connect(overtoneGain);
    overtoneGain.connect(stringFilter);
    stringFilter.connect(env);
    env.connect(dest);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + duration + 0.06);
    overtone.stop(now + duration + 0.06);
  }

  private playMusicBoxPluck(freq: number, gainPeak: number, duration: number) {
    this.playKalimbaNote(freq, gainPeak, duration, 'sine');
    if (this.mode === 'cozy') {
      this.playKalimbaNote(freq * 2, gainPeak * 0.22, duration * 0.45, 'triangle');
    }
  }

  private tick() {
    if (!this.playing || !this.ctx) return;

    if (this.mode === 'acoustic') {
      const barIndex = Math.floor(this.stepIndex / 4) % ACOUSTIC_CHORDS.length;
      const beatInBar = this.stepIndex % 4;
      const chord = ACOUSTIC_CHORDS[barIndex];

      // Fingerpicked folk pattern: warm soft strum on beat 0, delicate arpeggio on beats 1-3
      if (beatInBar === 0) {
        this.playAcousticPluck(chord.bass, 0.36, 1.55, 0);
        this.playAcousticPluck(chord.strings[0], 0.16, 1.15, 0.032);
        this.playAcousticPluck(chord.strings[2], 0.18, 1.25, 0.064);
      } else if (beatInBar === 1) {
        this.playAcousticPluck(chord.strings[1], 0.22, 0.95, 0);
      } else if (beatInBar === 2) {
        this.playAcousticPluck(chord.bass * 1.5, 0.16, 1.0, 0);
        this.playAcousticPluck(chord.strings[3], 0.24, 1.15, 0.028);
      } else {
        this.playAcousticPluck(chord.strings[2], 0.18, 0.85, 0);
        if (barIndex % 2 === 1) {
          this.playAcousticPluck(chord.strings[1], 0.12, 0.65, 0.19);
        }
      }

      this.stepIndex = (this.stepIndex + 1) % (ACOUSTIC_CHORDS.length * 4);
      return;
    }

    const barIndex = Math.floor(this.stepIndex / 4) % CHORDS.length;
    const beatInBar = this.stepIndex % 4;
    const chord = CHORDS[barIndex];
    const sustainScale = this.mode === 'lullaby' ? 1.55 : 1;

    if (beatInBar === 0) {
      this.playKalimbaNote(chord.bass, 0.42, 1.55 * sustainScale, 'sine');
      if (this.mode === 'cozy') {
        this.playKalimbaNote(chord.bass * 2, 0.14, 1.2, 'triangle');
      }
    } else if (beatInBar === 2) {
      this.playKalimbaNote(chord.bass * 1.5, 0.2, 0.9 * sustainScale, 'sine');
    }

    const keyFreq = chord.keys[beatInBar % chord.keys.length];
    this.playKalimbaNote(keyFreq, 0.24, 0.95 * sustainScale, 'sine');

    const melFreq = MELODY_PATTERN[this.stepIndex % MELODY_PATTERN.length];
    if (melFreq) {
      this.playMusicBoxPluck(
        melFreq,
        this.mode === 'lullaby' ? 0.19 : 0.24,
        1.05 * sustainScale
      );
    }

    this.stepIndex = (this.stepIndex + 1) % MELODY_PATTERN.length;
  }

  public start(mode?: MusicMode) {
    if (mode) this.mode = mode;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    this.applyFilterForMode(0.5);

    if (this.playing) {
      this.restartTimer();
      const now = ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
      this.masterGain.gain.linearRampToValueAtTime(this.getTargetVolume(), now + 0.55);
      return;
    }

    this.playing = true;
    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
    this.masterGain.gain.linearRampToValueAtTime(this.getTargetVolume(), now + FADE_IN_SEC);

    this.tick();
    this.restartTimer();
  }

  public setMode(mode: MusicMode) {
    this.mode = mode;
    if (!this.ctx || !this.masterGain) return;
    this.applyFilterForMode(0.75);

    if (this.playing) {
      this.restartTimer();
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
      this.masterGain.gain.linearRampToValueAtTime(this.getTargetVolume(), now + 0.6);
    }
  }

  public setVolume(multiplier: number) {
    this.volumeMultiplier = Math.min(1, Math.max(0.05, multiplier));
    if (!this.playing || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
    this.masterGain.gain.linearRampToValueAtTime(this.getTargetVolume(), now + 0.14);
  }

  public getVolume(): number {
    return this.volumeMultiplier;
  }

  private restartTimer() {
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
    }
    this.timerId = window.setInterval(() => this.tick(), this.getStepMs());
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

  /** Smoothly lowers music during SFX; skips sudden dips in lullaby bedtime mode */
  public duck(durationMs = 1200) {
    if (!this.playing || !this.ctx || !this.masterGain) return;
    if (this.mode === 'lullaby') return;

    const now = this.ctx.currentTime;
    const duckVol = Math.max(0.0001, this.getTargetVolume() * DUCK_RATIO);
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
    this.masterGain.gain.linearRampToValueAtTime(duckVol, now + 0.09);

    if (this.duckTimerId !== null) {
      window.clearTimeout(this.duckTimerId);
    }

    this.duckTimerId = window.setTimeout(() => {
      if (!this.playing || !this.ctx || !this.masterGain) return;
      const t = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(t);
      this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), t);
      this.masterGain.gain.linearRampToValueAtTime(this.getTargetVolume(), t + 0.45);
      this.duckTimerId = null;
    }, durationMs);
  }

  public isPlaying(): boolean {
    return this.playing;
  }

  public getMode(): MusicMode {
    return this.mode;
  }
}

export const musicEngine = new CozyMusicEngine();
