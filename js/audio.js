/**
 * Code Quest — soft sound effects made with the Web Audio API.
 * No audio files. The audio context is created on the first user gesture.
 */

let context = null;
let enabled = true;

function getContext() {
  if (typeof window === 'undefined') return null;
  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtor) return null;
  if (!context) {
    try {
      context = new AudioCtor();
    } catch (error) {
      return null;
    }
  }
  if (context.state === 'suspended') {
    try {
      const resumed = context.resume();
      if (resumed && typeof resumed.catch === 'function') resumed.catch(() => {});
    } catch (error) {
      // Ignore: some browsers resume later on the next tap.
    }
  }
  return context;
}

/** One gentle note. [frequency, delay, duration, wave, volume, slideTo?] */
function playNote(note) {
  const [frequency, delay = 0, duration = 0.1, wave = 'sine', volume = 0.05, slideTo = null] = note;
  const audio = getContext();
  if (!audio) return;
  try {
    const start = audio.currentTime + delay;
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = wave;
    oscillator.frequency.setValueAtTime(frequency, start);
    if (slideTo) oscillator.frequency.exponentialRampToValueAtTime(slideTo, start + duration);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain);
    gain.connect(audio.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.05);
  } catch (error) {
    // Sound must never break the game.
  }
}

const SOUNDS = {
  tap: [[620, 0, 0.07, 'triangle', 0.045]],
  click: [[520, 0, 0.06, 'triangle', 0.04]],
  step: [[300, 0, 0.08, 'sine', 0.035, 370]],
  turn: [[440, 0, 0.09, 'triangle', 0.04, 530]],
  pop: [[540, 0, 0.07, 'sine', 0.045], [800, 0.06, 0.1, 'sine', 0.04]],
  star: [[880, 0, 0.1, 'sine', 0.04], [1175, 0.08, 0.14, 'sine', 0.035]],
  unlock: [[392, 0, 0.12, 'sine', 0.045], [523.25, 0.1, 0.16, 'sine', 0.045], [659.25, 0.22, 0.24, 'sine', 0.045]],
  win: [[523.25, 0, 0.14, 'triangle', 0.055], [659.25, 0.1, 0.14, 'triangle', 0.055], [783.99, 0.2, 0.16, 'triangle', 0.06], [1046.5, 0.32, 0.3, 'triangle', 0.065]],
  fanfare: [[523.25, 0, 0.16, 'triangle', 0.06], [659.25, 0.13, 0.16, 'triangle', 0.06], [783.99, 0.26, 0.16, 'triangle', 0.06], [1046.5, 0.39, 0.22, 'triangle', 0.065], [783.99, 0.61, 0.12, 'triangle', 0.05], [1046.5, 0.73, 0.42, 'triangle', 0.07]],
  oops: [[330, 0, 0.14, 'sine', 0.045, 250], [250, 0.13, 0.2, 'sine', 0.04, 205]],
  bump: [[170, 0, 0.16, 'square', 0.02, 110]],
};

export const Sound = {
  setEnabled(value) {
    enabled = value !== false;
  },

  isEnabled() {
    return enabled;
  },

  /** Call from a user gesture so iOS Safari can start audio. */
  unlock() {
    if (!enabled) return;
    getContext();
  },

  play(name) {
    if (!enabled) return;
    const notes = SOUNDS[name] || SOUNDS.click;
    for (const note of notes) playNote(note);
  },
};
