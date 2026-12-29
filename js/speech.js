/**
 * Code Quest — read-aloud with the browser's speech synthesis.
 * Owns: voice discovery, Safari-friendly default voice choice,
 * speaking, stopping, and voice-picker data. Does not choose lesson text.
 */

const PREFERRED_NAMES = ['samantha', 'alex', 'karen', 'moira', 'daniel', 'tessa', 'google us english', 'microsoft aria'];

let voices = [];
let activeUtterance = null;
let activeCallbacks = {};
let listenerAttached = false;
const changeListeners = new Set();

function supported() {
  return typeof window !== 'undefined'
    && 'speechSynthesis' in window
    && typeof window.SpeechSynthesisUtterance !== 'undefined';
}

function refreshVoices(notify = true) {
  if (!supported()) {
    voices = [];
    return voices;
  }
  try {
    voices = window.speechSynthesis.getVoices() || [];
  } catch (error) {
    voices = [];
  }
  if (!listenerAttached) {
    listenerAttached = true;
    try {
      if (typeof window.speechSynthesis.addEventListener === 'function') {
        window.speechSynthesis.addEventListener('voiceschanged', () => refreshVoices(true));
      } else {
        window.speechSynthesis.onvoiceschanged = () => refreshVoices(true);
      }
    } catch (error) {
      // Older engines may not support events; the picker refreshes on open.
    }
  }
  if (notify) {
    for (const listener of changeListeners) {
      try { listener(Speech.getVoices()); } catch (error) { /* ignore */ }
    }
  }
  return voices;
}

function englishVoices() {
  if (!voices.length) refreshVoices(false);
  return voices.filter((voice) => /^en([-_]|$)/i.test(voice.lang || ''));
}

/** Pick the saved voice, or the best Safari/device voice for young readers. */
function pickVoice(voiceURI = '') {
  if (!voices.length) refreshVoices(false);
  if (voiceURI) {
    const exact = voices.find((voice) => voice.voiceURI === voiceURI || voice.name === voiceURI);
    if (exact) return exact;
  }
  const english = englishVoices();
  const pool = english.length ? english : voices;
  for (const preferred of PREFERRED_NAMES) {
    const match = pool.find((voice) => (voice.name || '').toLowerCase().includes(preferred));
    if (match) return match;
  }
  return pool.find((voice) => /^en[-_]US/i.test(voice.lang || '')) || pool.find((voice) => voice.default) || pool[0] || null;
}

function finishActive(utterance, eventName, event) {
  if (activeUtterance !== utterance) return;
  const callbacks = activeCallbacks;
  activeUtterance = null;
  activeCallbacks = {};
  if (eventName === 'end') {
    if (typeof callbacks.onEnd === 'function') callbacks.onEnd();
    return;
  }
  const errorCode = event && event.error ? event.error : '';
  if (errorCode === 'canceled' || errorCode === 'interrupted') {
    if (typeof callbacks.onEnd === 'function') callbacks.onEnd();
  } else if (typeof callbacks.onError === 'function') {
    callbacks.onError(event);
  }
}

export const Speech = {
  isSupported() {
    return supported();
  },

  /**
   * Voices installed on this device. English voices are listed first.
   * Returns objects shaped like SpeechSynthesisVoice.
   */
  getVoices({ englishOnly = true } = {}) {
    if (!voices.length) refreshVoices(false);
    const english = englishVoices().sort((a, b) => (a.name || '').localeCompare(b.name || ''));
    if (englishOnly) return english;
    const others = voices.filter((voice) => !english.includes(voice)).sort((a, b) => (a.lang || '').localeCompare(b.lang || '') || (a.name || '').localeCompare(b.name || ''));
    return [...english, ...others];
  },

  /** The voice that "Auto" will use right now, or null. */
  getAutoVoice() {
    return pickVoice('');
  },

  onChange(listener) {
    if (typeof listener !== 'function') return () => {};
    changeListeners.add(listener);
    return () => changeListeners.delete(listener);
  },

  /**
   * Speak one piece of text. Cancels anything already speaking.
   * Returns true when the browser accepted the request.
   */
  speak(text, { voiceURI = '', onStart, onEnd, onError } = {}) {
    if (!supported() || !text) {
      if (typeof onError === 'function') onError(new Error('Speech is not available.'));
      return false;
    }
    // Silently drop the old utterance before starting a new one.
    activeUtterance = null;
    activeCallbacks = {};
    try { window.speechSynthesis.cancel(); } catch (error) { /* ignore */ }

    let utterance;
    try {
      utterance = new window.SpeechSynthesisUtterance(String(text));
    } catch (error) {
      if (typeof onError === 'function') onError(error);
      return false;
    }
    const voice = pickVoice(voiceURI);
    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang || 'en-US';
    } else {
      utterance.lang = 'en-US';
    }
    utterance.rate = 0.92;
    utterance.pitch = 1.08;
    utterance.volume = 1;

    utterance.onstart = () => {
      if (activeUtterance === utterance && typeof onStart === 'function') onStart();
    };
    utterance.onend = (event) => finishActive(utterance, 'end', event);
    utterance.onerror = (event) => finishActive(utterance, 'error', event);

    activeUtterance = utterance;
    activeCallbacks = { onStart, onEnd, onError };
    try {
      window.speechSynthesis.speak(utterance);
    } catch (error) {
      activeUtterance = null;
      activeCallbacks = {};
      if (typeof onError === 'function') onError(error);
      return false;
    }
    return true;
  },

  stop() {
    const callbacks = activeCallbacks;
    activeUtterance = null;
    activeCallbacks = {};
    if (supported()) {
      try { window.speechSynthesis.cancel(); } catch (error) { /* ignore */ }
    }
    if (typeof callbacks.onEnd === 'function') callbacks.onEnd();
  },
};
