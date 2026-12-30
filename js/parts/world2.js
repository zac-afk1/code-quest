/**
 * Code Quest — World 2: Code Powers (loops and events).
 * Owns: the playable lessons `loops` and `events` (which replace the base
 * "Coming soon" placeholders) plus one short extra lesson, `pattern-power`.
 * All art is inline SVG drawn here, with a viewBox and width 100%.
 */

const INK = '#22304f';
const FONT = 'Arial Rounded MT Bold, Trebuchet MS, ui-rounded, sans-serif';

function svg(body) {
  return `<svg viewBox="0 0 360 190" width="100%" role="img" aria-hidden="true" focusable="false" style="display:block;width:100%;height:auto;font-family:${FONT};" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
}

/* A loop going round: three Move pills on a dotted track around "Repeat 3 times". */
function loopArt() {
  return svg(`
    <rect width="360" height="190" fill="#d8f7ef"/>
    <circle cx="26" cy="170" r="46" fill="#b6eede" opacity="0.8"/>
    <circle cx="342" cy="22" r="40" fill="#fff3c8" opacity="0.9"/>
    <ellipse cx="180" cy="101" rx="130" ry="76" fill="none" stroke="${INK}" stroke-width="6" stroke-dasharray="1 14" stroke-linecap="round" opacity="0.5"/>
    <path d="M300 90 L330 101 L300 112 Z" fill="${INK}"/>
    <circle cx="180" cy="101" r="46" fill="#ffd447" stroke="${INK}" stroke-width="5"/>
    <text x="180" y="98" text-anchor="middle" font-size="17" font-weight="900" fill="${INK}">Repeat</text>
    <text x="180" y="121" text-anchor="middle" font-size="19" font-weight="900" fill="${INK}">3 times</text>
    <g stroke="${INK}" stroke-width="4">
      <rect x="137" y="10" width="86" height="34" rx="17" fill="#e8f2ff"/>
      <rect x="250" y="140" width="86" height="34" rx="17" fill="#e8f2ff"/>
      <rect x="24" y="140" width="86" height="34" rx="17" fill="#e8f2ff"/>
    </g>
    <text x="180" y="33" text-anchor="middle" font-size="16" font-weight="900" fill="${INK}">Move</text>
    <text x="293" y="163" text-anchor="middle" font-size="16" font-weight="900" fill="${INK}">Move</text>
    <text x="67" y="163" text-anchor="middle" font-size="16" font-weight="900" fill="${INK}">Move</text>
    <text x="48" y="34" text-anchor="middle" font-size="13" font-weight="900" fill="#1d5fbf">1</text>
    <text x="314" y="130" text-anchor="middle" font-size="13" font-weight="900" fill="#1d5fbf">2</text>
    <text x="46" y="130" text-anchor="middle" font-size="13" font-weight="900" fill="#1d5fbf">3</text>
  `);
}

/* How a Repeat block works: one block on the left becomes 3 moves on the right. */
function repeatBlockArt() {
  return svg(`
    <rect width="360" height="190" fill="#fff3d6"/>
    <circle cx="336" cy="168" r="52" fill="#ffe08a" opacity="0.6"/>
    <circle cx="20" cy="24" r="40" fill="#ffffff" opacity="0.55"/>
    <rect x="18" y="36" width="152" height="112" rx="18" fill="#fff6d9" stroke="${INK}" stroke-width="5"/>
    <text x="94" y="68" text-anchor="middle" font-size="18" font-weight="900" fill="${INK}">Repeat 3 times</text>
    <rect x="34" y="90" width="120" height="38" rx="11" fill="#e8f2ff" stroke="${INK}" stroke-width="4"/>
    <text x="94" y="115" text-anchor="middle" font-size="17" font-weight="900" fill="${INK}">Move</text>
    <path d="M180 92 H212" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
    <path d="M208 80 L226 92 L208 104 Z" fill="${INK}"/>
    <g stroke="${INK}" stroke-width="4">
      <rect x="234" y="24" width="104" height="38" rx="11" fill="#e8f2ff"/>
      <rect x="234" y="72" width="104" height="38" rx="11" fill="#e8f2ff"/>
      <rect x="234" y="120" width="104" height="38" rx="11" fill="#e8f2ff"/>
    </g>
    <text x="286" y="49" text-anchor="middle" font-size="16" font-weight="900" fill="${INK}">Move 1</text>
    <text x="286" y="97" text-anchor="middle" font-size="16" font-weight="900" fill="${INK}">Move 2</text>
    <text x="286" y="145" text-anchor="middle" font-size="16" font-weight="900" fill="${INK}">Move 3</text>
  `);
}

/* Counting repeats: Repeat 5 times with 5 numbered moves. */
function countArt() {
  return svg(`
    <rect width="360" height="190" fill="#e8f2ff"/>
    <circle cx="330" cy="24" r="40" fill="#c9e2ff" opacity="0.8"/>
    <rect x="97" y="14" width="166" height="40" rx="20" fill="#ffd447" stroke="${INK}" stroke-width="5"/>
    <text x="180" y="40" text-anchor="middle" font-size="18" font-weight="900" fill="${INK}">Repeat 5 times</text>
    <path d="M40 124 H320" fill="none" stroke="${INK}" stroke-width="4" stroke-dasharray="2 10" stroke-linecap="round" opacity="0.45"/>
    <g fill="#fff7d6" stroke="${INK}" stroke-width="4">
      <circle cx="46" cy="124" r="24"/>
      <circle cx="113" cy="124" r="24"/>
      <circle cx="180" cy="124" r="24"/>
      <circle cx="247" cy="124" r="24"/>
      <circle cx="314" cy="124" r="24"/>
    </g>
    <g text-anchor="middle" font-size="21" font-weight="900" fill="${INK}">
      <text x="46" y="132">1</text>
      <text x="113" y="132">2</text>
      <text x="180" y="132">3</text>
      <text x="247" y="132">4</text>
      <text x="314" y="132">5</text>
    </g>
    <g text-anchor="middle" font-size="12" font-weight="800" fill="#4a5878">
      <text x="46" y="168">Move</text>
      <text x="113" y="168">Move</text>
      <text x="180" y="168">Move</text>
      <text x="247" y="168">Move</text>
      <text x="314" y="168">Move</text>
    </g>
  `);
}

/* A repeating pattern: circle, square, circle, square, circle, ? */
function patternArt() {
  const circle = (x, fill) => `<circle cx="${x}" cy="86" r="20" fill="${fill}" stroke="${INK}" stroke-width="4.5"/>`;
  const square = (x, fill) => `<rect x="${x - 20}" y="66" width="40" height="40" rx="8" fill="${fill}" stroke="${INK}" stroke-width="4.5"/>`;
  return svg(`
    <rect width="360" height="190" fill="#ffeef6"/>
    <circle cx="26" cy="26" r="38" fill="#ffd6e6" opacity="0.8"/>
    <circle cx="334" cy="160" r="46" fill="#fff3c8" opacity="0.9"/>
    ${circle(42, '#ff8a70')}
    ${square(98, '#5fd392')}
    ${circle(154, '#ff8a70')}
    ${square(210, '#5fd392')}
    ${circle(266, '#ff8a70')}
    <rect x="298" y="62" width="48" height="48" rx="12" fill="#ffffff" stroke="${INK}" stroke-width="4.5" stroke-dasharray="8 7"/>
    <text x="322" y="96" text-anchor="middle" font-size="28" font-weight="900" fill="${INK}">?</text>
    <path d="M30 132 Q32 150 54 150 H84 Q102 150 104 132" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 8"/>
    <text x="68" y="176" text-anchor="middle" font-size="15" font-weight="900" fill="${INK}">this part repeats</text>
    <text x="246" y="148" text-anchor="middle" font-size="15" font-weight="900" fill="${INK}">What comes next?</text>
  `);
}

/* A big button, a tapping finger, and the reaction: Bolt moves. */
function tapEventArt() {
  return svg(`
    <rect width="360" height="190" fill="#dff6ff"/>
    <circle cx="24" cy="22" r="40" fill="#bfe9ff" opacity="0.8"/>
    <circle cx="338" cy="168" r="48" fill="#c9f5df" opacity="0.9"/>
    <circle cx="103" cy="34" r="15" fill="#ffb38a" stroke="${INK}" stroke-width="4"/>
    <path d="M103 50 V58" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    <rect x="28" y="64" width="150" height="62" rx="31" fill="#ffc93c" stroke="${INK}" stroke-width="5"/>
    <ellipse cx="103" cy="79" rx="42" ry="8" fill="#ffffff" opacity="0.45"/>
    <text x="103" y="106" text-anchor="middle" font-size="23" font-weight="900" fill="${INK}">Tap me!</text>
    <path d="M190 95 H224" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
    <path d="M220 82 L240 95 L220 108 Z" fill="${INK}"/>
    <rect x="250" y="46" width="92" height="96" rx="18" fill="#fff7d6" stroke="${INK}" stroke-width="5"/>
    <path d="M296 62 l7.5 15 16.5 2.4 -12 11.6 2.8 16.5 -14.8 -7.8 -14.8 7.8 2.8 -16.5 -12 -11.6 16.5 -2.4 z" fill="#ffd447" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <text x="103" y="164" text-anchor="middle" font-size="17" font-weight="900" fill="${INK}">WHEN you tap</text>
    <text x="296" y="170" text-anchor="middle" font-size="17" font-weight="900" fill="#0b7651">DO: Move</text>
  `);
}

/* Three kinds of events: tap, key press, timer. */
function eventKindsArt() {
  return svg(`
    <rect width="360" height="190" fill="#e9e4ff"/>
    <circle cx="336" cy="24" r="42" fill="#d6cdff" opacity="0.8"/>
    <circle cx="22" cy="168" r="44" fill="#fff3c8" opacity="0.9"/>
    <g stroke="${INK}" stroke-width="5">
      <rect x="16" y="30" width="100" height="132" rx="18" fill="#ffffff"/>
      <rect x="130" y="30" width="100" height="132" rx="18" fill="#ffffff"/>
      <rect x="244" y="30" width="100" height="132" rx="18" fill="#ffffff"/>
    </g>
    <circle cx="66" cy="58" r="9" fill="#ffb38a" stroke="${INK}" stroke-width="3.5"/>
    <rect x="38" y="74" width="56" height="34" rx="17" fill="#ffc93c" stroke="${INK}" stroke-width="4"/>
    <text x="66" y="142" text-anchor="middle" font-size="18" font-weight="900" fill="${INK}">Tap</text>
    <rect x="152" y="64" width="56" height="44" rx="11" fill="#cfe6ff" stroke="${INK}" stroke-width="4"/>
    <text x="180" y="95" text-anchor="middle" font-size="22" font-weight="900" fill="${INK}">A</text>
    <text x="180" y="142" text-anchor="middle" font-size="15" font-weight="900" fill="${INK}">Key press</text>
    <rect x="284" y="46" width="16" height="12" rx="4" fill="#ff7a59" stroke="${INK}" stroke-width="3.5"/>
    <circle cx="292" cy="86" r="25" fill="#fff7d6" stroke="${INK}" stroke-width="4"/>
    <path d="M292 72 V86 L302 92" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="294" y="142" text-anchor="middle" font-size="18" font-weight="900" fill="${INK}">Timer</text>
  `);
}

/* "When this happens, do that": WHEN tapped / DO Move. */
function whenThenArt() {
  return svg(`
    <rect width="360" height="190" fill="#fff1d0"/>
    <circle cx="24" cy="24" r="40" fill="#ffe08a" opacity="0.6"/>
    <circle cx="338" cy="168" r="50" fill="#ffe9f1" opacity="0.8"/>
    <rect x="28" y="18" width="304" height="58" rx="16" fill="#ffe9f1" stroke="${INK}" stroke-width="5"/>
    <rect x="42" y="32" width="82" height="30" rx="15" fill="#ff5d8f" stroke="${INK}" stroke-width="4"/>
    <text x="83" y="53" text-anchor="middle" font-size="16" font-weight="900" fill="#ffffff">WHEN</text>
    <text x="138" y="54" font-size="18" font-weight="900" fill="${INK}">you tap the button</text>
    <path d="M180 82 V106" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
    <path d="M168 102 L180 120 L192 102 Z" fill="${INK}"/>
    <rect x="28" y="116" width="304" height="58" rx="16" fill="#dff7ea" stroke="${INK}" stroke-width="5"/>
    <rect x="42" y="130" width="58" height="30" rx="15" fill="#2fc98a" stroke="${INK}" stroke-width="4"/>
    <text x="71" y="151" text-anchor="middle" font-size="16" font-weight="900" fill="#ffffff">DO</text>
    <text x="116" y="152" font-size="18" font-weight="900" fill="${INK}">Move one step</text>
  `);
}

export const lessons = [
  {
    id: 'loops',
    worldId: 'code-powers',
    title: 'Loops',
    blurb: 'Repeat steps to save time and code like a whiz.',
    icon: 'repeat',
    status: 'available',
    minutes: 6,
    maxStars: 3,
    steps: [
      {
        id: 'loop-why',
        type: 'teach',
        label: 'Learn',
        title: 'Repeat steps to save time',
        text: 'A loop repeats steps for you. You write a step one time, and the computer does it again and again.',
        artSvg: loopArt(),
        artCaption: 'Repeat 3 times → Move, Move, Move',
      },
      {
        id: 'loop-how',
        type: 'teach',
        label: 'Learn',
        title: 'How a Repeat block works',
        text: 'Put steps inside a Repeat block. The number tells the computer how many times to run them. Repeat 3 times with Move inside moves Bolt 3 steps.',
        artSvg: repeatBlockArt(),
        artCaption: 'Repeat 3 times { Move } → 3 moves',
      },
      {
        id: 'quiz-loop',
        type: 'quiz',
        label: 'Quick check',
        title: 'Pick the best answer',
        question: 'What does a loop do?',
        choices: [
          { id: 'a', text: 'Repeats steps again and again', icon: 'repeat', correct: true },
          { id: 'b', text: 'Draws a circle on the screen', icon: 'compass' },
          { id: 'c', text: 'Turns the computer off', icon: 'lock' },
        ],
        explain: 'Yes! A loop repeats steps for you, so you do not have to write them again and again.',
        wrongHint: 'Think about the word repeat. A loop does steps again and again.',
      },
      {
        id: 'loop-count',
        type: 'teach',
        label: 'Learn',
        title: 'Counting repeats',
        text: 'The number in a Repeat block counts how many times the steps run. Repeat 5 times with Move inside moves Bolt 5 steps. You can count each one.',
        artSvg: countArt(),
        artCaption: 'Repeat 5 times → 5 moves',
      },
      {
        id: 'quiz-count',
        type: 'quiz',
        label: 'Quick check',
        title: 'Pick the best answer',
        question: 'Repeat 4 times with Move inside. How many times does Bolt move?',
        choices: [
          { id: 'a', text: '4 times', icon: 'list', correct: true },
          { id: 'b', text: '1 time', icon: 'move' },
          { id: 'c', text: '8 times', icon: 'shuffle' },
        ],
        explain: 'That’s right! Repeat 4 times runs Move 4 times.',
        wrongHint: 'The number in Repeat tells you how many times. Count it: 1, 2, 3, 4.',
      },
      {
        id: 'loop-pattern',
        type: 'teach',
        label: 'Learn',
        title: 'Spot the pattern',
        text: 'A pattern is a part that comes back again and again. Look for the part that repeats. Circle, square, circle, square. What comes next? A circle! Loops are great for patterns.',
        artSvg: patternArt(),
        artCaption: 'Circle · Square · Circle · Square · ?',
      },
      {
        id: 'quiz-pattern',
        type: 'quiz',
        label: 'Quick check',
        title: 'Pick the best answer',
        question: 'Look at the pattern: Jump, Clap, Jump, Clap, Jump. What comes next?',
        choices: [
          { id: 'a', text: 'Clap', icon: 'music', correct: true },
          { id: 'b', text: 'Jump', icon: 'move' },
          { id: 'c', text: 'Stop', icon: 'x' },
        ],
        explain: 'Yes! The pattern is Jump, Clap, Jump, Clap. So Clap comes next.',
        wrongHint: 'Say the pattern out loud: Jump, Clap, Jump, Clap, Jump. What comes after Jump?',
      },
      {
        id: 'play-loop',
        type: 'playground',
        label: 'Code playground',
        title: 'Use a loop to reach the star',
        text: 'Bolt needs 6 moves to reach the star, but you only have room for 4 blocks. Add a Repeat block and put Move inside it. Then press Run!',
        requireGoal: true,
        playground: {
          id: 'loops-path',
          cols: 7,
          rows: 3,
          start: { col: 0, row: 1, facing: 'east' },
          goal: { col: 6, row: 1 },
          obstacles: [],
          allowRepeat: true,
          maxRepeat: 9,
          maxBlocks: 4,
          winText: 'Amazing! Your loop moved Bolt 6 times!',
          hint: 'Add a Repeat block. Set it to 6. Put Move inside Repeat. Then press Run!',
          par: 2,
          ariaLabel: 'A 7 by 3 grid. Bolt starts on the left, facing right. The star is 6 steps to the right.',
        },
      },
    ],
  },
  {
    id: 'events',
    worldId: 'code-powers',
    title: 'Events',
    blurb: 'Make things happen when someone taps or clicks.',
    icon: 'bolt',
    status: 'available',
    minutes: 6,
    maxStars: 3,
    steps: [
      {
        id: 'event-what',
        type: 'teach',
        label: 'Learn',
        title: 'What is an event?',
        text: 'An event is something that happens. A tap, a key press, or a timer going off. When it happens, code can react.',
        artSvg: tapEventArt(),
        artCaption: 'Tap → Code reacts!',
      },
      {
        id: 'event-kinds',
        type: 'teach',
        label: 'Learn',
        title: 'Events are all around you',
        text: 'You make events happen all the time. You tap a button. You press a key. A timer goes off. Each one can start code.',
        artSvg: eventKindsArt(),
        artCaption: 'Tap · Key press · Timer',
      },
      {
        id: 'quiz-event',
        type: 'quiz',
        label: 'Quick check',
        title: 'Pick the best answer',
        question: 'Which one is an event?',
        choices: [
          { id: 'a', text: 'Tapping a button', icon: 'bolt', correct: true },
          { id: 'b', text: 'A shape with four sides', icon: 'box' },
          { id: 'c', text: 'A number between 1 and 10', icon: 'list' },
        ],
        explain: 'Yes! Tapping a button is an event. Code can react when it happens.',
        wrongHint: 'An event is something that happens. Which one is something that happens?',
      },
      {
        id: 'event-when',
        type: 'teach',
        label: 'Learn',
        title: 'When this happens, do that',
        text: 'An event block has two parts. The WHEN part says what to listen for. The DO part says what to do. When you tap the button, do the steps inside.',
        artSvg: whenThenArt(),
        artCaption: 'WHEN you tap → DO Move',
      },
      {
        id: 'quiz-when',
        type: 'quiz',
        label: 'Quick check',
        title: 'Pick the best answer',
        question: 'The code says: When tapped, Move. What happens when you tap the button?',
        choices: [
          { id: 'a', text: 'Bolt moves one step', icon: 'move', correct: true },
          { id: 'b', text: 'Bolt turns around', icon: 'turn-right' },
          { id: 'c', text: 'Nothing happens', icon: 'x' },
        ],
        explain: 'That’s right! The DO part is Move, so Bolt moves one step.',
        wrongHint: 'Look at the DO part. It says Move. So Bolt moves.',
      },
      {
        id: 'play-event',
        type: 'playground',
        label: 'Code playground',
        title: 'Make Bolt move when you tap',
        text: 'Bolt needs 3 moves to reach the star. Build a When tapped block with Move inside it. Press Run, then tap the big yellow button 3 times!',
        requireGoal: true,
        playground: {
          id: 'events-tap',
          cols: 5,
          rows: 3,
          start: { col: 0, row: 1, facing: 'east' },
          goal: { col: 3, row: 1 },
          obstacles: [],
          allowRepeat: true,
          maxRepeat: 5,
          maxBlocks: 4,
          allowEvents: true,
          maxTaps: 6,
          winText: 'You did it! Your code reacted to every tap!',
          hint: 'Add When tapped. Put Move inside it. Press Run, then tap the big yellow button 3 times.',
          par: 2,
          ariaLabel: 'A 5 by 3 grid. Bolt starts on the left, facing right. The star is 3 steps to the right.',
        },
      },
      {
        id: 'quiz-timer',
        type: 'quiz',
        label: 'Quick check',
        title: 'Pick the best answer',
        question: 'A timer goes off, and your code rings a bell. What is the event?',
        choices: [
          { id: 'a', text: 'The timer going off', icon: 'target', correct: true },
          { id: 'b', text: 'The bell ringing', icon: 'music' },
          { id: 'c', text: 'The code itself', icon: 'code' },
        ],
        explain: 'Yes! The timer going off is the event. The bell ringing is what the code does.',
        wrongHint: 'The event is the thing that happens first. What tells the code it is time?',
      },
    ],
  },
  {
    id: 'pattern-power',
    worldId: 'code-powers',
    title: 'Pattern Power',
    blurb: 'Spot a pattern, then use Repeat and When tapped to solve a puzzle.',
    icon: 'sparkles',
    status: 'available',
    minutes: 5,
    maxStars: 3,
    steps: [
      {
        id: 'pp-pattern',
        type: 'teach',
        label: 'Learn',
        title: 'Patterns help you plan',
        text: 'A pattern is a part that repeats. When you spot a pattern, you can use a loop to do it. Move, move, turn. Move, move, turn. That is a loop!',
        artSvg: patternArt(),
        artCaption: 'Find the part that comes back',
      },
      {
        id: 'pp-quiz-pattern',
        type: 'quiz',
        label: 'Quick check',
        title: 'Pick the best answer',
        question: 'Look at the pattern: Turn, Move, Turn, Move, Turn. What comes next?',
        choices: [
          { id: 'a', text: 'Move', icon: 'move', correct: true },
          { id: 'b', text: 'Turn', icon: 'turn-right' },
          { id: 'c', text: 'Stop', icon: 'x' },
        ],
        explain: 'Yes! The pattern is Turn, Move, Turn, Move, Turn. Move comes next.',
        wrongHint: 'Say it out loud: Turn, Move, Turn, Move, Turn. What comes after Turn?',
      },
      {
        id: 'pp-quiz-loop',
        type: 'quiz',
        label: 'Quick check',
        title: 'Pick the best answer',
        question: 'What can a loop do with a pattern?',
        choices: [
          { id: 'a', text: 'Repeat it for you', icon: 'repeat', correct: true },
          { id: 'b', text: 'Make it disappear', icon: 'x' },
          { id: 'c', text: 'Turn it into a song', icon: 'music' },
        ],
        explain: 'That’s right! A loop can repeat a pattern again and again.',
        wrongHint: 'Think about what a Repeat block does. It does steps again and again.',
      },
      {
        id: 'pp-quiz-count',
        type: 'quiz',
        label: 'Quick check',
        title: 'Pick the best answer',
        question: 'Your code says: When tapped, Repeat 2 times Move. How far does Bolt move with one tap?',
        choices: [
          { id: 'a', text: '2 steps', icon: 'list', correct: true },
          { id: 'b', text: '1 step', icon: 'move' },
          { id: 'c', text: '12 steps', icon: 'shuffle' },
        ],
        explain: 'Yes! Repeat 2 times with Move inside makes Bolt move 2 steps each tap.',
        wrongHint: 'Count the moves inside Repeat. Repeat 2 times with Move makes 2 moves.',
      },
      {
        id: 'pp-play',
        type: 'playground',
        label: 'Code playground',
        title: 'Tap and repeat to reach the star',
        text: 'Put a Repeat block inside When tapped. Each tap moves Bolt 2 steps. Press Run, then tap the button 2 times to reach the star!',
        requireGoal: true,
        playground: {
          id: 'pattern-power-tap',
          cols: 5,
          rows: 3,
          start: { col: 0, row: 1, facing: 'east' },
          goal: { col: 4, row: 1 },
          obstacles: [],
          allowRepeat: true,
          maxRepeat: 5,
          maxBlocks: 6,
          allowEvents: true,
          maxTaps: 5,
          winText: 'Pattern power! Your loop and your tap worked together!',
          hint: 'Add When tapped. Add a Repeat block inside it. Set Repeat to 2 and put Move inside. Press Run, then tap the button 2 times.',
          par: 2,
          ariaLabel: 'A 5 by 3 grid. Bolt starts on the left, facing right. The star is 4 steps to the right.',
        },
      },
    ],
  },
];
