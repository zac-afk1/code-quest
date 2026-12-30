/**
 * Code Quest — World 7 "Game Maker".
 * Owns: the three lessons where the child builds a tiny game of their own
 * and sets its rules. The game builder lives in js/gamemaker.js and the
 * `gamemaker` step is handled by js/lesson-engine.js.
 *
 * Step types used: teach (with inline SVG art) and gamemaker.
 */

const FONT_ROUND = 'Arial Rounded MT Bold, Trebuchet MS, sans-serif';

/* Pick a hero, a place and a falling thing. Then press Play. */
const ART_PARTS = `<svg class="gm-lesson-art" viewBox="0 0 360 180" role="img" aria-label="A little game stage with a falling apple landing near a hero. Beside it is a big green Play button." xmlns="http://www.w3.org/2000/svg">
  <rect x="16" y="14" width="176" height="152" rx="22" fill="#bfe9ff"/>
  <path d="M16 112 H192 V144 a22 22 0 0 1 -22 22 H38 a22 22 0 0 1 -22 -22 Z" fill="#58c95f"/>
  <rect x="16" y="14" width="176" height="152" rx="22" fill="none" stroke="#22304f" stroke-width="4.5"/>
  <g transform="translate(24 12) scale(0.9)">
    <path d="M30 15 C11 7 3 26 10 42 C16 54 26 56 30 52 C34 56 44 54 50 42 C57 26 49 7 30 15 Z" fill="#ff5a4a" stroke="#22304f" stroke-width="4" stroke-linejoin="round"/>
    <path d="M30 15 Q30 7 34 2" fill="none" stroke="#22304f" stroke-width="4" stroke-linecap="round"/>
    <path d="M33 9 Q42 3 50 9 Q42 15 33 9 Z" fill="#58c95f" stroke="#22304f" stroke-width="3" stroke-linejoin="round"/>
  </g>
  <path d="M52 72 V112 M43 103 L52 113 L61 103" fill="none" stroke="#22304f" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
  <g transform="translate(112 82) scale(0.7)">
    <path d="M74 78 Q92 72 88 52" fill="none" stroke="#22304f" stroke-width="10" stroke-linecap="round"/>
    <path d="M74 78 Q92 72 88 52" fill="none" stroke="#ffb35c" stroke-width="5" stroke-linecap="round"/>
    <path d="M22 44 L18 14 L42 30 Z" fill="#ffb35c" stroke="#22304f" stroke-width="5" stroke-linejoin="round"/>
    <path d="M78 44 L82 14 L58 30 Z" fill="#ffb35c" stroke="#22304f" stroke-width="5" stroke-linejoin="round"/>
    <ellipse cx="50" cy="58" rx="34" ry="30" fill="#ffb35c" stroke="#22304f" stroke-width="5"/>
    <ellipse cx="50" cy="68" rx="18" ry="13" fill="#fff4dd"/>
    <circle cx="37" cy="54" r="4.6" fill="#22304f"/>
    <circle cx="63" cy="54" r="4.6" fill="#22304f"/>
    <circle cx="38.5" cy="52.5" r="1.6" fill="#ffffff"/>
    <circle cx="64.5" cy="52.5" r="1.6" fill="#ffffff"/>
    <path d="M46 64 Q50 61.5 54 64 Q52.5 69 50 71 Q47.5 69 46 64 Z" fill="#ff8fb8" stroke="#22304f" stroke-width="2"/>
    <path d="M50 71 Q50 75 44 75 M50 71 Q50 75 56 75" fill="none" stroke="#22304f" stroke-width="3" stroke-linecap="round"/>
  </g>
  <circle cx="286" cy="84" r="38" fill="#2fc98a" stroke="#22304f" stroke-width="5"/>
  <path d="M274 64 L304 84 L274 104 Z" fill="#ffffff" stroke="#22304f" stroke-width="5" stroke-linejoin="round"/>
  <path d="M0 -13 L3.6 -4 L13.4 -3.4 L6.1 2.8 L8.3 12 L0 6.8 L-8.3 12 L-6.1 2.8 L-13.4 -3.4 L-3.6 -4 Z" transform="translate(236 36)" fill="#ffd447" stroke="#22304f" stroke-width="3.4" stroke-linejoin="round"/>
  <path d="M0 -10 L2.8 -3 L10.4 -2.6 L4.7 2.2 L6.4 9.4 L0 5.3 L-6.4 9.4 L-4.7 2.2 L-10.4 -2.6 L-2.8 -3 Z" transform="translate(334 44) scale(0.8)" fill="#ffd447" stroke="#22304f" stroke-width="3.8" stroke-linejoin="round"/>
  <g font-family="${FONT_ROUND}" font-weight="900" font-size="15" text-anchor="middle" fill="#22304f">
    <text x="286" y="148">Pick 3 things.</text>
    <text x="286" y="166">Then press Play!</text>
  </g>
</svg>`;

/* WHEN ... THEN ... rules */
const ART_RULES = `<svg class="gm-lesson-art" viewBox="0 0 360 190" role="img" aria-label="Three rules: when an apple touches the hero then add a point; when a bug touches the hero then lose a life; when lives reach zero then end the game." xmlns="http://www.w3.org/2000/svg">
  <rect x="10" y="10" width="340" height="170" rx="22" fill="#f7eefc" stroke="#22304f" stroke-width="4.5"/>
  <g font-family="${FONT_ROUND}" font-weight="900">
    <rect x="24" y="28" width="150" height="42" rx="13" fill="#fff6d9" stroke="#22304f" stroke-width="3.5"/>
    <text x="34" y="45" font-size="10" letter-spacing="0.8" fill="#8a5a05">WHEN</text>
    <text x="34" y="61" font-size="12.5" fill="#22304f">apple touches hero</text>
    <path d="M181 49 H196 M190 43 L197 49 L190 55" fill="none" stroke="#22304f" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="204" y="28" width="132" height="42" rx="13" fill="#e3f8ec" stroke="#22304f" stroke-width="3.5"/>
    <text x="214" y="45" font-size="10" letter-spacing="0.8" fill="#157a4d">THEN</text>
    <text x="214" y="61" font-size="12.5" fill="#22304f">add a point</text>

    <rect x="24" y="78" width="150" height="42" rx="13" fill="#fff6d9" stroke="#22304f" stroke-width="3.5"/>
    <text x="34" y="95" font-size="10" letter-spacing="0.8" fill="#8a5a05">WHEN</text>
    <text x="34" y="111" font-size="12.5" fill="#22304f">a bug touches hero</text>
    <path d="M181 99 H196 M190 93 L197 99 L190 105" fill="none" stroke="#22304f" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="204" y="78" width="132" height="42" rx="13" fill="#e3f8ec" stroke="#22304f" stroke-width="3.5"/>
    <text x="214" y="95" font-size="10" letter-spacing="0.8" fill="#157a4d">THEN</text>
    <text x="214" y="111" font-size="12.5" fill="#22304f">lose a life</text>

    <rect x="24" y="128" width="150" height="42" rx="13" fill="#fff6d9" stroke="#22304f" stroke-width="3.5"/>
    <text x="34" y="145" font-size="10" letter-spacing="0.8" fill="#8a5a05">WHEN</text>
    <text x="34" y="161" font-size="12.5" fill="#22304f">lives reach 0</text>
    <path d="M181 149 H196 M190 143 L197 149 L190 155" fill="none" stroke="#22304f" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="204" y="128" width="132" height="42" rx="13" fill="#e3f8ec" stroke="#22304f" stroke-width="3.5"/>
    <text x="214" y="145" font-size="10" letter-spacing="0.8" fill="#157a4d">THEN</text>
    <text x="214" y="161" font-size="12.5" fill="#22304f">end the game</text>
  </g>
</svg>`;

/* You are the game maker: a gamepad with stars */
const ART_YOURS = `<svg class="gm-lesson-art" viewBox="0 0 360 180" role="img" aria-label="A purple gamepad with stars around it. The words say: You are the game maker!" xmlns="http://www.w3.org/2000/svg">
  <rect x="10" y="10" width="340" height="160" rx="24" fill="#f7eefc" stroke="#22304f" stroke-width="4.5"/>
  <path d="M0 -16 L4.6 -4.8 L16.6 -4.2 L7.5 3.4 L10.2 14.8 L0 8.4 L-10.2 14.8 L-7.5 3.4 L-16.6 -4.2 L-4.6 -4.8 Z" transform="translate(58 46)" fill="#ffd447" stroke="#22304f" stroke-width="4" stroke-linejoin="round"/>
  <path d="M0 -13 L3.8 -3.9 L13.6 -3.4 L6.1 2.8 L8.3 12 L0 6.8 L-8.3 12 L-6.1 2.8 L-13.6 -3.4 L-3.8 -3.9 Z" transform="translate(302 46)" fill="#ffd447" stroke="#22304f" stroke-width="4" stroke-linejoin="round"/>
  <path d="M0 -11 L3.1 -3.2 L11.5 -2.8 L5.1 2.4 L7 10.2 L0 5.8 L-7 10.2 L-5.1 2.4 L-11.5 -2.8 L-3.1 -3.2 Z" transform="translate(56 116) scale(0.8)" fill="#ff8fb8" stroke="#22304f" stroke-width="4.4" stroke-linejoin="round"/>
  <path d="M128 60 H232 C250 60 262 76 258 96 L252 114 C248 128 230 130 222 118 L214 106 H146 L138 118 C130 130 112 128 108 114 L102 96 C98 76 110 60 128 60 Z" fill="#8467ff" stroke="#22304f" stroke-width="5" stroke-linejoin="round"/>
  <rect x="128" y="84" width="30" height="10" rx="5" fill="#fff4dd" stroke="#22304f" stroke-width="3.5"/>
  <rect x="138" y="74" width="10" height="30" rx="5" fill="#fff4dd" stroke="#22304f" stroke-width="3.5"/>
  <circle cx="216" cy="80" r="7" fill="#ffd447" stroke="#22304f" stroke-width="3.5"/>
  <circle cx="232" cy="94" r="7" fill="#ff8fb8" stroke="#22304f" stroke-width="3.5"/>
  <circle cx="204" cy="95" r="5" fill="#fff4dd" stroke="#22304f" stroke-width="3"/>
  <circle cx="217" cy="106" r="5" fill="#fff4dd" stroke="#22304f" stroke-width="3"/>
  <text x="180" y="154" text-anchor="middle" font-family="${FONT_ROUND}" font-weight="900" font-size="16" fill="#22304f">You are the game maker!</text>
</svg>`;

export const lessons = [
  {
    id: 'game-maker-make-it-fall',
    worldId: 'game-maker',
    title: 'Make It Fall',
    blurb: 'Pick a hero, a place and something to fall. Then press Play!',
    icon: 'gamepad',
    status: 'available',
    minutes: 5,
    maxStars: 3,
    steps: [
      {
        id: 'gm1-learn',
        type: 'teach',
        label: 'Learn',
        title: 'A game has three parts',
        text: 'Every game has a hero, a place, and things that fall. Pick each one. Then press Play and move your hero!',
        artSvg: ART_PARTS,
        artCaption: 'Hero · Place · Falling thing → Play!',
      },
      {
        id: 'gm1-play',
        type: 'gamemaker',
        label: 'Your turn',
        title: 'Make it fall!',
        text: 'Pick a hero, a background and something to fall. Then press Play. Drag your hero left and right!',
        gamemaker: {
          id: 'gm-make-it-fall',
          checklist: ['parts', 'played'],
          goal: (info) => info.hasParts && info.played,
        },
      },
    ],
  },
  {
    id: 'game-maker-rules-work',
    worldId: 'game-maker',
    title: 'Rules Make It Work',
    blurb: 'Add WHEN … THEN rules to score, lose lives and end the game.',
    icon: 'bolt',
    status: 'available',
    minutes: 6,
    maxStars: 3,
    steps: [
      {
        id: 'gm2-learn',
        type: 'teach',
        label: 'Learn',
        title: 'Rules go WHEN … THEN',
        text: 'A rule has two parts. WHEN something happens, THEN do something. When an apple touches the hero, add a point!',
        artSvg: ART_RULES,
        artCaption: 'WHEN … → THEN …',
      },
      {
        id: 'gm2-play',
        type: 'gamemaker',
        label: 'Your turn',
        title: 'Give your game its rules',
        text: 'Add three rules: one to score a point, one to lose a life, and one to end the game. Then press Play!',
        gamemaker: {
          id: 'gm-rules-work',
          checklist: ['score', 'life', 'end', 'played'],
          goal: (info) => info.hasScore && info.hasLife && info.hasEnd && info.played,
        },
      },
    ],
  },
  {
    id: 'game-maker-your-game',
    worldId: 'game-maker',
    title: 'Your Game',
    blurb: 'Make your own game with your own parts and rules.',
    icon: 'star',
    status: 'available',
    minutes: 8,
    maxStars: 3,
    steps: [
      {
        id: 'gm3-learn',
        type: 'teach',
        label: 'Learn',
        title: 'You are the game maker',
        text: 'Pick your own parts. Add your own rules. Press Play. Change a rule and play again to see what happens!',
        artSvg: ART_YOURS,
        artCaption: 'Pick · Rule · Play · Make it yours',
      },
      {
        id: 'gm3-play',
        type: 'gamemaker',
        label: 'Your turn',
        title: 'Build your own game',
        text: 'Make your own game! Pick your parts. Add at least 3 rules: score, lose a life, and end. Then press Play. Try new rules and play again!',
        gamemaker: {
          id: 'gm-your-game',
          checklist: ['parts', 'rules3', 'score', 'life', 'end', 'played'],
          goal: (info) => info.hasParts && info.ruleCount >= 3 && info.hasScore && info.hasLife && info.hasEnd && info.played,
        },
      },
    ],
  },
];
