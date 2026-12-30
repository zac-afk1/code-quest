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
 *   gadget     { type:'gadget', label, title, text, gadget:{ id, goal, checklist } }
 *   typeit     { type:'typeit', label, title, text, typeit:{ id, cols, rows, ... } }
 *   draw       { type:'draw', label, title, text, draw:{ id, start, guide, freeDraw?, ... } }
 *   gamemaker  { type:'gamemaker', label, title, text, gamemaker:{ id, goal, checklist } }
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
import * as part10 from './parts/world7-gamemaker.js';
import * as part11 from './parts/practice-mixed.js';
import * as part12 from './parts/practice-fixit.js';
import * as part13 from './parts/world4-more.js';
import * as part14 from './parts/world3-more.js';
import * as part15 from './parts/world6-typeit-2.js';
import * as part16 from './parts/world8-commands.js';
import * as part17 from './parts/world9-score.js';
import * as part18 from './parts/world10-draw.js';

/* Extra lesson content lives in js/parts/*.js so several chats can work at
   the same time without editing this file. A part file exports `lessons`
   (same shape as below). A part lesson whose id matches a lesson
   below replaces it. */
const PARTS = [part1, part2, part3, part4, part5, part6, part7, part8, part9, part10, part11, part12, part13, part14, part15, part16, part17, part18];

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
  {
    id: 'game-maker',
    number: 7,
    title: 'Game Maker',
    tagline: 'Build a tiny game of your own and play it.',
    icon: 'gamepad',
    theme: 'plum',
  },
  {
    id: 'make-a-command',
    number: 8,
    title: 'Make a Command',
    tagline: 'Teach Bit new words and use them again and again.',
    icon: 'list',
    theme: 'mint',
  },
  {
    id: 'keep-score',
    number: 9,
    title: 'Keep Score',
    tagline: 'Make a number, change it, and count as Bolt goes.',
    icon: 'flag',
    theme: 'berry',
  },
  {
    id: 'draw-with-code',
    number: 10,
    title: 'Draw with Code',
    tagline: 'Drive a turtle pen with code and make a picture.',
    icon: 'pencil',
    theme: 'indigo',
  },
];

const BASE_LESSONS = [
  {
    id: 'what-is-code',
    worldId: 'first-steps',
    title: 'What Is Code?',
    blurb: 'Meet Bit and learn the secret behind every game and robot.',
    icon: 'sparkles',
    status: 'available',
    minutes: 5,
    maxStars: 3,
    steps: [
      {
        id: 'code-meaning',
        type: 'teach',
        label: 'Learn',
        title: 'Code is a list of steps',
        text: 'Code is a list of steps that tells a computer what to do. A computer follows your steps, one by one.',
        art: 'code-bubble',
        artCaption: 'Steps → Computer → Magic!',
      },
      {
        id: 'code-everywhere',
        type: 'teach',
        label: 'Learn',
        title: 'Code is all around you',
        text: 'Games, phones, tablets, and robots all use code. When you tap a button, code makes something happen.',
        art: 'code-everywhere',
        artCaption: 'Games · Phones · Robots',
      },
      {
        id: 'quiz-what',
        type: 'quiz',
        label: 'Quick check',
        title: 'Pick the best answer',
        question: 'What is code?',
        choices: [
          { id: 'a', text: 'A list of steps for a computer', icon: 'list', correct: true },
          { id: 'b', text: 'A kind of sandwich', icon: 'food' },
          { id: 'c', text: 'A song a computer sings', icon: 'music' },
        ],
        explain: 'Yes! Code is a list of steps that tells a computer what to do.',
        wrongHint: 'Not quite. Think about the steps that tell a computer what to do.',
      },
      {
        id: 'order',
        type: 'teach',
        label: 'Learn',
        title: 'Order matters',
        text: 'Computers follow code in order, from the first step to the last. Clear steps help the computer get it right.',
        art: 'steps-order',
        artCaption: '1. Plan → 2. Code → 3. Run',
      },
      {
        id: 'quiz-order',
        type: 'quiz',
        label: 'Quick check',
        title: 'Pick the best answer',
        question: 'How does a computer follow code?',
        choices: [
          { id: 'a', text: 'In order, from first to last', icon: 'list', correct: true },
          { id: 'b', text: 'In any random order', icon: 'shuffle' },
          { id: 'c', text: 'Backwards, from last to first', icon: 'back' },
        ],
        explain: 'That’s right! A computer follows your code in order, step by step.',
        wrongHint: 'Think about the order of steps. First step, then next step.',
      },
      {
        id: 'play-star',
        type: 'playground',
        label: 'Code playground',
        title: 'Help Bolt reach the star',
        text: 'Give Bolt a list of steps. Tap blocks to build your program, then press Run. Make Bolt land on the star!',
        requireGoal: true,
        playground: {
          id: 'first-steps-star',
          cols: 5,
          rows: 5,
          start: { col: 0, row: 2, facing: 'east' },
          goal: { col: 3, row: 0 },
          obstacles: [],
          allowRepeat: true,
          maxRepeat: 5,
          winText: 'You did it! Bolt reached the star!',
          hint: 'Move 3 times, turn left, then move 2 times. Try Repeat 3 × Move!',
          par: 5,
          ariaLabel: 'A 5 by 5 garden grid. Bolt starts on the left side, facing right. The star is near the top, right of center.',
        },
      },
    ],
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
