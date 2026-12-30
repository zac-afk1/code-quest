/**
 * Code Quest — parser and path helpers for the World 10 "Draw with Code" pad.
 * Owns: turning typed turtle lines (forward, left, right, repeat/end) into a
 * flat action list with friendly line-number messages, plus the pure pen
 * path helpers used by js/turtle.js for drawing and dot checks.
 *
 * Commands: forward N (1-200), right D / left D (1-360 degrees),
 * repeat N ... end (1-9, 2 deep). The pen is always down.
 */

export const ARENA_SIZE = 300;
export const DOT_NEAR = 8;
const MAX_LINES = 80;
const MAX_REPEAT_DEPTH = 2;
const MAX_REPEAT_COUNT = 9;
const MAX_FORWARD = 200;
const MAX_TURN = 360;
const MAX_ACTIONS = 200;

/* ------------------------------------------------------------------ */
/* Draw parser: friendly line messages                                 */
/* ------------------------------------------------------------------ */

/**
 * Parse draw code. Returns:
 *   { ok: true, actions: [{ type: 'forward' | 'left' | 'right', value, line }] }
 *   { ok: false, line: N, message: 'kid-friendly message' }  (line 0 = whole box)
 */
export function parseDraw(source) {
  const lines = String(source ?? '').replace(/\r\n?/g, '\n').split('\n');
  const codeLineCount = lines.filter((line) => line.trim()).length;
  if (codeLineCount > MAX_LINES) {
    return { ok: false, line: MAX_LINES + 1, message: `Line ${MAX_LINES + 1}: this program has too many lines. Use ${MAX_LINES} lines or fewer.` };
  }

  const root = [];
  const stack = [];
  let multiplier = 1;
  let planned = 0;
  const fail = (line, message) => ({ ok: false, line, message });
  const body = () => (stack.length ? stack[stack.length - 1].body : root);
  const addNode = (node, line) => {
    planned += multiplier;
    if (planned > MAX_ACTIONS) {
      return fail(line, `Line ${line}: this code is very long. Use fewer steps or fewer repeats and try again.`);
    }
    body().push(node);
    return null;
  };

  for (let index = 0; index < lines.length; index += 1) {
    const lineNo = index + 1;
    const raw = lines[index].trim();
    if (!raw) continue;
    const rawWord = raw.split(/\s+/)[0];
    const parts = raw.toLowerCase().replace(/\s+/g, ' ').split(' ');
    const word = parts[0];
    let problem = null;

    if (word === 'forward') {
      const num = parts.length === 2 && /^-?\d+$/.test(parts[1]) ? Number(parts[1]) : NaN;
      if (parts.length === 1 || (parts.length === 2 && Number.isNaN(num))) {
        return fail(lineNo, `Line ${lineNo}: forward needs a number, like forward 40.`);
      }
      if (parts.length > 2) {
        return fail(lineNo, `Line ${lineNo}: forward needs just one number, like forward 40.`);
      }
      if (num < 1 || num > MAX_FORWARD) {
        return fail(lineNo, `Line ${lineNo}: forward can go from 1 to ${MAX_FORWARD}. Try forward 40.`);
      }
      problem = addNode({ type: 'forward', value: num, line: lineNo }, lineNo);
      if (problem) return problem;
    } else if (word === 'left' || word === 'right') {
      const num = parts.length === 2 && /^-?\d+$/.test(parts[1]) ? Number(parts[1]) : NaN;
      if (parts.length === 1 || (parts.length === 2 && Number.isNaN(num))) {
        return fail(lineNo, `Line ${lineNo}: ${word} needs a number, like ${word} 90.`);
      }
      if (parts.length > 2) {
        return fail(lineNo, `Line ${lineNo}: ${word} needs just one number, like ${word} 90.`);
      }
      if (num < 1 || num > MAX_TURN) {
        return fail(lineNo, `Line ${lineNo}: ${word} can go from 1 to ${MAX_TURN}. Try ${word} 90.`);
      }
      problem = addNode({ type: word, value: num, line: lineNo }, lineNo);
      if (problem) return problem;
    } else if (word === 'repeat') {
      if (parts.length === 1) {
        return fail(lineNo, `Line ${lineNo}: tell repeat how many times. Try repeat 4.`);
      }
      const count = parts.length === 2 && /^\d+$/.test(parts[1]) ? Number(parts[1]) : NaN;
      if (!(count >= 1 && count <= MAX_REPEAT_COUNT)) {
        return fail(lineNo, `Line ${lineNo}: repeat needs a number from 1 to ${MAX_REPEAT_COUNT}. Try repeat 4.`);
      }
      if (stack.length >= MAX_REPEAT_DEPTH) {
        return fail(lineNo, `Line ${lineNo}: repeats can only go ${MAX_REPEAT_DEPTH} deep. Take out one repeat.`);
      }
      const node = { type: 'repeat', count, body: [], line: lineNo };
      body().push(node);
      stack.push({ node, body: node.body, line: lineNo });
      multiplier *= count;
    } else if (word === 'end') {
      if (parts.length > 1) {
        return fail(lineNo, `Line ${lineNo}: type end by itself to close a repeat.`);
      }
      if (!stack.length) {
        return fail(lineNo, `Line ${lineNo}: this end has no repeat to close.`);
      }
      const closed = stack.pop();
      multiplier = Math.max(1, Math.round(multiplier / closed.node.count));
    } else {
      return fail(lineNo, `Line ${lineNo}: I don't know the word '${rawWord}'. Try forward 40, right 90 or left 45.`);
    }
  }

  if (stack.length) {
    const open = stack[stack.length - 1];
    return fail(open.line, `Line ${open.line}: this repeat has no end. Type end to close it.`);
  }

  const actions = [];
  let expandError = null;
  function expand(nodes) {
    for (const node of nodes) {
      if (expandError) return;
      if (node.type === 'repeat') {
        for (let count = 0; count < node.count; count += 1) {
          expand(node.body);
          if (expandError) return;
        }
      } else {
        actions.push({ type: node.type, value: node.value, line: node.line });
        if (actions.length > MAX_ACTIONS) {
          expandError = fail(node.line || 0, `Line ${node.line || 0}: this code does too much. Use fewer steps or repeats and try again.`);
          return;
        }
      }
    }
  }
  expand(root);
  if (expandError) return expandError;
  if (!actions.length) {
    return fail(0, 'Type some code first, like forward 40, then press Run!');
  }
  return { ok: true, actions };
}

/* ------------------------------------------------------------------ */
/* Turtle path helpers                                                 */
/* ------------------------------------------------------------------ */

/** Walk the actions without drawing. Returns the pen path points and end pose. */
export function traceActions(actions, start = {}) {
  let x = Number.isFinite(Number(start.x)) ? Number(start.x) : 150;
  let y = Number.isFinite(Number(start.y)) ? Number(start.y) : 150;
  let heading = Number.isFinite(Number(start.heading)) ? Number(start.heading) : 0;
  const points = [{ x, y }];
  for (const action of actions) {
    if (action.type === 'forward') {
      const rad = (heading * Math.PI) / 180;
      x += Math.sin(rad) * action.value;
      y -= Math.cos(rad) * action.value;
      points.push({ x, y });
    } else if (action.type === 'right') {
      heading += action.value;
    } else if (action.type === 'left') {
      heading -= action.value;
    }
  }
  return { points, x, y, heading: ((heading % 360) + 360) % 360 };
}

/** Distance from a point to a line segment. Used for "the pen passed near a dot". */
export function distanceToSegment(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const lengthSq = dx * dx + dy * dy;
  let t = lengthSq === 0 ? 0 : ((px - ax) * dx + (py - ay) * dy) / lengthSq;
  t = Math.max(0, Math.min(1, t));
  const nx = ax + t * dx;
  const ny = ay + t * dy;
  return Math.hypot(px - nx, py - ny);
}

