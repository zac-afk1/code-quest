/**
 * Code Quest — gadget builder ("My Gadget").
 * Owns: picking a small gadget, building a tiny block program, running it
 * right on the page, and saving the child's gadget under its own key.
 *
 * Usage:
 *   const g = Gadget.mount(containerEl, {
 *     id: 'my-first-gadget',        // save id: a-z 0-9 _ -
 *     profileId: 'pip',
 *     goal: (info) => info.hasTap && (info.hasRepeat || info.hasCount) && info.ran,
 *     checklist: ['tap', 'repeatOrCount', 'ran'],  // optional
 *   }, {
 *     onChange: (info) => {},       // every edit, run, and goal change
 *   });
 *   g.getInfo(); g.run(); g.reset(); g.destroy();
 *
 * Blocks (flat list; Repeat repeats the block right under it):
 *   tap | repeat (times 2-5) | say | sound | color | count | wait
 *
 * Saved shape: localStorage['codeQuest.gadget.v1'] = {
 *   [profileId]: { [builderId]: { gadget, program: [{ type, times? }], updatedAt } }
 * }
 * The main save key (codeQuest.save.v1) is not touched.
 */

import { Art } from './art.js';
import { Sound } from './audio.js';
import { Celebrate } from './celebrate.js';
import { UI } from './ui.js';

const { escapeHTML, escapeAttr } = UI;

export const GADGET_STORAGE_KEY = 'codeQuest.gadget.v1';

const INK = '#22304f';
const FACE = '#fff8eb';
const MAX_BLOCKS = 8;
const MAX_REPEAT = 5;
const MIN_REPEAT = 2;
const MAX_ACTIONS = 40;
const DEFAULT_CHECKLIST = ['tap', 'repeatOrCount', 'ran'];
const BLOCK_ORDER = ['tap', 'repeat', 'say', 'sound', 'color', 'count', 'wait'];
const BLOCKS = {
  tap: { label: 'When tapped', sub: 'Starts when you tap', icon: 'bolt', tone: 'coral' },
  repeat: { label: 'Repeat', sub: 'Repeats the block under it', icon: 'repeat', tone: 'gold' },
  say: { label: 'Say hi', sub: 'Shows a speech bubble', icon: 'speaker', tone: 'blue' },
  sound: { label: 'Play a sound', sub: 'Makes a beep', icon: 'music', tone: 'purple' },
  color: { label: 'Change colour', sub: 'Picks a new colour', icon: 'bulb', tone: 'teal' },
  count: { label: 'Count +1', sub: 'Adds 1 to your count', icon: 'plus', tone: 'green' },
  wait: { label: 'Wait', sub: 'Pauses for a moment', icon: 'reset', tone: 'gray' },
};
const CHECKS = {
  tap: { label: 'When tapped', test: (info) => info.hasTap },
  repeatOrCount: { label: 'Repeat or count', test: (info) => info.hasRepeat || info.hasCount },
  ran: { label: 'Press Play', test: (info) => info.ran },
};

/* ------------------------------------------------------------------ */
/* Gadget drawings (inline SVG, coloured with --g-a / --g-b)            */
/* ------------------------------------------------------------------ */

function petArt() {
  return `
    <ellipse cx="100" cy="182" rx="54" ry="9" fill="${INK}" opacity=".14"/>
    <path d="M148 150 Q186 142 180 108" fill="none" stroke="${INK}" stroke-width="16" stroke-linecap="round"/>
    <path d="M148 150 Q186 142 180 108" fill="none" stroke="var(--g-a)" stroke-width="8" stroke-linecap="round"/>
    <path d="M52 72 L44 26 L86 50 Z" fill="var(--g-a)" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
    <path d="M148 72 L156 26 L114 50 Z" fill="var(--g-a)" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
    <path d="M60 68 L56 44 L79 55 Z" fill="var(--g-b)"/>
    <path d="M140 68 L144 44 L121 55 Z" fill="var(--g-b)"/>
    <ellipse cx="100" cy="116" rx="62" ry="58" fill="var(--g-a)" stroke="${INK}" stroke-width="6"/>
    <ellipse cx="100" cy="138" rx="34" ry="26" fill="var(--g-b)"/>
    <circle cx="78" cy="104" r="8" fill="${INK}"/>
    <circle cx="122" cy="104" r="8" fill="${INK}"/>
    <circle cx="81" cy="101" r="2.6" fill="#ffffff"/>
    <circle cx="125" cy="101" r="2.6" fill="#ffffff"/>
    <circle cx="62" cy="124" r="7" fill="#ff8fb8" opacity=".7"/>
    <circle cx="138" cy="124" r="7" fill="#ff8fb8" opacity=".7"/>
    <path d="M88 122 Q100 134 112 122" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    <ellipse cx="74" cy="172" rx="18" ry="10" fill="var(--g-b)" stroke="${INK}" stroke-width="5"/>
    <ellipse cx="126" cy="172" rx="18" ry="10" fill="var(--g-b)" stroke="${INK}" stroke-width="5"/>`;
}

function lightArt() {
  const rays = [
    [36, 84, 18, 84], [40, 62, 23, 56], [63, 32, 53, 17], [100, 20, 100, 2],
    [137, 32, 147, 17], [160, 62, 177, 56], [164, 84, 182, 84],
  ].map(([x1, y1, x2, y2]) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="var(--g-a)" stroke-width="8" stroke-linecap="round"/>`).join('');
  return `
    <ellipse cx="100" cy="186" rx="40" ry="7" fill="${INK}" opacity=".12"/>
    <g class="gadget-rays">${rays}</g>
    <circle cx="100" cy="88" r="52" fill="var(--g-a)" stroke="${INK}" stroke-width="6"/>
    <ellipse cx="80" cy="66" rx="16" ry="9" fill="#ffffff" opacity=".5" transform="rotate(-28 80 66)"/>
    <circle cx="82" cy="88" r="7" fill="${INK}"/>
    <circle cx="118" cy="88" r="7" fill="${INK}"/>
    <circle cx="84.5" cy="85.5" r="2.4" fill="#ffffff"/>
    <circle cx="120.5" cy="85.5" r="2.4" fill="#ffffff"/>
    <circle cx="67" cy="104" r="6" fill="#ff8fb8" opacity=".6"/>
    <circle cx="133" cy="104" r="6" fill="#ff8fb8" opacity=".6"/>
    <path d="M88 103 Q100 115 112 103" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    <rect x="78" y="134" width="44" height="16" rx="7" fill="var(--g-b)" stroke="${INK}" stroke-width="5"/>
    <rect x="84" y="150" width="32" height="14" rx="6" fill="#c3cbdd" stroke="${INK}" stroke-width="5"/>
    <circle cx="100" cy="174" r="8" fill="${INK}"/>`;
}

function alarmArt() {
  return `
    <ellipse cx="100" cy="188" rx="56" ry="8" fill="${INK}" opacity=".13"/>
    <path d="M72 162 L58 184 M128 162 L142 184" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>
    <circle cx="56" cy="186" r="8" fill="var(--g-b)" stroke="${INK}" stroke-width="5"/>
    <circle cx="144" cy="186" r="8" fill="var(--g-b)" stroke="${INK}" stroke-width="5"/>
    <path d="M32 64 Q32 26 68 31 L75 60 Z" fill="var(--g-b)" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
    <path d="M168 64 Q168 26 132 31 L125 60 Z" fill="var(--g-b)" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
    <path d="M100 56 V36" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>
    <circle cx="100" cy="30" r="11" fill="var(--g-b)" stroke="${INK}" stroke-width="5"/>
    <circle cx="100" cy="110" r="56" fill="var(--g-a)" stroke="${INK}" stroke-width="6"/>
    <circle cx="100" cy="110" r="38" fill="${FACE}" stroke="${INK}" stroke-width="5"/>
    <path d="M100 80 v6 M100 134 v6 M70 110 h6 M124 110 h6" stroke="${INK}" stroke-width="4" stroke-linecap="round" opacity=".55"/>
    <path d="M100 110 V86" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
    <path d="M100 110 L119 119" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
    <circle cx="100" cy="110" r="6" fill="${INK}"/>`;
}

function musicArt() {
  return `
    <ellipse cx="100" cy="186" rx="62" ry="8" fill="${INK}" opacity=".13"/>
    <path d="M56 34 V14 l18 -4 v19" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    <ellipse cx="51" cy="35" rx="8" ry="6" transform="rotate(-18 51 35)" fill="var(--g-b)" stroke="${INK}" stroke-width="4"/>
    <path d="M166 42 V14 l16 -3 v22" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    <ellipse cx="161" cy="43" rx="8" ry="6" transform="rotate(-18 161 43)" fill="var(--g-b)" stroke="${INK}" stroke-width="4"/>
    <path d="M62 66 Q100 32 138 66" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>
    <rect x="28" y="60" width="144" height="110" rx="22" fill="var(--g-a)" stroke="${INK}" stroke-width="6"/>
    <circle cx="68" cy="112" r="29" fill="var(--g-b)" stroke="${INK}" stroke-width="6"/>
    <circle cx="68" cy="112" r="12" fill="${INK}"/>
    <circle cx="64" cy="108" r="4" fill="#ffffff" opacity=".8"/>
    <circle cx="132" cy="112" r="29" fill="var(--g-b)" stroke="${INK}" stroke-width="6"/>
    <circle cx="132" cy="112" r="12" fill="${INK}"/>
    <circle cx="128" cy="108" r="4" fill="#ffffff" opacity=".8"/>
    <rect x="86" y="86" width="28" height="9" rx="4.5" fill="${INK}" opacity=".5"/>
    <circle cx="86" cy="152" r="6" fill="#ffd447" stroke="${INK}" stroke-width="3.5"/>
    <circle cx="114" cy="152" r="6" fill="#ff7a59" stroke="${INK}" stroke-width="3.5"/>`;
}

function counterArt() {
  return `
    <ellipse cx="100" cy="186" rx="54" ry="8" fill="${INK}" opacity=".13"/>
    <path d="M100 46 V26" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>
    <circle cx="100" cy="20" r="10" fill="var(--g-b)" stroke="${INK}" stroke-width="5"/>
    <rect x="34" y="46" width="132" height="118" rx="24" fill="var(--g-a)" stroke="${INK}" stroke-width="6"/>
    <circle cx="68" cy="72" r="9" fill="${INK}"/>
    <circle cx="132" cy="72" r="9" fill="${INK}"/>
    <circle cx="71" cy="69" r="3" fill="#ffffff"/>
    <circle cx="135" cy="69" r="3" fill="#ffffff"/>
    <rect x="50" y="88" width="100" height="56" rx="14" fill="${INK}"/>
    <text data-g-screen x="100" y="130" text-anchor="middle" font-family="Arial Rounded MT Bold, Trebuchet MS, sans-serif" font-weight="900" font-size="42" fill="var(--g-b)">0</text>
    <rect x="56" y="154" width="28" height="14" rx="7" fill="var(--g-b)" stroke="${INK}" stroke-width="5"/>
    <rect x="116" y="154" width="28" height="14" rx="7" fill="var(--g-b)" stroke="${INK}" stroke-width="5"/>`;
}

const GADGETS = {
  pet: {
    name: 'Pet',
    fullName: 'Pet',
    sound: 'pop',
    pulse: 'is-bounce',
    lines: ['Hi friend!', 'I love code!', 'Let’s play!'],
    colors: [
      { name: 'Coral', a: '#ff8a3d', b: '#ffe2b8' },
      { name: 'Mint', a: '#2fc98a', b: '#d6f8e6' },
      { name: 'Sky', a: '#3d8bff', b: '#d6e8ff' },
      { name: 'Berry', a: '#a06bff', b: '#eadfff' },
    ],
    art: petArt,
  },
  light: {
    name: 'Light',
    fullName: 'Light',
    sound: 'star',
    pulse: 'is-glow',
    lines: ['Shine bright!', 'Let there be light!', 'Ta-da!'],
    colors: [
      { name: 'Sunny', a: '#ffd447', b: '#fff0c2' },
      { name: 'Rose', a: '#ff8fb8', b: '#ffe0ec' },
      { name: 'Aqua', a: '#4fd8ff', b: '#d9f5ff' },
      { name: 'Lime', a: '#7ee06a', b: '#e0f8d9' },
    ],
    art: lightArt,
  },
  alarm: {
    name: 'Alarm',
    fullName: 'Alarm clock',
    sound: 'unlock',
    pulse: 'is-shake',
    lines: ['Ring ring!', 'Time to code!', 'Wake up!'],
    colors: [
      { name: 'Coral', a: '#ff7a59', b: '#ffd447' },
      { name: 'Teal', a: '#23c7b8', b: '#ffe98a' },
      { name: 'Grape', a: '#8467ff', b: '#ffb8e0' },
      { name: 'Blue', a: '#3d8bff', b: '#b8f0ff' },
    ],
    art: alarmArt,
  },
  music: {
    name: 'Music',
    fullName: 'Music maker',
    sound: 'win',
    pulse: 'is-bounce',
    lines: ['La la la!', 'Dance with me!', 'Feel the beat!'],
    colors: [
      { name: 'Purple', a: '#8467ff', b: '#ffd447' },
      { name: 'Coral', a: '#ff7a59', b: '#fff0c2' },
      { name: 'Teal', a: '#23c7b8', b: '#ff9ec4' },
      { name: 'Blue', a: '#3d8bff', b: '#adf0ff' },
    ],
    art: musicArt,
  },
  counter: {
    name: 'Counter',
    fullName: 'Counter',
    sound: 'tap',
    pulse: 'is-count',
    lines: ['I can count!', 'One more!', 'Numbers are fun!'],
    colors: [
      { name: 'Teal', a: '#23c7b8', b: '#ffe98a' },
      { name: 'Coral', a: '#ff8a3d', b: '#fff0c2' },
      { name: 'Blue', a: '#3d8bff', b: '#b8f0ff' },
      { name: 'Berry', a: '#a06bff', b: '#ffc2e4' },
    ],
    art: counterArt,
  },
};

/* ------------------------------------------------------------------ */
/* Small helpers                                                       */
/* ------------------------------------------------------------------ */

let blockCounter = 0;
let codePanelCounter = 0;
const SEE_CODE_KEY = 'codeQuest.seecode.v1';
const CODE_EMPTY = 'Your code will show here.';

function readSeeCode() {
  try {
    return window.localStorage.getItem(SEE_CODE_KEY) === '1';
  } catch (error) {
    return false;
  }
}

function writeSeeCode(on) {
  try {
    window.localStorage.setItem(SEE_CODE_KEY, on ? '1' : '0');
  } catch (error) {
    // Private mode or full storage: the toggle still works this session.
  }
}

/** Real code for one flat block. Returns the next block index. */
function codeBlockAt(blocks, index, depth, lines) {
  const block = blocks[index];
  if (!block) return index + 1;
  const pad = '  '.repeat(depth);
  if (block.type === 'say') lines.push(`${pad}say("hi")`);
  else if (block.type === 'sound') lines.push(`${pad}playSound()`);
  else if (block.type === 'color') lines.push(`${pad}setColour()`);
  else if (block.type === 'count') lines.push(`${pad}count = count + 1`);
  else if (block.type === 'wait') lines.push(`${pad}wait()`);
  else if (block.type === 'repeat') {
    lines.push(`${pad}repeat (${block.times}) {`);
    let next = index + 1;
    if (next < blocks.length && blocks[next] && blocks[next].type !== 'tap') {
      next = codeBlockAt(blocks, next, depth + 1, lines);
    }
    lines.push(`${pad}}`);
    return next;
  }
  return index + 1;
}

/** Real code lines for the gadget blocks. Repeat wraps the block under it. */
function codeForBlocks(program) {
  const lines = [];
  let index = 0;
  let guard = 0;
  while (index < program.length && guard < 64) {
    guard += 1;
    const block = program[index];
    if (block && block.type === 'tap') {
      lines.push('when tapped {');
      index += 1;
      while (index < program.length && guard < 64) {
        guard += 1;
        index = codeBlockAt(program, index, 1, lines);
      }
      lines.push('}');
    } else {
      index = codeBlockAt(program, index, 0, lines);
    }
  }
  return lines;
}

function makeId() {
  blockCounter += 1;
  return `gb${blockCounter}`;
}

function clampInt(value, min, max) {
  const number = Number(value);
  if (!Number.isFinite(number)) return min;
  return Math.max(min, Math.min(max, Math.round(number)));
}

function safeKey(key) {
  return typeof key === 'string' && /^[a-zA-Z0-9_-]{1,64}$/.test(key);
}

function prefersReducedMotion() {
  return typeof window !== 'undefined'
    && typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Read a saved gadget for one profile. Never throws. */
function loadSaved(profileId, builderId) {
  if (typeof window === 'undefined') return null;
  if (!safeKey(profileId) || !safeKey(builderId)) return null;
  try {
    const raw = window.localStorage.getItem(GADGET_STORAGE_KEY);
    if (!raw) return null;
    const store = JSON.parse(raw);
    const record = store && store[profileId] && store[profileId][builderId];
    return record && typeof record === 'object' ? record : null;
  } catch (error) {
    return null;
  }
}

/** Write a saved gadget for one profile. Never throws. */
function saveRecord(profileId, builderId, record) {
  if (typeof window === 'undefined') return;
  if (!safeKey(profileId) || !safeKey(builderId)) return;
  try {
    const raw = window.localStorage.getItem(GADGET_STORAGE_KEY);
    let store = raw ? JSON.parse(raw) : {};
    if (!store || typeof store !== 'object' || Array.isArray(store)) store = {};
    const mine = store[profileId] && typeof store[profileId] === 'object' ? store[profileId] : {};
    store[profileId] = { ...mine, [builderId]: record };
    window.localStorage.setItem(GADGET_STORAGE_KEY, JSON.stringify(store));
  } catch (error) {
    // Private mode or full storage: the gadget still works this session.
  }
}

/** Rebuild a clean block list from saved data. */
function sanitizeProgram(raw) {
  if (!Array.isArray(raw)) return [];
  const clean = [];
  let hasTap = false;
  for (const item of raw) {
    if (clean.length >= MAX_BLOCKS) break;
    if (!item || typeof item !== 'object') continue;
    const type = item.type;
    if (type === 'tap') {
      if (hasTap) continue;
      hasTap = true;
      clean.unshift({ id: makeId(), type: 'tap' });
    } else if (type === 'repeat') {
      clean.push({ id: makeId(), type: 'repeat', times: clampInt(item.times ?? 2, MIN_REPEAT, MAX_REPEAT) });
    } else if (type === 'say' || type === 'sound' || type === 'color' || type === 'count' || type === 'wait') {
      clean.push({ id: makeId(), type });
    }
  }
  return clean;
}

function serializeProgram(program) {
  return program.map((block) => (block.type === 'repeat' ? { type: 'repeat', times: block.times } : { type: block.type }));
}

/**
 * Flat action list a program runs. "When tapped" is a trigger, not an action.
 * A "repeat" repeats the block(s) right under it. Repeat inside Repeat works.
 */
function expandUnit(program, start, depth) {
  const block = program[start];
  if (!block) return { actions: [], next: start };
  if (block.type === 'tap') return expandUnit(program, start + 1, depth);
  if (block.type === 'repeat') {
    const inner = depth >= 3 ? { actions: [], next: start + 1 } : expandUnit(program, start + 1, depth + 1);
    const actions = [];
    for (let count = 0; count < block.times; count += 1) {
      for (const action of inner.actions) actions.push(action);
    }
    return { actions, next: Math.max(inner.next, start + 1) };
  }
  return { actions: [block], next: start + 1 };
}

function expandProgram(program) {
  const actions = [];
  let index = 0;
  let guard = 0;
  while (index < program.length && guard < 64) {
    guard += 1;
    const unit = expandUnit(program, index, 0);
    for (const action of unit.actions) {
      if (actions.length < MAX_ACTIONS) actions.push(action);
    }
    index = Math.max(unit.next, index + 1);
  }
  return actions;
}

/* ------------------------------------------------------------------ */
/* Mount                                                               */
/* ------------------------------------------------------------------ */

function mount(container, config = {}, options = {}) {
  if (!container || !(container instanceof Element)) {
    throw new Error('Gadget.mount needs a container element.');
  }
  const builderId = safeKey(config.id) ? config.id : 'gadget';
  const profileId = safeKey(config.profileId) ? config.profileId : 'guest';
  const checklistKeys = Array.isArray(config.checklist)
    ? config.checklist.filter((key) => CHECKS[key])
    : DEFAULT_CHECKLIST;
  const customGoal = typeof config.goal === 'function' ? config.goal : null;
  const noGoal = config.goal === null || config.goal === false;
  const goalFn = (info) => {
    if (noGoal) return true;
    if (customGoal) return Boolean(customGoal(info));
    return checklistKeys.every((key) => CHECKS[key].test(info));
  };
  const notifyChange = typeof options.onChange === 'function' ? options.onChange : () => {};

  const saved = options.state && typeof options.state === 'object'
    ? options.state
    : loadSaved(profileId, builderId);

  let gadgetId = saved && GADGETS[saved.gadget] ? saved.gadget : 'pet';
  let program = sanitizeProgram(saved && saved.program);
  let colorIndex = 0;
  let sayIndex = 0;
  let count = 0;
  let ran = false;
  let met = false;
  let isRunning = false;
  let destroyed = false;
  let runToken = 0;
  let bubbleTimer = 0;
  let seeCode = readSeeCode();
  codePanelCounter += 1;
  const codePanelId = `gadget-code-${builderId}-${codePanelCounter}`;
  const timeouts = new Set();

  /* ---------------- Static markup ---------------- */

  const root = document.createElement('div');
  root.className = 'gadget';
  root.dataset.gadgetId = builderId;
  root.innerHTML = `
    <div class="gadget-layout">
      <div class="gadget-playcol">
        <div class="gadget-stage" data-g-stage>
          <div class="gadget-bubble" data-g-bubble><span data-g-bubble-text>Tap me!</span></div>
          <button type="button" class="gadget-body" data-g-tap>
            <span class="gadget-art" data-g-art></span>
          </button>
          <div class="gadget-readout">
            <span class="gadget-pill gadget-pill--count" data-g-count-pill>${Art.icon('plus')}<span>Count</span><b data-g-count>0</b></span>
          </div>
        </div>
        <p class="gadget-status" data-g-status role="status" aria-live="polite"></p>
        <div class="gadget-runrow">
          <button type="button" class="btn gadget-play" data-g-action="play">${Art.icon('play')}<span data-g-play-label>Play</span></button>
          <button type="button" class="btn btn--ghost gadget-reset" data-g-action="reset">${Art.icon('reset')}<span>Reset</span></button>
        </div>
        <ul class="gadget-checks" data-g-checks aria-label="Your gadget goal"></ul>
      </div>
      <div class="gadget-buildcol">
        <div class="gadget-section">
          <div class="gadget-section-head">
            <span class="gadget-section-num" aria-hidden="true">1</span>
            <h2 class="gadget-h">Pick your gadget</h2>
          </div>
          <div class="gadget-picks" role="group" aria-label="Pick a gadget" data-g-picks></div>
        </div>
        <div class="gadget-section">
          <div class="gadget-section-head">
            <span class="gadget-section-num" aria-hidden="true">2</span>
            <h2 class="gadget-h">Tap blocks to add them</h2>
            <span class="gadget-note" data-g-full-note hidden>Full! Remove a block first.</span>
          </div>
          <div class="gadget-palette" role="group" aria-label="Add a block" data-g-palette></div>
        </div>
        <div class="gadget-section">
          <div class="gadget-section-head">
            <span class="gadget-section-num" aria-hidden="true">3</span>
            <h2 class="gadget-h">Your blocks</h2>
            <span class="gadget-blockcount" data-g-blockcount>0 blocks</span>
          </div>
          <ol class="gadget-program" data-g-program></ol>
          <button type="button" class="pg-code-toggle gadget-code-toggle" data-g-action="toggle-code" aria-expanded="false" aria-controls="${codePanelId}">
            ${Art.icon('code')}<span data-g-code-toggle>See the code</span>
          </button>
          <div class="pg-code gadget-code" id="${codePanelId}" data-g-code hidden>
            <pre class="pg-code-pre"><code data-g-code-text></code></pre>
          </div>
        </div>
      </div>
    </div>`;

  container.innerHTML = '';
  container.appendChild(root);

  const stageEl = root.querySelector('[data-g-stage]');
  const bubbleEl = root.querySelector('[data-g-bubble]');
  const bubbleTextEl = root.querySelector('[data-g-bubble-text]');
  const bodyEl = root.querySelector('[data-g-tap]');
  const artEl = root.querySelector('[data-g-art]');
  const countPillEl = root.querySelector('[data-g-count-pill]');
  const countEl = root.querySelector('[data-g-count]');
  const statusEl = root.querySelector('[data-g-status]');
  const playBtn = root.querySelector('[data-g-action="play"]');
  const playLabelEl = root.querySelector('[data-g-play-label]');
  const checksEl = root.querySelector('[data-g-checks]');
  const picksEl = root.querySelector('[data-g-picks]');
  const paletteEl = root.querySelector('[data-g-palette]');
  const fullNoteEl = root.querySelector('[data-g-full-note]');
  const blockCountEl = root.querySelector('[data-g-blockcount]');
  const programEl = root.querySelector('[data-g-program]');
  const codeToggleEl = root.querySelector('[data-g-action="toggle-code"]');
  const codeToggleLabelEl = root.querySelector('[data-g-code-toggle]');
  const codePanelEl = root.querySelector('[data-g-code]');
  const codeTextEl = root.querySelector('[data-g-code-text]');

  const currentGadget = () => GADGETS[gadgetId] || GADGETS.pet;

  /* ---------------- Timers ---------------- */

  function later(callback, delay) {
    const id = window.setTimeout(() => {
      timeouts.delete(id);
      if (!destroyed) callback();
    }, delay);
    timeouts.add(id);
    return id;
  }

  function clearTimers() {
    for (const id of timeouts) window.clearTimeout(id);
    timeouts.clear();
  }

  function wait(ms) {
    return new Promise((resolve) => window.setTimeout(resolve, ms));
  }

  /* ---------------- Info ---------------- */

  function computeInfo() {
    const serialized = serializeProgram(program);
    return {
      gadget: gadgetId,
      program: serialized,
      blockCount: program.length,
      hasTap: program.some((block) => block.type === 'tap'),
      hasRepeat: program.some((block) => block.type === 'repeat'),
      hasCount: program.some((block) => block.type === 'count'),
      hasVariable: program.some((block) => block.type === 'count'),
      ran,
      met,
    };
  }

  function persist() {
    saveRecord(profileId, builderId, {
      gadget: gadgetId,
      program: serializeProgram(program),
      updatedAt: new Date().toISOString(),
    });
  }

  /* ---------------- Stage drawing ---------------- */

  function setStatus(text, tone = '') {
    statusEl.textContent = text || '';
    statusEl.dataset.tone = tone;
  }

  function applyColor() {
    const gadget = currentGadget();
    const color = gadget.colors[colorIndex % gadget.colors.length];
    stageEl.style.setProperty('--g-a', color.a);
    stageEl.style.setProperty('--g-b', color.b);
  }

  function renderGadget() {
    const gadget = currentGadget();
    artEl.innerHTML = `<svg viewBox="0 0 200 200" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">${gadget.art()}</svg>`;
    bodyEl.setAttribute('aria-label', `Tap your ${gadget.fullName.toLowerCase()}`);
    applyColor();
    updateCount(count, false);
  }

  function updateCount(next, animate) {
    count = next;
    countEl.textContent = String(count);
    countPillEl.classList.toggle('is-on', count > 0);
    const screen = artEl.querySelector('[data-g-screen]');
    if (screen) screen.textContent = String(count);
    if (animate) {
      countPillEl.classList.remove('is-pop');
      void countPillEl.offsetWidth;
      countPillEl.classList.add('is-pop');
    }
  }

  function pulse(kind, ms = 560) {
    bodyEl.classList.remove(kind);
    void bodyEl.offsetWidth;
    bodyEl.classList.add(kind);
    later(() => bodyEl.classList.remove(kind), ms);
  }

  function hideBubble() {
    window.clearTimeout(bubbleTimer);
    bubbleEl.classList.remove('is-on');
    bubbleTextEl.textContent = 'Tap me!';
  }

  function sayLine() {
    const lines = currentGadget().lines;
    const line = lines[sayIndex % lines.length];
    sayIndex += 1;
    return line;
  }

  function showBubble(text) {
    window.clearTimeout(bubbleTimer);
    bubbleTextEl.textContent = text;
    bubbleEl.classList.remove('is-on');
    void bubbleEl.offsetWidth;
    bubbleEl.classList.add('is-on');
    bubbleTimer = later(() => {
      bubbleEl.classList.remove('is-on');
      bubbleTextEl.textContent = 'Tap me!';
    }, 1700);
  }

  function defaultReaction() {
    const gadget = currentGadget();
    pulse(gadget.pulse);
    Sound.play(gadget.sound);
    showBubble(sayLine());
  }

  function scrollStageIntoView() {
    try {
      stageEl.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'center' });
    } catch (error) {
      try { stageEl.scrollIntoView(); } catch (ignored) { /* ignore */ }
    }
  }

  /* ---------------- Picker ---------------- */

  function renderPicks() {
    picksEl.innerHTML = Object.keys(GADGETS).map((key) => {
      const gadget = GADGETS[key];
      const selected = key === gadgetId;
      const color = gadget.colors[0];
      return `<button type="button" class="gadget-pick${selected ? ' is-selected' : ''}" data-g-pick="${key}" aria-pressed="${selected ? 'true' : 'false'}" aria-label="${escapeAttr(gadget.fullName)}">
        <span class="gadget-pick-art" style="--g-a:${color.a};--g-b:${color.b};" aria-hidden="true"><svg viewBox="0 0 200 200" focusable="false" xmlns="http://www.w3.org/2000/svg">${gadget.art()}</svg></span>
        <span class="gadget-pick-name">${escapeHTML(gadget.name)}</span>
      </button>`;
    }).join('');
  }

  function pickGadget(nextId) {
    if (isRunning || destroyed) return;
    if (!GADGETS[nextId]) return;
    if (nextId === gadgetId) {
      defaultReaction();
      return;
    }
    gadgetId = nextId;
    colorIndex = 0;
    sayIndex = 0;
    count = 0;
    hideBubble();
    renderPicks();
    renderGadget();
    Sound.play('pop');
    setStatus(`New gadget: ${currentGadget().fullName}. Your blocks stay!`, '');
    persist();
    evaluate();
  }

  /* ---------------- Palette ---------------- */

  function renderPalette() {
    const full = program.length >= MAX_BLOCKS;
    const hasTap = program.some((block) => block.type === 'tap');
    paletteEl.innerHTML = BLOCK_ORDER.map((type) => {
      const def = BLOCKS[type];
      const disabled = type === 'tap' ? hasTap : full;
      return `<button type="button" class="gadget-chip gadget-tone--${def.tone}" data-g-add="${type}" aria-label="Add ${escapeAttr(def.label)} block"${disabled ? ' disabled' : ''}>
        <span class="gadget-chip-icon">${Art.icon(def.icon)}</span>
        <span class="gadget-chip-text">${escapeHTML(def.label)}</span>
      </button>`;
    }).join('');
    fullNoteEl.hidden = !full;
  }

  /* ---------------- Program ---------------- */

  function blockHTML(block, index) {
    const def = BLOCKS[block.type];
    if (!def) return '';
    const isTap = block.type === 'tap';
    const isRepeat = block.type === 'repeat';
    const underRepeat = index > 0
      && program[index - 1].type === 'repeat'
      && !isTap
      && !isRepeat;
    const minIndex = program[0] && program[0].type === 'tap' ? 1 : 0;
    const canUp = !isTap && index > minIndex;
    const canDown = !isTap && index < program.length - 1;
    const needsBlock = isRepeat && index === program.length - 1;
    const label = isRepeat ? `Repeat ${block.times} times` : def.label;
    const sub = needsBlock ? 'Put a block under me!' : def.sub;
    const classes = ['gadget-block', `gadget-tone--${def.tone}`];
    if (underRepeat) classes.push('is-under-repeat');
    if (needsBlock) classes.push('is-waiting');

    const stepper = isRepeat
      ? `<span class="gadget-stepper">
          <button type="button" class="gadget-mini gadget-mini--step" data-g-act="repeat-dec" data-g-id="${block.id}" aria-label="Repeat fewer times"${block.times <= MIN_REPEAT ? ' disabled' : ''}>${Art.icon('minus')}</button>
          <span class="gadget-repeat-num" aria-hidden="true">${block.times}</span>
          <button type="button" class="gadget-mini gadget-mini--step" data-g-act="repeat-inc" data-g-id="${block.id}" aria-label="Repeat more times"${block.times >= MAX_REPEAT ? ' disabled' : ''}>${Art.icon('plus')}</button>
        </span>`
      : '';

    const moveButtons = isTap
      ? ''
      : `<button type="button" class="gadget-mini gadget-mini--up" data-g-act="up" data-g-id="${block.id}" aria-label="Move ${escapeAttr(label)} up"${canUp ? '' : ' disabled'}>${Art.icon('arrow-left')}</button>
        <button type="button" class="gadget-mini gadget-mini--down" data-g-act="down" data-g-id="${block.id}" aria-label="Move ${escapeAttr(label)} down"${canDown ? '' : ' disabled'}>${Art.icon('arrow-left')}</button>`;

    return `<li class="${classes.join(' ')}" data-g-block="${block.id}">
      <div class="gadget-block-main">
        <span class="gadget-block-icon" aria-hidden="true">${Art.icon(def.icon)}</span>
        <span class="gadget-block-text">
          <span class="gadget-block-label">${escapeHTML(label)}</span>
          <span class="gadget-block-sub">${escapeHTML(sub)}</span>
        </span>
      </div>
      <div class="gadget-block-ctrl">
        ${stepper}
        <span class="gadget-ctrl-gap"></span>
        ${moveButtons}
        <button type="button" class="gadget-mini gadget-mini--x" data-g-act="remove" data-g-id="${block.id}" aria-label="Remove ${escapeAttr(label)} block">${Art.icon('x')}</button>
      </div>
    </li>`;
  }

  function updateCode() {
    const lines = codeForBlocks(program);
    const empty = lines.length === 0;
    codeTextEl.textContent = empty ? CODE_EMPTY : lines.join('\n');
    codePanelEl.dataset.empty = empty ? 'true' : 'false';
  }

  function renderCodeToggle() {
    codeToggleLabelEl.textContent = seeCode ? 'Hide code' : 'See the code';
    codeToggleEl.setAttribute('aria-expanded', seeCode ? 'true' : 'false');
    codeToggleEl.classList.toggle('is-on', seeCode);
    codePanelEl.hidden = !seeCode;
  }

  function toggleCode() {
    seeCode = !seeCode;
    writeSeeCode(seeCode);
    renderCodeToggle();
  }

  function renderProgram() {
    if (!program.length) {
      programEl.innerHTML = `<li class="gadget-empty">${Art.icon('plus')}<span>No blocks yet. Tap a block above to add it!</span></li>`;
    } else {
      programEl.innerHTML = program.map((block, index) => blockHTML(block, index)).join('');
    }
    blockCountEl.textContent = `${program.length} block${program.length === 1 ? '' : 's'}`;
    root.classList.toggle('is-full', program.length >= MAX_BLOCKS);
    updateCode();
  }

  function renderChecks(info) {
    const keys = noGoal ? [] : checklistKeys;
    checksEl.hidden = keys.length === 0;
    checksEl.innerHTML = keys.map((key) => {
      const def = CHECKS[key];
      const done = Boolean(def.test(info));
      return `<li class="gadget-check${done ? ' is-done' : ''}">${Art.icon(done ? 'check' : 'flag')}<span>${escapeHTML(def.label)}</span></li>`;
    }).join('');
  }

  function updateRunButton() {
    playBtn.disabled = isRunning;
    playLabelEl.textContent = isRunning ? 'Playing…' : 'Play';
    root.classList.toggle('is-running', isRunning);
    bodyEl.setAttribute('aria-disabled', isRunning ? 'true' : 'false');
  }

  /* ---------------- Goal ---------------- */

  function evaluate({ initial = false } = {}) {
    const info = computeInfo();
    const nextMet = goalFn(info);
    const justMet = nextMet && !met;
    if (nextMet) met = true;
    info.met = met;
    if (justMet && !initial) {
      Sound.play('star');
      Celebrate.sparkles(stageEl, { count: 14, originX: 50, originY: 40, spread: 120 });
      setStatus('Goal complete! Your gadget works!', 'success');
    }
    renderPalette();
    renderProgram();
    renderChecks(info);
    updateRunButton();
    notifyChange(info);
    return info;
  }

  function afterEdit() {
    ran = false;
    persist();
    evaluate();
  }

  /* ---------------- Program editing ---------------- */

  function addBlock(type) {
    if (isRunning || destroyed || !BLOCKS[type]) return;
    if (type === 'tap') {
      if (program.some((block) => block.type === 'tap')) {
        Sound.play('click');
        setStatus('You already have a When tapped block at the top.', '');
        return;
      }
      program.unshift({ id: makeId(), type: 'tap' });
    } else {
      if (program.length >= MAX_BLOCKS) {
        Sound.play('oops');
        setStatus(`Your gadget is full (${MAX_BLOCKS} blocks). Remove one to add another.`, 'warn');
        return;
      }
      program.push(type === 'repeat' ? { id: makeId(), type: 'repeat', times: 2 } : { id: makeId(), type });
    }
    Sound.play(type === 'repeat' || type === 'tap' ? 'pop' : 'tap');
    setStatus('Block added. Press Play to run your gadget!', '');
    afterEdit();
  }

  function findBlock(id) {
    return program.find((block) => block.id === id) || null;
  }

  function handleBlockAction(action, id) {
    if (isRunning || destroyed) return;
    const block = findBlock(id);
    if (!block) return;
    const index = program.indexOf(block);

    if (action === 'remove') {
      program.splice(index, 1);
      Sound.play('click');
      setStatus('Block removed.', '');
      afterEdit();
      return;
    }

    if (action === 'repeat-inc' || action === 'repeat-dec') {
      if (block.type !== 'repeat') return;
      const next = clampInt(block.times + (action === 'repeat-inc' ? 1 : -1), MIN_REPEAT, MAX_REPEAT);
      if (next === block.times) return;
      block.times = next;
      Sound.play('tap');
      setStatus(`Repeat ${next} times.`, '');
      afterEdit();
      return;
    }

    if (action === 'up' || action === 'down') {
      if (block.type === 'tap') return;
      const minIndex = program[0] && program[0].type === 'tap' ? 1 : 0;
      const target = action === 'up' ? index - 1 : index + 1;
      if (target < minIndex || target >= program.length) return;
      program.splice(index, 1);
      program.splice(target, 0, block);
      Sound.play('step');
      setStatus(action === 'up' ? 'Block moved up.' : 'Block moved down.', '');
      afterEdit();
    }
  }

  function clearBlockEffects() {
    bodyEl.classList.remove('is-bounce', 'is-shake', 'is-glow', 'is-count', 'is-wait');
  }

  function resetGadget({ quiet = false } = {}) {
    if (isRunning || destroyed) return;
    runToken += 1;
    colorIndex = 0;
    sayIndex = 0;
    hideBubble();
    clearBlockEffects();
    applyColor();
    updateCount(0, false);
    if (!quiet) {
      Sound.play('click');
      setStatus('Gadget reset. Press Play to run it again!', '');
    }
  }

  /* ---------------- Running ---------------- */

  async function performAction(action, delay) {
    const gadget = currentGadget();
    if (action.type === 'say') {
      showBubble(sayLine());
      pulse('is-bounce');
      Sound.play('click');
      await wait(Math.max(delay, 420));
    } else if (action.type === 'sound') {
      Sound.play(gadget.sound);
      pulse(gadget.pulse);
      await wait(delay);
    } else if (action.type === 'color') {
      colorIndex = (colorIndex + 1) % gadget.colors.length;
      applyColor();
      pulse('is-glow');
      Sound.play('turn');
      await wait(delay);
    } else if (action.type === 'count') {
      updateCount(count + 1, true);
      pulse(gadget.pulse === 'is-count' ? 'is-count' : 'is-bounce');
      Sound.play('tap');
      await wait(delay);
    } else if (action.type === 'wait') {
      pulse('is-wait');
      await wait(Math.max(delay, 700));
    } else {
      await wait(delay);
    }
  }

  async function runProgram(source) {
    if (isRunning || destroyed) return;
    Sound.unlock();
    const actions = expandProgram(program);
    if (!actions.length) {
      defaultReaction();
      if (program.some((block) => block.type === 'tap')) {
        setStatus('Add blocks under When tapped to make it do more!', 'warn');
      } else if (source === 'play') {
        setStatus('Add a block first, then press Play!', 'warn');
      } else {
        setStatus('Tap blocks to add them. Then press Play!', '');
      }
      return;
    }

    const token = ++runToken;
    isRunning = true;
    window.clearTimeout(bubbleTimer);
    bubbleEl.classList.remove('is-on');
    bubbleTextEl.textContent = 'Tap me!';
    clearBlockEffects();
    if (source === 'play') {
      colorIndex = 0;
      sayIndex = 0;
      applyColor();
      updateCount(0, false);
    }
    updateRunButton();
    if (source === 'play') {
      setStatus('Your gadget is running…', 'run');
      scrollStageIntoView();
    }

    const delay = Math.max(240, Math.min(460, Math.round(3800 / actions.length)));
    for (const action of actions) {
      if (destroyed || token !== runToken) return;
      await performAction(action, delay);
    }
    if (destroyed || token !== runToken) return;

    isRunning = false;
    ran = true;
    evaluate();
    if (statusEl.dataset.tone !== 'success') {
      setStatus(source === 'tap' ? 'Your gadget ran! Tap again to play.' : 'Nice! Your gadget ran. Tap it to play!', 'success');
    }
  }

  function handlePlay() {
    if (isRunning || destroyed) return;
    runProgram('play');
  }

  function handleGadgetTap() {
    if (isRunning || destroyed) return;
    runProgram('tap');
  }

  /* ---------------- Events ---------------- */

  function onClick(event) {
    if (destroyed) return;

    const pickBtn = event.target.closest('[data-g-pick]');
    if (pickBtn) {
      pickGadget(pickBtn.dataset.gPick);
      return;
    }

    const addBtn = event.target.closest('[data-g-add]');
    if (addBtn) {
      if (!addBtn.disabled) addBlock(addBtn.dataset.gAdd);
      return;
    }

    const actBtn = event.target.closest('[data-g-act]');
    if (actBtn) {
      if (!actBtn.disabled) handleBlockAction(actBtn.dataset.gAct, actBtn.dataset.gId);
      return;
    }

    const tapBtn = event.target.closest('[data-g-tap]');
    if (tapBtn) {
      handleGadgetTap();
      return;
    }

    const actionBtn = event.target.closest('[data-g-action]');
    if (!actionBtn || actionBtn.disabled) return;
    if (actionBtn.dataset.gAction === 'toggle-code') toggleCode();
    else if (actionBtn.dataset.gAction === 'play') handlePlay();
    else if (actionBtn.dataset.gAction === 'reset') resetGadget();
  }

  root.addEventListener('click', onClick);

  /* ---------------- Start ---------------- */

  renderPicks();
  renderGadget();
  hideBubble();
  setStatus('Pick a gadget, add blocks, then press Play!', '');
  evaluate({ initial: true });
  renderCodeToggle();

  return {
    destroy() {
      if (destroyed) return;
      destroyed = true;
      runToken += 1;
      isRunning = false;
      clearTimers();
      root.removeEventListener('click', onClick);
      root.remove();
    },
    getInfo() {
      return computeInfo();
    },
    run() {
      return runProgram('play');
    },
    reset() {
      resetGadget();
    },
  };
}

export const Gadget = {
  mount,
  expandProgram,
  storageKey: GADGET_STORAGE_KEY,
};
