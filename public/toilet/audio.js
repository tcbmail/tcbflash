"use strict";

function makeSounds() {
  let audio;
  let volume;
  let noise;
  let muted = false;

  function unlock() {
    if (!audio) {
      const Context = window.AudioContext || window.webkitAudioContext;
      if (!Context) return;
      try {
        audio = new Context();
        volume = audio.createGain();
        volume.gain.value = muted ? 0 : .42;
        volume.connect(audio.destination);
        noise = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate);
        const samples = noise.getChannelData(0);
        for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
      } catch {
        audio = undefined;
        return;
      }
    }
    if (audio.state !== "running") audio.resume().catch(() => {});
  }

  function mute(value) {
    muted = value;
    if (audio) volume.gain.setTargetAtTime(muted ? 0 : .42, audio.currentTime, .015);
  }

  function tone(from, to, length, gain, delay = 0, type = "sine") {
    if (!audio || muted) return;
    const start = audio.currentTime + delay;
    const oscillator = audio.createOscillator();
    const envelope = audio.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(from, start);
    oscillator.frequency.exponentialRampToValueAtTime(to, start + length);
    envelope.gain.setValueAtTime(.001, start);
    envelope.gain.exponentialRampToValueAtTime(gain, start + .015);
    envelope.gain.exponentialRampToValueAtTime(.001, start + length);
    oscillator.connect(envelope).connect(volume);
    oscillator.start(start);
    oscillator.stop(start + length + .02);
  }

  function spray(from, to, length, gain, delay = 0, type = "bandpass") {
    if (!audio || muted) return;
    const start = audio.currentTime + delay;
    const source = audio.createBufferSource();
    const filter = audio.createBiquadFilter();
    const envelope = audio.createGain();
    source.buffer = noise;
    filter.type = type;
    filter.Q.value = .75;
    filter.frequency.setValueAtTime(from, start);
    filter.frequency.exponentialRampToValueAtTime(to, start + length);
    envelope.gain.setValueAtTime(.001, start);
    envelope.gain.exponentialRampToValueAtTime(gain, start + Math.min(.12, length / 3));
    envelope.gain.exponentialRampToValueAtTime(.001, start + length);
    source.connect(filter).connect(envelope).connect(volume);
    source.start(start);
    source.stop(start + length + .02);
  }

  function chord(notes, step, length, gain) {
    notes.forEach((note, i) => tone(note, note * .999, length, gain, step * i, "triangle"));
  }

  return {
    unlock,
    mute,
    start() { chord([392, 523, 659], .065, .24, .1); },
    flush(size) {
      tone(176, 89, .07, .13, 0, "triangle");
      spray(320 + size * 55, 1300 + size * 290, .53 + size * .044, .10 + size * .039, .02);
      if (size >= 3) {
        tone(79, 139, .50 + size * .04, .17, .06, "triangle");
        spray(1100, 420, .59, .20, .33, "lowpass");
      }
      if (size >= 5) chord([196, 262, 294, 392], .106, .36, .13);
    },
    plop(index) {
      const pitch = 310 + index * 36;
      tone(pitch, 65 + index * 14, .15, .25);
      tone(pitch * 1.43, pitch / 2, .05, .07, .019, "triangle");
    },
    lid(big) {
      tone(big ? 174 : 219, 55, .11, big ? .29 : .16, 0, "triangle");
      spray(2700, 310, .086, big ? .15 : .10);
      if (big) chord([392, 523, 659], .052, .25, .10);
    },
    dry() {
      spray(2550, 760, .05, .16);
      spray(1770, 590, .07, .14, .056);
      tone(275, 160, .095, .11, 0, "triangle");
    },
    bump() {
      tone(141, 59, .24, .16, 0, "sawtooth");
      tone(86, 48, .21, .15, .024, "triangle");
      spray(290, 211, .20, .18, .01, "lowpass");
    },
    squeak() {
      tone(920, 1470, .075, .20, 0, "triangle");
      tone(1440, 680, .15, .18, .064, "triangle");
    },
    crown(hit) {
      chord(hit === 1 ? [660, 880, 1175] : [1047, 784, 392], .068, .23, .17);
    },
    clear() { chord([392, 494, 587, 784], .085, .30, .15); },
    victory() { chord([392, 392, 523, 659, 784, 659, 784, 1047], .115, .42, .18); },
  };
}
