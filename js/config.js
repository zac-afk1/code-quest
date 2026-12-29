/**
 * Code Quest — shared constants and child profiles.
 * Owns: app name, storage keys, the two built-in profiles.
 * No DOM code here.
 */

export const CONFIG = Object.freeze({
  VERSION: '0.1.0',
  TITLE: 'Code Quest',
  SAVE_KEY: 'codeQuest.save.v1',
  ACTIVE_PROFILE_KEY: 'codeQuest.activeProfile',
  GATE_KEY: 'codeQuest.grownupOk',
  DEFAULT_MAX_STARS: 3,
  PROFILES: Object.freeze([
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
  ]),
});

export const PROFILE_IDS = CONFIG.PROFILES.map((profile) => profile.id);

export function getProfileMeta(id) {
  return CONFIG.PROFILES.find((profile) => profile.id === id) || null;
}
