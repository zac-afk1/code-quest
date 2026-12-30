/**
 * Code Quest — World 6 "Type It", second set.
 * Owns: three more typed-code lessons after the first three in
 * js/parts/world6-typeit.js. Kids type `if blocked ... end`, then
 * `if blocked ... else ... end`, then a `repeat` with `if blocked` inside.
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
  else: '#b21e5a',
  ink: '#22304f',
};

/** A small code-box picture for the teach steps. rows: [{ text, tone, indent? }] */
function codeCardArt(rows, label) {
  const lineStep = 30;
  const firstLineY = 82;
  const boxHeight = 48 + rows.length * lineStep + 14;
  const viewHeight = boxHeight + 20;
  const lines = rows.map((row, index) => (
    `<text x="${56 + (row.indent || 0) * 22}" y="${firstLineY + index * lineStep}" font-family="${FONT_MONO}" font-weight="700" font-size="22" fill="${WORD_COLORS[row.tone] || WORD_COLORS.ink}">${row.text}</text>`
  )).join('');
  return `<svg class="ti-teach-art" viewBox="0 0 360 ${viewHeight}" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">
  <rect x="22" y="10" width="316" height="${boxHeight}" rx="22" fill="#f3f8ff" stroke="#22304f" stroke-width="4.5"/>
  <path d="M22 48V32a22 22 0 0 1 22-22h272a22 22 0 0 1 22 22v16z" fill="#d9ecff"/>
  <path d="M22 48h316" fill="none" stroke="#22304f" stroke-width="4.5"/>
  <circle cx="44" cy="29" r="5.5" fill="#ff7a59" stroke="#22304f" stroke-width="3"/>
  <circle cx="64" cy="29" r="5.5" fill="#ffd447" stroke="#22304f" stroke-width="3"/>
  <circle cx="84" cy="29" r="5.5" fill="#2fbf7a" stroke="#22304f" stroke-width="3"/>
  <text x="320" y="35" text-anchor="end" font-family="${FONT_ROUND}" font-weight="900" font-size="13" fill="#4a5878">your code</text>
  ${lines}
</svg>`;
}

const ART_IF = codeCardArt([
  { text: 'if blocked', tone: 'end' },
  { text: 'right', tone: 'right', indent: 1 },
  { text: 'end', tone: 'end' },
  { text: 'move 2', tone: 'move' },
], 'A code box with four lines: if blocked, then right inside it, then end, then move 2.');

const ART_ELSE = codeCardArt([
  { text: 'if blocked', tone: 'end' },
  { text: 'right', tone: 'right', indent: 1 },
  { text: 'else', tone: 'else' },
  { text: 'left', tone: 'turn', indent: 1 },
  { text: 'end', tone: 'end' },
], 'A code box with five lines: if blocked, then right, then else, then left, then end.');

const ART_REPEAT_IF = codeCardArt([
  { text: 'repeat 3', tone: 'repeat' },
  { text: 'move', tone: 'move', indent: 1 },
  { text: 'if blocked', tone: 'end', indent: 1 },
  { text: 'right', tone: 'right', indent: 2 },
  { text: 'end', tone: 'end', indent: 1 },
  { text: 'end', tone: 'end' },
], 'A code box with six lines: repeat 3, then move, then if blocked with right inside it, then end for the if, then end for the repeat.');

export const lessons = [
  {
    id: 'type-it-if-words',
    worldId: 'type-it',
    title: 'If Blocked',
    blurb: 'Type if blocked to make Bolt choose what to do next.',
    icon: 'question',
    status: 'available',
    minutes: 6,
    maxStars: 3,
    steps: [
      {
        id: 'ti4-learn',
        type: 'teach',
        label: 'Learn',
        title: 'Type if blocked to choose',
        text: 'Type if blocked on its own line. Put the code to do inside. Type end to finish. If a rock or the edge is in front of Bolt, the inside code runs. If not, Bolt skips it.',
        artSvg: ART_IF,
        artCaption: 'if blocked → right → end',
      },
      {
        id: 'ti-if-1',
        type: 'typeit',
        label: 'Type it',
        title: 'A rock in the way',
        text: 'Bolt faces right and a rock is ahead. Type move, then if blocked to turn right, then move 2 to the star.',
        typeit: {
          id: 'ty-if-1',
          cols: 5,
          rows: 5,
          start: { col: 0, row: 2, facing: 'east' },
          goal: { col: 1, row: 4 },
          obstacles: [{ col: 2, row: 2 }, { col: 4, row: 0 }],
          allowRepeat: false,
          winText: 'Yes! if blocked made Bolt turn the right way!',
          hint: 'Line 1 is: move. The last line is: move 2',
          ariaLabel: 'A 5 by 5 grid. Bolt starts in the middle of the left side, facing right. A rock sits 2 steps to the right of Bolt. The star is near the bottom, one column from the left. Another rock sits in the top right corner.',
        },
      },
      {
        id: 'ti-if-2',
        type: 'typeit',
        label: 'Type it',
        title: 'The edge counts too',
        text: 'Bolt faces the edge of the board. Type if blocked to turn right. Then move 3 to the star.',
        typeit: {
          id: 'ty-if-2',
          cols: 5,
          rows: 5,
          start: { col: 4, row: 0, facing: 'east' },
          goal: { col: 4, row: 3 },
          obstacles: [{ col: 1, row: 2 }, { col: 2, row: 4 }],
          allowRepeat: false,
          winText: 'Great! Bolt saw the edge and turned!',
          hint: 'Line 1 is: if blocked. The last line is: move 3',
          ariaLabel: 'A 5 by 5 grid. Bolt starts in the top right corner, facing right, with the edge of the board in front. The star is in the right column, one row from the bottom. Two rocks sit on the board.',
        },
      },
      {
        id: 'ti-if-3',
        type: 'typeit',
        label: 'Type it',
        title: 'Two lines inside',
        text: 'Bolt faces a rock right away. Type if blocked. Put right and move 3 inside it. Type end to close.',
        typeit: {
          id: 'ty-if-3',
          cols: 5,
          rows: 5,
          start: { col: 0, row: 0, facing: 'east' },
          goal: { col: 0, row: 3 },
          obstacles: [{ col: 1, row: 0 }, { col: 3, row: 3 }, { col: 4, row: 1 }],
          allowRepeat: false,
          winText: 'Brilliant! Bolt checked, turned and rolled to the star!',
          hint: 'Line 1 is: if blocked. Put right and move 3 inside. Finish with end.',
          ariaLabel: 'A 5 by 5 grid. Bolt starts in the top left corner, facing right. A rock is right in front of Bolt. The star is in the left column, one row from the bottom. Two more rocks sit on the board.',
        },
      },
    ],
  },
  {
    id: 'type-it-if-else',
    worldId: 'type-it',
    title: 'If or Else',
    blurb: 'Type else to give Bolt a second choice.',
    icon: 'shuffle',
    status: 'available',
    minutes: 6,
    maxStars: 3,
    steps: [
      {
        id: 'ti5-learn',
        type: 'teach',
        label: 'Learn',
        title: 'Type else for the other choice',
        text: 'Type else on its own line inside if blocked. If the way is blocked, Bolt runs the lines after if. If the way is clear, Bolt runs the lines after else. Type end to finish.',
        artSvg: ART_ELSE,
        artCaption: 'blocked → right · clear → left',
      },
      {
        id: 'ti-else-1',
        type: 'typeit',
        label: 'Type it',
        title: 'The way is clear',
        text: 'The way is clear! Use if blocked and else to turn left. Then move 2 to the star.',
        typeit: {
          id: 'ty-else-1',
          cols: 5,
          rows: 5,
          start: { col: 0, row: 2, facing: 'east' },
          goal: { col: 0, row: 0 },
          obstacles: [{ col: 3, row: 4 }],
          allowRepeat: false,
          winText: 'Yes! The way was clear, so else did its job!',
          hint: 'Line 1 is: if blocked. Type else on line 3.',
          ariaLabel: 'A 5 by 5 grid. Bolt starts in the middle of the left side, facing right. The way ahead is clear. The star is in the top left corner. One rock sits in the bottom right area.',
        },
      },
      {
        id: 'ti-else-2',
        type: 'typeit',
        label: 'Type it',
        title: 'A rock on the way',
        text: 'Go one step. Then use if blocked with else. Go left if blocked. Move 2 if the way is clear. Then move 2 to the star.',
        typeit: {
          id: 'ty-else-2',
          cols: 5,
          rows: 5,
          start: { col: 0, row: 3, facing: 'east' },
          goal: { col: 1, row: 1 },
          obstacles: [{ col: 2, row: 3 }, { col: 4, row: 0 }],
          allowRepeat: false,
          winText: 'Super! if blocked picked the right path!',
          hint: 'Line 1 is: move. Line 2 is: if blocked.',
          ariaLabel: 'A 5 by 5 grid. Bolt starts on the left side, one row from the bottom, facing right. A rock sits 2 steps to the right of Bolt. The star is in the second column from the left, one row below the top. Another rock sits in the top right corner.',
        },
      },
      {
        id: 'ti-else-3',
        type: 'typeit',
        label: 'Type it',
        title: 'Turn at the edge',
        text: 'Bolt faces the edge of the board. Use if blocked with else to turn right when blocked, or left when clear. Then move 4 to the star.',
        typeit: {
          id: 'ty-else-3',
          cols: 5,
          rows: 5,
          start: { col: 4, row: 0, facing: 'east' },
          goal: { col: 4, row: 4 },
          obstacles: [{ col: 0, row: 1 }, { col: 2, row: 3 }],
          allowRepeat: false,
          winText: 'Amazing! Bolt turned at the edge and found the star!',
          hint: 'Line 1 is: if blocked. The last line is: move 4',
          ariaLabel: 'A 5 by 5 grid. Bolt starts in the top right corner, facing right, with the edge of the board in front. The star is in the bottom right corner, 4 steps below Bolt. Two rocks sit on the board.',
        },
      },
    ],
  },
  {
    id: 'type-it-repeat-if',
    worldId: 'type-it',
    title: 'Repeat and Check',
    blurb: 'Put if blocked inside repeat to walk and turn by itself.',
    icon: 'repeat',
    status: 'available',
    minutes: 7,
    maxStars: 3,
    steps: [
      {
        id: 'ti6-learn',
        type: 'teach',
        label: 'Learn',
        title: 'Put if blocked inside repeat',
        text: 'Type repeat 4, then move, then if blocked, then right, then end, then end again. The first end closes the if. The last end closes the repeat. Bolt checks for a rock or the edge at every step.',
        artSvg: ART_REPEAT_IF,
        artCaption: 'first end closes if · last end closes repeat',
      },
      {
        id: 'ti-ri-1',
        type: 'typeit',
        label: 'Type it',
        title: 'Walk and turn',
        text: 'Bolt faces right and a rock is ahead. Type repeat 3. Put move inside it. Then if blocked with right inside it. Close the if, then close the repeat.',
        typeit: {
          id: 'ty-ri-1',
          cols: 5,
          rows: 5,
          start: { col: 0, row: 1, facing: 'east' },
          goal: { col: 2, row: 2 },
          obstacles: [{ col: 3, row: 1 }, { col: 0, row: 4 }],
          allowRepeat: true,
          winText: 'Yes! repeat and if blocked worked together!',
          hint: 'Line 1 is: repeat 3. Line 3 is: if blocked. Type end two times at the end.',
          ariaLabel: 'A 5 by 5 grid. Bolt starts on the left side, one row below the top, facing right. A rock sits in the middle row, 3 steps to the right of Bolt. The star is one row below the middle, in the middle column. Another rock sits in the bottom left corner.',
        },
      },
      {
        id: 'ti-ri-2',
        type: 'typeit',
        label: 'Type it',
        title: 'Check first, then move',
        text: 'Bolt faces a rock right away. Inside repeat 4, check if blocked first, turn right, then move. Close the if, then close the repeat.',
        typeit: {
          id: 'ty-ri-2',
          cols: 5,
          rows: 5,
          start: { col: 0, row: 0, facing: 'east' },
          goal: { col: 0, row: 4 },
          obstacles: [{ col: 1, row: 0 }, { col: 3, row: 3 }],
          allowRepeat: true,
          winText: 'Great! Bolt turned at the rock and rolled to the star!',
          hint: 'Line 1 is: repeat 4. Put if blocked on line 2.',
          ariaLabel: 'A 5 by 5 grid. Bolt starts in the top left corner, facing right. A rock is right in front of Bolt. The star is in the bottom left corner, 4 steps below Bolt. Another rock sits on the board.',
        },
      },
      {
        id: 'ti-ri-3',
        type: 'typeit',
        label: 'Type it',
        title: 'Around the corner',
        text: 'Bolt starts in the top right corner. Use repeat 8. Inside it, if blocked, turn right, then move. Close the if, then close the repeat.',
        typeit: {
          id: 'ty-ri-3',
          cols: 5,
          rows: 5,
          start: { col: 4, row: 0, facing: 'east' },
          goal: { col: 0, row: 4 },
          obstacles: [{ col: 2, row: 2 }, { col: 1, row: 1 }],
          allowRepeat: true,
          winText: 'Wow! Bolt went around the corner all by itself!',
          hint: 'Line 1 is: repeat 8. Line 2 is: if blocked.',
          ariaLabel: 'A 5 by 5 grid. Bolt starts in the top right corner, facing right, with the edge of the board in front. The star is in the bottom left corner. Two rocks sit in the middle of the board.',
        },
      },
    ],
  },
];
