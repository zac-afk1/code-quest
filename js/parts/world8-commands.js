/**
 * Code Quest — World 8 "Make a Command".
 * Owns: three typed-code lessons that teach code reuse with `teach NAME ... end`
 * and calls. The child teaches Bit a new word, then uses it again and again.
 *
 * Step types used: teach (with a small inline-SVG code card), quiz and typeit
 * (handled by js/lesson-engine.js + js/typeit.js + js/typeit-parse.js).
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
  teach: '#5236b8',
  call: '#b21e5a',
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

const ART_TEACH = codeCardArt([
  { text: 'teach go', tone: 'teach' },
  { text: 'move 3', tone: 'move', indent: 1 },
  { text: 'end', tone: 'end' },
  { text: 'go', tone: 'call' },
  { text: 'go', tone: 'call' },
], 'A code box with five lines: teach go, move 3 inside it, end, then go and go to call it two times.');

const ART_REPEAT_CALL = codeCardArt([
  { text: 'teach side', tone: 'teach' },
  { text: 'move 3', tone: 'move', indent: 1 },
  { text: 'right', tone: 'right', indent: 1 },
  { text: 'end', tone: 'end' },
  { text: 'repeat 4', tone: 'repeat' },
  { text: 'side', tone: 'call', indent: 1 },
  { text: 'end', tone: 'end' },
], 'A code box with seven lines: teach side with move 3 and right inside, end, then repeat 4 with side inside, then end.');

const ART_CHOICE = codeCardArt([
  { text: 'teach pick', tone: 'teach' },
  { text: 'if blocked', tone: 'end', indent: 1 },
  { text: 'right', tone: 'right', indent: 2 },
  { text: 'else', tone: 'else', indent: 1 },
  { text: 'left', tone: 'turn', indent: 2 },
  { text: 'end', tone: 'end', indent: 1 },
  { text: 'end', tone: 'end' },
], 'A code box with seven lines: teach pick, then if blocked with right inside, else with left inside, end for the if, then end for teach.');

export const lessons = [
  {
    id: 'make-teach-a-word',
    worldId: 'make-a-command',
    title: 'Teach a Word',
    blurb: 'Teach Bit a new word, then use it again and again.',
    icon: 'sparkles',
    status: 'available',
    minutes: 5,
    maxStars: 3,
    steps: [
      {
        id: 'mc1-learn',
        type: 'teach',
        label: 'Learn',
        title: 'A command is a named list of steps',
        text: 'A command is a list of steps with a name. Type teach go, put the steps inside, then type end. After that, type go to run those steps again and again.',
        artSvg: ART_TEACH,
        artCaption: 'teach go · move 3 · end → go',
      },
      {
        id: 'mc1-quiz',
        type: 'quiz',
        label: 'Quick check',
        title: 'Pick the best answer',
        question: 'What is a command?',
        choices: [
          { id: 'a', text: 'A named list of steps you can use again', icon: 'list', correct: true },
          { id: 'b', text: 'A kind of robot', icon: 'robot' },
          { id: 'c', text: 'A number that tells Bolt how far to move', icon: 'move' },
        ],
        explain: 'Yes! A command is a named list of steps. You teach it once, then call its name.',
        wrongHint: 'Think about steps with a name that you can use again.',
      },
      {
        id: 'mc1-go',
        type: 'typeit',
        label: 'Type it',
        title: 'Teach go and roll to the star',
        text: 'Bolt faces right. Teach a command called go with 3 moves inside. Then call go two times to reach the star.',
        typeit: {
          id: 'cmd-teach-go',
          cols: 7,
          rows: 5,
          start: { col: 0, row: 4, facing: 'east' },
          goal: { col: 6, row: 4 },
          obstacles: [{ col: 2, row: 1 }, { col: 5, row: 2 }],
          allowRepeat: true,
          allowCommands: true,
          starter: 'teach go\n',
          winText: 'You did it! go took Bolt all the way to the star!',
          hint: 'Line 1 is teach go. Put move 3 inside, type end, then type go two times.',
          ariaLabel: 'A 7 by 5 grid. Bolt starts in the bottom left corner, facing right. The star is in the bottom right corner, 6 steps to the right. Two rocks sit above the path.',
        },
      },
    ],
  },
  {
    id: 'make-one-name-many-times',
    worldId: 'make-a-command',
    title: 'One Name, Many Times',
    blurb: 'Teach a command that turns, then call it 4 times to make a square.',
    icon: 'repeat',
    status: 'available',
    minutes: 6,
    maxStars: 3,
    steps: [
      {
        id: 'mc2-learn',
        type: 'teach',
        label: 'Learn',
        title: 'Call it again and again',
        text: 'A command can turn too. Teach side with move 3 and right inside. Call side 4 times and Bolt walks a square. You can also put side inside repeat 4.',
        artSvg: ART_REPEAT_CALL,
        artCaption: 'teach side → repeat 4 → side → end',
      },
      {
        id: 'mc2-quiz',
        type: 'quiz',
        label: 'Quick check',
        title: 'Pick the best answer',
        question: 'Why use a command?',
        choices: [
          { id: 'a', text: 'To do the same steps many times with one short word', icon: 'repeat', correct: true },
          { id: 'b', text: 'To make the board bigger', icon: 'box' },
          { id: 'c', text: 'To stop Bolt from reaching the star', icon: 'lock' },
        ],
        explain: 'Yes! You teach the steps once, then call the same name many times.',
        wrongHint: 'Think about writing the steps once and using them again.',
      },
      {
        id: 'mc2-side',
        type: 'typeit',
        label: 'Type it',
        title: 'Walk a square',
        text: 'Bolt starts in the top left corner, facing right. Teach a command called side with move 3 and right inside. Call side 4 times, or put it in repeat 4. Then turn right and move 2 to the star.',
        typeit: {
          id: 'cmd-square-side',
          cols: 5,
          rows: 5,
          start: { col: 0, row: 0, facing: 'east' },
          goal: { col: 0, row: 2 },
          obstacles: [{ col: 4, row: 1 }, { col: 2, row: 4 }],
          allowRepeat: true,
          allowCommands: true,
          starter: '',
          winText: 'Brilliant! side made a square and Bolt found the star!',
          hint: 'Teach side with move 3 and right. Call side 4 times, or use repeat 4. Then turn right and move 2.',
          ariaLabel: 'A 5 by 5 grid. Bolt starts in the top left corner, facing right. The star is in the left column, in the middle row. Two rocks sit on the right side and near the bottom.',
        },
      },
    ],
  },
  {
    id: 'make-word-with-choice',
    worldId: 'make-a-command',
    title: 'Word with a Choice',
    blurb: 'Teach a command that checks for rocks, then call it more than once.',
    icon: 'question',
    status: 'available',
    minutes: 6,
    maxStars: 3,
    steps: [
      {
        id: 'mc3-learn',
        type: 'teach',
        label: 'Learn',
        title: 'A command can choose',
        text: 'A command can hold if blocked and else. Each time you call pick, Bolt checks what is ahead. If a rock or the edge is ahead, pick runs the if lines. If the way is clear, pick runs the else lines.',
        artSvg: ART_CHOICE,
        artCaption: 'blocked → right · clear → left',
      },
      {
        id: 'mc3-quiz',
        type: 'quiz',
        label: 'Quick check',
        title: 'Pick the best answer',
        question: 'A command has if blocked and else inside. What happens each time you call it?',
        choices: [
          { id: 'a', text: 'Bolt checks what is ahead at that moment', icon: 'question', correct: true },
          { id: 'b', text: 'Bolt checks only the first time', icon: 'repeat' },
          { id: 'c', text: 'The command never runs', icon: 'x' },
        ],
        explain: 'Yes! Each call looks at what is ahead right then, so the command can act in two ways.',
        wrongHint: 'Think about what if blocked does every time the command runs.',
      },
      {
        id: 'mc3-pick',
        type: 'typeit',
        label: 'Type it',
        title: 'Choose at the rock',
        text: 'Bolt faces a rock. Teach pick with if blocked and else inside: right when blocked, left when clear. Call pick, move 2, then call pick again and move 2 to the star.',
        typeit: {
          id: 'cmd-choice-pick',
          cols: 5,
          rows: 5,
          start: { col: 0, row: 0, facing: 'east' },
          goal: { col: 2, row: 2 },
          obstacles: [{ col: 1, row: 0 }, { col: 4, row: 1 }, { col: 2, row: 4 }],
          allowRepeat: true,
          allowCommands: true,
          starter: '',
          winText: 'Amazing! pick turned the right way both times!',
          hint: 'Teach pick with if blocked and else inside. Then type pick, move 2, pick, move 2.',
          ariaLabel: 'A 5 by 5 grid. Bolt starts in the top left corner, facing right. A rock sits right in front of Bolt. The star is in the middle of the board, 2 steps right and 2 steps down from Bolt. Two more rocks sit on the board.',
        },
      },
    ],
  },
];
