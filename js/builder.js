/**
 * Code Quest — Challenge Builder (standalone page: builder.html).
 * Owns: the grid puzzle maker (4x4, 5x5, 6x6), the big Start / Goal / Rock
 * buttons, the switch row (Repeat, When tapped, If blocked) and block limit,
 * playing the kid's puzzle with Playground.mount, and routing saved-puzzle
 * actions. The puzzle shape and the `codeQuest.builder.v1` store live in
 * js/builder-store.js. Reads the main save only for the sound setting.
 * Never writes any other key.
 */

import { Art } from './art.js';
import { Sound } from './audio.js';
import { Celebrate } from './celebrate.js';
import { Playground } from './playground.js';
import { State } from './state.js';
import { UI } from './ui.js';
import { BuilderArt } from './builder-art.js';
import {
  BLOCK_LIMITS,
  clampInt,
  cleanName,
  cleanTyping,
  clonePlain,
  dedupeRocks,
  findFreeCell,
  freshPuzzle,
  hasPlay,
  key,
  loadStore,
  makeId,
  same,
  sanitizePlayState,
  sanitizePuzzle,
  saveStore,
} from './builder-store.js';

const { escapeHTML } = UI;

const SIZES = [4, 5, 6];
const TOOL_ORDER = ['start', 'goal', 'rock'];
const TOOL_HELP = {
  start: 'Pip starts here and faces right.',
  goal: 'This is the goal flag. In the play game it shows as a star.',
  rock: 'A rock blocks the way. Tap it again to take it away.',
};
const SWITCHES = [
  { id: 'allowRepeat', label: 'Repeat', icon: 'repeat', tone: 'gold', help: 'Do the same steps again and again.' },
  { id: 'allowEvents', label: 'When tapped', icon: 'bolt', tone: 'pink', help: 'Run steps when you tap the big button.' },
  { id: 'allowIf', label: 'If blocked', icon: 'question', tone: 'teal', help: 'Turn when a rock is in the way.' },
];

const app = document.getElementById('builder-app');
const el = {};
let store = { version: 1, puzzles: [] };
let puzzle = freshPuzzle(5);
let tool = 'rock';
let editingId = null;
let playState = null;
let playOpen = false;
let pad = null;
let modalState = null;

/* ---------------- Small helpers ---------------- */

function prefersReducedMotion() {
  return typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function scrollToEl(node) {
  if (!node) return;
  try {
    node.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
  } catch (error) {
    try { node.scrollIntoView(); } catch (ignored) { /* ignore */ }
  }
}

/* ---------------- Saved-play state ---------------- */

function storePlayState() {
  if (!editingId) return;
  const record = store.puzzles.find((item) => item.id === editingId);
  if (!record) return;
  if (hasPlay(playState)) {
    record.play = { program: playState.program, solved: playState.solved === true };
  } else if (record.play) {
    delete record.play;
  }
  saveStore(store);
}

/* ---------------- Shell ---------------- */

function toolArt(id) {
  if (id === 'start') return Art.bolt();
  if (id === 'goal') return BuilderArt.flag();
  return BuilderArt.rock();
}

function shellHTML() {
  return `
  <header class="builder-topbar">
    <a class="btn btn--ghost btn--small builder-back" href="index.html">${Art.icon('chevron-left')}<span>Back</span></a>
    <h1 class="builder-title">Challenge Builder</h1>
    <span class="builder-top-art" aria-hidden="true">${Art.bolt()}</span>
  </header>
  <main class="builder-main" id="builder-main" tabindex="-1">
    <p class="builder-lead">Make your own puzzle. Then play it!</p>
    <div class="builder-layout">
      <section class="builder-card builder-make" id="bw-make-card" aria-labelledby="bw-make-title">
        <div class="builder-card-head">
          <span class="builder-step-no" aria-hidden="true">1</span>
          <h2 class="builder-card-title" id="bw-make-title">Make your grid</h2>
        </div>
        <div class="bw-editing-row" id="bw-editing-row" hidden>
          <p>Changing: <strong id="bw-editing-name"></strong></p>
          <button type="button" class="btn btn--ghost btn--small" id="bw-new-btn">${Art.icon('plus')}<span>New puzzle</span></button>
        </div>
        <p class="builder-label">Pick a grid size</p>
        <div class="bw-sizes" id="bw-sizes" role="group" aria-label="Grid size"></div>
        <p class="builder-label">Pick a thing. Then tap a cell.</p>
        <div class="bw-tools" id="bw-tools" role="group" aria-label="Pick a thing to put on the grid"></div>
        <p class="bw-tool-help" id="bw-tool-help"></p>
        <div class="bw-board-wrap">
          <div class="bw-board" id="bw-board" role="group" aria-label="Your puzzle grid"></div>
        </div>
        <p class="bw-msg" id="bw-msg" role="status" aria-live="polite"></p>
      </section>

      <section class="builder-card builder-rules" aria-labelledby="bw-rules-title">
        <div class="builder-card-head">
          <span class="builder-step-no" aria-hidden="true">2</span>
          <h2 class="builder-card-title" id="bw-rules-title">Pick the blocks</h2>
        </div>
        <p class="builder-help">Move, Turn left and Turn right are always on. Pick more blocks here.</p>
        <div class="bw-switches" id="bw-switches"></div>
        <p class="builder-label">Block limit</p>
        <p class="builder-help">How many blocks a player can use.</p>
        <div class="bw-limits" id="bw-limits" role="group" aria-label="Block limit"></div>
      </section>

      <section class="builder-card builder-playcard" id="bw-playcard" aria-labelledby="bw-play-title" hidden>
        <div class="builder-play-head">
          <div class="builder-card-head">
            <span class="builder-step-no builder-step-no--play" aria-hidden="true">3</span>
            <h2 class="builder-card-title" id="bw-play-title">Play your puzzle</h2>
          </div>
          <button type="button" class="btn btn--ghost btn--small" id="bw-play-close">${Art.icon('x')}<span>Close</span></button>
        </div>
        <p class="bw-solved" id="bw-solved" role="status" hidden></p>
        <div id="bw-play" class="bw-play-mount"></div>
      </section>

      <section class="builder-card builder-saved" aria-labelledby="bw-saved-title">
        <div class="builder-card-head">
          <span class="builder-card-icon" aria-hidden="true">${Art.icon('star')}</span>
          <h2 class="builder-card-title" id="bw-saved-title">My puzzles</h2>
        </div>
        <p class="builder-help">Puzzles stay on this device. Any kid can play them here.</p>
        <div class="bw-saved-list" id="bw-saved"></div>
      </section>
    </div>
  </main>
  <div class="builder-dock">
    <button type="button" class="btn btn--primary builder-dock-btn" id="bw-play-btn">${Art.icon('play')}<span>Play</span></button>
    <button type="button" class="btn builder-dock-btn builder-save-btn" id="bw-save-btn">${Art.icon('heart')}<span>Save</span></button>
  </div>
  <div id="bw-modal-root"></div>`;
}

/* ---------------- Rendering ---------------- */

function setMsg(text) {
  if (el.msg) el.msg.textContent = text || '';
}

function renderSizes() {
  el.sizes.innerHTML = SIZES.map((size) => {
    const on = puzzle.cols === size && puzzle.rows === size;
    return `<button type="button" class="bw-size-btn" data-size="${size}" aria-pressed="${on}">${size} × ${size}</button>`;
  }).join('');
}

function renderTools() {
  el.tools.innerHTML = TOOL_ORDER.map((id) => {
    const label = id === 'start' ? 'Start' : id === 'goal' ? 'Goal' : 'Rock';
    const on = tool === id;
    return `<button type="button" class="bw-tool-btn bw-tool-btn--${id}" data-tool="${id}" aria-pressed="${on}">
      <span class="bw-tool-art" aria-hidden="true">${toolArt(id)}</span>
      <span class="bw-tool-label">${label}</span>
    </button>`;
  }).join('');
  el.toolHelp.textContent = TOOL_HELP[tool] || '';
}

function renderBoard() {
  const active = document.activeElement;
  const activeCell = active && active.dataset ? active.dataset.cell : null;
  const rockSet = new Set(puzzle.rocks.map(key));
  const cells = [];
  for (let row = 0; row < puzzle.rows; row += 1) {
    for (let col = 0; col < puzzle.cols; col += 1) {
      const cellKey = `${col},${row}`;
      const isStart = puzzle.start.col === col && puzzle.start.row === row;
      const isGoal = puzzle.goal.col === col && puzzle.goal.row === row;
      const isRock = rockSet.has(cellKey);
      const place = `row ${row + 1}, column ${col + 1}`;
      let cls = `bw-cell ${(row + col) % 2 === 0 ? 'bw-cell--a' : 'bw-cell--b'}`;
      let art = '';
      let label = `${place}: empty`;
      if (isStart) {
        cls += ' is-start';
        art = `<span class="bw-cell-art bw-cell-pip">${Art.bolt()}</span>`;
        label = `${place}: Start, Pip the robot`;
      } else if (isGoal) {
        cls += ' is-goal';
        art = `<span class="bw-cell-art">${BuilderArt.flag()}</span>`;
        label = `${place}: Goal flag`;
      } else if (isRock) {
        cls += ' is-rock';
        art = `<span class="bw-cell-art bw-cell-rock">${BuilderArt.rock()}</span>`;
        label = `${place}: Rock`;
      }
      cells.push(`<button type="button" class="${cls}" data-cell="${cellKey}" aria-label="${label}">${art}</button>`);
    }
  }
  el.board.style.setProperty('--cols', puzzle.cols);
  el.board.style.setProperty('--rows', puzzle.rows);
  el.board.setAttribute('aria-label', `Your ${puzzle.cols} by ${puzzle.rows} puzzle grid`);
  el.board.innerHTML = cells.join('');
  if (activeCell) {
    const again = el.board.querySelector(`[data-cell="${activeCell}"]`);
    if (again) {
      try { again.focus({ preventScroll: true }); } catch (error) { /* ignore */ }
    }
  }
}

function renderSwitches() {
  el.switches.innerHTML = SWITCHES.map((item) => {
    const on = puzzle[item.id] === true;
    return `<button type="button" class="bw-switch-row bw-tone--${item.tone}" data-switch="${item.id}" role="switch" aria-checked="${on}">
      <span class="bw-switch-icon" aria-hidden="true">${Art.icon(item.icon)}</span>
      <span class="bw-switch-text">
        <span class="bw-switch-label">${item.label}</span>
        <span class="bw-switch-help">${item.help}</span>
      </span>
      <span class="bw-toggle" aria-hidden="true"><i></i></span>
    </button>`;
  }).join('');
}

function renderLimits() {
  el.limits.innerHTML = BLOCK_LIMITS.map((number) => {
    const on = puzzle.maxBlocks === number;
    return `<button type="button" class="bw-limit-btn" data-limit="${number}" aria-pressed="${on}">${number}</button>`;
  }).join('');
}

function previewHTML(p) {
  const rockSet = new Set(p.rocks.map(key));
  let cells = '';
  for (let row = 0; row < p.rows; row += 1) {
    for (let col = 0; col < p.cols; col += 1) {
      let cls = 'bw-mini-cell';
      if (p.start.col === col && p.start.row === row) cls += ' bw-mini-start';
      else if (p.goal.col === col && p.goal.row === row) cls += ' bw-mini-goal';
      else if (rockSet.has(`${col},${row}`)) cls += ' bw-mini-rock';
      cells += `<i class="${cls}"></i>`;
    }
  }
  return `<span class="bw-mini" style="--cols:${p.cols};--rows:${p.rows};" aria-hidden="true">${cells}</span>`;
}

function renderSaved() {
  if (!store.puzzles.length) {
    el.saved.innerHTML = `<div class="bw-saved-empty">
      <span class="bw-saved-empty-art" aria-hidden="true">${Art.icon('sparkles')}</span>
      <p>No puzzles yet. Make one and tap <strong>Save</strong>!</p>
    </div>`;
    return;
  }
  el.saved.innerHTML = store.puzzles.map((record) => {
    const p = record.puzzle;
    const rockCount = p.rocks.length;
    const rockText = rockCount === 0 ? 'No rocks' : rockCount === 1 ? '1 rock' : `${rockCount} rocks`;
    const solvedPill = record.play && record.play.solved ? ' <span class="bw-solved-pill">Solved!</span>' : '';
    return `<article class="bw-saved-item" data-saved="${escapeHTML(record.id)}">
      ${previewHTML(p)}
      <div class="bw-saved-info">
        <h3 class="bw-saved-name">${escapeHTML(record.name)}</h3>
        <p class="bw-saved-meta">${p.cols} × ${p.rows} · ${rockText}${solvedPill}</p>
      </div>
      <div class="bw-saved-actions">
        <button type="button" class="btn btn--primary btn--small bw-saved-play" data-saved-act="play" data-id="${escapeHTML(record.id)}">${Art.icon('play')}<span>Play</span></button>
        <button type="button" class="btn btn--ghost btn--small" data-saved-act="edit" data-id="${escapeHTML(record.id)}">${Art.icon('pencil')}<span>Edit</span></button>
        <button type="button" class="btn btn--danger-ghost btn--small" data-saved-act="delete" data-id="${escapeHTML(record.id)}">${Art.icon('trash')}<span>Delete</span></button>
      </div>
    </article>`;
  }).join('');
}

function updateEditingUI() {
  const record = editingId ? store.puzzles.find((item) => item.id === editingId) : null;
  if (!record) {
    editingId = null;
    el.editingRow.hidden = true;
    el.editingName.textContent = '';
    return;
  }
  el.editingName.textContent = record.name;
  el.editingRow.hidden = false;
}

function renderAll() {
  renderSizes();
  renderTools();
  renderBoard();
  renderSwitches();
  renderLimits();
  renderSaved();
}

/* ---------------- Editing the puzzle ---------------- */

function closePlay() {
  if (pad) {
    pad.destroy();
    pad = null;
  }
  playOpen = false;
  if (el.playcard) el.playcard.hidden = true;
  if (el.playMount) el.playMount.innerHTML = '';
  if (el.solvedNote) {
    el.solvedNote.hidden = true;
    el.solvedNote.innerHTML = '';
  }
}

function editChanged(msg) {
  if (playOpen) closePlay();
  renderBoard();
  setMsg(msg);
}

function pickTool(id) {
  if (!TOOL_ORDER.includes(id) || tool === id) return;
  tool = id;
  Sound.play('tap');
  renderTools();
}

function setGridSize(size) {
  if (!SIZES.includes(size)) return;
  if (puzzle.cols === size && puzzle.rows === size) return;
  const start = {
    col: clampInt(puzzle.start.col, 0, size - 1),
    row: clampInt(puzzle.start.row, 0, size - 1),
    facing: 'east',
  };
  const goal = {
    col: clampInt(puzzle.goal.col, 0, size - 1),
    row: clampInt(puzzle.goal.row, 0, size - 1),
  };
  const rocks = dedupeRocks(puzzle.rocks, start, goal, size, size);
  if (same(start, goal)) {
    const spot = findFreeCell(size, size, start, rocks);
    goal.col = spot.col;
    goal.row = spot.row;
  }
  puzzle.cols = size;
  puzzle.rows = size;
  puzzle.start = start;
  puzzle.goal = goal;
  puzzle.rocks = rocks;
  renderSizes();
  Sound.play('pop');
  editChanged(`Now ${size} × ${size}.`);
}

function tapCell(list) {
  const [col, row] = list.split(',').map(Number);
  if (!Number.isFinite(col) || !Number.isFinite(row)) return;
  const here = { col, row };
  const isStart = same(puzzle.start, here);
  const isGoal = same(puzzle.goal, here);
  const isRock = puzzle.rocks.some((item) => same(item, here));
  let msg = '';

  if (tool === 'rock') {
    if (isRock) {
      puzzle.rocks = puzzle.rocks.filter((item) => !same(item, here));
      msg = 'Rock taken away.';
      Sound.play('click');
    } else if (isStart || isGoal) {
      msg = 'Pick an empty cell for a rock.';
      Sound.play('oops');
      setMsg(msg);
      return;
    } else {
      puzzle.rocks.push(here);
      msg = 'Rock added.';
      Sound.play('pop');
    }
  } else if (tool === 'start') {
    if (isStart) {
      msg = 'Pip already starts here.';
      setMsg(msg);
      return;
    }
    if (isGoal) {
      const old = { col: puzzle.start.col, row: puzzle.start.row };
      puzzle.start = { col, row, facing: 'east' };
      puzzle.goal = old;
      msg = 'Start and Goal swapped places!';
    } else {
      if (isRock) puzzle.rocks = puzzle.rocks.filter((item) => !same(item, here));
      puzzle.start = { col, row, facing: 'east' };
      msg = 'Pip starts here now.';
    }
    Sound.play('pop');
  } else {
    if (isGoal) {
      msg = 'The flag is already here.';
      setMsg(msg);
      return;
    }
    if (isStart) {
      const old = { col: puzzle.goal.col, row: puzzle.goal.row };
      puzzle.goal = { col, row };
      puzzle.start = { col: old.col, row: old.row, facing: 'east' };
      msg = 'Goal and Start swapped places!';
    } else {
      if (isRock) puzzle.rocks = puzzle.rocks.filter((item) => !same(item, here));
      puzzle.goal = { col, row };
      msg = 'The flag is here now.';
    }
    Sound.play('pop');
  }
  editChanged(msg);
}

function toggleSwitch(id) {
  const item = SWITCHES.find((entry) => entry.id === id);
  if (!item) return;
  puzzle[id] = puzzle[id] !== true;
  renderSwitches();
  Sound.play(puzzle[id] ? 'pop' : 'click');
  editChanged(`${item.label} is ${puzzle[id] ? 'on' : 'off'}.`);
}

function setLimit(number) {
  if (!BLOCK_LIMITS.includes(number) || puzzle.maxBlocks === number) return;
  puzzle.maxBlocks = number;
  renderLimits();
  Sound.play('tap');
  editChanged(`Block limit is ${number} blocks.`);
}

/* ---------------- Play ---------------- */

function buildConfig() {
  return {
    id: 'builder-play',
    cols: puzzle.cols,
    rows: puzzle.rows,
    start: { col: puzzle.start.col, row: puzzle.start.row, facing: 'east' },
    goal: { col: puzzle.goal.col, row: puzzle.goal.row },
    obstacles: puzzle.rocks.map((item) => ({ col: item.col, row: item.row })),
    allowRepeat: puzzle.allowRepeat !== false,
    maxRepeat: 5,
    allowEvents: puzzle.allowEvents === true,
    maxTaps: 6,
    allowIf: puzzle.allowIf === true,
    maxBlocks: puzzle.maxBlocks,
    maxActions: 80,
    winText: 'You did it! Pip reached the goal!',
    hint: '',
    ariaLabel: `A ${puzzle.cols} by ${puzzle.rows} puzzle you made. Help Pip reach the goal.`,
  };
}

function showSolvedNote() {
  if (!el.solvedNote) return;
  el.solvedNote.innerHTML = `${Art.icon('star')}<span>You solved your own puzzle!</span>`;
  el.solvedNote.hidden = false;
}

function openPlay({ scroll = true } = {}) {
  el.playcard.hidden = false;
  if (!pad) {
    const state = playState
      ? { program: clonePlain(playState.program) || [], solved: playState.solved === true }
      : { program: [], solved: false };
    playState = { program: state.program, solved: state.solved };
    pad = Playground.mount(el.playMount, buildConfig(), {
      state,
      onChange: (data) => {
        playState = {
          program: Array.isArray(data.program) ? data.program : [],
          solved: data.solved === true,
        };
        storePlayState();
      },
      onSolved: () => {
        showSolvedNote();
        Celebrate.confetti({ count: 40 });
        storePlayState();
        renderSaved();
      },
    });
  }
  playOpen = true;
  if (scroll) scrollToEl(el.playcard);
}

function playButton() {
  if (!playOpen) {
    openPlay({ scroll: true });
    return;
  }
  scrollToEl(el.playcard);
}

/* ---------------- Saved puzzle actions ---------------- */

function loadPuzzle(record, { play = false } = {}) {
  const cleanPuzzle = sanitizePuzzle(record.puzzle);
  if (!cleanPuzzle) return;
  closePlay();
  editingId = record.id;
  puzzle = cleanPuzzle;
  playState = record.play ? sanitizePlayState(record.play) : null;
  renderAll();
  updateEditingUI();
  Sound.play('tap');
  if (play) {
    openPlay({ scroll: true });
  } else {
    setMsg(`Now changing “${record.name}”.`);
    scrollToEl(el.makeCard);
  }
}

function newPuzzle() {
  closePlay();
  editingId = null;
  playState = null;
  puzzle = freshPuzzle(puzzle.cols);
  renderAll();
  updateEditingUI();
  Sound.play('pop');
  setMsg('New puzzle! Tap a cell to add a rock.');
  scrollToEl(el.makeCard);
}

function deletePuzzle(id) {
  const before = store.puzzles.length;
  store.puzzles = store.puzzles.filter((item) => item.id !== id);
  if (store.puzzles.length === before) return;
  if (editingId === id) {
    editingId = null;
    updateEditingUI();
  }
  saveStore(store);
  renderSaved();
  Sound.play('click');
  setMsg('Puzzle deleted.');
}

function handleSaved(action, id) {
  const record = store.puzzles.find((item) => item.id === id);
  if (!record) {
    renderSaved();
    return;
  }
  if (action === 'play') loadPuzzle(record, { play: true });
  else if (action === 'edit') loadPuzzle(record, { play: false });
  else if (action === 'delete') askDelete(record);
}

/* ---------------- Modal ---------------- */

function closeModal(instant = false) {
  if (!modalState) return;
  const { lastFocus, keyHandler } = modalState;
  modalState = null;
  document.removeEventListener('keydown', keyHandler);
  const root = el.modalRoot;
  const backdrop = root ? root.firstElementChild : null;
  if (backdrop && !instant) {
    backdrop.classList.remove('is-open');
    window.setTimeout(() => {
      if (root && root.firstElementChild === backdrop) root.innerHTML = '';
    }, 220);
  } else if (root) {
    root.innerHTML = '';
  }
  if (lastFocus && typeof lastFocus.focus === 'function') {
    try { lastFocus.focus({ preventScroll: true }); } catch (error) { /* ignore */ }
  }
}

function openModal(innerHTML, { onAction } = {}) {
  closeModal(true);
  const root = el.modalRoot;
  const lastFocus = document.activeElement;
  root.innerHTML = `<div class="modal-backdrop bw-modal">
    <div class="modal-card bw-modal-card" role="dialog" aria-modal="true" aria-labelledby="bw-modal-title" tabindex="-1">${innerHTML}</div>
  </div>`;
  const backdrop = root.firstElementChild;
  const card = backdrop.firstElementChild;
  const keyHandler = (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      closeModal();
      return;
    }
    if (event.key !== 'Tab') return;
    const items = Array.from(card.querySelectorAll('button:not([disabled]), input:not([disabled]), [href]'));
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };
  modalState = { lastFocus, keyHandler };
  backdrop.addEventListener('click', (event) => {
    const button = event.target instanceof Element ? event.target.closest('[data-bw-modal]') : null;
    if (button) {
      const action = button.dataset.bwModal;
      if (action === 'close') {
        closeModal();
        return;
      }
      if (typeof onAction === 'function' && onAction(action) === false) return;
      closeModal();
      return;
    }
    if (event.target === backdrop) closeModal();
  });
  document.addEventListener('keydown', keyHandler);
  window.requestAnimationFrame(() => {
    if (root.firstElementChild === backdrop) backdrop.classList.add('is-open');
  });
  return card;
}

function performSave(name) {
  const now = new Date().toISOString();
  let record = editingId ? store.puzzles.find((item) => item.id === editingId) : null;
  const play = hasPlay(playState)
    ? { program: clonePlain(playState.program) || [], solved: playState.solved === true }
    : null;
  if (record) {
    record.name = name;
    record.puzzle = clonePlain(puzzle);
    record.updatedAt = now;
    if (play) record.play = play;
    else delete record.play;
  } else {
    record = { id: makeId(), name, puzzle: clonePlain(puzzle), updatedAt: now };
    if (play) record.play = play;
    store.puzzles.unshift(record);
    editingId = record.id;
  }
  const ok = saveStore(store);
  renderSaved();
  updateEditingUI();
  if (ok) {
    Sound.play('fanfare');
    Celebrate.confetti({ count: 44 });
    setMsg(`Saved! Your puzzle is called “${name}”.`);
    UI.toast(`Saved “${name}”!`);
  } else {
    Sound.play('oops');
    setMsg('I could not save on this device. Your puzzle is still here to play.');
    UI.toast('Could not save on this device.');
  }
}

function openSaveModal() {
  const existing = editingId ? store.puzzles.find((item) => item.id === editingId) : null;
  const card = openModal(`
    <button type="button" class="icon-btn modal-x" data-bw-modal="close" aria-label="Close">${Art.icon('x')}</button>
    <div class="modal-head">
      <p class="modal-kicker">Save</p>
      <h2 class="modal-title" id="bw-modal-title">Name your puzzle</h2>
    </div>
    <div class="modal-content">
      <label class="bw-save-label" for="bw-name-input">Up to 12 letters</label>
      <input class="bw-name-input" id="bw-name-input" type="text" maxlength="12" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" placeholder="My puzzle" value="${existing ? escapeHTML(existing.name) : ''}">
      <p class="bw-save-error" id="bw-name-error" role="alert" hidden></p>
    </div>
    <div class="modal-actions">
      <button type="button" class="btn btn--primary" data-bw-modal="save">${Art.icon('check')}<span>Save it!</span></button>
      <button type="button" class="btn btn--ghost" data-bw-modal="close">Cancel</button>
    </div>`, {
    onAction: (action) => {
      if (action !== 'save') return true;
      const name = cleanName(input.value);
      if (!name) {
        error.textContent = 'Type a name first.';
        error.hidden = false;
        Sound.play('oops');
        input.focus();
        return false;
      }
      performSave(name);
      return true;
    },
  });
  const input = card.querySelector('#bw-name-input');
  const error = card.querySelector('#bw-name-error');
  input.addEventListener('input', () => {
    const clean = cleanTyping(input.value);
    if (clean !== input.value) input.value = clean;
    error.hidden = true;
  });
  input.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    const saveBtn = card.querySelector('[data-bw-modal="save"]');
    if (saveBtn) saveBtn.click();
  });
  window.setTimeout(() => {
    try {
      input.focus({ preventScroll: true });
      input.select();
    } catch (err) { /* ignore */ }
  }, 40);
}

function askDelete(record) {
  openModal(`
    <button type="button" class="icon-btn modal-x" data-bw-modal="close" aria-label="Close">${Art.icon('x')}</button>
    <div class="modal-head">
      <p class="modal-kicker">Delete</p>
      <h2 class="modal-title" id="bw-modal-title">Delete “${escapeHTML(record.name)}”?</h2>
    </div>
    <div class="modal-content"><p>This puzzle will be gone for good.</p></div>
    <div class="modal-actions">
      <button type="button" class="btn btn--danger" data-bw-modal="delete">${Art.icon('trash')}<span>Delete it</span></button>
      <button type="button" class="btn btn--ghost" data-bw-modal="close">Keep it</button>
    </div>`, {
    onAction: (action) => {
      if (action === 'delete') deletePuzzle(record.id);
      return true;
    },
  });
}

/* ---------------- Events ---------------- */

function onClick(event) {
  const target = event.target instanceof Element ? event.target.closest('button') : null;
  if (!target || target.disabled) return;
  if (target.dataset.size) {
    setGridSize(Number(target.dataset.size));
  } else if (target.dataset.tool) {
    pickTool(target.dataset.tool);
  } else if (target.dataset.cell) {
    tapCell(target.dataset.cell);
  } else if (target.dataset.switch) {
    toggleSwitch(target.dataset.switch);
  } else if (target.dataset.limit) {
    setLimit(Number(target.dataset.limit));
  } else if (target.dataset.savedAct) {
    handleSaved(target.dataset.savedAct, target.dataset.id);
  } else if (target.id === 'bw-play-btn') {
    playButton();
  } else if (target.id === 'bw-save-btn') {
    openSaveModal();
  } else if (target.id === 'bw-play-close') {
    closePlay();
  } else if (target.id === 'bw-new-btn') {
    newPuzzle();
  }
}

/* ---------------- Boot ---------------- */

function boot() {
  app.innerHTML = shellHTML();
  el.sizes = document.getElementById('bw-sizes');
  el.tools = document.getElementById('bw-tools');
  el.toolHelp = document.getElementById('bw-tool-help');
  el.board = document.getElementById('bw-board');
  el.msg = document.getElementById('bw-msg');
  el.switches = document.getElementById('bw-switches');
  el.limits = document.getElementById('bw-limits');
  el.saved = document.getElementById('bw-saved');
  el.editingRow = document.getElementById('bw-editing-row');
  el.editingName = document.getElementById('bw-editing-name');
  el.makeCard = document.getElementById('bw-make-card');
  el.playcard = document.getElementById('bw-playcard');
  el.playMount = document.getElementById('bw-play');
  el.solvedNote = document.getElementById('bw-solved');
  el.modalRoot = document.getElementById('bw-modal-root');

  Sound.setEnabled(State.getSettings().soundOn !== false);
  store = loadStore();
  puzzle = freshPuzzle(5);
  renderAll();
  updateEditingUI();
  setMsg('Tap a cell to add a rock. Pick Start or Goal to move them.');
  app.addEventListener('click', onClick);
}

boot();
