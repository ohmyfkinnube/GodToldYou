/**
 * Procedural Web Audio synthesizer tailored to our 3 contrasting items:
 * - wood:    Hollow lacquered wooden clacks (啪答・喀答)
 * - coin:    Bright shimmering metallic NT$10 coin clinks (叮噹・噹啷)
 * - slipper: Soft floppy rubber flip-flop slap on floor (啪嗒・噗啪)
 */
class JiaobeiAudio {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.noiseBuffer = null;
  }

  ensureContext() {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.noiseBuffer = this._createNoiseBuffer(this.ctx);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setEnabled(value) {
    this.enabled = Boolean(value);
  }

  _createNoiseBuffer(ctx) {
    const length = Math.floor(ctx.sampleRate * 0.25);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.04));
    }
    return buffer;
  }

  /**
   * Subtle tactile rattle while holding and shaking the hands.
   */
  playShakeRattle(style, intensity = 0.5) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const kind = style.sound.kind;
    const rand = 0.92 + Math.random() * 0.18;

    if (kind === 'coin') {
      // Crisp light metallic coin jingle inside cupped palms
      const freqs = [3100 * rand, 4720 * rand];
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime((0.055 + intensity * 0.045) / (idx + 1), now + 0.002);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.075);
      });
      return;
    }

    if (kind === 'slipper') {
      // Soft muffled rubber-on-rubber rub/pat
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(195 * rand, now);
      osc.frequency.exponentialRampToValueAtTime(110 * rand, now + 0.05);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.06 + intensity * 0.05, now + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.058);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.065);
      return;
    }

    // Default: classic hollow wood knock
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(640 * rand, now);
    osc.frequency.exponentialRampToValueAtTime(410 * rand, now + 0.042);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.05 + intensity * 0.08, now + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.048);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  /**
   * Release air flick sound when tossing items upward.
   */
  playRelease(style, charge = 0.5) {
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;

    const now = ctx.currentTime;
    const kind = style.sound.kind;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    const startF = kind === 'slipper' ? 280 : kind === 'coin' ? 900 : 460;
    const endF = kind === 'slipper' ? 760 : kind === 'coin' ? 2200 : 1240;
    filter.frequency.setValueAtTime(startF, now);
    filter.frequency.exponentialRampToValueAtTime(endF + charge * 260, now + 0.12);
    filter.Q.value = 1.5;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.09 + charge * 0.06, now + 0.025);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);

    src.connect(filter);
    filter.connect(g);
    g.connect(ctx.destination);
    src.start(now);
    src.stop(now + 0.16);

    // Extra crisp thumb-flick ping for coins!
    if (kind === 'coin') {
      const ping = ctx.createOscillator();
      const pg = ctx.createGain();
      ping.type = 'sine';
      ping.frequency.setValueAtTime(3850, now);
      pg.gain.setValueAtTime(0.0001, now);
      pg.gain.linearRampToValueAtTime(0.06, now + 0.004);
      pg.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
      ping.connect(pg);
      pg.connect(ctx.destination);
      ping.start(now);
      ping.stop(now + 0.2);
    }
  }

  /**
   * Distinct bounce impact sound per item!
   */
  playBounce(style, impact = 0.8, pieceIndex = 0) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const clamped = Math.max(0.08, Math.min(1, impact));
    const kind = style.sound.kind;
    const pieceOffset = pieceIndex === 0 ? 1.0 : 1.08;
    const rand = 0.94 + Math.random() * 0.12;

    if (kind === 'coin') {
      // Metallic NT$10 coin clink with inharmonic shimmering overtones
      const base = 2480 * pieceOffset * rand;
      const partials = [
        { ratio: 1.0, amp: 0.16, decay: 0.32 },
        { ratio: 1.63, amp: 0.12, decay: 0.24 },
        { ratio: 2.38, amp: 0.08, decay: 0.18 },
      ];
      for (const p of partials) {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(base * p.ratio, now);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(p.amp * clamped, now + 0.0018);
        g.gain.exponentialRampToValueAtTime(0.0001, now + p.decay * (0.55 + clamped * 0.5));
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + p.decay + 0.06);
      }
      if (this.noiseBuffer) {
        const n = ctx.createBufferSource();
        n.buffer = this.noiseBuffer;
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 3400;
        const ng = ctx.createGain();
        ng.gain.setValueAtTime(0.0001, now);
        ng.gain.linearRampToValueAtTime(0.14 * clamped, now + 0.0015);
        ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.022);
        n.connect(hp);
        hp.connect(ng);
        ng.connect(ctx.destination);
        n.start(now);
        n.stop(now + 0.03);
      }
      return;
    }

    if (kind === 'slipper') {
      // Unmistakable rubbery flip-flop slap ("啪嗒!") on temple tiles
      const thump = ctx.createOscillator();
      const tg = ctx.createGain();
      thump.type = 'triangle';
      thump.frequency.setValueAtTime(220 * pieceOffset * rand, now);
      thump.frequency.exponentialRampToValueAtTime(76 * rand, now + 0.068);
      tg.gain.setValueAtTime(0.0001, now);
      tg.gain.linearRampToValueAtTime(0.32 * clamped, now + 0.005);
      tg.gain.exponentialRampToValueAtTime(0.0001, now + 0.082);
      thump.connect(tg);
      tg.connect(ctx.destination);
      thump.start(now);
      thump.stop(now + 0.09);

      // Broad flat rubber slap transient
      if (this.noiseBuffer) {
        const slap = ctx.createBufferSource();
        slap.buffer = this.noiseBuffer;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(680 * rand, now);
        bp.Q.value = 1.1;
        const sg = ctx.createGain();
        sg.gain.setValueAtTime(0.0001, now);
        sg.gain.linearRampToValueAtTime(0.38 * clamped, now + 0.003);
        sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
        slap.connect(bp);
        bp.connect(sg);
        sg.connect(ctx.destination);
        slap.start(now);
        slap.stop(now + 0.07);
      }
      return;
    }

    // Classic hollow wooden Jiaobei clack
    const f1 = 550 * pieceOffset * rand;
    const f2 = f1 * 1.86;

    const osc1 = ctx.createOscillator();
    const g1 = ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(f1 * 1.08, now);
    osc1.frequency.exponentialRampToValueAtTime(f1, now + 0.022);
    g1.gain.setValueAtTime(0.0001, now);
    g1.gain.linearRampToValueAtTime(0.28 * clamped, now + 0.003);
    g1.gain.exponentialRampToValueAtTime(0.0001, now + 0.11 * (0.65 + clamped * 0.5));
    osc1.connect(g1);
    g1.connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.18);

    const osc2 = ctx.createOscillator();
    const g2 = ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(f2, now);
    g2.gain.setValueAtTime(0.0001, now);
    g2.gain.linearRampToValueAtTime(0.14 * clamped, now + 0.0025);
    g2.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
    osc2.connect(g2);
    g2.connect(ctx.destination);
    osc2.start(now);
    osc2.stop(now + 0.12);

    if (this.noiseBuffer) {
      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(f1 * 1.5, now);
      bp.Q.value = 3.2;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.0001, now);
      ng.gain.linearRampToValueAtTime(0.32 * clamped, now + 0.002);
      ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.036);
      noise.connect(bp);
      bp.connect(ng);
      ng.connect(ctx.destination);
      noise.start(now);
      noise.stop(now + 0.05);
    }
  }

  /**
   * Gentle celebratory or contemplative chime on result reveal.
   */
  playResult(outcomeKey) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const chords = {
      sheng: [523.25, 659.25, 783.99],
      xiao: [440, 523.25],
      yin: [329.63, 293.66],
      li: [523.25, 659.25, 783.99, 1046.5],
    };
    const notes = chords[outcomeKey] || chords.sheng;

    notes.forEach((freq, idx) => {
      const start = now + idx * 0.06;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      g.gain.setValueAtTime(0.0001, start);
      g.gain.linearRampToValueAtTime(0.055, start + 0.018);
      g.gain.exponentialRampToValueAtTime(0.0001, start + 0.55);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.6);
    });
  }
}

window.JiaobeiAudio = JiaobeiAudio;
