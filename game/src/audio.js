// audio.js — every sound in the gallery is synthesised on the spot with
// WebAudio: soft chimes for a find, a low buzz for a miss, a little harp
// figure for a finished picture, and a quiet pad under the menu. No files.

export class GalleryAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.padNodes = null;
  }

  // Browsers only let audio start after a gesture; call this from any input.
  wake() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.ctx.destination);
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.5;
    return this.muted;
  }

  tone(freq, when, dur, type = 'sine', vol = 0.22) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain).connect(this.master);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }

  // A find: two bell notes, climbing a step with each streak link.
  found(streak = 0) {
    const base = 659.25 * Math.pow(2, Math.min(streak, 8) / 12); // E5 upward
    this.tone(base, 0, 0.5, 'sine', 0.24);
    this.tone(base * 1.5, 0.07, 0.55, 'sine', 0.18);
    this.tone(base * 2, 0.14, 0.4, 'triangle', 0.1);
  }

  // A miss: short, dull, unmistakably not a chime.
  missed() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(150, t);
    osc.frequency.exponentialRampToValueAtTime(92, t + 0.22);
    gain.gain.setValueAtTime(0.09, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.26);
    osc.connect(gain).connect(this.master);
    osc.start(t);
    osc.stop(t + 0.3);
  }

  hint() {
    this.tone(1174.66, 0, 0.35, 'sine', 0.14); // D6 shimmer
    this.tone(1567.98, 0.09, 0.45, 'sine', 0.12); // G6
  }

  click() {
    this.tone(880, 0, 0.09, 'triangle', 0.08);
  }

  // Picture complete: a rising harp figure over a warm chord.
  win() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((f, i) => this.tone(f, i * 0.11, 0.9, 'triangle', 0.2));
    this.tone(261.63, 0, 1.6, 'sine', 0.12);
    this.tone(392, 0.05, 1.6, 'sine', 0.1);
  }

  // Out of mistakes: two descending notes, no drama.
  lose() {
    this.tone(392, 0, 0.5, 'triangle', 0.16);
    this.tone(311.13, 0.28, 0.8, 'triangle', 0.16);
  }

  // Very quiet two-oscillator pad for the menu; stops when a picture opens.
  startPad() {
    if (!this.ctx || this.muted || this.padNodes) return;
    const gain = this.ctx.createGain();
    gain.gain.value = 0;
    gain.gain.linearRampToValueAtTime(0.035, this.ctx.currentTime + 1.2);
    const oscs = [220, 329.63].map((f) => {
      const o = this.ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = f;
      o.connect(gain);
      o.start();
      return o;
    });
    gain.connect(this.master);
    this.padNodes = { gain, oscs };
  }

  stopPad() {
    if (!this.padNodes) return;
    const { gain, oscs } = this.padNodes;
    gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.4);
    oscs.forEach((o) => o.stop(this.ctx.currentTime + 0.5));
    this.padNodes = null;
  }
}
