/**
 * Code Quest — World 1 "First Steps" lessons (swarm part).
 * Owns: the playable 'instructions-in-order' lesson (replaces the base
 * placeholder with the same id) and two extra short lessons for World 1.
 * Lesson shape matches the base lessons in js/lessons.js.
 */

const INK = '#22304f';
const CREAM = '#fff4dd';
const TEAL = '#23c7b8';
const TEAL_LIGHT = '#8ff3ea';
const YELLOW = '#ffd447';
const CORAL = '#ff7a59';
const BLUE = '#3d8bff';
const PINK = '#ff8fb8';
const GREEN = '#2fbf7a';
const ROUND = 'Arial Rounded MT Bold, Trebuchet MS, ui-rounded, sans-serif';
const MONO = 'ui-monospace, Menlo, Consolas, monospace';

/* ------------------------------------------------------------------ */
/* Small SVG helpers (all art is drawn in code, viewBox 360 x 190)     */
/* ------------------------------------------------------------------ */

function svgScene(inner, bg = '#fff1d0') {
  return `<svg class="art art-scene art-scene--world1" viewBox="0 0 360 190" width="100%" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false" style="display:block;width:100%;height:auto"><rect width="360" height="190" fill="${bg}"/>${inner}</svg>`;
}

function sparkle(x, y, scale = 1, color = YELLOW) {
  return `<path d="M0 -10 Q2.2 -2.2 10 0 Q2.2 2.2 0 10 Q-2.2 2.2 -10 0 Q-2.2 -2.2 0 -10 Z" transform="translate(${x} ${y}) scale(${scale})" fill="${color}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
}

function starShape(x, y, s = 1, color = YELLOW) {
  return `<path d="M0 -13 L3.8 -4.2 L13 -3.4 L6 3 L8.2 12.4 L0 7.4 L-8.2 12.4 L-6 3 L-13 -3.4 L-3.8 -4.2 Z" transform="translate(${x} ${y}) scale(${s})" fill="${color}" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>`;
}

function miniBolt(x, y, s = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <line x1="0" y1="-20" x2="0" y2="-27" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>
    <circle cx="0" cy="-29" r="4.5" fill="${YELLOW}" stroke="${INK}" stroke-width="3"/>
    <rect x="-22" y="-20" width="44" height="40" rx="13" fill="#2fc7c0" stroke="${INK}" stroke-width="4"/>
    <rect x="-15" y="-11" width="30" height="22" rx="9" fill="${INK}"/>
    <circle cx="-7" cy="-1" r="4" fill="#aefcf2"/><circle cx="7" cy="-1" r="4" fill="#aefcf2"/>
  </g>`;
}

function stepCard({ x, y, w = 88, h = 112, num = '', color = YELLOW, caption = '', inner = '', captionSize = 15, captionY = null }) {
  const ty = captionY === null ? h - 14 : captionY;
  const badge = num !== ''
    ? `<circle cx="24" cy="23" r="14" fill="${color}" stroke="${INK}" stroke-width="3.5"/><text x="24" y="29" text-anchor="middle" font-size="16" font-weight="900" fill="${INK}" font-family="${ROUND}">${num}</text>`
    : '';
  const label = caption
    ? `<text x="${w / 2}" y="${ty}" text-anchor="middle" font-size="${captionSize}" font-weight="900" fill="${INK}" font-family="${ROUND}">${caption}</text>`
    : '';
  return `<g transform="translate(${x} ${y})">
    <rect x="0" y="5" width="${w}" height="${h}" rx="20" fill="${INK}" opacity=".13"/>
    <rect x="0" y="0" width="${w}" height="${h}" rx="20" fill="#ffffff" stroke="${INK}" stroke-width="4.5"/>
    ${badge}${inner}${label}
  </g>`;
}

/* ------------------------------------------------------------------ */
/* Art: making a sandwich, in order (lesson 1, step 1)                 */
/* ------------------------------------------------------------------ */

function artRecipe() {
  const cards = [
    {
      x: 12, num: '1', color: '#ffb38a', caption: 'Bread',
      inner: `<path d="M14 80 Q10 54 24 48 Q38 42 52 48 Q66 54 62 80 Q60 92 38 92 Q16 92 14 80 Z" fill="#ffd9a0" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M21 78 Q19 60 29 55 Q38 51 47 55 Q57 60 55 78 Q54 86 38 86 Q22 86 21 78 Z" fill="${CREAM}"/>`,
    },
    {
      x: 98, num: '2', color: YELLOW, caption: 'Spread',
      inner: `<rect x="12" y="66" width="26" height="28" rx="6" fill="#c98a4b" stroke="${INK}" stroke-width="3.5"/>
        <rect x="13" y="58" width="24" height="10" rx="4" fill="${CORAL}" stroke="${INK}" stroke-width="3.5"/>
        <rect x="15" y="74" width="20" height="12" rx="3" fill="${CREAM}"/>
        <path d="M46 76 L63 53 L67 57 L50 80 Z" fill="#dfe9f5" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
        <path d="M46 76 L40 84" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`,
    },
    {
      x: 184, num: '3', color: '#93e6bd', caption: 'Close',
      inner: `<path d="M10 86 Q8 70 20 66 Q38 60 56 66 Q68 70 66 86 Q64 94 38 94 Q12 94 10 86 Z" fill="#ffd9a0" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M12 70 Q10 52 24 48 Q38 42 52 48 Q66 52 64 70 Q60 80 38 80 Q16 80 12 70 Z" fill="#ffd9a0" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M20 70 Q18 58 28 54 Q38 50 48 54 Q58 58 56 70 Q54 76 38 76 Q22 76 20 70 Z" fill="${CREAM}"/>`,
    },
    {
      x: 270, num: '4', color: PINK, caption: 'Yum!',
      inner: `<path d="M10 88 Q8 72 20 68 Q38 62 56 68 Q68 72 66 88 Q64 96 38 96 Q12 96 10 88 Z" fill="#ffd9a0" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M12 72 Q10 54 24 50 Q38 44 52 50 Q66 54 64 72 Q60 82 38 82 Q16 82 12 72 Z" fill="#ffd9a0" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M20 72 Q18 60 28 56 Q38 52 48 56 Q58 60 56 72 Q54 78 38 78 Q22 78 20 72 Z" fill="${CREAM}"/>
        ${sparkle(10, 50, 0.5, YELLOW)}${sparkle(62, 46, 0.42, PINK)}`,
    },
  ];
  const arrows = [86, 172, 258].map((x) => `<path d="M${x - 3} 94 H${x + 7} M${x + 3} 89 L${x + 9} 94 L${x + 3} 99" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
  const cardMarkup = cards.map((c) => stepCard({ x: c.x, y: 32, w: 70, h: 130, num: c.num, color: c.color, caption: c.caption, captionSize: 14, inner: c.inner })).join('');
  return svgScene(`
    <circle cx="26" cy="20" r="46" fill="#ffe08a" opacity=".5"/>
    <circle cx="338" cy="172" r="50" fill="#ffd9a8" opacity=".55"/>
    <text x="180" y="22" text-anchor="middle" font-size="16" font-weight="900" fill="${INK}" font-family="${ROUND}">Peanut butter sandwich, in order</text>
    ${arrows}${cardMarkup}
  `, '#fff1d0');
}

/* ------------------------------------------------------------------ */
/* Art: socks then shoes (right order) vs shoes then socks (wrong)     */
/* ------------------------------------------------------------------ */

function sockGroup(tx, ty, s = 1) {
  return `<g transform="translate(${tx} ${ty}) scale(${s})">
    <path d="M0 0 H24 V28 Q24 32 28 34 L42 39 Q47 41 45 47 Q44 50 39 50 H4 Q0 50 0 45 Z" fill="#ffffff" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M0 3 Q0 0 3 0 H21 Q24 0 24 3 V9 H0 Z" fill="${TEAL}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M31 43 L35 35" stroke="${TEAL}" stroke-width="4" stroke-linecap="round"/>
  </g>`;
}

function shoeGroup(tx, ty, s = 1) {
  return `<g transform="translate(${tx} ${ty}) scale(${s})">
    <path d="M2 40 V22 Q2 12 12 12 H24 Q30 12 34 19 L40 28 Q46 34 58 34 Q70 34 72 44 V48 H2 Z" fill="${BLUE}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M16 26 H26 M18 34 H27" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>
    <rect x="0" y="46" width="74" height="11" rx="5.5" fill="#ffffff" stroke="${INK}" stroke-width="4.5"/>
  </g>`;
}

function artSocksShoes() {
  const panel = (x, good) => {
    const bg = good ? '#d9f7e8' : '#ffe1d6';
    const badge = good ? GREEN : CORAL;
    const cx = x + 23;
    const mark = good
      ? `<path d="M${cx - 7} 38 l5 5 L${cx + 8} 32" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`
      : `<path d="M${cx - 5} 32 l10 12 M${cx + 5} 32 l-10 12" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>`;
    return `<rect x="${x}" y="14" width="164" height="162" rx="20" fill="${bg}" stroke="${INK}" stroke-width="4.5"/>
      <circle cx="${cx}" cy="38" r="13" fill="${badge}" stroke="${INK}" stroke-width="3.5"/>${mark}
      <text x="${x + 44}" y="44" font-size="16" font-weight="900" fill="${INK}" font-family="${ROUND}">${good ? 'Right order' : 'Wrong order'}</text>`;
  };
  return svgScene(`
    ${panel(10, true)}
    ${sockGroup(30, 64, 0.76)}
    <path d="M74 84 H98 M92 78 L99 84 L92 90" fill="none" stroke="${INK}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
    ${shoeGroup(104, 61, 0.74)}
    <text x="92" y="130" text-anchor="middle" font-size="15" font-weight="900" fill="${INK}" font-family="${ROUND}">Socks go on first.</text>
    <text x="92" y="152" text-anchor="middle" font-size="15" font-weight="900" fill="${INK}" font-family="${ROUND}">Then shoes.</text>
    ${panel(186, false)}
    ${shoeGroup(204, 68, 0.76)}
    ${sockGroup(238, 56, 0.78)}
    <path d="M284 58 l9 -8 M286 72 l11 -2" fill="none" stroke="${CORAL}" stroke-width="4" stroke-linecap="round"/>
    <text x="268" y="130" text-anchor="middle" font-size="15" font-weight="900" fill="${INK}" font-family="${ROUND}">Sock on top of shoe!</text>
    <text x="268" y="152" text-anchor="middle" font-size="15" font-weight="900" fill="${INK}" font-family="${ROUND}">Shoes feel lumpy.</text>
  `, '#e8f7ff');
}

/* ------------------------------------------------------------------ */
/* Art: code runs from the top step down (lesson 1, step 4)            */
/* ------------------------------------------------------------------ */

function artTopToBottom() {
  const rows = [
    { y: 62, fill: '#cfe6ff', label: '1  Move' },
    { y: 98, fill: '#ffe0d6', label: '2  Turn right' },
    { y: 134, fill: '#cfe6ff', label: '3  Move' },
  ];
  const rowMarkup = rows.map((r) => `<rect x="26" y="${r.y}" width="134" height="28" rx="9" fill="${r.fill}" stroke="${INK}" stroke-width="3"/>
    <text x="38" y="${r.y + 20}" font-size="15" font-weight="800" fill="${INK}" font-family="${MONO}">${r.label}</text>`).join('');
  let cells = '';
  for (let r = 0; r < 3; r += 1) {
    for (let c = 0; c < 3; c += 1) {
      cells += `<rect x="${196 + c * 44}" y="${30 + r * 44}" width="44" height="44" rx="9" fill="${(r + c) % 2 ? '#e3fbf2' : '#ffffff'}" stroke="${INK}" stroke-width="3"/>`;
    }
  }
  return svgScene(`
    <rect x="14" y="20" width="158" height="152" rx="18" fill="#ffffff" stroke="${INK}" stroke-width="4.5"/>
    <path d="M18 48 H168" stroke="${INK}" stroke-width="4"/>
    <circle cx="34" cy="34" r="5" fill="${CORAL}" stroke="${INK}" stroke-width="2.5"/>
    <circle cx="50" cy="34" r="5" fill="${YELLOW}" stroke="${INK}" stroke-width="2.5"/>
    <circle cx="66" cy="34" r="5" fill="${GREEN}" stroke="${INK}" stroke-width="2.5"/>
    ${rowMarkup}
    ${cells}
    <path d="M228 52 H250 M244 46 L251 52 L244 58" fill="none" stroke="${BLUE}" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M262 66 V81 M256 75 L262 82 L268 75" fill="none" stroke="${CORAL}" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
    ${miniBolt(218, 52, 0.62)}
    ${starShape(262, 96, 1)}
  `, '#e8f1ff');
}

/* ------------------------------------------------------------------ */
/* Art: vague step vs clear step (lesson 2, step 1)                    */
/* ------------------------------------------------------------------ */

function artClearVague() {
  return svgScene(`
    <rect x="16" y="16" width="328" height="74" rx="22" fill="#ffffff" stroke="${INK}" stroke-width="4.5"/>
    <circle cx="52" cy="53" r="17" fill="${YELLOW}" stroke="${INK}" stroke-width="3.5"/>
    <text x="52" y="61" text-anchor="middle" font-size="23" font-weight="900" fill="${INK}" font-family="${ROUND}">?</text>
    <text x="82" y="59" font-size="17" font-weight="900" fill="${INK}" font-family="${ROUND}">“Make it nice!”</text>
    <text x="336" y="64" text-anchor="end" font-size="26" font-weight="900" fill="${CORAL}" font-family="${ROUND}">?!</text>
    <rect x="16" y="102" width="328" height="74" rx="22" fill="#d9f7e8" stroke="${INK}" stroke-width="4.5"/>
    <circle cx="52" cy="139" r="17" fill="${GREEN}" stroke="${INK}" stroke-width="3.5"/>
    <path d="M43 139 l6 6 L61 131" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="82" y="145" font-size="17" font-weight="900" fill="${INK}" font-family="${ROUND}">“Spread butter on 1 slice.”</text>
  `, '#fff1d0');
}

/* ------------------------------------------------------------------ */
/* Art: one step at a time (lesson 2, step 2)                          */
/* ------------------------------------------------------------------ */

function artOneStep() {
  const arrow = (x) => `<path d="M${x} 104 H${x + 14} M${x + 9} 99 L${x + 15} 104 L${x + 9} 109" fill="none" stroke="${INK}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>`;
  const cup = `<path d="M30 62 H60 L56 96 Q55 102 49 102 H41 Q35 102 34 96 Z" fill="#bff3ff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M60 70 Q74 70 74 83 Q74 94 57 94" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
    <path d="M36 52 V46 M48 50 V42 M60 52 V46" fill="none" stroke="${TEAL}" stroke-width="4" stroke-linecap="round"/>`;
  const walk = `<path d="M20 82 H70 M58 68 L72 82 L58 96" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M18 108 H78" fill="none" stroke="#8fbfe0" stroke-width="4" stroke-dasharray="2 9" stroke-linecap="round"/>`;
  const fill = `<path d="M48 38 Q54 48 54 53 Q54 59 48 59 Q42 59 42 53 Q42 48 48 38 Z" fill="#5fc8ff" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M30 62 H66 L61 102 Q60 107 54 107 H42 Q36 107 35 102 Z" fill="#ffffff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M33 82 H63 L60.5 101 Q59.5 105 54 105 H42 Q36.5 105 35.5 101 Z" fill="#5fc8ff" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
  return svgScene(`
    <text x="180" y="16" text-anchor="middle" font-size="15" font-weight="900" fill="${INK}" font-family="${ROUND}">One clear step does one thing</text>
    ${stepCard({ x: 16, y: 26, w: 96, h: 140, num: '1', color: '#ffb38a', caption: 'Pick up', inner: cup })}
    ${arrow(113)}
    ${stepCard({ x: 132, y: 26, w: 96, h: 140, num: '2', color: YELLOW, caption: 'Walk', inner: walk })}
    ${arrow(229)}
    ${stepCard({ x: 248, y: 26, w: 96, h: 140, num: '3', color: '#93e6bd', caption: 'Fill', inner: fill })}
  `, '#dff6ff');
}

/* ------------------------------------------------------------------ */
/* Art: clear steps checklist (lesson 2, step 6)                       */
/* ------------------------------------------------------------------ */

function artChecklist() {
  const rows = [
    { y: 68, text: 'Say what to do.' },
    { y: 108, text: 'Say how many.' },
    { y: 148, text: 'Say where.' },
  ];
  const rowMarkup = rows.map((r) => `
    <circle cx="92" cy="${r.y}" r="13" fill="${GREEN}" stroke="${INK}" stroke-width="3.5"/>
    <path d="M85 ${r.y} l5 5 L100 ${r.y - 6}" fill="none" stroke="#ffffff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="114" y="${r.y + 6}" font-size="18" font-weight="900" fill="${INK}" font-family="${ROUND}">${r.text}</text>`).join('');
  return svgScene(`
    ${sparkle(30, 40, 0.7, YELLOW)}${sparkle(334, 152, 0.65, PINK)}
    <rect x="58" y="20" width="244" height="156" rx="18" fill="#ffffff" stroke="${INK}" stroke-width="4.5"/>
    <rect x="142" y="8" width="76" height="26" rx="10" fill="${YELLOW}" stroke="${INK}" stroke-width="4"/>
    <circle cx="180" cy="21" r="5" fill="${INK}"/>
    ${rowMarkup}
  `, '#dff6ff');
}

/* ------------------------------------------------------------------ */
/* Art: a bug in the code (lesson 3, step 1)                           */
/* ------------------------------------------------------------------ */

function artBug() {
  return svgScene(`
    <rect x="18" y="24" width="324" height="142" rx="20" fill="#ffffff" stroke="${INK}" stroke-width="4.5"/>
    <path d="M22 56 H338" stroke="${INK}" stroke-width="4"/>
    <circle cx="40" cy="40" r="5" fill="${CORAL}" stroke="${INK}" stroke-width="2.5"/>
    <circle cx="56" cy="40" r="5" fill="${YELLOW}" stroke="${INK}" stroke-width="2.5"/>
    <circle cx="72" cy="40" r="5" fill="${GREEN}" stroke="${INK}" stroke-width="2.5"/>
    <rect x="34" y="78" width="88" height="30" rx="10" fill="#cfe6ff" stroke="${INK}" stroke-width="3.5"/>
    <text x="78" y="98" text-anchor="middle" font-size="15" font-weight="800" fill="${INK}" font-family="${MONO}">Move</text>
    <rect x="134" y="78" width="88" height="30" rx="10" fill="#cfe6ff" stroke="${INK}" stroke-width="3.5"/>
    <text x="178" y="98" text-anchor="middle" font-size="15" font-weight="800" fill="${INK}" font-family="${MONO}">Turn</text>
    <rect x="234" y="78" width="88" height="30" rx="10" fill="#ffe0d6" stroke="${INK}" stroke-width="3.5"/>
    <text x="278" y="98" text-anchor="middle" font-size="15" font-weight="800" fill="${INK}" font-family="${MONO}">Move</text>
    <circle cx="298" cy="62" r="29" fill="#d9fbff" fill-opacity=".7" stroke="none"/>
    <ellipse cx="298" cy="62" rx="19" ry="15" fill="${CORAL}" stroke="${INK}" stroke-width="3.5"/>
    <path d="M298 48 V76" stroke="${INK}" stroke-width="3"/>
    <circle cx="306" cy="58" r="3" fill="${INK}"/><circle cx="306" cy="69" r="3" fill="${INK}"/>
    <circle cx="291" cy="69" r="3" fill="${INK}"/>
    <circle cx="279" cy="60" r="8.5" fill="${INK}"/>
    <path d="M273 53 Q267 45 261 44 M284 52 Q287 43 293 39" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
    <circle cx="298" cy="62" r="30" fill="none" stroke="${INK}" stroke-width="5"/>
    <path d="M320 84 L342 106" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>
    <rect x="40" y="124" width="84" height="30" rx="15" fill="#ffd0dc" stroke="${INK}" stroke-width="3.5"/>
    <text x="82" y="144" text-anchor="middle" font-size="15" font-weight="900" fill="${INK}" font-family="${ROUND}">bug!</text>
    <text x="140" y="143" font-size="15" font-weight="800" fill="${INK}" font-family="${ROUND}">A bug is a mistake in code.</text>
  `, '#e8f1ff');
}

/* ------------------------------------------------------------------ */
/* Art: try, look, fix (lesson 3, step 2)                              */
/* ------------------------------------------------------------------ */

function artTryLookFix() {
  const ICONS = {
    play: '<path d="M8 5.4l11 6.6-11 6.6z" fill="currentColor" stroke="currentColor" stroke-linejoin="round"/>',
    target: '<circle cx="12" cy="12" r="8.2"/><circle cx="12" cy="12" r="4.2"/><circle cx="12" cy="12" r="1.1" fill="currentColor" stroke="none"/>',
    wrench: '<path d="M14.7 6.3a4.5 4.5 0 0 0-6 6L4 17l3 3 4.7-4.7a4.5 4.5 0 0 0 6-6l-3 3-3-3z"/>',
  };
  const cards = [
    { x: 18, num: '1', color: '#ffb38a', icon: 'play', caption: 'Try' },
    { x: 136, num: '2', color: YELLOW, icon: 'target', caption: 'Look' },
    { x: 254, num: '3', color: '#93e6bd', icon: 'wrench', caption: 'Fix' },
  ];
  const cardMarkup = cards.map((card) => `
    <g transform="translate(${card.x} 48)">
      <rect x="0" y="5" width="88" height="112" rx="20" fill="${INK}" opacity=".13"/>
      <rect x="0" y="0" width="88" height="112" rx="20" fill="#ffffff" stroke="${INK}" stroke-width="4.5"/>
      <circle cx="24" cy="23" r="13.5" fill="${card.color}" stroke="${INK}" stroke-width="3.5"/>
      <text x="24" y="29" text-anchor="middle" font-size="16" font-weight="900" fill="${INK}" font-family="${ROUND}">${card.num}</text>
      <g transform="translate(29 38) scale(1.25)" color="${INK}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${ICONS[card.icon]}</g>
      <text x="44" y="98" text-anchor="middle" font-size="18" font-weight="900" fill="${INK}" font-family="${ROUND}">${card.caption}</text>
    </g>`).join('');
  return svgScene(`
    <text x="180" y="30" text-anchor="middle" font-size="17" font-weight="900" fill="${INK}" font-family="${ROUND}">When code goes wrong…</text>
    <path d="M113 100 H127 M122 95 L128 100 L122 105 M231 100 H245 M240 95 L246 100 L240 105" fill="none" stroke="${INK}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
    ${cardMarkup}
    ${sparkle(336, 40, 0.6, PINK)}${sparkle(14, 156, 0.55, YELLOW)}
  `, '#e8f7ff');
}

/* ------------------------------------------------------------------ */
/* Art: bug fixed medal (lesson 3, last step)                          */
/* ------------------------------------------------------------------ */

function artBugFixed() {
  return svgScene(`
    ${sparkle(34, 44, 0.8, '#ffffff')}${sparkle(344, 38, 0.7, YELLOW)}${sparkle(166, 168, 0.55, PINK)}
    <path d="M92 130 L78 172 L100 162 L112 176 L120 134 Z" fill="${CORAL}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M124 134 L132 174 L146 162 L164 172 L148 130 Z" fill="${BLUE}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
    <circle cx="120" cy="88" r="52" fill="${YELLOW}" stroke="${INK}" stroke-width="5"/>
    <circle cx="120" cy="88" r="39" fill="#ffe36e" stroke="${INK}" stroke-width="3.5" stroke-dasharray="2 8" stroke-linecap="round"/>
    <path d="M98 89 l16 16 L144 69" fill="none" stroke="${GREEN}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="186" y="84" font-size="27" font-weight="900" fill="${INK}" font-family="${ROUND}">Bug fixed!</text>
    <text x="187" y="116" font-size="17" font-weight="800" fill="${INK}" font-family="${ROUND}">You tried again.</text>
  `, '#fff1d0');
}

/* ------------------------------------------------------------------ */
/* Lessons                                                             */
/* ------------------------------------------------------------------ */

export const lessons = [
  {
    id: 'instructions-in-order',
    worldId: 'first-steps',
    title: 'Giving Instructions in Order',
    blurb: 'Give Bit a list of steps and learn why order matters.',
    icon: 'list',
    status: 'available',
    minutes: 6,
    maxStars: 3,
    steps: [
      {
        id: 'order-recipe',
        type: 'teach',
        label: 'Learn',
        title: 'Steps work like a recipe',
        text: 'Think of a peanut butter sandwich. First you take out the bread. Then you spread the peanut butter. Then you close the bread. Code works the same way. The order of the steps matters a lot.',
        artSvg: artRecipe(),
        artCaption: '1. Bread · 2. Spread · 3. Close · 4. Yum!',
      },
      {
        id: 'order-wrong',
        type: 'teach',
        label: 'Learn',
        title: 'Mixed-up steps go wrong',
        text: 'What if you put your shoes on first, and your socks on after? Your socks would go on top of your shoes! Steps in the wrong order make a mess. Code in the wrong order makes a mess too.',
        artSvg: artSocksShoes(),
        artCaption: 'Right order vs wrong order',
      },
      {
        id: 'quiz-first',
        type: 'quiz',
        label: 'Quick check',
        title: 'Pick the best answer',
        question: 'You are getting dressed. Socks and shoes. Which one goes on first?',
        choices: [
          { id: 'a', text: 'Socks', icon: 'check', correct: true },
          { id: 'b', text: 'Shoes', icon: 'move' },
          { id: 'c', text: 'A sandwich', icon: 'food' },
        ],
        explain: 'Yes! Socks go on first. Then shoes. In code, the first step happens first too.',
        wrongHint: 'Think about getting dressed. If shoes go on first, the socks will not fit.',
      },
      {
        id: 'order-top-down',
        type: 'teach',
        label: 'Learn',
        title: 'Code runs from the top',
        text: 'A computer runs your code one step at a time. It starts at step one, then step two, then step three. It does not skip steps. It does not guess.',
        artSvg: artTopToBottom(),
        artCaption: 'Step 1 → Step 2 → Step 3 → Star!',
      },
      {
        id: 'quiz-sandwich',
        type: 'quiz',
        label: 'Quick check',
        title: 'Pick the best answer',
        question: 'Sam tells the robot: Step 1, close the bread. Step 2, spread the jelly. What happens?',
        choices: [
          { id: 'a', text: 'The jelly goes on top of the closed bread', icon: 'food', correct: true },
          { id: 'b', text: 'The jelly disappears', icon: 'sparkles' },
          { id: 'c', text: 'The bread turns into a cake', icon: 'star' },
        ],
        explain: 'Right! The robot does each step in order. So the jelly ends up on the outside of the sandwich.',
        wrongHint: 'Remember: the robot does not skip or guess. It does step 1, then step 2.',
      },
      {
        id: 'order-play',
        type: 'playground',
        label: 'Code playground',
        title: 'Give Bolt steps in order',
        text: 'Bolt starts facing right. The rocks are in the way! Build a list of steps in the right order. Tap the blocks, then press Run. Help Bolt reach the star.',
        requireGoal: true,
        playground: {
          id: 'w1-order-path',
          cols: 5,
          rows: 5,
          start: { col: 0, row: 1, facing: 'east' },
          goal: { col: 4, row: 1 },
          obstacles: [
            { col: 1, row: 1 },
            { col: 2, row: 1 },
            { col: 3, row: 1 },
            { col: 2, row: 3 },
          ],
          allowRepeat: true,
          maxRepeat: 5,
          winText: 'You did it! Bolt reached the star in the right order!',
          hint: 'Turn left first, then Move 1. Turn right, Move 4. Turn right, Move 1. If you Move first, Bolt bumps into a rock!',
          par: 7,
          ariaLabel: 'A 5 by 5 garden grid. Bolt starts on the left side in row 2, facing right. The star is on the right side, same row. Three rocks sit in a row between Bolt and the star.',
        },
      },
      {
        id: 'quiz-list-order',
        type: 'quiz',
        label: 'Quick check',
        title: 'Pick the list in the right order',
        question: 'Which list puts the steps in the right order to make toast?',
        choices: [
          { id: 'a', text: '1. Put bread in the toaster. 2. Push the lever down. 3. Take the toast out.', icon: 'check', correct: true },
          { id: 'b', text: '1. Take the toast out. 2. Put bread in the toaster. 3. Push the lever down.', icon: 'shuffle' },
          { id: 'c', text: '1. Push the lever down. 2. Take the toast out. 3. Put bread in the toaster.', icon: 'back' },
        ],
        explain: 'Yes! Bread goes in first. Then you push the lever down. Then you take the toast out.',
        wrongHint: 'Ask yourself: can you take the toast out before the bread is even in the toaster?',
      },
    ],
  },
  {
    id: 'clear-instructions',
    worldId: 'first-steps',
    title: 'Clear Instructions',
    blurb: 'Say exactly what you mean so a robot can follow your steps.',
    icon: 'target',
    status: 'available',
    minutes: 5,
    maxStars: 3,
    steps: [
      {
        id: 'clear-exact',
        type: 'teach',
        label: 'Learn',
        title: 'A computer does just what you say',
        text: 'A computer does not guess. “Make it nice” is not clear. A computer does not know what “nice” means. “Spread butter on one slice” is clear. The computer knows exactly what to do.',
        artSvg: artClearVague(),
        artCaption: 'Vague steps confuse. Clear steps work.',
      },
      {
        id: 'clear-one-step',
        type: 'teach',
        label: 'Learn',
        title: 'One clear step at a time',
        text: 'Short, clear steps are easy to follow. Say “Pick up the cup.” Then say “Walk to the sink.” Then say “Fill the cup.” Each step does one thing.',
        artSvg: artOneStep(),
        artCaption: '3 clear steps → full cup of water',
      },
      {
        id: 'quiz-clear-step',
        type: 'quiz',
        label: 'Quick check',
        title: 'Pick the clearest step',
        question: 'Which step is the most clear for a robot?',
        choices: [
          { id: 'a', text: 'Walk 3 steps forward', icon: 'move', correct: true },
          { id: 'b', text: 'Go over there a bit', icon: 'shuffle' },
          { id: 'c', text: 'Move nicely', icon: 'heart' },
        ],
        explain: 'Yes! “Walk 3 steps forward” tells the robot exactly what to do and how far to go.',
        wrongHint: 'Look for the step that tells exactly what to do and how many.',
      },
      {
        id: 'clear-play',
        type: 'playground',
        label: 'Code playground',
        title: 'Clear steps for Bolt',
        text: 'Bolt needs clear steps to get around the rocks. Go 2, turn right, go 5, turn left, go 2. Put the blocks in order, then press Run.',
        requireGoal: true,
        playground: {
          id: 'w1-clear-path',
          cols: 6,
          rows: 6,
          start: { col: 0, row: 5, facing: 'north' },
          goal: { col: 5, row: 1 },
          obstacles: [
            { col: 1, row: 2 },
            { col: 2, row: 2 },
            { col: 3, row: 2 },
            { col: 4, row: 2 },
            { col: 2, row: 4 },
            { col: 4, row: 4 },
          ],
          allowRepeat: true,
          maxRepeat: 5,
          winText: 'You did it! Clear steps took Bolt to the star!',
          hint: 'Move 2 north. Turn right. Move 5 east (try Repeat 5 × Move). Turn left. Move 2 north.',
          par: 5,
          ariaLabel: 'A 6 by 6 garden grid. Bolt starts in the bottom left corner, facing up. The star is in the top right area. Rocks block the middle row.',
        },
      },
      {
        id: 'quiz-robot-draw',
        type: 'quiz',
        label: 'Quick check',
        title: 'Spot the problem',
        question: 'Lena wants a robot to draw a cat. She says, “Draw something fun.” What is wrong?',
        choices: [
          { id: 'a', text: 'It is not clear. The robot does not know what to draw.', icon: 'question', correct: true },
          { id: 'b', text: 'It is too rude to the robot', icon: 'heart' },
          { id: 'c', text: 'Nothing is wrong. Robots love fun.', icon: 'sparkles' },
        ],
        explain: 'Right! The robot needs clear steps, like “Draw a circle for the head.”',
        wrongHint: 'Ask yourself: does the robot know exactly what to do?',
      },
      {
        id: 'clear-wrap',
        type: 'teach',
        label: 'Remember',
        title: 'Clear steps win',
        text: 'Before you press Run, read your steps. Say clearly what to do, how many, and where. Clear steps help the computer get it right the first time.',
        artSvg: artChecklist(),
        artCaption: 'What · How many · Where',
      },
    ],
  },
  {
    id: 'fix-the-bug',
    worldId: 'first-steps',
    title: 'Fix the Bug',
    blurb: 'When code goes wrong, spot the bug and fix it.',
    icon: 'wrench',
    status: 'available',
    minutes: 6,
    maxStars: 3,
    steps: [
      {
        id: 'bug-what',
        type: 'teach',
        label: 'Learn',
        title: 'Mistakes are OK',
        text: 'Every coder makes mistakes. A mistake in code is called a bug. When you find the bug and fix it, that is called debugging. Even grown-up coders debug every day.',
        artSvg: artBug(),
        artCaption: 'A bug is a mistake hiding in your code',
      },
      {
        id: 'bug-how',
        type: 'teach',
        label: 'Learn',
        title: 'How to fix a bug',
        text: 'Try your code. If it goes wrong, look closely at each step. Find the step that is wrong. Fix it, then try again.',
        artSvg: artTryLookFix(),
        artCaption: 'Try → Look → Fix → Try again',
      },
      {
        id: 'quiz-bump',
        type: 'quiz',
        label: 'Quick check',
        title: 'Pick the best answer',
        question: 'Bolt runs your code and bumps into a rock. What should you do first?',
        choices: [
          { id: 'a', text: 'Look at each step and find the bug', icon: 'wrench', correct: true },
          { id: 'b', text: 'Press Run again and again', icon: 'repeat' },
          { id: 'c', text: 'Delete all of your code', icon: 'trash' },
        ],
        explain: 'Yes! Look at the steps and find the bug. Then fix it and try again.',
        wrongHint: 'A bug hunter looks closely at the steps. Pressing Run again will bump the same way.',
      },
      {
        id: 'quiz-missing-move',
        type: 'quiz',
        label: 'Quick check',
        title: 'Find the bug',
        question: 'Mia wants Bolt to move 3 steps, then turn left. Her code says: Move, Move, Turn left. What is the bug?',
        choices: [
          { id: 'a', text: 'One Move is missing', icon: 'move', correct: true },
          { id: 'b', text: 'There are too many turns', icon: 'turn-left' },
          { id: 'c', text: 'Nothing is wrong', icon: 'check' },
        ],
        explain: 'That’s it! The fix is Move, Move, Move, Turn left. One step was missing.',
        wrongHint: 'Count the moves in Mia’s code. How many moves does she need?',
      },
      {
        id: 'bug-play',
        type: 'playground',
        label: 'Code playground',
        title: 'Find and fix the bug',
        text: 'Help Bolt reach the star. Build your steps and press Run. If Bolt bumps or stops too soon, look at your steps. Find the bug, fix it, and press Run again.',
        requireGoal: true,
        playground: {
          id: 'w1-bug-path',
          cols: 7,
          rows: 7,
          start: { col: 0, row: 0, facing: 'east' },
          goal: { col: 6, row: 6 },
          obstacles: [
            { col: 1, row: 1 },
            { col: 2, row: 1 },
            { col: 4, row: 1 },
            { col: 5, row: 1 },
            { col: 6, row: 1 },
            { col: 6, row: 2 },
            { col: 4, row: 4 },
            { col: 5, row: 4 },
          ],
          allowRepeat: true,
          maxRepeat: 5,
          winText: 'Bug fixed! Bolt reached the star!',
          hint: 'Move 3 east. Turn right. Move 3 south. Turn left. Move 3 east. Turn right. Move 3 south. Repeat 3 × Move can help!',
          par: 8,
          ariaLabel: 'A 7 by 7 garden grid. Bolt starts in the top left corner, facing right. The star is in the bottom right corner. Rocks sit in the top half and in the bottom right area.',
        },
      },
      {
        id: 'quiz-debug',
        type: 'quiz',
        label: 'Quick check',
        title: 'Pick the best answer',
        question: 'What is debugging?',
        choices: [
          { id: 'a', text: 'Finding a bug and fixing it', icon: 'wrench', correct: true },
          { id: 'b', text: 'Adding more bugs to your code', icon: 'plus' },
          { id: 'c', text: 'Running away from a spider', icon: 'question' },
        ],
        explain: 'Correct! Debugging means finding a bug and taking it out of your code.',
        wrongHint: '“De-bug” means to take the bug out. Which answer takes the bug out?',
      },
      {
        id: 'bug-wrap',
        type: 'teach',
        label: 'Remember',
        title: 'Keep trying',
        text: 'A bug is not a fail. It is a clue. Every time you fix a bug, your code gets better. Try, look, fix, and try again.',
        artSvg: artBugFixed(),
        artCaption: 'Try · Look · Fix · Try again',
      },
    ],
  },
];
