/**
 * audio3d.js — 100% Pure Web Audio API Sound & Music Synthesizer.
 * Zero external audio files, zero MP3/WAV/OGG assets, zero Audio() elements.
 * Synthesizes everything through code:
 * - Royal Enfield Bullet single-cylinder thump (idle, cruise, deceleration, stop) + double horn + kickstand clunk
 * - Crisp winter wind breeze on the open mountain highway
 * - Distance-faded Kerala Carol & Choir Procession (formant vocal harmonies + bell lead + Kerala Chenda drum strikes + Ilathalam brass cymbals)
 * - Gentle sleigh-bell jingles & celesta shimmer when greeting reindeer
 * - Warm festive bell & celesta celebration at Santa's house + fireworks + Ho Ho Ho! + interactive Santa SFX
 */
(function (global) {
  class AudioEngine3D {
    constructor() {
      this.ctx = null;
      this.comp = null;
      this.master = null;
      this.carolGain = null;
      this.bikeGain = null;
      this.windGain = null;
      this.bikeFilter = null;
      this.thumpBuf = null;
      this.noiseBuf = null;
      this.boomBuf = null;

      this.enabled = true; // Audio ON by default (unlocks cleanly on user interaction)
      this.nextThump = 0;
      this.nextBeat = 0;
      this.nextWind = 0;
      this.beatIdx = 0;
      this.timerId = null;

      this.engineActive = true;
      this.bikeSpeed = 0;
      this.carolVol = 0;
      this.sleighMode = false;
      this.finaleMode = false;
      this._unlockBound = false;
      this.onStateChange = null;
      this._lastUnlockedAt = 0;
    }

    initDefault() {
      this._ensureContext();
      this._startScheduler();
      this._bindAutoUnlock();
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().then(() => {
          this._tick();
          if (this.onStateChange) this.onStateChange();
        }).catch(() => {});
      }
    }

    isPendingUnlock() {
      return Boolean(this.enabled && (!this.ctx || this.ctx.state !== "running"));
    }

    unlockNow() {
      this._ensureContext();
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().then(() => {
          this._tick();
          if (this.onStateChange) this.onStateChange();
        }).catch(() => {});
      } else {
        this._tick();
      }
    }

    _bindAutoUnlock() {
      if (this._unlockBound || typeof window === "undefined") return;
      this._unlockBound = true;
      const unlock = () => this.unlockNow();
      ["pointerdown", "touchstart", "mousedown", "click", "keydown"].forEach((evt) => {
        window.addEventListener(evt, unlock, { passive: true, capture: true });
      });
    }

    _ensureContext() {
      if (!this.ctx) {
        const AC = global.AudioContext || global.webkitAudioContext;
        if (!AC) return false;
        this.ctx = new AC();
        this.ctx.onstatechange = () => {
          if (this.ctx && this.ctx.state === "running") {
            this._lastUnlockedAt = typeof performance !== "undefined" ? performance.now() : Date.now();
          }
          if (this.onStateChange) this.onStateChange();
        };

        const comp = this.ctx.createDynamicsCompressor();
        comp.threshold.value = -16;
        comp.knee.value = 18;
        comp.ratio.value = 3.5;

        this.master = this.ctx.createGain();
        this.master.gain.value = this.enabled ? 0.85 : 0;
        comp.connect(this.master);
        this.master.connect(this.ctx.destination);

        this.carolGain = this.ctx.createGain();
        this.carolGain.gain.value = 0;
        this.carolGain.connect(comp);

        this.windGain = this.ctx.createGain();
        this.windGain.gain.value = 0.08;
        this.windGain.connect(comp);

        const lp = this.ctx.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.value = 780;
        this.bikeGain = this.ctx.createGain();
        this.bikeGain.gain.value = 0.68;
        lp.connect(this.bikeGain).connect(comp);
        this.bikeFilter = lp;
        this.comp = comp;

        const sr = this.ctx.sampleRate;
        const makeBuf = (sec, fn) => {
          const b = this.ctx.createBuffer(1, Math.floor(sr * sec), sr);
          const d = b.getChannelData(0);
          for (let i = 0; i < d.length; i++) d[i] = fn(i / sr);
          return b;
        };

        this.thumpBuf = makeBuf(
          0.18,
          (x) =>
            Math.sin(2 * Math.PI * (82 * x - 110 * x * x)) * Math.exp(-x * 24) +
            0.42 * Math.sin(2 * Math.PI * 164 * x) * Math.exp(-x * 38) +
            0.40 * (Math.random() * 2 - 1) * Math.exp(-x * 75)
        );
        this.noiseBuf = makeBuf(0.32, () => Math.random() * 2 - 1);
        this.boomBuf = makeBuf(0.95, () => Math.random() * 2 - 1);
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return true;
    }

    toggle() {
      this._ensureContext();
      this.enabled = !this.enabled;
      if (this.master && this.ctx) {
        this.master.gain.setTargetAtTime(this.enabled ? 0.85 : 0, this.ctx.currentTime, 0.04);
      }
      return this.enabled;
    }

    resetPlayback() {
      this.beatIdx = 0;
      if (this.ctx) {
        const now = this.ctx.currentTime;
        this.nextBeat = now + 0.04;
        this.nextThump = now + 0.02;
        this.nextWind = now + 0.05;
      }
    }

    setState({ engineActive, bikeSpeed, carolVol, sleighMode = false, finaleMode = false }) {
      this.engineActive = engineActive;
      this.bikeSpeed = bikeSpeed;
      this.carolVol = carolVol;
      this.sleighMode = sleighMode;
      this.finaleMode = finaleMode;

      if (this.bikeFilter && this.ctx) {
        const cutoff = 560 + Math.min(1, bikeSpeed / 12) * 580;
        this.bikeFilter.frequency.setTargetAtTime(cutoff, this.ctx.currentTime, 0.08);
      }
    }

    _playBuf(buf, when, vol, dest, filterType, freq, decay = 0.09) {
      if (!this.ctx || this.ctx.state !== "running") return;
      const src = this.ctx.createBufferSource();
      const g = this.ctx.createGain();
      src.buffer = buf;
      g.gain.setValueAtTime(Math.max(0.0001, vol), when);
      if (filterType) {
        const f = this.ctx.createBiquadFilter();
        f.type = filterType;
        f.frequency.value = freq;
        g.gain.exponentialRampToValueAtTime(0.0008, when + decay);
        src.connect(f).connect(g).connect(dest);
      } else {
        src.connect(g).connect(dest);
      }
      src.start(when);
    }

    // Procedural Kerala Chenda drum strike (resonant low skin thump + bright stick slap)
    _playChenda(when, vol, accent) {
      if (!this.ctx || this.ctx.state !== "running") return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(accent ? 152 : 122, when);
      osc.frequency.exponentialRampToValueAtTime(58, when + 0.14);
      g.gain.setValueAtTime(0.001, when);
      g.gain.linearRampToValueAtTime(vol, when + 0.005);
      g.gain.exponentialRampToValueAtTime(0.001, when + 0.18);
      osc.connect(g).connect(this.carolGain);
      osc.start(when);
      osc.stop(when + 0.2);

      // Sharp stick transient ("tha!" / "dhi!")
      this._playBuf(this.noiseBuf, when, vol * (accent ? 0.52 : 0.32), this.carolGain, "bandpass", accent ? 2600 : 1950, 0.055);
    }

    _playBell(freq, when, dur, vol, dest) {
      if (!this.ctx || this.ctx.state !== "running") return;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, when);
      g.gain.linearRampToValueAtTime(vol, when + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0008, when + dur);
      g.connect(dest);

      const o1 = this.ctx.createOscillator();
      o1.type = "sine";
      o1.frequency.setValueAtTime(freq, when);
      o1.connect(g);
      o1.start(when);
      o1.stop(when + dur + 0.02);

      const o2 = this.ctx.createOscillator();
      const g2 = this.ctx.createGain();
      o2.type = "triangle";
      o2.frequency.setValueAtTime(freq * 2, when);
      g2.gain.setValueAtTime(0.28, when);
      g2.gain.exponentialRampToValueAtTime(0.01, when + dur * 0.45);
      o2.connect(g2).connect(g);
      o2.start(when);
      o2.stop(when + dur * 0.5 + 0.02);
    }

    _playChoir(freq, when, dur, vol, dest) {
      if (!this.ctx || this.ctx.state !== "running") return;
      const filt = this.ctx.createBiquadFilter();
      filt.type = "lowpass";
      filt.frequency.setValueAtTime(760, when);
      filt.Q.value = 1.5;

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, when);
      g.gain.linearRampToValueAtTime(vol, when + 0.14);
      g.gain.setValueAtTime(vol * 0.88, when + dur * 0.65);
      g.gain.exponentialRampToValueAtTime(0.0008, when + dur);
      filt.connect(g).connect(dest);

      const vib = this.ctx.createOscillator();
      const vibG = this.ctx.createGain();
      vib.frequency.value = 4.6;
      vibG.gain.value = freq * 0.0055;
      vib.connect(vibG);

      [-0.004, 0.004].forEach((detuneRatio, idx) => {
        const osc = this.ctx.createOscillator();
        osc.type = idx === 0 ? "sawtooth" : "triangle";
        osc.frequency.setValueAtTime(freq * (1 + detuneRatio), when);
        vibG.connect(osc.frequency);
        osc.connect(filt);
        osc.start(when);
        osc.stop(when + dur + 0.03);
      });
      vib.start(when);
      vib.stop(when + dur + 0.03);
    }

    _playTone(freq, when, dur, vol, type, cut, dest) {
      if (!this.ctx || this.ctx.state !== "running") return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      const filt = this.ctx.createBiquadFilter();
      filt.type = "lowpass";
      filt.frequency.value = cut;
      osc.type = type;
      osc.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, when);
      g.gain.linearRampToValueAtTime(vol, when + 0.025);
      g.gain.exponentialRampToValueAtTime(0.0008, when + dur);
      osc.connect(filt).connect(g).connect(dest);
      osc.start(when);
      osc.stop(when + dur + 0.02);
    }

    _startScheduler() {
      if (this.timerId) clearInterval(this.timerId);
      const hz = (n) => 293.66 * Math.pow(2, n / 12);
      const _ = null;

      // Original 64-step North Pole festive melody played ONLY on carol pass, sleigh & finale (pure Web Audio code)
      const melody = [
        12, _, 14, 16, 12, _, 9, _, 11, _, 9, 7, 4, _, 7, _,
        9, _, 11, 12, 11, _, 7, _, 5, 7, 9, _, 4, _, _, _,
        16, _, 14, 12, 11, _, 12, _, 14, _, 12, 9, 7, _, 9, _,
        11, _, 12, 14, 16, 14, 12, 11, 9, _, 7, 4, 0, _, _, _,
      ];
      const chords = [
        [0, 4, 7],
        [-5, -1, 2],
        [-3, 0, 4],
        [-8, -5, -1],
        [-7, -3, 0],
        [0, 4, 7],
        [-5, 0, 4],
        [0, 4, 7],
      ];
      const bassNotes = [0, -5, -3, -8, -7, 0, -5, 0];

      const tick = () => {
        if (!this.ctx || !this.enabled || this.ctx.state !== "running") return;
        const now = this.ctx.currentTime;
        this.nextThump = Math.max(this.nextThump, now);
        this.nextBeat = Math.max(this.nextBeat, now);
        this.nextWind = Math.max(this.nextWind, now);

        // 1. Royal Enfield Bullet single-cylinder thump
        while (this.nextThump < now + 0.14) {
          if (this.engineActive) {
            const v = 0.36 + Math.random() * 0.11;
            this._playBuf(this.thumpBuf, this.nextThump, v, this.bikeFilter);
          }
          const cadence = 1 / (7.2 + this.bikeSpeed * 1.95);
          this.nextThump += cadence * (0.97 + Math.random() * 0.06);
        }

        // Gentle synthesized mountain winter breeze while riding fast
        while (this.nextWind < now + 0.28) {
          const wVol = this.engineActive ? 0.015 + Math.min(0.055, this.bikeSpeed * 0.004) : 0.012;
          this._playBuf(this.noiseBuf, this.nextWind, wVol, this.windGain, "bandpass", 520 + this.bikeSpeed * 28, 0.28);
          this.nextWind += 0.24;
        }

        // Duck motorcycle softly as village carol / Kerala Chenda troupe swells
        if (this.bikeGain) {
          const targetBike = this.engineActive ? Math.max(0.24, 0.90 - this.carolVol * 0.62) : 0;
          this.bikeGain.gain.setTargetAtTime(targetBike, now, 0.08);
        }

        // 2. Spatial Carol & Finale Score (strictly silent on open highway unless passing carol/sleigh/house!)
        if (this.carolGain) {
          const targetCarol = this.finaleMode
            ? 0.42
            : this.sleighMode
            ? 0.28
            : this.carolVol * 0.78;
          this.carolGain.gain.setTargetAtTime(targetCarol, now, 0.12);
        }

        while (this.nextBeat < now + 0.18) {
          const hasMusicalPresence = this.carolVol > 0.02 || this.sleighMode || this.finaleMode;
          if (hasMusicalPresence) {
            const k = this.beatIdx % 64;
            const bar = Math.floor(k / 8);
            const step = k % 8;

            const note = melody[k];
            if (note !== _) {
              const leadVol = this.carolVol > 0.15 || this.finaleMode ? 0.13 : 0.09;
              this._playBell(hz(note), this.nextBeat, 0.52, leadVol, this.carolGain);
              if ((this.sleighMode || this.finaleMode) && step % 2 === 0) {
                this._playBell(hz(note + 12), this.nextBeat + 0.04, 0.36, 0.055, this.carolGain);
              }
            }

            if (step === 0) {
              const chord = chords[bar];
              for (const cNote of chord) {
                this._playChoir(hz(cNote), this.nextBeat, 1.65, 0.042, this.carolGain);
              }
              this._playTone(hz(bassNotes[bar] - 12), this.nextBeat, 1.4, 0.10, "triangle", 340, this.carolGain);
            }

            // Kerala Carol Troupe spatial Chenda drum + Ilathalam brass rhythm!
            if (this.carolVol > 0.12) {
              if (step === 0 || step === 3 || step === 4 || step === 6) {
                this._playChenda(this.nextBeat, 0.22 * this.carolVol + 0.06, step === 0 || step === 4);
              }
              if (step === 2 || step === 6) {
                // Ilathalam tiny brass cymbal chime
                this._playBell(3520, this.nextBeat, 0.14, 0.03 * this.carolVol, this.carolGain);
              }
            } else if (step === 0 || step === 4) {
              this._playBuf(this.thumpBuf, this.nextBeat, 0.14, this.carolGain);
            }

            // Subtle sleigh-bell jingles near sleigh & finale
            if ((this.sleighMode || this.finaleMode) && step % 2 === 1) {
              this._playBuf(this.noiseBuf, this.nextBeat, 0.052, this.carolGain, "highpass", 6800, 0.065);
            }
          }

          this.nextBeat += 0.22;
          this.beatIdx++;
        }
      };
      this._tick = tick;
      this.timerId = setInterval(tick, 30);
    }

    playHoHo() {
      if (!this.enabled || !this._ensureContext() || this.ctx.state !== "running") return;
      [0, 0.3, 0.6].forEach((d, i) => {
        const t0 = this.ctx.currentTime + d;
        const osc = this.ctx.createOscillator();
        const filt = this.ctx.createBiquadFilter();
        const g = this.ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(175 - i * 14, t0);
        osc.frequency.exponentialRampToValueAtTime(98, t0 + 0.24);
        filt.type = "bandpass";
        filt.frequency.value = 510;
        filt.Q.value = 2.8;
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.linearRampToValueAtTime(0.45, t0 + 0.04);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.26);
        osc.connect(filt).connect(g).connect(this.comp);
        osc.start(t0);
        osc.stop(t0 + 0.28);
      });
    }

    playFireworkPop(intensity = 0.35) {
      if (!this.enabled || !this._ensureContext() || this.ctx.state !== "running") return;
      const t0 = this.ctx.currentTime + 0.03;
      const src = this.ctx.createBufferSource();
      const f = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      src.buffer = this.boomBuf;
      f.frequency.value = 340;
      g.gain.setValueAtTime(intensity, t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.85);
      src.connect(f).connect(g).connect(this.comp);
      src.start(t0);

      for (let i = 0; i < 8; i++) {
        this._playBuf(this.noiseBuf, t0 + 0.18 + Math.random() * 0.65, 0.02 + intensity * Math.random() * 0.15, this.comp, "highpass", 3500);
      }
    }

    playHorn() {
      if (!this.enabled || !this._ensureContext() || this.ctx.state !== "running") return;
      const now = this.ctx.currentTime;
      const beep = (start, dur) => {
        const osc = this.ctx.createOscillator();
        const bp = this.ctx.createBiquadFilter();
        const g = this.ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(415, start);
        bp.type = "bandpass";
        bp.frequency.value = 960;
        g.gain.setValueAtTime(0.0001, start);
        g.gain.linearRampToValueAtTime(0.18, start + 0.015);
        g.gain.setValueAtTime(0.18, start + dur - 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, start + dur);
        osc.connect(bp).connect(g).connect(this.comp);
        osc.start(start);
        osc.stop(start + dur + 0.02);
      };
      beep(now, 0.085);
      beep(now + 0.13, 0.13);
    }

    playStandClunk() {
      if (!this.enabled || !this._ensureContext() || this.ctx.state !== "running") return;
      const now = this.ctx.currentTime;
      [
        [now, 520, 0.055, 0.16],
        [now + 0.075, 290, 0.09, 0.22],
      ].forEach(([t0, freq, dur, vol]) => {
        const osc = this.ctx.createOscillator();
        const bp = this.ctx.createBiquadFilter();
        const g = this.ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, t0);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.42, t0 + dur);
        bp.type = "bandpass";
        bp.frequency.value = 1100;
        bp.Q.value = 1.6;
        g.gain.setValueAtTime(vol, t0);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + dur + 0.02);
        osc.connect(bp).connect(g).connect(this.comp);
        osc.start(t0);
        osc.stop(t0 + dur + 0.04);
      });
      this._playBuf(this.noiseBuf, now + 0.07, 0.08, this.comp, "lowpass", 900);
    }

    playEngineStop() {
      if (!this.enabled || !this._ensureContext() || this.ctx.state !== "running") return;
      const now = this.ctx.currentTime;
      [0, 0.14, 0.31].forEach((d, idx) => {
        const g = this.ctx.createGain();
        const src = this.ctx.createBufferSource();
        src.buffer = this.thumpBuf;
        g.gain.setValueAtTime(0.28 * (1 - idx * 0.28), now + d);
        g.gain.exponentialRampToValueAtTime(0.001, now + d + 0.12);
        src.connect(g).connect(this.bikeFilter);
        src.start(now + d);
      });
      this._playBuf(this.noiseBuf, now + 0.05, 0.05, this.comp, "bandpass", 1800);
    }

    playBoopSneeze() {
      if (!this.enabled || !this._ensureContext() || this.ctx.state !== "running") return;
      const now = this.ctx.currentTime;
      const boop = this.ctx.createOscillator();
      const bg = this.ctx.createGain();
      boop.type = "sine";
      boop.frequency.setValueAtTime(420, now);
      boop.frequency.exponentialRampToValueAtTime(760, now + 0.075);
      bg.gain.setValueAtTime(0.22, now);
      bg.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      boop.connect(bg).connect(this.comp);
      boop.start(now);
      boop.stop(now + 0.12);
      this._playBuf(this.noiseBuf, now + 0.16, 0.09, this.comp, "bandpass", 1600);
      this._playBuf(this.noiseBuf, now + 0.38, 0.28, this.comp, "bandpass", 2400);
      this._playBuf(this.noiseBuf, now + 0.40, 0.18, this.comp, "highpass", 4200);
      const choo = this.ctx.createOscillator();
      const cg = this.ctx.createGain();
      choo.type = "triangle";
      choo.frequency.setValueAtTime(460, now + 0.36);
      choo.frequency.exponentialRampToValueAtTime(140, now + 0.56);
      cg.gain.setValueAtTime(0.18, now + 0.36);
      cg.gain.exponentialRampToValueAtTime(0.001, now + 0.58);
      choo.connect(cg).connect(this.comp);
      choo.start(now + 0.36);
      choo.stop(now + 0.6);
    }

    playJingle() {
      if (!this.enabled || !this._ensureContext() || this.ctx.state !== "running") return;
      const now = this.ctx.currentTime;
      [0, 0.09, 0.18, 0.31].forEach((d, i) => {
        const f = [2093, 2637, 2349, 3136][i];
        this._playBell(f, now + d, 0.26, 0.11, this.comp);
        this._playBuf(this.noiseBuf, now + d, 0.055, this.comp, "highpass", 6500);
      });
    }

    playTwinkle() {
      if (!this.enabled || !this._ensureContext() || this.ctx.state !== "running") return;
      const now = this.ctx.currentTime;
      [1318, 1760, 2637].forEach((f, i) => {
        this._playBell(f, now + i * 0.065, 0.28, 0.1, this.comp);
      });
    }

    playChuckle() {
      if (!this.enabled || !this._ensureContext() || this.ctx.state !== "running") return;
      const now = this.ctx.currentTime;
      this._playBuf(this.noiseBuf, now, 0.05, this.comp, "bandpass", 1400);
      [0.08, 0.26].forEach((d, i) => {
        const osc = this.ctx.createOscillator();
        const filt = this.ctx.createBiquadFilter();
        const g = this.ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(192 + i * 18, now + d);
        osc.frequency.exponentialRampToValueAtTime(128, now + d + 0.15);
        filt.type = "bandpass";
        filt.frequency.value = 580;
        filt.Q.value = 2.4;
        g.gain.setValueAtTime(0.001, now + d);
        g.gain.linearRampToValueAtTime(0.28, now + d + 0.03);
        g.gain.exponentialRampToValueAtTime(0.001, now + d + 0.16);
        osc.connect(filt).connect(g).connect(this.comp);
        osc.start(now + d);
        osc.stop(now + d + 0.18);
      });
    }

    playLanternChime() {
      if (!this.enabled || !this._ensureContext() || this.ctx.state !== "running") return;
      const now = this.ctx.currentTime;
      [587.3, 784.0, 987.8, 1174.7, 1568.0].forEach((f, i) => {
        this._playBell(f, now + i * 0.06, 0.55, 0.1, this.comp);
      });
    }

    playBootTap() {
      if (!this.enabled || !this._ensureContext() || this.ctx.state !== "running") return;
      const now = this.ctx.currentTime;
      [0, 0.17].forEach((d, i) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(240 + i * 65, now + d);
        osc.frequency.exponentialRampToValueAtTime(95, now + d + 0.11);
        g.gain.setValueAtTime(0.28, now + d);
        g.gain.exponentialRampToValueAtTime(0.001, now + d + 0.13);
        osc.connect(g).connect(this.comp);
        osc.start(now + d);
        osc.stop(now + d + 0.14);
      });
    }
  }

  global.AudioEngine3D = AudioEngine3D;
})(window);
