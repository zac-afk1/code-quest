/**
 * Code Quest — the character art.
 * Owns: drawing one character as one SVG from four parts:
 *   creature face (8 buddies), body colour (8), hat (6) and face extra (4).
 * The box is 120 x 120, so every head, hat and extra is centred the same way.
 * Every value goes through sanitizeLook(), so a bad look never throws.
 * No image files and no DOM code here.
 */

import { sanitizeLook } from './config.js';

const K = '#22304f';
const C = '#fff4dd';
const Y = '#ffd447';
const CORAL = '#ff7a59';
const PINK = '#ff8fb8';
const BLUE = '#3d8bff';
const PURPLE = '#8467ff';

const S = (w) => `stroke="${K}" stroke-width="${w}"`;
const SJ = (w) => `${S(w)} stroke-linejoin="round"`;
const SL = (w) => `${S(w)} stroke-linecap="round"`;
const SLJ = (w) => `${S(w)} stroke-linecap="round" stroke-linejoin="round"`;

const BODY_COLORS = {
  coral: '#ff7a59',
  gold: '#ffcb3d',
  green: '#2fbf7a',
  teal: '#23c7b8',
  blue: '#3d8bff',
  purple: '#8467ff',
  pink: '#ff93b9',
  red: '#ff5470',
};

const STAR = 'M0 -6.4 L1.9 -1.9 L6.6 -1.7 L3 1.3 L4.1 6 L0 3.3 L-4.1 6 L-3 1.3 L-6.6 -1.7 L-1.9 -1.9 Z';

function star(x, y, scale, fill, stroke = K, sw = 0) {
  const edge = sw ? ` ${SJ(sw)}` : '';
  return `<path d="${STAR}" transform="translate(${x} ${y}) scale(${scale})" fill="${fill}"${edge}/>`;
}

/* Two dark eyes with a white shine, at the given x and y. */
function eyes(lx, rx, y, r) {
  const shine = (cx) => `<circle cx="${(cx - r * 0.3).toFixed(1)}" cy="${(y - r * 0.32).toFixed(1)}" r="${(r * 0.34).toFixed(1)}" fill="#ffffff"/>`;
  return `<circle cx="${lx}" cy="${y}" r="${r}" fill="${K}"/><circle cx="${rx}" cy="${y}" r="${r}" fill="${K}"/>${shine(lx)}${shine(rx)}`;
}

/* ---------------- Creature faces ---------------- */

function fox() {
  return `
<path d="M30 56 Q22 34 28 18 Q44 22 54 40 Z" fill="#ff8a3d" ${SJ(4.5)}/>
<path d="M90 56 Q98 34 92 18 Q76 22 66 40 Z" fill="#ff8a3d" ${SJ(4.5)}/>
<path d="M32 46 Q28 34 31 26 Q40 29 46 40 Z" fill="#ffd0b8"/>
<path d="M88 46 Q92 34 89 26 Q80 29 74 40 Z" fill="#ffd0b8"/>
<path d="M60 34 C84 34 102 46 102 68 C102 88 84 102 60 102 C36 102 18 88 18 68 C18 46 36 34 60 34 Z" fill="#ff8a3d" ${SJ(4.5)}/>
<path d="M60 60 C50 54 34 58 30 72 C27 84 38 94 60 94 C82 94 93 84 90 72 C86 58 70 54 60 60 Z" fill="${C}"/>
<circle cx="34" cy="85" r="5.5" fill="#ff9a8a" opacity=".55"/>
<circle cx="86" cy="85" r="5.5" fill="#ff9a8a" opacity=".55"/>
${eyes(45, 75, 64, 6.6)}
<path d="M53 75 Q60 71 67 75 Q65 82 60 85 Q55 82 53 75 Z" fill="${K}"/>
<path d="M60 85 Q60 92 50 92 M60 85 Q60 92 70 92" fill="none" ${SL(3.6)}/>`;
}

function robot() {
  return `
<line x1="60" y1="42" x2="60" y2="25" ${SL(4.5)}/>
<circle cx="60" cy="21" r="5.5" fill="${Y}" ${S(3.5)}/>
<rect x="12" y="56" width="14" height="22" rx="7" fill="${Y}" ${S(4)}/>
<rect x="94" y="56" width="14" height="22" rx="7" fill="${Y}" ${S(4)}/>
<rect x="24" y="38" width="72" height="62" rx="20" fill="#2fc7c0" ${S(4.5)}/>
<path d="M36 48 Q50 43 64 44" fill="none" stroke="#8ff3ea" stroke-width="4.5" stroke-linecap="round"/>
<rect x="34" y="55" width="52" height="28" rx="12" fill="${K}"/>
<circle cx="47" cy="69" r="6" fill="#aefcf2"/><circle cx="73" cy="69" r="6" fill="#aefcf2"/>
<circle cx="45" cy="67" r="1.9" fill="#ffffff"/><circle cx="71" cy="67" r="1.9" fill="#ffffff"/>
<path d="M54 77 Q60 81 66 77" fill="none" stroke="#aefcf2" stroke-width="2.8" stroke-linecap="round"/>
<rect x="40" y="90" width="40" height="10" rx="5" fill="${CORAL}" ${S(3.8)}/>`;
}

function cat() {
  return `
<path d="M28 56 L22 20 Q40 22 52 38 Z" fill="#b7a4ff" ${SJ(4.5)}/>
<path d="M92 56 L98 20 Q80 22 68 38 Z" fill="#b7a4ff" ${SJ(4.5)}/>
<path d="M31 45 L28 28 Q39 30 46 39 Z" fill="#ffc0da"/>
<path d="M89 45 L92 28 Q81 30 74 39 Z" fill="#ffc0da"/>
<path d="M60 34 C84 34 102 46 102 68 C102 88 84 102 60 102 C36 102 18 88 18 68 C18 46 36 34 60 34 Z" fill="#b7a4ff" ${SJ(4.5)}/>
<path d="M60 58 C50 51 34 54 30 68 C27 82 38 94 60 94 C82 94 93 82 90 68 C86 54 70 51 60 58 Z" fill="#fff4fb"/>
<path d="M23 72 L9 69 M24 80 L10 82 M97 72 L111 69 M96 80 L110 82" fill="none" ${SL(3)}/>
<circle cx="33" cy="85" r="5" fill="#ff9fc4" opacity=".55"/>
<circle cx="87" cy="85" r="5" fill="#ff9fc4" opacity=".55"/>
<ellipse cx="45" cy="65" rx="6.2" ry="7.2" fill="${K}"/><ellipse cx="75" cy="65" rx="6.2" ry="7.2" fill="${K}"/>
<circle cx="43" cy="62.5" r="2" fill="#ffffff"/><circle cx="73" cy="62.5" r="2" fill="#ffffff"/>
<path d="M54.5 76 Q60 73.5 65.5 76 Q63.5 81 60 83.5 Q56.5 81 54.5 76 Z" fill="#ff7fa8" ${SJ(2.8)}/>
<path d="M60 83.5 Q60 90 50 90 M60 83.5 Q60 90 70 90" fill="none" ${SL(3.4)}/>`;
}

function owl() {
  return `
<path d="M30 52 L24 18 Q44 24 54 40 Z" fill="#a2704a" ${SJ(4.5)}/>
<path d="M90 52 L96 18 Q76 24 66 40 Z" fill="#a2704a" ${SJ(4.5)}/>
<path d="M60 32 C84 32 102 46 102 68 C102 88 84 102 60 102 C36 102 18 88 18 68 C18 46 36 32 60 32 Z" fill="#b97a56" ${SJ(4.5)}/>
<path d="M60 58 C50 50 34 54 31 68 C28 82 40 94 60 94 C80 94 92 82 89 68 C86 54 70 50 60 58 Z" fill="#ffe4bd"/>
<circle cx="44" cy="66" r="15" fill="#fff8ea" ${S(4)}/>
<circle cx="76" cy="66" r="15" fill="#fff8ea" ${S(4)}/>
<circle cx="46" cy="67" r="6.4" fill="${K}"/><circle cx="74" cy="67" r="6.4" fill="${K}"/>
<circle cx="44" cy="65" r="2.1" fill="#ffffff"/><circle cx="72" cy="65" r="2.1" fill="#ffffff"/>
<path d="M60 70 L54 78 Q60 85 66 78 Z" fill="${Y}" ${SJ(3.2)}/>`;
}

function frog() {
  return `
<circle cx="42" cy="42" r="16" fill="#45c46b" ${S(4.5)}/>
<circle cx="78" cy="42" r="16" fill="#45c46b" ${S(4.5)}/>
<path d="M60 46 C84 46 102 56 102 74 C102 90 84 102 60 102 C36 102 18 90 18 74 C18 56 36 46 60 46 Z" fill="#45c46b" ${SJ(4.5)}/>
<circle cx="42" cy="41" r="9.5" fill="#ffffff" ${S(3)}/>
<circle cx="78" cy="41" r="9.5" fill="#ffffff" ${S(3)}/>
<circle cx="42" cy="42" r="5" fill="${K}"/><circle cx="78" cy="42" r="5" fill="${K}"/>
<circle cx="40.4" cy="40.2" r="1.8" fill="#ffffff"/><circle cx="76.4" cy="40.2" r="1.8" fill="#ffffff"/>
<circle cx="52" cy="68" r="2" fill="${K}"/><circle cx="68" cy="68" r="2" fill="${K}"/>
<circle cx="34" cy="80" r="5.5" fill="#ff9a8a" opacity=".55"/>
<circle cx="86" cy="80" r="5.5" fill="#ff9a8a" opacity=".55"/>
<path d="M34 80 Q60 100 86 80" fill="none" ${SL(4.2)}/>
<path d="M25 56 Q27 64 32 68 M95 56 Q93 64 88 68" fill="none" stroke="#a6f0a0" stroke-width="4" stroke-linecap="round" opacity=".7"/>`;
}

function dino() {
  return `
<path d="M32 52 L24 28 Q40 30 48 42 Z" fill="${Y}" ${SJ(4.2)}/>
<path d="M46 40 L60 18 L74 40 Z" fill="${Y}" ${SJ(4.2)}/>
<path d="M72 42 Q80 30 96 28 L88 52 Z" fill="${Y}" ${SJ(4.2)}/>
<path d="M60 34 C84 34 102 46 102 68 C102 88 84 102 60 102 C36 102 18 88 18 68 C18 46 36 34 60 34 Z" fill="#3fbfa0" ${SJ(4.5)}/>
<path d="M60 58 C50 50 34 54 32 68 C30 82 41 94 60 94 C79 94 90 82 88 68 C86 54 70 50 60 58 Z" fill="#d6f7e8"/>
<circle cx="34" cy="85" r="5.5" fill="#ff9a8a" opacity=".55"/>
<circle cx="86" cy="85" r="5.5" fill="#ff9a8a" opacity=".55"/>
${eyes(45, 75, 65, 6.4)}
<circle cx="54" cy="76" r="1.8" fill="${K}"/><circle cx="66" cy="76" r="1.8" fill="${K}"/>
<path d="M47 84 Q60 93 73 84" fill="none" ${SL(3.8)}/>`;
}

function bunny() {
  return `
<path d="M38 54 Q22 38 30 10 Q50 14 54 44 Z" fill="#fffafc" ${SJ(4.5)}/>
<path d="M82 54 Q98 38 90 10 Q70 14 66 44 Z" fill="#fffafc" ${SJ(4.5)}/>
<path d="M39 44 Q29 33 33 20 Q43 24 46 42 Z" fill="#ffc3dc"/>
<path d="M81 44 Q91 33 87 20 Q77 24 74 42 Z" fill="#ffc3dc"/>
<path d="M60 36 C84 36 102 48 102 70 C102 90 84 102 60 102 C36 102 18 90 18 70 C18 48 36 36 60 36 Z" fill="#fffafc" ${SJ(4.5)}/>
<circle cx="31" cy="85" r="5.5" fill="#ffb3d1" opacity=".6"/>
<circle cx="89" cy="85" r="5.5" fill="#ffb3d1" opacity=".6"/>
${eyes(45, 75, 66, 6.4)}
<path d="M55 78 Q60 75.5 65 78 Q63 82.5 60 85 Q57 82.5 55 78 Z" fill="#ff8fb8" ${SJ(2.6)}/>
<path d="M60 85 Q60 91 50 91 M60 85 Q60 91 70 91" fill="none" ${SL(3.4)}/>
<path d="M56.4 91 h3.4 v4.6 h-3.4 z M60.4 91 h3.4 v4.6 h-3.4 z" fill="#ffffff" ${SJ(1.8)}/>`;
}

function penguin() {
  return `
<path d="M52 34 Q54 22 62 20 Q60 27 63 34" fill="#2d3f63" ${SLJ(3.6)}/>
<path d="M60 30 C82 30 100 46 100 68 C100 88 82 102 60 102 C38 102 20 88 20 68 C20 46 38 30 60 30 Z" fill="#2d3f63" ${SJ(4.5)}/>
<path d="M60 52 C50 44 33 48 31 64 C29 80 40 95 60 95 C80 95 91 80 89 64 C87 48 70 44 60 52 Z" fill="#ffffff"/>
<circle cx="33" cy="84" r="5.2" fill="#ff9a8a" opacity=".6"/>
<circle cx="87" cy="84" r="5.2" fill="#ff9a8a" opacity=".6"/>
${eyes(45, 75, 64, 6.2)}
<path d="M53 75 Q60 71.5 67 75 Q60 84 53 75 Z" fill="${Y}" ${SJ(3)}/>`;
}

/*
 * hatY: where the bottom of the hat sits (the forehead line).
 * hatS: hat scale. The frog and bunny need a smaller, higher hat.
 * eyeY / spread / eyeR: where the glasses sit.
 * cheekX / cheekY: where freckles and star cheeks sit (left side; right mirrors).
 */
const CREATURES = {
  fox: { key: 'fox', draw: fox, hatY: 40, hatS: 1, eyeY: 64, spread: 15, eyeR: 12.5, cheekX: 32, cheekY: 83 },
  robot: { key: 'robot', draw: robot, hatY: 38, hatS: 1, eyeY: 69, spread: 13, eyeR: 12, cheekX: 30, cheekY: 86 },
  cat: { key: 'cat', draw: cat, hatY: 40, hatS: 1, eyeY: 65, spread: 15, eyeR: 12.5, cheekX: 32, cheekY: 83 },
  owl: { key: 'owl', draw: owl, hatY: 36, hatS: 1, eyeY: 66, spread: 16, eyeR: 13, cheekX: 32, cheekY: 85 },
  frog: { key: 'frog', draw: frog, hatY: 28, hatS: 0.85, eyeY: 42, spread: 18, eyeR: 13, cheekX: 35, cheekY: 80 },
  dino: { key: 'dino', draw: dino, hatY: 38, hatS: 1, eyeY: 65, spread: 15, eyeR: 12.5, cheekX: 32, cheekY: 83 },
  bunny: { key: 'bunny', draw: bunny, hatY: 38, hatS: 0.92, eyeY: 66, spread: 15, eyeR: 12.5, cheekX: 31, cheekY: 84 },
  penguin: { key: 'penguin', draw: penguin, hatY: 34, hatS: 1, eyeY: 64, spread: 15, eyeR: 12.5, cheekX: 33, cheekY: 83 },
};

/* ---------------- Hats ---------------- */

/* Draw a hat with its base centre at (60, y), scaled about that point. */
function hatWrap(y, s, inner) {
  return `<g transform="translate(60 ${y}) scale(${s}) translate(-60 0)">${inner}</g>`;
}

const HAT_DRAWERS = {
  none: () => '',
  crown: (y, s) => hatWrap(y, s, `
<path d="M34 0 L34 -22 L47 -10 L60 -26 L73 -10 L86 -22 L86 0 Z" fill="${Y}" ${SLJ(4.4)}/>
<path d="M34 -6 H86" fill="none" ${SL(4)}/>
<circle cx="47" cy="-7" r="2.8" fill="#ff5470"/><circle cx="60" cy="-7" r="2.8" fill="#23c7b8"/><circle cx="73" cy="-7" r="2.8" fill="#3d8bff"/>`),
  wizard: (y, s) => hatWrap(y, s, `
<path d="M38 0 L62 -44 Q67 -55 78 -46 Q65 -28 82 0 Z" fill="${PURPLE}" ${SLJ(4.4)}/>
<ellipse cx="60" cy="0" rx="30" ry="6.5" fill="#6a4bdb" ${S(4.4)}/>
${star(65, -24, 0.75, Y, K, 2.2)}
${star(76, -38, 0.5, Y)}
<circle cx="55" cy="-30" r="2.2" fill="${Y}"/>`),
  cap: (y, s) => hatWrap(y, s, `
<path d="M29 0 C29 -22 42 -32 60 -32 C78 -32 91 -22 91 0 Z" fill="${CORAL}" ${SLJ(4.4)}/>
<path d="M60 -32 V0" fill="none" ${S(3)} opacity=".35"/>
<path d="M60 -30 Q86 -30 100 -16 Q104 -8 94 -8 Q76 -12 60 -8 Z" fill="#ff9a7a" ${SLJ(4.4)}/>
<circle cx="60" cy="-32" r="4.2" fill="${Y}" ${S(3)}/>`),
  bow: (y, s) => hatWrap(y, s, `
<path d="M60 0 C52 -16 30 -22 26 -6 C24 8 46 12 60 0 Z" fill="${PINK}" ${SLJ(4.2)}/>
<path d="M60 0 C68 -16 90 -22 94 -6 C96 8 74 12 60 0 Z" fill="${PINK}" ${SLJ(4.2)}/>
<circle cx="60" cy="0" r="7.5" fill="#ff6b9d" ${S(4)}/>`),
  headphones: (y, s) => hatWrap(y, s, `
<path d="M30 10 C26 -34 94 -34 90 10" fill="none" stroke="${K}" stroke-width="9" stroke-linecap="round"/>
<path d="M30 10 C26 -34 94 -34 90 10" fill="none" stroke="${BLUE}" stroke-width="4" stroke-linecap="round"/>
<rect x="14" y="-4" width="19" height="32" rx="9" fill="${BLUE}" ${S(4)}/>
<rect x="87" y="-4" width="19" height="32" rx="9" fill="${BLUE}" ${S(4)}/>`),
};

/* ---------------- Face extras ---------------- */

function extraMarkup(meta, extra) {
  const { eyeY, spread, eyeR, cheekX, cheekY } = meta;
  if (extra === 'glasses') {
    const left = 60 - spread;
    const right = 60 + spread;
    const armL = Math.max(5, left - eyeR - 11);
    const armR = Math.min(115, right + eyeR + 11);
    return `<g fill="rgba(255,255,255,0.22)" ${S(4.2)}>
<circle cx="${left}" cy="${eyeY}" r="${eyeR}"/>
<circle cx="${right}" cy="${eyeY}" r="${eyeR}"/>
</g>
<path d="M${(left + eyeR).toFixed(1)} ${eyeY} Q60 ${eyeY - 5} ${(right - eyeR).toFixed(1)} ${eyeY}" fill="none" ${SL(4.2)}/>
<path d="M${(left - eyeR).toFixed(1)} ${eyeY - 2} L${armL} ${eyeY - 7} M${(right + eyeR).toFixed(1)} ${eyeY - 2} L${armR} ${eyeY - 7}" fill="none" ${SL(4.2)}/>`;
  }
  if (extra === 'freckles') {
    const dots = (cx) => `<circle cx="${cx - 5}" cy="${cheekY - 3}" r="1.9" fill="${K}" opacity=".4"/><circle cx="${cx}" cy="${cheekY}" r="1.9" fill="${K}" opacity=".4"/><circle cx="${cx + 5}" cy="${cheekY - 3}" r="1.9" fill="${K}" opacity=".4"/>`;
    return dots(cheekX) + dots(120 - cheekX);
  }
  if (extra === 'stars') {
    return star(cheekX, cheekY, 0.9, Y, K, 2.4) + star(120 - cheekX, cheekY, 0.9, Y, K, 2.4);
  }
  return '';
}

/* ---------------- Public API ---------------- */

function metaFor(creature) {
  return CREATURES[creature] || CREATURES.fox;
}

/** One full character: coloured circle, buddy, hat and face extra. */
export function characterSVG(rawLook, className = '') {
  const look = sanitizeLook(rawLook);
  const meta = metaFor(look.creature);
  const body = BODY_COLORS[look.colour] || BODY_COLORS.coral;
  const hat = (HAT_DRAWERS[look.hat] || HAT_DRAWERS.none)(meta.hatY, meta.hatS);
  return `<svg class="art art-character art-character--${meta.key}${className ? ` ${className}` : ''}" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
<circle cx="60" cy="60" r="55" fill="${body}" ${S(5)}/>
<path d="M21 40 Q32 19 56 13" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round" opacity=".4"/>
${meta.draw()}
${hat}
${extraMarkup(meta, look.extra)}
</svg>`;
}

/** Just the buddy face on a clear background (for the buddy picker tiles). */
export function characterHead(creature, className = '') {
  const meta = metaFor(creature);
  return `<svg class="art art-character-head art-character--${meta.key}${className ? ` ${className}` : ''}" viewBox="10 8 100 100" aria-hidden="true" focusable="false">
${meta.draw()}
</svg>`;
}

export const Character = {
  svg: characterSVG,
  head: characterHead,
};
