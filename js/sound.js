// Subtle synthesized Web Audio API sound effects (zero external audio files needed)

class SoundManager {
  constructor() {
    this.enabled = true;
    this.ctx = null;
  }

  ensureContext() {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playTone(freq, duration = 0.1, type = 'sine', volume = 0.08, delay = 0) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  cashRegister() {
    this.playTone(880, 0.08, 'triangle', 0.07, 0);
    this.playTone(1318.5, 0.14, 'triangle', 0.07, 0.06);
  }

  buyStock() {
    this.playTone(520, 0.07, 'sine', 0.06, 0);
    this.playTone(660, 0.09, 'sine', 0.06, 0.05);
  }

  unlock() {
    this.playTone(523.25, 0.1, 'triangle', 0.08, 0);
    this.playTone(659.25, 0.1, 'triangle', 0.08, 0.08);
    this.playTone(783.99, 0.12, 'triangle', 0.08, 0.16);
    this.playTone(1046.5, 0.22, 'triangle', 0.09, 0.24);
  }

  negative() {
    this.playTone(260, 0.12, 'sawtooth', 0.04, 0);
    this.playTone(210, 0.14, 'sawtooth', 0.04, 0.08);
  }

  dayStart() {
    this.playTone(440, 0.1, 'sine', 0.07, 0);
    this.playTone(554.37, 0.1, 'sine', 0.07, 0.09);
    this.playTone(659.25, 0.18, 'sine', 0.08, 0.18);
  }

  dayEnd() {
    this.playTone(659.25, 0.12, 'triangle', 0.07, 0);
    this.playTone(523.25, 0.18, 'triangle', 0.07, 0.1);
  }
}

export const sound = new SoundManager();
