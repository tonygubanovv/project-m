/**
 * Sweet, tender major-key classical piano/celesta synthesizer + progressive heartbeat.
 */
class AmbientMusicPlayer {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private timerId: number | null = null;
  private isPlaying = false;
  private step = 0;
  private beatListeners = new Set<() => void>();

  // Sweet, warm major-7th progression (Cmaj7 -> Fmaj7 -> Am7 -> G6)
  private readonly phrases: { melody: number; harmony?: number; bass?: number; dur: number }[] = [
    { melody: 523.25, harmony: 392.0, bass: 130.81, dur: 3.4 }, // C5 + G4 + C3
    { melody: 659.25, dur: 2.6 },                               // E5
    { melody: 587.33, dur: 2.6 },                               // D5
    { melody: 493.88, harmony: 392.0, dur: 3.0 },               // B4 + G4

    { melody: 440.0, harmony: 349.23, bass: 174.61, dur: 3.4 }, // A4 + F4 + F3
    { melody: 523.25, dur: 2.6 },                               // C5
    { melody: 659.25, dur: 2.8 },                               // E5
    { melody: 587.33, dur: 3.0 },                               // D5

    { melody: 523.25, harmony: 440.0, bass: 220.0, dur: 3.4 },  // C5 + A4 + A3
    { melody: 659.25, dur: 2.6 },                               // E5
    { melody: 783.99, dur: 3.2 },                               // G5
    { melody: 659.25, dur: 2.8 },                               // E5

    { melody: 587.33, harmony: 493.88, bass: 196.0, dur: 3.4 }, // D5 + B4 + G3
    { melody: 523.25, dur: 2.6 },                               // C5
    { melody: 493.88, dur: 2.8 },                               // B4
    { melody: 392.0, dur: 3.2 },                                // G4
  ];

  private ensureContext(): AudioContext | null {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      if (!this.ctx) {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.8;
        this.masterGain.connect(this.ctx.destination);
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  start() {
    if (this.isPlaying) return;
    if (!this.ensureContext()) return;
    this.isPlaying = true;
    this.playNext();
    this.timerId = window.setInterval(() => this.playNext(), 780);
  }

  stop() {
    this.isPlaying = false;
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  toggle(): boolean {
    if (this.isPlaying) {
      this.stop();
    } else {
      this.start();
    }
    return this.isPlaying;
  }

  vibrateTap() {
    try {
      navigator.vibrate?.(10);
    } catch {
      // Ignore
    }
  }

  /**
   * Progressive heartbeat intensity (1 = barely-there, 5 = warm full heartbeat).
   */
  vibrateHeartbeat(intensity: 1 | 2 | 3 | 4 | 5 = 5) {
    try {
      const patterns: Record<number, number | number[]> = {
        1: 12,
        2: [16, 95, 20],
        3: [24, 95, 30],
        4: [34, 100, 44],
        5: [48, 108, 68],
      };
      navigator.vibrate?.(patterns[intensity]);
    } catch {
      // Ignore
    }
  }

  onBeat(cb: () => void): () => void {
    this.beatListeners.add(cb);
    return () => {
      this.beatListeners.delete(cb);
    };
  }

  playCelebrationChord() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [261.63, 329.63, 392.0, 523.25, 659.25, 783.99].forEach((freq, i) => {
      this.triggerSoftTone(freq, now + i * 0.1, 3.8, 0.026);
    });
  }

  private playNext() {
    const ctx = this.ctx;
    if (!ctx || !this.isPlaying) return;
    const item = this.phrases[this.step % this.phrases.length];
    const now = ctx.currentTime;

    this.triggerSoftTone(item.melody, now, item.dur, 0.028);
    if (item.harmony) {
      this.triggerSoftTone(item.harmony, now + 0.05, item.dur * 1.1, 0.016);
    }
    if (item.bass) {
      this.triggerSoftTone(item.bass, now, 4.2, 0.02);
    }

    if (this.step % 2 === 0) {
      this.beatListeners.forEach((cb) => cb());
    }
    this.step += 1;
  }

  private triggerSoftTone(freq: number, startTime: number, duration: number, peakGain: number) {
    if (!this.ctx || !this.masterGain) return;
    const ctx = this.ctx;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1150, startTime);
    filter.frequency.exponentialRampToValueAtTime(360, startTime + duration);

    const oscA = ctx.createOscillator();
    oscA.type = 'sine';
    oscA.frequency.setValueAtTime(freq, startTime);

    const oscB = ctx.createOscillator();
    oscB.type = 'sine';
    oscB.frequency.setValueAtTime(freq * 1.002, startTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.14);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    oscA.connect(gain);
    oscB.connect(gain);
    gain.connect(filter);
    filter.connect(this.masterGain);

    oscA.start(startTime);
    oscB.start(startTime);
    oscA.stop(startTime + duration + 0.15);
    oscB.stop(startTime + duration + 0.15);
  }
}

export const ambientMusic = new AmbientMusicPlayer();
