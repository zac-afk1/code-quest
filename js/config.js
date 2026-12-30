/**
 * Code Quest — shared constants and player profiles.
 * Owns: app name, storage keys, the built-in starter players (Pip and Dot),
 * the avatar and colour choices, and a live copy of the saved player list.
 * The saved list itself lives in the save file (js/state.js). State calls
 * setProfileList() on load and after every change, so getProfileMeta() works
 * for any saved player id.
 * No DOM code here.
 */

export const AVATARS = Object.freeze([
  Object.freeze({ id: 'fox', label: 'Fox' }),
  Object.freeze({ id: 'robot', label: 'Robot' }),
  Object.freeze({ id: 'cat', label: 'Cat' }),
  Object.freeze({ id: 'owl', label: 'Owl' }),
  Object.freeze({ id: 'frog', label: 'Frog' }),
  Object.freeze({ id: 'dino', label: 'Dino' }),
  Object.freeze({ id: 'bunny', label: 'Bunny' }),
  Object.freeze({ id: 'penguin', label: 'Penguin' }),
]);

export const AVATAR_IDS = Object.freeze(AVATARS.map((item) => item.id));
const AVATAR_LABELS = Object.freeze(Object.fromEntries(AVATARS.map((item) => [item.id, item.label])));

export const PROFILE_COLORS = Object.freeze([
  Object.freeze({ id: 'coral', label: 'Coral' }),
  Object.freeze({ id: 'teal', label: 'Teal' }),
  Object.freeze({ id: 'purple', label: 'Purple' }),
  Object.freeze({ id: 'blue', label: 'Blue' }),
  Object.freeze({ id: 'green', label: 'Green' }),
  Object.freeze({ id: 'pink', label: 'Pink' }),
]);

export const COLOR_IDS = Object.freeze(PROFILE_COLORS.map((item) => item.id));
const COLOR_LABELS = Object.freeze(Object.fromEntries(PROFILE_COLORS.map((item) => [item.id, item.label])));

/* The two starter players. An older save (no player list) is migrated to these. */
export const DEFAULT_PROFILES = Object.freeze([
  Object.freeze({
    id: 'pip',
    name: 'Pip',
    avatar: 'fox',
    tagline: 'Curious trailblazer',
    color: 'coral',
    greeting: 'Ready for an adventure?',
  }),
  Object.freeze({
    id: 'dot',
    name: 'Dot',
    avatar: 'robot',
    tagline: 'Bright idea builder',
    color: 'teal',
    greeting: 'Let’s make something fun!',
  }),
]);

export const DEFAULT_TAGLINE = 'Code explorer';
const RESERVED_IDS = Object.freeze(['pip', 'dot', 'guest']);
const SAFE_ID = /^[a-zA-Z0-9_-]{1,64}$/;

/*
 * CONFIG.PROFILES points at this array for older modules that loop over it
 * (for example js/drill.js). setProfileList() keeps it in sync with the save.
 */
const LIVE_PROFILES = [];

export const CONFIG = Object.freeze({
  VERSION: '0.1.0',
  TITLE: 'Code Quest',
  SAVE_KEY: 'codeQuest.save.v1',
  ACTIVE_PROFILE_KEY: 'codeQuest.activeProfile',
  GATE_KEY: 'codeQuest.grownupOk',
  DEFAULT_MAX_STARS: 3,
  MAX_NAME_LENGTH: 12,
  /* Live saved players (Pip and Dot until the save loads). Do not freeze. */
  PROFILES: LIVE_PROFILES,
});

export function avatarLabel(kind) {
  return AVATAR_LABELS[kind] || AVATAR_LABELS.fox;
}

export function colorLabel(color) {
  return COLOR_LABELS[color] || COLOR_LABELS.coral;
}

/** Plain text only: no control characters, trimmed, at most 12 characters. */
export function sanitizeName(value) {
  const text = String(value ?? '')
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return Array.from(text).slice(0, CONFIG.MAX_NAME_LENGTH).join('').trim();
}

export function isSafeProfileId(id) {
  return typeof id === 'string' && SAFE_ID.test(id);
}

/** A lowercase slug that is safe as a save key and in a URL hash. */
export function slugifyName(name) {
  const slug = String(name ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 20)
    .replace(/-+$/g, '');
  return slug || 'player';
}

/** Make a unique safe id for a new player. Never reuses pip, dot or guest. */
export function makeProfileId(name, existingIds = []) {
  const used = new Set((existingIds || []).filter((id) => typeof id === 'string'));
  const base = slugifyName(name);
  if (!used.has(base) && !RESERVED_IDS.includes(base)) return base;
  let number = 2;
  while (used.has(`${base}-${number}`) || RESERVED_IDS.includes(`${base}-${number}`)) number += 1;
  return `${base}-${number}`;
}

function nameFromId(id) {
  const words = String(id).replace(/[-_]+/g, ' ').trim();
  const tidy = words ? words.charAt(0).toUpperCase() + words.slice(1) : '';
  return sanitizeName(tidy) || 'Player';
}

/** Keep only safe player info. Returns { id, name, avatar, color } or null. */
export function sanitizePlayer(raw, index = 0) {
  if (!raw || typeof raw !== 'object') return null;
  const id = typeof raw.id === 'string' ? raw.id.trim() : '';
  if (!isSafeProfileId(id)) return null;
  const name = sanitizeName(raw.name) || nameFromId(id);
  const avatar = AVATAR_IDS.includes(raw.avatar) ? raw.avatar : 'fox';
  const color = COLOR_IDS.includes(raw.color) ? raw.color : PROFILE_COLORS[index % PROFILE_COLORS.length].id;
  return { id, name, avatar, color };
}

export function sanitizePlayerList(rawList) {
  if (!Array.isArray(rawList)) return [];
  const list = [];
  const seen = new Set();
  rawList.forEach((raw, index) => {
    const player = sanitizePlayer(raw, index);
    if (!player || seen.has(player.id)) return;
    seen.add(player.id);
    list.push(player);
  });
  return list;
}

/** Add display-only fields (tagline, greeting) that are not stored. */
export function decorateProfile(player) {
  const base = DEFAULT_PROFILES.find((item) => item.id === player.id);
  return {
    ...player,
    tagline: base ? base.tagline : DEFAULT_TAGLINE,
    greeting: base ? base.greeting : 'Let’s go on a quest!',
  };
}

/* ---------------- Live list of saved players ---------------- */

let liveProfiles = [];

function applyLiveProfiles(list) {
  liveProfiles = list;
  LIVE_PROFILES.length = 0;
  LIVE_PROFILES.push(...liveProfiles);
}

/** Read players straight from the save for pages that do not load state.js (e.g. drill.html). */
function readStoredPlayers() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const text = window.localStorage.getItem(CONFIG.SAVE_KEY);
    if (!text) return null;
    const raw = JSON.parse(text);
    return raw && Array.isArray(raw.players) ? sanitizePlayerList(raw.players) : null;
  } catch (error) {
    return null;
  }
}

applyLiveProfiles(sanitizePlayerList(readStoredPlayers() || DEFAULT_PROFILES).map(decorateProfile));

/** Called by state.js after load and after every add, rename or delete. */
export function setProfileList(list) {
  applyLiveProfiles(sanitizePlayerList(list).map(decorateProfile));
  return liveProfiles;
}

export function getProfileList() {
  return liveProfiles.map((profile) => ({ ...profile }));
}

export function getProfileMeta(id) {
  return liveProfiles.find((profile) => profile.id === id) || null;
}

export const PROFILE_IDS = Object.freeze(DEFAULT_PROFILES.map((profile) => profile.id));
