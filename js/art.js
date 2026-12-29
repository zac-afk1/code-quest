/**
 * Code Quest — all art drawn in code (inline SVG, no image files).
 * Owns: Bit the mascot fox, Pip and Dot avatars, Bolt the robot,
 * UI icons, lesson scenes, and sky/hill scenery.
 * Pure functions only: no state, no DOM queries.
 */

const INK = '#22304f';
const FOX = '#ff8a3d';
const FOX_LIGHT = '#ffb35c';
const CREAM = '#fff4dd';
const TEAL = '#23c7b8';
const TEAL_LIGHT = '#8ff3ea';
const YELLOW = '#ffd447';
const CORAL = '#ff7a59';
const PURPLE = '#8467ff';
const BLUE = '#3d8bff';
const PINK = '#ff8fb8';
const GREEN = '#2fbf7a';
const FONT_ROUND = 'Arial Rounded MT Bold, Trebuchet MS, ui-rounded, sans-serif';
const FONT_MONO = 'ui-monospace, Menlo, Consolas, monospace';

/* ------------------------------------------------------------------ */
/* Icons (24 x 24, drawn with currentColor)                            */
/* ------------------------------------------------------------------ */

const ICONS = {
  star: '<path d="M12 3.4l2.7 5.4 6 .9-4.3 4.2 1 6-5.4-2.8-5.4 2.8 1-6L3.3 9.7l6-.9z" fill="currentColor" stroke="currentColor" stroke-width="1.8"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10.2" rx="3.2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/><circle cx="12" cy="15.4" r="1.3" fill="currentColor" stroke="none"/><path d="M12 16.6v1.6"/>',
  'arrow-left': '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  'arrow-right': '<path d="M5 12h14M13 6l6 6-6 6"/>',
  'chevron-left': '<path d="M15 5l-7 7 7 7"/>',
  'chevron-right': '<path d="M9 5l7 7-7 7"/>',
  play: '<path d="M8 5.4l11 6.6-11 6.6z" fill="currentColor" stroke="currentColor" stroke-linejoin="round"/>',
  speaker: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15 9.2a4 4 0 0 1 0 5.6"/><path d="M17.5 6.8a7.5 7.5 0 0 1 0 10.4"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  reset: '<path d="M4.5 12a7.5 7.5 0 1 0 2.3-5.4"/><path d="M4 4v4.5h4.5"/>',
  trash: '<path d="M5 7h14M10 7V4.5h4V7M7 7l1 12h8l1-12M10 10.5v5M14 10.5v5"/>',
  compass: '<circle cx="12" cy="12" r="8.5"/><path d="M15.5 8.5l-2.2 4.8-4.8 2.2 2.2-4.8z" fill="currentColor"/>',
  bolt: '<path d="M13 2.8L5.5 13h5.2l-1 8.2L18.5 10h-5.4z" fill="currentColor" stroke="currentColor" stroke-linejoin="round"/>',
  bulb: '<path d="M9 18h6M10 21h4M12 3a6.5 6.5 0 0 0-4 11.7c.7.5 1 1.3 1 2.3h6c0-1 .3-1.8 1-2.3A6.5 6.5 0 0 0 12 3z"/>',
  wrench: '<path d="M14.7 6.3a4.5 4.5 0 0 0-6 6L4 17l3 3 4.7-4.7a4.5 4.5 0 0 0 6-6l-3 3-3-3z"/>',
  sparkles: '<path d="M10.5 3l1.7 4.7 4.8 1.7-4.8 1.7-1.7 4.7-1.7-4.7L4 9.4l4.8-1.7z" fill="currentColor" stroke="none"/><path d="M18.3 13.6l.9 2.3 2.3.9-2.3.9-.9 2.3-.9-2.3-2.3-.9 2.3-.9z" fill="currentColor" stroke="none"/>',
  flag: '<path d="M6 21V4M6 5h11l-2 3.5L17 12H6"/>',
  question: '<path d="M8.5 9a3.5 3.5 0 1 1 5.3 3c-1.2.8-1.8 1.4-1.8 3"/><circle cx="12" cy="18.5" r="1.2" fill="currentColor" stroke="none"/>',
  box: '<path d="M4 8l8-4 8 4v9l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v9"/>',
  move: '<path d="M4 12h14M12 6l6 6-6 6"/><path d="M4 7v10" opacity=".45"/>',
  'turn-left': '<path d="M17 19v-5a5 5 0 0 0-5-5H5"/><path d="M9 5L5 9l4 4"/>',
  'turn-right': '<path d="M7 19v-5a5 5 0 0 1 5-5h7"/><path d="M15 5l4 4-4 4"/>',
  repeat: '<path d="M4 11a6 6 0 0 1 6-6h8"/><path d="M15 2l3 3-3 3"/><path d="M20 13a6 6 0 0 1-6 6H6"/><path d="M9 22l-3-3 3-3"/>',
  list: '<path d="M8.5 6.5h11M8.5 12h11M8.5 17.5h11"/><circle cx="4.5" cy="6.5" r="1.4" fill="currentColor" stroke="none"/><circle cx="4.5" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="4.5" cy="17.5" r="1.4" fill="currentColor" stroke="none"/>',
  food: '<path d="M4 10a8 5.2 0 0 1 16 0z" fill="currentColor" opacity=".18"/><path d="M4 10a8 5.2 0 0 1 16 0M4 13.5h16M5 17h14"/>',
  music: '<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.6"/><circle cx="16.5" cy="16" r="2.6"/>',
  shuffle: '<path d="M4 7h3c5 0 5 10 10 10h3M4 17h3c1.6 0 2.7-1 3.6-2.3M14.4 9.3C15.3 8 16.4 7 18 7h2"/><path d="M18 4l3 3-3 3M18 14l3 3-3 3"/>',
  back: '<path d="M11 6l-6 6 6 6M19 6l-6 6 6 6"/>',
  target: '<circle cx="12" cy="12" r="8.2"/><circle cx="12" cy="12" r="4.2"/><circle cx="12" cy="12" r="1.1" fill="currentColor" stroke="none"/>',
  users: '<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c.4-3 2.5-5 5.5-5s5.1 2 5.5 5"/><circle cx="17" cy="9" r="2.5"/><path d="M16.5 14.2c2.3.2 3.8 1.8 4.2 4.3"/>',
  settings: '<path d="M5 7h14M5 12h14M5 17h14"/><circle cx="9" cy="7" r="2.4" fill="currentColor" stroke="none"/><circle cx="15" cy="12" r="2.4" fill="currentColor" stroke="none"/><circle cx="8" cy="17" r="2.4" fill="currentColor" stroke="none"/>',
  gamepad: '<path d="M7 8h10a4 4 0 0 1 3.8 5.2l-1 3a2.3 2.3 0 0 1-4 .7L14.5 15h-5l-1.3 1.9a2.3 2.3 0 0 1-4-.7l-1-3A4 4 0 0 1 7 8z"/><path d="M7.5 11v3M6 12.5h3"/><circle cx="15.5" cy="11.8" r=".9" fill="currentColor" stroke="none"/><circle cx="17.3" cy="13.4" r=".9" fill="currentColor" stroke="none"/>',
  phone: '<rect x="7" y="2.8" width="10" height="18.4" rx="2.6"/><path d="M10.5 18h3"/>',
  robot: '<rect x="5" y="8" width="14" height="11" rx="3.5"/><path d="M12 8V4.5"/><circle cx="12" cy="3.5" r="1.3" fill="currentColor" stroke="none"/><circle cx="9.3" cy="13" r="1.2" fill="currentColor" stroke="none"/><circle cx="14.7" cy="13" r="1.2" fill="currentColor" stroke="none"/><path d="M2.8 12v3M21.2 12v3M9.5 16.5h5"/>',
  code: '<path d="M8.5 7L3.5 12l5 5M15.5 7l5 5-5 5M13.5 4.5l-3 15"/>',
  map: '<path d="M3.5 6.5l5.5-2 6 2 5.5-2v13l-5.5 2-6-2-5.5 2zM9 4.5v13M15 6.5v13"/>',
  home: '<path d="M4 11l8-7 8 7v8.5a1 1 0 0 1-1 1h-4.5v-5.5h-5V20.5H5a1 1 0 0 1-1-1z"/>',
  heart: '<path d="M12 20s-7.5-4.5-7.5-10A4.2 4.2 0 0 1 12 7.6 4.2 4.2 0 0 1 19.5 10c0 5.5-7.5 10-7.5 10z"/>',
};

function icon(name, className = '') {
  const body = ICONS[name] || ICONS.star;
  return `<svg class="icon ${className}" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
}

/* ------------------------------------------------------------------ */
/* Shared shapes                                                       */
/* ------------------------------------------------------------------ */

function sparkle(x, y, scale = 1, color = YELLOW, className = '') {
  return `<path class="${className}" d="M0 -10 Q2.2 -2.2 10 0 Q2.2 2.2 0 10 Q-2.2 2.2 -10 0 Q-2.2 -2.2 0 -10 Z" transform="translate(${x} ${y}) scale(${scale})" fill="${color}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
}

function cloudSVG(className) {
  return `<svg class="sky-cloud ${className}" viewBox="0 0 180 76" aria-hidden="true" focusable="false">
    <path d="M30 62 C12 62 4 48 14 36 C10 20 28 10 44 18 C52 3 78 0 92 14 C108 6 128 12 132 26 C152 22 170 34 166 50 C164 58 156 62 148 62 Z" fill="#ffffff" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M42 62 C72 67 120 67 148 60" fill="none" stroke="#c9ecff" stroke-width="5" stroke-linecap="round"/>
  </svg>`;
}

function sunSVG(className = '') {
  return `<svg class="sky-sun ${className}" viewBox="0 0 130 130" aria-hidden="true" focusable="false">
    <g class="sun-rays" stroke="#ffd447" stroke-width="7" stroke-linecap="round" fill="none">
      <line x1="65" y1="8" x2="65" y2="20"/>
      <line x1="65" y1="110" x2="65" y2="122"/>
      <line x1="8" y1="65" x2="20" y2="65"/>
      <line x1="110" y1="65" x2="122" y2="65"/>
      <line x1="25" y1="25" x2="33.5" y2="33.5"/>
      <line x1="105" y1="25" x2="96.5" y2="33.5"/>
      <line x1="25" y1="105" x2="33.5" y2="96.5"/>
      <line x1="105" y1="105" x2="96.5" y2="96.5"/>
    </g>
    <circle cx="65" cy="65" r="39" fill="#ffe36e" stroke="${INK}" stroke-width="5"/>
    <path d="M49 61 Q53.5 55.5 58 61 M72 61 Q76.5 55.5 81 61" fill="none" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M54 74 Q65 84 76 74" fill="none" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>
    <circle cx="45" cy="70" r="4.5" fill="#ff8a70" opacity=".55"/>
    <circle cx="85" cy="70" r="4.5" fill="#ff8a70" opacity=".55"/>
  </svg>`;
}

/* ------------------------------------------------------------------ */
/* Bit the fox                                                         */
/* ------------------------------------------------------------------ */

function foxFigure() {
  return `
    <ellipse cx="122" cy="220" rx="64" ry="10" fill="${INK}" opacity=".13"/>
    <g class="fox-tail">
      <path d="M150 176 C196 190 224 158 220 120 C217 96 198 82 180 94 C198 104 200 134 180 150 C168 160 156 168 150 176 Z" fill="${FOX}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M180 94 C196 83 217 96 220 120 C221 126 221 131 220 135 C208 128 198 122 187 122 C183 112 180 103 180 94 Z" fill="${CREAM}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    </g>
    <g class="fox-paw">
      <path d="M84 164 Q54 148 34 104" fill="none" stroke="${INK}" stroke-width="17" stroke-linecap="round"/>
      <path d="M84 164 Q54 148 34 104" fill="none" stroke="${FOX_LIGHT}" stroke-width="8" stroke-linecap="round"/>
      <circle cx="31" cy="92" r="15" fill="${FOX}" stroke="${INK}" stroke-width="5"/>
      <path d="M23 86 Q27 93 24 101 M34 83 Q38 91 35 99" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" opacity=".4"/>
    </g>
    <path d="M120 130 C96 130 76 150 74 180 C72 204 93 218 120 218 C147 218 168 204 166 180 C164 150 144 130 120 130 Z" fill="${FOX}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M120 148 C105 148 95 164 95 186 C95 203 106 212 120 212 C134 212 145 203 145 186 C145 164 135 148 120 148 Z" fill="${CREAM}"/>
    <g>
      <path d="M160 166 Q178 172 174 190" fill="none" stroke="${INK}" stroke-width="15" stroke-linecap="round"/>
      <path d="M160 166 Q178 172 174 190" fill="none" stroke="${FOX_LIGHT}" stroke-width="7" stroke-linecap="round"/>
      <circle cx="172" cy="194" r="11" fill="${FOX}" stroke="${INK}" stroke-width="4.5"/>
    </g>
    <g>
      <path d="M48 86 Q38 46 56 24 Q78 28 98 54 Z" fill="${FOX}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M192 86 Q202 46 184 24 Q162 28 142 54 Z" fill="${FOX}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M60 70 L62 42 L82 58 Z" fill="#ffd0b8"/>
      <path d="M180 70 L178 42 L158 58 Z" fill="#ffd0b8"/>
    </g>
    <path d="M55 108 L34 116 L57 130 Z" fill="${FOX}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M185 108 L206 116 L183 130 Z" fill="${FOX}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M120 48 C152 48 184 62 192 94 C197 116 189 136 171 148 C154 159 135 161 120 154 C105 161 86 159 69 148 C51 136 43 116 48 94 C56 62 88 48 120 48 Z" fill="${FOX}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M112 49 Q105 36 114 28 Q116 38 122 40 Q124 30 133 26 Q134 39 128 49 Z" fill="${FOX}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M120 102 C108 90 85 90 69 105 C54 120 59 139 79 147 C94 153 109 153 120 150 C131 153 146 153 161 147 C181 139 186 120 171 105 C155 90 132 90 120 102 Z" fill="${CREAM}"/>
    <circle cx="78" cy="126" r="8" fill="#ff9a8a" opacity=".55"/>
    <circle cx="162" cy="126" r="8" fill="#ff9a8a" opacity=".55"/>
    <circle cx="92" cy="86" r="9" fill="${INK}"/>
    <circle cx="148" cy="86" r="9" fill="${INK}"/>
    <circle cx="89" cy="83" r="3.2" fill="#ffffff"/>
    <circle cx="145" cy="83" r="3.2" fill="#ffffff"/>
    <circle cx="95" cy="89" r="1.4" fill="#ffffff" opacity=".7"/>
    <circle cx="151" cy="89" r="1.4" fill="#ffffff" opacity=".7"/>
    <path d="M112.5 111 Q120 106.5 127.5 111 Q126 120 120 124 Q114 120 112.5 111 Z" fill="${INK}"/>
    <ellipse cx="117.5" cy="112" rx="2.2" ry="1.1" fill="#ffffff" opacity=".45"/>
    <path d="M120 124 Q120 134 107 134 M120 124 Q120 134 133 134" fill="none" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M76 150 Q120 172 164 150 L168 164 Q120 190 72 164 Z" fill="${TEAL}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M80 160 Q62 164 48 156 Q44 170 56 182 Q76 180 92 170 Z" fill="${TEAL}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M58 161 L63 174" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity=".7"/>
    <circle cx="86" cy="168" r="9" fill="${TEAL}" stroke="${INK}" stroke-width="4.5"/>
  `;
}

function mascot({ className = '', wave = true } = {}) {
  return `<svg class="art art-mascot ${wave ? '' : 'art-mascot--still'} ${className}" viewBox="0 0 240 240" aria-hidden="true" focusable="false">${foxFigure()}</svg>`;
}

function avatarFox(className = '') {
  return `<svg class="art art-avatar art-avatar--fox ${className}" viewBox="0 0 96 96" aria-hidden="true" focusable="false">
    <circle cx="48" cy="48" r="44" fill="#ffe08a" stroke="${INK}" stroke-width="4.5"/>
    <path d="M17 46 Q15 23 28 16 Q42 20 48 36 Z" fill="${FOX}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M79 46 Q81 23 68 16 Q54 20 48 36 Z" fill="${FOX}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M25 38 Q24 26 30 22 Q38 25 42 34 Z" fill="#ffd0b8"/>
    <path d="M71 38 Q72 26 66 22 Q58 25 54 34 Z" fill="#ffd0b8"/>
    <path d="M48 28 C65 28 82 37 82 54 C82 70 68 83 48 83 C28 83 14 70 14 54 C14 37 31 28 48 28 Z" fill="${FOX}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M48 48 C42 42 31 42 24 50 C17 59 20 71 31 76 C39 79 45 78 48 76 C51 78 57 79 65 76 C76 71 79 59 72 50 C65 42 54 42 48 48 Z" fill="${CREAM}"/>
    <circle cx="28" cy="63" r="4.5" fill="#ff9a8a" opacity=".55"/>
    <circle cx="68" cy="63" r="4.5" fill="#ff9a8a" opacity=".55"/>
    <circle cx="33" cy="49" r="5.4" fill="${INK}"/>
    <circle cx="63" cy="49" r="5.4" fill="${INK}"/>
    <circle cx="31" cy="47" r="1.9" fill="#ffffff"/>
    <circle cx="61" cy="47" r="1.9" fill="#ffffff"/>
    <path d="M43.5 58 Q48 55.5 52.5 58 Q51.5 63 48 65.5 Q44.5 63 43.5 58 Z" fill="${INK}"/>
    <path d="M48 65.5 Q48 70 41 70 M48 65.5 Q48 70 55 70" fill="none" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/>
  </svg>`;
}

function avatarRobot(className = '') {
  return `<svg class="art art-avatar art-avatar--robot ${className}" viewBox="0 0 96 96" aria-hidden="true" focusable="false">
    <circle cx="48" cy="48" r="44" fill="#a9eef9" stroke="${INK}" stroke-width="4.5"/>
    <line x1="48" y1="25" x2="48" y2="12" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>
    <circle cx="48" cy="10.5" r="5.5" fill="${YELLOW}" stroke="${INK}" stroke-width="3.5"/>
    <rect x="6" y="39" width="10" height="18" rx="5" fill="${YELLOW}" stroke="${INK}" stroke-width="4"/>
    <rect x="80" y="39" width="10" height="18" rx="5" fill="${YELLOW}" stroke="${INK}" stroke-width="4"/>
    <rect x="17" y="24" width="62" height="52" rx="19" fill="#2fc7c0" stroke="${INK}" stroke-width="4.5"/>
    <path d="M26 32 Q38 28 50 29" fill="none" stroke="${TEAL_LIGHT}" stroke-width="4" stroke-linecap="round"/>
    <rect x="25" y="37" width="46" height="26" rx="11" fill="${INK}"/>
    <circle cx="39" cy="49" r="5.5" fill="#aefcf2"/>
    <circle cx="57" cy="49" r="5.5" fill="#aefcf2"/>
    <circle cx="37.3" cy="47.3" r="1.7" fill="#ffffff"/>
    <circle cx="55.3" cy="47.3" r="1.7" fill="#ffffff"/>
    <path d="M43 56 Q48 60 53 56" fill="none" stroke="#aefcf2" stroke-width="2.6" stroke-linecap="round"/>
    <rect x="30" y="78" width="36" height="11" rx="5.5" fill="${FOX}" stroke="${INK}" stroke-width="4"/>
  </svg>`;
}

/* ------------------------------------------------------------------ */
/* Bolt the playground robot (faces right/east at rotation 0)          */
/* ------------------------------------------------------------------ */

function bolt(className = '') {
  return `<svg class="art art-bolt ${className}" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
    <g stroke="${INK}" stroke-width="4.2" stroke-linejoin="round" stroke-linecap="round">
      <rect x="26" y="13" width="42" height="12" rx="6" fill="${YELLOW}"/>
      <rect x="26" y="75" width="42" height="12" rx="6" fill="${YELLOW}"/>
      <path d="M35 19h4M45 19h4M55 19h4M35 81h4M45 81h4M55 81h4" fill="none" stroke-width="2.5" opacity=".5"/>
      <rect x="14" y="25" width="62" height="50" rx="19" fill="#2fc7c0"/>
      <circle cx="28" cy="31" r="6" fill="${FOX}"/>
      <circle cx="28" cy="69" r="6" fill="${FOX}"/>
      <path d="M25 36 Q38 32 52 33" fill="none" stroke="${TEAL_LIGHT}" stroke-width="4"/>
      <circle cx="25" cy="50" r="4" fill="${CREAM}" opacity=".85" stroke="none"/>
      <rect x="72" y="36" width="14" height="28" rx="6" fill="${FOX}"/>
      <rect x="35" y="33" width="34" height="34" rx="13" fill="${INK}"/>
      <circle cx="46" cy="48" r="5.2" fill="#aefcf2" stroke="none"/>
      <circle cx="58" cy="48" r="5.2" fill="#aefcf2" stroke="none"/>
      <circle cx="44" cy="46" r="1.5" fill="#ffffff" stroke="none"/>
      <circle cx="56" cy="46" r="1.5" fill="#ffffff" stroke="none"/>
      <path d="M48 57 Q52 60.5 56 57" fill="none" stroke="#aefcf2" stroke-width="2.6"/>
    </g>
  </svg>`;
}

/* ------------------------------------------------------------------ */
/* Scenes for lesson teaching steps (360 x 190)                        */
/* ------------------------------------------------------------------ */

function sceneCodeBubble() {
  return `<svg class="art art-scene art-scene--code-bubble" viewBox="0 0 360 190" aria-hidden="true" focusable="false">
    <rect width="360" height="190" fill="#c9efff"/>
    <circle cx="326" cy="26" r="46" fill="#ffe36e" opacity=".55"/>
    <circle cx="38" cy="172" r="62" fill="#a9e4ff" opacity=".7"/>
    <path d="M222 26 C224 18 238 17 241 24 C247 16 260 19 259 27 C266 26 271 32 266 36 L224 36 C218 36 217 28 222 26 Z" fill="#ffffff" opacity=".8"/>
    ${sparkle(14, 24, 0.8, '#ffffff')}
    ${sparkle(342, 148, 0.75, YELLOW)}
    <g class="scene-code-window">
      <rect x="18" y="28" width="196" height="126" rx="18" fill="#ffffff" stroke="${INK}" stroke-width="5"/>
      <path d="M22 58 H210" fill="none" stroke="${INK}" stroke-width="4"/>
      <circle cx="37" cy="43" r="5" fill="${CORAL}" stroke="${INK}" stroke-width="2.5"/>
      <circle cx="53" cy="43" r="5" fill="${YELLOW}" stroke="${INK}" stroke-width="2.5"/>
      <circle cx="69" cy="43" r="5" fill="${GREEN}" stroke="${INK}" stroke-width="2.5"/>
      <rect x="34" y="72" width="60" height="26" rx="9" fill="#ffe08a" stroke="${INK}" stroke-width="3"/>
      <text x="64" y="90" text-anchor="middle" font-size="14" font-weight="800" fill="${INK}" font-family="${FONT_MONO}">when</text>
      <rect x="100" y="72" width="48" height="26" rx="9" fill="#ffd0dc" stroke="${INK}" stroke-width="3"/>
      <text x="124" y="90" text-anchor="middle" font-size="14" font-weight="800" fill="${INK}" font-family="${FONT_MONO}">tap</text>
      <path d="M158 85 H172 M167 80 L173 85 L167 90" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="34" y="108" width="138" height="28" rx="9" fill="#c9f7ef" stroke="${INK}" stroke-width="3"/>
      <text x="46" y="127" font-size="15" font-weight="800" fill="${INK}" font-family="${FONT_MONO}">say “Hello!”</text>
      <rect class="scene-cursor" x="165" y="113" width="4" height="18" rx="2" fill="${INK}"/>
      <circle cx="46" cy="146" r="3" fill="${GREEN}"/>
      <circle cx="58" cy="146" r="3" fill="${TEAL}" opacity=".45"/>
      <circle cx="70" cy="146" r="3" fill="${TEAL}" opacity=".45"/>
    </g>
    <g class="scene-fox" transform="translate(196 46) scale(0.64)">${foxFigure()}</g>
    <g class="scene-bubble">
      <path d="M254 50 L248 68 L278 54 Z" fill="#ffffff" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
      <rect x="228" y="12" width="112" height="44" rx="19" fill="#ffffff" stroke="${INK}" stroke-width="5"/>
      <rect x="238" y="17" width="92" height="9" rx="4" fill="#ffffff"/>
      <text x="284" y="42" text-anchor="middle" font-size="21" font-weight="900" fill="${INK}" font-family="${FONT_ROUND}">Hello!</text>
    </g>
  </svg>`;
}

function sceneCodeEverywhere() {
  return `<svg class="art art-scene art-scene--code-everywhere" viewBox="0 0 360 190" aria-hidden="true" focusable="false">
    <rect width="360" height="190" fill="#dff6ff"/>
    <circle cx="180" cy="100" r="86" fill="#c9efff" opacity=".65"/>
    <path d="M10 152 C78 60 284 62 350 142" fill="none" stroke="#84cfee" stroke-width="4" stroke-dasharray="2 12" stroke-linecap="round"/>
    ${sparkle(16, 26, 0.75, '#ffffff')}
    ${sparkle(342, 24, 0.85, YELLOW)}
    ${sparkle(124, 164, 0.6, PINK)}
    ${sparkle(310, 128, 0.55, '#ffffff')}
    <g transform="translate(26 36) rotate(-6 36 60)">
      <g class="scene-float scene-float--1">
      <rect x="0" y="0" width="72" height="120" rx="17" fill="#ffffff" stroke="${INK}" stroke-width="5"/>
      <rect x="8" y="14" width="56" height="82" rx="10" fill="#7dd8ff" stroke="${INK}" stroke-width="4"/>
      <circle cx="36" cy="106" r="6" fill="${FOX}" stroke="${INK}" stroke-width="3"/>
      <rect x="24" y="21" width="24" height="6" rx="3" fill="${INK}" opacity=".75"/>
      <path d="M36 34 l5 10 11 1.5 -8 7.7 2 11 -10 -5.4 -10 5.4 2 -11 -8 -7.7 11 -1.5 z" fill="#ffe36e" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="20" cy="80" r="5" fill="#ff8fb8" stroke="${INK}" stroke-width="2.5"/>
      <circle cx="52" cy="80" r="5" fill="#8be3a8" stroke="${INK}" stroke-width="2.5"/>
      </g>
    </g>
    <g transform="translate(138 58)">
      <g class="scene-float scene-float--2">
      <path d="M26 12 H78 C94 12 104 26 102 44 L98 58 C95 70 80 72 72 62 L66 54 H38 L32 62 C24 72 9 70 6 58 L2 44 C0 26 10 12 26 12 Z" fill="${PURPLE}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
      <rect x="22" y="31" width="22" height="7" rx="3.5" fill="${CREAM}" stroke="${INK}" stroke-width="3"/>
      <rect x="29.5" y="23.5" width="7" height="22" rx="3.5" fill="${CREAM}" stroke="${INK}" stroke-width="3"/>
      <circle cx="72" cy="29" r="6" fill="${YELLOW}" stroke="${INK}" stroke-width="3"/>
      <circle cx="84" cy="40" r="6" fill="${PINK}" stroke="${INK}" stroke-width="3"/>
      <circle cx="49" cy="27" r="4" fill="${CREAM}" stroke="${INK}" stroke-width="2.5"/>
      <circle cx="61" cy="35" r="4" fill="${CREAM}" stroke="${INK}" stroke-width="2.5"/>
      </g>
    </g>
    <g transform="translate(250 34)">
      <g class="scene-float scene-float--3">
      <line x1="42" y1="20" x2="42" y2="5" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>
      <circle cx="42" cy="5" r="6" fill="${YELLOW}" stroke="${INK}" stroke-width="3.5"/>
      <rect x="1" y="27" width="16" height="9" rx="4.5" fill="${YELLOW}" stroke="${INK}" stroke-width="4"/>
      <rect x="67" y="27" width="16" height="9" rx="4.5" fill="${YELLOW}" stroke="${INK}" stroke-width="4"/>
      <rect x="12" y="18" width="60" height="50" rx="17" fill="#2fc7c0" stroke="${INK}" stroke-width="5"/>
      <rect x="21" y="30" width="42" height="24" rx="10" fill="${INK}"/>
      <circle cx="34" cy="42" r="5" fill="#aefcf2"/>
      <circle cx="50" cy="42" r="5" fill="#aefcf2"/>
      <path d="M36 48 Q42 52 48 48" fill="none" stroke="#aefcf2" stroke-width="2.5" stroke-linecap="round"/>
      <rect x="24" y="70" width="36" height="28" rx="11" fill="${CREAM}" stroke="${INK}" stroke-width="5"/>
      <circle cx="34" cy="84" r="4.5" fill="${FOX}" stroke="${INK}" stroke-width="2.5"/>
      <circle cx="50" cy="84" r="4.5" fill="${FOX}" stroke="${INK}" stroke-width="2.5"/>
      <path d="M24 78 Q10 82 8 96" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>
      <path d="M24 78 Q10 82 8 96" fill="none" stroke="#2fc7c0" stroke-width="4" stroke-linecap="round"/>
      <circle cx="7" cy="99" r="6" fill="${CREAM}" stroke="${INK}" stroke-width="3"/>
      </g>
    </g>
    <g class="scene-tag scene-tag--tap">
      <rect x="98" y="14" width="60" height="28" rx="14" fill="#ffffff" stroke="${INK}" stroke-width="4"/>
      <text x="128" y="33" text-anchor="middle" font-size="14" font-weight="900" fill="${INK}" font-family="${FONT_ROUND}">tap!</text>
    </g>
    <g class="scene-tag scene-tag--beep">
      <rect x="238" y="148" width="66" height="28" rx="14" fill="#ffffff" stroke="${INK}" stroke-width="4"/>
      <text x="271" y="167" text-anchor="middle" font-size="14" font-weight="900" fill="${INK}" font-family="${FONT_ROUND}">beep!</text>
    </g>
  </svg>`;
}

function sceneStepsOrder() {
  const cards = [
    { x: 18, caption: 'Plan', icon: 'bulb', color: '#ffb38a', num: '1', cls: 'scene-order-card--1' },
    { x: 136, caption: 'Code', icon: 'code', color: '#9bd0ff', num: '2', cls: 'scene-order-card--2' },
    { x: 254, caption: 'Run', icon: 'play', color: '#93e6bd', num: '3', cls: 'scene-order-card--3' },
  ];
  const cardMarkup = cards.map((card) => `
    <g transform="translate(${card.x} 38)">
      <g class="scene-order-card ${card.cls}">
      <rect x="0" y="6" width="88" height="100" rx="20" fill="${INK}" opacity=".13"/>
      <rect x="0" y="0" width="88" height="100" rx="20" fill="#ffffff" stroke="${INK}" stroke-width="5"/>
      <circle cx="24" cy="23" r="13.5" fill="${card.color}" stroke="${INK}" stroke-width="4"/>
      <text x="24" y="28.5" text-anchor="middle" font-size="15" font-weight="900" fill="${INK}" font-family="${FONT_ROUND}">${card.num}</text>
      <g transform="translate(30 30) scale(1.25)" color="${INK}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${ICONS[card.icon]}</g>
      <text x="44" y="86" text-anchor="middle" font-size="17" font-weight="900" fill="${INK}" font-family="${FONT_ROUND}">${card.caption}</text>
      </g>
    </g>`).join('');

  return `<svg class="art art-scene art-scene--steps-order" viewBox="0 0 360 190" aria-hidden="true" focusable="false">
    <rect width="360" height="190" fill="#fff1d0"/>
    <circle cx="26" cy="22" r="48" fill="#ffe08a" opacity=".5"/>
    <circle cx="340" cy="168" r="52" fill="#ffd9a8" opacity=".55"/>
    ${sparkle(332, 26, 0.8, '#ffffff')}
    ${sparkle(24, 166, 0.65, PINK)}
    <g class="scene-order-arrow scene-order-arrow--1" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M111 88 H122" stroke-dasharray="1 8"/>
      <path d="M125 81 L133 88 L125 95"/>
    </g>
    <g class="scene-order-arrow scene-order-arrow--2" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M229 88 H240" stroke-dasharray="1 8"/>
      <path d="M243 81 L251 88 L243 95"/>
    </g>
    ${cardMarkup}
  </svg>`;
}

function scene(name) {
  switch (name) {
    case 'code-bubble': return sceneCodeBubble();
    case 'code-everywhere': return sceneCodeEverywhere();
    case 'steps-order': return sceneStepsOrder();
    default: return sceneCodeBubble();
  }
}

/* ------------------------------------------------------------------ */
/* Scenery for home and map                                            */
/* ------------------------------------------------------------------ */

function homeBackdrop() {
  return `<div class="home-scenery" aria-hidden="true">
    ${sunSVG('home-sun')}
    ${cloudSVG('sky-cloud--a')}
    ${cloudSVG('sky-cloud--b')}
    ${cloudSVG('sky-cloud--c')}
    <svg class="sky-hills" viewBox="0 0 390 170" preserveAspectRatio="none" focusable="false">
      <path d="M0 96 C64 30 128 48 196 84 C254 114 322 54 390 72 L390 170 L0 170 Z" fill="#a6e7b4"/>
      <path d="M0 128 C78 84 148 100 222 122 C292 144 342 104 390 116 L390 170 L0 170 Z" fill="#5fd392"/>
      <path d="M0 154 C88 122 168 138 248 152 C310 162 352 146 390 148 L390 170 L0 170 Z" fill="#3cbd7c"/>
      <circle cx="52" cy="134" r="4" fill="#fff4dd" opacity=".85"/>
      <circle cx="62" cy="142" r="3" fill="#ffe36e" opacity=".9"/>
      <circle cx="318" cy="122" r="4" fill="#fff4dd" opacity=".85"/>
      <circle cx="330" cy="130" r="3" fill="#ffe36e" opacity=".9"/>
      <circle cx="204" cy="146" r="3.5" fill="#fff4dd" opacity=".8"/>
    </svg>
  </div>`;
}

function mapBackdrop() {
  return `<div class="map-scenery" aria-hidden="true">
    ${sunSVG('map-sun')}
    ${cloudSVG('map-cloud map-cloud--a')}
    ${cloudSVG('map-cloud map-cloud--b')}
  </div>`;
}

/* ------------------------------------------------------------------ */
/* Export                                                              */
/* ------------------------------------------------------------------ */

export const Art = {
  icon,
  mascot,
  avatar(kind, className = '') {
    return kind === 'robot' ? avatarRobot(className) : avatarFox(className);
  },
  avatarFox,
  avatarRobot,
  bolt,
  scene,
  homeBackdrop,
  mapBackdrop,
  sun: sunSVG,
  cloud: cloudSVG,
};
