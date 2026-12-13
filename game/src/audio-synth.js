// All sound is synthesized with WebAudio — no audio files. Cast whoosh,
// splash, nibble taps, the bite alarm, reel clicks, line strain, a catch
// fanfare, and a slow ambient wave pad underneath. Starts on first input.

export class AudioSynth {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.master = null;
    this.reelTimer = 0;
  }

  ensureStarted() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.55;
    this.master.connect(this.ctx.destination);
    this.startWavePad();
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.55;
    return this.muted;
  }

  tone(freq, dur, { type = 'sine', gain = 0.2, slideTo = null, delay = 0 } = {}) {
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  noise(dur, { gain = 0.2, filterFreq = 1200, slideTo = null, delay = 0, type = 'bandpass' } = {}) {
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + delay;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.setValueAtTime(filterFreq, t0);
    if (slideTo) filter.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(gain, t0 + dur * 0.25);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter).connect(g).connect(this.master);
    src.start(t0);
  }

  startWavePad() {
    // Filtered noise breathing slowly — the sea, on loop.
    const len = this.ctx.sampleRate * 3;
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.2;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    const g = this.ctx.createGain();
    g.gain.value = 0.05;
    const lfo = this.ctx.createOscillator();
    lfo.frequency.value = 0.09;
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 0.028;
    lfo.connect(lfoGain).connect(g.gain);
    src.connect(filter).connect(g).connect(this.master);
    src.start();
    lfo.start();
  }

  castWhoosh() { this.noise(0.45, { gain: 0.16, filterFreq: 500, slideTo: 2600 }); }
  splash(big = false) {
    this.noise(big ? 0.7 : 0.4, { gain: big ? 0.34 : 0.2, filterFreq: 900, slideTo: 240, type: 'lowpass' });
    this.tone(big ? 220 : 320, 0.25, { gain: 0.08, slideTo: 90 });
  }
  nibbleTap() {
    this.tone(880, 0.07, { type: 'triangle', gain: 0.12 });
    this.tone(660, 0.07, { type: 'triangle', gain: 0.1, delay: 0.13 });
  }
  biteAlarm() {
    this.tone(1240, 0.16, { type: 'square', gain: 0.1 });
    this.tone(1560, 0.22, { type: 'square', gain: 0.1, delay: 0.13 });
    this.splash(true);
  }
  hookSet() { this.noise(0.18, { gain: 0.2, filterFreq: 1800, slideTo: 500 }); this.tone(520, 0.12, { gain: 0.1, slideTo: 780 }); }
  reelClick() { this.tone(1900, 0.03, { type: 'square', gain: 0.045 }); }
  lineStrain(tension) {
    // A creaking sing as tension climbs toward the red.
    const f = 300 + tension * 9;
    this.tone(f, 0.14, { type: 'sawtooth', gain: 0.028 + tension / 2600, slideTo: f * 1.14 });
  }
  surgeWarning() { this.tone(392, 0.14, { type: 'triangle', gain: 0.14 }); this.tone(392, 0.14, { type: 'triangle', gain: 0.14, delay: 0.17 }); }
  lineBreak() {
    this.tone(1500, 0.3, { type: 'sawtooth', gain: 0.14, slideTo: 140 });
    this.noise(0.25, { gain: 0.16, filterFreq: 2400, slideTo: 300 });
  }
  escape() { this.tone(660, 0.4, { type: 'triangle', gain: 0.12, slideTo: 240 }); this.splash(false); }
  coin() {
    this.tone(1320, 0.1, { type: 'square', gain: 0.07 });
    this.tone(1760, 0.18, { type: 'square', gain: 0.07, delay: 0.08 });
  }
  catchFanfare(rarity = 1) {
    const base = [523, 659, 784, 1047];
    base.forEach((f, i) => this.tone(f, 0.34, { type: 'triangle', gain: 0.16, delay: i * 0.11 }));
    if (rarity >= 4) [1319, 1568].forEach((f, i) => this.tone(f, 0.5, { type: 'triangle', gain: 0.15, delay: 0.46 + i * 0.13 }));
    this.splash(true);
  }
  uiClick() { this.tone(740, 0.06, { type: 'triangle', gain: 0.08 }); }
}
