/**
 * Code Quest — World 3: Big Brain (extra part file).
 * Owns: the 'if-blocked-basics' lesson, which brings the "If blocked, turn"
 * block from Practice Park into Big Brain so conditions get a hands-on step.
 * Step shape and the playground config follow README.md and js/lessons.js.
 */

const INK = '#22304f';
const FONT = 'Arial Rounded MT Bold, Trebuchet MS, ui-rounded, sans-serif';

function svg(inner) {
  return `<svg class="art art-scene" viewBox="0 0 360 190" width="100%" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
}

function arrowLine(x1, y1, x2, y2, color = INK, w = 5) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const head = 10;
  const hx1 = x2 + Math.cos(angle + Math.PI * 0.82) * head;
  const hy1 = y2 + Math.sin(angle + Math.PI * 0.82) * head;
  const hx2 = x2 + Math.cos(angle - Math.PI * 0.82) * head;
  const hy2 = y2 + Math.sin(angle - Math.PI * 0.82) * head;
  return `<g fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">`
    + `<path d="M${x1} ${y1} L${x2} ${y2}"/>`
    + `<path d="M${hx1.toFixed(1)} ${hy1.toFixed(1)} L${x2} ${y2} L${hx2.toFixed(1)} ${hy2.toFixed(1)}"/>`
    + '</g>';
}

/* A wall ahead of Bolt, and Bolt turning right. */
const ART_WALL = svg(`
  <rect width="360" height="190" fill="#dff5d0"/>
  <circle cx="326" cy="26" r="42" fill="#ffe08a" opacity=".55"/>
  <circle cx="22" cy="172" r="44" fill="#bfe9b2" opacity=".8"/>
  <rect x="0" y="140" width="360" height="50" fill="#bfe9b2"/>
  <g fill="none" stroke="#8fd17f" stroke-width="3" stroke-linecap="round">
    <path d="M28 140 q6 -10 12 0"/>
    <path d="M164 140 q6 -10 12 0"/>
    <path d="M338 140 q6 -10 12 0"/>
  </g>
  <rect x="56" y="8" width="248" height="38" rx="19" fill="#ffffff" stroke="${INK}" stroke-width="4"/>
  <text x="180" y="34" text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="17" fill="${INK}">If blocked, then turn!</text>
  <ellipse cx="108" cy="152" rx="34" ry="8" fill="${INK}" opacity=".14"/>
  <rect x="82" y="82" width="56" height="54" rx="16" fill="#3d8bff" stroke="${INK}" stroke-width="5"/>
  <rect x="90" y="96" width="40" height="22" rx="10" fill="#ffffff" stroke="${INK}" stroke-width="4"/>
  <circle cx="102" cy="107" r="4.4" fill="${INK}"/>
  <circle cx="120" cy="107" r="4.4" fill="${INK}"/>
  <path d="M110 82 V 66" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
  <circle cx="110" cy="62" r="7" fill="#ffd447" stroke="${INK}" stroke-width="4"/>
  <rect x="86" y="130" width="14" height="16" rx="5" fill="#3d8bff" stroke="${INK}" stroke-width="4"/>
  <rect x="120" y="130" width="14" height="16" rx="5" fill="#3d8bff" stroke="${INK}" stroke-width="4"/>
  <g fill="#b9c4d6" stroke="${INK}" stroke-width="4" stroke-linejoin="round">
    <polygon points="238,146 238,98 260,74 284,98 284,146"/>
    <polygon points="278,146 278,86 302,62 330,86 330,146" fill="#cdd7e6"/>
    <path d="M294 110 l13 10 -7 14" fill="none" stroke-width="3.4" stroke-linecap="round"/>
  </g>
  <text x="284" y="170" text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="14" fill="${INK}">Wall ahead</text>
  <path d="M150 118 C176 124 178 142 164 158" fill="none" stroke="#ff7a59" stroke-width="6" stroke-linecap="round"/>
  <path d="M150 148 L164 160 L178 150" fill="none" stroke="#ff7a59" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="176" y="80" text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="14" fill="#ff7a59">turn right</text>
`);

/* The If blocked, turn block next to a rock. */
const ART_IFBLOCK = svg(`
  <rect width="360" height="190" fill="#e2fbf7"/>
  <circle cx="330" cy="164" r="46" fill="#b9f2ea" opacity=".8"/>
  <circle cx="22" cy="24" r="42" fill="#ffffff" opacity=".7"/>
  <rect x="20" y="64" width="180" height="72" rx="16" fill="#23c7b8" stroke="${INK}" stroke-width="5"/>
  <circle cx="56" cy="100" r="18" fill="#ffffff" stroke="${INK}" stroke-width="4"/>
  <text x="56" y="109" text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="24" fill="#0e8f8a">?</text>
  <text x="136" y="95" text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="17" fill="#ffffff">If blocked,</text>
  <text x="136" y="119" text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="17" fill="#ffffff">turn</text>
  ${arrowLine(206, 100, 236, 100, INK, 5)}
  <text x="280" y="40" text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="14" fill="${INK}">Rock in the way?</text>
  <g fill="#b9c4d6" stroke="${INK}" stroke-width="4" stroke-linejoin="round">
    <polygon points="242,152 238,104 262,76 292,78 314,106 308,152"/>
  </g>
  <path d="M260 112 l14 7 M288 106 l-9 11" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>
  <text x="180" y="174" text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="14" fill="${INK}">Check first. Turn only when blocked!</text>
`);

export const lessons = [
  {
    id: 'if-blocked-basics',
    worldId: 'big-brain',
    title: 'If Blocked, Turn',
    blurb: 'Use a real If block: Bolt turns only when something is in the way.',
    icon: 'turn-right',
    status: 'available',
    minutes: 5,
    maxStars: 3,
    steps: [
      {
        id: 'if-then-wall',
        type: 'teach',
        label: 'Learn',
        title: 'If this happens, then do that',
        text: 'A condition is a check: if this happens, then do that. If a wall is ahead, Bolt is blocked. Then Bolt turns right and keeps going.',
        artSvg: ART_WALL,
        artCaption: 'If a wall is ahead, then turn right',
      },
      {
        id: 'meet-if-block',
        type: 'teach',
        label: 'Learn',
        title: 'Meet If blocked, turn',
        text: 'This is the If blocked, turn block. Bolt looks at the spot in front. If a rock is there, Bolt turns right. If the way is clear, Bolt does nothing and keeps going.',
        artSvg: ART_IFBLOCK,
        artCaption: 'Bolt only turns when something is in the way',
      },
      {
        id: 'quiz-if-block',
        type: 'quiz',
        label: 'Quick check',
        title: 'Pick the best answer',
        question: 'A rock is right in front of Bolt. Which block makes Bolt decide and turn?',
        choices: [
          { id: 'a', text: 'Move', icon: 'move' },
          { id: 'b', text: 'If blocked, turn', icon: 'question', correct: true },
          { id: 'c', text: 'Repeat', icon: 'repeat' },
        ],
        explain: 'Yes! If blocked, turn checks first. A rock is in front, so Bolt turns right.',
        wrongHint: 'Look for the block that checks first, then turns.',
      },
      {
        id: 'cb-wall-1',
        type: 'playground',
        label: 'Code playground',
        title: 'One rock in front',
        text: 'A rock sits right in front of Bolt. Put If blocked, turn and Move inside Repeat 6 times. Bolt turns at the rock and walks to the star.',
        requireGoal: true,
        playground: {
          id: 'cb-wall-1',
          cols: 5,
          rows: 5,
          start: { col: 2, row: 0, facing: 'east' },
          goal: { col: 0, row: 4 },
          obstacles: [{ col: 3, row: 0 }],
          allowRepeat: true,
          maxRepeat: 6,
          allowIf: true,
          maxBlocks: 3,
          maxActions: 40,
          winText: 'You did it! Bolt turned at the rock and found the star!',
          hint: 'Use the If blocked, turn block.',
          par: 3,
          ariaLabel: 'A 5 by 5 grid. Bolt starts in the top row, one column right of centre, facing right. One rock sits right in front of Bolt. The star is in the bottom left corner.',
        },
      },
      {
        id: 'cb-wall-2',
        type: 'playground',
        label: 'Code playground',
        title: 'A long wall',
        text: 'A long wall of rocks blocks the way. Put Move and If blocked, turn inside Repeat 8 times. Bolt walks along the wall to the star.',
        requireGoal: true,
        playground: {
          id: 'cb-wall-2',
          cols: 7,
          rows: 6,
          start: { col: 0, row: 0, facing: 'east' },
          goal: { col: 3, row: 5 },
          obstacles: [
            { col: 4, row: 0 },
            { col: 4, row: 1 },
            { col: 4, row: 2 },
            { col: 4, row: 3 },
            { col: 4, row: 4 },
          ],
          allowRepeat: true,
          maxRepeat: 8,
          allowIf: true,
          maxBlocks: 4,
          maxActions: 60,
          winText: 'You did it! Bolt walked along the long wall to the star!',
          hint: 'Put the If blocked, turn block inside Repeat.',
          par: 3,
          ariaLabel: 'A 7 by 6 grid. Bolt starts in the top left corner, facing right. A wall of five rocks stands in the fifth column, with a gap at the bottom. The star is in the bottom row, in the fourth column.',
        },
      },
      {
        id: 'cb-wall-3',
        type: 'playground',
        label: 'Code playground',
        title: 'The L wall',
        text: 'Rocks make an L-shaped wall. Put Move and If blocked, turn inside Repeat 7 times. Bolt turns at each wall and lands on the star.',
        requireGoal: true,
        playground: {
          id: 'cb-wall-3',
          cols: 6,
          rows: 6,
          start: { col: 0, row: 1, facing: 'east' },
          goal: { col: 1, row: 3 },
          obstacles: [
            { col: 4, row: 1 },
            { col: 4, row: 2 },
            { col: 4, row: 3 },
            { col: 4, row: 4 },
            { col: 2, row: 4 },
            { col: 3, row: 4 },
          ],
          allowRepeat: true,
          maxRepeat: 7,
          allowIf: true,
          maxBlocks: 3,
          maxActions: 60,
          winText: 'You did it! Two turns around the L wall and Bolt reached the star!',
          hint: 'Use Repeat and If blocked, turn together.',
          par: 3,
          ariaLabel: 'A 6 by 6 grid. Bolt starts in the second row, in the left column, facing right. Rocks make an L-shaped wall: a column on the right and a row along the bottom. The star is in the second column, fourth row.',
        },
      },
    ],
  },
];
