'use strict';

class DinerSound {
  muted = false;

  wake() {
    if (!this.audio) {
      const Context = window.AudioContext || window.webkitAudioContext;
      if (!Context) return;
      this.audio = new Context();
      this.output = this.audio.createGain();
      this.output.gain.value = .42;
      this.output.connect(this.audio.destination);
      this.grit = this.audio.createBuffer(1, this.audio.sampleRate, this.audio.sampleRate);
      const data = this.grit.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    if (this.audio.state === 'suspended') this.audio.resume().catch(() => {});
  }

  tone(from, to, duration, volume, shape = 'sine', delay = 0) {
    const t = this.audio.currentTime + delay;
    const amp = this.audio.createGain();
    const source = this.audio.createOscillator();
    source.type = shape;
    source.frequency.setValueAtTime(from, t);
    source.frequency.exponentialRampToValueAtTime(to, t + duration);
    amp.gain.setValueAtTime(.001, t);
    amp.gain.linearRampToValueAtTime(volume, t + Math.min(.009, duration * .3));
    amp.gain.exponentialRampToValueAtTime(.001, t + duration);
    source.connect(amp).connect(this.output);
    source.start(t);
    source.stop(t + duration + .01);
  }

  noise(frequency, duration, volume, delay = 0) {
    const t = this.audio.currentTime + delay;
    const source = this.audio.createBufferSource();
    const filter = this.audio.createBiquadFilter();
    const amp = this.audio.createGain();
    source.buffer = this.grit;
    filter.type = 'bandpass';
    filter.frequency.value = frequency;
    filter.Q.value = .78;
    amp.gain.setValueAtTime(.001, t);
    amp.gain.linearRampToValueAtTime(volume, t + .012);
    amp.gain.exponentialRampToValueAtTime(.001, t + duration);
    source.connect(filter).connect(amp).connect(this.output);
    source.start(t, Math.random() * .5);
    source.stop(t + duration + .01);
  }

  play(name) {
    if (this.muted || !this.audio) return;
    switch (name) {
      case 'start':
        [196, 293.66, 392].forEach((note, i) => this.tone(note, note * .997, .20, .13, 'triangle', i * .073));
        break;
      case 'step': this.noise(300 + Math.random() * 120, .068, .046); break;
      case 'tick': this.tone(565, 390, .046, .035, 'triangle'); break;
      case 'release': this.tone(238, 86, .18, .12, 'triangle'); this.noise(990, .10, .063); break;
      case 'land': this.tone(113, 39, .23, .26); this.noise(320, .17, .20); this.tone(940, 730, .11, .05, 'triangle'); break;
      case 'knock': this.tone(140, 49, .16, .20, 'triangle'); this.noise(625, .11, .10); break;
      case 'knockout': this.tone(210, 43, .29, .25, 'triangle'); this.noise(420, .14, .15); this.tone(610, 290, .2, .08, 'square', .08); break;
      case 'regen': this.tone(244, 366, .12, .072, 'triangle'); this.tone(410, 615, .20, .085, 'triangle', .09); break;
      case 'chase': this.tone(250, 390, .10, .092, 'triangle'); this.tone(396, 515, .16, .078, 'triangle', .095); break;
      case 'bonus': this.tone(698, 748, .12, .104, 'triangle'); this.tone(1047, 1058, .18, .086, 'sine', .085); break;
      case 'rail': this.noise(330, .26, .16); this.tone(98, 62, .27, .11, 'sawtooth'); this.tone(870, 420, .12, .13, 'triangle', .25); break;
      case 'pepper': this.noise(2550, .34, .21); this.noise(640, .19, .05); break;
      case 'stall': this.tone(218, 64, .28, .13, 'square'); this.noise(1260, .18, .12); break;
      case 'scrub': this.tone(97, 74, .32, .102, 'sawtooth'); this.tone(78, 55, .29, .095, 'triangle', .16); break;
      case 'motor': this.tone(78, 66, .28, .08, 'sawtooth'); this.noise(255, .22, .095); break;
      case 'cart': this.tone(805, 835, .12, .095, 'triangle'); this.tone(1160, 1085, .18, .087, 'sine', .105); break;
      case 'rattle': this.noise(1700, .09, .085); this.tone(497, 460, .13, .07, 'triangle', .065); break;
      case 'bump': this.tone(230, 52, .35, .19, 'triangle'); this.noise(540, .19, .10); break;
      case 'bell':
        this.tone(885, 883, .48, .20); this.tone(1641, 1634, .23, .078); this.tone(2350, 2340, .16, .043);
        break;
      case 'combo':
      case 'victory': {
        const notes = name === 'combo' ? [440, 554.37, 659.25, 880] : [196, 246.94, 293.66, 392, 369.99, 440, 587.33, 783.99];
        notes.forEach((note, i) => this.tone(note, note * .998, i === notes.length - 1 ? .75 : .25, .148, 'triangle', i * .093));
        break;
      }
    }
  }
}
