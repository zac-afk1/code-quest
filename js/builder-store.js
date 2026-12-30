/**
 * Code Quest — Challenge Builder data (js/builder-store.js).
 * Owns: the puzzle shape, safe reading and writing of saved puzzles in
 * localStorage key `codeQuest.builder.v1`, and name cleaning.
 * A missing or corrupt store reads as an empty list. Bad puzzles are dropped.
 */

export const STORE_KEY = 'codeQuest.builder.v1';
export const MAX_NAME = 12;
export const BLOCK_LIMITS = [8, 12, 16, 24];

export function clampInt(value, min, max) {
  const number = Number(value);
  if (!Number.isFinite(number)) return min;
  return Math.max(min, Math.min(max, Math.round(number)));
}

export function key(cell) {
  return `${cell.col},${cell.row}`;
}

export function same(a, b) {
  return a.col === b.col && a.row === b.row;
}

export function clonePlain(value) {
  try {
    return JSON.parse(JSON.stringify(value));
  } catch (error) {
    return null;
  }
}

export function makeId() {
  const part = Math.random().toString(36).slice(2, 6);
  return `puz-${Date.now().toString(36)}-${part}`;
}

/* ---------------- Puzzle shape ---------------- */

export function freshPuzzle(size = 5) {
  const mid = Math.floor(size / 2);
  return {
    cols: size,
    rows: size,
    start: { col: 0, row: mid, facing: 'east' },
    goal: { col: size - 1, row: mid },
    rocks: [],
    allowRepeat: true,
    allowEvents: false,
    allowIf: false,
    maxBlocks: 12,
  };
}

export function findFreeCell(cols, rows, start, rocks) {
  const used = new Set([key(start), ...rocks.map(key)]);
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      if (!used.has(`${col},${row}`)) return { col, row };
    }
  }
  return { col: (start.col + 1) % cols, row: start.row };
}

export function dedupeRocks(raw, start, goal, cols, rows) {
  const seen = new Set([key(start), key(goal)]);
  const out = [];
  for (const item of Array.isArray(raw) ? raw : []) {
    if (!item || typeof item !== 'object') continue;
    const cell = {
      col: clampInt(item.col, 0, cols - 1),
      row: clampInt(item.row, 0, rows - 1),
    };
    const cellKey = key(cell);
    if (seen.has(cellKey)) continue;
    seen.add(cellKey);
    out.push(cell);
  }
  return out;
}

/** Always returns one safe puzzle with exactly one start and one goal. */
export function sanitizePuzzle(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const cols = clampInt(raw.cols, 4, 6);
  const rows = clampInt(raw.rows, 4, 6);
  const start = {
    col: clampInt(raw.start && raw.start.col, 0, cols - 1),
    row: clampInt(raw.start && raw.start.row, 0, rows - 1),
    facing: 'east',
  };
  const goal = {
    col: clampInt(raw.goal && raw.goal.col, 0, cols - 1),
    row: clampInt(raw.goal && raw.goal.row, 0, rows - 1),
  };
  const rocks = dedupeRocks(raw.rocks, start, goal, cols, rows);
  if (same(start, goal)) {
    const spot = findFreeCell(cols, rows, start, rocks);
    goal.col = spot.col;
    goal.row = spot.row;
  }
  return {
    cols,
    rows,
    start,
    goal,
    rocks,
    allowRepeat: raw.allowRepeat !== false,
    allowEvents: raw.allowEvents === true,
    allowIf: raw.allowIf === true,
    maxBlocks: BLOCK_LIMITS.includes(Number(raw.maxBlocks)) ? Number(raw.maxBlocks) : 12,
  };
}

/* ---------------- Names and play state ---------------- */

export function cleanTyping(value) {
  return String(value == null ? '' : value)
    .replace(/[^a-zA-Z0-9 '-]/g, '')
    .replace(/\s{2,}/g, ' ')
    .slice(0, MAX_NAME);
}

export function cleanName(value) {
  return cleanTyping(value).trim();
}

export function sanitizePlayState(raw) {
  if (!raw || typeof raw !== 'object') return { program: [], solved: false };
  return {
    program: Array.isArray(raw.program) ? raw.program : [],
    solved: raw.solved === true,
  };
}

export function hasPlay(play) {
  return Boolean(play && ((Array.isArray(play.program) && play.program.length > 0) || play.solved === true));
}

/* ---------------- Saved puzzles ---------------- */

function sanitizeRecord(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const id = typeof raw.id === 'string' && /^[a-zA-Z0-9_-]{1,40}$/.test(raw.id) ? raw.id : null;
  const name = cleanName(raw.name);
  const cleanPuzzle = sanitizePuzzle(raw.puzzle);
  if (!id || !name || !cleanPuzzle) return null;
  const record = {
    id,
    name,
    puzzle: cleanPuzzle,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : null,
  };
  const play = sanitizePlayState(raw.play);
  if (hasPlay(play)) record.play = play;
  return record;
}

export function loadStore() {
  try {
    const text = window.localStorage.getItem(STORE_KEY);
    if (!text) return { version: 1, puzzles: [] };
    const raw = JSON.parse(text);
    const list = raw && Array.isArray(raw.puzzles) ? raw.puzzles : [];
    const seen = new Set();
    const puzzles = [];
    for (const item of list) {
      const record = sanitizeRecord(item);
      if (!record || seen.has(record.id)) continue;
      seen.add(record.id);
      puzzles.push(record);
    }
    return { version: 1, puzzles };
  } catch (error) {
    return { version: 1, puzzles: [] };
  }
}

export function saveStore(store) {
  try {
    window.localStorage.setItem(STORE_KEY, JSON.stringify(store));
    return true;
  } catch (error) {
    return false;
  }
}
