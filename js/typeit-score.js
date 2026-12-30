/**
 * Code Quest — score helper for typed code (World 9 "Keep Score").
 * Owns: the World 9 helper keys (`set score`, `add 1`, `repeat until`), the
 * score counter in the code pad, the score value used while a program runs,
 * and the repeat until loop with its fixed cap so a program cannot hang.
 * js/typeit.js imports this module; the parser lives in js/typeit-parse.js.
 */

import { Art } from './art.js';

/* A repeat until loop runs at most this many times in one Run. */
export const MAX_UNTIL_ITERATIONS = 30;

export const SCORE_KEYS = [
  { word: 'set score', label: 'Set score', icon: 'box', tone: 'blue', insert: 'set score ' },
  { word: 'add 1', label: 'Add 1', icon: 'plus', tone: 'pink', insert: 'add 1 to score' },
  { word: 'repeat until', label: 'Until', icon: 'repeat', tone: 'gold', insert: 'repeat until score ' },
];

/** The small counter pill in the code pad head. Empty when there is no score. */
export function scorePanelHTML(target) {
  return `<span class="ti-score" data-ti-score role="status" aria-live="polite" aria-label="Score. Target ${target}.">${Art.icon('star')}<span data-ti-score-text>score: 0 of ${target}</span></span>`;
}

/** The number called score. It starts at 0 each time the child presses Run. */
export function createScore() {
  let value = 0;
  const clean = (number) => {
    const n = Number(number);
    return Number.isFinite(n) ? Math.max(0, Math.round(n)) : 0;
  };
  return {
    get: () => value,
    set: (next) => { value = clean(next); return value; },
    add: (amount) => { value += clean(amount); return value; },
    reset: () => { value = 0; return value; },
  };
}

/** Update the counter pill. Safe when the puzzle has no counter (el is null). */
export function renderScore(el, score, target, pulse = false) {
  if (!el) return;
  const text = el.querySelector('[data-ti-score-text]');
  if (text) text.textContent = `score: ${score} of ${target}`;
  el.dataset.score = String(score);
  el.classList.toggle('is-there', score === target);
  if (pulse) {
    el.classList.remove('is-pulse');
    void el.offsetWidth;
    el.classList.add('is-pulse');
  }
}

/**
 * Run one repeat until body until score reaches target, or until the cap is hit.
 * runBody returns null to keep going, or an outcome to stop the whole run.
 */
export async function runUntil({ target, score, runBody, maxLoops = MAX_UNTIL_ITERATIONS }) {
  let loops = 0;
  while (score.get() < target && loops < maxLoops) {
    loops += 1;
    const outcome = await runBody();
    if (outcome) return { outcome };
  }
  if (score.get() < target) return { stopped: true, score: score.get(), target };
  return { outcome: null };
}

/** Shown when repeat until hits the loop cap before the score gets there. */
export function notReachedMessage(score, target, maxLoops = MAX_UNTIL_ITERATIONS) {
  return `score stopped at ${score} of ${target}. The repeat until loop can only go ${maxLoops} times. Check that add 1 to score is inside the loop, then press Run again.`;
}

/** Shown when Bolt is on the star but the score is not the target. */
export function scoreMissMessage(score, target) {
  if (score < target) {
    return `Not yet! Bolt reached the star, but score is ${score} of ${target}. Add more to score and press Run again.`;
  }
  return `Almost! Bolt reached the star, but score is ${score} of ${target}. The score must be exactly ${target}.`;
}

/** Run one set or add node in the runner, then show the new score. */
export async function stepScore(node, score, el, target, stepDelay, wait, Sound) {
  if (node.type === 'set') score.set(node.value);
  else score.add(node.value);
  renderScore(el, score.get(), target, true);
  Sound.play('tap');
  await wait(Math.max(140, Math.round(stepDelay * 0.72)));
}

/** Run one repeat until node. Returns an outcome to stop the run, or null. */
export async function runUntilNode(node, score, runBody) {
  const result = await runUntil({ target: node.target, score, runBody });
  if (result.outcome) return result.outcome;
  if (result.stopped) return { type: 'score-stuck', message: notReachedMessage(result.score, result.target) };
  return null;
}

/** Decide the result of a finished run: win only when Bolt is on the star and the score is the target. */
export function judgeRun({ atGoal, score, target, allowScore }) {
  if (atGoal && (!allowScore || score === target)) return { win: true };
  if (atGoal) return { win: false, message: scoreMissMessage(score, target) };
  return { win: false, message: 'Not quite yet! Bolt did not land on the star. Change your code and press Run again.' };
}
