// Synthesised sound effects with the Web Audio API: no audio files, no
// network, everything generated from oscillators at play time. The context
// is created lazily on the first user gesture, and every call is guarded so
// a headless browser without audio never breaks the game.
export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensure() {
    if (this.ctx) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
    } catch {
      this.ctx = null;
    }
  }

  tone(freq, dur, type, vol, slideTo) {
    if (!this.ctx || this.muted) return;
    try {
      const t0 = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(1, slideTo), t0 + dur);
      gain.gain.setValueAtTime(vol, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.02);
    } catch {
      // Audio is decoration; a failure here must never stop the game.
    }
  }

  jump() { this.tone(320, 0.14, 'square', 0.06, 620); }
  corn() { this.tone(880, 0.1, 'sine', 0.09, 1320); }
  golden() { this.tone(660, 0.12, 'sine', 0.09, 990); setTimeout(() => this.tone(990, 0.16, 'sine', 0.09, 1480), 90); }
  hit() { this.tone(160, 0.25, 'sawtooth', 0.12, 60); }
  spotted() { this.tone(520, 0.09, 'triangle', 0.08, 780); }
  caught() {
    this.tone(392, 0.22, 'sawtooth', 0.1, 370);
    setTimeout(() => this.tone(311, 0.22, 'sawtooth', 0.1, 294), 200);
    setTimeout(() => this.tone(233, 0.5, 'sawtooth', 0.11, 110), 400);
  }
  escaped() {
    const notes = [523, 659, 784, 1047];
    notes.forEach((f, i) => setTimeout(() => this.tone(f, 0.22, 'triangle', 0.1), i * 130));
  }
}
