// ============================================================================
// HOLOGRAM AUDIO ENGINE — SERENE SCI-FI LOUNGE AMBIENT & CLEAN DIGITAL SFX
// 100 % Pure Web Audio API (ONLY crystal-clear sine & gentle triangle waves).
// ZERO noise generators (no white/pink/brown noise), ZERO sawtooth/square.
// Automatically prioritizes local ./public/audio/ambient.mp3 if present.
// ============================================================================

export class HologramAudioEngine {
  constructor(ambientPath = './public/audio/ambient.mp3') {
    this.ambientPath = ambientPath;
    this.ctx = null;
    this.masterGain = null;
    this.sfxGain = null;
    this.musicGain = null;

    // Muted by default (browser- & user-friendly)
    this.masterEnabled = false;
    this.musicEnabled = true;
    this.sfxEnabled = true;
    this.userHasInteractedWithToggle = false;

    this.ambientStarted = false;
    this.ambientTimer = null;
    this.ambientAudioEl = null;
    this.customAmbientChecked = false;
    this.customAmbientAvailable = false;
    this.welcomeBuffers = {};

    this.lastHoverAt = 0;
  }

  _ensureContext() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return true;
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;

    this.ctx = new AudioCtx();

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.0001;
    this.masterGain.connect(this.ctx.destination);

    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.value = this.sfxEnabled ? 0.85 : 0.0001;
    this.sfxGain.connect(this.masterGain);

    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = this.musicEnabled ? 1.0 : 0.0001;
    this.musicGain.connect(this.masterGain);

    return true;
  }

  async _checkLocalAmbientFile() {
    if (this.customAmbientChecked) return this.customAmbientAvailable;
    this.customAmbientChecked = true;
    try {
      const resp = await fetch(this.ambientPath, { method: 'HEAD' });
      const contentType = resp.headers.get('content-type') || '';
      this.customAmbientAvailable = resp.ok && !contentType.includes('text/html');
    } catch {
      this.customAmbientAvailable = false;
    }
    return this.customAmbientAvailable;
  }

  async _startAmbient() {
    if (this.ambientStarted || !this.ctx) return;
    this.ambientStarted = true;

    const hasFile = await this._checkLocalAmbientFile();
    if (hasFile) {
      const audioEl = new Audio(this.ambientPath);
      audioEl.loop = true;
      audioEl.preload = 'auto';
      const source = this.ctx.createMediaElementSource(audioEl);
      const localGain = this.ctx.createGain();
      localGain.gain.value = 0.28;
      source.connect(localGain);
      localGain.connect(this.musicGain);
      audioEl.play().catch(() => {});
      this.ambientAudioEl = audioEl;
      return;
    }

    // Crystal-clear, relaxing Sci-Fi Lounge Sine/Triangle Pad progression:
    // Am9 -> Fmaj7 -> Cmaj9 -> G6  (slow gentle attack/release bloom + soft stereo delay)
    const ctx = this.ctx;

    const padBus = ctx.createGain();
    padBus.gain.value = 0.9;

    const warmLP = ctx.createBiquadFilter();
    warmLP.type = 'lowpass';
    warmLP.frequency.value = 920;
    warmLP.Q.value = 0.5;

    // Gentle stereo-feel echo tail for spacious calm depth
    const delayL = ctx.createDelay(1.2);
    const delayR = ctx.createDelay(1.2);
    delayL.delayTime.value = 0.38;
    delayR.delayTime.value = 0.57;

    const fbL = ctx.createGain();
    const fbR = ctx.createGain();
    fbL.gain.value = 0.28;
    fbR.gain.value = 0.24;

    const wetGain = ctx.createGain();
    wetGain.gain.value = 0.28;

    padBus.connect(warmLP);
    warmLP.connect(this.musicGain);

    warmLP.connect(delayL);
    delayL.connect(fbL);
    fbL.connect(delayR);
    delayR.connect(fbR);
    fbR.connect(delayL);

    if (typeof ctx.createStereoPanner === 'function') {
      const panL = ctx.createStereoPanner();
      const panR = ctx.createStereoPanner();
      panL.pan.value = -0.45;
      panR.pan.value = 0.45;
      delayL.connect(panL);
      delayR.connect(panR);
      panL.connect(wetGain);
      panR.connect(wetGain);
    } else {
      delayL.connect(wetGain);
      delayR.connect(wetGain);
    }
    wetGain.connect(this.musicGain);

    // Relaxed warm lounge chords (no muddy sub-buzz, pure serene mid-warm harmony)
    const progression = [
      // Am9: A2, E3, G3, B3, C4
      [110.0, 164.81, 196.0, 246.94, 261.63],
      // Fmaj7: F2(174.61/2 -> F3=174.61), A2(110), C3(130.81), E3(164.81), A3(220)
      [87.31, 130.81, 174.61, 220.0, 329.63],
      // Cmaj9: C3, G3, B3, D4, E4
      [130.81, 196.0, 246.94, 293.66, 329.63],
      // G6: G2, D3, B3, E4, G4
      [98.0, 146.83, 246.94, 329.63, 392.0]
    ];

    let chordIdx = 0;

    const triggerLoungeChord = () => {
      if (!this.ctx) return;
      const notes = progression[chordIdx];
      chordIdx = (chordIdx + 1) % progression.length;

      const t0 = this.ctx.currentTime + 0.05;
      const chordDur = 9.6; // Gentle overlap with 8.0s interval -> silky continuous pad!

      notes.forEach((freq, nIdx) => {
        const osc = this.ctx.createOscillator();
        const env = this.ctx.createGain();

        // Pure sine for root/upper air, ultra-soft triangle for warm body
        osc.type = nIdx === 1 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, t0);
        // Subtle gentle stereo detune warmth
        osc.detune.setValueAtTime((nIdx % 2 === 0 ? -3.2 : 3.2), t0);

        const peak = nIdx === 0 ? 0.026 : nIdx === 1 ? 0.015 : 0.014;
        env.gain.setValueAtTime(0.0001, t0);
        env.gain.linearRampToValueAtTime(peak, t0 + 2.8);
        env.gain.setValueAtTime(peak * 0.88, t0 + chordDur - 3.2);
        env.gain.exponentialRampToValueAtTime(0.0001, t0 + chordDur);

        osc.connect(env);
        env.connect(padBus);
        osc.start(t0);
        osc.stop(t0 + chordDur + 0.1);
      });

      // Occasional delicate floating sine shimmer note (calm lounge sparkle)
      const shimmerFreq = notes[notes.length - 1] * 2;
      const st = t0 + 2.6;
      const shimmer = this.ctx.createOscillator();
      const sEnv = this.ctx.createGain();
      shimmer.type = 'sine';
      shimmer.frequency.setValueAtTime(shimmerFreq, st);
      sEnv.gain.setValueAtTime(0.0001, st);
      sEnv.gain.linearRampToValueAtTime(0.011, st + 0.9);
      sEnv.gain.exponentialRampToValueAtTime(0.0001, st + 4.8);
      shimmer.connect(sEnv);
      sEnv.connect(delayL);
      shimmer.start(st);
      shimmer.stop(st + 5.0);
    };

    triggerLoungeChord();
    this.ambientTimer = setInterval(() => {
      if (this.masterEnabled && this.musicEnabled) {
        triggerLoungeChord();
      }
    }, 7800);
  }

  _applyGains() {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    const targetMaster = this.masterEnabled ? 0.95 : 0.0001;
    const targetMusic = this.masterEnabled && this.musicEnabled ? 1.0 : 0.0001;
    const targetSfx = this.masterEnabled && this.sfxEnabled ? 0.85 : 0.0001;

    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(targetMaster, now, this.masterEnabled ? 0.25 : 0.2);

    this.musicGain.gain.cancelScheduledValues(now);
    this.musicGain.gain.setTargetAtTime(targetMusic, now, 0.5);

    this.sfxGain.gain.cancelScheduledValues(now);
    this.sfxGain.gain.setTargetAtTime(targetSfx, now, 0.04);

    if (this.ambientAudioEl) {
      if (this.masterEnabled && this.musicEnabled) {
        this.ambientAudioEl.play().catch(() => {});
      } else {
        setTimeout(() => {
          if (!this.masterEnabled || !this.musicEnabled) {
            this.ambientAudioEl.pause();
          }
        }, 420);
      }
    }
  }

  async _loadWelcomeVoice(lang = 'en') {
    const key = ['de', 'en', 'pt'].includes(lang) ? lang : 'en';
    if (this.welcomeBuffers[key] || !this.ctx) return this.welcomeBuffers[key] || null;
    try {
      const resp = await fetch(`./public/audio/welcome-${key}.wav?v=mario1`);
      if (!resp.ok) return null;
      const arr = await resp.arrayBuffer();
      this.welcomeBuffers[key] = await this.ctx.decodeAudioData(arr);
      return this.welcomeBuffers[key];
    } catch {
      return null;
    }
  }

  /**
   * Hologram System Boot Sequence (localized DE / EN / PT):
   * Plays a rising harmonic hologram power-up swell + calibration lock chime
   * + local studio-processed robotic voice in the selected language right as
   * Mário's hologram materializes, then smoothly fades in the lounge ambient pad.
   */
  async playSystemBootSequence(lang = 'de') {
    if (!this._ensureContext()) return;
    this.userHasInteractedWithToggle = true;
    this.masterEnabled = true;

    const ctx = this.ctx;
    const now = ctx.currentTime;

    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(0.0001, now);
    this.masterGain.gain.linearRampToValueAtTime(0.95, now + 0.06);

    this.sfxGain.gain.cancelScheduledValues(now);
    this.sfxGain.gain.setValueAtTime(this.sfxEnabled ? 0.92 : 0.0001, now);

    this.musicGain.gain.cancelScheduledValues(now);
    this.musicGain.gain.setValueAtTime(0.0001, now);

    // 1. Rising Hologram Reactor Power-Up Swell (pure sine + soft triangle, zero noise)
    if (this.sfxEnabled) {
      const powerNotes = [
        { start: 98.0, end: 196.0, type: 'sine', peak: 0.08 },
        { start: 146.83, end: 293.66, type: 'sine', peak: 0.055 },
        { start: 220.0, end: 440.0, type: 'triangle', peak: 0.032 }
      ];

      powerNotes.forEach((n) => {
        const osc = ctx.createOscillator();
        const env = ctx.createGain();
        osc.type = n.type;
        osc.frequency.setValueAtTime(n.start, now);
        osc.frequency.exponentialRampToValueAtTime(n.end, now + 0.85);

        env.gain.setValueAtTime(0.0001, now);
        env.gain.linearRampToValueAtTime(n.peak, now + 0.35);
        env.gain.exponentialRampToValueAtTime(0.0001, now + 1.25);

        osc.connect(env);
        env.connect(this.sfxGain);
        osc.start(now);
        osc.stop(now + 1.3);
      });

      // 1b. Subtle pneumatic low-sine Lab Portal Door open glide synced with doors parting at 0.70s!
      const doorOsc = ctx.createOscillator();
      const doorEnv = ctx.createGain();
      const dt0 = now + 0.68;
      doorOsc.type = 'sine';
      doorOsc.frequency.setValueAtTime(88.0, dt0);
      doorOsc.frequency.exponentialRampToValueAtTime(54.0, dt0 + 0.72);
      doorEnv.gain.setValueAtTime(0.0001, dt0);
      doorEnv.gain.linearRampToValueAtTime(0.068, dt0 + 0.14);
      doorEnv.gain.exponentialRampToValueAtTime(0.0001, dt0 + 0.74);
      doorOsc.connect(doorEnv);
      doorEnv.connect(this.sfxGain);
      doorOsc.start(dt0);
      doorOsc.stop(dt0 + 0.78);

      // 2. Crisp Hologram Matrix Lock-In Chime
      [
        { offset: 0.42, freq: 587.33, vol: 0.035 },
        { offset: 0.56, freq: 880.0, vol: 0.042 },
        { offset: 0.7, freq: 1174.66, vol: 0.036 }
      ].forEach(({ offset, freq, vol }) => {
        const t0 = now + offset;
        const osc = ctx.createOscillator();
        const env = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t0);
        env.gain.setValueAtTime(0.0001, t0);
        env.gain.linearRampToValueAtTime(vol, t0 + 0.015);
        env.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.38);
        osc.connect(env);
        env.connect(this.sfxGain);
        osc.start(t0);
        osc.stop(t0 + 0.42);
      });

      // 3. Play studio-processed local robotic welcome voice right as you step through the open door!
      const voiceBuf = await this._loadWelcomeVoice(lang);
      if (voiceBuf && this.masterEnabled && this.sfxEnabled) {
        const voiceSrc = ctx.createBufferSource();
        voiceSrc.buffer = voiceBuf;
        const voiceGain = ctx.createGain();
        voiceGain.gain.value = 0.84;
        voiceSrc.connect(voiceGain);
        voiceGain.connect(this.sfxGain);
        const playAt = Math.max(ctx.currentTime + 0.02, now + 0.96);
        voiceSrc.start(playAt);
      }
    }

    // 4. Gently fade in relaxing ambient lounge music right as the welcome finishes
    setTimeout(() => {
      if (this.masterEnabled && this.musicEnabled) {
        this._startAmbient();
        const t = this.ctx ? this.ctx.currentTime : 0;
        if (this.ctx) {
          this.musicGain.gain.cancelScheduledValues(t);
          this.musicGain.gain.setTargetAtTime(1.0, t, 1.1);
        }
      }
    }, 1850);
  }

  enable(fromManualToggle = true) {
    if (fromManualToggle) this.userHasInteractedWithToggle = true;
    if (!this._ensureContext()) return;
    this.masterEnabled = true;
    this._startAmbient();
    this._applyGains();
  }

  disable(fromManualToggle = true) {
    if (fromManualToggle) this.userHasInteractedWithToggle = true;
    this.masterEnabled = false;
    this._applyGains();
  }

  toggleMaster() {
    if (this.masterEnabled) {
      this.disable(true);
    } else {
      this.enable(true);
      this.playClick();
    }
    return this.getState();
  }

  enableOnSystemEntry() {
    if (this.userHasInteractedWithToggle) return this.getState();
    this.enable(false);
    return this.getState();
  }

  setMusicEnabled(enabled) {
    this.musicEnabled = Boolean(enabled);
    if (this.musicEnabled && !this.masterEnabled) {
      this.enable(true);
    } else {
      this._applyGains();
    }
    return this.getState();
  }

  setSfxEnabled(enabled) {
    this.sfxEnabled = Boolean(enabled);
    this._applyGains();
    if (this.sfxEnabled && this.masterEnabled) {
      this.playClick();
    }
    return this.getState();
  }

  getState() {
    return {
      masterEnabled: this.masterEnabled,
      musicEnabled: this.musicEnabled,
      sfxEnabled: this.sfxEnabled
    };
  }

  // ==========================================================================
  // SFX 1: CLEAN STEREO SPATIAL TRANSITION SWELL (Pure sine/triangle, ZERO noise)
  // ==========================================================================
  playWhoosh(direction = -1) {
    if (!this.masterEnabled || !this.sfxEnabled || !this._ensureContext()) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const dur = 0.36;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const lp = ctx.createBiquadFilter();
    const env = ctx.createGain();

    osc1.type = 'sine';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(165, now);
    osc1.frequency.exponentialRampToValueAtTime(98, now + dur);
    osc2.frequency.setValueAtTime(247.5, now);
    osc2.frequency.exponentialRampToValueAtTime(147, now + dur);

    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(520, now);
    lp.frequency.exponentialRampToValueAtTime(180, now + dur);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.075, now + 0.06);
    env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    let dest = this.sfxGain;
    if (typeof ctx.createStereoPanner === 'function') {
      const panner = ctx.createStereoPanner();
      panner.pan.setValueAtTime(direction < 0 ? 0.45 : -0.45, now);
      panner.pan.linearRampToValueAtTime(direction < 0 ? -0.65 : 0.65, now + dur);
      panner.connect(this.sfxGain);
      dest = panner;
    }

    const g2 = ctx.createGain();
    g2.gain.value = 0.3;

    osc1.connect(lp);
    osc2.connect(g2);
    g2.connect(lp);
    lp.connect(env);
    env.connect(dest);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + dur + 0.03);
    osc2.stop(now + dur + 0.03);
  }

  // ==========================================================================
  // SFX 2: CALM DIGITAL HOLOGRAM SCAN LOCK-IN (Clean harmonic pulse, ZERO noise)
  // ==========================================================================
  playScan() {
    if (!this.masterEnabled || !this.sfxEnabled || !this._ensureContext()) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // 3 quiet crisp harmonic glass pulses locking in cleanly
    const tones = [
      { t: 0.0, f: 440, v: 0.024 },
      { t: 0.065, f: 659.25, v: 0.026 },
      { t: 0.135, f: 880, v: 0.03 }
    ];

    tones.forEach(({ t, f, v }) => {
      const t0 = now + t;
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t0);

      env.gain.setValueAtTime(0.0001, t0);
      env.gain.linearRampToValueAtTime(v, t0 + 0.012);
      env.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.22);

      osc.connect(env);
      env.connect(this.sfxGain);
      osc.start(t0);
      osc.stop(t0 + 0.25);
    });
  }

  // ==========================================================================
  // SFX 3: ULTRA-SUBTLE GLASS HOVER TAP (Pure sine, fixed pitch, ZERO noise)
  // ==========================================================================
  playHover() {
    if (!this.masterEnabled || !this.sfxEnabled || !this._ensureContext()) return;
    const nowMs = performance.now();
    if (nowMs - this.lastHoverAt < 80) return;
    this.lastHoverAt = nowMs;

    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(1046.5, now);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.016, now + 0.003);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.026);

    osc.connect(env);
    env.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.032);
  }

  // ==========================================================================
  // SFX 4: CRISP DRY DIGITAL GLASS CLICK (Pure sine + sub-tap, ZERO noise)
  // ==========================================================================
  playClick() {
    if (!this.masterEnabled || !this.sfxEnabled || !this._ensureContext()) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const hi = ctx.createOscillator();
    const hiEnv = ctx.createGain();
    hi.type = 'sine';
    hi.frequency.setValueAtTime(1318.5, now);
    hiEnv.gain.setValueAtTime(0.0001, now);
    hiEnv.gain.linearRampToValueAtTime(0.036, now + 0.002);
    hiEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.028);
    hi.connect(hiEnv);
    hiEnv.connect(this.sfxGain);
    hi.start(now);
    hi.stop(now + 0.034);

    const lo = ctx.createOscillator();
    const loEnv = ctx.createGain();
    lo.type = 'sine';
    lo.frequency.setValueAtTime(164.8, now);
    loEnv.gain.setValueAtTime(0.0001, now);
    loEnv.gain.linearRampToValueAtTime(0.055, now + 0.003);
    loEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.042);
    lo.connect(loEnv);
    loEnv.connect(this.sfxGain);
    lo.start(now);
    lo.stop(now + 0.048);
  }
}

export const hologramAudio = new HologramAudioEngine();
