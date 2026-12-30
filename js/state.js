/**
 * Code Quest — saved progress and settings.
 * Owns: the single localStorage save key, the saved player list, reading and
 * writing progress, lesson completion records, playground state, settings,
 * adding/renaming/deleting players, and reset.
 * All UI code reads and writes through this module.
 *
 * Save shape (codeQuest.save.v1):
 *   {
 *     version: 1,
 *     settings: { soundOn, voiceURI },
 *     players: [{ id, name, avatar, color, look: { creature, colour, hat, extra } }],
 *     profiles: { [playerId]: { lessons: {...}, playgrounds: {...} } },
 *     updatedAt
 *   }
 * A fresh save has no players. A kid makes the first character in the
 * creator on the home screen.
 * A very old save with only `profiles` (no `players` list) is migrated on
 * load: the old starter players are rebuilt from LEGACY_STARTERS and their
 * progress is kept.
 */

import {
  CONFIG,
  LEGACY_STARTERS,
  decorateProfile,
  getProfileMeta,
  makeProfileId,
  sanitizeLook,
  sanitizeName,
  sanitizePlayer,
  sanitizePlayerList,
  setProfileList,
} from './config.js';

function makeProfileProgress() {
  return { lessons: {}, playgrounds: {} };
}

/* Only for a very old save that has progress but no player list. */
function legacyPlayerList() {
  return LEGACY_STARTERS.map((profile) => ({
    id: profile.id,
    name: profile.name,
    avatar: profile.avatar,
    color: profile.color,
  }));
}

function makeDefaultSave() {
  return {
    version: 1,
    settings: { soundOn: true, voiceURI: '' },
    players: [],
    profiles: {},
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

function sanitizeProgress(rawProfile) {
  const progress = makeProfileProgress();
  if (!rawProfile || typeof rawProfile !== 'object') return progress;

  const rawLessons = rawProfile.lessons && typeof rawProfile.lessons === 'object' ? rawProfile.lessons : {};
  for (const [lessonId, record] of Object.entries(rawLessons)) {
    if (!safeKey(lessonId) || !record || typeof record !== 'object') continue;
    progress.lessons[lessonId] = {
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
    if (clone) progress.playgrounds[playgroundId] = clone;
  }

  return progress;
}

/** Accept only data that can be safely read back into the save file. */
function sanitizeSave(raw) {
  const clean = makeDefaultSave();
  if (!raw || typeof raw !== 'object') return clean;

  const rawProfiles = raw.profiles && typeof raw.profiles === 'object' ? raw.profiles : {};

  /* Older saves have no `players` list. Rebuild the old starters and keep progress. */
  clean.players = Array.isArray(raw.players) ? sanitizePlayerList(raw.players) : legacyPlayerList();
  clean.profiles = {};
  for (const player of clean.players) {
    clean.profiles[player.id] = sanitizeProgress(rawProfiles[player.id]);
  }

  if (raw.settings && typeof raw.settings === 'object') {
    clean.settings.soundOn = raw.settings.soundOn !== false;
    clean.settings.voiceURI = typeof raw.settings.voiceURI === 'string' ? raw.settings.voiceURI : '';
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

function syncRegistry(save) {
  setProfileList(save.players);
}

function ensureSave() {
  if (!cache) {
    cache = readStorage();
    syncRegistry(cache);
  }
  return cache;
}

function hasProfile(save, profileId) {
  return Boolean(profileId) && save.players.some((player) => player.id === profileId);
}

function findPlayer(save, profileId) {
  return save.players.findIndex((player) => player.id === profileId);
}

function ensureProfile(profileId) {
  const save = ensureSave();
  if (!save.profiles[profileId]) save.profiles[profileId] = makeProfileProgress();
  return save.profiles[profileId];
}

/* Per-player records that other modules keep in their own storage keys. */
const EXTRA_PROFILE_KEYS = [
  'codeQuest.gadget.v1',
  'codeQuest.typeit.v1',
  'codeQuest.arcade.v1',
  'codeQuest.drill.v1',
];

/** Remove one player from the separate per-player stores (best effort). */
function removeExtraProfileData(profileId) {
  for (const key of EXTRA_PROFILE_KEYS) {
    try {
      const text = window.localStorage.getItem(key);
      if (!text) continue;
      const store = JSON.parse(text);
      if (!store || typeof store !== 'object') continue;
      let changed = false;
      for (const bucket of [store, store.profiles, store.players]) {
        if (bucket && typeof bucket === 'object' && Object.prototype.hasOwnProperty.call(bucket, profileId)) {
          delete bucket[profileId];
          changed = true;
        }
      }
      if (changed) window.localStorage.setItem(key, JSON.stringify(store));
    } catch (error) {
      // Optional other-module data: deleting the player still works without it.
    }
  }
}

export const State = {
  /** Load the save from localStorage (falls back to a clean in-memory save). */
  load() {
    cache = readStorage();
    syncRegistry(cache);
    return cache;
  },

  /** Read the save again, e.g. after browser back-forward cache restore. */
  reload() {
    cache = readStorage();
    syncRegistry(cache);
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

  /* ---------------- Players ---------------- */

  /** Every saved player, in saved order. */
  getProfiles() {
    const save = ensureSave();
    return save.players.map((player) => decorateProfile({ ...player }));
  },

  /** One saved player with display fields, or null. */
  getProfile(profileId) {
    const save = ensureSave();
    const player = save.players.find((item) => item.id === profileId);
    return player ? decorateProfile({ ...player }) : null;
  },

  /** Make a new player with empty progress. Returns the saved player or null. */
  addProfile({ name, avatar, color, look } = {}) {
    const save = ensureSave();
    const cleanName = sanitizeName(name);
    if (!cleanName) return null;

    const usedIds = [...save.players.map((player) => player.id), ...Object.keys(save.profiles)];
    const id = makeProfileId(cleanName, usedIds);
    const player = sanitizePlayer({ id, name: cleanName, avatar, color, look }, save.players.length);
    if (!player) return null;

    save.players.push(player);
    save.profiles[id] = makeProfileProgress();
    syncRegistry(save);
    persist();
    return decorateProfile({ ...player });
  },

  /** Rename a player or change their character look. Progress stays. */
  updateProfile(profileId, { name, avatar, color, look } = {}) {
    const save = ensureSave();
    const index = findPlayer(save, profileId);
    if (index < 0) return null;

    const current = save.players[index];
    const nextName = name === undefined ? current.name : sanitizeName(name);
    if (!nextName) return null;

    const currentLook = sanitizeLook(current.look, { creature: current.avatar, colour: current.color });
    const mergedLook = sanitizeLook(
      {
        ...currentLook,
        ...(look && typeof look === 'object' ? look : {}),
        ...(avatar !== undefined ? { creature: avatar } : {}),
        ...(color !== undefined ? { colour: color } : {}),
      },
      currentLook,
    );
    const next = sanitizePlayer(
      {
        id: current.id,
        name: nextName,
        avatar: mergedLook.creature,
        color: mergedLook.colour,
        look: mergedLook,
      },
      index,
    );
    if (!next) return null;

    save.players[index] = next;
    syncRegistry(save);
    persist();
    return decorateProfile({ ...next });
  },

  /** Delete a player and all of their progress. Other players stay the same. */
  removeProfile(profileId) {
    const save = ensureSave();
    const index = findPlayer(save, profileId);
    if (index < 0) return false;

    save.players.splice(index, 1);
    delete save.profiles[profileId];
    removeExtraProfileData(profileId);
    syncRegistry(save);
    persist();
    return true;
  },

  /* ---------------- Progress ---------------- */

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
    const save = ensureSave();
    if (!hasProfile(save, profileId) || !getProfileMeta(profileId) || !safeKey(lessonId)) {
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
    const save = ensureSave();
    if (!hasProfile(save, profileId) || !getProfileMeta(profileId) || !safeKey(playgroundId)) return null;
    const profile = ensureProfile(profileId);
    const record = { ...(plainClone(data) || {}), updatedAt: new Date().toISOString() };
    profile.playgrounds[playgroundId] = record;
    persist();
    return plainClone(record);
  },

  /** { stars, completed, total } for a set of lesson ids. */
  getSummary(profileId, lessonIds = []) {
    const save = ensureSave();
    if (!hasProfile(save, profileId)) return { stars: 0, completed: 0, total: lessonIds.length };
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

  /** Clear one child's progress and extra stores. Other players and settings stay. */
  resetProfile(profileId) {
    const save = ensureSave();
    if (!hasProfile(save, profileId) || !getProfileMeta(profileId)) return false;
    save.profiles[profileId] = makeProfileProgress();
    removeExtraProfileData(profileId);
    persist();
    return true;
  },
};
