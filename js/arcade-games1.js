/**
 * Code Quest — Bit's Arcade mini games, part 1.
 * Owns: Bit's Trail (exact order of steps) and Loop-o-Matic (loops).
 * Each game is a play(ctx) function used by js/arcade.js:
 *   ctx.root, ctx.clock, ctx.setScore(n), ctx.onFinish({ score, detail })
 */

import { Art } from './art.js';
import { Sound } from './audio.js';
import { Celebrate } from './celebrate.js';
import { plural, pointsText } from './arcade.js';

/* ================================================================== */
/* Game 1 — Bit's Trail (exact order of steps)                         */
/* ================================================================== */

const PATH_SIZE = 4;

const PATH_MAZES = [
  { start: { x: 0, y: 3 }, goal: { x: 3, y: 3 }, rocks: [{ x: 1, y: 2 }, { x: 2, y: 1 }] },
  { start: { x: 0, y: 0 }, goal: { x: 3, y: 3 }, rocks: [{ x: 1, y: 1 }, { x: 1, y: 2 }, { x: 2, y: 3 }] },
  { start: { x: 3, y: 0 }, goal: { x: 0, y: 3 }, rocks: [{ x: 2, y: 0 }, { x: 1, y: 1 }, { x: 2, y: 2 }] },
];

const PATH_DIRS = {
  up: { dx: 0, dy: -1, label: 'Up' },
  left: { dx: -1, dy: 0, label: 'Left' },
  down: { dx: 0, dy: 1, label: 'Down' },
  right: { dx: 1, dy: 0, label: 'Right' },
};

const ROCK_SVG = `<svg class="path-art" viewBox="0 0 40 40" aria-hidden="true" focusable="false"><path d="M6 31l5-15 10-8 11 6 3 17z" fill="#8f99b5" stroke="#22304f" stroke-width="3" stroke-linejoin="round"/><path d="M15 14l4 6 7-4" fill="none" stroke="#22304f" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M21 27l6-5" fill="none" stroke="#6c7692" stroke-width="2.6" stroke-linecap="round"/></svg>`;

export function playPath(ctx) {
  const { root, clock } = ctx;
  let mazeIndex = 0;
  let score = 0;
  let solved = 0;
  let steps = [];
  let runCount = 0;
  let phase = 'build';
  let pos = { x: 0, y: 0 };

  root.innerHTML = `<div class="path-wrap">
    <div class="game-headrow">
      <span class="game-round">Maze <b data-path-round>1</b> of 3</span>
      <span class="game-points" data-path-points>0 points</span>
    </div>
    <div class="path-grid" role="img" aria-label="" data-path-grid></div>
    <p class="game-status" data-path-status role="status" aria-live="polite"></p>
    <div class="path-program" data-path-program></div>
    <div class="path-pad" role="group" aria-label="Add a step"></div>
    <div class="path-actions">
      <button type="button" class="btn btn--small" data-path-action="undo">${Art.icon('back')}<span>Undo</span></button>
      <button type="button" class="btn btn--small" data-path-action="clear">${Art.icon('trash')}<span>Clear</span></button>
      <button type="button" class="btn btn--primary path-run" data-path-action="run">${Art.icon('play')}<span>Run</span></button>
      <button type="button" class="btn btn--primary path-next" data-path-action="next" hidden><span data-path-next-label>Next maze</span>${Art.icon('arrow-right')}</button>
    </div>
  </div>`;

  const gridEl = root.querySelector('[data-path-grid]');
  const statusEl = root.querySelector('[data-path-status]');
  const programEl = root.querySelector('[data-path-program]');
  const padEl = root.querySelector('.path-pad');
  const roundEl = root.querySelector('[data-path-round]');
  const pointsEl = root.querySelector('[data-path-points]');
  const nextBtn = root.querySelector('[data-path-action="next"]');
  const nextLabel = root.querySelector('[data-path-next-label]');
  const undoBtn = root.querySelector('[data-path-action="undo"]');
  const clearBtn = root.querySelector('[data-path-action="clear"]');
  const runBtn = root.querySelector('[data-path-action="run"]');
  let foxEl = null;

  padEl.innerHTML = ['up', 'left', 'down', 'right'].map((dir) =>
    `<button type="button" class="path-dir path-dir--${dir}" data-dir="${dir}" aria-label="Add step: ${PATH_DIRS[dir].label}">${Art.icon('arrow-left')}</button>`).join('');

  function say(text, tone = 'info') {
    statusEl.textContent = text;
    statusEl.dataset.tone = tone;
  }

  function cellAt(x, y) {
    return gridEl.querySelector(`.path-cell[data-x="${x}"][data-y="${y}"]`);
  }

  function placeFox(instant) {
    if (!foxEl) return;
    if (instant) foxEl.classList.add('is-instant');
    foxEl.style.left = `${(pos.x / PATH_SIZE) * 100}%`;
    foxEl.style.top = `${(pos.y / PATH_SIZE) * 100}%`;
    if (instant) {
      void foxEl.offsetWidth;
      foxEl.classList.remove('is-instant');
    }
  }

  function buildMaze() {
    const maze = PATH_MAZES[mazeIndex];
    let cells = '';
    for (let y = 0; y < PATH_SIZE; y += 1) {
      for (let x = 0; x < PATH_SIZE; x += 1) {
        cells += `<span class="path-cell" data-x="${x}" data-y="${y}"></span>`;
      }
    }
    gridEl.innerHTML = `${cells}<span class="path-fox" data-path-fox>${Art.avatar('fox')}</span>`;
    gridEl.classList.remove('is-win', 'is-bump');
    gridEl.setAttribute('aria-label', `Maze ${mazeIndex + 1}. Bit starts at column ${maze.start.x + 1}, row ${maze.start.y + 1}. The star is at column ${maze.goal.x + 1}, row ${maze.goal.y + 1}. Rocks block the way.`);
    for (const rock of maze.rocks) {
      const cell = cellAt(rock.x, rock.y);
      if (cell) {
        cell.classList.add('path-cell--rock');
        cell.innerHTML = ROCK_SVG;
      }
    }
    const goalCell = cellAt(maze.goal.x, maze.goal.y);
    if (goalCell) {
      goalCell.classList.add('path-cell--goal');
      goalCell.innerHTML = `<span class="path-star">${Art.icon('star')}</span>`;
    }
    foxEl = gridEl.querySelector('[data-path-fox]');
    pos = { x: maze.start.x, y: maze.start.y };
    placeFox(true);
  }

  function renderProgram() {
    if (!steps.length) {
      programEl.innerHTML = '<span class="path-empty">My steps: none yet. Tap the arrows!</span>';
      return;
    }
    const chips = steps.map((dir, index) =>
      `<span class="path-chip path-chip--${dir}">${Art.icon('arrow-left')}<span class="sr-only">Step ${index + 1}: ${PATH_DIRS[dir].label}.</span></span>`).join('');
    programEl.innerHTML = `<span class="path-program__label">My steps:</span>${chips}`;
  }

  function setControls() {
    const locked = phase === 'running' || phase === 'solved';
    padEl.querySelectorAll('button').forEach((button) => { button.disabled = locked; });
    undoBtn.disabled = locked || steps.length === 0;
    clearBtn.disabled = locked || steps.length === 0;
    runBtn.disabled = locked || steps.length === 0;
    runBtn.hidden = phase === 'solved';
    nextBtn.hidden = phase !== 'solved';
  }

  function startRun() {
    if (phase !== 'build' || !steps.length) return;
    phase = 'running';
    runCount += 1;
    setControls();
    Sound.play('tap');
    const maze = PATH_MAZES[mazeIndex];
    gridEl.classList.remove('is-win', 'is-bump');
    gridEl.querySelectorAll('.path-cell--trail').forEach((cell) => cell.classList.remove('path-cell--trail'));
    pos = { x: maze.start.x, y: maze.start.y };
    placeFox(true);
    say('Bit is running your steps…');
    clock.after(() => stepRun(0), 260);
  }

  function stepRun(index) {
    if (index >= steps.length) {
      finishRun();
      return;
    }
    const dir = PATH_DIRS[steps[index]];
    const next = { x: pos.x + dir.dx, y: pos.y + dir.dy };
    const cell = cellAt(next.x, next.y);
    if (!cell || cell.classList.contains('path-cell--rock')) {
      gridEl.classList.add('is-bump');
      Sound.play('bump');
      phase = 'build';
      say(cell ? 'Bit bumped into a rock! Change your steps and try again.' : 'Bit walked off the path! Change your steps and try again.', 'bad');
      setControls();
      return;
    }
    const here = cellAt(pos.x, pos.y);
    if (here) here.classList.add('path-cell--trail');
    pos = next;
    placeFox(false);
    Sound.play('step');
    if (index + 1 < steps.length) clock.after(() => stepRun(index + 1), 240);
    else clock.after(finishRun, 250);
  }

  function finishRun() {
    const maze = PATH_MAZES[mazeIndex];
    if (pos.x !== maze.goal.x || pos.y !== maze.goal.y) {
      Sound.play('oops');
      phase = 'build';
      say('Bit stopped short of the star. Add or change steps, then tap Run.', 'bad');
      setControls();
      return;
    }
    const earned = runCount === 1 ? 3 : runCount === 2 ? 2 : 1;
    score += earned;
    solved += 1;
    phase = 'solved';
    pointsEl.textContent = pointsText(score);
    ctx.setScore(score);
    gridEl.classList.add('is-win');
    Celebrate.sparkles(gridEl, { count: 10, originX: 50, originY: 50, spread: 90 });
    Sound.play('win');
    const last = mazeIndex === PATH_MAZES.length - 1;
    nextLabel.textContent = last ? 'See my score' : `Next maze ${mazeIndex + 2}`;
    say(`You did it! +${earned} ${plural(earned, 'point', 'points')}.`, 'good');
    setControls();
  }

  function nextMaze() {
    if (phase !== 'solved') return;
    if (mazeIndex === PATH_MAZES.length - 1) {
      ctx.onFinish({ score, detail: `Score: ${score} of 9. You solved ${solved} of 3 mazes.` });
      return;
    }
    mazeIndex += 1;
    runCount = 0;
    steps = [];
    phase = 'build';
    roundEl.textContent = String(mazeIndex + 1);
    Sound.play('pop');
    say('Tap arrows to plan Bit’s path. Then tap Run!');
    buildMaze();
    renderProgram();
    setControls();
  }

  root.addEventListener('click', (event) => {
    const dirBtn = event.target.closest('[data-dir]');
    if (dirBtn) {
      if (phase !== 'build' || dirBtn.disabled) return;
      steps.push(dirBtn.dataset.dir);
      Sound.play('tap');
      renderProgram();
      setControls();
      return;
    }
    const actionBtn = event.target.closest('[data-path-action]');
    if (!actionBtn || actionBtn.disabled) return;
    const action = actionBtn.dataset.pathAction;
    if (action === 'undo') {
      if (phase !== 'build') return;
      steps.pop();
      Sound.play('click');
      renderProgram();
      setControls();
    } else if (action === 'clear') {
      if (phase !== 'build') return;
      steps = [];
      Sound.play('click');
      renderProgram();
      setControls();
    } else if (action === 'run') {
      startRun();
    } else if (action === 'next') {
      nextMaze();
    }
  });

  buildMaze();
  renderProgram();
  setControls();
  say('Tap arrows to plan Bit’s path. Then tap Run!');

  return { destroy() {} };
}

/* ================================================================== */
/* Game 2 — Loop-o-Matic (loops)                                       */
/* ================================================================== */

const LOOP_TILES = 8;

const LOOP_ROUNDS = [
  { on: [0, 1, 2, 3], times: 4, move: 1 },
  { on: [0, 2, 4, 6], times: 4, move: 2 },
  { on: [0, 3, 6], times: 3, move: 3 },
];

export function playLoops(ctx) {
  const { root, clock } = ctx;
  let roundIndex = 0;
  let score = 0;
  let times = 1;
  let move = 1;
  let runCount = 0;
  let phase = 'build';
  let lit = new Array(LOOP_TILES).fill(false);
  let tiles = [];
  let botEl = null;

  root.innerHTML = `<div class="loop-wrap">
    <div class="game-headrow">
      <span class="game-round">Pattern <b data-loop-round>1</b> of 3</span>
      <span class="game-points" data-loop-points>0 points</span>
    </div>
    <div class="loop-target">
      <p class="loop-label">Make this pattern</p>
      <div class="loop-row loop-row--target" data-loop-target aria-hidden="true"></div>
    </div>
    <div class="loop-code" aria-label="My loop">
      <div class="loop-line">
        <span class="loop-kw">repeat</span>
        <span class="loop-stepper">
          <button type="button" class="loop-stepbtn" data-loop="times-minus" aria-label="Repeat fewer times">${Art.icon('minus')}</button>
          <output class="loop-num" data-loop-times>1</output>
          <button type="button" class="loop-stepbtn" data-loop="times-plus" aria-label="Repeat more times">${Art.icon('plus')}</button>
        </span>
        <span class="loop-kw">times</span>
      </div>
      <div class="loop-body">
        <div class="loop-line loop-line--indent"><span class="loop-chip">light a tile</span></div>
        <div class="loop-line loop-line--indent">
          <span class="loop-chip">move</span>
          <span class="loop-stepper loop-stepper--sm">
            <button type="button" class="loop-stepbtn" data-loop="move-minus" aria-label="Move fewer steps">${Art.icon('minus')}</button>
            <output class="loop-num" data-loop-move>1</output>
            <button type="button" class="loop-stepbtn" data-loop="move-plus" aria-label="Move more steps">${Art.icon('plus')}</button>
          </span>
          <span class="loop-chip">step(s)</span>
        </div>
      </div>
    </div>
    <div class="loop-machine">
      <p class="loop-label">Machine <span class="loop-count" data-loop-count></span></p>
      <div class="loop-row loop-row--play" data-loop-play></div>
    </div>
    <p class="game-status" data-loop-status role="status" aria-live="polite"></p>
    <div class="loop-actions">
      <button type="button" class="btn btn--small" data-loop="reset">${Art.icon('reset')}<span>Reset</span></button>
      <button type="button" class="btn btn--primary" data-loop="run">${Art.icon('play')}<span>Run</span></button>
      <button type="button" class="btn btn--primary" data-loop="next" hidden><span data-loop-next-label>Next pattern</span>${Art.icon('arrow-right')}</button>
    </div>
  </div>`;

  const targetEl = root.querySelector('[data-loop-target]');
  const playEl = root.querySelector('[data-loop-play]');
  const statusEl = root.querySelector('[data-loop-status]');
  const countEl = root.querySelector('[data-loop-count]');
  const roundEl = root.querySelector('[data-loop-round]');
  const pointsEl = root.querySelector('[data-loop-points]');
  const timesEl = root.querySelector('[data-loop-times]');
  const moveEl = root.querySelector('[data-loop-move]');
  const runBtn = root.querySelector('[data-loop="run"]');
  const nextBtn = root.querySelector('[data-loop="next"]');
  const nextLabel = root.querySelector('[data-loop-next-label]');
  const resetBtn = root.querySelector('[data-loop="reset"]');
  const timesMinus = root.querySelector('[data-loop="times-minus"]');
  const timesPlus = root.querySelector('[data-loop="times-plus"]');
  const moveMinus = root.querySelector('[data-loop="move-minus"]');
  const movePlus = root.querySelector('[data-loop="move-plus"]');

  function say(text, tone = 'info') {
    statusEl.textContent = text;
    statusEl.dataset.tone = tone;
  }

  function renderTarget() {
    const round = LOOP_ROUNDS[roundIndex];
    targetEl.innerHTML = Array.from({ length: LOOP_TILES }, (_, index) =>
      `<span class="loop-tile loop-tile--target${round.on.includes(index) ? ' is-on' : ''}"></span>`).join('');
  }

  function renderPlay() {
    playEl.innerHTML = Array.from({ length: LOOP_TILES }, (_, index) =>
      `<span class="loop-tile loop-tile--play${lit[index] ? ' is-on' : ''}"></span>`).join('');
    botEl = document.createElement('span');
    botEl.className = 'loop-bot';
    botEl.setAttribute('aria-hidden', 'true');
    botEl.innerHTML = Art.avatar('robot');
    botEl.hidden = true;
    tiles = Array.from(playEl.querySelectorAll('.loop-tile'));
  }

  function clearMismatch() {
    targetEl.querySelectorAll('.is-missing').forEach((tile) => tile.classList.remove('is-missing'));
    playEl.querySelectorAll('.is-wrong').forEach((tile) => tile.classList.remove('is-wrong'));
    playEl.classList.remove('is-win');
  }

  function clearPlay() {
    lit = new Array(LOOP_TILES).fill(false);
    countEl.textContent = '';
    renderPlay();
    clearMismatch();
  }

  function setControls() {
    const busy = phase !== 'build';
    timesMinus.disabled = busy || times <= 1;
    timesPlus.disabled = busy || times >= 8;
    moveMinus.disabled = busy || move <= 1;
    movePlus.disabled = busy || move >= 4;
    resetBtn.disabled = busy;
    runBtn.disabled = busy;
    runBtn.hidden = phase === 'solved';
    nextBtn.hidden = phase !== 'solved';
  }

  function syncLoop() {
    timesEl.textContent = String(times);
    moveEl.textContent = String(move);
  }

  function change(kind, delta) {
    if (phase !== 'build') return;
    if (kind === 'times') times = Math.max(1, Math.min(8, times + delta));
    else move = Math.max(1, Math.min(4, move + delta));
    syncLoop();
    Sound.play('tap');
    clearPlay();
    say('Tap Run to test your loop.');
    setControls();
  }

  function startRun() {
    if (phase !== 'build') return;
    phase = 'running';
    runCount += 1;
    lit = new Array(LOOP_TILES).fill(false);
    renderPlay();
    clearMismatch();
    setControls();
    say('The loop is running…');
    let position = 0;
    let iteration = 0;
    tiles[0].appendChild(botEl);
    botEl.hidden = false;
    countEl.textContent = `· repeat 1 of ${times}`;

    function tick() {
      iteration += 1;
      lit[position] = true;
      tiles[position].classList.add('is-on');
      tiles[position].classList.add('is-pop');
      countEl.textContent = `· repeat ${iteration} of ${times}`;
      Sound.play('pop');
      const nextPosition = position + move;
      clock.after(() => {
        if (nextPosition > LOOP_TILES - 1) {
          finishRun();
          return;
        }
        position = nextPosition;
        tiles[position].appendChild(botEl);
        if (iteration < times) clock.after(tick, 230);
        else finishRun();
      }, 300);
    }

    clock.after(tick, 220);
  }

  function finishRun() {
    const round = LOOP_ROUNDS[roundIndex];
    const target = new Set(round.on);
    const litCount = lit.filter(Boolean).length;
    const matches = litCount === target.size && lit.every((on, index) => on === target.has(index));
    if (matches) {
      const earned = runCount === 1 ? 3 : runCount === 2 ? 2 : 1;
      score += earned;
      phase = 'solved';
      pointsEl.textContent = pointsText(score);
      ctx.setScore(score);
      playEl.classList.add('is-win');
      countEl.textContent = '';
      Sound.play('win');
      Celebrate.sparkles(playEl, { count: 10, originX: 50, originY: 50, spread: 100 });
      const last = roundIndex === LOOP_ROUNDS.length - 1;
      nextLabel.textContent = last ? 'See my score' : `Next pattern ${roundIndex + 2}`;
      say(`Loop complete! +${earned} ${plural(earned, 'point', 'points')}.`, 'good');
      setControls();
      return;
    }
    playEl.classList.remove('is-win');
    tiles.forEach((tile, index) => {
      if (lit[index] && !target.has(index)) tile.classList.add('is-wrong');
    });
    targetEl.querySelectorAll('.loop-tile').forEach((tile, index) => {
      if (!lit[index] && target.has(index)) tile.classList.add('is-missing');
    });
    Sound.play('oops');
    phase = 'build';
    let message = 'Not quite. Look at the pattern and try again.';
    if (runCount >= 2) {
      message = `Hint: repeat ${round.times} times and move ${round.move} ${plural(round.move, 'step', 'steps')} each time.`;
    }
    say(message, 'bad');
    setControls();
  }

  function nextRound() {
    if (phase !== 'solved') return;
    if (roundIndex === LOOP_ROUNDS.length - 1) {
      ctx.onFinish({ score, detail: `Score: ${score} of 9. You made all 3 patterns.` });
      return;
    }
    roundIndex += 1;
    runCount = 0;
    times = 1;
    move = 1;
    phase = 'build';
    roundEl.textContent = String(roundIndex + 1);
    syncLoop();
    renderTarget();
    clearPlay();
    Sound.play('pop');
    say('Set your loop. Then tap Run!');
    setControls();
  }

  function resetAttempt() {
    if (phase !== 'build') return;
    times = 1;
    move = 1;
    syncLoop();
    clearPlay();
    Sound.play('click');
    say('Set your loop. Then tap Run!');
    setControls();
  }

  root.addEventListener('click', (event) => {
    const button = event.target.closest('[data-loop]');
    if (!button || button.disabled) return;
    const action = button.dataset.loop;
    if (action === 'times-minus') change('times', -1);
    else if (action === 'times-plus') change('times', 1);
    else if (action === 'move-minus') change('move', -1);
    else if (action === 'move-plus') change('move', 1);
    else if (action === 'reset') resetAttempt();
    else if (action === 'run') startRun();
    else if (action === 'next') nextRound();
  });

  renderTarget();
  syncLoop();
  clearPlay();
  setControls();
  say('Set your loop. Then tap Run!');

  return { destroy() {} };
}
