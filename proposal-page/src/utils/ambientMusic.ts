/**
 * Lush, warm classical-inspired piano & string pad synthesizer (no harsh beeps/clicks).
 * Heartbeat uses pure device vibration + visual pulse.
 */
class AmbientMusicPlayer {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private timerId: number | null = null;
  private isPlaying = false;
  private step = 0;
  private beatListeners = new Set<() => void>();

  // Expressive Ludovico Einaudi / Chopin-inspired romantic progression (Am -> F -> C -> G)
  private readonly phrases: { melody: number; harmony?: number; bass?: number; dur: number }[] = [
    { melody: 440.0, harmony: 329.63, bass: 110.0, dur: 3.4 }, // A4 + E4 + A2
    { melody: 523.25, dur: 2.6 },                              // C5
    { melody: 493.88, dur: 2.6 },                              // B4
    { melody: 392.0, harmony: 329.63, dur: 3.0 },              // G4 + E4

    { melody: 349.23, harmony: 261.63, bass: 87.31, dur: 3.4 }, // F4 + C4 + F2
    { melody: 440.0, dur: 2.6 },                              // A4
    { melody: 523.25, dur: 2.8 },                              // C5
    { melody: 493.88, dur: 3.0 },                              // B4

    { melody: 523.25, harmony: 392.0, bass: 130.81, dur: 3.4 }, // C5 + G4 + C3
    { melody: 587.33, dur: 2.6 },                               // D5
    { melody: 659.25, dur: 3.2 },                               // E5
    { melody: 523.25, dur: 2.8 },                               // C5

    { melody: 493.88, harmony: 392.0, bass: 98.0, dur: 3.4 },  // B4 + G4 + G2
    { melody: 440.0, dur: 2.6 },                               // A4
    { melody: 392.0, dur: 3.0 },                               // G4
    { melody: 329.63, dur: 3.2 },                              // E4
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
        this.masterGain.gain.value = 0.85;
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

  /**
   * Pure physical haptic pulse (no artificial sound effects).
   */
  vibrateTap() {
    try {
      navigator.vibrate?.(12);
    } catch {
      // Ignore
    }
  }

  vibrateHeartbeat() {
    try {
      navigator.vibrate?.([55, 110, 80]);
    } catch {
      // Ignore
    }
  }

  playCelebrationChord() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [261.63, 329.63, 392.0, 523.25, 659.25].forEach((freq, i) => {
      this.triggerSoftTone(freq, now + i * 0.11, 3.8, 0.028);
    });
  }

  onBeat(cb: () => void): () => void {
    this.beatListeners.add(cb);
    return () => {
      this.beatListeners.delete(cb);
    };
  }

  private playNext() {
    const ctx = this.ctx;
    if (!ctx || !this.isPlaying) return;
    const item = this.phrases[this.step % this.phrases.length];
    const now = ctx.currentTime;

    this.triggerSoftTone(item.melody, now, item.dur, 0.032);
    if (item.harmony) {
      this.triggerSoftTone(item.harmony, now + 0.06, item.dur * 1.1, 0.018);
    }
    if (item.bass) {
      this.triggerSoftTone(item.bass, now, 4.4, 0.024);
    }
    // Emit rhythmic beat every 2nd note (~1.56s, matching resting heartbeat)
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
    filter.frequency.setValueAtTime(920, startTime);
    filter.frequency.exponentialRampToValueAtTime(320, startTime + duration);

    // Subtle chorus detune for warm string/piano richness
    const oscA = ctx.createOscillator();
    oscA.type = 'sine';
    oscA.frequency.setValueAtTime(freq, startTime);

    const oscB = ctx.createOscillator();
    oscB.type = 'sine';
    oscB.frequency.setValueAtTime(freq * 1.0025, startTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.18);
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
