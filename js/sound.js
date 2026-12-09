/**
 * Playful Ground - Procedural Sound & Audio Engine
 * Pure Web Audio API Synth (Zero external latency / 100% reliable)
 */

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.bgmGain = null;
    this.sfxGain = null;
    this.isPlaying = false;
    this.soundEnabled = false;
    this.timer = null;
    this.chordStep = 0;
  }

  init() {
    if (this.ctx) return;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AudioContext();

    // Master volume nodes
    this.bgmGain = this.ctx.createGain();
    this.bgmGain.gain.setValueAtTime(0.12, this.ctx.currentTime);
    this.bgmGain.connect(this.ctx.destination);

    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.setValueAtTime(0.2, this.ctx.currentTime);
    this.sfxGain.connect(this.ctx.destination);
  }

  enable(enable = true) {
    this.soundEnabled = enable;
    if (enable) {
      this.init();
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      this.startAmbientSynth();
    } else {
      this.stopAmbientSynth();
    }
  }

  toggle() {
    this.enable(!this.soundEnabled);
    return this.soundEnabled;
  }

  // Futuristic Ambient Pad & Minimal Arp
  startAmbientSynth() {
    if (this.isPlaying || !this.soundEnabled) return;
    this.isPlaying = true;

    // Ambient chords (Frequencies in Hz: E-maj9 / C#m7 / A-maj7)
    const chords = [
      [164.81, 246.94, 329.63, 493.88], // E3, B3, E4, B4
      [138.59, 207.65, 277.18, 415.30], // C#3, G#3, C#4, G#4
      [110.00, 164.81, 220.00, 329.63], // A2, E3, A3, E4
      [123.47, 185.00, 246.94, 369.99], // B2, F#3, B3, F#4
    ];

    const playStep = () => {
      if (!this.isPlaying || !this.soundEnabled || !this.ctx) return;

      const chord = chords[this.chordStep % chords.length];
      const now = this.ctx.currentTime;

      // Soft ambient chord swell
      chord.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();

        osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, now);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(800 + Math.sin(now) * 200, now);

        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(0.04, now + 1.2);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.8);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.bgmGain);

        osc.start(now);
        osc.stop(now + 4.0);
      });

      // Subtle high-tech beep ping
      if (Math.random() > 0.4) {
        const highOsc = this.ctx.createOscillator();
        const highGain = this.ctx.createGain();
        highOsc.type = 'sine';
        highOsc.frequency.setValueAtTime(chord[chord.length - 1] * 2, now + 0.6);
        highGain.gain.setValueAtTime(0.015, now + 0.6);
        highGain.exponentialRampToValueAtTime(0.0001, now + 1.5);

        highOsc.connect(highGain);
        highGain.connect(this.bgmGain);
        highOsc.start(now + 0.6);
        highOsc.stop(now + 1.6);
      }

      this.chordStep++;
      this.timer = setTimeout(playStep, 3500);
    };

    playStep();
  }

  stopAmbientSynth() {
    this.isPlaying = false;
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }

  // Hover sound - delicate futuristic blip
  playHover() {
    if (!this.soundEnabled || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.exponentialRampToValueAtTime(1320, now + 0.05);

      gain.gain.setValueAtTime(0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(now);
      osc.stop(now + 0.06);
    } catch (e) {}
  }

  // Click sound - solid cyber click
  playClick() {
    if (!this.soundEnabled || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.08);

      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(now);
      osc.stop(now + 0.09);
    } catch (e) {}
  }

  // Warp / Laser sound
  playLaser() {
    if (!this.soundEnabled || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(1400, now);
      osc.frequency.exponentialRampToValueAtTime(150, now + 0.15);

      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(now);
      osc.stop(now + 0.16);
    } catch (e) {}
  }

  // Bubble Pop sound - crisp, cute, resonant pop
  playBubblePop() {
    if (!this.soundEnabled || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      // Randomize pitch slightly for organic popping feel
      const baseFreq = 420 + Math.random() * 260;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 2.2, now + 0.035);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.7, now + 0.09);

      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.1);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(now);
      osc.stop(now + 0.11);
    } catch (e) {}
  }

  // Toast notification sound - clean pleasant chime
  playToast() {
    if (!this.soundEnabled || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      [659.25, 987.77].forEach((freq, idx) => { // E5, B5
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const delay = idx * 0.08;

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + delay);

        gain.gain.setValueAtTime(0.09, now + delay);
        gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.25);

        osc.connect(gain);
        gain.connect(this.sfxGain);

        osc.start(now + delay);
        osc.stop(now + delay + 0.28);
      });
    } catch (e) {}
  }

  // Musical Bubble Letter Chime (C5 to D6 scale for P-O-R-T-F-O-L-I-O)
  playBubbleLetterChime(noteIndex = 0) {
    if (!this.soundEnabled || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const scale = [523.25, 587.33, 659.25, 698.46, 783.99, 880.00, 987.77, 1046.50, 1174.66];
      const freq = scale[noteIndex % scale.length];

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      // Slight pitch bend up then down for super cute bouncy chime
      osc.frequency.exponentialRampToValueAtTime(freq * 1.08, now + 0.04);
      osc.frequency.exponentialRampToValueAtTime(freq, now + 0.12);

      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.45);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(now);
      osc.stop(now + 0.48);
    } catch (e) {}
  }
}

window.soundEngine = new SoundEngine();
