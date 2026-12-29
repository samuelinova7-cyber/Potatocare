/**
 * Cozy music-box / kalimba lo-fi background music loop synthesized via Web Audio API.
 * Supports two modes:
 *  - 'cozy': warm gentle ~79 BPM background music (volume 0.12, smooth ducking)
 *  - 'lullaby': slow sleepy ~54 BPM (~0.68x tempo) with warm low-pass filter,
 *               very soft volume (0.072), and ultra-gentle ducking for bedtime.
 */
import type { MusicMode } from '../types';

const COZY_VOLUME = 0.12;
const LULLABY_VOLUME = 0.072;
const DUCK_VOLUME = 0.03;
const FADE_IN_SEC = 1.2;
const FADE_OUT_SEC = 0.55;
const COZY_STEP_MS = 380; // ~79 BPM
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
      this.filterNode.frequency.setValueAtTime(
        this.mode === 'lullaby' ? 620 : 2800,
        this.ctx.currentTime
      );
      this.filterNode.Q.setValueAtTime(0.7, this.ctx.currentTime);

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

  private getTargetVolume(): number {
    return this.mode === 'lullaby' ? LULLABY_VOLUME : COZY_VOLUME;
  }

  private getStepMs(): number {
    return this.mode === 'lullaby' ? LULLABY_STEP_MS : COZY_STEP_MS;
  }

  private applyFilterForMode(duration = 0.7) {
    if (!this.ctx || !this.filterNode) return;
    const now = this.ctx.currentTime;
    const freq = this.mode === 'lullaby' ? 620 : 2800;
    this.filterNode.frequency.cancelScheduledValues(now);
    this.filterNode.frequency.setValueAtTime(this.filterNode.frequency.value, now);
    this.filterNode.frequency.exponentialRampToValueAtTime(freq, now + duration);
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

  private playMusicBoxPluck(freq: number, gainPeak: number, duration: number) {
    this.playKalimbaNote(freq, gainPeak, duration, 'sine');
    if (this.mode === 'cozy') {
      this.playKalimbaNote(freq * 2, gainPeak * 0.22, duration * 0.45, 'triangle');
    }
  }

  private tick() {
    if (!this.playing || !this.ctx) return;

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
      this.playMusicBoxPluck(melFreq, this.mode === 'lullaby' ? 0.19 : 0.24, 1.05 * sustainScale);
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
      this.masterGain.gain.linearRampToValueAtTime(this.getTargetVolume(), now + 0.6);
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
    this.applyFilterForMode(0.8);

    if (this.playing) {
      this.restartTimer();
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
      this.masterGain.gain.linearRampToValueAtTime(this.getTargetVolume(), now + 0.65);
    }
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

  /** Smoothly lowers cozy music to 0.03; skips harsh ducking in lullaby bedtime mode */
  public duck(durationMs = 1200) {
    if (!this.playing || !this.ctx || !this.masterGain) return;
    if (this.mode === 'lullaby') return; // Gentle bedtime mode avoids sudden volume dips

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
