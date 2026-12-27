/**
 * Lightweight Web Audio API 8-bit chiptune synthesizer.
 * Zero external audio assets required.
 */

type OscType = OscillatorType;

class RetroSoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  constructor() {
    try {
      const saved = window.localStorage.getItem('pca_quest_muted');
      if (saved === 'true') {
        this.muted = true;
      }
    } catch {
      // Ignore storage access errors
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(value: boolean): void {
    this.muted = value;
    try {
      window.localStorage.setItem('pca_quest_muted', value ? 'true' : 'false');
    } catch {
      // Ignore storage access errors
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    if (!this.muted) {
      this.playTick();
    }
    return this.muted;
  }

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscType = 'square',
    volume = 0.06,
    delay = 0,
    slideTo?: number
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playFootstep(): void {
    const jitter = Math.random() * 25;
    this.playTone(135 + jitter, 0.038, 'triangle', 0.03, 0, 75);
  }

  public playTick(): void {
    this.playTone(587.33, 0.05, 'square', 0.04);
  }

  public playLockedGate(): void {
    this.playTone(130, 0.09, 'sawtooth', 0.065, 0, 82);
    this.playTone(95, 0.14, 'square', 0.05, 0.08, 62);
  }

  public playCorrect(): void {
    // Crisp 8-bit rising arpeggio (C5 - E5 - G5 - C6)
    this.playTone(523.25, 0.08, 'square', 0.05, 0);
    this.playTone(659.25, 0.08, 'square', 0.05, 0.07);
    this.playTone(783.99, 0.09, 'square', 0.055, 0.14);
    this.playTone(1046.5, 0.18, 'square', 0.06, 0.21);
  }

  public playWrong(): void {
    // Classic descending retro buzz
    this.playTone(220, 0.14, 'sawtooth', 0.055, 0, 175);
    this.playTone(165, 0.22, 'sawtooth', 0.055, 0.12, 110);
  }

  public playStageClear(): void {
    // Victory fanfare (G4-C5-E5-G5 ... E5-G5-C6)
    const notes: Array<[number, number, number]> = [
      [392.0, 0.0, 0.09],
      [523.25, 0.09, 0.09],
      [659.25, 0.18, 0.09],
      [783.99, 0.27, 0.22],
      [659.25, 0.51, 0.1],
      [783.99, 0.61, 0.1],
      [1046.5, 0.71, 0.42],
    ];
    for (const [freq, delay, dur] of notes) {
      this.playTone(freq, dur, 'square', 0.055, delay);
      this.playTone(freq / 2, dur, 'triangle', 0.035, delay);
    }
  }

  public playStageFail(): void {
    const notes: Array<[number, number, number]> = [
      [311.13, 0.0, 0.16],
      [277.18, 0.16, 0.16],
      [246.94, 0.32, 0.16],
      [207.65, 0.48, 0.38],
    ];
    for (const [freq, delay, dur] of notes) {
      this.playTone(freq, dur, 'triangle', 0.06, delay);
    }
  }

  public playDialogOpen(): void {
    this.playTone(392, 0.05, 'square', 0.04, 0);
    this.playTone(587.33, 0.07, 'square', 0.045, 0.05);
  }
}

export const sound = new RetroSoundEngine();
