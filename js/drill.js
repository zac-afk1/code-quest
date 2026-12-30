/**
 * Code Quest — Lightning Round (standalone page: drill.html).
 * Owns: the five skill pickers, the question banks, a round of 8 random
 * questions with no repeats, instant answer feedback, streaks, the end
 * screen with ranks and best scores, "Hear it" read-aloud (question only),
 * and drill progress saved in localStorage key `codeQuest.drill.v1`.
 * Reads the active profile from the session and never writes the main save.
 */

import { CONFIG, getProfileMeta } from './config.js';
import { State } from './state.js';
import { Art } from './art.js';
import { Character } from './character.js';
import { Sound } from './audio.js';
import { Speech } from './speech.js';
import { Celebrate } from './celebrate.js';
import { UI } from './ui.js';
import { ROUND_LENGTH, LETTERS, SKILLS, getSkill, getRank, shuffle, prefersReducedMotion, buildRound } from './drill-questions.js';

const { escapeHTML } = UI;

const DRILL_KEY = 'codeQuest.drill.v1';

/* Drill progress (own localStorage key, never the main save) */

function makeProfileDrill() {
  const best = {};
  for (const skill of SKILLS) best[skill.id] = 0;
  return { best, rounds: 0 };
}

function clampScore(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return 0;
  return Math.max(0, Math.min(ROUND_LENGTH, Math.round(number)));
}

function cleanStore(raw) {
  const clean = { version: 1, profiles: {} };
  const rawProfiles = raw && typeof raw === 'object' && raw.profiles && typeof raw.profiles === 'object' ? raw.profiles : {};
  for (const profile of CONFIG.PROFILES) {
    const record = makeProfileDrill();
    const saved = rawProfiles[profile.id];
    if (saved && typeof saved === 'object') {
      record.rounds = Math.max(0, Math.floor(Number(saved.rounds) || 0));
      if (saved.best && typeof saved.best === 'object') {
        for (const skill of SKILLS) record.best[skill.id] = clampScore(saved.best[skill.id]);
      }
    }
    clean.profiles[profile.id] = record;
  }
  return clean;
}

function loadStore() {
  try {
    const text = window.localStorage.getItem(DRILL_KEY);
    return cleanStore(text ? JSON.parse(text) : null);
  } catch (error) {
    return cleanStore(null);
  }
}

function saveStore() {
  try {
    window.localStorage.setItem(DRILL_KEY, JSON.stringify(store));
  } catch (error) {
    // Private mode or full storage: keep playing with the in-memory copy.
  }
}

function profileDrill(id) {
  if (!store.profiles[id]) store.profiles[id] = makeProfileDrill();
  return store.profiles[id];
}

function recordRound(id, pick, score) {
  const record = profileDrill(id);
  const previousBest = record.best[pick] || 0;
  const improved = score > previousBest;
  if (improved) record.best[pick] = score;
  record.rounds += 1;
  saveStore();
  return { best: record.best[pick], previousBest, improved, rounds: record.rounds };
}

function readActiveProfile() {
  let id = '';
  try { id = window.sessionStorage.getItem(CONFIG.ACTIVE_PROFILE_KEY) || ''; } catch (error) { id = ''; }
  if (getProfileMeta(id)) return id;
  const first = CONFIG.PROFILES[0];
  return first ? first.id : null;
}

/* App state */

const app = document.getElementById('drill-app');
const profileId = readActiveProfile();
const profileMeta = profileId ? getProfileMeta(profileId) : null;
let store = loadStore();

let screen = 'start';
let skillId = null;
let round = [];
let index = 0;
let answered = false;
let picked = -1;
let results = [];
let streak = 0;
let speaking = false;
let speechToken = 0;
let endInfo = null;
const timers = new Set();

/* ---------------- Small helpers ---------------- */

function addTimer(callback, delay) {
  const id = window.setTimeout(() => {
    timers.delete(id);
    callback();
  }, delay);
  timers.add(id);
  return id;
}

function clearTimers() {
  for (const id of timers) window.clearTimeout(id);
  timers.clear();
}

/* ---------------- Speech ("Hear it" reads only the question) ---------------- */

function currentQuestion() {
  return round[index] || null;
}

function updateHearUI() {
  const button = app.querySelector('[data-drill="hear"]');
  if (!button) return;
  button.classList.toggle('is-speaking', speaking);
  button.setAttribute('aria-pressed', speaking ? 'true' : 'false');
  button.innerHTML = speaking
    ? `${Art.icon('speaker')}<span class="hear-label">Stop</span><span class="hear-wave" aria-hidden="true"><i></i><i></i><i></i></span>`
    : `${Art.icon('speaker')}<span class="hear-label">Hear it</span>`;
}

function setHearNote(message) {
  const note = app.querySelector('[data-drill="hear-note"]');
  if (note) note.textContent = message || '';
}

function stopSpeech() {
  speechToken += 1;
  speaking = false;
  Speech.stop();
  updateHearUI();
}

function toggleHear() {
  const question = currentQuestion();
  if (!question) return;
  const text = question.text;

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
      if (token !== speechToken) return;
      speaking = true;
      updateHearUI();
    },
    onEnd: () => {
      if (token !== speechToken) return;
      speaking = false;
      updateHearUI();
    },
    onError: () => {
      if (token !== speechToken) return;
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

/* ---------------- Start screen ---------------- */

function renderStart() {
  clearTimers();
  stopSpeech();
  document.body.classList.remove('has-modal');
  screen = 'start';
  skillId = null;
  round = [];
  index = 0;
  answered = false;
  picked = -1;
  results = [];
  streak = 0;
  endInfo = null;

  if (!profileMeta) {
    app.innerHTML = `<section class="view drill-view" data-screen="start">
    <header class="drill-topbar drill-topbar--start">
      <a class="btn btn--ghost btn--small drill-back" href="index.html">${Art.icon('chevron-left')}<span>Back</span></a>
      <a class="grownup-link" href="grownups.html">${Art.icon('users')}<span>Grown-ups</span></a>
    </header>
    <main class="lesson-main drill-main" id="drill-main" tabindex="-1">
      <div class="drill-hero">
        <span class="drill-hero__badge" aria-hidden="true">${Art.icon('bolt')}</span>
        <h1 class="drill-title">Lightning Round</h1>
        <p class="drill-tagline">Pick a skill. 8 fast questions. Beat your best!</p>
      </div>
      <section class="lesson-card drill-pick-card drill-noplayer" aria-labelledby="drill-noplayer-title">
        <div class="drill-noplayer__art" aria-hidden="true">${Art.mascot({ wave: false })}</div>
        <h2 class="drill-pick-title" id="drill-noplayer-title">Make your character first</h2>
        <p class="drill-noplayer__text">Go to the home screen and make a character. Then come back and play!</p>
        <a class="btn btn--primary" href="index.html">${Art.icon('play')}<span>Make your character</span></a>
      </section>
    </main>
  </section>`;
    window.scrollTo(0, 0);
    return;
  }

  const record = profileDrill(profileId);
  const skillButtons = SKILLS.map((skill) => {
    const best = record.best[skill.id] || 0;
    const bestText = best > 0 ? `Best ${best}/8` : 'New!';
    return `<button type="button" class="drill-skill" data-drill="skill" data-skill="${skill.id}" style="--sk-bg:${skill.bg};--sk-accent:${skill.accent};--sk-deep:${skill.deep}">
      <span class="drill-skill__icon">${Art.icon(skill.icon)}</span>
      <span class="drill-skill__text">
        <span class="drill-skill__name">${escapeHTML(skill.name)}</span>
        <span class="drill-skill__blurb">${escapeHTML(skill.blurb)}</span>
      </span>
      <span class="drill-skill__side">
        <span class="drill-skill__best${best > 0 ? ' is-set' : ''}">${escapeHTML(bestText)}</span>
        <span class="drill-skill__go">${Art.icon('chevron-right')}</span>
      </span>
    </button>`;
  }).join('');

  app.innerHTML = `<section class="view drill-view" data-screen="start">
    <header class="drill-topbar drill-topbar--start">
      <a class="btn btn--ghost btn--small drill-back" href="index.html">${Art.icon('chevron-left')}<span>Back</span></a>
      <a class="grownup-link" href="grownups.html">${Art.icon('users')}<span>Grown-ups</span></a>
    </header>
    <main class="lesson-main drill-main" id="drill-main" tabindex="-1">
      <div class="drill-hero">
        <span class="drill-hero__badge" aria-hidden="true">${Art.icon('bolt')}</span>
        <h1 class="drill-title">Lightning Round</h1>
        <p class="drill-tagline">Pick a skill. 8 fast questions. Beat your best!</p>
      </div>
      <p class="drill-who">
        <span class="drill-who__avatar" aria-hidden="true">${Character.svg(profileMeta.look)}</span>
        <span>Playing as <strong>${escapeHTML(profileMeta.name)}</strong></span>
      </p>
      <section class="lesson-card drill-pick-card" aria-labelledby="drill-pick-title">
        <h2 class="drill-pick-title" id="drill-pick-title">Pick your skill</h2>
        <div class="drill-skills">${skillButtons}</div>
      </section>
      <p class="drill-footnote">Grown-ups can check progress in the <a href="grownups.html">grown-up corner</a>.</p>
    </main>
  </section>`;

  window.scrollTo(0, 0);
}

/* ---------------- Round screen ---------------- */

function streakText() {
  if (streak <= 0) return 'Streak 0';
  return `${streak} in a row!`;
}

function dotsHTML() {
  let dots = '';
  for (let i = 0; i < ROUND_LENGTH; i += 1) {
    let cls = 'dot';
    if (i < results.length) cls += results[i] ? ' dot--done dot--right' : ' dot--wrong';
    else if (i === index) cls += ' dot--current';
    dots += `<span class="${cls}"></span>`;
  }
  return dots;
}

function answersHTML(question) {
  return question.choices.map((choice, i) => {
    const isPicked = answered && i === picked;
    const isRight = answered && i === question.correctIndex;
    const classes = ['drill-answer'];
    if (isRight) classes.push('is-correct');
    if (isPicked && !isRight) classes.push('is-wrong');
    let mark = '';
    if (isRight) mark = `<span class="drill-mark">${Art.icon('check')}</span>`;
    else if (isPicked) mark = `<span class="drill-mark">${Art.icon('x')}</span>`;
    return `<button type="button" class="${classes.join(' ')}" data-drill="answer" data-index="${i}"${answered ? ' disabled' : ''}>
      <span class="choice-letter">${LETTERS[i]}</span>
      <span class="choice-icon">${Art.icon(choice.icon)}</span>
      <span class="drill-answer__text">${escapeHTML(choice.text)}</span>
      ${mark}
    </button>`;
  }).join('');
}

function feedbackHTML(question) {
  if (!answered) return '';
  if (picked === question.correctIndex) {
    return `<div class="quiz-feedback quiz-feedback--correct drill-feedback" data-drill="feedback" role="status" tabindex="-1">${Art.icon('check')}<p>${escapeHTML(question.explain)}</p></div>`;
  }
  return `<div class="quiz-feedback quiz-feedback--wrong drill-feedback" data-drill="feedback" role="status" tabindex="-1">${Art.icon('bulb')}<p>${escapeHTML(question.hint)}</p></div>`;
}

function renderRound({ animate = true, focus = '' } = {}) {
  const question = currentQuestion();
  if (!question) return;
  const skill = getSkill(skillId);
  const isLast = index === ROUND_LENGTH - 1;
  const entering = animate && !prefersReducedMotion();

  app.innerHTML = `<section class="view drill-view" data-screen="round">
    <header class="drill-topbar">
      <button type="button" class="icon-btn drill-exit" data-drill="exit" aria-label="Leave round">${Art.icon('chevron-left')}</button>
      <div class="drill-progress">
        <div class="progress-dots drill-dots" role="progressbar" aria-valuemin="1" aria-valuemax="${ROUND_LENGTH}" aria-valuenow="${index + 1}" aria-valuetext="Question ${index + 1} of ${ROUND_LENGTH}" aria-label="Round progress">${dotsHTML()}</div>
      </div>
      <span class="drill-streak${streak >= 2 ? ' is-hot' : ''}" role="status"><span class="drill-streak__icon" aria-hidden="true">${Art.icon('bolt')}</span><span>${escapeHTML(streakText())}</span></span>
    </header>
    <main class="lesson-main drill-main" id="drill-main" tabindex="-1">
      <div class="lesson-card drill-card${entering ? ' is-entering' : ''}" data-drill="card" tabindex="-1">
        <div class="step-head drill-head">
          <span class="step-kicker step-kicker--quiz" style="background:${skill.bg}">${Art.icon(skill.icon)}<span>${escapeHTML(skill.name)}</span></span>
          <p class="drill-count">Question ${index + 1} of ${ROUND_LENGTH}</p>
        </div>
        <h1 class="drill-question" id="drill-question">${escapeHTML(question.text)}</h1>
        <div class="hear-row">
          <button type="button" class="hear-btn" data-drill="hear" aria-pressed="false" title="Read the question aloud">${Art.icon('speaker')}<span class="hear-label">Hear it</span></button>
          <span class="hear-note" data-drill="hear-note" role="status"></span>
        </div>
        <div class="drill-answers" role="group" aria-label="Answer choices">${answersHTML(question)}</div>
        ${feedbackHTML(question)}
      </div>
    </main>
    <footer class="lesson-dock drill-dock">
      <button type="button" class="btn btn--primary btn--next" data-drill="next"${answered ? '' : ' disabled'}>${isLast ? `${Art.icon('star')}<span>See my score!</span>` : `<span>Next</span>${Art.icon('arrow-right')}`}</button>
    </footer>
  </section>`;

  if (entering) addTimer(() => {
    const card = app.querySelector('[data-drill="card"]');
    if (card) card.classList.remove('is-entering');
  }, 420);

  if (!Speech.isSupported()) setHearNote('Read aloud is not available in this browser.');

  if (focus === 'feedback') {
    const feedback = app.querySelector('[data-drill="feedback"]');
    if (feedback) {
      try { feedback.focus({ preventScroll: true }); } catch (error) { /* ignore */ }
    }
  } else if (focus === 'card') {
    const card = app.querySelector('[data-drill="card"]');
    if (card) {
      try { card.focus({ preventScroll: true }); } catch (error) { /* ignore */ }
    }
  }
}

/* ---------------- End screen ---------------- */

function bestLineHTML() {
  const skill = getSkill(endInfo.skillId);
  const { score, best, improved, rounds } = endInfo;
  let line = '';
  if (improved && score > 0) {
    line = `<span class="drill-new-best">${Art.icon('sparkles')}<span>New best!</span></span> `;
  }
  line += `Best for ${escapeHTML(skill.name)}: <strong>${best} out of ${ROUND_LENGTH}</strong>`;
  return `${line}<span class="drill-rounds">Rounds played: ${rounds}</span>`;
}

function renderEnd() {
  const skill = getSkill(endInfo.skillId);
  const rank = getRank(endInfo.score);
  const marks = results.map((right) => (
    `<span class="drill-mark-dot ${right ? 'is-right' : 'is-miss'}" aria-hidden="true">${Art.icon(right ? 'check' : 'x')}</span>`
  )).join('');

  app.innerHTML = `<div class="lesson-celebration drill-end" data-drill="end">
    <div class="celebrate-card drill-end-card" role="dialog" aria-modal="true" aria-labelledby="drill-end-title">
      <p class="celebrate-kicker">${Art.icon('bolt')}<span>Round complete!</span></p>
      <div class="celebrate-mascot">${Art.mascot()}</div>
      <h2 class="celebrate-title" id="drill-end-title">${escapeHTML(rank.word)}!</h2>
      <p class="celebrate-rank-line">${escapeHTML(rank.line)}</p>
      <p class="celebrate-text">You got <strong>${endInfo.score} out of ${ROUND_LENGTH}</strong> right in <strong>${escapeHTML(skill.name)}</strong>.</p>
      <div class="drill-score-row" role="img" aria-label="${endInfo.score} of ${ROUND_LENGTH} right">${marks}</div>
      <p class="drill-best-line">${bestLineHTML()}</p>
      <div class="drill-end-actions">
        <button type="button" class="btn btn--primary" data-drill="again">${Art.icon('repeat')}<span>Play again</span></button>
        <button type="button" class="btn btn--ghost" data-drill="skills">${Art.icon('shuffle')}<span>Choose another skill</span></button>
        <a class="btn btn--ghost" href="index.html#/map">${Art.icon('map')}<span>Back to the map</span></a>
      </div>
    </div>
  </div>`;

  const overlay = app.querySelector('[data-drill="end"]');
  document.body.classList.add('has-modal');
  window.requestAnimationFrame(() => {
    if (overlay) overlay.classList.add('is-open');
  });

  Celebrate.confetti({ count: 78 });
  Sound.play('fanfare');

  addTimer(() => {
    const again = app.querySelector('[data-drill="again"]');
    if (again) {
      try { again.focus({ preventScroll: true }); } catch (error) { /* ignore */ }
    }
  }, 80);
}

/* ---------------- Game flow ---------------- */

function startRound(pick) {
  clearTimers();
  stopSpeech();
  document.body.classList.remove('has-modal');
  skillId = pick;
  round = buildRound(pick);
  index = 0;
  answered = false;
  picked = -1;
  results = [];
  streak = 0;
  endInfo = null;
  screen = 'round';
  Sound.unlock();
  Sound.play('pop');
  window.scrollTo(0, 0);
  renderRound({ animate: true, focus: 'card' });
}

function handleAnswer(choiceIndex) {
  if (screen !== 'round' || answered) return;
  const question = currentQuestion();
  if (!question || choiceIndex < 0 || choiceIndex >= question.choices.length) return;

  answered = true;
  picked = choiceIndex;
  const right = choiceIndex === question.correctIndex;
  results.push(right);
  if (right) {
    streak += 1;
    Sound.play('star');
  } else {
    streak = 0;
    Sound.play('oops');
  }
  stopSpeech();
  renderRound({ animate: false, focus: 'feedback' });
  if (right) {
    const card = app.querySelector('[data-drill="card"]');
    if (card) Celebrate.sparkles(card, { count: 12, originX: 50, originY: 34, spread: 120 });
  }
}

function handleNext() {
  if (screen !== 'round' || !answered) return;
  stopSpeech();
  Sound.play('tap');
  if (index < round.length - 1) {
    index += 1;
    answered = false;
    picked = -1;
    window.scrollTo(0, 0);
    renderRound({ animate: true, focus: 'card' });
    return;
  }
  finishRound();
}

function finishRound() {
  const score = results.filter(Boolean).length;
  const info = recordRound(profileId, skillId, score);
  endInfo = { score, skillId, ...info };
  screen = 'end';
  renderEnd();
}

/* ---------------- Events ---------------- */

function onClick(event) {
  const target = event.target.closest('[data-drill]');
  if (!target || !app.contains(target)) return;
  const action = target.dataset.drill;

  if (action === 'skill') {
    startRound(target.dataset.skill);
  } else if (action === 'exit') {
    Sound.play('click');
    renderStart();
  } else if (action === 'hear') {
    toggleHear();
  } else if (action === 'answer') {
    handleAnswer(Number(target.dataset.index));
  } else if (action === 'next') {
    if (!target.disabled) handleNext();
  } else if (action === 'again') {
    startRound(skillId);
  } else if (action === 'skills') {
    Sound.play('click');
    renderStart();
  }
}

app.addEventListener('click', onClick);
window.addEventListener('pagehide', () => { stopSpeech(); });

/* ---------------- Boot ---------------- */

Sound.setEnabled(State.getSettings().soundOn !== false);
renderStart();

// Small handle for debugging in the console, like the other pages.
window.CodeQuestDrill = {
  getState() {
    const question = currentQuestion();
    return {
      screen,
      skillId,
      index,
      answered,
      results: results.slice(),
      streak,
      questionId: question ? question.id : null,
      correctIndex: question ? question.correctIndex : -1,
    };
  },
};
