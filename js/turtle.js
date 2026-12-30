/**
 * Code Quest — World 10 "Draw with Code" turtle pad.
 * Owns: the turtle arena (300 x 300, drawn as SVG), the dotted guide progress
 * ("dots: 6 of 10"), friendly line messages, and the drawing store
 * `codeQuest.draw.v1` (puzzle code + the last 6 free drawings).
 * The parser lives in js/turtle-parse.js. js/lesson-engine.js mounts this
 * pad for `draw` steps; lessons live in js/parts/world10-draw.js.
 *
 * Commands, one per line (capital letters and extra spaces are ignored):
 *   forward 40      walk 40 and draw a line (1-200)
 *   right 90        turn right (1-360 degrees)
 *   left 45         turn left (1-360 degrees)
 *   repeat 4 ... end   do the lines inside 4 times (1-9, 2 deep)
 * The pen is always down. The child wins when the pen passes near every
 * guide dot (within 8 px), in any order.
 */

import { Art } from './art.js';
import { Sound } from './audio.js';
import { Celebrate } from './celebrate.js';
import { UI } from './ui.js';
import { parseDraw, traceActions, distanceToSegment, ARENA_SIZE, DOT_NEAR } from './turtle-parse.js';

export const DRAW_STORAGE_KEY = 'codeQuest.draw.v1';
const MAX_CODE_LENGTH = 2000;
const MAX_SAVED = 6;
const MIN_LINES = 5;
const MAX_VISIBLE_LINES = 14;
const SAFE_ID = /^[a-zA-Z0-9_-]{1,64}$/;
const DIR_NAMES = ['north', 'north east', 'east', 'south east', 'south', 'south west', 'west', 'north west'];

export const TURTLE_KEYS = [
  { word: 'forward', label: 'Forward', icon: 'move', tone: 'blue', insert: 'forward ' },
  { word: 'left', label: 'Left', icon: 'turn-left', tone: 'purple', insert: 'left ' },
  { word: 'right', label: 'Right', icon: 'turn-right', tone: 'coral', insert: 'right ' },
  { word: 'repeat', label: 'Repeat', icon: 'repeat', tone: 'gold', insert: 'repeat ' },
  { word: 'end', label: 'End', icon: 'check', tone: 'teal', insert: 'end' },
];

/* ------------------------------------------------------------------ */
/* Saved drawings: localStorage `codeQuest.draw.v1`                    */
/* { version: 1, profiles: { pip: { puzzles: { id: { code, solved, updatedAt } }, */
/*   drawings: [{ code, updatedAt }] } } }                             */
/* ------------------------------------------------------------------ */

function makeEmptyStore() {
  return { version: 1, profiles: {} };
}

function cleanCode(value) {
  return typeof value === 'string' ? value.replace(/\r\n?/g, '\n').slice(0, MAX_CODE_LENGTH) : '';
}

function sanitizeStore(raw) {
  const clean = makeEmptyStore();
  if (!raw || typeof raw !== 'object' || !raw.profiles || typeof raw.profiles !== 'object') return clean;
  for (const [profileId, data] of Object.entries(raw.profiles)) {
    if (!SAFE_ID.test(profileId) || !data || typeof data !== 'object') continue;
    const puzzles = {};
    if (data.puzzles && typeof data.puzzles === 'object') {
      for (const [puzzleId, record] of Object.entries(data.puzzles)) {
        if (!SAFE_ID.test(puzzleId) || !record || typeof record !== 'object') continue;
        puzzles[puzzleId] = {
          code: cleanCode(record.code),
          solved: record.solved === true,
          updatedAt: typeof record.updatedAt === 'string' ? record.updatedAt : null,
        };
      }
    }
    const drawings = (Array.isArray(data.drawings) ? data.drawings : [])
      .map((item) => ({ code: cleanCode(item && typeof item === 'object' ? item.code : ''), updatedAt: typeof (item && item.updatedAt) === 'string' ? item.updatedAt : null }))
      .filter((item) => item.code.trim().length > 0)
      .slice(0, MAX_SAVED);
    clean.profiles[profileId] = { puzzles, drawings };
  }
  return clean;
}

function readStore() {
  try {
    const text = window.localStorage.getItem(DRAW_STORAGE_KEY);
    if (!text) return makeEmptyStore();
    return sanitizeStore(JSON.parse(text));
  } catch (error) {
    return makeEmptyStore();
  }
}

function writeStore(store) {
  try {
    window.localStorage.setItem(DRAW_STORAGE_KEY, JSON.stringify(store));
  } catch (error) {
    // Private mode or full storage: keep playing with the in-memory copy.
  }
}

function getSaved(profileId, puzzleId) {
  if (!SAFE_ID.test(String(profileId || '')) || !SAFE_ID.test(String(puzzleId || ''))) return null;
  const store = readStore();
  const record = store.profiles[profileId] && store.profiles[profileId].puzzles[puzzleId];
  return record ? { ...record } : null;
}

function savePuzzle(profileId, puzzleId, data) {
  if (!SAFE_ID.test(String(profileId || '')) || !SAFE_ID.test(String(puzzleId || ''))) return;
  const store = readStore();
  if (!store.profiles[profileId]) store.profiles[profileId] = { puzzles: {}, drawings: [] };
  store.profiles[profileId].puzzles[puzzleId] = {
    code: cleanCode(data.code),
    solved: data.solved === true,
    updatedAt: new Date().toISOString(),
  };
  writeStore(store);
}

function readDrawings(profileId) {
  if (!SAFE_ID.test(String(profileId || ''))) return [];
  const store = readStore();
  const data = store.profiles[profileId];
  return data && Array.isArray(data.drawings) ? data.drawings.map((item) => item.code) : [];
}

function saveDrawings(profileId, drawings) {
  if (!SAFE_ID.test(String(profileId || ''))) return;
  const store = readStore();
  if (!store.profiles[profileId]) store.profiles[profileId] = { puzzles: {}, drawings: [] };
  const stamp = new Date().toISOString();
  store.profiles[profileId].drawings = drawings.slice(0, MAX_SAVED).map((code) => ({ code: cleanCode(code), updatedAt: stamp }));
  writeStore(store);
}

/* ------------------------------------------------------------------ */
/* Config                                                              */
/* ------------------------------------------------------------------ */

function clampNum(value, min, max, fallback) {
  const number = Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.max(min, Math.min(max, number));
}

function normalizeConfig(config = {}) {
  const id = SAFE_ID.test(String(config.id || '')) ? config.id : 'draw';
  const rawStart = config.start && typeof config.start === 'object' ? config.start : {};
  const heading = clampNum(rawStart.heading, -3600, 3600, 0);
  const start = {
    x: clampNum(rawStart.x, 0, ARENA_SIZE, 150),
    y: clampNum(rawStart.y, 0, ARENA_SIZE, 150),
    heading: ((heading % 360) + 360) % 360,
  };
  const seen = new Set();
  const guide = [];
  for (const dot of Array.isArray(config.guide) ? config.guide : []) {
    if (!dot || !Number.isFinite(Number(dot.x)) || !Number.isFinite(Number(dot.y))) continue;
    const x = Math.max(0, Math.min(ARENA_SIZE, Number(dot.x)));
    const y = Math.max(0, Math.min(ARENA_SIZE, Number(dot.y)));
    const key = `${Math.round(x)},${Math.round(y)}`;
    if (seen.has(key)) continue;
    seen.add(key);
    guide.push({ x, y });
  }
  const freeDraw = config.freeDraw === true || guide.length === 0;
  return {
    id,
    start,
    guide,
    freeDraw,
    allowSave: config.freeDraw === true || config.allowSave === true,
    starter: cleanCode(config.starter),
    winText: typeof config.winText === 'string' && config.winText
      ? config.winText
      : (freeDraw ? 'Nice drawing! Press Keep this drawing to save it.' : 'You did it! The pen passed near every dot!'),
    hint: typeof config.hint === 'string' ? config.hint : '',
    ariaLabel: typeof config.ariaLabel === 'string' && config.ariaLabel
      ? config.ariaLabel
      : 'A 300 by 300 drawing board. Move the turtle with forward, left, right and repeat.',
  };
}

function prefersReducedMotion() {
  return typeof window !== 'undefined'
    && typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function pointsString(points) {
  return points.map((point) => `${point.x.toFixed(1)},${point.y.toFixed(1)}`).join(' ');
}

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

function mount(container, config = {}, options = {}) {
  if (!container || !(container instanceof Element)) {
    throw new Error('Turtle.mount needs a container element.');
  }
  const cfg = normalizeConfig(config);
  const profileId = SAFE_ID.test(String(options.profileId || '')) ? options.profileId : null;
  const notifySolved = typeof options.onSolved === 'function' ? options.onSolved : () => {};
  const saved = options.state && typeof options.state === 'object'
    ? options.state
    : (profileId ? getSaved(profileId, cfg.id) : null);
  const { escapeAttr } = UI;

  let pos = { ...cfg.start };
  let pathPoints = [{ x: pos.x, y: pos.y }];
  const hitDots = new Set();
  let drawings = profileId ? readDrawings(profileId) : [];
  let everSolved = Boolean(saved && saved.solved === true);
  let isRunning = false;
  let destroyed = false;
  let runToken = 0;
  let failedRuns = 0;
  let errorLine = 0;

  const wait = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));
  const dirName = (heading) => DIR_NAMES[Math.round(heading / 45) % 8];
  const r1 = (value) => (Math.round(value * 10) / 10);
  const guideDotsHTML = cfg.guide.map((dot, index) => (
    `<circle class="tu-dot" data-tu-dot="${index}" cx="${r1(dot.x)}" cy="${r1(dot.y)}" r="4.5"/>`
  )).join('');
  const keysHTML = TURTLE_KEYS.map((key) => (
    `<button type="button" class="pg-palette-btn pg-tone--${key.tone} ti-key" data-tu-key="${key.word}" aria-label="Insert ${key.label.toLowerCase()}">${Art.icon(key.icon)}<span>${key.label}</span></button>`
  )).join('');
  const codeId = `tu-code-${cfg.id}`;
  const placeholder = cfg.freeDraw
    ? 'forward 60\nright 90\nforward 60\nright 90'
    : 'repeat 4\nforward 80\nright 90\nend';
  const dotsHTML = cfg.guide.length
    ? `<span class="ti-score tu-dots" data-tu-dots role="status" aria-live="polite" aria-label="Guide dots. Target ${cfg.guide.length}.">${Art.icon('target')}<span data-tu-dots-text>dots: 0 of ${cfg.guide.length}</span></span>`
    : '';

  const root = document.createElement('div');
  root.className = `pg ti tu${cfg.allowSave ? ' is-free' : ''}`;
  root.dataset.tuId = cfg.id;
  root.innerHTML = `
    <div class="pg-head">
      <span class="pg-title">${Art.icon('pencil')}<span>Draw Code Pad</span></span>
      <span class="pg-badge" data-tu-badge></span>
    </div>
    <div class="pg-stage" data-tu-stage>
      <div class="tu-board" data-tu-board>
        <svg class="tu-canvas" data-tu-canvas viewBox="0 0 300 300" role="img" aria-label="${escapeAttr(cfg.ariaLabel)}">
          <rect x="0" y="0" width="300" height="300" rx="10" fill="#fffdf6"/>
          <path class="tu-grid" d="M50 0V300M100 0V300M150 0V300M200 0V300M250 0V300M0 50H300M0 100H300M0 150H300M0 200H300M0 250H300"/>
          <g data-tu-guide>${guideDotsHTML}</g>
          <polyline class="tu-path" data-tu-path points="" fill="none"/>
          <g class="tu-turtle" data-tu-turtle>
            <polygon class="tu-arrow" points="0,-15 11,12 0,6 -11,12"/>
            <circle class="tu-hub" cx="0" cy="1" r="3.2"/>
          </g>
        </svg>
      </div>
    </div>
    <p class="pg-status" data-tu-status role="status" aria-live="polite"></p>
    <p class="pg-hint" data-tu-hint hidden></p>
    <div class="ti-code-wrap">
      <div class="ti-code-head">
        <label class="pg-label" for="${escapeAttr(codeId)}">Your code</label>
        ${dotsHTML}
        <button type="button" class="pg-clear" data-tu-action="clear">${Art.icon('trash')}<span>Clear</span></button>
      </div>
      <div class="ti-keys" role="group" aria-label="Word buttons. Tap a word to add it at the cursor.">${keysHTML}</div>
      <div class="ti-editor">
        <div class="ti-gutter" data-tu-gutter aria-hidden="true"></div>
        <textarea class="ti-code" id="${escapeAttr(codeId)}" data-tu-code rows="${MIN_LINES}"
          placeholder="${escapeAttr(placeholder)}" wrap="off"
          autocapitalize="none" autocomplete="off" autocorrect="off" spellcheck="false"
          enterkeyhint="next" aria-label="Code box. Type one code word on each line."></textarea>
      </div>
    </div>
    <div class="pg-runrow">
      <button type="button" class="btn btn--run pg-run" data-tu-action="run">${Art.icon('play')}<span>Run</span></button>
      <button type="button" class="btn btn--ghost pg-reset" data-tu-action="reset">${Art.icon('reset')}<span>Reset Turtle</span></button>
    </div>
    ${cfg.allowSave ? `<div class="tu-free">
      <button type="button" class="btn btn--ghost tu-keep" data-tu-action="keep">${Art.icon('check')}<span>Keep this drawing</span></button>
      <p class="pg-label tu-saved-title">My drawings</p>
      <div class="tu-saved" data-tu-saved></div>
    </div>` : ''}`;

  container.innerHTML = '';
  container.appendChild(root);

  const stageEl = root.querySelector('[data-tu-stage]');
  const boardEl = root.querySelector('[data-tu-board]');
  const canvasEl = root.querySelector('[data-tu-canvas]');
  const turtleEl = root.querySelector('[data-tu-turtle]');
  const pathEl = root.querySelector('[data-tu-path]');
  const statusEl = root.querySelector('[data-tu-status]');
  const hintEl = root.querySelector('[data-tu-hint]');
  const badgeEl = root.querySelector('[data-tu-badge]');
  const gutterEl = root.querySelector('[data-tu-gutter]');
  const textarea = root.querySelector('[data-tu-code]');
  const dotsEl = root.querySelector('[data-tu-dots]');
  const savedEl = root.querySelector('[data-tu-saved]');
  const runBtn = root.querySelector('[data-tu-action="run"]');
  const resetBtn = root.querySelector('[data-tu-action="reset"]');
  const clearBtn = root.querySelector('[data-tu-action="clear"]');
  const keepBtn = root.querySelector('[data-tu-action="keep"]');
  const keyBtns = Array.from(root.querySelectorAll('[data-tu-key]'));
  const dotEls = Array.from(root.querySelectorAll('[data-tu-dot]'));

  textarea.value = saved && typeof saved.code === 'string' && saved.code ? cleanCode(saved.code) : cfg.starter;

  /* ---------------- Rendering ---------------- */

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

  function boardLabel() {
    const base = cfg.ariaLabel.replace(/\s+/g, ' ').trim();
    return `${base} The turtle is at x ${Math.round(pos.x)}, y ${Math.round(pos.y)}, facing ${dirName(pos.heading)}.`;
  }

  function placeTurtle(instant = false) {
    if (instant) turtleEl.classList.add('is-instant');
    turtleEl.style.transform = `translate(${r1(pos.x)}px, ${r1(pos.y)}px) rotate(${r1(pos.heading)}deg)`;
    canvasEl.setAttribute('aria-label', boardLabel());
    if (instant) {
      void turtleEl.getBoundingClientRect();
      turtleEl.classList.remove('is-instant');
    }
  }

  function renderPath() {
    pathEl.setAttribute('points', pointsString(pathPoints));
  }

  function renderDots() {
    dotEls.forEach((el, index) => el.classList.toggle('is-hit', hitDots.has(index)));
    if (!dotsEl) return;
    const text = dotsEl.querySelector('[data-tu-dots-text]');
    if (text) text.textContent = `dots: ${hitDots.size} of ${cfg.guide.length}`;
    dotsEl.dataset.dots = String(hitDots.size);
    dotsEl.classList.toggle('is-there', cfg.guide.length > 0 && hitDots.size === cfg.guide.length);
  }

  function markDots(from, to) {
    for (let index = 0; index < cfg.guide.length; index += 1) {
      if (hitDots.has(index)) continue;
      const dot = cfg.guide[index];
      if (distanceToSegment(dot.x, dot.y, from.x, from.y, to.x, to.y) <= DOT_NEAR) hitDots.add(index);
    }
  }

  /** On reload of a solved puzzle, mark the dots the saved pen line passed. */
  function markSavedDots() {
    if (!everSolved || cfg.freeDraw) return;
    const parsed = parseDraw(textarea.value);
    if (!parsed.ok) return;
    const { points } = traceActions(parsed.actions, cfg.start);
    for (let index = 1; index < points.length; index += 1) {
      markDots(points[index - 1], points[index]);
    }
  }

  function resetDrawing() {
    pos = { ...cfg.start };
    pathPoints = [{ x: pos.x, y: pos.y }];
    hitDots.clear();
    renderPath();
    renderDots();
    placeTurtle(true);
  }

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

  function updateBadge() {
    let inner = '';
    if (cfg.freeDraw) inner = `${Art.icon('pencil')}<span>Free draw</span>`;
    else if (everSolved) inner = `<span class="pg-badge-inner pg-badge-inner--solved">${Art.icon('check')}<span>All dots touched!</span></span>`;
    else inner = `<span class="pg-badge-inner">${Art.icon('target')}<span>Touch every dot</span></span>`;
    badgeEl.innerHTML = inner;
  }

  function updateControls() {
    runBtn.disabled = isRunning;
    resetBtn.disabled = isRunning;
    clearBtn.disabled = isRunning || textarea.value.trim() === '';
    if (keepBtn) keepBtn.disabled = isRunning;
    for (const button of keyBtns) button.disabled = isRunning;
    root.classList.toggle('is-running', isRunning);
    canvasEl.setAttribute('aria-busy', isRunning ? 'true' : 'false');
    updateBadge();
  }

  function persist() {
    if (destroyed) return;
    if (profileId) savePuzzle(profileId, cfg.id, { code: textarea.value, solved: everSolved });
  }

  /* ---------------- Saved drawings ---------------- */

  function renderSaved() {
    if (!savedEl) return;
    if (!drawings.length) {
      savedEl.innerHTML = '<p class="tu-empty">No saved drawings yet. Make a picture, then press Keep this drawing.</p>';
      return;
    }
    savedEl.innerHTML = drawings.map((code, index) => {
      const parsed = parseDraw(code);
      const points = parsed.ok ? pointsString(traceActions(parsed.actions, cfg.start).points) : '';
      return `<button type="button" class="tu-saved-item" data-tu-saved="${index}" aria-label="Load saved drawing ${index + 1}">
        <svg class="tu-thumb" viewBox="0 0 300 300" aria-hidden="true"><polyline points="${points}" fill="none"/></svg>
        <span>Load</span>
      </button>`;
    }).join('');
  }

  function keepDrawing() {
    if (isRunning || destroyed) return;
    const parsed = parseDraw(textarea.value);
    if (!parsed.ok) {
      errorLine = parsed.line || 0;
      syncEditor();
      Sound.play('oops');
      setStatus(parsed.message, 'warn');
      updateControls();
      return;
    }
    const code = textarea.value.trim();
    drawings = [code, ...drawings.filter((item) => item !== code)].slice(0, MAX_SAVED);
    if (profileId) saveDrawings(profileId, drawings);
    renderSaved();
    Sound.play('star');
    setStatus(`Drawing saved! You have ${drawings.length} saved drawing${drawings.length === 1 ? '' : 's'}. Press a small picture to load it again.`, 'success');
  }

  function loadDrawing(index) {
    if (isRunning || destroyed) return;
    const code = drawings[index];
    if (typeof code !== 'string') return;
    textarea.value = code.slice(0, MAX_CODE_LENGTH);
    errorLine = 0;
    persist();
    syncEditor();
    Sound.play('tap');
    handleRun();
  }

  /* ---------------- Editing ---------------- */

  function editedStatus() {
    errorLine = 0;
    hideHint();
    syncEditor();
    updateControls();
    if (cfg.freeDraw) setStatus(everSolved ? 'Press Run to draw your picture again!' : 'Press Run to draw your picture!', '');
    else if (everSolved) setStatus('Press Run to try your new code!', '');
    else setStatus('Press Run when your code is ready!', '');
  }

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
    resetDrawing();
    hideHint();
    Sound.play('click');
    persist();
    setStatus('Code cleared. Type some code words to start again!', '');
    syncEditor();
    updateControls();
  }

  function resetTurtle() {
    if (isRunning) return;
    runToken += 1;
    resetDrawing();
    setStatus(everSolved ? 'Back at the start. Press Run to go again!' : 'Back at the start. Press Run when your code is ready!', '');
    Sound.play('click');
    updateControls();
  }

  /* ---------------- Running ---------------- */

  function finishWin() {
    everSolved = true;
    failedRuns = 0;
    errorLine = 0;
    hintEl.hidden = true;
    Sound.play('win');
    Celebrate.sparkles(stageEl, { count: 16, originX: 50, originY: 50, spread: 120 });
    setStatus(cfg.winText, 'success');
    syncEditor();
    persist();
    updateControls();
    notifySolved({ firstSolve: true, code: textarea.value });
  }

  async function handleRun() {
    if (isRunning || destroyed) return;
    errorLine = 0;
    hideHint();
    const parsed = parseDraw(textarea.value);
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
    resetDrawing();
    updateControls();
    Sound.play('click');
    try {
      stageEl.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'center' });
    } catch (error) {
      try { stageEl.scrollIntoView(); } catch (ignored) { /* ignore */ }
    }

    setStatus('The turtle is drawing…', 'run');
    const delay = Math.max(90, Math.min(260, 1800 / Math.max(1, parsed.actions.length)));
    for (const action of parsed.actions) {
      if (destroyed || token !== runToken) return;
      if (action.type === 'forward') {
        const rad = (pos.heading * Math.PI) / 180;
        const from = { x: pos.x, y: pos.y };
        pos = {
          x: pos.x + Math.sin(rad) * action.value,
          y: pos.y - Math.cos(rad) * action.value,
          heading: pos.heading,
        };
        pathPoints.push({ x: pos.x, y: pos.y });
        markDots(from, pos);
        renderPath();
        renderDots();
        placeTurtle();
        Sound.play('step');
        await wait(delay);
      } else {
        pos = { ...pos, heading: pos.heading + (action.type === 'right' ? action.value : -action.value) };
        placeTurtle();
        Sound.play('turn');
        await wait(Math.max(80, Math.round(delay * 0.6)));
      }
    }
    if (destroyed || token !== runToken) return;

    isRunning = false;
    if (cfg.freeDraw) {
      Sound.play('win');
      setStatus(cfg.winText, 'success');
      updateControls();
      return;
    }
    if (hitDots.size === cfg.guide.length) {
      finishWin();
      return;
    }
    Sound.play('oops');
    setStatus(`Not yet! The pen passed near ${hitDots.size} of ${cfg.guide.length} dots. Guide the pen through every dot, then press Run again.`, 'warn');
    failedRuns += 1;
    maybeShowHint();
    updateControls();
  }

  /* ---------------- Events ---------------- */

  function onRootClick(event) {
    if (destroyed) return;
    const keyBtn = event.target.closest('[data-tu-key]');
    if (keyBtn) {
      if (keyBtn.disabled) return;
      const key = TURTLE_KEYS.find((item) => item.word === keyBtn.dataset.tuKey);
      if (key) insertWord(key.insert);
      return;
    }
    const savedBtn = event.target.closest('[data-tu-saved]');
    if (savedBtn) {
      if (savedBtn.disabled) return;
      loadDrawing(Number(savedBtn.dataset.tuSaved));
      return;
    }
    const actionBtn = event.target.closest('[data-tu-action]');
    if (!actionBtn || actionBtn.disabled) return;
    const action = actionBtn.dataset.tuAction;
    if (action === 'run') handleRun();
    else if (action === 'reset') resetTurtle();
    else if (action === 'clear') clearCode();
    else if (action === 'keep') keepDrawing();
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

  placeTurtle(true);
  renderPath();
  markSavedDots();
  renderDots();
  renderSaved();
  syncEditor();
  if (cfg.freeDraw) setStatus('Type code, then press Run to draw your picture!', '');
  else if (everSolved) setStatus('All dots touched! Press Run to watch it again.', 'success');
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

export { parseDraw, traceActions, distanceToSegment } from './turtle-parse.js';

export const Turtle = {
  mount,
  getSaved,
  parseDraw,
  STORAGE_KEY: DRAW_STORAGE_KEY,
};
