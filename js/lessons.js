/**
 * Code Quest — worlds and lessons.
 *
 * THIS FILE OWNS ALL LESSON CONTENT.
 * To add a lesson, add one object to LESSONS (steps included) and set its
 * worldId to a world below. The map, lesson engine, and grown-up panel all
 * read from this file. No other file needs to change for a new lesson.
 *
 * Step types:
 *   teach      { type:'teach', label, title, text, art, artCaption? }
 *   quiz       { type:'quiz', label, title, question, choices:[{ id, text, icon?, correct? }], explain, wrongHint? }
 *   playground { type:'playground', label, title, text, playground:{...}, requireGoal?, hint? }
 * Status: 'available' (playable) or 'coming-soon' (locked placeholder).
 * Stars: up to maxStars (default 3): finish + perfect quiz + solve playground.
 */

import * as part1 from './parts/world1.js';
import * as part2 from './parts/world2.js';
import * as part3 from './parts/world3.js';
import * as part4 from './parts/world4.js';
import * as part5 from './parts/practice-order.js';
import * as part6 from './parts/practice-loops.js';
import * as part7 from './parts/practice-events.js';
import * as part8 from './parts/practice-if.js';
import * as part9 from './parts/world6-typeit.js';

/* Extra lesson content lives in js/parts/*.js so several chats can work at
   the same time without editing this file. A part file exports `lessons`
   (same shape as below). A part lesson whose id matches a lesson
   below replaces it. */
const PARTS = [part1, part2, part3, part4, part5, part6, part7, part8, part9];

export const WORLDS = [
  {
    id: 'first-steps',
    number: 1,
    title: 'First Steps',
    tagline: 'Meet code and give your first instructions.',
    icon: 'compass',
    theme: 'gold',
  },
  {
    id: 'code-powers',
    number: 2,
    title: 'Code Powers',
    tagline: 'Make code repeat and react when you tap.',
    icon: 'bolt',
    theme: 'mint',
  },
  {
    id: 'big-brain',
    number: 3,
    title: 'Big Brain',
    tagline: 'Help code choose and remember.',
    icon: 'bulb',
    theme: 'grape',
  },
  {
    id: 'makers-workshop',
    number: 4,
    title: 'Maker’s Workshop',
    tagline: 'Build a tiny gadget of your very own.',
    icon: 'wrench',
    theme: 'sky',
  },
  {
    id: 'practice-park',
    number: 5,
    title: 'Practice Park',
    tagline: 'Play short puzzles to make your skills strong.',
    icon: 'target',
    theme: 'coral',
  },
  {
    id: 'type-it',
    number: 6,
    title: 'Type It',
    tagline: 'Type real code words and watch them run.',
    icon: 'code',
    theme: 'teal',
  },
];

const BASE_LESSONS = [
  {
    id: 'what-is-code',
    worldId: 'first-steps',
    title: 'What Is Code?',
    blurb: 'Meet Bit and learn the secret behind every easy game and robot.',
    icon: 'sparkles',
    status: 'available',
    minutes: 5,
    maxStars: 3,
    steps: [],
  },
  {
    id: 'instructions-in-order',
    worldId: 'first-steps',
    title: 'Giving Instructions in Order',
    blurb: 'Give Bit a list of steps and learn why order matters.',
    icon: 'list',
    status: 'coming-soon',
    minutes: 6,
    maxStars: 3,
  },
  {
    id: 'loops',
    worldId: 'code-powers',
    title: 'Loops',
    blurb: 'Repeat steps to save time and code like a whiz.',
    icon: 'repeat',
    status: 'coming-soon',
    minutes: 6,
    maxStars: 3,
  },
  {
    id: 'events',
    worldId: 'code-powers',
    title: 'Events',
    blurb: 'Make things happen when someone taps or clicks.',
    icon: 'bolt',
    status: 'coming-soon',
    minutes: 6,
    maxStars: 3,
  },
  {
    id: 'conditions',
    worldId: 'big-brain',
    title: 'Conditions',
    blurb: 'Teach code to pick: if this, then that!',
    icon: 'question',
    status: 'coming-soon',
    minutes: 7,
    maxStars: 3,
  },
  {
    id: 'variables',
    worldId: 'big-brain',
    title: 'Variables',
    blurb: 'Keep track of scores, names, and other changing things.',
    icon: 'box',
    status: 'coming-soon',
    minutes: 7,
    maxStars: 3,
  },
  {
    id: 'build-a-gadget',
    worldId: 'makers-workshop',
    title: 'Build a Gadget',
    blurb: 'Put all your powers together and build your first little widget.',
    icon: 'wrench',
    status: 'coming-soon',
    minutes: 10,
    maxStars: 3,
  },
];

/* Visible lesson list: base lessons in their order, then lessons a part file
   adds, grouped by world. */
export const LESSONS = (() => {
  const byId = new Map(BASE_LESSONS.map((lesson) => [lesson.id, lesson]));
  const extra = [];
  for (const part of PARTS) {
    for (const lesson of (part && part.lessons) || []) {
      if (!lesson || typeof lesson.id !== 'string') continue;
      if (byId.has(lesson.id)) byId.set(lesson.id, lesson);
      else extra.push(lesson);
    }
  }
  const out = [];
  for (const world of WORLDS) {
    for (const lesson of BASE_LESSONS) if (lesson.worldId === world.id) out.push(byId.get(lesson.id));
    for (const lesson of extra) if (lesson.worldId === world.id) out.push(lesson);
  }
  for (const lesson of byId.values()) if (!out.includes(lesson)) out.push(lesson);
  for (const lesson of extra) if (!out.includes(lesson)) out.push(lesson);
  return out;
})();

export function getWorld(id) {
  return WORLDS.find((world) => world.id === id) || null;
}

export function getLesson(id) {
  return LESSONS.find((lesson) => lesson.id === id) || null;
}

export function getLessonNumber(id) {
  return LESSONS.findIndex((lesson) => lesson.id === id) + 1;
}

export function getLessonIds() {
  return LESSONS.map((lesson) => lesson.id);
}

export function getLessonMaxStars(lesson) {
  return lesson && Number.isFinite(lesson.maxStars) ? lesson.maxStars : 3;
}

export function getTotalStars() {
  return LESSONS.reduce((sum, lesson) => sum + getLessonMaxStars(lesson), 0);
}

/** Worlds in map order, each with its lessons in list order. */
export function getWorldsWithLessons() {
  return WORLDS.map((world) => ({
    ...world,
    lessons: LESSONS.filter((lesson) => lesson.worldId === world.id),
  })).filter((world) => world.lessons.length > 0);
}

/** The exact text the "Hear it" button is allowed to read. */
export function getReadAloudText(step) {
  if (!step) return '';
  if (step.type === 'quiz') return step.question || '';
  return step.text || '';
}
