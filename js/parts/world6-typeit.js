/**
 * Code Quest — World 6 "Type It".
 * Owns: the three typed-code lessons that replace the `type-it-start`
 * placeholder. Kids type real code words (move, left, right, repeat, end)
 * into the code box from js/typeit.js instead of tapping blocks.
 *
 * Step types used: teach (with a small inline-SVG code card) and typeit
 * (handled by js/lesson-engine.js + js/typeit.js).
 */

const FONT_ROUND = 'Arial Rounded MT Bold, Trebuchet MS, sans-serif';
const FONT_MONO = 'ui-monospace, Menlo, Consolas, monospace';
const WORD_COLORS = {
  move: '#1d5fbf',
  turn: '#5236b8',
  right: '#b6481f',
  repeat: '#8a5a05',
  end: '#0e8f8a',
  ink: '#22304f',
};

/** A small code-box picture for the teach steps. rows: [{ text, tone, indent? }] */
function codeCardArt(rows, label) {
  const lines = rows.map((row, index) => (
    `<text x="${56 + (row.indent || 0) * 22}" y="${86 + index * 32}" font-family="${FONT_MONO}" font-weight="700" font-size="24" fill="${WORD_COLORS[row.tone] || WORD_COLORS.ink}">${row.text}</text>`
  )).join('');
  return `<svg class="ti-teach-art" viewBox="0 0 360 180" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">
  <rect x="22" y="10" width="316" height="160" rx="22" fill="#f3f8ff" stroke="#22304f" stroke-width="4.5"/>
  <path d="M22 48V32a22 22 0 0 1 22-22h272a22 22 0 0 1 22 22v16z" fill="#d9ecff"/>
  <path d="M22 48h316" fill="none" stroke="#22304f" stroke-width="4.5"/>
  <circle cx="44" cy="29" r="5.5" fill="#ff7a59" stroke="#22304f" stroke-width="3"/>
  <circle cx="64" cy="29" r="5.5" fill="#ffd447" stroke="#22304f" stroke-width="3"/>
  <circle cx="84" cy="29" r="5.5" fill="#2fbf7a" stroke="#22304f" stroke-width="3"/>
  <text x="320" y="35" text-anchor="end" font-family="${FONT_ROUND}" font-weight="900" font-size="13" fill="#4a5878">your code</text>
  ${lines}
</svg>`;
}

const ART_MOVE = codeCardArt([
  { text: 'move', tone: 'move' },
  { text: 'move 3', tone: 'move' },
], 'A code box with two lines: move, and move 3.');

const ART_TURN = codeCardArt([
  { text: 'move 2', tone: 'move' },
  { text: 'right', tone: 'right' },
  { text: 'move 2', tone: 'move' },
], 'A code box with three lines: move 2, right, and move 2.');

const ART_REPEAT = codeCardArt([
  { text: 'repeat 3', tone: 'repeat' },
  { text: 'move', tone: 'move', indent: 1 },
  { text: 'end', tone: 'end' },
], 'A code box with three lines: repeat 3, then move inside it, then end.');

export const lessons = [
  {
    id: 'type-it-first-words',
    worldId: 'type-it',
    title: 'First Code Words',
    blurb: 'Type move and a number to roll Bolt to the star.',
    icon: 'move',
    status: 'available',
    minutes: 5,
    maxStars: 3,
    steps: [
      {
        id: 'ti1-learn',
        type: 'teach',
        label: 'Learn',
        title: 'Type move to go',
        text: 'Type one code word on each line. Type move to go one step. Type move 3 to go three steps.',
        artSvg: ART_MOVE,
        artCaption: 'move = 1 step · move 3 = 3 steps',
      },
      {
        id: 'ti-run-1',
        type: 'typeit',
        label: 'Type it',
        title: 'Finish the code',
        text: 'Bolt faces right. Finish the code so Bolt lands on the star. Then press Run.',
        typeit: {
          id: 'ty-run-1',
          cols: 5,
          rows: 5,
          start: { col: 0, row: 2, facing: 'east' },
          goal: { col: 3, row: 2 },
          obstacles: [],
          allowRepeat: false,
          starter: 'move 2\n',
          winText: 'You did it! Bolt rolled right to the star!',
          hint: 'Line 1 is: move 3',
          ariaLabel: 'A 5 by 5 grid. Bolt starts in the middle of the left side, facing right. The star is on the same row, 3 steps to the right.',
        },
      },
      {
        id: 'ti-run-2',
        type: 'typeit',
        label: 'Type it',
        title: 'Down to the star',
        text: 'Bolt faces down. Type the steps to reach the star.',
        typeit: {
          id: 'ty-run-2',
          cols: 5,
          rows: 5,
          start: { col: 1, row: 0, facing: 'south' },
          goal: { col: 1, row: 4 },
          obstacles: [],
          allowRepeat: false,
          winText: 'Great! Bolt went down to the star!',
          hint: 'Line 1 is: move 2',
          ariaLabel: 'A 5 by 5 grid. Bolt starts in the top row, second column from the left, facing down. The star is in the bottom row, second column from the left, 4 steps below Bolt.',
        },
      },
      {
        id: 'ti-run-3',
        type: 'typeit',
        label: 'Type it',
        title: 'A long way left',
        text: 'Bolt faces left. This run is longer. Can you reach the star?',
        typeit: {
          id: 'ty-run-3',
          cols: 6,
          rows: 5,
          start: { col: 5, row: 2, facing: 'west' },
          goal: { col: 0, row: 2 },
          obstacles: [{ col: 3, row: 0 }, { col: 1, row: 4 }],
          allowRepeat: false,
          winText: 'Wow! Bolt crossed the whole board!',
          hint: 'Line 1 is: move 2',
          ariaLabel: 'A 6 by 5 grid. Bolt starts on the right side, in the middle row, facing left. The star is in the middle row, on the far left. Two rocks sit on the board, one in the top row and one in the bottom row.',
        },
      },
    ],
  },
  {
    id: 'type-it-turn-corner',
    worldId: 'type-it',
    title: 'Turn the Corner',
    blurb: 'Type left and right to turn Bolt, then move to the star.',
    icon: 'turn-right',
    status: 'available',
    minutes: 6,
    maxStars: 3,
    steps: [
      {
        id: 'ti2-learn',
        type: 'teach',
        label: 'Learn',
        title: 'Type left or right to turn',
        text: 'Type left or right to turn Bolt on the spot. Then type move to go the new way.',
        artSvg: ART_TURN,
        artCaption: 'move 2 · right · move 2',
      },
      {
        id: 'ti-turn-1',
        type: 'typeit',
        label: 'Type it',
        title: 'One turn to the star',
        text: 'Bolt faces right. Go straight, turn, then go straight again.',
        typeit: {
          id: 'ty-turn-1',
          cols: 5,
          rows: 5,
          start: { col: 0, row: 3, facing: 'east' },
          goal: { col: 2, row: 1 },
          obstacles: [],
          allowRepeat: false,
          winText: 'Nice! One clean turn took Bolt to the star!',
          hint: 'Line 1 is: move 2',
          ariaLabel: 'A 5 by 5 grid. Bolt starts on the left side, one row from the bottom, facing right. The star is in the middle column, one row down from the top. It is 2 steps right and 2 steps up from Bolt.',
        },
      },
      {
        id: 'ti-turn-2',
        type: 'typeit',
        label: 'Type it',
        title: 'Up, then right',
        text: 'Bolt faces up. Go up, turn right, then roll to the star.',
        typeit: {
          id: 'ty-turn-2',
          cols: 5,
          rows: 5,
          start: { col: 1, row: 4, facing: 'north' },
          goal: { col: 4, row: 2 },
          obstacles: [{ col: 1, row: 1 }, { col: 3, row: 4 }],
          allowRepeat: false,
          winText: 'Super! Bolt found the star!',
          hint: 'Line 1 is: move 2',
          ariaLabel: 'A 5 by 5 grid. Bolt starts in the bottom row, second column from the left, facing up. The star is in the right column, in the middle row. Two rocks sit on the board, one above Bolt and one to the right of Bolt.',
        },
      },
      {
        id: 'ti-turn-3',
        type: 'typeit',
        label: 'Type it',
        title: 'Two corners',
        text: 'Bolt faces right, but a rock is in the way. Turn two times to reach the star.',
        typeit: {
          id: 'ty-turn-3',
          cols: 5,
          rows: 5,
          start: { col: 0, row: 4, facing: 'east' },
          goal: { col: 4, row: 1 },
          obstacles: [{ col: 2, row: 4 }, { col: 3, row: 2 }],
          allowRepeat: false,
          winText: 'Amazing! Two turns and Bolt is on the star!',
          hint: 'Line 1 is: move',
          ariaLabel: 'A 5 by 5 grid. Bolt starts in the bottom left corner, facing right. A rock sits on the bottom row, to the right of Bolt. The star is in the right column, one row down from the top. Another rock sits on the board.',
        },
      },
    ],
  },
  {
    id: 'type-it-repeat-it',
    worldId: 'type-it',
    title: 'Repeat It',
    blurb: 'Type repeat and end to do a step many times with less code.',
    icon: 'repeat',
    status: 'available',
    minutes: 6,
    maxStars: 3,
    steps: [
      {
        id: 'ti3-learn',
        type: 'teach',
        label: 'Learn',
        title: 'Type repeat to do it again',
        text: 'Type repeat 3 on its own line. Put the code to repeat inside. Type end on its own line to finish.',
        artSvg: ART_REPEAT,
        artCaption: 'repeat 3 → move → end',
      },
      {
        id: 'ti-repeat-1',
        type: 'typeit',
        label: 'Type it',
        title: 'Repeat to the star',
        text: 'Bolt needs 4 steps. Type repeat 4, then move, then end. Or just type move 4!',
        typeit: {
          id: 'ty-repeat-1',
          cols: 5,
          rows: 5,
          start: { col: 0, row: 2, facing: 'east' },
          goal: { col: 4, row: 2 },
          obstacles: [],
          allowRepeat: true,
          winText: 'Yes! repeat did the work for you!',
          hint: 'Line 1 is: repeat 4',
          ariaLabel: 'A 5 by 5 grid. Bolt starts in the middle of the left side, facing right. The star is in the middle of the right side, 4 steps to the right.',
        },
      },
      {
        id: 'ti-repeat-2',
        type: 'typeit',
        label: 'Type it',
        title: 'All the way down',
        text: 'Bolt faces down and needs 5 steps. Use repeat 5, move and end.',
        typeit: {
          id: 'ty-repeat-2',
          cols: 6,
          rows: 6,
          start: { col: 1, row: 0, facing: 'south' },
          goal: { col: 1, row: 5 },
          obstacles: [{ col: 4, row: 2 }, { col: 3, row: 5 }],
          allowRepeat: true,
          winText: 'Great! repeat 5 took Bolt all the way down!',
          hint: 'Line 1 is: repeat 5',
          ariaLabel: 'A 6 by 6 grid. Bolt starts in the top row, second column from the left, facing down. The star is in the bottom row, second column from the left, 5 steps below Bolt. Two rocks sit on the board.',
        },
      },
      {
        id: 'ti-repeat-3',
        type: 'typeit',
        label: 'Type it',
        title: 'Repeat, turn, repeat',
        text: 'Use repeat for both long paths. Type repeat 3, move, end. Then turn left and do it again!',
        typeit: {
          id: 'ty-repeat-3',
          cols: 6,
          rows: 6,
          start: { col: 0, row: 4, facing: 'east' },
          goal: { col: 5, row: 1 },
          obstacles: [{ col: 2, row: 2 }, { col: 4, row: 4 }],
          allowRepeat: true,
          winText: 'Brilliant! repeats made that code short and sweet!',
          hint: 'Line 1 is: repeat 3',
          ariaLabel: 'A 6 by 6 grid. Bolt starts in the left column, one row from the bottom, facing right. The star is in the right column, one row from the top. Two rocks sit on the board, one in the bottom area and one in the middle.',
        },
      },
    ],
  },
];
