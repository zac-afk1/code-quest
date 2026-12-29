/**
 * Code Quest — part 4: Maker's Workshop.
 * Owns: the `build-a-gadget` lesson (replaces the base placeholder) and the
 * inline SVG art used by its teach steps. Lesson shape matches js/lessons.js.
 *
 * Step types used: teach (with artSvg), quiz, and gadget (the gadget builder
 * step handled by js/lesson-engine.js + js/gadget.js).
 */

const FONT_ROUND = 'Arial Rounded MT Bold, Trebuchet MS, sans-serif';

/* Tap → blocks → react */
const ART_PARTS = `<svg class="gadget-lesson-art" viewBox="0 0 400 220" width="400" height="220" role="img" aria-label="A finger taps a button, three blocks sit in a row, and a little gadget smiles and sparkles." xmlns="http://www.w3.org/2000/svg">
  <circle cx="68" cy="122" r="60" fill="none" stroke="#ffffff" stroke-width="6" opacity=".85"/>
  <circle cx="68" cy="122" r="46" fill="none" stroke="#fff8eb" stroke-width="6" opacity=".95"/>
  <circle cx="68" cy="122" r="34" fill="#ffd447" stroke="#22304f" stroke-width="6"/>
  <circle cx="68" cy="122" r="20" fill="#ffe98a" stroke="#22304f" stroke-width="4"/>
  <path d="M100 36 L78 88" stroke="#22304f" stroke-width="16" stroke-linecap="round"/>
  <path d="M100 36 L78 88" stroke="#ffb35c" stroke-width="9" stroke-linecap="round"/>
  <circle cx="102" cy="34" r="13" fill="#ffb35c" stroke="#22304f" stroke-width="5"/>
  <path d="M126 118 H158 M150 104 L166 118 L150 132" fill="none" stroke="#22304f" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
  <rect x="170" y="58" width="108" height="34" rx="12" fill="#ffd447" stroke="#22304f" stroke-width="5"/>
  <rect x="170" y="100" width="108" height="34" rx="12" fill="#ffd0c2" stroke="#22304f" stroke-width="5"/>
  <rect x="170" y="142" width="108" height="34" rx="12" fill="#d9f3ff" stroke="#22304f" stroke-width="5"/>
  <g font-family="${FONT_ROUND}" font-weight="900" font-size="13" letter-spacing="0.8" text-anchor="middle" fill="#22304f">
    <text x="224" y="81">WHEN TAPPED</text>
    <text x="224" y="123">REPEAT ×3</text>
    <text x="224" y="165">COUNT +1</text>
  </g>
  <path d="M288 118 H312 M304 104 L320 118 L304 132" fill="none" stroke="#22304f" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="356" cy="116" r="34" fill="#23c7b8" stroke="#22304f" stroke-width="6"/>
  <circle cx="345" cy="110" r="5.5" fill="#22304f"/>
  <circle cx="367" cy="110" r="5.5" fill="#22304f"/>
  <circle cx="347" cy="108" r="1.8" fill="#ffffff"/>
  <circle cx="369" cy="108" r="1.8" fill="#ffffff"/>
  <path d="M345 126 Q356 136 367 126" fill="none" stroke="#22304f" stroke-width="5" stroke-linecap="round"/>
  <circle cx="334" cy="122" r="4.5" fill="#ff8fb8" opacity=".75"/>
  <circle cx="378" cy="122" r="4.5" fill="#ff8fb8" opacity=".75"/>
  <path d="M0 -16 L4.7 -5.2 L16.3 -4.1 L7.4 3.4 L10.1 14.6 L0 8.4 L-10.1 14.6 L-7.4 3.4 L-16.3 -4.1 L-4.7 -5.2 Z" transform="translate(322 44)" fill="#ffd447" stroke="#22304f" stroke-width="4" stroke-linejoin="round"/>
  <g font-family="${FONT_ROUND}" font-weight="900" font-size="15" letter-spacing="1.4" text-anchor="middle" fill="#4a5878">
    <text x="68" y="206">TAP</text>
    <text x="224" y="206">BLOCKS</text>
    <text x="356" y="206">REACT</text>
  </g>
</svg>`;

/* When tapped: a finger presses a big button */
const ART_TAP = `<svg class="gadget-lesson-art" viewBox="0 0 400 220" width="400" height="220" role="img" aria-label="A finger presses a big yellow button. Two lightning bolts sit on each side." xmlns="http://www.w3.org/2000/svg">
  <circle cx="200" cy="102" r="82" fill="#e8f6ff" stroke="#58bdff" stroke-width="6" stroke-dasharray="12 10"/>
  <circle cx="200" cy="102" r="62" fill="#ffd447" stroke="#22304f" stroke-width="6"/>
  <circle cx="200" cy="102" r="40" fill="#ffe98a" stroke="#22304f" stroke-width="4"/>
  <path d="M236 18 L210 80" stroke="#22304f" stroke-width="16" stroke-linecap="round"/>
  <path d="M236 18 L210 80" stroke="#ffb35c" stroke-width="9" stroke-linecap="round"/>
  <circle cx="238" cy="16" r="13" fill="#ffb35c" stroke="#22304f" stroke-width="5"/>
  <path d="M0 -22 L-17 2 H-4 L-9 22 L17 -4 H4 Z" transform="translate(74 92)" fill="#ffd447" stroke="#22304f" stroke-width="5" stroke-linejoin="round"/>
  <path d="M0 -22 L-17 2 H-4 L-9 22 L17 -4 H4 Z" transform="translate(326 92)" fill="#ffd447" stroke="#22304f" stroke-width="5" stroke-linejoin="round"/>
  <text x="200" y="212" text-anchor="middle" font-family="${FONT_ROUND}" font-weight="900" font-size="17" fill="#22304f">When tapped, my blocks run!</text>
</svg>`;

/* Repeat ×3 and count 1 2 3 */
const ART_REPEAT = `<svg class="gadget-lesson-art" viewBox="0 0 400 220" width="400" height="220" role="img" aria-label="Loop arrows around the words times three, an arrow, and a counter box showing one, two, three." xmlns="http://www.w3.org/2000/svg">
  <g fill="none" stroke="#22304f" stroke-width="11" stroke-linecap="round" stroke-linejoin="round">
    <path d="M56 108 A46 46 0 0 1 148 108"/>
    <path d="M134 94 L150 110 L166 94"/>
    <path d="M148 108 A46 46 0 0 1 56 108"/>
    <path d="M40 122 L56 106 L72 122"/>
  </g>
  <text x="102" y="121" text-anchor="middle" font-family="${FONT_ROUND}" font-weight="900" font-size="34" fill="#22304f">×3</text>
  <path d="M182 108 H216 M202 94 L218 108 L202 122" fill="none" stroke="#22304f" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
  <rect x="236" y="56" width="136" height="104" rx="24" fill="#e8f2ff" stroke="#22304f" stroke-width="6"/>
  <text x="304" y="130" text-anchor="middle" font-family="${FONT_ROUND}" font-weight="900" font-size="40" fill="#1d5fbf">1 2 3</text>
  <path d="M0 -15 L4.2 -4.6 L15 3.4 L6.8 3 L9.2 13.5 L0 8 L-9.2 13.5 L-6.8 3 L-15 3.4 L-4.2 -4.6 Z" transform="translate(366 44)" fill="#ffd447" stroke="#22304f" stroke-width="4" stroke-linejoin="round"/>
  <g font-family="${FONT_ROUND}" font-weight="900" font-size="15" letter-spacing="1.4" text-anchor="middle" fill="#4a5878">
    <text x="102" y="206">REPEAT ×3</text>
    <text x="304" y="206">COUNT +1</text>
  </g>
</svg>`;

export const lessons = [
  {
    id: 'build-a-gadget',
    worldId: 'makers-workshop',
    title: 'Build a Gadget',
    blurb: 'Put all your powers together and build your first little widget.',
    icon: 'wrench',
    status: 'available',
    minutes: 10,
    maxStars: 3,
    steps: [
      {
        id: 'gadget-parts',
        type: 'teach',
        label: 'Learn',
        title: 'Every gadget has three parts',
        text: 'A gadget is a tiny machine that follows your code. It waits for a tap, follows your blocks, and then reacts.',
        artSvg: ART_PARTS,
        artCaption: 'Tap → Blocks → React!',
      },
      {
        id: 'gadget-event',
        type: 'teach',
        label: 'Learn',
        title: 'Start with “When tapped”',
        text: 'A “When tapped” block tells your gadget when to start. The blocks with it run each time you tap your gadget.',
        artSvg: ART_TAP,
        artCaption: 'When tapped → run my blocks',
      },
      {
        id: 'quiz-tap',
        type: 'quiz',
        label: 'Quick check',
        title: 'Pick the best answer',
        question: 'Which block makes a gadget start when you tap it?',
        choices: [
          { id: 'a', text: 'A “When tapped” block', icon: 'bolt', correct: true },
          { id: 'b', text: 'A “Wait” block', icon: 'reset' },
          { id: 'c', text: 'A bigger screen', icon: 'phone' },
        ],
        explain: 'Yes! “When tapped” is an event. It starts your blocks when you tap the gadget.',
        wrongHint: 'Look for the block with a bolt. It starts the code when you tap.',
      },
      {
        id: 'gadget-power',
        type: 'teach',
        label: 'Learn',
        title: 'Repeat and count are superpowers',
        text: 'A Repeat block does the block under it again and again. A Count block keeps a number and adds one each time. They save you lots of blocks!',
        artSvg: ART_REPEAT,
        artCaption: 'Repeat 3 times · Count +1',
      },
      {
        id: 'quiz-repeat',
        type: 'quiz',
        label: 'Quick check',
        title: 'Pick the best answer',
        question: 'Your gadget says “Hi!” one time for each Say block. Which block makes it say “Hi!” 3 times with just one Say block?',
        choices: [
          { id: 'a', text: 'Repeat 3 times', icon: 'repeat', correct: true },
          { id: 'b', text: 'Change colour', icon: 'bulb' },
          { id: 'c', text: 'Wait', icon: 'reset' },
        ],
        explain: 'That’s right! Repeat 3 times does the block under it three times.',
        wrongHint: 'Which block has loop arrows and a number? It does the same block again.',
      },
      {
        id: 'gadget-build',
        type: 'gadget',
        label: 'Your turn',
        title: 'Build and run your own gadget',
        text: 'Pick a gadget. Tap blocks to add them. Add a “When tapped” block and a Repeat or Count block. Then press Play and tap your gadget!',
        gadget: {
          id: 'my-first-gadget',
          checklist: ['tap', 'repeatOrCount', 'ran'],
          goal: (info) => info.hasTap && (info.hasRepeat || info.hasCount) && info.ran,
        },
      },
    ],
  },
];
