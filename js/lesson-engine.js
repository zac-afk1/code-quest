/**
 * Code Quest — lesson engine.
 * Owns: running one lesson's data-driven steps, progress dots, Hear it,
 * quiz checking, the playground step, the gadget step, star scoring, saving
 * completion, and the end-of-lesson celebration.
 *
 * Step types: teach (art / artSvg), quiz, playground, gadget, typeit, draw, gamemaker.
 * To create a lesson, add data in js/lessons.js or js/parts/*.js.
 *
 * `typeit` steps mount the typed-code pad from js/typeit.js. They behave
 * like playground steps: Next unlocks when the puzzle is solved, a saved
 * solved state counts, and the typed code is saved by TypeIt itself.
 * `draw` steps mount the World 10 turtle pad from js/turtle.js and unlock
 * Next when the pen passes near every guide dot (saved under codeQuest.draw.v1).
 */

import { getProfileMeta } from './config.js';
import { State } from './state.js';
import { getLesson, getLessonMaxStars, getLessonNumber, getReadAloudText } from './lessons.js';
import { Art } from './art.js';
import { Sound } from './audio.js';
import { Speech } from './speech.js';
import { Celebrate } from './celebrate.js';
import { UI } from './ui.js';
import { Playground } from './playground.js';
import { TypeIt } from './typeit.js';
import { Turtle } from './turtle.js';
import { Gadget } from './gadget.js';
import { GameMaker } from './gamemaker.js';

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];
const { escapeHTML, escapeAttr } = UI;

function prefersReducedMotion() {
  return typeof window !== 'undefined'
    && typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function mount(container, lessonId, options = {}) {
  if (!container) throw new Error('LessonEngine.mount needs a container element.');
  const lesson = getLesson(lessonId);
  if (!lesson) throw new Error(`Unknown lesson: ${lessonId}`);
  const profileId = options.profileId;
  const profileMeta = getProfileMeta(profileId);
  const profileName = profileMeta ? profileMeta.name : 'Coder';
  const onExit = typeof options.onExit === 'function' ? options.onExit : () => {};
  const steps = Array.isArray(lesson.steps) ? lesson.steps : [];
  const totalSteps = steps.length;
  const maxStars = getLessonMaxStars(lesson);
  const lessonNumber = getLessonNumber(lesson.id);

  if (!totalSteps) throw new Error(`Lesson ${lessonId} has no steps.`);

  let destroyed = false;
  let finished = false;
  let stepIndex = 0;
  let speaking = false;
  let speechToken = 0;
  let activePlayground = null;
  let activeTypeIt = null;
  let activeTurtle = null;
  let activeGadget = null;
  let activeGameMaker = null;
  let quizState = new Map();
  let playgroundSolved = new Map();
  let typeitSolved = new Map();
  let drawSolved = new Map();
  let gadgetDone = new Map();
  let gamemakerDone = new Map();
  const timers = new Set();

  const view = document.createElement('section');
  view.className = 'view lesson-view';
  view.dataset.lessonId = lesson.id;
  view.innerHTML = `
    <header class="lesson-topbar">
      <button type="button" class="icon-btn lesson-exit" data-le="exit" aria-label="Back to quest map">${Art.icon('chevron-left')}</button>
      <div class="lesson-progress">
        <div class="progress-dots" data-le="dots" role="progressbar" aria-valuemin="1" aria-valuemax="${totalSteps}" aria-valuenow="1" aria-label="Lesson progress"></div>
        <span class="lesson-step-label" data-le="step-label"></span>
      </div>
      <span class="lesson-top-spacer" aria-hidden="true"></span>
    </header>
    <main class="lesson-main" id="main" tabindex="-1">
      <div class="lesson-card" data-le="card"></div>
    </main>
    <footer class="lesson-dock">
      <button type="button" class="btn btn--dock-back" data-le="back"></button>
      <button type="button" class="btn btn--primary btn--next" data-le="next"></button>
    </footer>
    <div class="lesson-celebration" data-le="celebration" hidden></div>`;

  const cardEl = view.querySelector('[data-le="card"]');
  const dotsEl = view.querySelector('[data-le="dots"]');
  const stepLabelEl = view.querySelector('[data-le="step-label"]');
  const nextBtn = view.querySelector('[data-le="next"]');
  const backBtn = view.querySelector('[data-le="back"]');
  const overlayEl = view.querySelector('[data-le="celebration"]');

  container.innerHTML = '';
  container.appendChild(view);

  /* ---------------- Timers ---------------- */

  function addTimer(callback, delay) {
    const id = window.setTimeout(() => {
      timers.delete(id);
      if (!destroyed) callback();
    }, delay);
    timers.add(id);
    return id;
  }

  function clearStepTimers() {
    for (const id of timers) window.clearTimeout(id);
    timers.clear();
  }

  /* ---------------- Speech (lesson text only) ---------------- */

  function currentStep() {
    return steps[stepIndex] || null;
  }

  function updateHearUI() {
    const button = cardEl.querySelector('[data-le="hear"]');
    if (!button) return;
    button.classList.toggle('is-speaking', speaking);
    button.setAttribute('aria-pressed', speaking ? 'true' : 'false');
    button.innerHTML = speaking
      ? `${Art.icon('speaker')}<span class="hear-label">Stop</span><span class="hear-wave" aria-hidden="true"><i></i><i></i><i></i></span>`
      : `${Art.icon('speaker')}<span class="hear-label">Hear it</span>`;
  }

  function setHearNote(message) {
    const note = cardEl.querySelector('[data-le="hear-note"]');
    if (note) note.textContent = message || '';
  }

  function stopSpeech() {
    speechToken += 1;
    speaking = false;
    Speech.stop();
    updateHearUI();
  }

  /** Visible playground / type-it hint bubble text, so "Hear it" reads it too. */
  function visibleHintText() {
    const bubble = cardEl.querySelector('.pg-hint:not([hidden])');
    if (!bubble) return '';
    const textEl = bubble.querySelector('[data-pg-hint-text]');
    const parts = [(textEl || bubble).textContent, bubble.querySelector('[data-pg-hint-nudge]') ? bubble.querySelector('[data-pg-hint-nudge]').textContent : ''];
    return parts.join(' ').replace(/\s+/g, ' ').trim();
  }

  function toggleHear() {
    const step = currentStep();
    const baseText = getReadAloudText(step);
    const hintText = visibleHintText();
    const text = [baseText, hintText].filter(Boolean).join(' ');
    if (!text) return;

    if (speaking) {
      stopSpeech();
      return;
    }

    setHearNote('');
    speechToken += 1;
    const token = speechToken;
    speaking = true;
    updateHearUI();

    const accepted = Speech.speak(text, {
      voiceURI: State.getSettings().voiceURI,
      onStart: () => {
        if (destroyed || token !== speechToken) return;
        speaking = true;
        updateHearUI();
      },
      onEnd: () => {
        if (destroyed || token !== speechToken) return;
        speaking = false;
        updateHearUI();
      },
      onError: () => {
        if (destroyed || token !== speechToken) return;
        speaking = false;
        updateHearUI();
        setHearNote('Read aloud is not ready on this device.');
      },
    });

    if (!accepted && token === speechToken) {
      speaking = false;
      updateHearUI();
      setHearNote('Read aloud is not ready on this device.');
    }
  }

  /* ---------------- Step state ---------------- */

  function getQuizState(index) {
    if (!quizState.has(index)) {
      quizState.set(index, { tried: new Set(), passed: false, wrongCount: 0 });
    }
    return quizState.get(index);
  }

  function isStepComplete(index) {
    const step = steps[index];
    if (!step) return false;
    if (step.type === 'quiz') return Boolean(quizState.get(index) && quizState.get(index).passed);
    if (step.type === 'playground') {
      if (step.requireGoal === false) return true;
      return Boolean(playgroundSolved.get(index));
    }
    if (step.type === 'typeit') {
      if (step.requireGoal === false) return true;
      return Boolean(typeitSolved.get(index));
    }
    if (step.type === 'draw') {
      if (step.requireGoal === false) return true;
      return Boolean(drawSolved.get(index));
    }
    if (step.type === 'gadget') {
      if (step.requireGoal === false) return true;
      return Boolean(gadgetDone.get(index));
    }
    if (step.type === 'gamemaker') {
      if (step.requireGoal === false) return true;
      return Boolean(gamemakerDone.get(index));
    }
    return true;
  }

  function quizIndices() {
    const indices = [];
    steps.forEach((step, index) => { if (step.type === 'quiz') indices.push(index); });
    return indices;
  }

  function hasPerfectQuiz() {
    return quizIndices().every((index) => {
      const state = quizState.get(index);
      return Boolean(state && state.passed && state.wrongCount === 0);
    });
  }

  function hasSolvedPlaygrounds() {
    return steps.every((step, index) => {
      if (step.requireGoal === false) return true;
      if (step.type === 'playground') return Boolean(playgroundSolved.get(index));
      if (step.type === 'typeit') return Boolean(typeitSolved.get(index));
      if (step.type === 'draw') return Boolean(drawSolved.get(index));
      if (step.type === 'gamemaker') return Boolean(gamemakerDone.get(index));
      return true;
    });
  }

  /* ---------------- Top bar and dock ---------------- */

  function renderTopbar() {
    let dots = '';
    for (let index = 0; index < totalSteps; index += 1) {
      const state = index < stepIndex ? 'dot--done' : index === stepIndex ? 'dot--current' : '';
      dots += `<span class="dot ${state}"></span>`;
    }
    dotsEl.innerHTML = dots;
    dotsEl.setAttribute('aria-valuenow', String(stepIndex + 1));
    dotsEl.setAttribute('aria-valuetext', `Step ${stepIndex + 1} of ${totalSteps}`);
    stepLabelEl.textContent = `Step ${stepIndex + 1} of ${totalSteps}`;
  }

  function updateDock() {
    const complete = isStepComplete(stepIndex);
    const isLast = stepIndex === totalSteps - 1;
    nextBtn.disabled = !complete || finished;
    nextBtn.innerHTML = isLast
      ? `${Art.icon('star')}<span>Finish quest!</span>`
      : `<span>Next</span>${Art.icon('arrow-right')}`;
    nextBtn.setAttribute('aria-label', isLast ? 'Finish quest' : 'Next step');
    backBtn.innerHTML = stepIndex === 0
      ? `${Art.icon('chevron-left')}<span>Map</span>`
      : `${Art.icon('chevron-left')}<span>Back</span>`;
  }

  /* ---------------- Step markup ---------------- */

  function hearRowHTML() {
    return `<div class="hear-row">
      <button type="button" class="hear-btn" data-le="hear" aria-pressed="false" title="Read the lesson text aloud">${Art.icon('speaker')}<span class="hear-label">Hear it</span></button>
      <span class="hear-note" data-le="hear-note" role="status"></span>
    </div>`;
  }

  function stepHeadHTML(step, tone, iconName) {
    return `<div class="step-head">
      <span class="step-kicker step-kicker--${tone}">${Art.icon(iconName)}<span>${escapeHTML(step.label || 'Learn')}</span></span>
      <h1 class="step-title">${escapeHTML(step.title || lesson.title)}</h1>
    </div>`;
  }

  function teachHTML(step) {
    return `${stepHeadHTML(step, 'teach', 'bulb')}
      ${step.artSvg ? `<div class="step-art">${step.artSvg}</div>` : step.art ? `<div class="step-art">${Art.scene(step.art)}</div>` : ''}
      ${step.artCaption ? `<p class="art-caption">${escapeHTML(step.artCaption)}</p>` : ''}
      <p class="lesson-text">${escapeHTML(step.text || '')}</p>
      ${hearRowHTML()}`;
  }

  function quizHTML(step, index) {
    const state = getQuizState(index);
    const choices = Array.isArray(step.choices) ? step.choices : [];
    const choicesHTML = choices.map((choice, choiceIndex) => {
      const tried = state.tried.has(choice.id);
      const correct = choice.correct === true;
      const showCorrect = state.passed && correct;
      const showWrong = !state.passed && tried && !correct;
      const lockedForMe = state.passed || showWrong;
      const classes = ['quiz-choice'];
      if (showCorrect) classes.push('is-correct');
      if (showWrong) classes.push('is-wrong');
      let mark = '';
      if (showCorrect) mark = `<span class="choice-mark">${Art.icon('check')}</span>`;
      else if (showWrong) mark = `<span class="choice-mark">${Art.icon('x')}</span>`;
      return `<button type="button" class="${classes.join(' ')}" data-le="choice" data-choice="${escapeAttr(choice.id)}" aria-disabled="${lockedForMe ? 'true' : 'false'}"${state.passed ? ' disabled' : ''}>
        <span class="choice-letter">${LETTERS[choiceIndex] || choiceIndex + 1}</span>
        ${choice.icon ? `<span class="choice-icon">${Art.icon(choice.icon)}</span>` : ''}
        <span class="choice-text">${escapeHTML(choice.text || '')}</span>
        ${mark}
      </button>`;
    }).join('');

    let feedbackHTML = '';
    if (state.passed) {
      feedbackHTML = `<div class="quiz-feedback quiz-feedback--correct" role="status" tabindex="-1">${Art.icon('check')}<p>${escapeHTML(step.explain || 'Yes! That’s right!')}</p></div>`;
    } else if (state.wrongCount > 0) {
      feedbackHTML = `<div class="quiz-feedback quiz-feedback--wrong" role="status" tabindex="-1">${Art.icon('bulb')}<p>${escapeHTML(step.wrongHint || 'Not quite. Try again!')}</p></div>`;
    }

    return `${stepHeadHTML(step, 'quiz', 'target')}
      <p class="lesson-text lesson-text--question">${escapeHTML(step.question || step.text || '')}</p>
      ${hearRowHTML()}
      <div class="quiz-choices" role="group" aria-label="Answer choices">${choicesHTML}</div>
      ${feedbackHTML}`;
  }

  function playgroundHTML(step) {
    return `${stepHeadHTML(step, 'play', 'code')}
      <p class="lesson-text">${escapeHTML(step.text || '')}</p>
      ${hearRowHTML()}
      <div class="pg-mount" data-le="pg-mount"></div>`;
  }

  function typeitHTML(step) {
    return `${stepHeadHTML(step, 'play', 'code')}
      <p class="lesson-text">${escapeHTML(step.text || '')}</p>
      ${hearRowHTML()}
      <div class="pg-mount" data-le="typeit-mount"></div>`;
  }

  function drawHTML(step) {
    return `${stepHeadHTML(step, 'play', 'pencil')}
      <p class="lesson-text">${escapeHTML(step.text || '')}</p>
      ${hearRowHTML()}
      <div class="pg-mount" data-le="draw-mount"></div>`;
  }

  function gadgetHTML(step) {
    return `${stepHeadHTML(step, 'gadget', 'wrench')}
      <p class="lesson-text">${escapeHTML(step.text || '')}</p>
      ${hearRowHTML()}
      <div class="gadget-mount" data-le="gadget-mount"></div>`;
  }

  function gamemakerHTML(step) {
    return `${stepHeadHTML(step, 'gamemaker', 'gamepad')}
      <p class="lesson-text">${escapeHTML(step.text || '')}</p>
      ${hearRowHTML()}
      <div class="gm-mount" data-le="gm-mount"></div>`;
  }

  function stepMarkup(step, index) {
    if (step.type === 'quiz') return quizHTML(step, index);
    if (step.type === 'playground') return playgroundHTML(step);
    if (step.type === 'typeit') return typeitHTML(step);
    if (step.type === 'draw') return drawHTML(step);
    if (step.type === 'gadget') return gadgetHTML(step);
    if (step.type === 'gamemaker') return gamemakerHTML(step);
    return teachHTML(step);
  }

  /* ---------------- Render ---------------- */

  function renderStep({ animate = true, focusFeedback = false } = {}) {
    if (activePlayground) {
      activePlayground.destroy();
      activePlayground = null;
    }
    if (activeTypeIt) {
      activeTypeIt.destroy();
      activeTypeIt = null;
    }
    if (activeTurtle) {
      activeTurtle.destroy();
      activeTurtle = null;
    }
    if (activeGadget) {
      activeGadget.destroy();
      activeGadget = null;
    }
    if (activeGameMaker) {
      activeGameMaker.destroy();
      activeGameMaker = null;
    }
    speaking = false;
    const step = currentStep();
    const cardKind = step.type === 'playground' || step.type === 'typeit' || step.type === 'draw'
      ? 'playground'
      : step.type === 'gadget'
        ? 'gadget'
        : step.type === 'gamemaker'
          ? 'gamemaker'
          : 'standard';
    cardEl.className = `lesson-card lesson-card--${cardKind}`;
    cardEl.innerHTML = stepMarkup(step, stepIndex);

    // A few step types need live setup after their HTML is in the page.
    if (step.type === 'playground') {
      const pgConfig = step.playground || {};
      const pgId = typeof pgConfig.id === 'string' ? pgConfig.id : 'playground';
      // A step-level hint or par works too, so lesson data can set either place.
      const mountConfig = { ...pgConfig };
      if (!mountConfig.hint && typeof step.hint === 'string') mountConfig.hint = step.hint;
      if (mountConfig.par === undefined && step.par !== undefined) mountConfig.par = step.par;
      if (!playgroundSolved.has(stepIndex)) {
        const saved = State.getPlayground(profileId, pgId);
        playgroundSolved.set(stepIndex, Boolean(saved && saved.solved));
      }
      const mountEl = cardEl.querySelector('[data-le="pg-mount"]');
      if (mountEl) {
        const saved = State.getPlayground(profileId, pgId);
        activePlayground = Playground.mount(mountEl, mountConfig, {
          state: saved,
          onChange: (data) => {
            const record = { program: data.program, solved: data.solved };
            if (Number.isFinite(data.best)) record.best = data.best;
            State.savePlayground(profileId, pgId, record);
          },
          onSolved: () => {
            playgroundSolved.set(stepIndex, true);
            updateDock();
          },
        });
      }
    }

    // Type It steps mount the typed-code pad and unlock Next when the puzzle is solved.
    if (step.type === 'typeit') {
      const tiConfig = step.typeit || {};
      const tiId = typeof tiConfig.id === 'string' ? tiConfig.id : 'typeit';
      if (!typeitSolved.has(stepIndex)) {
        const saved = TypeIt.getSaved(profileId, tiId);
        typeitSolved.set(stepIndex, Boolean(saved && saved.solved));
      }
      const mountEl = cardEl.querySelector('[data-le="typeit-mount"]');
      if (mountEl) {
        activeTypeIt = TypeIt.mount(mountEl, tiConfig, {
          profileId,
          onSolved: () => {
            typeitSolved.set(stepIndex, true);
            updateDock();
          },
        });
      }
    }

    // Draw steps mount the turtle pad and unlock Next when every guide dot is touched.
    if (step.type === 'draw') {
      const dConfig = step.draw || {};
      const dId = typeof dConfig.id === 'string' ? dConfig.id : 'draw';
      if (!drawSolved.has(stepIndex)) {
        const saved = Turtle.getSaved(profileId, dId);
        drawSolved.set(stepIndex, Boolean(saved && saved.solved));
      }
      const mountEl = cardEl.querySelector('[data-le="draw-mount"]');
      if (mountEl) {
        activeTurtle = Turtle.mount(mountEl, dConfig, {
          profileId,
          onSolved: () => {
            drawSolved.set(stepIndex, true);
            updateDock();
          },
        });
      }
    }

    // Gadget steps mount the gadget builder and unlock Next when its goal is met.
    if (step.type === 'gadget') {
      const gConfig = step.gadget || {};
      const gId = typeof gConfig.id === 'string' && /^[a-zA-Z0-9_-]{1,64}$/.test(gConfig.id) ? gConfig.id : 'gadget';
      const requireGoal = step.requireGoal !== false;
      if (!gadgetDone.has(stepIndex)) gadgetDone.set(stepIndex, !requireGoal);
      const mountEl = cardEl.querySelector('[data-le="gadget-mount"]');
      if (mountEl) {
        activeGadget = Gadget.mount(mountEl, {
          ...gConfig,
          id: gId,
          profileId,
          goal: requireGoal ? gConfig.goal : null,
        }, {
          onChange: (info) => {
            gadgetDone.set(stepIndex, requireGoal ? Boolean(info.met) : true);
            updateDock();
          },
        });
      }
    }

    // Gamemaker steps mount the game builder and unlock Next when its goal is met.
    if (step.type === 'gamemaker') {
      const gmConfig = step.gamemaker || {};
      const gmId = typeof gmConfig.id === 'string' && /^[a-zA-Z0-9_-]{1,64}$/.test(gmConfig.id) ? gmConfig.id : 'gamemaker';
      const requireGoal = step.requireGoal !== false;
      if (!gamemakerDone.has(stepIndex)) gamemakerDone.set(stepIndex, !requireGoal);
      const mountEl = cardEl.querySelector('[data-le="gm-mount"]');
      if (mountEl) {
        activeGameMaker = GameMaker.mount(mountEl, {
          ...gmConfig,
          id: gmId,
          profileId,
          goal: requireGoal ? gmConfig.goal : null,
        }, {
          onChange: (info) => {
            gamemakerDone.set(stepIndex, requireGoal ? Boolean(info.met) : true);
            updateDock();
          },
        });
      }
    }

    if (animate && !prefersReducedMotion()) {
      cardEl.classList.remove('is-entering');
      void cardEl.offsetWidth;
      cardEl.classList.add('is-entering');
      addTimer(() => cardEl.classList.remove('is-entering'), 420);
    }

    if (!Speech.isSupported()) {
      setHearNote('Read aloud is not available in this browser.');
    }

    if (focusFeedback) {
      const feedback = cardEl.querySelector('.quiz-feedback');
      if (feedback) {
        try { feedback.focus({ preventScroll: true }); } catch (error) { /* ignore */ }
      }
    }
  }

  function renderAll({ scrollTop = false, animate = true, focusFeedback = false } = {}) {
    renderTopbar();
    renderStep({ animate, focusFeedback });
    updateDock();
    if (scrollTop) window.scrollTo(0, 0);
  }

  /* ---------------- Navigation and answers ---------------- */

  function exitLesson() {
    stopSpeech();
    onExit();
  }

  function goToStep(nextIndex) {
    if (destroyed) return;
    const clamped = Math.max(0, Math.min(totalSteps - 1, nextIndex));
    if (clamped === stepIndex) return;
    clearStepTimers();
    stopSpeech();
    stepIndex = clamped;
    renderAll({ scrollTop: true, animate: true });
    const main = view.querySelector('.lesson-main');
    if (main) {
      try { main.focus({ preventScroll: true }); } catch (error) { /* ignore */ }
    }
  }

  function handleChoice(choiceId) {
    const step = currentStep();
    if (!step || step.type !== 'quiz' || finished) return;
    const state = getQuizState(stepIndex);
    if (state.passed || state.tried.has(choiceId)) return;
    const choice = (step.choices || []).find((item) => item.id === choiceId);
    if (!choice) return;

    state.tried.add(choiceId);
    const passedNow = choice.correct === true;
    if (passedNow) {
      state.passed = true;
      Sound.play('star');
    } else {
      state.wrongCount += 1;
      Sound.play('oops');
    }
    stopSpeech();
    renderStep({ animate: false, focusFeedback: true });
    if (passedNow) {
      Celebrate.sparkles(cardEl, { count: 12, originX: 50, originY: 42, spread: 120 });
    }
    updateDock();
  }

  function finishLesson() {
    if (finished || destroyed || !isStepComplete(stepIndex)) return;
    finished = true;
    clearStepTimers();
    stopSpeech();
    if (activePlayground) {
      activePlayground.destroy();
      activePlayground = null;
    }
    if (activeTypeIt) {
      activeTypeIt.destroy();
      activeTypeIt = null;
    }
    if (activeTurtle) {
      activeTurtle.destroy();
      activeTurtle = null;
    }
    if (activeGadget) {
      activeGadget.destroy();
      activeGadget = null;
    }
    if (activeGameMaker) {
      activeGameMaker.destroy();
      activeGameMaker = null;
    }

    let stars = 1;
    if (hasPerfectQuiz()) stars += 1;
    if (hasSolvedPlaygrounds()) stars += 1;
    stars = Math.min(stars, maxStars);

    const result = State.completeLesson(profileId, lesson.id, { stars, maxStars });
    showCelebration(result);
    updateDock();
  }

  /* ---------------- Celebration ---------------- */

  function starWord(count) {
    return `${count} star${count === 1 ? '' : 's'}`;
  }

  function celebrationNote(result) {
    const best = result.record.stars;
    if (best >= maxStars) return 'Perfect quest! You earned every star.';
    const prefix = result.improved && !result.firstCompletion ? 'New best! ' : '';
    return `${prefix}You have ${starWord(best)} of ${starWord(maxStars)}. Play again to earn more!`;
  }

  function showCelebration(result) {
    const best = result.record.stars;
    const slots = [];
    for (let index = 0; index < maxStars; index += 1) {
      const earned = index < best;
      slots.push(`<span class="celebrate-star ${earned ? 'is-earned' : 'is-empty'}" data-star-slot="${index}" style="--delay:${(0.3 + index * 0.24).toFixed(2)}s">${Art.icon('star')}</span>`);
    }
    overlayEl.innerHTML = `
      <div class="celebrate-card" role="dialog" aria-modal="true" aria-labelledby="celebrate-title">
        <p class="celebrate-kicker">${Art.icon('sparkles')}<span>Quest complete!</span></p>
        <div class="celebrate-mascot">${Art.mascot()}</div>
        <h2 class="celebrate-title" id="celebrate-title">You did it, ${escapeHTML(profileName)}!</h2>
        <p class="celebrate-text">You finished <strong>${escapeHTML(lesson.title)}</strong> and earned <strong>${starWord(best)}</strong>.</p>
        <div class="celebrate-stars" role="img" aria-label="${best} of ${maxStars} stars">${slots.join('')}</div>
        <p class="celebrate-note">${escapeHTML(celebrationNote(result))}</p>
        <div class="celebrate-actions">
          <button type="button" class="btn btn--primary btn--wide" data-le="to-map">${Art.icon('map')}<span>Back to the map</span></button>
          <button type="button" class="btn btn--ghost btn--wide" data-le="replay">${Art.icon('repeat')}<span>Play again</span></button>
        </div>
      </div>`;
    overlayEl.hidden = false;
    window.requestAnimationFrame(() => overlayEl.classList.add('is-open'));

    Celebrate.confetti({ count: 78 });
    Sound.play('fanfare');

    const reduceMotion = prefersReducedMotion();
    const earnedCount = Math.min(best, maxStars);
    if (!reduceMotion) {
      for (let index = 0; index < earnedCount; index += 1) {
        addTimer(() => {
          Sound.play('star');
          const slot = overlayEl.querySelector(`[data-star-slot="${index}"]`);
          if (slot) slot.classList.add('is-twinkling');
        }, Math.round(700 + index * 240));
      }
    }

    const mapButton = overlayEl.querySelector('[data-le="to-map"]');
    if (mapButton) {
      addTimer(() => {
        try { mapButton.focus({ preventScroll: true }); } catch (error) { /* ignore */ }
      }, 60);
    }
  }

  function replayLesson() {
    clearStepTimers();
    stopSpeech();
    overlayEl.classList.remove('is-open');
    overlayEl.hidden = true;
    overlayEl.innerHTML = '';
    finished = false;
    quizState = new Map();
    playgroundSolved = new Map();
    typeitSolved = new Map();
    drawSolved = new Map();
    gadgetDone = new Map();
    gamemakerDone = new Map();
    stepIndex = 0;
    Sound.play('pop');
    renderAll({ scrollTop: true, animate: true });
  }

  /* ---------------- Events ---------------- */

  function onClick(event) {
    if (destroyed) return;
    const target = event.target.closest('[data-le]');
    if (!target) return;
    const action = target.dataset.le;

    if (action === 'exit') {
      exitLesson();
    } else if (action === 'back') {
      if (finished) return;
      if (stepIndex === 0) exitLesson();
      else goToStep(stepIndex - 1);
    } else if (action === 'next') {
      if (nextBtn.disabled || finished) return;
      if (stepIndex === totalSteps - 1) finishLesson();
      else goToStep(stepIndex + 1);
    } else if (action === 'hear') {
      toggleHear();
    } else if (action === 'choice') {
      handleChoice(target.dataset.choice);
    } else if (action === 'to-map') {
      exitLesson();
    } else if (action === 'replay') {
      replayLesson();
    }
  }

  function onKeydown(event) {
    if (destroyed || !finished || overlayEl.hidden) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      exitLesson();
      return;
    }
    if (event.key !== 'Tab') return;
    const focusable = Array.from(overlayEl.querySelectorAll('button:not([disabled]), [href]'));
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  view.addEventListener('click', onClick);
  view.addEventListener('keydown', onKeydown);

  renderAll({ animate: true });

  return {
    destroy() {
      if (destroyed) return;
      destroyed = true;
      clearStepTimers();
      speechToken += 1;
      speaking = false;
      Speech.stop();
      if (activePlayground) {
        activePlayground.destroy();
        activePlayground = null;
      }
      if (activeTypeIt) {
        activeTypeIt.destroy();
        activeTypeIt = null;
      }
      if (activeTurtle) {
        activeTurtle.destroy();
        activeTurtle = null;
      }
      if (activeGadget) {
        activeGadget.destroy();
        activeGadget = null;
      }
      if (activeGameMaker) {
        activeGameMaker.destroy();
        activeGameMaker = null;
      }
      view.removeEventListener('click', onClick);
      view.removeEventListener('keydown', onKeydown);
      view.remove();
    },
    getState() {
      return { lessonId: lesson.id, stepIndex, finished };
    },
  };
}

export const LessonEngine = {
  mount,
};
