/**
 * Code Quest — block playground ("Bolt's Code Pad").
 * Owns: building a program from Move / Turn left / Turn right / Repeat blocks,
 * running it on a grid with Bolt, animations, and reporting state changes.
 *
 * Usage:
 *   const pad = Playground.mount(container, config, {
 *     state: { program: [...], solved: false },  // from State.getPlayground()
 *     onChange: ({ program, solved }) => { ... }, // save to State
 *     onSolved: ({ firstSolve }) => { ... },
 *   });
 *   pad.destroy();
 *
 * Program shape: [{ type:'move' | 'turn-left' | 'turn-right' | 'if-blocked' },
 *                 { type:'repeat', times: N, body: [...] },
 *                 { type:'when-tapped', body: [...] }]
 * Config shape: { id, cols, rows, start:{col,row,facing}, goal:{col,row},
 *                 obstacles?, allowRepeat?, maxRepeat?, maxBlocks?, maxActions?,
 *                 winText?, hint?, par?, ariaLabel?, allowEvents?, maxTaps?, allowIf? }
 *
 * Hint + short-code credit:
 *   hint    A friendly hint string. When it is set, a small "Need a hint?" button
 *           sits above the block tray. Tap 1 shows the hint in a bubble, tap 2 adds
 *           one small nudge, tap 3 hides it. After two failed runs the hint also
 *           opens by itself (same as before).
 *   par     Optional number of blocks that counts as the best answer. On a win,
 *           a count at or below `par` shows a "Perfect code!" ribbon. Without
 *           `par`, the first solve sets the kid's personal best and a later solve
 *           with fewer blocks shows "New best!". The best count is saved as the
 *           numeric `best` field in the playground progress record, next to
 *           `program` and `solved`; old records without `best` still load.
 *
 * If blocks (optional, off by default): when `allowIf` is true, the palette
 * offers one more block, "If blocked, turn". At run time it looks at the cell
 * one step ahead of Bolt. If that cell is off the board or holds a rock, Bolt
 * turns right in place and the run goes on; the status line says "The way was
 * blocked, so Bolt turned!". If the way ahead is clear, the block does
 * nothing. It can sit at the top level, inside Repeat, or inside When tapped,
 * and it counts toward `maxBlocks` and `maxActions`. It is saved as
 * `{ type: 'if-blocked' }`. Configs without `allowIf` keep the old palette,
 * and saved programs from before still load the same way.
 *
 * Events (optional, off by default): when `allowEvents` is true, the palette
 * offers a "When tapped" block (at most one, at the top level). Pressing Run
 * runs the normal blocks first. Then Bolt listens: each tap on the big
 * "Tap the button!" button runs the body of "When tapped" again, up to
 * `maxTaps` times. The program wins when Bolt lands on the star after a tap.
 * Old configs and old saved programs keep working, because the extra config
 * fields are optional and the extra block type only appears when asked for.
 */

import { Art } from './art.js';
import { Sound } from './audio.js';
import { Celebrate } from './celebrate.js';

const FACING = { north: 0, east: 1, south: 2, west: 3 };
const FACING_NAMES = ['north', 'east', 'south', 'west'];
const ROTATION = { 0: 0, 1: 90, 2: 180, 3: 270 };
const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const PALETTE = ['move', 'turn-left', 'turn-right', 'repeat'];
const BLOCKS = {
  move: { label: 'Move', icon: 'move', tone: 'blue' },
  'turn-left': { label: 'Turn left', icon: 'turn-left', tone: 'purple' },
  'turn-right': { label: 'Turn right', icon: 'turn-right', tone: 'coral' },
  repeat: { label: 'Repeat', icon: 'repeat', tone: 'gold' },
  'when-tapped': { label: 'When tapped', icon: 'bolt', tone: 'pink' },
  'if-blocked': { label: 'If blocked, turn', icon: 'question', tone: 'teal' },
};
const EVENT_TONE = '--tone:#ff5d8f;--tone-soft:#ffe9f1;--tone-deep:#a8204f;';
const SEE_CODE_KEY = 'codeQuest.seecode.v1';
const CODE_EMPTY = 'Your code will show here.';

let blockCounter = 0;
let codePanelCounter = 0;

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

/** Real code lines for the blocks, one line per block, bodies indented. */
function codeForBlocks(blocks, depth = 0, lines = []) {
  if (!Array.isArray(blocks)) return lines;
  const pad = '  '.repeat(depth);
  for (const block of blocks) {
    if (!block) continue;
    if (block.type === 'move') lines.push(`${pad}move()`);
    else if (block.type === 'turn-left') lines.push(`${pad}turnLeft()`);
    else if (block.type === 'turn-right') lines.push(`${pad}turnRight()`);
    else if (block.type === 'if-blocked') lines.push(`${pad}if blocked { turnRight() }`);
    else if (block.type === 'repeat') {
      lines.push(`${pad}repeat (${block.times}) {`);
      codeForBlocks(block.body, depth + 1, lines);
      lines.push(`${pad}}`);
    } else if (block.type === 'when-tapped') {
      lines.push(`${pad}when tapped {`);
      codeForBlocks(block.body, depth + 1, lines);
      lines.push(`${pad}}`);
    }
  }
  return lines;
}

function makeId() {
  blockCounter += 1;
  return `pgb${blockCounter}`;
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
    .replace(/"/g, '&quot;');
}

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
  const id = typeof config.id === 'string' && /^[a-zA-Z0-9_-]{1,64}$/.test(config.id) ? config.id : 'playground';
  return {
    id,
    cols,
    rows,
    start,
    goal,
    obstacles,
    allowRepeat: config.allowRepeat !== false,
    maxRepeat: clampInt(config.maxRepeat ?? 5, 1, 9),
    allowEvents: config.allowEvents === true,
    maxTaps: clampInt(config.maxTaps ?? 6, 1, 12),
    allowIf: config.allowIf === true,
    maxBlocks: clampInt(config.maxBlocks ?? 24, 4, 40),
    maxActions: clampInt(config.maxActions ?? 80, 10, 200),
    winText: typeof config.winText === 'string' && config.winText ? config.winText : 'You did it! Bolt reached the star!',
    hint: typeof config.hint === 'string' ? config.hint.trim() : '',
    par: Number.isFinite(Number(config.par)) && Number(config.par) > 0 ? Math.round(Number(config.par)) : 0,
    ariaLabel: typeof config.ariaLabel === 'string' && config.ariaLabel
      ? config.ariaLabel
      : `A ${cols} by ${rows} grid. Bolt starts at the start marker. Help Bolt reach the star.`,
  };
}

/** Rebuild a safe program from saved data. If blocks are kept only when allowed. */
function sanitizeProgram(raw, maxRepeat, depth = 0, limit = 24, allowIf = false) {
  if (!Array.isArray(raw) || depth > 2) return [];
  const clean = [];
  for (const item of raw) {
    if (clean.length >= limit) break;
    if (!item || typeof item !== 'object') continue;
    if (item.type === 'move' || item.type === 'turn-left' || item.type === 'turn-right') {
      clean.push({ id: makeId(), type: item.type });
    } else if (item.type === 'if-blocked') {
      if (allowIf) clean.push({ id: makeId(), type: 'if-blocked' });
    } else if (item.type === 'repeat') {
      clean.push({
        id: makeId(),
        type: 'repeat',
        times: clampInt(item.times ?? 2, 1, maxRepeat),
        body: sanitizeProgram(item.body, maxRepeat, depth + 1, limit, allowIf),
      });
    } else if (item.type === 'when-tapped' && depth === 0) {
      clean.push({
        id: makeId(),
        type: 'when-tapped',
        body: sanitizeProgram(item.body, maxRepeat, depth + 1, limit, allowIf),
      });
    }
  }
  return clean;
}

function serializeBlocks(blocks) {
  return blocks.map((block) => {
    if (block.type === 'repeat') {
      return { type: 'repeat', times: block.times, body: serializeBlocks(block.body) };
    }
    if (block.type === 'when-tapped') {
      return { type: 'when-tapped', body: serializeBlocks(block.body) };
    }
    return { type: block.type };
  });
}

function isContainer(block) {
  return Boolean(block && (block.type === 'repeat' || block.type === 'when-tapped'));
}

function countBlocks(blocks) {
  return blocks.reduce((total, block) => total + 1 + (isContainer(block) ? countBlocks(block.body) : 0), 0);
}

function findBlock(blocks, id) {
  for (const block of blocks) {
    if (block.id === id) return block;
    if (isContainer(block)) {
      const inner = findBlock(block.body, id);
      if (inner) return inner;
    }
  }
  return null;
}

function removeBlockById(blocks, id) {
  const index = blocks.findIndex((block) => block.id === id);
  if (index >= 0) {
    blocks.splice(index, 1);
    return true;
  }
  for (const block of blocks) {
    if (isContainer(block) && removeBlockById(block.body, id)) return true;
  }
  return false;
}

function expandActions(blocks, output = [], depth = 0) {
  if (depth > 5 || output.length > 200) return output;
  for (const block of blocks) {
    if (output.length > 200) break;
    if (block.type === 'repeat') {
      for (let count = 0; count < block.times; count += 1) {
        expandActions(block.body, output, depth + 1);
        if (output.length > 200) break;
      }
    } else if (block.type === 'when-tapped') {
      // Event blocks run on a tap, not during the normal Run.
    } else {
      output.push(block.type);
    }
  }
  return output;
}

/** Flat actions run by one tap of the "When tapped" block. */
function expandTapActions(blocks) {
  const output = [];
  for (const block of blocks) {
    if (block.type === 'when-tapped') expandActions(block.body, output, 0);
    if (output.length > 200) break;
  }
  return output;
}

function mount(container, config = {}, options = {}) {
  if (!container || !(container instanceof Element)) {
    throw new Error('Playground.mount needs a container element.');
  }
  const cfg = normalizeConfig(config);
  const saved = options.state && typeof options.state === 'object' ? options.state : null;
  const notifyChange = typeof options.onChange === 'function' ? options.onChange : () => {};
  const notifySolved = typeof options.onSolved === 'function' ? options.onSolved : () => {};

  let program = sanitizeProgram(saved && saved.program, cfg.maxRepeat, 0, 24, cfg.allowIf);
  // A loaded program can never exceed the block limit.
  while (countBlocks(program) > cfg.maxBlocks && program.length) program.pop();
  let everSolved = Boolean(saved && saved.solved === true);
  let bestBlocks = saved && Number.isFinite(Number(saved.best)) && Number(saved.best) > 0
    ? Math.round(Number(saved.best))
    : null;
  let autoHint = false;
  let hintLevel = 0;
  let activeContainer = 'root';
  let isRunning = false;
  let isListening = false;
  let destroyed = false;
  let runToken = 0;
  let failedRuns = 0;
  let tapCount = 0;
  let tapActions = [];
  let seeCode = readSeeCode();
  codePanelCounter += 1;
  const codePanelId = `pg-code-${cfg.id}-${codePanelCounter}`;
  const hintId = `pg-hint-${cfg.id}-${codePanelCounter}`;
  let bot = { col: cfg.start.col, row: cfg.start.row, facing: FACING[cfg.start.facing] };
  const startBot = { ...bot };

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

  const paletteHTML = PALETTE.map((type) => {
    const meta = BLOCKS[type];
    const hidden = type === 'repeat' && !cfg.allowRepeat;
    return `<button type="button" class="pg-palette-btn pg-tone--${meta.tone}" data-pg-add="${type}"${hidden ? ' hidden' : ''} aria-label="Add ${meta.label} block">${Art.icon(meta.icon)}<span>${meta.label}</span></button>`;
  }).join('') + (cfg.allowIf
    ? `<button type="button" class="pg-palette-btn pg-tone--teal" data-pg-add="if-blocked" style="--tone:#23c7b8;--tone-soft:#e2fbf7;--tone-deep:#0e8f8a;grid-column:1 / -1;flex-direction:row;gap:8px;min-height:52px;padding-top:12px;font-size:0.95rem;" aria-label="Add If blocked, turn block">${Art.icon('question')}<span>If blocked, turn</span></button>`
    : '') + (cfg.allowEvents
    ? `<button type="button" class="pg-palette-btn pg-tone--pink" data-pg-add="when-tapped" style="${EVENT_TONE}grid-column:1 / -1;flex-direction:row;gap:8px;min-height:50px;padding-top:12px;font-size:0.9rem;" aria-label="Add When tapped block">${Art.icon('bolt')}<span>When tapped</span></button>`
    : '');

  const hintBtnHTML = cfg.hint
    ? `<div class="pg-hint-row"><button type="button" class="pg-hint-btn" data-pg-action="hint" aria-expanded="false" aria-controls="${hintId}">${Art.icon('bulb')}<span data-pg-hint-label>Need a hint?</span></button></div>`
    : '';

  const tapButtonHTML = cfg.allowEvents
    ? `<button type="button" class="pg-tap-btn" data-pg-action="tap" disabled aria-label="Tap the button. Press Run first." style="display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:58px;margin-top:9px;padding:10px 14px;border:3px solid var(--ink);border-radius:18px;background:linear-gradient(180deg,#ffe27a 0%,#ffc93c 100%);color:var(--ink);font-family:var(--font-round);font-weight:900;font-size:1.12rem;line-height:1.1;box-shadow:0 4px 0 rgba(34,48,79,0.22);cursor:pointer;">${Art.icon('bolt')}<span data-pg-tap-label>Tap the button!</span></button>`
    : '';

  const root = document.createElement('div');
  root.className = 'pg';
  root.dataset.pgId = cfg.id;
  root.innerHTML = `
    <div class="pg-head">
      <span class="pg-title">${Art.icon('code')}<span>Bolt’s Code Pad</span></span>
      <span class="pg-badge" data-pg-badge></span>
    </div>
    <div class="pg-stage" data-pg-stage>
      <div class="pg-board" data-pg-board role="img" aria-label="${escapeAttr(cfg.ariaLabel)}"
           style="--cols:${cfg.cols};--rows:${cfg.rows};aspect-ratio:${cfg.cols} / ${cfg.rows};">
        ${cellsHTML}
        <div class="pg-trail" data-pg-trail aria-hidden="true"></div>
        ${obstaclesHTML}
        <div class="pg-start" style="--x:${cellX(cfg.start.col)}%;--y:${cellY(cfg.start.row)}%;" aria-hidden="true"><span>Start</span></div>
        <div class="pg-goal" style="--x:${cellX(cfg.goal.col)}%;--y:${cellY(cfg.goal.row)}%;" aria-hidden="true">${Art.icon('star')}</div>
        <div class="pg-bolt" data-pg-bolt style="--x:${cellX(bot.col)}%;--y:${cellY(bot.row)}%;--rot:${ROTATION[bot.facing]}deg;">
          <div class="pg-bolt-inner">${Art.bolt()}</div>
        </div>
      </div>
      ${tapButtonHTML}
      <div class="pg-win" data-pg-win hidden></div>
    </div>
    <p class="pg-status" data-pg-status role="status" aria-live="polite"></p>
    <div class="pg-hint" id="${hintId}" data-pg-hint role="note" hidden></div>
    <div class="pg-runrow">
      <button type="button" class="btn btn--run pg-run" data-pg-action="run">${Art.icon('play')}<span>Run</span></button>
      <button type="button" class="btn btn--ghost pg-reset" data-pg-action="reset">${Art.icon('reset')}<span>Reset Bolt</span></button>
    </div>
    <div class="pg-palette-wrap">
      <div class="pg-label-row">
        <span class="pg-label">Tap a block to add it</span>
        <span class="pg-target-pill" data-pg-target></span>
      </div>
      ${hintBtnHTML}
      <div class="pg-palette" role="group" aria-label="Add a code block">${paletteHTML}</div>
    </div>
    <div class="pg-program-wrap">
      <div class="pg-program-head">
        <span class="pg-label">Your program</span>
        <button type="button" class="pg-clear" data-pg-action="clear">${Art.icon('trash')}<span>Clear</span></button>
      </div>
      <div class="pg-program" data-pg-program></div>
      <button type="button" class="pg-code-toggle" data-pg-action="toggle-code" aria-expanded="false" aria-controls="${codePanelId}">
        ${Art.icon('code')}<span data-pg-code-toggle>See the code</span>
      </button>
      <div class="pg-code" id="${codePanelId}" data-pg-code hidden>
        <pre class="pg-code-pre"><code data-pg-code-text></code></pre>
      </div>
    </div>`;

  container.innerHTML = '';
  container.appendChild(root);

  const stageEl = root.querySelector('[data-pg-stage]');
  const boardEl = root.querySelector('[data-pg-board]');
  const boltEl = root.querySelector('[data-pg-bolt]');
  const trailEl = root.querySelector('[data-pg-trail]');
  const statusEl = root.querySelector('[data-pg-status]');
  const hintEl = root.querySelector('[data-pg-hint]');
  const hintBtnEl = root.querySelector('[data-pg-action="hint"]');
  const hintBtnLabelEl = root.querySelector('[data-pg-hint-label]');
  const winEl = root.querySelector('[data-pg-win]');
  const badgeEl = root.querySelector('[data-pg-badge]');
  const targetEl = root.querySelector('[data-pg-target]');
  const programEl = root.querySelector('[data-pg-program]');
  const codeToggleEl = root.querySelector('[data-pg-action="toggle-code"]');
  const codeToggleLabelEl = root.querySelector('[data-pg-code-toggle]');
  const codePanelEl = root.querySelector('[data-pg-code]');
  const codeTextEl = root.querySelector('[data-pg-code-text]');
  const runBtn = root.querySelector('[data-pg-action="run"]');
  const resetBtn = root.querySelector('[data-pg-action="reset"]');
  const clearBtn = root.querySelector('[data-pg-action="clear"]');
  const tapBtn = root.querySelector('[data-pg-action="tap"]');
  const tapLabelEl = root.querySelector('[data-pg-tap-label]');
  const paletteBtns = Array.from(root.querySelectorAll('[data-pg-add]'));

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

  /* ---------------- Hint + win credit ---------------- */

  /** One small nudge for the second hint tap. Never lists the answer blocks. */
  function nudgeText() {
    if (cfg.allowRepeat) return 'Try a Repeat block to do the same step many times.';
    if (cfg.allowIf) return 'Look for a place where a rock is in the way. Try the If blocked, turn block.';
    if (cfg.allowEvents) return 'Try a When tapped block for the steps that run on a tap.';
    return 'Count the steps one by one. Turn only when Bolt needs a new way to go.';
  }

  function renderHint() {
    const visible = Boolean(cfg.hint) && (hintLevel > 0 || autoHint);
    if (!visible) {
      hintEl.hidden = true;
      hintEl.innerHTML = '';
      return;
    }
    const nudge = hintLevel >= 2
      ? `<span class="pg-hint-nudge" data-pg-hint-nudge>${Art.icon('sparkles')}<span>${escapeAttr(nudgeText())}</span></span>`
      : '';
    hintEl.innerHTML = `<span class="pg-hint-top">${Art.icon('bulb')}<span>Hint</span></span>`
      + `<span class="pg-hint-text" data-pg-hint-text>${escapeAttr(cfg.hint)}</span>${nudge}`;
    hintEl.hidden = false;
  }

  function updateHintButton() {
    if (!hintBtnEl) return;
    hintBtnEl.classList.toggle('is-open', hintLevel > 0);
    hintBtnEl.setAttribute('aria-expanded', hintLevel > 0 ? 'true' : 'false');
    if (hintBtnLabelEl) {
      hintBtnLabelEl.textContent = hintLevel === 0 ? 'Need a hint?' : hintLevel === 1 ? 'One more nudge' : 'Hide hint';
    }
  }

  function bringHintIntoView() {
    try {
      hintEl.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'center' });
    } catch (error) { /* ignore */ }
  }

  function handleHintTap() {
    if (isRunning || isListening) return;
    hintLevel = hintLevel >= 2 ? 0 : hintLevel + 1;
    autoHint = false;
    failedRuns = 0;
    Sound.play('tap');
    renderHint();
    updateHintButton();
    if (hintLevel > 0) bringHintIntoView();
  }

  /** Close the auto hint after 2 failed runs. A manual hint stays open. */
  function hideHint() {
    autoHint = false;
    failedRuns = 0;
    renderHint();
  }

  function maybeShowHint() {
    if (failedRuns >= 2 && cfg.hint && hintLevel === 0) {
      autoHint = true;
      renderHint();
    }
  }

  function hideWinPanel() {
    winEl.hidden = true;
    winEl.innerHTML = '';
  }

  function showWinPanel({ used, perfect, newBest }) {
    const blockWord = used === 1 ? 'block' : 'blocks';
    let ribbon = '';
    if (perfect) {
      const star = `<span class="pg-ribbon-star" aria-hidden="true">${Art.icon('star')}</span>`;
      ribbon = `<div class="pg-ribbon pg-ribbon--perfect" data-pg-ribbon="perfect">${star}${star}${star}<span>Perfect code!</span></div>`;
    } else if (newBest) {
      ribbon = `<div class="pg-ribbon pg-ribbon--best" data-pg-ribbon="new-best">${Art.icon('sparkles')}<span>New best!</span></div>`;
    }
    let bestLine = '';
    if (cfg.par > 0) {
      if (perfect) bestLine = used < cfg.par
        ? `Short code goal: ${cfg.par} blocks. You used even fewer!`
        : `Short code goal: ${cfg.par} blocks. You matched it!`;
      else bestLine = `Short code goal: ${cfg.par} blocks. Your best: ${bestBlocks} ${bestBlocks === 1 ? 'block' : 'blocks'}.`;
    } else if (newBest) {
      bestLine = `Your best: ${bestBlocks} ${bestBlocks === 1 ? 'block' : 'blocks'}.`;
    } else {
      bestLine = `Your best: ${bestBlocks} ${bestBlocks === 1 ? 'block' : 'blocks'}. Can you use fewer?`;
    }
    winEl.innerHTML = `<div class="pg-win-card">
      ${ribbon}
      <p class="pg-win-count">You used <strong>${used}</strong> ${blockWord}.</p>
      <p class="pg-win-best">${escapeAttr(bestLine)}</p>
    </div>`;
    winEl.hidden = false;
  }

  function cheerForWin({ perfect, newBest }) {
    if (!perfect && !newBest) return;
    window.setTimeout(() => {
      if (destroyed) return;
      Sound.play(perfect ? 'fanfare' : 'star');
      Celebrate.sparkles(winEl, { count: perfect ? 14 : 8, originX: 50, originY: 34, spread: 115 });
    }, 260);
  }

  function updateTargetPill() {
    if (activeContainer === 'root') {
      targetEl.textContent = 'Adding to: Main program';
      return;
    }
    const block = findBlock(program, activeContainer);
    if (block && block.type === 'repeat') targetEl.textContent = `Adding to: Repeat ×${block.times}`;
    else if (block && block.type === 'when-tapped') targetEl.textContent = 'Adding to: When tapped';
    else targetEl.textContent = 'Adding to: Main program';
  }

  function updateTapButton() {
    if (!tapBtn) return;
    const canTap = isListening && !isRunning && !destroyed;
    tapBtn.disabled = !canTap;
    tapBtn.style.opacity = canTap ? '1' : '0.5';
    tapBtn.style.cursor = canTap ? 'pointer' : 'default';
    tapBtn.style.animation = canTap && !prefersReducedMotion() ? 'mascotBob 0.9s ease-in-out infinite' : 'none';
    tapBtn.setAttribute('aria-label', canTap
      ? `Tap the button to run your When tapped blocks. Tap ${tapCount + 1} of ${cfg.maxTaps}.`
      : 'Tap the button. Press Run first.');
    if (tapLabelEl) {
      tapLabelEl.textContent = canTap
        ? (tapCount > 0 ? `Tap the button again! (${tapCount} of ${cfg.maxTaps})` : 'Tap the button!')
        : 'Tap the button!';
    }
  }

  function updateControls() {
    const totalBlocks = countBlocks(program);
    const full = totalBlocks >= cfg.maxBlocks;
    const busy = isRunning || isListening;
    const activeBlock = activeContainer === 'root' ? null : findBlock(program, activeContainer);
    const repeatHere = activeContainer === 'root' || Boolean(activeBlock && activeBlock.type === 'when-tapped');
    const eventExists = program.some((block) => block.type === 'when-tapped');
    runBtn.disabled = busy;
    resetBtn.disabled = isRunning;
    clearBtn.disabled = isRunning || program.length === 0;
    for (const button of paletteBtns) {
      const type = button.dataset.pgAdd;
      let disabled = busy || full;
      if (type === 'repeat' && (!cfg.allowRepeat || !repeatHere)) disabled = true;
      if (type === 'if-blocked' && !cfg.allowIf) disabled = true;
      if (type === 'when-tapped' && (!cfg.allowEvents || activeContainer !== 'root' || eventExists)) disabled = true;
      button.disabled = disabled;
    }
    root.classList.toggle('is-running', isRunning);
    boardEl.setAttribute('aria-busy', busy ? 'true' : 'false');
    updateTapButton();
    badgeEl.innerHTML = everSolved
      ? `<span class="pg-badge-inner pg-badge-inner--solved">${Art.icon('check')}<span>Star reached!</span></span>`
      : `<span class="pg-badge-inner">${Art.icon('target')}<span>Reach the star</span></span>`;
  }

  function addHereHTML(containerId) {
    const active = activeContainer === containerId;
    const isRoot = containerId === 'root';
    const host = isRoot ? null : findBlock(program, containerId);
    const kind = host && host.type === 'when-tapped' ? 'When tapped' : 'Repeat';
    const label = isRoot
      ? (active ? 'Adding to the main program' : 'Tap to add to the main program')
      : (active ? `Adding inside ${kind}` : `Tap to add inside ${kind}`);
    return `<button type="button" class="pg-add-here${active ? ' is-active' : ''}${!isRoot ? ' pg-add-here--inner' : ''}" data-pg-select="${containerId}">
      ${Art.icon(active ? 'check' : 'plus')}<span>${label}</span>
    </button>`;
  }

  function rootEmptyHTML() {
    const active = activeContainer === 'root';
    return `<button type="button" class="pg-empty${active ? ' is-active' : ''}" data-pg-select="root">
      ${Art.icon('plus')}<span>${active ? 'Tap a block above to add it here.' : 'Tap to add blocks to the main program.'}</span>
    </button>`;
  }

  function blockHTML(block) {
    const meta = BLOCKS[block.type];
    if (!meta) return '';
    if (block.type === 'when-tapped') {
      const active = activeContainer === block.id;
      const inner = block.body.map((child) => blockHTML(child)).join('');
      const emptyNote = '<p style="margin:0;text-align:center;font-size:0.78rem;font-weight:700;color:var(--ink-soft);">Add blocks to run when you tap!</p>';
      return `<div class="pg-block pg-block--repeat pg-tone--pink" data-block-id="${block.id}" style="${EVENT_TONE}">
        <div class="pg-repeat-head">
          <span class="pg-block-icon">${Art.icon('bolt')}</span>
          <span class="pg-repeat-word">When tapped</span>
          <button type="button" class="pg-block-x" data-pg-remove="${block.id}" aria-label="Remove When tapped block">${Art.icon('x')}</button>
        </div>
        <div class="pg-repeat-body${active ? ' is-active' : ''}" data-pg-select="${block.id}">
          ${inner || emptyNote}
          ${addHereHTML(block.id)}
        </div>
      </div>`;
    }
    if (block.type !== 'repeat') {
      return `<div class="pg-block pg-block--simple pg-tone--${meta.tone}" data-block-id="${block.id}">
        <span class="pg-block-icon">${Art.icon(meta.icon)}</span>
        <span class="pg-block-text">${meta.label}</span>
        <button type="button" class="pg-block-x" data-pg-remove="${block.id}" aria-label="Remove ${meta.label} block">${Art.icon('x')}</button>
      </div>`;
    }
    const active = activeContainer === block.id;
    const inner = block.body.map((child) => blockHTML(child)).join('');
    return `<div class="pg-block pg-block--repeat pg-tone--gold" data-block-id="${block.id}">
      <div class="pg-repeat-head">
        <span class="pg-block-icon">${Art.icon('repeat')}</span>
        <span class="pg-repeat-word">Repeat</span>
        <span class="pg-stepper">
          <button type="button" class="pg-step-btn" data-pg-step="dec" data-pg-id="${block.id}" aria-label="Repeat fewer times"${block.times <= 1 ? ' disabled' : ''}>${Art.icon('minus')}</button>
          <span class="pg-step-count">${block.times}</span>
          <button type="button" class="pg-step-btn" data-pg-step="inc" data-pg-id="${block.id}" aria-label="Repeat more times"${block.times >= cfg.maxRepeat ? ' disabled' : ''}>${Art.icon('plus')}</button>
        </span>
        <span class="pg-repeat-word">times</span>
        <button type="button" class="pg-block-x" data-pg-remove="${block.id}" aria-label="Remove Repeat block">${Art.icon('x')}</button>
      </div>
      <div class="pg-repeat-body${active ? ' is-active' : ''}" data-pg-select="${block.id}">
        ${inner}
        ${addHereHTML(block.id)}
      </div>
    </div>`;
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
    if (activeContainer !== 'root' && !findBlock(program, activeContainer)) activeContainer = 'root';
    if (!program.length) {
      programEl.innerHTML = rootEmptyHTML();
    } else {
      programEl.innerHTML = program.map((block) => blockHTML(block)).join('') + addHereHTML('root');
    }
    updateCode();
    updateTargetPill();
    updateControls();
  }

  function persist() {
    if (destroyed) return;
    const data = { program: serializeBlocks(program), solved: everSolved };
    if (Number.isFinite(bestBlocks)) data.best = bestBlocks;
    notifyChange(data);
  }

  function editedStatus() {
    hideWinPanel();
    hideHint();
    if (everSolved) setStatus('Press Run to try your new program!', '');
    else setStatus('Press Run when your program is ready!', '');
  }

  /* ---------------- Program editing ---------------- */

  function targetContainer() {
    if (activeContainer === 'root') return program;
    const block = findBlock(program, activeContainer);
    if (isContainer(block)) return block.body;
    activeContainer = 'root';
    return program;
  }

  function addBlock(type) {
    if (isRunning || isListening || !BLOCKS[type]) return;
    if (type === 'if-blocked' && !cfg.allowIf) return;
    if (countBlocks(program) >= cfg.maxBlocks) {
      setStatus('Your program is full! Remove a block to add another.', 'warn');
      Sound.play('oops');
      return;
    }
    if (type === 'when-tapped') {
      if (!cfg.allowEvents || activeContainer !== 'root' || program.some((block) => block.type === 'when-tapped')) return;
      const eventBlock = { id: makeId(), type: 'when-tapped', body: [] };
      program.push(eventBlock);
      activeContainer = eventBlock.id;
      hideHint();
      Sound.play('pop');
      persist();
      setStatus('Now tap a block above to put it inside When tapped!', '');
      renderProgram();
      return;
    }
    if (type === 'repeat') {
      const host = activeContainer === 'root' ? null : findBlock(program, activeContainer);
      const okHere = activeContainer === 'root' || Boolean(host && host.type === 'when-tapped');
      if (!cfg.allowRepeat || !okHere) return;
    } else if (type !== 'move' && type !== 'turn-left' && type !== 'turn-right' && type !== 'if-blocked') {
      return;
    }
    const target = targetContainer();
    if (type === 'repeat') {
      target.push({ id: makeId(), type: 'repeat', times: Math.min(2, cfg.maxRepeat), body: [{ id: makeId(), type: 'move' }] });
    } else {
      target.push({ id: makeId(), type });
    }
    Sound.play(type === 'repeat' ? 'pop' : 'tap');
    persist();
    editedStatus();
    renderProgram();
  }

  function adjustRepeat(id, delta) {
    if (isRunning || isListening) return;
    const block = findBlock(program, id);
    if (!block || block.type !== 'repeat') return;
    const next = clampInt(block.times + delta, 1, cfg.maxRepeat);
    if (next === block.times) return;
    block.times = next;
    Sound.play('tap');
    persist();
    editedStatus();
    renderProgram();
  }

  function removeBlock(id) {
    if (isRunning || isListening) return;
    if (!removeBlockById(program, id)) return;
    if (activeContainer !== 'root' && !findBlock(program, activeContainer)) activeContainer = 'root';
    Sound.play('click');
    persist();
    editedStatus();
    renderProgram();
  }

  function clearProgram() {
    if (isRunning) return;
    stopListening();
    program = [];
    activeContainer = 'root';
    hideHint();
    bot = { ...startBot };
    placeBolt({ instant: true });
    clearTrail();
    boltEl.classList.remove('is-bump', 'is-cheer');
    hideWinPanel();
    Sound.play('click');
    persist();
    setStatus('Program cleared. Tap a block to start again!', '');
    renderProgram();
  }

  function resetBolt() {
    if (isRunning) return;
    stopListening();
    runToken += 1;
    bot = { ...startBot };
    placeBolt({ instant: true });
    clearTrail();
    boltEl.classList.remove('is-bump', 'is-cheer');
    hideWinPanel();
    setStatus(everSolved ? 'Back at the start. Press Run to go again!' : 'Back at the start. Press Run when you are ready!', '');
    Sound.play('click');
    updateControls();
  }

  /* ---------------- Running ---------------- */

  async function runActions(actions, token, stepDelay) {
    let note = '';
    for (const action of actions) {
      if (destroyed || token !== runToken) return { type: 'cancelled' };
      if (action === 'move') {
        const [dc, dr] = DIRS[bot.facing];
        const nextCol = bot.col + dc;
        const nextRow = bot.row + dr;
        if (nextCol < 0 || nextCol >= cfg.cols || nextRow < 0 || nextRow >= cfg.rows) {
          return { type: 'bump', message: 'Bump! Bolt cannot move off the board there. Change your blocks and try again.' };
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
        boltEl.classList.remove('is-hopping');
      } else if (action === 'turn-left' || action === 'turn-right') {
        bot.facing = (bot.facing + (action === 'turn-right' ? 1 : 3)) % 4;
        placeBolt();
        Sound.play('turn');
        await wait(Math.max(140, Math.round(stepDelay * 0.72)));
      } else if (action === 'if-blocked') {
        // Look one step ahead. Off the board or a rock means "blocked".
        const [dc, dr] = DIRS[bot.facing];
        const nextCol = bot.col + dc;
        const nextRow = bot.row + dr;
        const blocked = nextCol < 0 || nextCol >= cfg.cols || nextRow < 0 || nextRow >= cfg.rows
          || isObstacle(nextCol, nextRow);
        if (blocked) {
          bot.facing = (bot.facing + 1) % 4;
          placeBolt();
          Sound.play('turn');
          note = 'The way was blocked, so Bolt turned!';
          setStatus(note, 'run');
          await wait(Math.max(140, Math.round(stepDelay * 0.72)));
        }
      }
    }
    if (destroyed || token !== runToken) return { type: 'cancelled' };
    return { type: 'done', solved: bot.col === cfg.goal.col && bot.row === cfg.goal.row, note };
  }

  function stopListening() {
    isListening = false;
    tapActions = [];
    tapCount = 0;
  }

  function startListening(actions) {
    tapActions = actions.slice();
    tapCount = 0;
    isListening = true;
    isRunning = false;
    Sound.play('pop');
    setStatus('Now tap the big button below the board!', 'run');
    updateControls();
    if (tapBtn) {
      try { tapBtn.focus({ preventScroll: true }); } catch (error) { /* ignore */ }
    }
  }

  function finishWin() {
    everSolved = true;
    failedRuns = 0;
    autoHint = false;
    hintLevel = 0;
    isRunning = false;
    isListening = false;
    tapActions = [];
    tapCount = 0;
    renderHint();
    updateHintButton();
    Sound.play('win');
    boltEl.classList.add('is-cheer');
    window.setTimeout(() => boltEl.classList.remove('is-cheer'), 1300);
    Celebrate.sparkles(stageEl, {
      count: 16,
      originX: cellX(cfg.goal.col),
      originY: cellY(cfg.goal.row),
      spread: 125,
    });
    // Short-code credit: block count, par ribbon or personal best.
    const used = countBlocks(program);
    const perfect = cfg.par > 0 && used <= cfg.par;
    let newBest = false;
    if (bestBlocks === null || used < bestBlocks) {
      newBest = bestBlocks !== null;
      bestBlocks = used;
    }
    const showNewBest = newBest && !perfect;
    showWinPanel({ used, perfect, newBest: showNewBest });
    setStatus(cfg.winText, 'success');
    persist();
    updateControls();
    cheerForWin({ perfect, newBest: showNewBest });
    notifySolved({
      firstSolve: true,
      program: serializeBlocks(program),
      blocks: used,
      perfect,
      newBest: showNewBest,
      best: bestBlocks,
    });
  }

  async function handleRun() {
    if (isRunning || isListening || destroyed) return;
    const actions = expandActions(program);
    const eventActions = cfg.allowEvents ? expandTapActions(program) : [];
    if (!actions.length && !eventActions.length) {
      const hasEmptyEvent = program.some((block) => block.type === 'when-tapped');
      Sound.play('oops');
      setStatus(hasEmptyEvent
        ? 'Add blocks inside When tapped, then press Run!'
        : 'Add some blocks first, then press Run!', 'warn');
      return;
    }
    if (actions.length > cfg.maxActions || eventActions.length * cfg.maxTaps > cfg.maxActions) {
      Sound.play('oops');
      setStatus('That program is very long! Remove some blocks and try again.', 'warn');
      return;
    }
    const token = ++runToken;
    isRunning = true;
    // Close an open auto hint but keep the failed-run count, so 2 fails still show it.
    autoHint = false;
    renderHint();
    hideWinPanel();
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

    if (!actions.length) {
      // Only a "When tapped" block: wait for the child to tap right away.
      startListening(eventActions);
      return;
    }

    setStatus('Bolt is following your steps…', 'run');
    const stepDelay = Math.max(170, Math.min(400, 2300 / actions.length));
    const outcome = await runActions(actions, token, stepDelay);
    if (destroyed || token !== runToken || outcome.type === 'cancelled') return;

    isRunning = false;
    if (outcome.type === 'bump') {
      Sound.play('bump');
      boltEl.classList.add('is-bump');
      window.setTimeout(() => boltEl.classList.remove('is-bump'), 450);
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

    if (eventActions.length) {
      startListening(eventActions);
      return;
    }

    Sound.play('oops');
    setStatus(outcome.note
      ? `${outcome.note} Bolt did not land on the star. Change your blocks and try again.`
      : 'Not quite yet! Bolt did not land on the star. Change your blocks and press Run again.', 'warn');
    failedRuns += 1;
    maybeShowHint();
    updateControls();
  }

  async function handleTap() {
    if (destroyed || !isListening || isRunning || !tapActions.length) return;
    const token = runToken;
    const hadTapFocus = document.activeElement === tapBtn;
    isRunning = true;
    tapCount += 1;
    updateControls();
    const stepDelay = Math.max(170, Math.min(400, 2300 / Math.max(1, tapActions.length)));
    const outcome = await runActions(tapActions, token, stepDelay);
    if (destroyed || token !== runToken || outcome.type === 'cancelled') return;
    isRunning = false;

    if (outcome.type === 'bump') {
      stopListening();
      Sound.play('bump');
      boltEl.classList.add('is-bump');
      window.setTimeout(() => boltEl.classList.remove('is-bump'), 450);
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

    if (tapCount >= cfg.maxTaps) {
      stopListening();
      Sound.play('oops');
      setStatus('No star yet! Change your blocks and press Run again.', 'warn');
      failedRuns += 1;
      maybeShowHint();
      updateControls();
      return;
    }

    Sound.play('tap');
    setStatus(`Bolt followed your tap! Tap the button again. (${tapCount} of ${cfg.maxTaps})`, 'run');
    updateControls();
    // Disabling the focused tap button drops focus, so put it back for keyboard players.
    if (hadTapFocus && tapBtn && !destroyed) {
      try { tapBtn.focus({ preventScroll: true }); } catch (error) { /* ignore */ }
    }
  }

  /* ---------------- Events ---------------- */

  function onClick(event) {
    if (destroyed) return;

    const addBtn = event.target.closest('[data-pg-add]');
    if (addBtn) {
      if (!addBtn.disabled) addBlock(addBtn.dataset.pgAdd);
      return;
    }

    const removeBtn = event.target.closest('[data-pg-remove]');
    if (removeBtn) {
      if (!removeBtn.disabled) removeBlock(removeBtn.dataset.pgRemove);
      return;
    }

    const stepBtn = event.target.closest('[data-pg-step]');
    if (stepBtn) {
      if (!stepBtn.disabled) adjustRepeat(stepBtn.dataset.pgId, stepBtn.dataset.pgStep === 'inc' ? 1 : -1);
      return;
    }

    const selectEl = event.target.closest('[data-pg-select]');
    if (selectEl) {
      if (!isRunning && !isListening) {
        const next = selectEl.dataset.pgSelect;
        if (next === 'root' || findBlock(program, next)) {
          if (next !== activeContainer) {
            activeContainer = next;
            Sound.play('click');
            renderProgram();
          }
        }
      }
      return;
    }

    const actionBtn = event.target.closest('[data-pg-action]');
    if (!actionBtn || actionBtn.disabled) return;
    const action = actionBtn.dataset.pgAction;
    if (action === 'toggle-code') toggleCode();
    else if (action === 'hint') handleHintTap();
    else if (action === 'run') handleRun();
    else if (action === 'reset') resetBolt();
    else if (action === 'clear') clearProgram();
    else if (action === 'tap') handleTap();
  }

  root.addEventListener('click', onClick);

  /* ---------------- Start ---------------- */

  placeBolt({ instant: true });
  if (everSolved) setStatus('Star reached! Press Run to watch it again.', 'success');
  else setStatus('Build a path to the star, then press Run.', '');
  renderProgram();
  renderCodeToggle();

  return {
    destroy() {
      if (destroyed) return;
      destroyed = true;
      runToken += 1;
      root.removeEventListener('click', onClick);
      root.remove();
    },
    getSolved() {
      return everSolved;
    },
    getProgram() {
      return serializeBlocks(program);
    },
    run() {
      return handleRun();
    },
    tap() {
      return handleTap();
    },
    isListening() {
      return isListening;
    },
  };
}

export const Playground = {
  mount,
  /** Exposed for lesson-engine and tests: the flat list of actions a program runs. */
  expandProgram(program) {
    return expandActions(program);
  },
  /** Flat list of actions one tap runs for a program's "When tapped" block. */
  expandTapProgram(program) {
    return expandTapActions(sanitizeProgram(program, 9, 0, 24, true));
  },
};
