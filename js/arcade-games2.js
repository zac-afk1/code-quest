/**
 * Code Quest — Bit's Arcade mini games, part 2.
 * Owns: Star Pop (events), True or False Gates (conditions) and Coin Jar (variables).
 * Each game is a play(ctx) function used by js/arcade.js:
 *   ctx.root, ctx.clock, ctx.setScore(n), ctx.onFinish({ score, detail })
 */

import { Art } from './art.js';
import { Sound } from './audio.js';
import { shuffle, randomInt, plural, pointsText } from './arcade.js';

/* ================================================================== */
/* Game 3 — Star Pop (events)                                          */
/* ================================================================== */

const POP_SECONDS = 20;
const POP_MS = POP_SECONDS * 1000;
const POP_SLOTS = 9;
const POP_MAX_TARGETS = 3;

const STAR_SVG = `<svg class="pop-art" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><path d="M24 5l5.9 11.9 13.1 1.9-9.5 9.3 2.2 13.1L24 34.9 12.3 41.2l2.2-13.1L5 18.8l13.1-1.9z" fill="#ffd447" stroke="#22304f" stroke-width="3" stroke-linejoin="round"/><circle cx="19" cy="22" r="1.9" fill="#22304f"/><circle cx="29" cy="22" r="1.9" fill="#22304f"/><path d="M20 27c2.4 2 5.6 2 8 0" fill="none" stroke="#22304f" stroke-width="2.4" stroke-linecap="round"/></svg>`;

const BUG_SVG = `<svg class="pop-art" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><path d="M16 16l-4-6M32 16l4-6M10 26H4M44 26h-6M11 36l-6 4M37 36l6 4" fill="none" stroke="#22304f" stroke-width="3" stroke-linecap="round"/><ellipse cx="24" cy="27" rx="12" ry="14" fill="#8467ff" stroke="#22304f" stroke-width="3"/><path d="M24 15v24" stroke="#22304f" stroke-width="2.4"/><circle cx="19" cy="22" r="2.4" fill="#ffffff"/><circle cx="29" cy="22" r="2.4" fill="#ffffff"/><circle cx="19" cy="22" r="1.1" fill="#22304f"/><circle cx="29" cy="22" r="1.1" fill="#22304f"/></svg>`;

export function playEvents(ctx) {
  const { root, clock } = ctx;
  let phase = 'playing';
  let points = 0;
  let starsPopped = 0;
  let bugsHit = 0;
  let startedAt = 0;
  const lives = new Map();

  root.innerHTML = `<div class="pop-wrap">
    <div class="pop-top">
      <div class="pop-rules">
        <span class="pop-rule pop-rule--star">${Art.icon('star')}<span>Tap a star <b>+1</b></span></span>
        <span class="pop-rule pop-rule--bug">${Art.icon('x')}<span>Tap a bug <b>−1</b></span></span>
      </div>
      <div class="pop-time" role="timer" aria-label="Time left">
        <span class="pop-time__label">Time</span>
        <span class="pop-time__bar"><i data-pop-bar></i></span>
        <span class="pop-time__num" data-pop-time>${POP_SECONDS}</span>
      </div>
    </div>
    <div class="pop-field" data-pop-field></div>
    <p class="game-status" data-pop-status role="status" aria-live="polite">Tap the stars. Do not tap the bugs!</p>
  </div>`;

  const fieldEl = root.querySelector('[data-pop-field]');
  const timeEl = root.querySelector('[data-pop-time]');
  const barEl = root.querySelector('[data-pop-bar]');
  const statusEl = root.querySelector('[data-pop-status]');

  let slots = '';
  for (let index = 0; index < POP_SLOTS; index += 1) slots += '<span class="pop-slot"></span>';
  fieldEl.innerHTML = slots;
  const slotEls = Array.from(fieldEl.querySelectorAll('.pop-slot'));

  function spawn() {
    if (phase !== 'playing') return;
    const free = slotEls.filter((slot) => !slot.querySelector('.pop-target'));
    const live = slotEls.filter((slot) => slot.querySelector('.pop-target')).length;
    if (!free.length || live >= POP_MAX_TARGETS) return;
    const slot = free[Math.floor(Math.random() * free.length)];
    const kind = Math.random() < 0.26 ? 'bug' : 'star';
    const target = document.createElement('button');
    target.type = 'button';
    target.className = `pop-target pop-target--${kind}`;
    target.dataset.popKind = kind;
    target.setAttribute('aria-label', kind === 'star' ? 'Star, plus 1' : 'Bug, minus 1');
    target.innerHTML = kind === 'star' ? STAR_SVG : BUG_SVG;
    slot.appendChild(target);
    const life = randomInt(1500, 2100);
    const id = clock.after(() => {
      lives.delete(target);
      target.classList.add('is-leaving');
      clock.after(() => target.remove(), 200);
    }, life);
    lives.set(target, id);
  }

  function floatText(slot, text, kind) {
    const float = document.createElement('span');
    float.className = `pop-float pop-float--${kind}`;
    float.setAttribute('aria-hidden', 'true');
    float.textContent = text;
    slot.appendChild(float);
    clock.after(() => float.remove(), 650);
  }

  function endGame() {
    if (phase !== 'playing') return;
    phase = 'over';
    clock.clearAll();
    lives.clear();
    fieldEl.querySelectorAll('.pop-target').forEach((target) => target.remove());
    const detail = bugsHit === 0
      ? `You tapped ${starsPopped} ${plural(starsPopped, 'star', 'stars')} and skipped every bug!`
      : `You tapped ${starsPopped} ${plural(starsPopped, 'star', 'stars')} and ${bugsHit} ${plural(bugsHit, 'bug', 'bugs')}.`;
    ctx.onFinish({ score: points, detail: `Score: ${points}. ${detail}` });
  }

  function tick() {
    if (phase !== 'playing') return;
    const left = Math.max(0, POP_MS - (Date.now() - startedAt));
    timeEl.textContent = String(Math.ceil(left / 1000));
    barEl.style.width = `${(left / POP_MS) * 100}%`;
    if (left <= 0) endGame();
  }

  fieldEl.addEventListener('click', (event) => {
    const target = event.target.closest('.pop-target');
    if (!target || phase !== 'playing' || target.classList.contains('is-popped')) return;
    const kind = target.dataset.popKind;
    target.classList.add('is-popped');
    const id = lives.get(target);
    if (id) {
      clock.clear(id);
      lives.delete(target);
    }
    const slot = target.parentElement;
    if (kind === 'star') {
      starsPopped += 1;
      points += 1;
      Sound.play('pop');
      floatText(slot, '+1', 'plus');
    } else {
      bugsHit += 1;
      points = Math.max(0, points - 1);
      Sound.play('oops');
      floatText(slot, '−1', 'minus');
    }
    ctx.setScore(points);
    statusEl.textContent = kind === 'star' ? `+1! Score ${points}.` : `−1! ${points === 0 ? 'Try to skip the bugs.' : `Score ${points}.`}`;
    clock.after(() => target.remove(), 190);
  });

  startedAt = Date.now();
  tick();
  spawn();
  clock.every(spawn, 600);
  clock.every(tick, 100);

  return {
    destroy() {
      phase = 'over';
      lives.clear();
    },
  };
}

/* ================================================================== */
/* Game 4 — True or False Gates (conditions)                           */
/* ================================================================== */

const GATE_POOL = [
  { text: '6 > 4', answer: true },
  { text: '9 < 3', answer: false },
  { text: '3 + 4 = 7', answer: true },
  { text: '2 + 2 = 5', answer: false },
  { text: '10 = 10', answer: true },
  { text: '8 < 12', answer: true },
  { text: '5 + 5 = 11', answer: false },
  { text: '7 > 10', answer: false },
  { text: '1 + 6 = 7', answer: true },
  { text: '12 < 8', answer: false },
  { text: '4 + 4 = 8', answer: true },
  { text: '15 > 20', answer: false },
  { text: '3 + 3 = 6', answer: true },
  { text: '9 > 14', answer: false },
];
const GATE_COUNT = 6;

function pickGateQuestions() {
  const trues = shuffle(GATE_POOL.filter((item) => item.answer)).slice(0, GATE_COUNT / 2);
  const falses = shuffle(GATE_POOL.filter((item) => !item.answer)).slice(0, GATE_COUNT / 2);
  return shuffle(trues.concat(falses));
}

export function playGates(ctx) {
  const { root, clock } = ctx;
  const questions = pickGateQuestions();
  let gateIndex = 0;
  let points = 0;
  let firstTry = true;
  let phase = 'ask';
  let opened = false;
  const missed = new Array(questions.length).fill(false);

  root.innerHTML = `<div class="gate-wrap">
    <div class="game-headrow">
      <span class="game-round">Gate <b data-gate-round>1</b> of ${GATE_COUNT}</span>
      <span class="game-points" data-gate-points>0 points</span>
    </div>
    <ol class="gate-track" data-gate-track></ol>
    <div class="gate" data-gate>
      <p class="gate-q">True or false?</p>
      <p class="gate-stmt" data-gate-stmt></p>
      <p class="gate-legend"><b>&gt;</b> means more than · <b>&lt;</b> means less than · <b>=</b> means the same as</p>
    </div>
    <div class="gate-answers">
      <button type="button" class="gate-btn gate-btn--true" data-gate-answer="true">${Art.icon('check')}<span>True</span></button>
      <button type="button" class="gate-btn gate-btn--false" data-gate-answer="false">${Art.icon('x')}<span>False</span></button>
    </div>
    <p class="game-status" data-gate-status role="status" aria-live="polite"></p>
  </div>`;

  const trackEl = root.querySelector('[data-gate-track]');
  const gateEl = root.querySelector('[data-gate]');
  const stmtEl = root.querySelector('[data-gate-stmt]');
  const statusEl = root.querySelector('[data-gate-status]');
  const roundEl = root.querySelector('[data-gate-round]');
  const pointsEl = root.querySelector('[data-gate-points]');
  const answerBtns = Array.from(root.querySelectorAll('[data-gate-answer]'));

  function say(text, tone = 'info') {
    statusEl.textContent = text;
    statusEl.dataset.tone = tone;
  }

  function renderTrack() {
    trackEl.innerHTML = questions.map((_, index) => {
      const done = index < gateIndex || (index === gateIndex && opened);
      const current = index === gateIndex && !opened;
      const cls = done ? `gate-dot is-done${missed[index] ? ' is-missed' : ''}` : current ? 'gate-dot is-now' : 'gate-dot';
      const label = done ? `Gate ${index + 1}, open` : current ? `Gate ${index + 1}, now` : `Gate ${index + 1}`;
      return `<li class="${cls}"><span class="sr-only">${label}</span><span class="gate-dot__mark" aria-hidden="true">${done ? Art.icon('check') : index + 1}</span></li>`;
    }).join('');
  }

  function setButtons(disabled) {
    answerBtns.forEach((button) => { button.disabled = disabled; });
  }

  function showGate() {
    opened = false;
    roundEl.textContent = String(gateIndex + 1);
    stmtEl.textContent = questions[gateIndex].text;
    gateEl.classList.remove('is-shake', 'is-open');
    renderTrack();
    setButtons(false);
  }

  function answer(value) {
    if (phase !== 'ask') return;
    const question = questions[gateIndex];
    const correct = (value === 'true') === question.answer;
    if (correct) {
      phase = 'between';
      opened = true;
      if (firstTry) {
        points += 1;
        pointsEl.textContent = pointsText(points);
        ctx.setScore(points);
      }
      setButtons(true);
      gateEl.classList.remove('is-shake');
      gateEl.classList.add('is-open');
      renderTrack();
      Sound.play(firstTry ? 'star' : 'pop');
      const word = question.answer ? 'Yes! It is true.' : 'Yes! It is false.';
      say(firstTry ? `${word} +1 point.` : word, 'good');
      clock.after(() => {
        if (gateIndex >= questions.length - 1) {
          ctx.onFinish({ score: points, detail: `Score: ${points} of ${GATE_COUNT}. You opened all ${GATE_COUNT} gates.` });
          return;
        }
        gateIndex += 1;
        firstTry = true;
        phase = 'ask';
        showGate();
        say('Tap True or False.');
      }, 800);
      return;
    }
    firstTry = false;
    missed[gateIndex] = true;
    gateEl.classList.remove('is-shake');
    void gateEl.offsetWidth;
    gateEl.classList.add('is-shake');
    Sound.play('oops');
    say('Not quite. Try again!', 'bad');
    renderTrack();
  }

  root.addEventListener('click', (event) => {
    const button = event.target.closest('[data-gate-answer]');
    if (!button || button.disabled) return;
    answer(button.dataset.gateAnswer);
  });

  showGate();
  say('If the sentence is true, tap True. If not, tap False.');

  return { destroy() {} };
}

/* ================================================================== */
/* Game 5 — Coin Jar (variables)                                       */
/* ================================================================== */

const COIN_TURNS = 6;

function makeCoinTurns() {
  const turns = [];
  let value = 0;
  for (let index = 0; index < COIN_TURNS; index += 1) {
    let delta;
    if (value >= 3 && Math.random() < 0.4) delta = -randomInt(1, Math.min(3, value));
    else delta = randomInt(1, 4);
    const after = value + delta;
    turns.push({ delta, before: value, after });
    value = after;
  }
  return turns;
}

function coinOptions(correct) {
  const pool = [correct, correct + 1, correct - 1, correct + 2, correct - 2, correct + 3]
    .filter((number, index, list) => number >= 0 && list.indexOf(number) === index);
  const others = shuffle(pool.filter((number) => number !== correct)).slice(0, 3);
  return shuffle([correct, ...others]).sort((a, b) => a - b);
}

export function playCoins(ctx) {
  const { root, clock } = ctx;
  const turns = makeCoinTurns();
  let turnIndex = 0;
  let points = 0;
  let firstTry = true;
  let phase = 'ask';

  root.innerHTML = `<div class="coin-wrap">
    <div class="game-headrow">
      <span class="game-round">Turn <b data-coin-round>1</b> of ${COIN_TURNS}</span>
      <span class="game-points" data-coin-points>0 points</span>
    </div>
    <div class="coin-top">
      <div class="coin-jar" aria-hidden="true">
        <div class="coin-jar__lid"></div>
        <div class="coin-jar__glass"><div class="coin-coins" data-coin-coins></div></div>
      </div>
      <div class="coin-mem">
        <span class="coin-mem__tag">variable</span>
        <span class="coin-mem__eq"><code>coins</code> = <b data-coin-value>0</b></span>
        <span class="coin-mem__note">The variable remembers this number.</span>
      </div>
    </div>
    <div class="coin-turn">
      <p class="coin-event" data-coin-event></p>
      <p class="coin-code"><code data-coin-code></code></p>
    </div>
    <p class="coin-ask">What will <code>coins</code> be now?</p>
    <div class="coin-options" data-coin-options role="group" aria-label="Pick the new value of coins"></div>
    <p class="game-status" data-coin-status role="status" aria-live="polite"></p>
  </div>`;

  const coinsEl = root.querySelector('[data-coin-coins]');
  const valueEl = root.querySelector('[data-coin-value]');
  const eventEl = root.querySelector('[data-coin-event]');
  const codeEl = root.querySelector('[data-coin-code]');
  const optionsEl = root.querySelector('[data-coin-options]');
  const statusEl = root.querySelector('[data-coin-status]');
  const roundEl = root.querySelector('[data-coin-round]');
  const pointsEl = root.querySelector('[data-coin-points]');

  function say(text, tone = 'info') {
    statusEl.textContent = text;
    statusEl.dataset.tone = tone;
  }

  function renderCoins(count, pop) {
    coinsEl.innerHTML = Array.from({ length: count }, () => '<i class="coin"></i>').join('');
    coinsEl.classList.remove('is-pop');
    if (pop) {
      void coinsEl.offsetWidth;
      coinsEl.classList.add('is-pop');
    }
  }

  function showTurn() {
    const turn = turns[turnIndex];
    roundEl.textContent = String(turnIndex + 1);
    eventEl.textContent = turn.delta > 0
      ? `You find ${turn.delta} ${plural(turn.delta, 'coin', 'coins')}!`
      : `You spend ${-turn.delta} ${plural(-turn.delta, 'coin', 'coins')}!`;
    codeEl.textContent = turn.delta > 0 ? `coins = coins + ${turn.delta}` : `coins = coins − ${-turn.delta}`;
    optionsEl.innerHTML = coinOptions(turn.after).map((number) =>
      `<button type="button" class="coin-opt" data-coin-opt="${number}" aria-label="${number}">${number}</button>`).join('');
    optionsEl.classList.remove('is-shake');
    firstTry = true;
    phase = 'ask';
  }

  function choose(number, button) {
    if (phase !== 'ask' || button.disabled) return;
    const turn = turns[turnIndex];
    if (number !== turn.after) {
      firstTry = false;
      button.disabled = true;
      button.classList.add('is-wrong');
      optionsEl.classList.remove('is-shake');
      void optionsEl.offsetWidth;
      optionsEl.classList.add('is-shake');
      Sound.play('oops');
      say('Not quite. Try again!', 'bad');
      return;
    }
    phase = 'between';
    if (firstTry) {
      points += 1;
      pointsEl.textContent = pointsText(points);
      ctx.setScore(points);
    }
    optionsEl.querySelectorAll('.coin-opt').forEach((option) => { option.disabled = true; });
    button.classList.add('is-right');
    const sum = turn.delta > 0
      ? `${turn.before} + ${turn.delta} = ${turn.after}`
      : `${turn.before} − ${-turn.delta} = ${turn.after}`;
    say(`Yes! ${sum}`, 'good');
    Sound.play(firstTry ? 'star' : 'pop');
    valueEl.textContent = String(turn.after);
    valueEl.classList.remove('is-pop');
    void valueEl.offsetWidth;
    valueEl.classList.add('is-pop');
    renderCoins(turn.after, true);
    clock.after(() => {
      if (turnIndex >= turns.length - 1) {
        ctx.onFinish({ score: points, detail: `Score: ${points} of ${COIN_TURNS}. You kept track of coins for ${COIN_TURNS} turns.` });
        return;
      }
      turnIndex += 1;
      showTurn();
      say('Tap the new value of coins.');
    }, 950);
  }

  root.addEventListener('click', (event) => {
    const button = event.target.closest('[data-coin-opt]');
    if (!button) return;
    choose(Number(button.dataset.coinOpt), button);
  });

  renderCoins(0, false);
  showTurn();
  say('The jar starts empty: coins = 0. Tap the new value of coins.');

  return { destroy() {} };
}
