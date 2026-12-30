/**
 * Code Quest — typed-code playground ("Type It").
 * Owns: the code box where a child types real code words, the helper buttons
 * that insert words at the cursor, the line parser with friendly messages,
 * running the typed code on a Bolt grid, and saving typed programs under
 * localStorage key `codeQuest.typeit.v1` (keyed by profile id).
 *
 * Usage:
 *   const ti = TypeIt.mount(container, config, {
 *     profileId: 'pip',
 *     onSolved: () => {},          // called when Bolt lands on the star
 *   });
 *   ti.destroy();
 *
 * Commands, one per line (letters and numbers only, so a phone keyboard is enough):
 *   move        one step forward
 *   move 3      three steps forward     (forward is accepted too)
 *   left        turn left in place      (turn left is accepted too)
 *   right       turn right in place     (turn right is accepted too)
 *   repeat 4    do the lines below 4 times
 *   if blocked  do the lines below only when a rock or the edge is ahead
 *   else        (inside an if) do these lines when the way is clear
 *   end         close a repeat or an if
 * Repeats nest up to 2 deep, and repeat and if can go inside each other up
 * to 3 blocks deep. Capital letters, extra spaces and blank lines are
 * ignored. Unknown words, a missing end and similar mistakes get a message
 * that points at the line number, in kid words.
 *
 * Config shape: { id, cols, rows, start:{col,row,facing}, goal:{col,row},
 *                 obstacles?, allowRepeat?, starter?, winText?, hint?, ariaLabel? }
 */

import { Art } from './art.js';
import { Sound } from './audio.js';
import { Celebrate } from './celebrate.js';

const STORAGE_KEY = 'codeQuest.typeit.v1';
const FACING = { north: 0, east: 1, south: 2, west: 3 };
const FACING_NAMES = ['north', 'east', 'south', 'west'];
const ROTATION = { 0: 0, 1: 90, 2: 180, 3: 270 };
const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const MAX_REPEAT_DEPTH = 2;
const MAX_BLOCK_DEPTH = 3;
const MAX_REPEAT_COUNT = 9;
const MAX_MOVE_COUNT = 8;
const MAX_ACTIONS = 200;
const MAX_CODE_LENGTH = 2000;
const MIN_LINES = 5;
const MAX_VISIBLE_LINES = 14;

export const TYPEIT_KEYS = [
  { word: 'move', label: 'Move', icon: 'move', tone: 'blue', insert: 'move', needsRepeat: false },
  { word: 'left', label: 'Left', icon: 'turn-left', tone: 'purple', insert: 'left', needsRepeat: false },
  { word: 'right', label: 'Right', icon: 'turn-right', tone: 'coral', insert: 'right', needsRepeat: false },
  { word: 'repeat', label: 'Repeat', icon: 'repeat', tone: 'gold', insert: 'repeat ', needsRepeat: true },
  { word: 'if blocked', label: 'If blocked', icon: 'question', tone: 'teal', insert: 'if blocked', needsRepeat: false },
  { word: 'else', label: 'Else', icon: 'shuffle', tone: 'pink', insert: 'else', needsRepeat: false },
  { word: 'end', label: 'End', icon: 'check', tone: 'teal', insert: 'end', needsRepeat: false },
];

/* ------------------------------------------------------------------ */
/* Small helpers                                                       */
/* ------------------------------------------------------------------ */

function safeId(value) {
  return typeof value === 'string' && /^[a-zA-Z0-9_-]{1,64}$/.test(value);
}

function clampInt(value, min, max) {
  const number = Number(value);
  if (!Number.isFinite(number)) return min;
  return Math.max(min, Math.min(max, Math.round(number)));
}

function prefersReducedMotion() {
  return typeof window !== 'undefined'
    && typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function escapeAttr(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\"/g, '&quot;');
}

/* ------------------------------------------------------------------ */
/* Saved typed programs: localStorage `codeQuest.typeit.v1`            */
/* { version: 1, profiles: { pip: { [puzzleId]: { code, solved, updatedAt } } } } */
/* ------------------------------------------------------------------ */

function makeEmptyStore() {
  return { version: 1, profiles: {} };
}

function sanitizeStore(raw) {
  const clean = makeEmptyStore();
  if (!raw || typeof raw !== 'object' || !raw.profiles || typeof raw.profiles !== 'object') return clean;
  for (const [profileId, programs] of Object.entries(raw.profiles)) {
    if (!safeId(profileId) || !programs || typeof programs !== 'object') continue;
    const out = {};
    for (const [puzzleId, record] of Object.entries(programs)) {
      if (!safeId(puzzleId) || !record || typeof record !== 'object') continue;
      out[puzzleId] = {
        code: typeof record.code === 'string' ? record.code.slice(0, MAX_CODE_LENGTH) : '',
        solved: record.solved === true,
        updatedAt: typeof record.updatedAt === 'string' ? record.updatedAt : null,
      };
    }
    clean.profiles[profileId] = out;
  }
  return clean;
}

function readStore() {
  try {
    const text = window.localStorage.getItem(STORAGE_KEY);
    if (!text) return makeEmptyStore();
    return sanitizeStore(JSON.parse(text));
  } catch (error) {
    return makeEmptyStore();
  }
}

function getSaved(profileId, puzzleId) {
  if (!safeId(profileId) || !safeId(puzzleId)) return null;
  const store = readStore();
  const record = store.profiles[profileId] && store.profiles[profileId][puzzleId];
  return record ? { ...record } : null;
}

function saveTyped(profileId, puzzleId, data) {
  if (!safeId(profileId) || !safeId(puzzleId)) return;
  const store = readStore();
  if (!store.profiles[profileId]) store.profiles[profileId] = {};
  store.profiles[profileId][puzzleId] = {
    code: typeof data.code === 'string' ? data.code.slice(0, MAX_CODE_LENGTH) : '',
    solved: data.solved === true,
    updatedAt: new Date().toISOString(),
  };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch (error) {
    // Private mode or full storage: keep playing with the in-memory copy.
  }
}

/* ------------------------------------------------------------------ */
/* Config                                                              */
/* ------------------------------------------------------------------ */

function normalizeConfig(config = {}) {
  const cols = clampInt(config.cols ?? 5, 2, 8);
  const rows = clampInt(config.rows ?? 5, 2, 8);
  const startFacing = FACING[config.start && config.start.facing] !== undefined ? config.start.facing : 'east';
  const start = {
    col: clampInt(config.start && config.start.col, 0, cols - 1),
    row: clampInt(config.start && config.start.row, 0, rows - 1),
    facing: startFacing,
  };
  const goal = {
    col: clampInt(config.goal && config.goal.col, 0, cols - 1),
    row: clampInt(config.goal && config.goal.row, 0, rows - 1),
  };
  if (goal.col === start.col && goal.row === start.row) {
    goal.col = (start.col + 1) % cols;
    goal.row = start.row;
  }
  const rawObstacles = Array.isArray(config.obstacles) ? config.obstacles : [];
  const seen = new Set();
  const obstacles = [];
  for (const item of rawObstacles) {
    if (!item || !Number.isFinite(Number(item.col)) || !Number.isFinite(Number(item.row))) continue;
    const cell = { col: clampInt(item.col, 0, cols - 1), row: clampInt(item.row, 0, rows - 1) };
    const key = `${cell.col},${cell.row}`;
    if (key === `${start.col},${start.row}` || key === `${goal.col},${goal.row}` || seen.has(key)) continue;
    seen.add(key);
    obstacles.push(cell);
  }
  const id = safeId(config.id) ? config.id : 'typeit';
  return {
    id,
    cols,
    rows,
    start,
    goal,
    obstacles,
    allowRepeat: config.allowRepeat === true,
    starter: typeof config.starter === 'string' ? config.starter.replace(/\r\n?/g, '\n').slice(0, MAX_CODE_LENGTH) : '',
    winText: typeof config.winText === 'string' && config.winText ? config.winText : 'You did it! Bolt reached the star!',
    hint: typeof config.hint === 'string' ? config.hint : '',
    ariaLabel: typeof config.ariaLabel === 'string' && config.ariaLabel
      ? config.ariaLabel
      : `A ${cols} by ${rows} grid. Bolt starts at the start marker. Help Bolt reach the star.`,
  };
}

/* ------------------------------------------------------------------ */
/* Parser: typed code words -> flat list of actions                    */
/* ------------------------------------------------------------------ */

/**
 * Parse typed code. Returns:
 *   { ok: true, actions: ['move', 'turn-left', ...] }
 *   { ok: false, line: N, message: 'kid-friendly message' }  (line 0 = whole box)
 */
export function parseProgram(source, { allowRepeat = true } = {}) {
  const lines = String(source ?? '').replace(/\r\n?/g, '\n').split('\n');
  const root = [];
  const stack = [];
  let multiplier = 1;
  let plannedActions = 0;

  const fail = (line, message) => ({ ok: false, line, message });
  const unknownWord = (line, word) => fail(
    line,
    `I don't know the word '${word}' on line ${line}. Try move, left, right, repeat or if blocked.`,
  );

  function addNode(node, line, cost) {
    plannedActions += cost * multiplier;
    if (plannedActions > MAX_ACTIONS) {
      return fail(line, `Line ${line}: this code is very long. Use fewer steps or fewer repeats and try again.`);
    }
    const body = stack.length ? stack[stack.length - 1].body : root;
    body.push(node);
    return null;
  }

  for (let index = 0; index < lines.length; index += 1) {
    const lineNo = index + 1;
    const raw = lines[index].trim();
    if (!raw) continue;
    const parts = raw.toLowerCase().replace(/\s+/g, ' ').split(' ');
    const word = parts[0];
    let problem = null;

    if (word === 'move' || word === 'forward') {
      let count = 1;
      if (parts.length === 2) {
        if (!/^\d+$/.test(parts[1])) {
          return fail(lineNo, `Line ${lineNo}: ${word} needs a number like ${word} 3.`);
        }
        count = Number(parts[1]);
        if (count < 1 || count > MAX_MOVE_COUNT) {
          return fail(lineNo, `Line ${lineNo}: ${word} can go from 1 to ${MAX_MOVE_COUNT} steps. Try ${word} 3.`);
        }
      } else if (parts.length > 2) {
        return fail(lineNo, `Line ${lineNo}: ${word} needs just one number, like ${word} 3.`);
      }
      for (let step = 0; step < count; step += 1) {
        problem = addNode({ type: 'move' }, lineNo, 1);
        if (problem) return problem;
      }
    } else if (word === 'left' || word === 'right') {
      if (parts.length > 1) {
        return fail(lineNo, `Line ${lineNo}: type ${word} by itself, or type turn ${word}.`);
      }
      problem = addNode({ type: word === 'left' ? 'turn-left' : 'turn-right' }, lineNo, 1);
      if (problem) return problem;
    } else if (word === 'turn') {
      if (parts.length === 1) {
        return fail(lineNo, `Line ${lineNo}: type turn left or turn right.`);
      }
      if (parts.length === 2 && (parts[1] === 'left' || parts[1] === 'right')) {
        problem = addNode({ type: parts[1] === 'left' ? 'turn-left' : 'turn-right' }, lineNo, 1);
        if (problem) return problem;
      } else {
        return fail(lineNo, `Line ${lineNo}: try turn left or turn right.`);
      }
    } else if (word === 'if' || word === 'ifblocked') {
      // Accept: if blocked · ifblocked · if blocked then · ifblocked then
      const rest = parts.slice(1);
      let ok = false;
      if (word === 'ifblocked') {
        ok = rest.length === 0 || (rest.length === 1 && rest[0] === 'then');
      } else {
        ok = rest[0] === 'blocked' && (rest.length === 1 || (rest.length === 2 && rest[1] === 'then'));
      }
      if (!ok) {
        return fail(lineNo, `Line ${lineNo}: type if blocked on its own line. Try: if blocked`);
      }
      if (stack.length >= MAX_BLOCK_DEPTH) {
        return fail(lineNo, `Line ${lineNo}: blocks can only go 3 deep. Take out one repeat or if.`);
      }
      const node = { type: 'if', then: [], else: [], line: lineNo };
      const body = stack.length ? stack[stack.length - 1].body : root;
      body.push(node);
      stack.push({ kind: 'if', node, body: node.then, line: lineNo, seenElse: false });
    } else if (word === 'repeat') {
      if (!allowRepeat) {
        return fail(lineNo, `Line ${lineNo}: repeat is not ready for this puzzle yet. Try move, left or right.`);
      }
      let count = 0;
      if (parts.length === 1) {
        return fail(lineNo, `Line ${lineNo}: tell repeat how many times. Try repeat 3.`);
      }
      if (parts.length !== 2 || !/^\d+$/.test(parts[1])) {
        return fail(lineNo, `Line ${lineNo}: repeat needs a number from 1 to ${MAX_REPEAT_COUNT}. Try repeat 3.`);
      }
      count = Number(parts[1]);
      if (count < 1 || count > MAX_REPEAT_COUNT) {
        return fail(lineNo, `Line ${lineNo}: repeat needs a number from 1 to ${MAX_REPEAT_COUNT}. Try repeat 3.`);
      }
      if (stack.filter((frame) => frame.kind === 'repeat').length >= MAX_REPEAT_DEPTH) {
        return fail(lineNo, `Line ${lineNo}: repeats can only go 2 deep. Take out one repeat.`);
      }
      if (stack.length >= MAX_BLOCK_DEPTH) {
        return fail(lineNo, `Line ${lineNo}: blocks can only go 3 deep. Take out one repeat or if.`);
      }
      const node = { type: 'repeat', count, body: [], line: lineNo };
      const body = stack.length ? stack[stack.length - 1].body : root;
      body.push(node);
      stack.push({ kind: 'repeat', node, body: node.body, line: lineNo });
      multiplier *= count;
    } else if (word === 'else') {
      if (parts.length > 1) {
        return fail(lineNo, `Line ${lineNo}: type else by itself.`);
      }
      const top = stack[stack.length - 1];
      if (!top || top.kind !== 'if') {
        return fail(lineNo, `Line ${lineNo}: else goes inside an if blocked block, before end.`);
      }
      if (top.seenElse) {
        return fail(lineNo, `Line ${lineNo}: this if already has an else.`);
      }
      top.seenElse = true;
      top.body = top.node.else;
    } else if (word === 'end') {
      if (parts.length > 1) {
        return fail(lineNo, `Line ${lineNo}: type end by itself to close a repeat or if.`);
      }
      if (!stack.length) {
        return fail(lineNo, `Line ${lineNo}: this end has no repeat or if to close.`);
      }
      const closed = stack.pop();
      if (closed.kind === 'repeat') {
        multiplier = Math.max(1, Math.round(multiplier / closed.node.count));
      }
    } else {
      return unknownWord(lineNo, raw.split(/\s+/)[0]);
    }
  }

  if (stack.length) {
    const open = stack[stack.length - 1];
    if (open.kind === 'if') {
      return fail(open.line, `Line ${open.line}: this if has no end. Type end to close it.`);
    }
    return fail(open.line, `Line ${open.line}: this repeat has no end.`);
  }

  const actions = [];
  expand(root, actions);
  if (!actions.length) {
    return fail(0, 'Type some code first, like move or move 3, then press Run!');
  }
  return { ok: true, actions, program: root };
}

function expand(nodes, out) {
  for (const node of nodes) {
    if (out.length > MAX_ACTIONS) break;
    if (node.type === 'repeat') {
      for (let count = 0; count < node.count; count += 1) {
        expand(node.body, out);
        if (out.length > MAX_ACTIONS) break;
      }
    } else if (node.type === 'if') {
      expand(node.then, out);
      expand(node.else, out);
    } else {
      out.push(node.type);
    }
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

function mount(container, config = {}, options = {}) {
  if (!container || !(container instanceof Element)) {
    throw new Error('TypeIt.mount needs a container element.');
  }
  const cfg = normalizeConfig(config);
  const profileId = safeId(options.profileId) ? options.profileId : null;
  const notifySolved = typeof options.onSolved === 'function' ? options.onSolved : () => {};
  const saved = options.state && typeof options.state === 'object'
    ? options.state
    : (profileId ? getSaved(profileId, cfg.id) : null);

  const startBot = { col: cfg.start.col, row: cfg.start.row, facing: FACING[cfg.start.facing] };
  let bot = { ...startBot };
  let everSolved = Boolean(saved && saved.solved === true);
  let isRunning = false;
  let destroyed = false;
  let runToken = 0;
  let failedRuns = 0;
  let errorLine = 0;

  const isObstacle = (col, row) => cfg.obstacles.some((item) => item.col === col && item.row === row);
  const cellX = (col) => ((col + 0.5) / cfg.cols) * 100;
  const cellY = (row) => ((row + 0.5) / cfg.rows) * 100;
  const wait = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));

  /* ---------------- Static markup ---------------- */

  let cellsHTML = '';
  for (let row = 0; row < cfg.rows; row += 1) {
    for (let col = 0; col < cfg.cols; col += 1) {
      const index = row * cfg.cols + col;
      const shade = (row + col) % 2 === 0 ? 'pg-cell--a' : 'pg-cell--b';
      let deco = '';
      if (index % 11 === 4) deco = 'pg-cell--flower';
      else if (index % 7 === 2) deco = 'pg-cell--tuft';
      cellsHTML += `<div class="pg-cell ${shade} ${deco}" style="grid-row:${row + 1};grid-column:${col + 1};" aria-hidden="true"></div>`;
    }
  }

  const obstaclesHTML = cfg.obstacles.map((item) => (
    `<div class="pg-obstacle" style="--x:${cellX(item.col)}%;--y:${cellY(item.row)}%;" aria-hidden="true"><i></i></div>`
  )).join('');

  const keysHTML = TYPEIT_KEYS.map((key) => {
    const hidden = key.needsRepeat && !cfg.allowRepeat;
    return `<button type="button" class="pg-palette-btn pg-tone--${key.tone} ti-key" data-ti-key="${key.word}"${hidden ? ' hidden' : ''} aria-label="Insert ${key.label.toLowerCase()}">${Art.icon(key.icon)}<span>${key.label}</span></button>`;
  }).join('');

  const codeId = `ti-code-${cfg.id}`;
  const placeholder = cfg.allowRepeat ? 'repeat 3\nmove\nend' : 'move 3';

  const root = document.createElement('div');
  root.className = 'pg ti';
  root.dataset.tiId = cfg.id;
  root.innerHTML = `
    <div class="pg-head">
      <span class="pg-title">${Art.icon('code')}<span>Type It Code Pad</span></span>
      <span class="pg-badge" data-ti-badge></span>
    </div>
    <div class="pg-stage" data-ti-stage>
      <div class="pg-board" data-ti-board role="img" aria-label="${escapeAttr(cfg.ariaLabel)}"
           style="--cols:${cfg.cols};--rows:${cfg.rows};aspect-ratio:${cfg.cols} / ${cfg.rows};">
        ${cellsHTML}
        <div class="pg-trail" data-ti-trail aria-hidden="true"></div>
        ${obstaclesHTML}
        <div class="pg-start" style="--x:${cellX(cfg.start.col)}%;--y:${cellY(cfg.start.row)}%;" aria-hidden="true"><span>Start</span></div>
        <div class="pg-goal" style="--x:${cellX(cfg.goal.col)}%;--y:${cellY(cfg.goal.row)}%;" aria-hidden="true">${Art.icon('star')}</div>
        <div class="pg-bolt" data-ti-bolt style="--x:${cellX(bot.col)}%;--y:${cellY(bot.row)}%;--rot:${ROTATION[bot.facing]}deg;">
          <div class="pg-bolt-inner">${Art.bolt()}</div>
        </div>
      </div>
    </div>
    <p class="pg-status" data-ti-status role="status" aria-live="polite"></p>
    <p class="pg-hint" data-ti-hint hidden></p>
    <div class="ti-code-wrap">
      <div class="ti-code-head">
        <label class="pg-label" for="${escapeAttr(codeId)}">Your code</label>
        <button type="button" class="pg-clear" data-ti-action="clear">${Art.icon('trash')}<span>Clear</span></button>
      </div>
      <div class="ti-editor">
        <div class="ti-gutter" data-ti-gutter aria-hidden="true"></div>
        <textarea class="ti-code" id="${escapeAttr(codeId)}" data-ti-code rows="${MIN_LINES}"
          placeholder="${escapeAttr(placeholder)}" wrap="off"
          autocapitalize="none" autocomplete="off" autocorrect="off" spellcheck="false"
          enterkeyhint="next" aria-label="Code box. Type one code word on each line."></textarea>
      </div>
      <div class="ti-keys" role="group" aria-label="Helper buttons. Tap a word to add it at the cursor.">${keysHTML}</div>
    </div>
    <div class="pg-runrow">
      <button type="button" class="btn btn--run pg-run" data-ti-action="run">${Art.icon('play')}<span>Run</span></button>
      <button type="button" class="btn btn--ghost pg-reset" data-ti-action="reset">${Art.icon('reset')}<span>Reset Bolt</span></button>
    </div>`;

  container.innerHTML = '';
  container.appendChild(root);

  const stageEl = root.querySelector('[data-ti-stage]');
  const boardEl = root.querySelector('[data-ti-board]');
  const boltEl = root.querySelector('[data-ti-bolt]');
  const trailEl = root.querySelector('[data-ti-trail]');
  const statusEl = root.querySelector('[data-ti-status]');
  const hintEl = root.querySelector('[data-ti-hint]');
  const badgeEl = root.querySelector('[data-ti-badge]');
  const gutterEl = root.querySelector('[data-ti-gutter]');
  const textarea = root.querySelector('[data-ti-code]');
  const runBtn = root.querySelector('[data-ti-action="run"]');
  const resetBtn = root.querySelector('[data-ti-action="reset"]');
  const clearBtn = root.querySelector('[data-ti-action="clear"]');
  const keyBtns = Array.from(root.querySelectorAll('[data-ti-key]'));

  textarea.value = saved && typeof saved.code === 'string' ? saved.code.slice(0, MAX_CODE_LENGTH) : cfg.starter;

  /* ---------------- Rendering ---------------- */

  function boardLabel() {
    const base = cfg.ariaLabel.replace(/\s+/g, ' ').trim();
    return `${base} Bolt is at column ${bot.col + 1}, row ${bot.row + 1}, facing ${FACING_NAMES[bot.facing]}.`;
  }

  function placeBolt({ instant = false } = {}) {
    if (instant) {
      boltEl.classList.add('is-instant');
      void boltEl.offsetWidth;
    }
    boltEl.style.setProperty('--x', `${cellX(bot.col)}%`);
    boltEl.style.setProperty('--y', `${cellY(bot.row)}%`);
    boltEl.style.setProperty('--rot', `${ROTATION[bot.facing]}deg`);
    boardEl.setAttribute('aria-label', boardLabel());
    if (instant) boltEl.classList.remove('is-instant');
  }

  function clearTrail() {
    trailEl.innerHTML = '';
  }

  function addTrailDot(col, row) {
    const dot = document.createElement('i');
    dot.className = 'pg-trail-dot';
    dot.style.setProperty('--x', `${cellX(col)}%`);
    dot.style.setProperty('--y', `${cellY(row)}%`);
    trailEl.appendChild(dot);
  }

  function setStatus(text, tone = '') {
    statusEl.textContent = text;
    statusEl.dataset.tone = tone;
  }

  function hideHint() {
    hintEl.hidden = true;
    hintEl.textContent = '';
    failedRuns = 0;
  }

  function maybeShowHint() {
    if (failedRuns >= 2 && cfg.hint) {
      hintEl.textContent = `Hint: ${cfg.hint}`;
      hintEl.hidden = false;
    }
  }

  /** Line numbers next to the code box, plus auto-grow for the box. */
  function syncEditor() {
    const lineCount = textarea.value.split('\n').length;
    const total = Math.max(lineCount, MIN_LINES);
    let html = '';
    for (let number = 1; number <= total; number += 1) {
      html += `<span class="ti-ln${number === errorLine ? ' is-error' : ''}">${number}</span>`;
    }
    gutterEl.innerHTML = html;

    const styles = window.getComputedStyle(textarea);
    const lineHeight = parseFloat(styles.lineHeight) || 28;
    const padTop = parseFloat(styles.paddingTop) || 10;
    const padBottom = parseFloat(styles.paddingBottom) || 10;
    const cssMin = parseFloat(styles.minHeight) || 0;
    const minHeight = Math.max(cssMin, (MIN_LINES * lineHeight) + padTop + padBottom);
    const maxHeight = (MAX_VISIBLE_LINES * lineHeight) + padTop + padBottom;
    textarea.style.height = 'auto';
    const wanted = Math.max(minHeight, textarea.scrollHeight + 2);
    textarea.style.height = `${Math.min(maxHeight, wanted)}px`;
    textarea.style.overflowY = wanted > maxHeight ? 'auto' : 'hidden';
    gutterEl.scrollTop = textarea.scrollTop;
  }

  function updateControls() {
    runBtn.disabled = isRunning;
    resetBtn.disabled = isRunning;
    clearBtn.disabled = isRunning || textarea.value.trim() === '';
    for (const button of keyBtns) button.disabled = isRunning;
    root.classList.toggle('is-running', isRunning);
    boardEl.setAttribute('aria-busy', isRunning ? 'true' : 'false');
    badgeEl.innerHTML = everSolved
      ? `<span class="pg-badge-inner pg-badge-inner--solved">${Art.icon('check')}<span>Star reached!</span></span>`
      : `<span class="pg-badge-inner">${Art.icon('target')}<span>Reach the star</span></span>`;
  }

  function persist() {
    if (destroyed) return;
    if (profileId) saveTyped(profileId, cfg.id, { code: textarea.value, solved: everSolved });
  }

  /* ---------------- Editing ---------------- */

  function editedStatus() {
    errorLine = 0;
    hideHint();
    syncEditor();
    updateControls();
    if (everSolved) setStatus('Press Run to try your new code!', '');
    else setStatus('Press Run when your code is ready!', '');
  }

  /**
   * Insert a helper word at the cursor. If the cursor is on a line that
   * already has code, the word goes on a fresh line so kids never glue two
   * words together.
   */
  function insertWord(insert) {
    if (isRunning) return;
    const value = textarea.value;
    const start = typeof textarea.selectionStart === 'number' ? textarea.selectionStart : value.length;
    const end = typeof textarea.selectionEnd === 'number' ? textarea.selectionEnd : start;
    const lineStart = value.lastIndexOf('\n', start - 1) + 1;
    const nextBreak = value.indexOf('\n', end);
    const lineEnd = nextBreak === -1 ? value.length : nextBreak;
    const before = value.slice(lineStart, start);
    const after = value.slice(end, lineEnd);
    let prefix = '';
    let suffix = '';
    if (before.trim().length > 0) prefix = '\n';
    else if (after.trim().length > 0) suffix = '\n';
    const nextValue = value.slice(0, start) + prefix + insert + suffix + value.slice(end);
    const caret = start + prefix.length + insert.length;
    textarea.value = nextValue.slice(0, MAX_CODE_LENGTH);
    Sound.play('tap');
    try {
      textarea.focus({ preventScroll: true });
    } catch (error) {
      try { textarea.focus(); } catch (ignored) { /* ignore */ }
    }
    const safeCaret = Math.min(caret, textarea.value.length);
    textarea.setSelectionRange(safeCaret, safeCaret);
    persist();
    editedStatus();
  }

  function clearCode() {
    if (isRunning) return;
    runToken += 1;
    textarea.value = '';
    errorLine = 0;
    bot = { ...startBot };
    placeBolt({ instant: true });
    clearTrail();
    boltEl.classList.remove('is-bump', 'is-cheer', 'is-hopping');
    hideHint();
    Sound.play('click');
    persist();
    setStatus('Code cleared. Type some code words to start again!', '');
    syncEditor();
    updateControls();
  }

  function resetBolt() {
    if (isRunning) return;
    runToken += 1;
    bot = { ...startBot };
    placeBolt({ instant: true });
    clearTrail();
    boltEl.classList.remove('is-bump', 'is-cheer', 'is-hopping');
    setStatus(everSolved ? 'Back at the start. Press Run to go again!' : 'Back at the start. Press Run when your code is ready!', '');
    Sound.play('click');
    updateControls();
  }

  /* ---------------- Running ---------------- */

  /** True when the cell right in front of Bolt is a rock or off the board. */
  function isBlockedAhead() {
    const [dc, dr] = DIRS[bot.facing];
    const nextCol = bot.col + dc;
    const nextRow = bot.row + dr;
    if (nextCol < 0 || nextCol >= cfg.cols || nextRow < 0 || nextRow >= cfg.rows) return true;
    return isObstacle(nextCol, nextRow);
  }

  /**
   * Run the parsed program tree. Returns null when every step finished,
   * or { type: 'bump' | 'cancelled' } to stop early.
   */
  async function runNodes(nodes, token, stepDelay) {
    for (const node of nodes) {
      if (destroyed || token !== runToken) return { type: 'cancelled' };
      if (node.type === 'move') {
        const [dc, dr] = DIRS[bot.facing];
        const nextCol = bot.col + dc;
        const nextRow = bot.row + dr;
        if (nextCol < 0 || nextCol >= cfg.cols || nextRow < 0 || nextRow >= cfg.rows) {
          return { type: 'bump', message: 'Bump! Bolt cannot move off the board there. Check your code and try again.' };
        }
        if (isObstacle(nextCol, nextRow)) {
          return { type: 'bump', message: 'Bump! A rock is in the way. Find another path!' };
        }
        bot.col = nextCol;
        bot.row = nextRow;
        placeBolt();
        addTrailDot(bot.col, bot.row);
        boltEl.classList.remove('is-hopping');
        void boltEl.offsetWidth;
        boltEl.classList.add('is-hopping');
        Sound.play('step');
        await wait(stepDelay);
        if (destroyed || token !== runToken) return { type: 'cancelled' };
        boltEl.classList.remove('is-hopping');
      } else if (node.type === 'turn-left' || node.type === 'turn-right') {
        bot.facing = (bot.facing + (node.type === 'turn-right' ? 1 : 3)) % 4;
        placeBolt();
        Sound.play('turn');
        await wait(Math.max(140, Math.round(stepDelay * 0.72)));
      } else if (node.type === 'repeat') {
        for (let count = 0; count < node.count; count += 1) {
          const outcome = await runNodes(node.body, token, stepDelay);
          if (outcome) return outcome;
        }
      } else if (node.type === 'if') {
        const branch = isBlockedAhead() ? node.then : node.else;
        const outcome = await runNodes(branch, token, stepDelay);
        if (outcome) return outcome;
      }
    }
    return null;
  }

  function finishWin() {
    everSolved = true;
    failedRuns = 0;
    isRunning = false;
    errorLine = 0;
    hintEl.hidden = true;
    Sound.play('win');
    boltEl.classList.add('is-cheer');
    window.setTimeout(() => {
      if (!destroyed) boltEl.classList.remove('is-cheer');
    }, 1300);
    Celebrate.sparkles(stageEl, {
      count: 16,
      originX: cellX(cfg.goal.col),
      originY: cellY(cfg.goal.row),
      spread: 125,
    });
    setStatus(cfg.winText, 'success');
    syncEditor();
    persist();
    updateControls();
    notifySolved({ firstSolve: true, code: textarea.value });
  }

  async function handleRun() {
    if (isRunning || destroyed) return;
    errorLine = 0;
    const parsed = parseProgram(textarea.value, { allowRepeat: cfg.allowRepeat });
    if (!parsed.ok) {
      errorLine = parsed.line || 0;
      syncEditor();
      Sound.play('oops');
      setStatus(parsed.message, 'warn');
      failedRuns += 1;
      maybeShowHint();
      updateControls();
      return;
    }

    const token = ++runToken;
    isRunning = true;
    hintEl.hidden = true;
    syncEditor();
    bot = { ...startBot };
    clearTrail();
    placeBolt({ instant: true });
    boltEl.classList.remove('is-bump', 'is-cheer', 'is-hopping');
    updateControls();
    Sound.play('click');
    // Bring the stage into view so the child can watch Bolt move.
    try {
      stageEl.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'center' });
    } catch (error) {
      try { stageEl.scrollIntoView(); } catch (ignored) { /* ignore */ }
    }

    setStatus('Bolt is following your code…', 'run');
    const stepDelay = Math.max(170, Math.min(400, 2300 / Math.max(1, parsed.actions.length)));
    const ran = await runNodes(parsed.program, token, stepDelay);
    if (destroyed || token !== runToken || (ran && ran.type === 'cancelled')) return;
    const outcome = ran || { type: 'done', solved: bot.col === cfg.goal.col && bot.row === cfg.goal.row };

    isRunning = false;
    if (outcome.type === 'bump') {
      Sound.play('bump');
      boltEl.classList.add('is-bump');
      window.setTimeout(() => {
        if (!destroyed) boltEl.classList.remove('is-bump');
      }, 450);
      setStatus(outcome.message, 'warn');
      failedRuns += 1;
      maybeShowHint();
      updateControls();
      return;
    }

    if (outcome.solved) {
      finishWin();
      return;
    }

    Sound.play('oops');
    setStatus('Not quite yet! Bolt did not land on the star. Change your code and press Run again.', 'warn');
    failedRuns += 1;
    maybeShowHint();
    updateControls();
  }

  /* ---------------- Events ---------------- */

  function onRootClick(event) {
    if (destroyed) return;
    const keyBtn = event.target.closest('[data-ti-key]');
    if (keyBtn) {
      if (keyBtn.disabled) return;
      const key = TYPEIT_KEYS.find((item) => item.word === keyBtn.dataset.tiKey);
      if (key) insertWord(key.insert);
      return;
    }
    const actionBtn = event.target.closest('[data-ti-action]');
    if (!actionBtn || actionBtn.disabled) return;
    const action = actionBtn.dataset.tiAction;
    if (action === 'run') handleRun();
    else if (action === 'reset') resetBolt();
    else if (action === 'clear') clearCode();
  }

  function onInput() {
    if (destroyed || isRunning) return;
    persist();
    editedStatus();
  }

  function onScroll() {
    gutterEl.scrollTop = textarea.scrollTop;
  }

  root.addEventListener('click', onRootClick);
  textarea.addEventListener('input', onInput);
  textarea.addEventListener('scroll', onScroll);

  /* ---------------- Start ---------------- */

  placeBolt({ instant: true });
  syncEditor();
  if (everSolved) setStatus('Star reached! Press Run to watch it again.', 'success');
  else setStatus('Type your code, then press Run!', '');
  updateControls();

  return {
    destroy() {
      if (destroyed) return;
      destroyed = true;
      runToken += 1;
      root.removeEventListener('click', onRootClick);
      textarea.removeEventListener('input', onInput);
      textarea.removeEventListener('scroll', onScroll);
      root.remove();
    },
    getSolved() {
      return everSolved;
    },
    getCode() {
      return textarea.value;
    },
    run() {
      return handleRun();
    },
  };
}

export const TypeIt = {
  mount,
  getSaved,
  parseProgram,
  STORAGE_KEY,
};
