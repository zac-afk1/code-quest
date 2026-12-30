/**
 * Code Quest — World 10 "Draw with Code".
 * Owns: three lessons that teach a turtle pen driven by typed commands:
 * `forward 40`, `right 90`, `left 45` and `repeat 4 ... end`.
 * The child wins when the pen passes near every guide dot, in any order.
 * Lesson 3 ends with a free draw pad that keeps the last 6 drawings.
 *
 * Step types used: teach (with a small inline-SVG code card), quiz and draw
 * (handled by js/lesson-engine.js + js/turtle.js + css/turtle.css).
 */

const FONT_ROUND = 'Arial Rounded MT Bold, Trebuchet MS, sans-serif';
const FONT_MONO = 'ui-monospace, Menlo, Consolas, monospace';
const WORD_COLORS = {
  forward: '#1d5fbf',
  right: '#b6481f',
  left: '#8a5a05',
  repeat: '#8a5a05',
  end: '#0e8f8a',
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
  <rect x="22" y="10" width="316" height="${boxHeight}" rx="22" fill="#eef0ff" stroke="#22304f" stroke-width="4.5"/>
  <path d="M22 48V32a22 22 0 0 1 22-22h272a22 22 0 0 1 22 22v16z" fill="#d3d9ff"/>
  <path d="M22 48h316" fill="none" stroke="#22304f" stroke-width="4.5"/>
  <circle cx="44" cy="29" r="5.5" fill="#ff7a59" stroke="#22304f" stroke-width="3"/>
  <circle cx="64" cy="29" r="5.5" fill="#ffd447" stroke="#22304f" stroke-width="3"/>
  <circle cx="84" cy="29" r="5.5" fill="#2fbf7a" stroke="#22304f" stroke-width="3"/>
  <text x="320" y="35" text-anchor="end" font-family="${FONT_ROUND}" font-weight="900" font-size="13" fill="#4a5878">your code</text>
  ${lines}
</svg>`;
}

const ART_FORWARD = codeCardArt([
  { text: 'forward 40', tone: 'forward' },
  { text: 'forward 40', tone: 'forward' },
], 'A code box with two lines: forward 40, then forward 40 again. The turtle draws one long straight line.');

const ART_SQUARE = codeCardArt([
  { text: 'repeat 4', tone: 'repeat' },
  { text: 'forward 80', tone: 'forward', indent: 1 },
  { text: 'right 90', tone: 'right', indent: 1 },
  { text: 'end', tone: 'end' },
], 'A code box with four lines: repeat 4, then forward 80 and right 90 inside the loop, then end. The turtle draws a square.');

const ART_HOUSE = codeCardArt([
  { text: 'repeat 4', tone: 'repeat' },
  { text: 'forward 80', tone: 'forward', indent: 1 },
  { text: 'right 90', tone: 'right', indent: 1 },
  { text: 'end', tone: 'end' },
  { text: 'forward 80', tone: 'forward' },
  { text: 'right 45', tone: 'right' },
  { text: 'forward 57', tone: 'forward' },
  { text: 'right 90', tone: 'right' },
  { text: 'forward 57', tone: 'forward' },
], 'A code box with nine lines: repeat 4 with forward 80 and right 90 inside, then end, then forward 80, right 45, forward 57, right 90 and forward 57. The turtle draws a house.');

/* ---------- Guide dot helpers (points live in a 300 x 300 arena) ---------- */

function lineDots(x1, y1, x2, y2, count) {
  const dots = [];
  for (let index = 0; index < count; index += 1) {
    const t = count === 1 ? 0.5 : index / (count - 1);
    dots.push({ x: Math.round(x1 + (x2 - x1) * t), y: Math.round(y1 + (y2 - y1) * t) });
  }
  return dots;
}

/** 16 dots around a square: 4 per side, starting at the bottom-left corner. */
function squareDots(left, top, side) {
  const step = side / 4;
  const dots = [];
  for (let index = 0; index < 4; index += 1) dots.push({ x: left, y: top + side - index * step });
  for (let index = 0; index < 4; index += 1) dots.push({ x: left + index * step, y: top });
  for (let index = 0; index < 4; index += 1) dots.push({ x: left + side, y: top + index * step });
  for (let index = 0; index < 4; index += 1) dots.push({ x: left + side - index * step, y: top + side });
  return dots;
}

const LINE_GUIDE = lineDots(150, 200, 150, 110, 10);

const SQUARE_GUIDE = squareDots(110, 130, 80);

/* Square from (110, 220) to (190, 140), plus a roof that peaks at (150, 100). */
const HOUSE_GUIDE = squareDots(110, 140, 80).concat(
  lineDots(110, 140, 150, 100, 4).slice(1),
  lineDots(150, 100, 190, 140, 4).slice(1, -1),
);

export const lessons = [
  {
    id: 'draw-a-line',
    worldId: 'draw-with-code',
    title: 'Draw a Line',
    blurb: 'Tell the turtle to walk, and the pen draws a line.',
    icon: 'pencil',
    status: 'available',
    minutes: 5,
    maxStars: 3,
    steps: [
      {
        id: 'dr1-learn',
        type: 'teach',
        label: 'Learn',
        title: 'A turtle with a pen',
        text: 'This turtle holds a pen that is always down. When you type forward 40, the turtle walks 40 steps and the pen draws a line behind it. Type forward 40 again and the line gets longer. forward can go from 1 to 200.',
        artSvg: ART_FORWARD,
        artCaption: 'forward 40 → forward 40 → one long line',
      },
      {
        id: 'dr1-quiz',
        type: 'quiz',
        label: 'Quick check',
        title: 'Pick the best answer',
        question: 'What does forward 40 do?',
        choices: [
          { id: 'a', text: 'The turtle walks forward 40 and the pen draws a line', icon: 'move', correct: true },
          { id: 'b', text: 'The turtle turns around 40 times', icon: 'repeat' },
          { id: 'c', text: 'The turtle jumps to the star and draws nothing', icon: 'star' },
        ],
        explain: 'Yes! forward 40 walks the turtle 40 steps with the pen down, so it draws a line 40 steps long.',
        wrongHint: 'Think about a turtle with a pen that walks forward.',
      },
      {
        id: 'dr1-line',
        type: 'draw',
        label: 'Draw it',
        title: 'Draw the dotted line',
        text: 'Type forward 120 and press Run. The pen must pass near every dot on the dotted line. There are 10 dots, and the counter will say 10 of 10 when you get them all.',
        draw: {
          id: 'draw-line',
          start: { x: 150, y: 220, heading: 0 },
          guide: LINE_GUIDE,
          starter: '',
          winText: 'You did it! The pen passed near all 10 dots and drew the line!',
          hint: 'Type forward 120, then press Run. The pen draws a line over every dot.',
          ariaLabel: 'A 300 by 300 drawing board. The turtle starts near the bottom middle, pointing up. A dotted guide line goes straight up from the turtle.',
        },
      },
    ],
  },
  {
    id: 'draw-a-square',
    worldId: 'draw-with-code',
    title: 'Draw a Square',
    blurb: 'Use repeat 4 with forward and right to draw a square.',
    icon: 'repeat',
    status: 'available',
    minutes: 6,
    maxStars: 3,
    steps: [
      {
        id: 'dr2-learn',
        type: 'teach',
        label: 'Learn',
        title: 'Repeat makes a square',
        text: 'A square has 4 sides that are the same length. Type repeat 4 to do the same steps 4 times. Inside it type forward 80 and right 90, then type end. The turtle walks 80, turns a quarter turn to the right, and does it again 4 times. That draws a square!',
        artSvg: ART_SQUARE,
        artCaption: 'repeat 4 → forward 80 · right 90 → end',
      },
      {
        id: 'dr2-quiz',
        type: 'quiz',
        label: 'Quick check',
        title: 'Pick the best answer',
        question: 'What does right 90 do?',
        choices: [
          { id: 'a', text: 'Turns the turtle a quarter turn to the right', icon: 'turn-right', correct: true },
          { id: 'b', text: 'Moves the turtle 90 steps to the right', icon: 'move' },
          { id: 'c', text: 'Draws a line 90 steps long', icon: 'pencil' },
        ],
        explain: 'Yes! right 90 turns the turtle 90 degrees to the right. With forward 80 inside repeat 4, the turtle draws a square.',
        wrongHint: 'Think about how far the turtle turns. 90 degrees is a quarter turn.',
      },
      {
        id: 'dr2-square',
        type: 'draw',
        label: 'Draw it',
        title: 'Draw the dotted square',
        text: 'Trace the dotted square. Use repeat 4 with forward 80 and right 90 inside, then end. Press Run. The pen must pass near every one of the 16 dots. The counter will say 16 of 16 when you get them all.',
        draw: {
          id: 'draw-square',
          start: { x: 110, y: 210, heading: 0 },
          guide: SQUARE_GUIDE,
          starter: '',
          winText: 'You did it! The pen passed near all 16 dots and drew a square!',
          hint: 'Type repeat 4. Inside it type forward 80 and right 90. Then type end. Press Run.',
          ariaLabel: 'A 300 by 300 drawing board. The turtle starts at the bottom left corner of a dotted square, pointing up. The square has 16 dots around it.',
        },
      },
    ],
  },
  {
    id: 'draw-a-house',
    worldId: 'draw-with-code',
    title: 'Draw a House',
    blurb: 'Draw a square, then use a 45 degree turn to add a roof.',
    icon: 'home',
    status: 'available',
    minutes: 7,
    maxStars: 3,
    steps: [
      {
        id: 'dr3-learn',
        type: 'teach',
        label: 'Learn',
        title: 'Half a quarter turn makes a roof',
        text: 'A right turn is 90 degrees. Half of that is 45 degrees. A roof goes up at a slant, so it needs right 45. After the square, type forward 80, right 45, forward 57, right 90 and forward 57. The two slanted lines sit on top of the square like a roof.',
        artSvg: ART_HOUSE,
        artCaption: 'square → right 45 → forward 57 → right 90 → forward 57',
      },
      {
        id: 'dr3-quiz',
        type: 'quiz',
        label: 'Quick check',
        title: 'Pick the best answer',
        question: 'Why does the roof use right 45 instead of right 90?',
        choices: [
          { id: 'a', text: 'A 45 degree turn makes a slanted line for the roof', icon: 'turn-right', correct: true },
          { id: 'b', text: 'right 45 makes the turtle walk faster', icon: 'bolt' },
          { id: 'c', text: 'right 45 draws 45 dots', icon: 'target' },
        ],
        explain: 'Yes! right 90 makes a square corner. right 45 turns half of a square corner, so the line slants up like a roof.',
        wrongHint: 'Think about a square corner. A roof is on a slant, so it needs half of a square corner.',
      },
      {
        id: 'dr3-house',
        type: 'draw',
        label: 'Draw it',
        title: 'Draw the dotted house',
        text: 'Draw the square and the roof. Use repeat 4 with forward 80 and right 90 inside, then end. Then type forward 80, right 45, forward 57, right 90 and forward 57. The pen must pass near every one of the 21 dots. The counter will say 21 of 21 when you get them all.',
        draw: {
          id: 'draw-house',
          start: { x: 110, y: 220, heading: 0 },
          guide: HOUSE_GUIDE,
          starter: '',
          winText: 'Brilliant! The pen passed near all 21 dots and drew a house!',
          hint: 'Do the square first: repeat 4, forward 80, right 90, end. Then forward 80, right 45, forward 57, right 90, forward 57.',
          ariaLabel: 'A 300 by 300 drawing board. The turtle starts at the bottom left of a dotted square, pointing up. A dotted triangle roof sits on top of the square.',
        },
      },
      {
        id: 'dr3-free',
        type: 'draw',
        label: 'Free draw',
        title: 'Free draw pad',
        requireGoal: false,
        text: 'Draw anything you like! Type code, then press Run to draw it. Press Keep this drawing to save it. Your last 6 drawings show below as small pictures, and you can press one to load it again.',
        draw: {
          id: 'draw-free',
          freeDraw: true,
          start: { x: 150, y: 235, heading: 0 },
          guide: [],
          starter: '',
          winText: 'Nice drawing! Press Keep this drawing to save it.',
          hint: 'Try a square: repeat 4, forward 60, right 90, end. Or try a star: repeat 5, forward 90, left 144, end.',
          ariaLabel: 'A blank 300 by 300 drawing board. The turtle starts near the bottom middle, pointing up.',
        },
      },
    ],
  },
];
