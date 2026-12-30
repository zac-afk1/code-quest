/**
 * Code Quest — Game Maker art (all drawn with inline SVG, no image files).
 * Owns: four heroes, three backgrounds and three falling things.
 * Pure functions and data only: no state, no DOM queries.
 */

const INK = '#22304f';

/* ------------------------------------------------------------------ */
/* Hero drawings (viewBox 0 0 100 100)                                 */
/* ------------------------------------------------------------------ */

function catArt() {
  return `
    <ellipse cx="50" cy="93" rx="28" ry="5" fill="${INK}" opacity=".13"/>
    <path d="M74 78 Q92 72 88 52" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>
    <path d="M74 78 Q92 72 88 52" fill="none" stroke="#ffb35c" stroke-width="5" stroke-linecap="round"/>
    <path d="M22 44 L18 14 L42 30 Z" fill="#ffb35c" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M78 44 L82 14 L58 30 Z" fill="#ffb35c" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M26 37 L24 22 L37 30 Z" fill="#ffd0b8"/>
    <path d="M74 37 L76 22 L63 30 Z" fill="#ffd0b8"/>
    <ellipse cx="50" cy="58" rx="34" ry="30" fill="#ffb35c" stroke="${INK}" stroke-width="5"/>
    <ellipse cx="50" cy="68" rx="18" ry="13" fill="#fff4dd"/>
    <circle cx="37" cy="54" r="4.6" fill="${INK}"/>
    <circle cx="63" cy="54" r="4.6" fill="${INK}"/>
    <circle cx="38.5" cy="52.5" r="1.6" fill="#ffffff"/>
    <circle cx="64.5" cy="52.5" r="1.6" fill="#ffffff"/>
    <path d="M46 64 Q50 61.5 54 64 Q52.5 69 50 71 Q47.5 69 46 64 Z" fill="#ff8fb8" stroke="${INK}" stroke-width="2"/>
    <path d="M50 71 Q50 75 44 75 M50 71 Q50 75 56 75" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
    <path d="M22 62 L8 59 M22 68 L9 70 M78 62 L92 59 M78 68 L91 70" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
    <ellipse cx="34" cy="89" rx="11" ry="6" fill="#fff4dd" stroke="${INK}" stroke-width="4"/>
    <ellipse cx="66" cy="89" rx="11" ry="6" fill="#fff4dd" stroke="${INK}" stroke-width="4"/>`;
}

function foxHeroArt() {
  return `
    <ellipse cx="50" cy="93" rx="28" ry="5" fill="${INK}" opacity=".13"/>
    <path d="M28 76 Q10 68 14 46" fill="none" stroke="${INK}" stroke-width="12" stroke-linecap="round"/>
    <path d="M28 76 Q10 68 14 46" fill="none" stroke="#ff8a3d" stroke-width="7" stroke-linecap="round"/>
    <path d="M22 44 L16 14 L40 28 Z" fill="#ff8a3d" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M78 44 L84 14 L60 28 Z" fill="#ff8a3d" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M25 36 L23 22 L36 29 Z" fill="#ffd0b8"/>
    <path d="M75 36 L77 22 L64 29 Z" fill="#ffd0b8"/>
    <path d="M50 28 C68 28 84 36 84 54 C84 72 68 86 50 86 C32 86 16 72 16 54 C16 36 32 28 50 28 Z" fill="#ff8a3d" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M50 52 C42 44 28 44 20 54 C13 64 18 78 34 82 C42 84 47 81 50 78 C53 81 58 84 66 82 C82 78 87 64 80 54 C72 44 58 44 50 52 Z" fill="#fff4dd"/>
    <circle cx="35" cy="54" r="4.6" fill="${INK}"/>
    <circle cx="65" cy="54" r="4.6" fill="${INK}"/>
    <circle cx="36.5" cy="52.5" r="1.6" fill="#ffffff"/>
    <circle cx="66.5" cy="52.5" r="1.6" fill="#ffffff"/>
    <path d="M45 64 Q50 61 55 64 Q53.5 70 50 72 Q46.5 70 45 64 Z" fill="${INK}"/>
    <path d="M50 72 Q50 77 43 77 M50 72 Q50 77 57 77" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
    <circle cx="28" cy="69" r="5" fill="#ff9a8a" opacity=".6"/>
    <circle cx="72" cy="69" r="5" fill="#ff9a8a" opacity=".6"/>`;
}

function frogArt() {
  return `
    <ellipse cx="50" cy="93" rx="28" ry="5" fill="${INK}" opacity=".13"/>
    <circle cx="30" cy="32" r="15" fill="#58c95f" stroke="${INK}" stroke-width="5"/>
    <circle cx="70" cy="32" r="15" fill="#58c95f" stroke="${INK}" stroke-width="5"/>
    <circle cx="30" cy="32" r="8" fill="#ffffff" stroke="${INK}" stroke-width="3"/>
    <circle cx="70" cy="32" r="8" fill="#ffffff" stroke="${INK}" stroke-width="3"/>
    <circle cx="32" cy="33" r="4" fill="${INK}"/>
    <circle cx="68" cy="33" r="4" fill="${INK}"/>
    <circle cx="33.4" cy="31.6" r="1.4" fill="#ffffff"/>
    <circle cx="69.4" cy="31.6" r="1.4" fill="#ffffff"/>
    <ellipse cx="50" cy="63" rx="36" ry="29" fill="#58c95f" stroke="${INK}" stroke-width="5"/>
    <ellipse cx="50" cy="73" rx="20" ry="15" fill="#d6f8c9"/>
    <circle cx="32" cy="68" r="5.5" fill="#ff9a8a" opacity=".6"/>
    <circle cx="68" cy="68" r="5.5" fill="#ff9a8a" opacity=".6"/>
    <path d="M30 66 Q50 86 70 66" fill="none" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>
    <circle cx="27" cy="89" r="8" fill="#58c95f" stroke="${INK}" stroke-width="4"/>
    <circle cx="73" cy="89" r="8" fill="#58c95f" stroke="${INK}" stroke-width="4"/>`;
}

function bunnyArt() {
  return `
    <ellipse cx="50" cy="93" rx="28" ry="5" fill="${INK}" opacity=".13"/>
    <ellipse cx="34" cy="24" rx="10" ry="22" fill="#eef0ff" stroke="${INK}" stroke-width="5"/>
    <ellipse cx="66" cy="24" rx="10" ry="22" fill="#eef0ff" stroke="${INK}" stroke-width="5"/>
    <ellipse cx="34" cy="25" rx="4.5" ry="14" fill="#ffb8d0"/>
    <ellipse cx="66" cy="25" rx="4.5" ry="14" fill="#ffb8d0"/>
    <ellipse cx="50" cy="64" rx="34" ry="28" fill="#eef0ff" stroke="${INK}" stroke-width="5"/>
    <circle cx="37" cy="58" r="4.6" fill="${INK}"/>
    <circle cx="63" cy="58" r="4.6" fill="${INK}"/>
    <circle cx="38.5" cy="56.5" r="1.6" fill="#ffffff"/>
    <circle cx="64.5" cy="56.5" r="1.6" fill="#ffffff"/>
    <path d="M46 67 Q50 64.5 54 67 Q52.5 72 50 74 Q47.5 72 46 67 Z" fill="#ff8fb8" stroke="${INK}" stroke-width="2"/>
    <path d="M50 74 Q50 79 44 79 M50 74 Q50 79 56 79" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
    <circle cx="28" cy="70" r="5.5" fill="#ff9a8a" opacity=".6"/>
    <circle cx="72" cy="70" r="5.5" fill="#ff9a8a" opacity=".6"/>
    <ellipse cx="34" cy="89" rx="11" ry="6" fill="#eef0ff" stroke="${INK}" stroke-width="4"/>
    <ellipse cx="66" cy="89" rx="11" ry="6" fill="#eef0ff" stroke="${INK}" stroke-width="4"/>`;
}

/* ------------------------------------------------------------------ */
/* Falling thing drawings (viewBox 0 0 60 60)                          */
/* ------------------------------------------------------------------ */

function appleArt() {
  return `
    <path d="M30 15 C11 7 3 26 10 42 C16 54 26 56 30 52 C34 56 44 54 50 42 C57 26 49 7 30 15 Z" fill="#ff5a4a" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M30 15 Q30 7 34 2" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
    <path d="M33 9 Q42 3 50 9 Q42 15 33 9 Z" fill="#58c95f" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <ellipse cx="20" cy="27" rx="5" ry="8" fill="#ffffff" opacity=".45" transform="rotate(-25 20 27)"/>`;
}

function starArt() {
  return `
    <path d="M30 4 L37.6 19.8 L55 22.2 L42.4 34.4 L45.4 51.7 L30 43.4 L14.6 51.7 L17.6 34.4 L5 22.2 L22.4 19.8 Z" fill="#ffd447" stroke="${INK}" stroke-width="4.2" stroke-linejoin="round"/>
    <circle cx="24" cy="29" r="2.3" fill="${INK}"/>
    <circle cx="36" cy="29" r="2.3" fill="${INK}"/>
    <path d="M25.5 36 Q30 40.5 34.5 36" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`;
}

function bugArt() {
  return `
    <path d="M23 10 L17 4 M37 10 L43 4" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
    <ellipse cx="30" cy="37" rx="22" ry="20" fill="#ff5a4a" stroke="${INK}" stroke-width="4"/>
    <path d="M30 17 V57" stroke="${INK}" stroke-width="3.4"/>
    <circle cx="18" cy="33" r="4.5" fill="${INK}"/>
    <circle cx="42" cy="33" r="4.5" fill="${INK}"/>
    <circle cx="20" cy="46" r="4" fill="${INK}"/>
    <circle cx="40" cy="46" r="4" fill="${INK}"/>
    <circle cx="30" cy="15" r="9" fill="${INK}"/>
    <circle cx="26.5" cy="13.5" r="2" fill="#ffffff"/>
    <circle cx="33.5" cy="13.5" r="2" fill="#ffffff"/>`;
}

/* ------------------------------------------------------------------ */
/* Scene drawings (viewBox 0 0 400 300)                                */
/* ------------------------------------------------------------------ */

function meadowArt() {
  return `
    <rect width="400" height="300" fill="#bfe9ff"/>
    <circle cx="332" cy="58" r="34" fill="#ffe36e" stroke="${INK}" stroke-width="5"/>
    <g fill="#ffffff" opacity=".92">
      <ellipse cx="78" cy="60" rx="34" ry="16"/>
      <ellipse cx="108" cy="51" rx="24" ry="14"/>
      <ellipse cx="56" cy="52" rx="20" ry="12"/>
    </g>
    <path d="M0 206 C70 156 150 172 222 202 C292 230 342 184 400 194 L400 300 L0 300 Z" fill="#8fe0a6"/>
    <path d="M0 244 C90 212 180 230 260 248 C320 262 360 242 400 246 L400 300 L0 300 Z" fill="#58c95f"/>
    <circle cx="62" cy="268" r="6" fill="#ff8fb8"/><circle cx="62" cy="268" r="2.4" fill="#ffe36e"/>
    <circle cx="338" cy="274" r="6" fill="#ffffff"/><circle cx="338" cy="274" r="2.4" fill="#ffd447"/>
    <circle cx="198" cy="280" r="5" fill="#ffd447"/><circle cx="198" cy="280" r="2" fill="#ffffff"/>`;
}

function nightArt() {
  const stars = [
    [40, 40, 3.4], [92, 84, 2.6], [150, 36, 3], [212, 72, 2.4], [264, 34, 2.8],
    [372, 118, 2.6], [60, 130, 2.4], [182, 122, 2.8], [356, 30, 3.2], [118, 150, 2.2],
  ].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff7c8"/>`).join('');
  return `
    <rect width="400" height="300" fill="#1b2450"/>
    ${stars}
    <circle cx="320" cy="66" r="34" fill="#ffe9a8" stroke="${INK}" stroke-width="5"/>
    <circle cx="306" cy="56" r="28" fill="#1b2450"/>
    <path d="M0 220 C80 180 160 190 240 220 C310 246 350 210 400 216 L400 300 L0 300 Z" fill="#2a3a78"/>
    <path d="M0 256 C100 230 200 244 400 258 L400 300 L0 300 Z" fill="#1c2a5e"/>`;
}

function beachArt() {
  return `
    <rect width="400" height="300" fill="#cfeeff"/>
    <circle cx="326" cy="56" r="30" fill="#ffe36e" stroke="${INK}" stroke-width="5"/>
    <g fill="#ffffff" opacity=".9">
      <ellipse cx="86" cy="52" rx="32" ry="15"/>
      <ellipse cx="114" cy="44" rx="22" ry="13"/>
    </g>
    <rect y="146" width="400" height="82" fill="#5fc7e8"/>
    <path d="M0 162 Q20 154 40 162 T80 162 T120 162 T160 162 T200 162 T240 162 T280 162 T320 162 T360 162 T400 162" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round" opacity=".8"/>
    <path d="M0 204 C70 188 150 194 230 210 C310 226 360 206 400 208 L400 300 L0 300 Z" fill="#ffe2a8"/>
    <path d="M0 218 C70 202 150 208 230 224 C310 240 360 220 400 222" fill="none" stroke="#f3c97a" stroke-width="6" stroke-linecap="round"/>
    <circle cx="74" cy="268" r="11" fill="#ffb8a0" stroke="${INK}" stroke-width="4"/>
    <path d="M64 266 Q74 274 84 266" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
    <circle cx="322" cy="262" r="8" fill="#ff8fb8" stroke="${INK}" stroke-width="3.5"/>
    <circle cx="322" cy="262" r="2.6" fill="#ffe36e"/>`;
}

/* ------------------------------------------------------------------ */
/* Data                                                                */
/* ------------------------------------------------------------------ */

const HEROES = {
  cat: { name: 'Cat', art: catArt },
  fox: { name: 'Fox', art: foxHeroArt },
  frog: { name: 'Frog', art: frogArt },
  bunny: { name: 'Bunny', art: bunnyArt },
};
const HERO_ORDER = ['cat', 'fox', 'frog', 'bunny'];

const SCENES = {
  meadow: { name: 'Meadow', art: meadowArt },
  night: { name: 'Night sky', art: nightArt },
  beach: { name: 'Beach', art: beachArt },
};
const SCENE_ORDER = ['meadow', 'night', 'beach'];

const FALLINGS = {
  apple: { name: 'Apples', one: 'apple', art: appleArt },
  star: { name: 'Stars', one: 'star', art: starArt },
  bug: { name: 'Bugs', one: 'bug', art: bugArt },
};
const FALLING_ORDER = ['apple', 'star', 'bug'];

export { HEROES, HERO_ORDER, SCENES, SCENE_ORDER, FALLINGS, FALLING_ORDER };
