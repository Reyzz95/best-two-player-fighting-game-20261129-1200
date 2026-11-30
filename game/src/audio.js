export class SoundFX {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  ensure() {
    if (!this.enabled) return;
    if (!this.ctx) {
      try {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch (e) {
        this.enabled = false;
        return;
      }
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  tone(freq, dur, type = 'sine', vol = 0.2, slideTo) {
    if (!this.enabled) return;
    this.ensure();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + dur);
  }

  noise(dur, vol) {
    if (!this.enabled) return;
    this.ensure();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const buffer = this.ctx.createBuffer(1, this.ctx.sampleRate * 0.25, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1200;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    src.start(now);
    src.stop(now + dur);
  }

  hit(heavy) {
    if (!this.enabled) return;
    this.tone(heavy ? 140 : 190, 0.12, 'square', 0.25, 60);
    this.noise(0.08, 0.15);
  }

  block() {
    if (!this.enabled) return;
    this.tone(320, 0.06, 'square', 0.12, 240);
  }

  jump() {
    if (!this.enabled) return;
    this.tone(300, 0.12, 'sine', 0.12, 520);
  }

  ko() {
    if (!this.enabled) return;
    this.tone(220, 0.5, 'sawtooth', 0.3, 40);
    this.noise(0.4, 0.25);
  }

  select() {
    if (!this.enabled) return;
    this.tone(660, 0.06, 'sine', 0.12);
  }

  round() {
    if (!this.enabled) return;
    this.tone(440, 0.09, 'square', 0.15);
    setTimeout(() => this.tone(880, 0.12, 'square', 0.15), 90);
  }
}
