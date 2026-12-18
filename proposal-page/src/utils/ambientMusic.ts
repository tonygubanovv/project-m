class AmbientMusicPlayer {
  private ctx: AudioContext | null = null;
  private timerId: number | null = null;
  private isPlaying = false;
  private step = 0;

  // Warm romantic progression (Cmaj9 -> Am9 -> Fmaj7 -> G6)
  private readonly chords = [
    [261.63, 329.63, 392.0, 493.88, 587.33],
    [220.0, 261.63, 329.63, 392.0, 493.88],
    [174.61, 220.0, 261.63, 329.63, 392.0],
    [196.0, 246.94, 293.66, 329.63, 440.0],
  ];

  start() {
    if (this.isPlaying) return;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;

      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }

      this.isPlaying = true;
      this.playNextNote();
      this.timerId = window.setInterval(() => this.playNextNote(), 680);
    } catch {
      // Ignore Web Audio blocks
    }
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

  playCelebrationChord() {
    try {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      [261.63, 329.63, 392.0, 523.25, 659.25].forEach((freq, i) => {
        this.triggerNote(freq, now + i * 0.08, 2.8, 0.04);
      });
    } catch {
      // Ignore
    }
  }

  private playNextNote() {
    if (!this.ctx || !this.isPlaying) return;
    const chordIdx = Math.floor(this.step / 5) % this.chords.length;
    const noteIdx = this.step % 5;
    const freq = this.chords[chordIdx][noteIdx];
    this.triggerNote(freq, this.ctx.currentTime, 2.4, 0.026);
    this.step += 1;
  }

  private triggerNote(freq: number, startTime: number, duration: number, peakGain: number) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(peakGain, startTime + 0.14);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.1);
  }
}

export const ambientMusic = new AmbientMusicPlayer();
