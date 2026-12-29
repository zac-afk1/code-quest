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
];

export const LESSONS = [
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
