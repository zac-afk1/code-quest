/**
 * Code Quest — grown-up report data.
 * Owns: reading the separate feature stores and building one child's report
 * (lessons, stars, worlds, games and skills). No DOM rendering.
 */

import { State } from './state.js';
import { LESSONS, getLessonIds, getTotalStars, getWorldsWithLessons } from './lessons.js';

/* ---------------- Extra progress stores ---------------- */

const EXTRA_KEYS = {
  drill: 'codeQuest.drill.v1',
  typeit: 'codeQuest.typeit.v1',
  gadget: 'codeQuest.gadget.v1',
  gamemaker: 'codeQuest.gamemaker.v1',
  arcade: 'codeQuest.arcade.v1',
};

const DRILL_SKILLS = [
  { id: 'order', label: 'Order' },
  { id: 'loops', label: 'Loops' },
  { id: 'events', label: 'Events' },
  { id: 'choices', label: 'Choices' },
  { id: 'mixed', label: 'Mixed' },
];
const DRILL_ROUND = 8;

const ARCADE_GAMES = [
  { id: 'path', label: 'Bit’s Trail' },
  { id: 'loops', label: 'Loop-o-Matic' },
  { id: 'events', label: 'Star Pop' },
  { id: 'gates', label: 'True or False Gates' },
  { id: 'coins', label: 'Coin Jar' },
];

const SKILL_LABELS = [
  { id: 'order', label: 'Instructions in order' },
  { id: 'loops', label: 'Loops' },
  { id: 'events', label: 'Events' },
  { id: 'conditions', label: 'Conditions' },
  { id: 'typed', label: 'Typed code' },
  { id: 'gadget', label: 'Making a gadget' },
  { id: 'game', label: 'Making a game' },
];

/** Read one separate store. A missing or broken key gives an empty object. */
function readExtraStore(key) {
  try {
    const text = window.localStorage.getItem(key);
    if (!text) return {};
    const data = JSON.parse(text);
    return data && typeof data === 'object' && !Array.isArray(data) ? data : {};
  } catch (error) {
    return {};
  }
}

function plainObject(value) {
  return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
}

const TYPEIT_TOTAL = LESSONS.reduce(
  (count, lesson) => count + (Array.isArray(lesson.steps) ? lesson.steps.filter((step) => step && step.type === 'typeit').length : 0),
  0,
);

/** Read the separate game and tool stores for one child. Never throws. */
function readExtras(profileId) {
  const drillStore = readExtraStore(EXTRA_KEYS.drill);
  const drillBestRaw = plainObject(plainObject(plainObject(drillStore.profiles)[profileId]).best);
  const drillBest = {};
  for (const skill of DRILL_SKILLS) {
    const score = Number(drillBestRaw[skill.id]);
    drillBest[skill.id] = Number.isFinite(score) ? Math.max(0, Math.min(DRILL_ROUND, Math.round(score))) : 0;
  }

  const typeitMap = plainObject(plainObject(plainObject(readExtraStore(EXTRA_KEYS.typeit).profiles))[profileId]);
  let typeitSolved = 0;
  for (const record of Object.values(typeitMap)) {
    if (record && typeof record === 'object' && record.solved === true) typeitSolved += 1;
  }

  const gadgetMap = plainObject(readExtraStore(EXTRA_KEYS.gadget)[profileId]);
  let gadgetsSaved = 0;
  for (const record of Object.values(gadgetMap)) {
    if (!record || typeof record !== 'object') continue;
    const program = Array.isArray(record.program) ? record.program : [];
    if (program.length > 0 || record.gadget) gadgetsSaved += 1;
  }

  const gamemakerMap = plainObject(readExtraStore(EXTRA_KEYS.gamemaker)[profileId]);
  let gamesSaved = 0;
  let gamesPlayed = 0;
  for (const record of Object.values(gamemakerMap)) {
    if (!record || typeof record !== 'object') continue;
    const rules = Array.isArray(record.rules) ? record.rules : [];
    if (record.played === true) gamesPlayed += 1;
    if (rules.length > 0 || record.played === true) gamesSaved += 1;
  }

  const arcadeRaw = plainObject(plainObject(plainObject(readExtraStore(EXTRA_KEYS.arcade).players))[profileId]);
  const arcadeBest = {};
  for (const game of ARCADE_GAMES) {
    const best = Number(plainObject(arcadeRaw[game.id]).best);
    arcadeBest[game.id] = Number.isFinite(best) ? Math.max(0, Math.floor(best)) : 0;
  }

  return { drillBest, typeitSolved, gadgetsSaved, gamesSaved, gamesPlayed, arcadeBest };
}

/** One child's full report: lessons, stars, worlds, games and skills. */
function buildReport(profile) {
  const lessonIds = getLessonIds();
  const summary = State.getSummary(profile.id, lessonIds);
  const totalStars = getTotalStars();
  const extras = readExtras(profile.id);

  const doneIds = [];
  const doneWorlds = new Set();
  const worlds = [];
  for (const world of getWorldsWithLessons()) {
    const worldSummary = State.getSummary(profile.id, world.lessons.map((lesson) => lesson.id));
    worlds.push({
      world,
      completed: worldSummary.completed,
      total: worldSummary.total,
      percent: worldSummary.total > 0 ? Math.round((worldSummary.completed / worldSummary.total) * 100) : 0,
    });
    for (const lesson of world.lessons) {
      if (State.getLessonProgress(profile.id, lesson.id).completed) {
        doneIds.push(lesson.id);
        doneWorlds.add(world.id);
      }
    }
  }

  const doneAny = (prefixes) => doneIds.some((id) => prefixes.some((prefix) => id === prefix || id.startsWith(`${prefix}-`)));
  const skills = {
    order: doneWorlds.has('first-steps') || doneAny(['order']) || extras.drillBest.order > 0,
    loops: doneAny(['loops', 'loop', 'pattern-power']) || extras.drillBest.loops > 0,
    events: doneAny(['events', 'event']) || extras.drillBest.events > 0,
    conditions: doneAny(['conditions', 'true-or-false', 'if-blocked']) || extras.drillBest.choices > 0,
    typed: doneWorlds.has('type-it') || doneWorlds.has('draw-with-code') || doneAny(['draw-a-line', 'draw-a-square', 'draw-a-house']) || extras.typeitSolved > 0,
    gadget: doneWorlds.has('makers-workshop') || extras.gadgetsSaved > 0,
    game: doneWorlds.has('game-maker') || extras.gamesSaved > 0,
  };

  return { summary, totalStars, extras, worlds, skills };
}


export { DRILL_SKILLS, DRILL_ROUND, ARCADE_GAMES, SKILL_LABELS, TYPEIT_TOTAL, readExtras, buildReport };
