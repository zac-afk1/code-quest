/**
 * Code Quest — World 3: Big Brain (part file).
 * Owns: the 'conditions' and 'variables' lessons (they replace the base
 * placeholders by id) plus one short extra lesson, 'true-or-false'.
 * Step shape and the playground config follow README.md and js/lessons.js.
 */

const INK = '#22304f';
const FONT = 'Arial Rounded MT Bold, Trebuchet MS, ui-rounded, sans-serif';
const MONO = 'ui-monospace, Menlo, Consolas, monospace';

/* ------------------------------------------------------------------ */
/* Small SVG helpers (all art is drawn in code, viewBox 360 x 190)     */
/* ------------------------------------------------------------------ */

function svg(inner) {
  return `<svg class="art art-scene" viewBox="0 0 360 190" width="100%" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
}

function spark(x, y, s, color) {
  return `<path d="M0 -10 L2.6 -2.6 L10 0 L2.6 2.6 L0 10 L-2.6 2.6 L-10 0 L-2.6 -2.6 Z" transform="translate(${x} ${y}) scale(${s})" fill="${color}"/>`;
}

function starMark(cx, cy, s, fill = '#ffd447') {
  return `<path d="M12 3.4l2.7 5.4 6 .9-4.3 4.2 1 6-5.4-2.8-5.4 2.8 1-6L3.3 9.7l6-.9z" transform="translate(${cx} ${cy}) scale(${s}) translate(-12 -12)" fill="${fill}" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>`;
}

function checkMark(cx, cy, color) {
  return `<path d="M${cx - 6.5} ${cy} l4.5 4.5 l8 -9" fill="none" stroke="${color}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>`;
}

function crossMark(cx, cy, color) {
  return `<path d="M${cx - 5.5} ${cy - 5.5} l11 11 M${cx + 5.5} ${cy - 5.5} l-11 11" fill="none" stroke="${color}" stroke-width="3.6" stroke-linecap="round"/>`;
}

function arrowLine(x1, y1, x2, y2, color = INK, w = 5) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const head = 11;
  const hx1 = x2 + Math.cos(angle + Math.PI * 0.82) * head;
  const hy1 = y2 + Math.sin(angle + Math.PI * 0.82) * head;
  const hx2 = x2 + Math.cos(angle - Math.PI * 0.82) * head;
  const hy2 = y2 + Math.sin(angle - Math.PI * 0.82) * head;
  return `<g fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">`
    + `<path d="M${x1} ${y1} L${x2} ${y2}"/>`
    + `<path d="M${hx1.toFixed(1)} ${hy1.toFixed(1)} L${x2} ${y2} L${hx2.toFixed(1)} ${hy2.toFixed(1)}"/>`
    + '</g>';
}

function heart(cx, cy, fill, dashed = false) {
  const s = 1.05;
  const tx = (cx - 12 * s).toFixed(1);
  const ty = (cy - 12 * s).toFixed(1);
  const stroke = dashed ? '#aab4c8' : INK;
  const dash = dashed ? ' stroke-dasharray="4 4"' : '';
  return `<path d="M12 21C12 21 3 15.5 3 9.2A4.8 4.8 0 0 1 12 6.4 4.8 4.8 0 0 1 21 9.2C21 15.5 12 21 12 21Z" transform="translate(${tx} ${ty}) scale(${s})" fill="${fill}" stroke="${stroke}" stroke-width="${dashed ? 3 : 3.8}" stroke-linejoin="round"${dash}/>`;
}

/* ------------------------------------------------------------------ */
/* Art for the Conditions lesson                                       */
/* ------------------------------------------------------------------ */

/* Is it raining? True path: umbrella. False path: sunglasses. */
const ART_RAIN = svg(`
  <rect width="360" height="190" fill="#dff3ff"/>
  <circle cx="322" cy="26" r="46" fill="#ffe08a" opacity=".55"/>
  <circle cx="22" cy="176" r="48" fill="#bfe8ff" opacity=".7"/>
  ${spark(310, 160, 0.6, '#ffffff')}
  <rect x="84" y="10" width="192" height="38" rx="19" fill="#ffffff" stroke="${INK}" stroke-width="4"/>
  <text x="180" y="36" text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="18" fill="${INK}">Is it raining?</text>
  ${arrowLine(146, 50, 108, 73)}
  ${arrowLine(214, 50, 252, 73)}
  <rect x="12" y="78" width="160" height="100" rx="18" fill="#ffffff" stroke="${INK}" stroke-width="4"/>
  <rect x="188" y="78" width="160" height="100" rx="18" fill="#ffffff" stroke="${INK}" stroke-width="4"/>
  <g fill="#3d8bff">
    <path d="M30 94 q-5 8 0 12 q5 -4 0 -12z"/>
    <path d="M46 100 q-5 8 0 12 q5 -4 0 -12z"/>
    <path d="M36 114 q-5 8 0 12 q5 -4 0 -12z"/>
  </g>
  <path d="M56 122 C62 94 122 94 128 122 Q110 112 92 122 Q74 112 56 122 Z" fill="#ff7a59" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M92 122 V 140 Q92 148 84 148 Q78 148 78 142" fill="none" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>
  <circle cx="92" cy="100" r="3.6" fill="#ffd447" stroke="${INK}" stroke-width="3"/>
  <g>
    <circle cx="322" cy="96" r="10" fill="#ffd447" stroke="${INK}" stroke-width="3"/>
    <g stroke="${INK}" stroke-width="3" stroke-linecap="round">
      <path d="M322 80 V 78"/><path d="M335 86 L337 84"/><path d="M309 86 L307 84"/>
    </g>
  </g>
  <rect x="238" y="108" width="26" height="18" rx="8" fill="#3d8bff" stroke="${INK}" stroke-width="4"/>
  <rect x="272" y="108" width="26" height="18" rx="8" fill="#3d8bff" stroke="${INK}" stroke-width="4"/>
  <path d="M264 114 Q268 110 272 114" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
  <path d="M238 112 L228 108 M298 112 L308 108" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
  <text x="92" y="166" text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="13.5" fill="${INK}">Take an umbrella</text>
  <text x="268" y="166" text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="13.5" fill="${INK}">Wear sunglasses</text>
`);

/* A check gives back only TRUE (do this) or FALSE (skip it). */
const ART_TRUEFALSE = svg(`
  <rect width="360" height="190" fill="#fff4dd"/>
  <circle cx="320" cy="174" r="50" fill="#ffd9a8" opacity=".55"/>
  <circle cx="26" cy="20" r="46" fill="#ffe08a" opacity=".55"/>
  ${spark(330, 30, 0.65, '#ffffff')}
  <rect x="66" y="10" width="228" height="40" rx="15" fill="${INK}"/>
  <text x="180" y="37" text-anchor="middle" font-family="${MONO}" font-weight="700" font-size="18" fill="#aefcf2">if (raining)</text>
  ${arrowLine(180, 52, 104, 83)}
  ${arrowLine(180, 52, 256, 83)}
  <rect x="16" y="86" width="154" height="68" rx="20" fill="#2fbf7a" stroke="${INK}" stroke-width="4"/>
  <circle cx="46" cy="120" r="13" fill="#ffffff" stroke="${INK}" stroke-width="3"/>
  ${checkMark(46, 120, '#2fbf7a')}
  <text x="104" y="130" text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="26" fill="#ffffff">TRUE</text>
  <rect x="190" y="86" width="154" height="68" rx="20" fill="#ff7a59" stroke="${INK}" stroke-width="4"/>
  <circle cx="220" cy="120" r="13" fill="#ffffff" stroke="${INK}" stroke-width="3"/>
  ${crossMark(220, 120, '#ff7a59')}
  <text x="278" y="130" text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="26" fill="#ffffff">FALSE</text>
  <text x="93" y="177" text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="13" fill="${INK}">true = do this</text>
  <text x="267" y="177" text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="13" fill="${INK}">false = skip it</text>
`);

/* A fork in the road: if (true) one path, else the other path. */
const ART_FORK = svg(`
  <rect width="360" height="190" fill="#dff5d0"/>
  <circle cx="326" cy="26" r="40" fill="#ffe08a" opacity=".6"/>
  <circle cx="22" cy="170" r="46" fill="#bfe9b2" opacity=".8"/>
  <g fill="none" stroke="#e8b45c" stroke-width="34" stroke-linecap="round" stroke-linejoin="round">
    <path d="M180 192 L180 142 C180 124 152 122 124 108 C104 98 94 90 90 72"/>
    <path d="M180 192 L180 142 C180 124 208 122 236 108 C256 98 266 90 270 72"/>
  </g>
  <g fill="none" stroke="#ffe1a1" stroke-width="26" stroke-linecap="round" stroke-linejoin="round">
    <path d="M180 192 L180 142 C180 124 152 122 124 108 C104 98 94 90 90 72"/>
    <path d="M180 192 L180 142 C180 124 208 122 236 108 C256 98 266 90 270 72"/>
  </g>
  <path d="M180 152 V 178" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round" stroke-dasharray="2 12" opacity=".9"/>
  <circle cx="180" cy="118" r="22" fill="#ffd447" stroke="${INK}" stroke-width="4"/>
  <text x="180" y="128" text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="26" fill="${INK}">?</text>
  <rect x="8" y="6" width="164" height="62" rx="16" fill="#ffffff" stroke="${INK}" stroke-width="4"/>
  <text x="90" y="30" text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="12.5" fill="#2fbf7a">IF IT IS TRUE</text>
  <text x="90" y="52" text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="14.5" fill="${INK}">take the umbrella</text>
  <rect x="188" y="6" width="164" height="62" rx="16" fill="#ffffff" stroke="${INK}" stroke-width="4"/>
  <text x="270" y="30" text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="12.5" fill="#ff7a59">ELSE (IT IS FALSE)</text>
  <text x="270" y="52" text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="14.5" fill="${INK}">wear sunglasses</text>
  <circle cx="40" cy="180" r="4" fill="#ff8fb8"/>
  <circle cx="48" cy="172" r="3" fill="#ffffff"/>
  <circle cx="324" cy="182" r="4" fill="#ffd447"/>
  <circle cx="316" cy="174" r="3" fill="#ffffff"/>
`);

/* ------------------------------------------------------------------ */
/* Art for the Variables lesson                                        */
/* ------------------------------------------------------------------ */

/* A box named "score" with the value 0 inside. */
const ART_VAR_BOX = svg(`
  <rect width="360" height="190" fill="#ede7ff"/>
  <circle cx="44" cy="40" r="50" fill="#d9ccff" opacity=".8"/>
  <circle cx="326" cy="160" r="46" fill="#ffe08a" opacity=".55"/>
  ${spark(44, 140, 0.7, '#ffffff')}
  ${spark(318, 46, 0.8, '#ff8fb8')}
  ${spark(270, 30, 0.5, '#8467ff')}
  <ellipse cx="180" cy="170" rx="88" ry="12" fill="${INK}" opacity=".12"/>
  <polygon points="110,80 78,60 96,46 128,68" fill="#f2a94e" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
  <polygon points="250,80 282,60 264,46 232,68" fill="#f2a94e" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
  <rect x="108" y="74" width="144" height="94" rx="14" fill="#ffc86b" stroke="${INK}" stroke-width="5"/>
  <rect x="126" y="42" width="108" height="38" rx="14" fill="#ffffff" stroke="${INK}" stroke-width="4"/>
  <text x="180" y="68" text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="20" fill="${INK}">score</text>
  <rect x="146" y="92" width="68" height="60" rx="14" fill="#ffffff" stroke="${INK}" stroke-width="4"/>
  <text x="180" y="134" text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="38" fill="#8467ff">0</text>
`);

/* The same box: score changes from 0 to 3. */
const ART_SCORE = svg(`
  <rect width="360" height="190" fill="#fff4dd"/>
  <circle cx="332" cy="174" r="48" fill="#ffd9a8" opacity=".55"/>
  <circle cx="20" cy="18" r="44" fill="#ffe08a" opacity=".5"/>
  ${spark(26, 150, 0.6, '#ffffff')}
  ${spark(334, 70, 0.65, '#ff8fb8')}
  <rect x="16" y="48" width="128" height="98" rx="20" fill="#ffffff" stroke="${INK}" stroke-width="4"/>
  <rect x="52" y="32" width="56" height="30" rx="15" fill="#8467ff" stroke="${INK}" stroke-width="3.5"/>
  <text x="80" y="53" text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="15" fill="#ffffff">score</text>
  <text x="80" y="116" text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="44" fill="${INK}">0</text>
  <text x="80" y="172" text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="13" fill="${INK}">Before</text>
  <rect x="216" y="48" width="128" height="98" rx="20" fill="#ffffff" stroke="${INK}" stroke-width="4"/>
  <rect x="252" y="32" width="56" height="30" rx="15" fill="#8467ff" stroke="${INK}" stroke-width="3.5"/>
  <text x="280" y="53" text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="15" fill="#ffffff">score</text>
  <text x="280" y="108" text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="44" fill="#2fbf7a">3</text>
  ${starMark(260, 133, 0.72)}
  ${starMark(280, 133, 0.72)}
  ${starMark(300, 133, 0.72)}
  <text x="280" y="172" text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="13" fill="${INK}">After 3 catches</text>
  ${arrowLine(152, 100, 206, 100)}
  <text x="180" y="84" text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="20" fill="#ff7a59">+3</text>
`);

/* The same box: player goes from Pip to Dot. */
const ART_NAME = svg(`
  <rect width="360" height="190" fill="#e6f2ff"/>
  <circle cx="330" cy="24" r="44" fill="#ffffff" opacity=".7"/>
  <circle cx="22" cy="170" r="48" fill="#bfe0ff" opacity=".8"/>
  ${spark(318, 150, 0.7, '#ffffff')}
  ${spark(44, 44, 0.6, '#8467ff')}
  <rect x="12" y="52" width="140" height="98" rx="20" fill="#ffffff" stroke="${INK}" stroke-width="4"/>
  <rect x="48" y="36" width="68" height="30" rx="15" fill="#8467ff" stroke="${INK}" stroke-width="3.5"/>
  <text x="82" y="57" text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="15" fill="#ffffff">player</text>
  <text x="82" y="120" text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="30" fill="${INK}">Pip</text>
  <text x="82" y="172" text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="13" fill="${INK}">first</text>
  <rect x="208" y="52" width="140" height="98" rx="20" fill="#ffffff" stroke="${INK}" stroke-width="4"/>
  <rect x="244" y="36" width="68" height="30" rx="15" fill="#8467ff" stroke="${INK}" stroke-width="3.5"/>
  <text x="278" y="57" text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="15" fill="#ffffff">player</text>
  <text x="278" y="120" text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="30" fill="${INK}">Dot</text>
  <text x="278" y="172" text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="13" fill="${INK}">later</text>
  ${arrowLine(160, 100, 200, 100)}
  <text x="180" y="84" text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="13" fill="#ff7a59">set to</text>
`);

/* lives goes from 3 to 2 when Bolt bumps a spike. */
const ART_LIVES = svg(`
  <rect width="360" height="190" fill="#ffeef0"/>
  <circle cx="328" cy="26" r="44" fill="#ffffff" opacity=".65"/>
  <circle cx="24" cy="172" r="48" fill="#ffd0d8" opacity=".8"/>
  ${spark(320, 158, 0.65, '#ffffff')}
  ${spark(42, 36, 0.6, '#ff8fb8')}
  <rect x="14" y="46" width="134" height="98" rx="20" fill="#ffffff" stroke="${INK}" stroke-width="4"/>
  <text x="81" y="74" text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="16" fill="${INK}">lives = 3</text>
  ${heart(48, 114, '#ff5d7a')}
  ${heart(81, 114, '#ff5d7a')}
  ${heart(114, 114, '#ff5d7a')}
  <text x="81" y="172" text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="13" fill="${INK}">start</text>
  <rect x="212" y="46" width="134" height="98" rx="20" fill="#ffffff" stroke="${INK}" stroke-width="4"/>
  <text x="279" y="74" text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="16" fill="${INK}">lives = 2</text>
  ${heart(246, 114, '#ff5d7a')}
  ${heart(279, 114, '#ff5d7a')}
  ${heart(312, 114, '#ffffff', true)}
  <text x="279" y="172" text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="13" fill="${INK}">after a bump</text>
  ${arrowLine(154, 100, 206, 100)}
  <text x="180" y="86" text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="22" fill="#ff5d7a">-1</text>
`);

/* ------------------------------------------------------------------ */
/* Art for the True or False? lesson                                   */
/* ------------------------------------------------------------------ */

function compareSVG(rows) {
  const parts = rows.map((row, index) => {
    const y = 20 + index * 84;
    const chipFill = row.ok ? '#2fbf7a' : '#ff7a59';
    const mark = row.ok ? checkMark(238, y + 34, '#2fbf7a') : crossMark(238, y + 34, '#ff7a59');
    return `
      <rect x="14" y="${y}" width="332" height="68" rx="20" fill="#ffffff" stroke="${INK}" stroke-width="4"/>
      <text x="40" y="${y + 45}" font-family="${MONO}" font-weight="800" font-size="30" fill="${INK}">${row.left}</text>
      <rect x="212" y="${y + 14}" width="114" height="40" rx="20" fill="${chipFill}" stroke="${INK}" stroke-width="4"/>
      <circle cx="238" cy="${y + 34}" r="12" fill="#ffffff" stroke="${INK}" stroke-width="3"/>
      ${mark}
      <text x="286" y="${y + 40}" text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="17" fill="#ffffff">${row.ok ? 'TRUE' : 'FALSE'}</text>`;
  }).join('');
  return svg(`
    <rect width="360" height="190" fill="#fff4dd"/>
    <circle cx="332" cy="18" r="44" fill="#ffe08a" opacity=".5"/>
    <circle cx="20" cy="176" r="46" fill="#ffd9a8" opacity=".55"/>
    ${spark(330, 176, 0.6, '#ff8fb8')}
    ${spark(30, 14, 0.5, '#ffffff')}
    ${parts}`);
}

const ART_BIGGER = compareSVG([
  { left: '5 > 2', ok: true },
  { left: '2 > 5', ok: false },
]);

const ART_EQUALS = compareSVG([
  { left: '4 = 4', ok: true },
  { left: '4 = 5', ok: false },
]);

/* ------------------------------------------------------------------ */
/* Lessons                                                             */
/* ------------------------------------------------------------------ */

export const lessons = [
  {
    id: 'conditions',
    worldId: 'big-brain',
    title: 'Conditions',
    blurb: 'Teach code to pick: if this, then that!',
    icon: 'question',
    status: 'available',
    minutes: 7,
    maxStars: 3,
    steps: [
      {
        id: 'if-then',
        type: 'teach',
        label: 'Learn',
        title: 'If this, then that',
        text: 'Code can choose what to do. It asks a question, like: is it raining? If the answer is yes, code does one thing. This kind of check is called a condition.',
        artSvg: ART_RAIN,
        artCaption: 'If it is raining → take an umbrella',
      },
      {
        id: 'quiz-rain',
        type: 'quiz',
        label: 'Quick check',
        title: 'Pick the best answer',
        question: 'It is raining outside. What should a condition tell you to take?',
        choices: [
          { id: 'a', text: 'An umbrella', correct: true },
          { id: 'b', text: 'Sunglasses' },
          { id: 'c', text: 'A swimming ring' },
        ],
        explain: 'Yes! The rain is the check. If it is raining, you take an umbrella.',
        wrongHint: 'Think about how to stay dry in the rain.',
      },
      {
        id: 'true-false',
        type: 'teach',
        label: 'Learn',
        title: 'The answer is true or false',
        text: 'A condition is a check. Its answer is only true or false. True means yes. False means no. When the check is false, code skips that step.',
        artSvg: ART_TRUEFALSE,
        artCaption: 'True = yes · False = no',
      },
      {
        id: 'quiz-answer',
        type: 'quiz',
        label: 'Quick check',
        title: 'Pick the best answer',
        question: 'What can the answer to a condition be?',
        choices: [
          { id: 'a', text: 'True or false', icon: 'check', correct: true },
          { id: 'b', text: 'Red or blue', icon: 'heart' },
          { id: 'c', text: 'A whole song', icon: 'music' },
        ],
        explain: 'That’s right! A condition gives back true or false. Nothing else.',
        wrongHint: 'A condition is a yes or no check. Think about true and false.',
      },
      {
        id: 'if-else',
        type: 'teach',
        label: 'Learn',
        title: 'Two paths: if and else',
        text: 'Sometimes code has two paths. If the check is true, code takes one path. Else, it takes the other path. It never takes both.',
        artSvg: ART_FORK,
        artCaption: 'if (true) → umbrella · else → sunglasses',
      },
      {
        id: 'quiz-else',
        type: 'quiz',
        label: 'Quick check',
        title: 'Pick the best answer',
        question: 'A check is false. Which path does the code take?',
        choices: [
          { id: 'a', text: 'The else path', icon: 'flag', correct: true },
          { id: 'b', text: 'The if path', icon: 'arrow-right' },
          { id: 'c', text: 'Both paths', icon: 'repeat' },
        ],
        explain: 'Yes! When the check is false, code skips the if part and takes the else path.',
        wrongHint: 'If the check is false, the if part is skipped. Look at the other path.',
      },
      {
        id: 'quiz-score-check',
        type: 'quiz',
        label: 'Quick check',
        title: 'Read the code',
        question: 'Code checks: is score bigger than 10? Score is 12. Is the check true or false?',
        choices: [
          { id: 'a', text: 'True, because 12 is bigger than 10', icon: 'check', correct: true },
          { id: 'b', text: 'False, because 12 is not 10', icon: 'x' },
          { id: 'c', text: 'False, because 12 is smaller than 10', icon: 'bulb' },
        ],
        explain: 'Yes! 12 is bigger than 10, so the check is true. Code takes the if path.',
        wrongHint: 'Compare 12 and 10. Which one is bigger?',
      },
      {
        id: 'play-rock-path',
        type: 'playground',
        label: 'Code playground',
        title: 'If the rock is ahead, turn!',
        text: 'Bolt wants the star. A rock blocks the path ahead. Plan like a coder: if the rock is in the way, turn left. Build the steps and press Run.',
        requireGoal: true,
        playground: {
          id: 'conditions-rock-path',
          cols: 5,
          rows: 5,
          start: { col: 0, row: 4, facing: 'east' },
          goal: { col: 4, row: 0 },
          obstacles: [{ col: 2, row: 4 }],
          allowRepeat: true,
          maxRepeat: 5,
          maxBlocks: 24,
          winText: 'You did it! You saw the rock and found the star!',
          hint: 'Move 1 time. The rock is ahead, so turn left. Move 4 times, turn right, then move 3 times.',
          par: 5,
          ariaLabel: 'A 5 by 5 garden grid. Bolt starts in the bottom left corner, facing right. A rock sits two cells ahead. The star is in the top right corner.',
        },
      },
    ],
  },
  {
    id: 'variables',
    worldId: 'big-brain',
    title: 'Variables',
    blurb: 'Keep track of scores, names, and other changing things.',
    icon: 'box',
    status: 'available',
    minutes: 7,
    maxStars: 3,
    steps: [
      {
        id: 'what-box',
        type: 'teach',
        label: 'Learn',
        title: 'A variable is a named box',
        text: 'A variable is a box with a name. Code keeps something inside the box. The thing inside can change. The name of the box stays the same.',
        artSvg: ART_VAR_BOX,
        artCaption: 'Name: score · Inside: 0',
      },
      {
        id: 'quiz-box',
        type: 'quiz',
        label: 'Quick check',
        title: 'Pick the best answer',
        question: 'What is a variable?',
        choices: [
          { id: 'a', text: 'A named box that holds something', icon: 'box', correct: true },
          { id: 'b', text: 'A box you can eat', icon: 'food' },
          { id: 'c', text: 'A kind of robot', icon: 'robot' },
        ],
        explain: 'Yes! A variable is a named box. Code can put new things inside it.',
        wrongHint: 'Think of a box with a name on it. It holds something for code.',
      },
      {
        id: 'score-up',
        type: 'teach',
        label: 'Learn',
        title: 'A score that changes',
        text: 'Meet score. At first, score is 0. You catch three stars, and code adds 3. Now score is 3. The box has the same name, but a new number.',
        artSvg: ART_SCORE,
        artCaption: 'score: 0 → 3',
      },
      {
        id: 'quiz-score',
        type: 'quiz',
        label: 'Quick check',
        title: 'Pick the best answer',
        question: 'score is 3. You catch 1 more star, and code adds 1 to score. What is score now?',
        choices: [
          { id: 'a', text: '4', icon: 'star', correct: true },
          { id: 'b', text: '3' },
          { id: 'c', text: '1' },
        ],
        explain: 'Yes! 3 plus 1 is 4. Now score holds 4.',
        wrongHint: 'Add 1 to 3. Count one more than 3.',
      },
      {
        id: 'name-change',
        type: 'teach',
        label: 'Learn',
        title: 'Variables can hold names',
        text: 'Variables do not only hold numbers. They can hold a name too. Here, player holds the name Pip. Then a new player named Dot signs in. Code sets player to Dot. Now player holds Dot.',
        artSvg: ART_NAME,
        artCaption: 'Same box · new name',
      },
      {
        id: 'quiz-name',
        type: 'quiz',
        label: 'Quick check',
        title: 'Pick the best answer',
        question: 'player holds Dot. Then code sets player to Pip. What does player hold now?',
        choices: [
          { id: 'a', text: 'Pip', icon: 'arrow-right', correct: true },
          { id: 'b', text: 'Dot' },
          { id: 'c', text: 'Pip and Dot' },
        ],
        explain: 'Yes! The new value Pip goes in the box. The old name Dot is gone.',
        wrongHint: 'The newest value goes in the box. It replaces the old one.',
      },
      {
        id: 'lives-down',
        type: 'teach',
        label: 'Learn',
        title: 'Variables can go down too',
        text: 'Variables can go down as well. A game starts with 3 lives. You bump into a spike, so code takes 1 life away. Now lives is 2.',
        artSvg: ART_LIVES,
        artCaption: 'lives: 3 → 2',
      },
      {
        id: 'quiz-lives',
        type: 'quiz',
        label: 'Quick check',
        title: 'Pick the best answer',
        question: 'lives is 2. Bolt bumps into a spike, and code takes 1 life away. What is lives now?',
        choices: [
          { id: 'a', text: '1', icon: 'heart', correct: true },
          { id: 'b', text: '2' },
          { id: 'c', text: '3' },
        ],
        explain: 'Yes! 2 minus 1 is 1. One life is left.',
        wrongHint: 'Take 1 away from 2. Count one less than 2.',
      },
    ],
  },
  {
    id: 'true-or-false',
    worldId: 'big-brain',
    title: 'True or False?',
    blurb: 'Compare two things and spot true or false checks.',
    icon: 'target',
    status: 'available',
    minutes: 4,
    maxStars: 3,
    steps: [
      {
        id: 'compare',
        type: 'teach',
        label: 'Learn',
        title: 'Bigger, smaller, or the same',
        text: 'Code can compare two things. Is 5 bigger than 2? Yes, so the answer is true. Is 2 bigger than 5? No, so the answer is false. The > sign means bigger than.',
        artSvg: ART_BIGGER,
        artCaption: '> means bigger than',
      },
      {
        id: 'quiz-bigger',
        type: 'quiz',
        label: 'Quick check',
        title: 'Pick the best answer',
        question: 'Is this true or false? 7 is bigger than 4.',
        choices: [
          { id: 'a', text: 'True', icon: 'check', correct: true },
          { id: 'b', text: 'False', icon: 'x' },
        ],
        explain: 'Yes! 7 is bigger than 4, so it is true.',
        wrongHint: 'Think: is 7 bigger than 4? Yes or no?',
      },
      {
        id: 'equals',
        type: 'teach',
        label: 'Learn',
        title: 'The equals sign checks',
        text: 'The equals sign checks if two things are the same. 4 equals 4 is true. 4 equals 5 is false. It is a check, so it gives back true or false.',
        artSvg: ART_EQUALS,
        artCaption: '= checks: are they the same?',
      },
      {
        id: 'quiz-equals',
        type: 'quiz',
        label: 'Quick check',
        title: 'Pick the best answer',
        question: 'Which one is true?',
        choices: [
          { id: 'a', text: '6 = 6', icon: 'check', correct: true },
          { id: 'b', text: '6 = 8', icon: 'x' },
          { id: 'c', text: '3 > 6', icon: 'x' },
        ],
        explain: 'Yes! 6 is the same as 6, so 6 = 6 is true.',
        wrongHint: 'Look for two sides that are the same. The > sign means bigger than.',
      },
      {
        id: 'quiz-lives-check',
        type: 'quiz',
        label: 'Quick check',
        title: 'Pick the best answer',
        question: 'A game checks: is lives bigger than 0? lives is 0. Is the check true or false?',
        choices: [
          { id: 'a', text: 'False', icon: 'x', correct: true },
          { id: 'b', text: 'True', icon: 'check' },
          { id: 'c', text: 'It is 5', icon: 'question' },
        ],
        explain: 'Yes! 0 is not bigger than 0, so the check is false. The game stops.',
        wrongHint: 'Is 0 bigger than 0? No. So the check is false.',
      },
    ],
  },
];
