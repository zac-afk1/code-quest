/**
 * Code Quest — saved progress and settings.
 * Owns: the single localStorage save key, reading/writing progress,
 * lesson completion records, playground state, settings, and reset.
 * All UI code reads and writes through this module.
 */

import { CONFIG, getProfileMeta } from './config.js';

function makeProfileProgress() {
  return { lessons: {}, playgrounds: {} };
}

function makeDefaultSave() {
  const profiles = {};
  for (const profile of CONFIG.PROFILES) profiles[profile.id] = makeProfileProgress();
  return {
    version: 1,
    settings: { soundOn: true, voiceURI: '' },
    profiles,
    updatedAt: null,
  };
}

function clampInt(value, min, max) {
  const number = Number(value);
  if (!Number.isFinite(number)) return min;
  return Math.max(min, Math.min(max, Math.round(number)));
}

function safeKey(key) {
  return typeof key === 'string' && /^[a-zA-Z0-9_-]{1,64}$/.test(key);
}

function plainClone(value) {
  try {
    return JSON.parse(JSON.stringify(value));
  } catch (error) {
    return null;
  }
}

/** Accept only data that can be safely read back into the save file. */
function sanitizeSave(raw) {
  const clean = makeDefaultSave();
  if (!raw || typeof raw !== 'object') return clean;

  if (raw.settings && typeof raw.settings === 'object') {
    clean.settings.soundOn = raw.settings.soundOn !== false;
    clean.settings.voiceURI = typeof raw.settings.voiceURI === 'string' ? raw.settings.voiceURI : '';
  }

  for (const profile of CONFIG.PROFILES) {
    const rawProfile = raw.profiles && raw.profiles[profile.id];
    if (!rawProfile || typeof rawProfile !== 'object') continue;

    const rawLessons = rawProfile.lessons && typeof rawProfile.lessons === 'object' ? rawProfile.lessons : {};
    for (const [lessonId, record] of Object.entries(rawLessons)) {
      if (!safeKey(lessonId) || !record || typeof record !== 'object') continue;
      clean.profiles[profile.id].lessons[lessonId] = {
        completed: record.completed === true,
        stars: clampInt(record.stars ?? 0, 0, 12),
        plays: Math.max(0, Math.floor(Number(record.plays) || 0)),
        lastPlayedAt: typeof record.lastPlayedAt === 'string' ? record.lastPlayedAt : null,
      };
    }

    const rawPlaygrounds = rawProfile.playgrounds && typeof rawProfile.playgrounds === 'object' ? rawProfile.playgrounds : {};
    for (const [playgroundId, data] of Object.entries(rawPlaygrounds)) {
      if (!safeKey(playgroundId) || !data || typeof data !== 'object') continue;
      const clone = plainClone(data);
      if (clone) clean.profiles[profile.id].playgrounds[playgroundId] = clone;
    }
  }

  return clean;
}

let cache = null;

function readStorage() {
  try {
    const text = window.localStorage.getItem(CONFIG.SAVE_KEY);
    if (!text) return makeDefaultSave();
    return sanitizeSave(JSON.parse(text));
  } catch (error) {
    return makeDefaultSave();
  }
}

function persist() {
  cache.updatedAt = new Date().toISOString();
  try {
    window.localStorage.setItem(CONFIG.SAVE_KEY, JSON.stringify(cache));
  } catch (error) {
    // Private mode or full storage: keep playing with the in-memory copy.
  }
}

function ensureSave() {
  if (!cache) cache = readStorage();
  return cache;
}

function ensureProfile(profileId) {
  const save = ensureSave();
  if (!save.profiles[profileId]) save.profiles[profileId] = makeProfileProgress();
  return save.profiles[profileId];
}

export const State = {
  /** Load the save from localStorage (falls back to a clean in-memory save). */
  load() {
    cache = readStorage();
    return cache;
  },

  /** Read the save again, e.g. after browser back-forward cache restore. */
  reload() {
    cache = readStorage();
    return cache;
  },

  getSave() {
    return ensureSave();
  },

  getSettings() {
    return ensureSave().settings;
  },

  setSetting(key, value) {
    const settings = ensureSave().settings;
    if (key === 'soundOn') settings.soundOn = value !== false;
    else if (key === 'voiceURI') settings.voiceURI = typeof value === 'string' ? value : '';
    else return undefined;
    persist();
    return settings[key];
  },

  getLessonProgress(profileId, lessonId) {
    const profile = ensureProfile(profileId);
    const record = profile.lessons[lessonId];
    return record
      ? { ...record }
      : { completed: false, stars: 0, plays: 0, lastPlayedAt: null };
  },

  /**
   * Save a finished lesson. Keeps the best star score and counts plays.
   * Returns { record, earned, improved, firstCompletion }.
   */
  completeLesson(profileId, lessonId, { stars = 1, maxStars = CONFIG.DEFAULT_MAX_STARS } = {}) {
    if (!getProfileMeta(profileId) || !safeKey(lessonId)) {
      return { record: { completed: false, stars: 0, plays: 0, lastPlayedAt: null }, earned: 0, improved: false, firstCompletion: false };
    }
    const profile = ensureProfile(profileId);
    const previous = profile.lessons[lessonId] || { completed: false, stars: 0, plays: 0, lastPlayedAt: null };
    const earned = clampInt(stars, 0, maxStars);
    const best = Math.max(previous.stars || 0, earned);
    const record = {
      completed: true,
      stars: best,
      plays: (previous.plays || 0) + 1,
      lastPlayedAt: new Date().toISOString(),
    };
    profile.lessons[lessonId] = record;
    persist();
    return {
      record: { ...record },
      earned,
      improved: earned > (previous.stars || 0),
      firstCompletion: !previous.completed,
    };
  },

  getPlayground(profileId, playgroundId) {
    const profile = ensureProfile(profileId);
    const saved = profile.playgrounds[playgroundId];
    return saved ? plainClone(saved) : null;
  },

  savePlayground(profileId, playgroundId, data) {
    if (!getProfileMeta(profileId) || !safeKey(playgroundId)) return null;
    const profile = ensureProfile(profileId);
    const record = { ...(plainClone(data) || {}), updatedAt: new Date().toISOString() };
    profile.playgrounds[playgroundId] = record;
    persist();
    return plainClone(record);
  },

  /** { stars, completed, total } for a set of lesson ids. */
  getSummary(profileId, lessonIds = []) {
    const profile = ensureProfile(profileId);
    let stars = 0;
    let completed = 0;
    for (const lessonId of lessonIds) {
      const record = profile.lessons[lessonId];
      if (record && record.completed) {
        completed += 1;
        stars += record.stars || 0;
      }
    }
    return { stars, completed, total: lessonIds.length };
  },

  /** Clear one child's lessons and playground programs. Settings stay. */
  resetProfile(profileId) {
    if (!getProfileMeta(profileId)) return false;
    const save = ensureSave();
    save.profiles[profileId] = makeProfileProgress();
    persist();
    return true;
  },
};
