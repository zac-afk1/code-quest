/**
 * Code Quest — World 4 "Maker's Workshop", extra lesson part file.
 * Owns: the 'gadget-make-it-yours' lesson ("Make It Yours").
 *
 * Step types used: teach (with a small inline-SVG artSvg, 360 x 190),
 * quiz, and gadget (handled by js/lesson-engine.js + js/gadget.js).
 * The gadget step saves under codeQuest.gadget.v1 with builder id 'gm-yours'.
 *
 * Goal: the child must add a sound block, a colour block, and a count or a
 * repeat block. The gadget builder's built-in checklist chips only know
 * 'tap', 'repeatOrCount' and 'ran', so this lesson paints its own three
 * checklist chips from the goal callback. If gadget.js ever adds these keys
 * itself, its native checklist is left alone.
 */

import { Art } from '../art.js';

const INK = '#22304f';
const FONT = 'Arial Rounded MT Bold, Trebuchet MS, ui-rounded, sans-serif';

/* ------------------------------------------------------------------ */
/* Small SVG helpers (all art is drawn in code, viewBox 360 x 190)     */
/* ------------------------------------------------------------------ */

function svg(inner, label) {
  return `<svg class="art art-scene" viewBox="0 0 360 190" width="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${label}" focusable="false" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
}

function spark(x, y, s, color) {
  return `<path d="M0 -10 L2.6 -2.6 L10 0 L2.6 2.6 L0 10 L-2.6 2.6 L-10 0 L-2.6 -2.6 Z" transform="translate(${x} ${y}) scale(${s})" fill="${color}"/>`;
}

/* ------------------------------------------------------------------ */
/* Art 1: a gadget comes alive with a sound and a colour change        */
/* ------------------------------------------------------------------ */

const ART_ALIVE = svg(`
  <rect width="360" height="190" fill="#e6f6ff"/>
  <circle cx="24" cy="18" r="44" fill="#c9ecff" opacity=".8"/>
  <circle cx="340" cy="176" r="46" fill="#c9ecff" opacity=".8"/>
  ${spark(28, 160, 0.55, '#ffd447')}
  ${spark(336, 28, 0.55, '#ffd447')}
  <path d="M97 46 V30" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
  <circle cx="97" cy="24" r="7" fill="#ffd447" stroke="${INK}" stroke-width="4"/>
  <rect x="34" y="46" width="126" height="110" rx="28" fill="#ff8a3d" stroke="${INK}" stroke-width="5"/>
  <circle cx="74" cy="90" r="6.5" fill="${INK}"/>
  <circle cx="120" cy="90" r="6.5" fill="${INK}"/>
  <circle cx="76" cy="87.5" r="2" fill="#ffffff"/>
  <circle cx="122" cy="87.5" r="2" fill="#ffffff"/>
  <path d="M78 108 Q97 122 116 108" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
  <circle cx="56" cy="104" r="5.5" fill="#ff8fb8" opacity=".75"/>
  <circle cx="138" cy="104" r="5.5" fill="#ff8fb8" opacity=".75"/>
  <circle cx="60" cy="134" r="8.5" fill="#ffd447" stroke="${INK}" stroke-width="3.5"/>
  <circle cx="84" cy="134" r="8.5" fill="#23c7b8" stroke="${INK}" stroke-width="3.5"/>
  <circle cx="108" cy="134" r="8.5" fill="#8467ff" stroke="${INK}" stroke-width="3.5"/>
  <circle cx="132" cy="134" r="8.5" fill="#ff8fb8" stroke="${INK}" stroke-width="3.5"/>
  <path d="M204 78 H220 L240 60 V104 L220 86 H204 Z" fill="#3d8bff" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
  <path d="M250 72 Q260 82 250 92" fill="none" stroke="#3d8bff" stroke-width="5" stroke-linecap="round"/>
  <path d="M261 62 Q279 82 261 102" fill="none" stroke="#3d8bff" stroke-width="5" stroke-linecap="round"/>
  <path d="M304 54 V28 L330 22 V48" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
  <ellipse cx="298" cy="55" rx="8" ry="6" transform="rotate(-18 298 55)" fill="#ffd447" stroke="${INK}" stroke-width="4"/>
  <ellipse cx="324" cy="49" rx="8" ry="6" transform="rotate(-18 324 49)" fill="#ffd447" stroke="${INK}" stroke-width="4"/>
  <text x="97" y="176" text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="14" fill="${INK}">Change colour</text>
  <text x="258" y="176" text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="14" fill="${INK}">Play a sound</text>
`, 'A smiling orange gadget with four colour swatches on its belly. Beside it are a blue speaker with sound waves and a yellow music note.');

/* ------------------------------------------------------------------ */
/* Art 2: Count +1 keeps score, Repeat does it again                   */
/* ------------------------------------------------------------------ */

const ART_SCORE = svg(`
  <rect width="360" height="190" fill="#fff4dd"/>
  <circle cx="22" cy="172" r="48" fill="#ffd9a8" opacity=".6"/>
  <circle cx="334" cy="20" r="42" fill="#ffe08a" opacity=".55"/>
  ${spark(340, 158, 0.55, '#ffffff')}
  <rect x="18" y="42" width="158" height="102" rx="22" fill="#ffffff" stroke="${INK}" stroke-width="5"/>
  <rect x="32" y="56" width="130" height="44" rx="12" fill="${INK}"/>
  <text x="97" y="88" text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="27" fill="#aefcf2">1 2 3</text>
  <circle cx="62" cy="122" r="8" fill="#ffd447" stroke="${INK}" stroke-width="3.5"/>
  <circle cx="97" cy="122" r="8" fill="#ffd447" stroke="${INK}" stroke-width="3.5"/>
  <circle cx="132" cy="122" r="8" fill="#ff8fb8" stroke="${INK}" stroke-width="3.5"/>
  <circle cx="170" cy="42" r="18" fill="#2fbf7a" stroke="${INK}" stroke-width="5"/>
  <text x="170" y="49" text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="16" fill="#ffffff">+1</text>
  <g fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round">
    <path d="M222 90 A46 46 0 0 1 314 90"/>
    <path d="M300 76 L316 92 L332 76"/>
    <path d="M314 90 A46 46 0 0 1 222 90"/>
    <path d="M206 104 L222 88 L238 104"/>
  </g>
  <text x="268" y="103" text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="32" fill="${INK}">×3</text>
  <text x="97" y="174" text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="14" fill="${INK}">Count +1</text>
  <text x="268" y="174" text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="14" fill="${INK}">Repeat 3 times</text>
`, 'A score card shows one, two, three with a green plus-one badge. Beside it, two loop arrows go round the words times three.');

/* ------------------------------------------------------------------ */
/* Checklist + goal for the gadget step                                */
/* ------------------------------------------------------------------ */

const GOAL_ITEMS = [
  { key: 'sound', label: 'Play a sound' },
  { key: 'color', label: 'Change colour' },
  { key: 'countOrRepeat', label: 'Count +1 or Repeat' },
];

/** Read the three goal facts from the gadget builder's info object. */
function goalState(info) {
  const program = Array.isArray(info && info.program) ? info.program : [];
  const has = (type) => program.some((block) => block && block.type === type);
  return {
    sound: has('sound'),
    color: has('color'),
    countOrRepeat: has('count') || has('repeat'),
  };
}

/** Draw this lesson's three checklist chips inside the gadget step. */
function paintGoalChecks(state) {
  if (typeof document === 'undefined') return;
  const lists = document.querySelectorAll('.gadget[data-gadget-id="gm-yours"] .gadget-checks');
  for (const list of lists) {
    // Leave gadget.js's own checklist alone if it ever renders these keys.
    if (!list.hidden && list.children.length && list.dataset.gmOwn !== '1') continue;
    list.dataset.gmOwn = '1';
    list.hidden = false;
    list.innerHTML = GOAL_ITEMS.map((item) => {
      const done = Boolean(state[item.key]);
      return `<li class="gadget-check${done ? ' is-done' : ''}">${Art.icon(done ? 'check' : 'flag')}<span>${item.label}</span></li>`;
    }).join('');
  }
}

/** Goal callback: Next unlocks only when sound, colour and count-or-repeat are all there. */
function yoursGoal(info) {
  const state = goalState(info);
  // Run after the gadget builder has redrawn its own (empty) checklist.
  queueMicrotask(() => paintGoalChecks(state));
  return state.sound && state.color && state.countOrRepeat;
}

/* ------------------------------------------------------------------ */
/* Lesson                                                              */
/* ------------------------------------------------------------------ */

export const lessons = [
  {
    id: 'gadget-make-it-yours',
    worldId: 'makers-workshop',
    title: 'Make It Yours',
    blurb: 'Add a sound, a colour change and a counter to make a gadget that feels alive.',
    icon: 'sparkles',
    status: 'available',
    minutes: 7,
    maxStars: 3,
    steps: [
      {
        id: 'gm-alive',
        type: 'teach',
        label: 'Learn',
        title: 'Make your gadget feel alive',
        text: 'A “Play a sound” block makes your gadget beep or sing. A “Change colour” block gives it a new colour. Add both and your gadget feels alive!',
        artSvg: ART_ALIVE,
        artCaption: 'Play a sound · Change colour',
      },
      {
        id: 'gm-score-or-repeat',
        type: 'teach',
        label: 'Learn',
        title: 'Keep score or do it again',
        text: 'A “Count +1” block adds one to the count, so your gadget can keep score. A “Repeat” block does the block under it again and again.',
        artSvg: ART_SCORE,
        artCaption: 'Count +1 · Repeat 3 times',
      },
      {
        id: 'gm-quiz-repeat',
        type: 'quiz',
        label: 'Quick check',
        title: 'Pick the best answer',
        question: 'Which block makes a gadget do the same thing again and again?',
        choices: [
          { id: 'a', text: 'A “Repeat” block', icon: 'repeat', correct: true },
          { id: 'b', text: 'A “Change colour” block', icon: 'bulb' },
          { id: 'c', text: 'A “Play a sound” block', icon: 'music' },
        ],
        explain: 'Yes! “Repeat” does the block under it again and again. You can pick 2, 3, 4 or 5 times.',
        wrongHint: 'Look for the block with loop arrows. It does the same thing more than once.',
      },
      {
        id: 'gm-quiz-count',
        type: 'quiz',
        label: 'Quick check',
        title: 'Pick the best answer',
        question: 'Which block adds 1 to the count each time it runs?',
        choices: [
          { id: 'a', text: 'A “Count +1” block', icon: 'plus', correct: true },
          { id: 'b', text: 'A “Wait” block', icon: 'reset' },
          { id: 'c', text: 'A “Say hi” block', icon: 'speaker' },
        ],
        explain: 'That’s right! “Count +1” adds one to the count. Run it again and the count goes up.',
        wrongHint: 'Look for the block with a plus sign. It adds one to the number.',
      },
      {
        id: 'gm-build-yours',
        type: 'gadget',
        label: 'Your turn',
        title: 'Build a gadget that is all yours',
        text: 'Pick a gadget you like. Add all three: a “Play a sound” block, a “Change colour” block, and a “Count +1” or “Repeat” block. Then press Play and tap your gadget!',
        gadget: {
          id: 'gm-yours',
          checklist: ['sound', 'color', 'countOrRepeat'],
          goal: yoursGoal,
        },
      },
    ],
  },
];
