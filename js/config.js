/**
 * Code Quest — shared constants and player profiles.
 * Owns: app name, storage keys, the character parts (buddy, colour, hat,
 * face extra), the legacy starter list for very old saves, and a live copy
 * of the saved player list.
 * The saved list itself lives in the save file (js/state.js). State calls
 * setProfileList() on load and after every change, so getProfileMeta() works
 * for any saved player id.
 * No DOM code here.
 */

/* The 8 buddy faces that js/character.js can draw. */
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

/* 8 bright body colours. The first six are the original profile colours. */
export const PROFILE_COLORS = Object.freeze([
  Object.freeze({ id: 'coral', label: 'Coral' }),
  Object.freeze({ id: 'gold', label: 'Gold' }),
  Object.freeze({ id: 'green', label: 'Green' }),
  Object.freeze({ id: 'teal', label: 'Teal' }),
  Object.freeze({ id: 'blue', label: 'Blue' }),
  Object.freeze({ id: 'purple', label: 'Purple' }),
  Object.freeze({ id: 'pink', label: 'Pink' }),
  Object.freeze({ id: 'red', label: 'Red' }),
]);

export const COLOR_IDS = Object.freeze(PROFILE_COLORS.map((item) => item.id));
const COLOR_LABELS = Object.freeze(Object.fromEntries(PROFILE_COLORS.map((item) => [item.id, item.label])));

export const HATS = Object.freeze([
  Object.freeze({ id: 'none', label: 'No hat' }),
  Object.freeze({ id: 'crown', label: 'Crown' }),
  Object.freeze({ id: 'wizard', label: 'Wizard hat' }),
  Object.freeze({ id: 'cap', label: 'Cap' }),
  Object.freeze({ id: 'bow', label: 'Bow' }),
  Object.freeze({ id: 'headphones', label: 'Headphones' }),
]);

export const HAT_IDS = Object.freeze(HATS.map((item) => item.id));

export const EXTRAS = Object.freeze([
  Object.freeze({ id: 'none', label: 'No extra' }),
  Object.freeze({ id: 'glasses', label: 'Glasses' }),
  Object.freeze({ id: 'freckles', label: 'Freckles' }),
  Object.freeze({ id: 'stars', label: 'Star cheeks' }),
]);

export const EXTRA_IDS = Object.freeze(EXTRAS.map((item) => item.id));

/** A fresh look for a new character. */
export const DEFAULT_LOOK = Object.freeze({ creature: 'fox', colour: 'coral', hat: 'none', extra: 'none' });

/*
 * The old built-in starters. New visitors get no players at all.
 * This list is used for two things only:
 *   - migrating a very old save that has progress but no player list,
 *   - keeping the old taglines for a save that still has these player ids.
 */
export const LEGACY_STARTERS = Object.freeze([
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
 * It is empty until a save with players loads.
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
  /* Live saved players. Do not freeze. */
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

/** Keep only known character parts. Bad or missing values fall back, never throw. */
export function sanitizeLook(raw, fallback = {}) {
  const base = fallback && typeof fallback === 'object' ? fallback : {};
  const value = raw && typeof raw === 'object' ? raw : {};
  const pick = (candidate, allowed, other) => {
    if (allowed.includes(candidate)) return candidate;
    if (allowed.includes(other)) return other;
    return allowed[0];
  };
  return {
    creature: pick(value.creature, AVATAR_IDS, base.creature),
    colour: pick(value.colour, COLOR_IDS, base.colour),
    hat: pick(value.hat, HAT_IDS, base.hat),
    extra: pick(value.extra, EXTRA_IDS, base.extra),
  };
}

/** Keep only safe player info. Returns { id, name, avatar, color, look } or null. */
export function sanitizePlayer(raw, index = 0) {
  if (!raw || typeof raw !== 'object') return null;
  const id = typeof raw.id === 'string' ? raw.id.trim() : '';
  if (!isSafeProfileId(id)) return null;
  const name = sanitizeName(raw.name) || nameFromId(id);
  const avatar = AVATAR_IDS.includes(raw.avatar) ? raw.avatar : undefined;
  const color = COLOR_IDS.includes(raw.color) ? raw.color : PROFILE_COLORS[index % PROFILE_COLORS.length].id;
  /* A player from before the creator has no `look`: the old avatar is the buddy. */
  const look = sanitizeLook(raw.look, { creature: avatar || DEFAULT_LOOK.creature, colour: color });
  return { id, name, avatar: look.creature, color: look.colour, look };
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
  const base = LEGACY_STARTERS.find((item) => item.id === player.id);
  const look = sanitizeLook(player.look, { creature: player.avatar, colour: player.color });
  return {
    ...player,
    avatar: look.creature,
    color: look.colour,
    look,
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
    if (!raw || typeof raw !== 'object') return null;
    if (Array.isArray(raw.players)) return sanitizePlayerList(raw.players);
    /* Very old save with progress but no player list: rebuild the same starters as state.js. */
    if (raw.profiles && typeof raw.profiles === 'object') {
      return sanitizePlayerList(LEGACY_STARTERS.map((item) => ({
        id: item.id,
        name: item.name,
        avatar: item.avatar,
        color: item.color,
      })));
    }
    return null;
  } catch (error) {
    return null;
  }
}

applyLiveProfiles(sanitizePlayerList(readStoredPlayers() || []).map(decorateProfile));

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
