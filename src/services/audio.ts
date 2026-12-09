// Web Audio Luxury Synthesizer Engine
class SoundEngine {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;

  constructor() {
    // Initialized on first user interaction to comply with browser autoplay policies
  }

  private initContext() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  // Velvet spray vaporisation sound (filtered atomization burst)
  public playSpray() {
    if (this.isMuted) return;
    try {
      this.initContext();
      if (!this.ctx) return;

      const bufferSize = this.ctx.sampleRate * 0.35;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);

      // Pinkish noise generator with envelope
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        const env = Math.sin((i / bufferSize) * Math.PI) * Math.exp(-i / (bufferSize * 0.6));
        data[i] = white * env * 0.18;
      }

      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      // Bandpass filter to simulate fine aerosol mist
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(3200, this.ctx.currentTime);
      filter.Q.setValueAtTime(1.8, this.ctx.currentTime);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.35);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      noise.start();
    } catch {
      // Audio fallback silent
    }
  }

  // Florentine bronze crystal bell / gold chime chord
  public playChime(pitchMultiplier: number = 1.0) {
    if (this.isMuted) return;
    try {
      this.initContext();
      if (!this.ctx) return;

      const baseFreq = 587.33 * pitchMultiplier; // D5
      const harmonics = [1, 1.5, 2.01, 2.76, 4.05];
      const gains = [0.12, 0.08, 0.05, 0.03, 0.02];

      harmonics.forEach((h, index) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(baseFreq * h, this.ctx.currentTime);

        const duration = 1.4 - index * 0.15;
        gain.gain.setValueAtTime(gains[index], this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start();
        osc.stop(this.ctx.currentTime + duration);
      });
    } catch {
      // Audio fallback
    }
  }

  // Antique keyhole unlock sound: mechanical click followed by golden chime
  public playKeyholeUnlock() {
    if (this.isMuted) return;
    try {
      this.initContext();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;

      // Tumbler click
      const osc = this.ctx.createOscillator();
      const clickGain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.exponentialRampToValueAtTime(45, now + 0.08);
      clickGain.gain.setValueAtTime(0.2, now);
      clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      osc.connect(clickGain);
      clickGain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.09);

      // Celestial ascending chime
      const chords = [440, 554.37, 659.25, 880];
      chords.forEach((freq, idx) => {
        if (!this.ctx) return;
        const chordOsc = this.ctx.createOscillator();
        const chordGain = this.ctx.createGain();

        chordOsc.type = 'sine';
        chordOsc.frequency.setValueAtTime(freq, now + 0.1 + idx * 0.06);

        chordGain.gain.setValueAtTime(0.08, now + 0.1 + idx * 0.06);
        chordGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.8 + idx * 0.06);

        chordOsc.connect(chordGain);
        chordGain.connect(this.ctx.destination);

        chordOsc.start(now + 0.1 + idx * 0.06);
        chordOsc.stop(now + 2.0);
      });
    } catch {
      // Audio fallback
    }
  }
}

export const luxuryAudio = new SoundEngine();
