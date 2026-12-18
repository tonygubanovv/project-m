/**
 * Classical nocturne-inspired Web Audio piano & subtle heartbeat/tactile synthesizer.
 * Works cleanly on iPhone Safari after the first user tap.
 */
class AmbientMusicPlayer {
  private ctx: AudioContext | null = null;
  private timerId: number | null = null;
  private isPlaying = false;
  private step = 0;

  // Expressive classical arpeggio in D-flat / C major nocturne style (bass + melody)
  private readonly sequence: { freq: number; dur: number; gain: number; bass?: number }[] = [
    { freq: 329.63, dur: 2.8, gain: 0.032, bass: 130.81 }, // E4 + C3
    { freq: 392.0, dur: 2.2, gain: 0.026 },                 // G4
    { freq: 493.88, dur: 2.6, gain: 0.03 },                 // B4
    { freq: 523.25, dur: 3.0, gain: 0.034 },                // C5
    { freq: 493.88, dur: 2.2, gain: 0.026 },                // B4
    { freq: 392.0, dur: 2.4, gain: 0.024 },                 // G4

    { freq: 329.63, dur: 2.8, gain: 0.032, bass: 110.0 },  // E4 + A2
    { freq: 392.0, dur: 2.2, gain: 0.026 },                 // G4
    { freq: 440.0, dur: 2.6, gain: 0.03 },                  // A4
    { freq: 523.25, dur: 3.0, gain: 0.034 },                // C5
    { freq: 440.0, dur: 2.2, gain: 0.026 },                 // A4
    { freq: 392.0, dur: 2.4, gain: 0.024 },                 // G4

    { freq: 293.66, dur: 2.8, gain: 0.032, bass: 87.31 },  // D4 + F2
    { freq: 349.23, dur: 2.2, gain: 0.026 },                // F4
    { freq: 440.0, dur: 2.6, gain: 0.03 },                  // A4
    { freq: 493.88, dur: 3.0, gain: 0.034 },                // B4
    { freq: 440.0, dur: 2.2, gain: 0.026 },                 // A4
    { freq: 349.23, dur: 2.4, gain: 0.024 },                // F4

    { freq: 293.66, dur: 2.8, gain: 0.032, bass: 98.0 },   // D4 + G2
    { freq: 392.0, dur: 2.2, gain: 0.026 },                 // G4
    { freq: 493.88, dur: 2.6, gain: 0.03 },                 // B4
    { freq: 587.33, dur: 3.2, gain: 0.036 },                // D5
    { freq: 493.88, dur: 2.4, gain: 0.026 },                // B4
    { freq: 392.0, dur: 2.4, gain: 0.024 },                 // G4
  ];

  private ensureContext(): AudioContext | null {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      if (!this.ctx) {
        this.ctx = new AudioCtx();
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
    this.timerId = window.setInterval(() => this.playNext(), 640);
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
   * Subtle tactile key-click sound + vibration for every button tap.
   */
  playTap() {
    try {
      navigator.vibrate?.(10);
    } catch {
      // Ignore
    }
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.035);
    gain.gain.setValueAtTime(0.018, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.045);
  }

  /**
   * Realistic two-beat "lub-dub" heartbeat thump + vibration.
   */
  playHeartbeat() {
    try {
      navigator.vibrate?.([45, 95, 65]);
    } catch {
      // Ignore
    }
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const thump = (offset: number, startHz: number, peak: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(startHz, now + offset);
      osc.frequency.exponentialRampToValueAtTime(34, now + offset + 0.14);
      gain.gain.setValueAtTime(0.0001, now + offset);
      gain.gain.exponentialRampToValueAtTime(peak, now + offset + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.2);
    };

    thump(0, 72, 0.14);
    thump(0.22, 62, 0.1);
  }

  playCelebrationChord() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [261.63, 329.63, 392.0, 523.25, 659.25, 783.99].forEach((freq, i) => {
      this.triggerPianoNote(freq, now + i * 0.075, 3.4, 0.036);
    });
  }

  private playNext() {
    const ctx = this.ctx;
    if (!ctx || !this.isPlaying) return;
    const item = this.sequence[this.step % this.sequence.length];
    const now = ctx.currentTime;
    this.triggerPianoNote(item.freq, now, item.dur, item.gain);
    if (item.bass) {
      this.triggerPianoNote(item.bass, now, 3.8, 0.026);
    }
    this.step += 1;
  }

  private triggerPianoNote(freq: number, startTime: number, duration: number, peakGain: number) {
    if (!this.ctx) return;
    const ctx = this.ctx;

    // Warm piano voice: fundamental + soft 2nd harmonic through a gentle lowpass filter
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, startTime);
    filter.frequency.exponentialRampToValueAtTime(420, startTime + duration);

    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, startTime);

    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, startTime);

    const gain1 = ctx.createGain();
    gain1.gain.setValueAtTime(0.0001, startTime);
    gain1.gain.linearRampToValueAtTime(peakGain, startTime + 0.035);
    gain1.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    const gain2 = ctx.createGain();
    gain2.gain.setValueAtTime(0.0001, startTime);
    gain2.gain.linearRampToValueAtTime(peakGain * 0.16, startTime + 0.02);
    gain2.gain.exponentialRampToValueAtTime(0.0001, startTime + duration * 0.45);

    osc1.connect(gain1);
    osc2.connect(gain2);
    gain1.connect(filter);
    gain2.connect(filter);
    filter.connect(ctx.destination);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + duration + 0.1);
    osc2.stop(startTime + duration + 0.1);
  }
}

export const ambientMusic = new AmbientMusicPlayer();
