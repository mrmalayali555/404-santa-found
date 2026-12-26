/**
 * audio3d.js — 100% Pure Web Audio API Sound & Music Synthesizer (Zero MP3/WAV Files).
 * Synthesizes:
 * - Royal Enfield Bullet single-cylinder thump & idle purr + horn
 * - Spatial distance-faded original Christmas Carol (choir + bass + sleigh bell percussion)
 * - Finale Jingle Bells celesta melody when Santa walks up to his house
 * - Deep "Ho Ho Ho!" formant laugh & realistic paced firework booms/crackles
 */
(function (global) {
  class AudioEngine3D {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.carolGain = null;
      this.bikeGain = null;
      this.thumpBuf = null;
      this.noiseBuf = null;
      this.boomBuf = null;

      this.enabled = true; // Sound ON by default (auto-resumes on first gesture)
      this.nextThump = 0;
      this.nextBeat = 0;
      this.beatIdx = 0;
      this.timerId = null;

      this.engineActive = true;
      this.bikeSpeed = 0;
      this.carolVol = 0;
      this.finaleMode = false;
      this._unlockBound = false;

      // Support user's carol.mp3 with distance-based volume fade + automatic procedural fallback
      this.hasSong = typeof Audio !== "undefined";
      this.song = null;
      if (this.hasSong) {
        this.song = new Audio("carol.mp3");
        this.song.loop = true;
        this.song.volume = 0;
        this.song.onerror = () => {
          this.hasSong = false;
        };
      }
    }

    initDefault() {
      this._ensureContext();
      this._startScheduler();
      this._bindAutoUnlock();
    }

    isPendingUnlock() {
      return Boolean(this.enabled && this.ctx && this.ctx.state === "suspended");
    }

    unlockNow() {
      this._ensureContext();
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      if (this.enabled && this.hasSong && this.song && this.carolVol > 0.01 && this.song.paused) {
        this.song.play().catch(() => {});
      }
    }

    _bindAutoUnlock() {
      if (this._unlockBound || typeof window === "undefined") return;
      this._unlockBound = true;
      const unlock = () => this.unlockNow();
      window.addEventListener("pointerdown", unlock, { passive: true });
      window.addEventListener("keydown", unlock, { passive: true });
    }

    _ensureContext() {
      if (!this.ctx) {
        const AC = global.AudioContext || global.webkitAudioContext;
        if (!AC) return false;
        this.ctx = new AC();

        const comp = this.ctx.createDynamicsCompressor();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.enabled ? 0.85 : 0;
        comp.connect(this.master);
        this.master.connect(this.ctx.destination);

        this.carolGain = this.ctx.createGain();
        this.carolGain.gain.value = 0;
        this.carolGain.connect(comp);

        const lp = this.ctx.createBiquadFilter();
        lp.frequency.value = 880;
        this.bikeGain = this.ctx.createGain();
        this.bikeGain.gain.value = 0.72;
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
            0.45 * Math.sin(2 * Math.PI * 164 * x) * Math.exp(-x * 38) +
            0.45 * (Math.random() * 2 - 1) * Math.exp(-x * 75)
        );
        this.noiseBuf = makeBuf(0.28, () => Math.random() * 2 - 1);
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
      if (!this.enabled && this.song && !this.song.paused) {
        this.song.pause();
      }
      return this.enabled;
    }

    setState({ engineActive, bikeSpeed, carolVol, finaleMode }) {
      this.engineActive = engineActive;
      this.bikeSpeed = bikeSpeed;
      this.carolVol = carolVol;
      this.finaleMode = finaleMode;

      // Drive distance-faded carol.mp3 smoothly (quiet far away, loud near Carol Chalet & Kerala troupe)
      if (this.hasSong && this.song) {
        const targetSongVol = this.enabled ? Math.min(1, Math.max(0, carolVol)) : 0;
        this.song.volume = targetSongVol;
        if (targetSongVol > 0.01 && (!this.ctx || this.ctx.state === "running")) {
          if (this.song.paused) this.song.play().catch(() => {});
        } else if (!this.song.paused) {
          this.song.pause();
          if (!this.enabled || carolVol <= 0.005) this.song.currentTime = 0;
        }
      }
    }

    _playBuf(buf, when, vol, dest, filterType, freq) {
      if (!this.ctx || this.ctx.state !== "running") return;
      const src = this.ctx.createBufferSource();
      const g = this.ctx.createGain();
      src.buffer = buf;
      g.gain.setValueAtTime(vol, when);
      if (filterType) {
        const f = this.ctx.createBiquadFilter();
        f.type = filterType;
        f.frequency.value = freq;
        g.gain.exponentialRampToValueAtTime(0.001, when + 0.09);
        src.connect(f).connect(g).connect(dest);
      } else {
        src.connect(g).connect(dest);
      }
      src.start(when);
    }

    _playTone(freq, when, dur, vol, type, cut, dest) {
      if (!this.ctx || this.ctx.state !== "running") return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      const filt = this.ctx.createBiquadFilter();
      const lfo = this.ctx.createOscillator();
      const lfoG = this.ctx.createGain();

      osc.type = type;
      osc.frequency.value = freq;
      lfo.frequency.value = 5.0;
      lfoG.gain.value = freq * 0.007;
      lfo.connect(lfoG).connect(osc.frequency);
      filt.frequency.value = cut;

      g.gain.setValueAtTime(0.0001, when);
      g.gain.linearRampToValueAtTime(vol, when + 0.04);
      g.gain.exponentialRampToValueAtTime(0.001, when + dur);

      osc.connect(filt).connect(g).connect(dest);
      osc.start(when);
      lfo.start(when);
      osc.stop(when + dur + 0.02);
      lfo.stop(when + dur + 0.02);
    }

    _startScheduler() {
      if (this.timerId) return;
      const hz = (n) => 293.66 * Math.pow(2, n / 12);
      const _ = null;
      const carolTune = [
        7, 7, 9, 11, 9, 7, 4, _, 4, 7, _, _,
        5, 5, 7, 9, 7, 5, 2, _, 4, 5, _, _,
        7, 9, 11, 12, _, 11, 9, 11, 9, 7, _, 4,
        5, 4, 2, 7, 5, 4, 2, _, 0, 0, _, _,
      ];
      const carolChords = [
        [0, 4, 7], [0, 4, 7], [5, 9, 12], [7, 11, 14],
        [0, 4, 7], [-3, 0, 4], [5, 9, 12], [0, 4, 7],
      ];

      this.timerId = setInterval(() => {
        if (!this.ctx || !this.enabled || this.ctx.state !== "running") return;
        const now = this.ctx.currentTime;
        this.nextThump = Math.max(this.nextThump, now);
        this.nextBeat = Math.max(this.nextBeat, now);

        // 1. Royal Enfield Bullet single-cylinder thump
        while (this.nextThump < now + 0.14) {
          if (this.engineActive) {
            const v = 0.36 + Math.random() * 0.12;
            this._playBuf(this.thumpBuf, this.nextThump, v, this.bikeFilter);
          }
          const cadence = 1 / (7.5 + this.bikeSpeed * 1.9);
          this.nextThump += cadence * (0.97 + Math.random() * 0.06);
        }

        // Duck bike gently when carol choir is loud
        if (this.bikeGain) {
          const targetBike = this.engineActive ? Math.max(0.22, 0.92 - this.carolVol * 0.65) : 0;
          this.bikeGain.gain.setTargetAtTime(targetBike, now, 0.08);
        }

        // 2. Synthesized Carol Choir (fallback if carol.mp3 missing) & Finale Celebration Music
        if (this.carolGain) {
          const synthCarol = this.hasSong ? 0 : this.carolVol;
          const targetMusic = this.finaleMode ? 0.36 : synthCarol;
          this.carolGain.gain.setTargetAtTime(targetMusic, now, 0.1);
        }

        while (this.nextBeat < now + 0.18) {
          const k = this.beatIdx % 48;
          const step = k % 6;
          if (carolTune[k] !== _) {
            this._playTone(hz(carolTune[k]), this.nextBeat, 0.48, 0.14, "triangle", 3400, this.carolGain);
          }
          if (step === 0) {
            const chord = carolChords[Math.floor(k / 6)];
            for (const n of chord) {
              this._playTone(hz(n - 12), this.nextBeat, 1.25, 0.045, "sawtooth", 820, this.carolGain);
            }
          }
          if (step === 0 || step === 3) {
            this._playBuf(this.thumpBuf, this.nextBeat, 0.25, this.carolGain);
          }
          if (step === 2 || step > 3) {
            this._playBuf(this.noiseBuf, this.nextBeat, 0.14, this.carolGain, "bandpass", 1800);
          }
          this._playBuf(this.noiseBuf, this.nextBeat, step % 3 ? 0.025 : 0.06, this.carolGain, "highpass", 7500);

          this.nextBeat += 0.21;
          this.beatIdx++;
        }
      }, 30);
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

      for (let i = 0; i < 10; i++) {
        this._playBuf(this.noiseBuf, t0 + 0.18 + Math.random() * 0.65, 0.02 + intensity * Math.random() * 0.16, this.comp, "highpass", 3500);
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
      // Metallic side-stand spring detent click + cobblestone pad touch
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
      // Cute boop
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
      // Inhale gasp ("ah-") then comic sneeze ("-CHOO!")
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
        this._playTone(f, now + d, 0.26, 0.11, "sine", 8000, this.comp);
        this._playBuf(this.noiseBuf, now + d, 0.055, this.comp, "highpass", 6500);
      });
    }

    playTwinkle() {
      if (!this.enabled || !this._ensureContext() || this.ctx.state !== "running") return;
      const now = this.ctx.currentTime;
      [1318, 1760, 2637].forEach((f, i) => {
        this._playTone(f, now + i * 0.065, 0.28, 0.1, "triangle", 7500, this.comp);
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
        this._playTone(f, now + i * 0.06, 0.55, 0.1, "sine", 7000, this.comp);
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
