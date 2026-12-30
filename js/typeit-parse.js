/**
 * Code Quest — parser for typed code (used by js/typeit.js).
 * Owns: turning typed lines into a program tree and a flat action list,
 * with friendly line-number messages.
 *
 * Commands:
 *   move [N] / forward [N]   left / right / turn left / turn right
 *   repeat N ... end         if blocked ... else ... end
 *   teach NAME ... end       teach a new command (name: 3-10 letters, a-z)
 *   NAME                     call a command taught earlier in the program
 *   set score N              make a number called score (0-20), or change it
 *   add M to score           put M more in score (1-9), after set score
 *   repeat until score T ... end   loop until score reaches T (1-20)
 *
 * Limits: 3 commands per program, 80 lines, 6 nested calls, 200 actions,
 * 2 nested repeats. repeat until runs at most 30 loops per run (see
 * js/typeit-score.js); the runner stops it and explains why.
 */

export const MAX_CALL_DEPTH = 6;
const MAX_LINES = 80;
const MAX_COMMANDS = 3;
const MAX_REPEAT_DEPTH = 2;
const MAX_BLOCK_DEPTH = 3;
const MAX_ACTIONS = 200;
const MAX_SCORE_VALUE = 20;
const MAX_SCORE_TARGET = 20;
const MAX_ADD_VALUE = 9;

const RESERVED_WORDS = new Set([
  'move', 'forward', 'left', 'right', 'turn', 'repeat',
  'if', 'ifblocked', 'then', 'else', 'end', 'teach',
]);
const SCORE_WORDS = new Set(['set', 'add', 'score', 'until']);

/**
 * Parse typed code. Returns:
 *   { ok: true, actions: ['move', 'turn-left', ...], program, commands }
 *   { ok: false, line: N, message: 'kid-friendly message' }  (line 0 = whole box)
 */
export function parseProgram(source, { allowRepeat = true, allowCommands = true, allowScore = false } = {}) {
  const lines = String(source ?? '').replace(/\r\n?/g, '\n').split('\n');
  const codeLineCount = lines.filter((line) => line.trim()).length;
  if (codeLineCount > MAX_LINES) {
    return { ok: false, line: MAX_LINES + 1, message: `Line ${MAX_LINES + 1}: this program has too many lines. Use ${MAX_LINES} lines or fewer.` };
  }

  const root = [];
  const stack = [];
  const commands = new Map();
  let taughtCount = 0;
  let multiplier = 1;
  let plannedActions = 0;
  let scoreIsSet = false;

  const fail = (line, message) => ({ ok: false, line, message });
  const currentBody = () => (stack.length ? stack[stack.length - 1].body : root);
  const definingCommand = () => {
    for (let index = stack.length - 1; index >= 0; index -= 1) {
      if (stack[index].kind === 'teach') return stack[index].name;
    }
    return null;
  };
  const blockDepth = () => stack.filter((frame) => frame.kind === 'repeat' || frame.kind === 'repeat-until' || frame.kind === 'if').length;

  function addNode(node, line, cost) {
    plannedActions += cost * multiplier;
    if (plannedActions > MAX_ACTIONS) {
      return fail(line, `Line ${line}: this code is very long. Use fewer steps or fewer repeats and try again.`);
    }
    currentBody().push(node);
    return null;
  }

  for (let index = 0; index < lines.length; index += 1) {
    const lineNo = index + 1;
    const raw = lines[index].trim();
    if (!raw) continue;
    const rawWord = raw.split(/\s+/)[0];
    const parts = raw.toLowerCase().replace(/\s+/g, ' ').split(' ');
    const word = parts[0];
    let problem = null;

    if (word === 'teach') {
      if (!allowCommands) {
        return fail(lineNo, `Line ${lineNo}: teach is not ready for this puzzle yet. Try move, left or right.`);
      }
      if (stack.some((frame) => frame.kind === 'teach')) {
        return fail(lineNo, `Line ${lineNo}: you cannot put teach inside another teach.`);
      }
      if (stack.length) {
        return fail(lineNo, `Line ${lineNo}: put teach at the top, not inside a repeat or if.`);
      }
      if (parts.length === 1) {
        return fail(lineNo, `Line ${lineNo}: teach needs a name, like teach jump.`);
      }
      if (parts.length > 2) {
        return fail(lineNo, `Line ${lineNo}: teach needs one name, like teach jump.`);
      }
      const name = parts[1];
      /* Command names are 3-10 letters. "go" is the one short helper name
         used by the first Make a Command lesson, so it is allowed too. */
      if (!/^[a-z]{3,10}$/.test(name) && name !== 'go') {
        return fail(lineNo, `Line ${lineNo}: a command name must be 3 to 10 letters only, like jump.`);
      }
      if (RESERVED_WORDS.has(name) || (allowScore && SCORE_WORDS.has(name))) {
        return fail(lineNo, `Teams already know '${name}'. Pick a new name, like jump.`);
      }
      if (commands.has(name)) {
        return fail(lineNo, `You already taught '${name}'. Pick a new name, like jump.`);
      }
      if (taughtCount >= MAX_COMMANDS) {
        return fail(lineNo, `Line ${lineNo}: you can teach up to ${MAX_COMMANDS} commands in one puzzle.`);
      }
      taughtCount += 1;
      const node = { type: 'teach', name, body: [], line: lineNo };
      root.push(node);
      stack.push({ kind: 'teach', name, node, body: node.body, line: lineNo });
    } else if (allowScore && word === 'set') {
      if (parts.length < 3) {
        return fail(lineNo, `Line ${lineNo}: set needs a number, like set score 0.`);
      }
      if (parts[1] !== 'score') {
        return fail(lineNo, `Line ${lineNo}: set needs the word score, like set score 0.`);
      }
      if (!/^\d+$/.test(parts[2])) {
        return fail(lineNo, `Line ${lineNo}: set score needs a number, like set score 0.`);
      }
      if (parts.length > 3) {
        return fail(lineNo, `Line ${lineNo}: type set score ${parts[2]} by itself.`);
      }
      const value = Number(parts[2]);
      if (value > MAX_SCORE_VALUE) {
        return fail(lineNo, `Line ${lineNo}: set score can use a number from 0 to ${MAX_SCORE_VALUE}. Try set score 0.`);
      }
      problem = addNode({ type: 'set', value, line: lineNo }, lineNo, 1);
      if (problem) return problem;
      scoreIsSet = true;
    } else if (allowScore && word === 'add') {
      if (parts.length < 2 || !/^\d+$/.test(parts[1])) {
        return fail(lineNo, `Line ${lineNo}: add needs a number, like add 1 to score.`);
      }
      if (parts.length !== 4 || parts[2] !== 'to' || parts[3] !== 'score') {
        return fail(lineNo, `Line ${lineNo}: add needs to look like add 1 to score.`);
      }
      const value = Number(parts[1]);
      if (value < 1 || value > MAX_ADD_VALUE) {
        return fail(lineNo, `Line ${lineNo}: add can use a number from 1 to ${MAX_ADD_VALUE}. Try add 1 to score.`);
      }
      if (!scoreIsSet) {
        return fail(lineNo, `Line ${lineNo}: set score first, then add to it. Try set score 0 at the top.`);
      }
      problem = addNode({ type: 'add', value, line: lineNo }, lineNo, 1);
      if (problem) return problem;
    } else if (word === 'move' || word === 'forward') {
      let count = 1;
      if (parts.length === 2) {
        if (!/^\d+$/.test(parts[1])) {
          return fail(lineNo, `Line ${lineNo}: ${word} needs a number like ${word} 3.`);
        }
        count = Number(parts[1]);
        if (count < 1 || count > 8) {
          return fail(lineNo, `Line ${lineNo}: ${word} can go from 1 to 8 steps. Try ${word} 3.`);
        }
      } else if (parts.length > 2) {
        return fail(lineNo, `Line ${lineNo}: ${word} needs just one number, like ${word} 3.`);
      }
      for (let step = 0; step < count; step += 1) {
        problem = addNode({ type: 'move', line: lineNo }, lineNo, 1);
        if (problem) return problem;
      }
    } else if (word === 'left' || word === 'right') {
      if (parts.length > 1) {
        return fail(lineNo, `Line ${lineNo}: type ${word} by itself, or type turn ${word}.`);
      }
      problem = addNode({ type: word === 'left' ? 'turn-left' : 'turn-right', line: lineNo }, lineNo, 1);
      if (problem) return problem;
    } else if (word === 'turn') {
      if (parts.length === 1) {
        return fail(lineNo, `Line ${lineNo}: type turn left or turn right.`);
      }
      if (parts.length === 2 && (parts[1] === 'left' || parts[1] === 'right')) {
        problem = addNode({ type: parts[1] === 'left' ? 'turn-left' : 'turn-right', line: lineNo }, lineNo, 1);
        if (problem) return problem;
      } else {
        return fail(lineNo, `Line ${lineNo}: try turn left or turn right.`);
      }
    } else if (word === 'if' || word === 'ifblocked') {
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
      if (blockDepth() >= MAX_BLOCK_DEPTH) {
        return fail(lineNo, `Line ${lineNo}: blocks can only go 3 deep. Take out one repeat or if.`);
      }
      const node = { type: 'if', then: [], else: [], line: lineNo };
      currentBody().push(node);
      stack.push({ kind: 'if', node, body: node.then, line: lineNo, seenElse: false });
    } else if (word === 'repeat') {
      if (!allowRepeat) {
        return fail(lineNo, `Line ${lineNo}: repeat is not ready for this puzzle yet. Try move, left or right.`);
      }
      if (allowScore && parts[1] === 'until') {
        if (parts.length < 3) {
          return fail(lineNo, `Line ${lineNo}: repeat until needs a score target, like repeat until score 3.`);
        }
        if (parts[2] !== 'score') {
          return fail(lineNo, `Line ${lineNo}: repeat until needs score after until, like repeat until score 3.`);
        }
        if (parts.length < 4 || !/^\d+$/.test(parts[3])) {
          return fail(lineNo, `Line ${lineNo}: repeat until needs a number, like repeat until score 3.`);
        }
        if (parts.length > 4) {
          return fail(lineNo, `Line ${lineNo}: repeat until score ${parts[3]} is all you need on this line.`);
        }
        const target = Number(parts[3]);
        if (target < 1 || target > MAX_SCORE_TARGET) {
          return fail(lineNo, `Line ${lineNo}: repeat until score needs a number from 1 to ${MAX_SCORE_TARGET}. Try repeat until score 3.`);
        }
        if (!scoreIsSet) {
          return fail(lineNo, `Line ${lineNo}: set score first, then use repeat until. Try set score 0 at the top.`);
        }
        if (stack.filter((frame) => frame.kind === 'repeat' || frame.kind === 'repeat-until').length >= MAX_REPEAT_DEPTH) {
          return fail(lineNo, `Line ${lineNo}: repeats can only go 2 deep. Take out one repeat.`);
        }
        if (blockDepth() >= MAX_BLOCK_DEPTH) {
          return fail(lineNo, `Line ${lineNo}: blocks can only go 3 deep. Take out one repeat or if.`);
        }
        const untilNode = { type: 'repeat-until', target, body: [], line: lineNo };
        currentBody().push(untilNode);
        stack.push({ kind: 'repeat-until', node: untilNode, body: untilNode.body, line: lineNo });
      } else {
        if (parts.length === 1) {
          return fail(lineNo, `Line ${lineNo}: tell repeat how many times. Try repeat 3.`);
        }
        if (parts.length !== 2 || !/^\d+$/.test(parts[1])) {
          return fail(lineNo, `Line ${lineNo}: repeat needs a number from 1 to 9. Try repeat 3.`);
        }
        const count = Number(parts[1]);
        if (count < 1 || count > 9) {
          return fail(lineNo, `Line ${lineNo}: repeat needs a number from 1 to 9. Try repeat 3.`);
        }
        if (stack.filter((frame) => frame.kind === 'repeat' || frame.kind === 'repeat-until').length >= MAX_REPEAT_DEPTH) {
          return fail(lineNo, `Line ${lineNo}: repeats can only go 2 deep. Take out one repeat.`);
        }
        if (blockDepth() >= MAX_BLOCK_DEPTH) {
          return fail(lineNo, `Line ${lineNo}: blocks can only go 3 deep. Take out one repeat or if.`);
        }
        const node = { type: 'repeat', count, body: [], line: lineNo };
        currentBody().push(node);
        stack.push({ kind: 'repeat', node, body: node.body, line: lineNo });
        multiplier *= count;
      }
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
        return fail(lineNo, `Line ${lineNo}: type end by itself to close a repeat, if or teach.`);
      }
      if (!stack.length) {
        return fail(lineNo, `Line ${lineNo}: this end has no repeat, if or teach to close.`);
      }
      const closed = stack.pop();
      if (closed.kind === 'repeat') {
        multiplier = Math.max(1, Math.round(multiplier / closed.node.count));
      } else if (closed.kind === 'teach') {
        commands.set(closed.name, closed.node);
      }
    } else if (commands.has(word)) {
      if (parts.length > 1) {
        return fail(lineNo, `Line ${lineNo}: type ${word} by itself on its own line.`);
      }
      problem = addNode({ type: 'call', name: word, line: lineNo }, lineNo, 1);
      if (problem) return problem;
    } else if (word === definingCommand()) {
      return fail(lineNo, `Line ${lineNo}: '${word}' cannot call itself. Put the steps you want inside '${word}' instead.`);
    } else {
      return fail(lineNo, `I don't know the word '${rawWord}'. Did you teach it?`);
    }
  }

  if (stack.length) {
    const open = stack[stack.length - 1];
    if (open.kind === 'teach') {
      return fail(open.line, `Line ${open.line}: this teach has no end. Type end to close it.`);
    }
    if (open.kind === 'if') {
      return fail(open.line, `Line ${open.line}: this if has no end. Type end to close it.`);
    }
    if (open.kind === 'repeat-until') {
      return fail(open.line, `Line ${open.line}: this repeat until has no end. Type end to close it.`);
    }
    return fail(open.line, `Line ${open.line}: this repeat has no end.`);
  }

  const cycle = findCallCycle(root, commands);
  if (cycle) {
    return fail(cycle.line, `Line ${cycle.line}: '${cycle.from}' cannot call '${cycle.to}' because that loops back.`);
  }

  const actions = [];
  let expandError = null;

  function expandNodes(nodes, depth) {
    for (const node of nodes) {
      if (expandError) return;
      if (node.type === 'teach') continue;
      if (node.type === 'repeat') {
        for (let count = 0; count < node.count; count += 1) {
          expandNodes(node.body, depth);
          if (expandError) return;
        }
      } else if (node.type === 'repeat-until') {
        // Count the body once here. The runner repeats it and enforces the cap.
        expandNodes(node.body, depth);
        if (expandError) return;
      } else if (node.type === 'if') {
        expandNodes(node.then, depth);
        if (expandError) return;
        expandNodes(node.else, depth);
      } else if (node.type === 'call') {
        if (depth >= MAX_CALL_DEPTH) {
          expandError = fail(node.line, `Line ${node.line}: commands can call other commands only ${MAX_CALL_DEPTH} deep.`);
          return;
        }
        const command = commands.get(node.name);
        if (!command) {
          expandError = fail(node.line, `I don't know the word '${node.name}'. Did you teach it?`);
          return;
        }
        expandNodes(command.body, depth + 1);
      } else {
        actions.push(node.type);
        if (actions.length > MAX_ACTIONS) {
          expandError = fail(node.line || 0, `Line ${node.line || 0}: this code does too much. Use fewer steps, repeats or calls and try again.`);
          return;
        }
      }
    }
  }

  expandNodes(root, 0);
  if (expandError) return expandError;
  if (!actions.length) {
    return fail(0, 'Type some code first, like move or move 3, then press Run!');
  }
  return { ok: true, actions, program: root, commands };
}

/** Find a command that calls itself, directly or through another command. */
function findCallCycle(root, commands) {
  const state = new Map();
  const callsIn = (nodes, out = []) => {
    for (const node of nodes) {
      if (!node) continue;
      if (node.type === 'call') out.push(node);
      else if (node.type === 'repeat' || node.type === 'repeat-until' || node.type === 'teach') callsIn(node.body, out);
      else if (node.type === 'if') {
        callsIn(node.then, out);
        callsIn(node.else, out);
      }
    }
    return out;
  };
  const visit = (name, fromCall) => {
    if (state.get(name) === 'done') return null;
    if (state.get(name) === 'open') return { from: fromCall ? fromCall.name : name, to: name, line: fromCall ? fromCall.line : 0 };
    state.set(name, 'open');
    const command = commands.get(name);
    if (command) {
      for (const call of callsIn(command.body)) {
        if (call.name === name) return { from: name, to: name, line: call.line };
        const found = visit(call.name, { name, line: call.line });
        if (found) return found;
      }
    }
    state.set(name, 'done');
    return null;
  };
  for (const call of callsIn(root)) {
    if (call.name && commands.has(call.name)) {
      const found = visit(call.name, call);
      if (found) return found;
    }
  }
  for (const name of commands.keys()) {
    const found = visit(name, null);
    if (found) return found;
  }
  return null;
}
