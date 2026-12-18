/**
 * Expressive classical waltz/nocturne Web Audio synthesizer + realistic "lub-dub" heartbeat.
 */
class AmbientMusicPlayer {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicTimerId: number | null = null;
  private heartTimerId: number | null = null;
  private isPlaying = false;
  private step = 0;

  // Expressive 3/4 romantic waltz-nocturne (Fmaj7 -> Em7 -> Dm9 -> Cmaj7 -> G7sus4 -> C)
  private readonly score: { melody: number; harmony?: number; bass?: number; dur: number }[] = [
    // Phrase 1 (Fmaj7)
    { melody: 523.25, harmony: 349.23, bass: 174.61, dur: 2.8 }, // C5
    { melody: 587.33, harmony: 440.0, dur: 2.2 },                // D5
    { melody: 659.25, dur: 2.8 },                                // E5
    // Phrase 2 (Em7)
    { melody: 783.99, harmony: 493.88, bass: 164.81, dur: 3.0 }, // G5
    { melody: 659.25, harmony: 392.0, dur: 2.2 },                // E5
    { melody: 587.33, dur: 2.4 },                                // D5
    // Phrase 3 (Dm9)
    { melody: 523.25, harmony: 349.23, bass: 146.83, dur: 2.8 }, // C5
    { melody: 440.0, harmony: 329.63, dur: 2.2 },                // A4
    { melody: 493.88, dur: 2.4 },                                // B4
    // Phrase 4 (Cmaj7)
    { melody: 523.25, harmony: 392.0, bass: 130.81, dur: 3.4 },  // C5
    { melody: 659.25, dur: 2.4 },                                // E5
    { melody: 523.25, dur: 2.6 },                                // C5
    // Phrase 5 (Am9 -> G6)
    { melody: 880.0, harmony: 523.25, bass: 220.0, dur: 3.0 },   // A5
    { melody: 783.99, harmony: 493.88, dur: 2.4 },               // G5
    { melody: 659.25, dur: 2.4 },                                // E5
    { melody: 587.33, harmony: 392.0, bass: 196.0, dur: 3.4 },   // D5
    { melody: 493.88, dur: 2.4 },                                // B4
    { melody: 440.0, dur: 2.8 },                                 // A4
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
        this.masterGain.gain.value = 0.82;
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
    this.musicTimerId = window.setInterval(() => this.playNext(), 660);
  }

  stop() {
    this.isPlaying = false;
    if (this.musicTimerId !== null) {
      window.clearInterval(this.musicTimerId);
      this.musicTimerId = null;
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
   * Starts a realistic independent "lub-dub" heartbeat (~65 BPM, 920ms period).
   * Intensity scales gently from 1 (barely audible/felt) to 5 (warm climax).
   */
  startHeartbeat(intensity: 1 | 2 | 3 | 4 | 5, onBeat?: () => void) {
    this.stopHeartbeat();
    const fire = () => {
      onBeat?.();
      this.triggerLubDub(intensity);
    };
    fire();
    this.heartTimerId = window.setInterval(fire, 940);
  }

  stopHeartbeat() {
    if (this.heartTimerId !== null) {
      window.clearInterval(this.heartTimerId);
      this.heartTimerId = null;
    }
  }

  private triggerLubDub(intensity: 1 | 2 | 3 | 4 | 5) {
    // Device vibration (Android / supported devices)
    try {
      const vibMap: Record<number, number[]> = {
        1: [14, 115, 10],
        2: [20, 115, 14],
        3: [28, 115, 20],
        4: [38, 115, 26],
        5: [50, 115, 34],
      };
      navigator.vibrate?.(vibMap[intensity]);
    } catch {
      // Ignore
    }

    // Muffled sub-bass acoustic "lub-dub" (audible gently on iPhone too, never harsh)
    const ctx = this.ctx;
    if (!ctx || !this.masterGain || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const gainScale = 0.025 + intensity * 0.018;

    const beat = (offset: number, startHz: number, endHz: number, peak: number) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(startHz, now + offset);
      osc.frequency.exponentialRampToValueAtTime(endHz, now + offset + 0.11);
      g.gain.setValueAtTime(0.0001, now + offset);
      g.gain.linearRampToValueAtTime(peak, now + offset + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.14);
      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(now + offset);
      osc.stop(now + offset + 0.16);
    };

    beat(0, 62, 34, gainScale);
    beat(0.14, 52, 30, gainScale * 0.68);
  }

  playCelebrationChord() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [261.63, 329.63, 392.0, 523.25, 659.25, 783.99].forEach((freq, i) => {
      this.triggerNote(freq, now + i * 0.09, 3.8, 0.028);
    });
  }

  private playNext() {
    const ctx = this.ctx;
    if (!ctx || !this.isPlaying) return;
    const item = this.score[this.step % this.score.length];
    const now = ctx.currentTime;

    this.triggerNote(item.melody, now, item.dur, 0.028);
    if (item.harmony) {
      this.triggerNote(item.harmony, now + 0.04, item.dur * 1.1, 0.015);
    }
    if (item.bass) {
      this.triggerNote(item.bass, now, 3.6, 0.022);
    }
    this.step += 1;
  }

  private triggerNote(freq: number, startTime: number, duration: number, peakGain: number) {
    if (!this.ctx || !this.masterGain) return;
    const ctx = this.ctx;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1250, startTime);
    filter.frequency.exponentialRampToValueAtTime(340, startTime + duration);

    const oscA = ctx.createOscillator();
    oscA.type = 'sine';
    oscA.frequency.setValueAtTime(freq, startTime);

    const oscB = ctx.createOscillator();
    oscB.type = 'sine';
    oscB.frequency.setValueAtTime(freq * 1.0022, startTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.11);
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
