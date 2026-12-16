// Market sounds made from oscillators: a struck bowl for a find (rising
// with the streak), a dull thock for a wrong tap, a soft chime for a hint.
// No audio files, nothing loaded; the context wakes on the first gesture.

export class MarketSounds {
  constructor() {
    this.context = null;
    this.muted = false;
  }

  wake() {
    if (!this.context) {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (AudioCtor) this.context = new AudioCtor();
    }
    if (this.context?.state === 'suspended') this.context.resume();
  }

  tone(frequency, seconds, type = 'sine', gain = 0.12, delay = 0) {
    if (!this.context || this.muted) return;
    const start = this.context.currentTime + delay;
    const oscillator = this.context.createOscillator();
    const envelope = this.context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    envelope.gain.setValueAtTime(gain, start);
    envelope.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    oscillator.connect(envelope).connect(this.context.destination);
    oscillator.start(start);
    oscillator.stop(start + seconds + 0.02);
  }

  found(streak) {
    const base = 660 * Math.pow(1.059, Math.min(streak, 8));
    this.tone(base, 0.5, 'sine', 0.14);
    this.tone(base * 2, 0.32, 'sine', 0.05);
    this.tone(base * 1.5, 0.42, 'triangle', 0.07, 0.07);
  }

  wrong() {
    this.tone(150, 0.16, 'square', 0.045);
    this.tone(98, 0.22, 'sine', 0.09, 0.02);
  }

  hint() {
    this.tone(880, 0.35, 'sine', 0.07);
    this.tone(1174, 0.45, 'sine', 0.06, 0.12);
  }

  sceneComplete() {
    [523, 659, 784, 1046].forEach((note, i) => this.tone(note, 0.55, 'triangle', 0.1, i * 0.11));
  }

  campaignComplete() {
    [523, 659, 784, 1046, 784, 1046, 1318].forEach((note, i) => this.tone(note, 0.7, 'triangle', 0.1, i * 0.14));
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }
}
