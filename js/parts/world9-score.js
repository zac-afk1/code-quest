/**
 * Code Quest — World 9 "Keep Score".
 * Owns: three typed-code lessons that teach a number the child can set, add
 * to, and check: `set score 0`, `add 1 to score` and `repeat until score N`.
 * Bolt wins only when Bolt reaches the star AND the score is the target.
 *
 * Step types used: teach (with a small inline-SVG code card), quiz and typeit
 * (handled by js/lesson-engine.js + js/typeit.js + js/typeit-parse.js +
 * js/typeit-score.js).
 */

const FONT_ROUND = 'Arial Rounded MT Bold, Trebuchet MS, sans-serif';
const FONT_MONO = 'ui-monospace, Menlo, Consolas, monospace';
const WORD_COLORS = {
  move: '#1d5fbf',
  right: '#b6481f',
  repeat: '#8a5a05',
  end: '#0e8f8a',
  set: '#5236b8',
  add: '#0e6f6a',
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
  <rect x="22" y="10" width="316" height="${boxHeight}" rx="22" fill="#fff5fa" stroke="#22304f" stroke-width="4.5"/>
  <path d="M22 48V32a22 22 0 0 1 22-22h272a22 22 0 0 1 22 22v16z" fill="#ffd9eb"/>
  <path d="M22 48h316" fill="none" stroke="#22304f" stroke-width="4.5"/>
  <circle cx="44" cy="29" r="5.5" fill="#ff7a59" stroke="#22304f" stroke-width="3"/>
  <circle cx="64" cy="29" r="5.5" fill="#ffd447" stroke="#22304f" stroke-width="3"/>
  <circle cx="84" cy="29" r="5.5" fill="#2fbf7a" stroke="#22304f" stroke-width="3"/>
  <text x="320" y="35" text-anchor="end" font-family="${FONT_ROUND}" font-weight="900" font-size="13" fill="#4a5878">your code</text>
  ${lines}
</svg>`;
}

const ART_SET_ADD = codeCardArt([
  { text: 'set score 0', tone: 'set' },
  { text: 'add 1 to score', tone: 'add' },
  { text: 'add 1 to score', tone: 'add' },
], 'A code box with three lines: set score 0, then add 1 to score, then add 1 to score again. The score goes from 0 to 2.');

const ART_UNTIL = codeCardArt([
  { text: 'set score 0', tone: 'set' },
  { text: 'repeat until score 3', tone: 'repeat' },
  { text: 'move', tone: 'move', indent: 1 },
  { text: 'add 1 to score', tone: 'add', indent: 1 },
  { text: 'end', tone: 'end' },
], 'A code box with five lines: set score 0, repeat until score 3, move inside it, add 1 to score inside it, then end.');

const ART_SQUARE = codeCardArt([
  { text: 'set score 0', tone: 'set' },
  { text: 'repeat until score 4', tone: 'repeat' },
  { text: 'move 3', tone: 'move', indent: 1 },
  { text: 'right', tone: 'right', indent: 1 },
  { text: 'add 1 to score', tone: 'add', indent: 1 },
  { text: 'end', tone: 'end' },
], 'A code box with six lines: set score 0, repeat until score 4, then move 3, right and add 1 to score inside the loop, then end.');

export const lessons = [
  {
    id: 'score-make-a-number',
    worldId: 'keep-score',
    title: 'Make a Number',
    blurb: 'Set score to 0, add 1, and watch the counter go up.',
    icon: 'box',
    status: 'available',
    minutes: 5,
    maxStars: 3,
    steps: [
      {
        id: 'sc1-learn',
        type: 'teach',
        label: 'Learn',
        title: 'A variable is a named number',
        text: 'A variable is a box with a name that holds a number. Type set score 0 to make a box called score and put 0 in it. Then type add 1 to score to put 1 more in the box. Watch the score counter go up each time you add.',
        artSvg: ART_SET_ADD,
        artCaption: 'set score 0 → add 1 → score: 2',
      },
      {
        id: 'sc1-quiz',
        type: 'quiz',
        label: 'Quick check',
        title: 'Pick the best answer',
        question: 'What does set score 0 do?',
        choices: [
          { id: 'a', text: 'Makes a number called score and starts it at 0', icon: 'box', correct: true },
          { id: 'b', text: 'Moves Bolt 0 steps', icon: 'move' },
          { id: 'c', text: 'Turns Bolt around', icon: 'turn-right' },
        ],
        explain: 'Yes! set score 0 makes a box called score and puts 0 in it. Then add 1 to score puts 1 more in the box.',
        wrongHint: 'Think about a box named score with the number 0 in it.',
      },
      {
        id: 'sc1-set-add',
        type: 'typeit',
        label: 'Type it',
        title: 'Add up to 2',
        text: 'Bolt faces right. Line 1 already sets score to 0. Add 1 to score two times and move Bolt to the star. To win, Bolt must reach the star and the score must be 2.',
        typeit: {
          id: 'score-set-add',
          cols: 5,
          rows: 5,
          start: { col: 0, row: 4, facing: 'east' },
          goal: { col: 4, row: 4 },
          obstacles: [{ col: 1, row: 1 }, { col: 3, row: 2 }],
          allowRepeat: true,
          allowScore: true,
          targetScore: 2,
          starter: 'set score 0\n',
          winText: 'You did it! Bolt reached the star and the score is 2 of 2. You win when both are true!',
          hint: 'Type add 1 to score. Then move 2, add 1 to score again, and move 2.',
          ariaLabel: 'A 5 by 5 grid. Bolt starts in the bottom left corner, facing right. The star is in the bottom right corner, 4 steps to the right. The target score is 2.',
        },
      },
    ],
  },
  {
    id: 'score-repeat-until',
    worldId: 'keep-score',
    title: 'Repeat Until',
    blurb: 'Use repeat until score 3 to walk and count at the same time.',
    icon: 'repeat',
    status: 'available',
    minutes: 6,
    maxStars: 3,
    steps: [
      {
        id: 'sc2-learn',
        type: 'teach',
        label: 'Learn',
        title: 'Repeat until the score is 3',
        text: 'Some loops stop when a number reaches a target. Type repeat until score 3. Put the steps inside, then type end. Bolt does the steps again and again until score is 3. Then Bolt carries on with the lines after end.',
        artSvg: ART_UNTIL,
        artCaption: 'set score 0 → repeat until score 3 → move · add 1',
      },
      {
        id: 'sc2-quiz',
        type: 'quiz',
        label: 'Quick check',
        title: 'Pick the best answer',
        question: 'When does repeat until score 3 stop?',
        choices: [
          { id: 'a', text: 'When score reaches 3', icon: 'target', correct: true },
          { id: 'b', text: 'After it runs 1 time', icon: 'repeat' },
          { id: 'c', text: 'When Bolt reaches the star', icon: 'star' },
        ],
        explain: 'Yes! repeat until score 3 checks the score after each loop. It stops when score is 3, then Bolt does the next line.',
        wrongHint: 'Think about the number in repeat until score 3.',
      },
      {
        id: 'sc2-walk-count',
        type: 'typeit',
        label: 'Type it',
        title: 'Walk and count to 3',
        text: 'Bolt faces right. Set score to 0. Use repeat until score 3 with move and add 1 to score inside, so Bolt walks and counts at the same time. To win, Bolt must reach the star and the score must be 3.',
        typeit: {
          id: 'score-repeat-until',
          cols: 6,
          rows: 5,
          start: { col: 0, row: 2, facing: 'east' },
          goal: { col: 3, row: 2 },
          obstacles: [{ col: 1, row: 1 }, { col: 4, row: 3 }],
          allowRepeat: true,
          allowScore: true,
          targetScore: 3,
          starter: '',
          winText: 'You did it! Bolt reached the star and the score is 3 of 3. You win when both are true!',
          hint: 'Type set score 0. Then repeat until score 3, with move and add 1 to score inside, then end.',
          ariaLabel: 'A 6 by 5 grid. Bolt starts on the left side in the middle row, facing right. The star is 3 steps to the right. Two rocks sit above and below the path. The target score is 3.',
        },
      },
    ],
  },
  {
    id: 'score-count-and-turn',
    worldId: 'keep-score',
    title: 'Count and Turn',
    blurb: 'Count the sides of a square with repeat until score 4.',
    icon: 'target',
    status: 'available',
    minutes: 6,
    maxStars: 3,
    steps: [
      {
        id: 'sc3-learn',
        type: 'teach',
        label: 'Learn',
        title: 'Count the sides of a square',
        text: 'You can put turns inside repeat until too. Set score to 0. Then repeat until score 4: move 3, right, and add 1 to score. Bolt walks one side of a square each time and adds 1 to score. After 4 sides, the loop stops and Bolt carries on.',
        artSvg: ART_SQUARE,
        artCaption: 'move 3 · right · add 1 → 4 sides',
      },
      {
        id: 'sc3-quiz',
        type: 'quiz',
        label: 'Quick check',
        title: 'Pick the best answer',
        question: 'Bolt adds 1 to score 4 times inside repeat until score 4. What happens next?',
        choices: [
          { id: 'a', text: 'The loop stops and Bolt does the next line', icon: 'check', correct: true },
          { id: 'b', text: 'The loop starts again', icon: 'repeat' },
          { id: 'c', text: 'Bolt goes back to the start and the code stops', icon: 'reset' },
        ],
        explain: 'Yes! Each loop adds 1 to score. After 4 loops score is 4, so repeat until score 4 stops and Bolt carries on.',
        wrongHint: 'Think about what score is after 4 loops. repeat until stops when score is 4.',
      },
      {
        id: 'sc3-square',
        type: 'typeit',
        label: 'Type it',
        title: 'Count the square and reach the star',
        text: 'Bolt starts in the top left corner, facing right. Set score to 0. Use repeat until score 4 to walk a square: move 3, right, and add 1 to score inside. Then turn right and move 2 to the star. To win, Bolt must reach the star and the score must be 4.',
        typeit: {
          id: 'score-count-square',
          cols: 5,
          rows: 5,
          start: { col: 0, row: 0, facing: 'east' },
          goal: { col: 0, row: 2 },
          obstacles: [{ col: 4, row: 1 }, { col: 2, row: 4 }],
          allowRepeat: true,
          allowScore: true,
          targetScore: 4,
          starter: '',
          winText: 'Brilliant! Bolt reached the star and the score is 4 of 4. You win when both are true!',
          hint: 'Type set score 0. Then repeat until score 4 with move 3, right and add 1 to score inside, then end. Finish with right and move 2.',
          ariaLabel: 'A 5 by 5 grid. Bolt starts in the top left corner, facing right. The star is in the left column, in the middle row. Two rocks sit on the right side and near the bottom. The target score is 4.',
        },
      },
    ],
  },
];
