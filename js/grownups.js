/**
 * Code Quest — grown-up page (grownups.html).
 * Owns: the 6th-grade gate, settings (sound toggle, read-aloud voice picker),
 * per-child progress panel, and progress reset.
 */

import { CONFIG, avatarLabel } from './config.js';
import { State } from './state.js';
import {
  LESSONS,
  getLessonIds,
  getLessonMaxStars,
  getLessonNumber,
  getTotalStars,
  getWorld,
  getWorldsWithLessons,
} from './lessons.js';
import { Art } from './art.js';
import { Character } from './character.js';
import { Sound } from './audio.js';
import { Speech } from './speech.js';
import { UI } from './ui.js';

const { escapeHTML, escapeAttr } = UI;

const GATE_QUESTIONS = [
  {
    prompt: 'A jacket costs $40. It is 25% off. What is the sale price in dollars?',
    answer: 30,
    hint: '25% of $40 is $10. Subtract that from $40.',
  },
  {
    prompt: 'Solve for x:  4x + 7 = 31.  What is x?',
    answer: 6,
    hint: 'First subtract 7 from both sides. Then divide by 4.',
  },
  {
    prompt: 'What is 3/4 of 80?',
    answer: 60,
    hint: 'First find 1/4 of 80, then multiply by 3.',
  },
  {
    prompt: 'A rectangle is 9 cm long and 4 cm wide. What is its area in square centimetres?',
    answer: 36,
    hint: 'Area of a rectangle = length × width.',
  },
  {
    prompt: 'What is 15% of 200?',
    answer: 30,
    hint: '10% of 200 is 20. 5% of 200 is 10. Add them.',
  },
  {
    prompt: 'Solve for y:  3y − 5 = 16.  What is y?',
    answer: 7,
    hint: 'First add 5 to both sides. Then divide by 3.',
  },
];

let root = null;
let currentView = 'gate';
let gateQuestion = null;
let gateWrong = 0;

/* ---------------- Session helpers ---------------- */

function readSession(key) {
  try { return window.sessionStorage.getItem(key); } catch (error) { return null; }
}

function writeSession(key, value) {
  try {
    if (value === null || value === undefined) window.sessionStorage.removeItem(key);
    else window.sessionStorage.setItem(key, value);
  } catch (error) {
    // Session storage can be blocked; the page still works until it closes.
  }
}

function isGateOpen() {
  return readSession(CONFIG.GATE_KEY) === '1';
}

function openGate() {
  writeSession(CONFIG.GATE_KEY, '1');
}

/* ---------------- Gate ---------------- */

function renderGate() {
  currentView = 'gate';
  gateWrong = 0;
  gateQuestion = GATE_QUESTIONS[Math.floor(Math.random() * GATE_QUESTIONS.length)];

  root.innerHTML = `<section class="view gate-view">
    <header class="grownups-topbar">
      <a class="btn btn--ghost btn--small" href="index.html#/home">${Art.icon('chevron-left')}<span>Back to game</span></a>
      <span class="eyebrow">${Art.icon('lock')}<span>Grown-ups</span></span>
    </header>
    <main class="gate-main" id="main" tabindex="-1">
      <div class="gate-card">
        <div class="gate-mascot" aria-hidden="true">${Art.mascot({ wave: false })}</div>
        <span class="gate-lock" aria-hidden="true">${Art.icon('lock')}</span>
        <p class="gate-kicker">Grown-ups only</p>
        <h1 class="gate-title">Just checking it’s a grown-up</h1>
        <p class="gate-text">Answer one quick 6th-grade question to open settings and progress.</p>
        <form class="gate-form" data-gate-form novalidate>
          <label class="gate-label" for="gate-answer">${escapeHTML(gateQuestion.prompt)}</label>
          <div class="gate-input-row">
            <input class="gate-input" id="gate-answer" name="answer" type="text" inputmode="decimal" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Type your answer" aria-describedby="gate-error gate-hint">
            <button type="submit" class="btn btn--primary gate-submit"><span>Check answer</span>${Art.icon('arrow-right')}</button>
          </div>
        </form>
        <p class="gate-error" id="gate-error" data-gate-error role="alert"></p>
        <p class="gate-hint" id="gate-hint" data-gate-hint hidden></p>
        <p class="gate-note">${Art.icon('heart')}<span>Kids: grab a grown-up for this part.</span></p>
      </div>
    </main>
  </section>`;
  window.scrollTo(0, 0);
}

function handleSubmit(event) {
  const form = event.target.closest('[data-gate-form]');
  if (!form) return;
  event.preventDefault();
  if (!gateQuestion) return;

  const input = form.querySelector('#gate-answer');
  const errorEl = root.querySelector('[data-gate-error]');
  const hintEl = root.querySelector('[data-gate-hint]');
  const raw = (input.value || '').trim().replace(/[$,\s]/g, '');

  if (!raw) {
    errorEl.textContent = 'Type your answer first.';
    input.setAttribute('aria-invalid', 'true');
    input.focus();
    return;
  }

  const value = Number(raw);
  const correct = Number.isFinite(value) && Math.abs(value - gateQuestion.answer) < 1e-6;
  if (correct) {
    Sound.unlock();
    Sound.play('unlock');
    openGate();
    renderPanel();
    return;
  }

  gateWrong += 1;
  Sound.play('oops');
  errorEl.textContent = 'Not quite. Try again.';
  input.setAttribute('aria-invalid', 'true');
  if (gateWrong >= 2) {
    hintEl.hidden = false;
    hintEl.innerHTML = `<strong>Hint:</strong> ${escapeHTML(gateQuestion.hint)}`;
  }
  form.classList.remove('is-shaking');
  void form.offsetWidth;
  form.classList.add('is-shaking');
  input.focus();
  input.select();
}

/* ---------------- Voice picker ---------------- */

function voiceOptionsHTML(selectedURI) {
  const selected = selectedURI || '';
  const voices = Speech.getVoices({ englishOnly: true });
  let html = '<option value="">Auto (Safari voice)</option>';
  if (!voices.length) {
    html += '<option value="" disabled>No English device voices found yet</option>';
  }
  for (const voice of voices) {
    const uri = voice.voiceURI || voice.name || '';
    html += `<option value="${escapeAttr(uri)}"${uri === selected ? ' selected' : ''}>${escapeHTML(voice.name)} (${escapeHTML(voice.lang || 'voice')})</option>`;
  }
  return html;
}

function updateAutoVoiceNote() {
  const note = document.getElementById('voice-auto-note');
  if (!note) return;
  if (!Speech.isSupported()) {
    note.textContent = 'Read aloud is not supported in this browser.';
    return;
  }
  const auto = Speech.getAutoVoice();
  if (auto) {
    note.textContent = `Auto uses ${auto.name} (${auto.lang || 'device voice'}) on this device.`;
  } else {
    note.textContent = 'No device voices are ready yet. Safari will use its default voice.';
  }
}

function refreshVoiceSelect() {
  const select = document.getElementById('voice-select');
  if (!select) return;
  const selected = State.getSettings().voiceURI || '';
  select.innerHTML = voiceOptionsHTML(selected);
  updateAutoVoiceNote();
}

/* ---------------- Extra progress stores ---------------- */

const EXTRA_KEYS = {
  drill: 'codeQuest.drill.v1',
  typeit: 'codeQuest.typeit.v1',
  gadget: 'codeQuest.gadget.v1',
  gamemaker: 'codeQuest.gamemaker.v1',
  arcade: 'codeQuest.arcade.v1',
};

const DRILL_SKILLS = [
  { id: 'order', label: 'Order' },
  { id: 'loops', label: 'Loops' },
  { id: 'events', label: 'Events' },
  { id: 'choices', label: 'Choices' },
  { id: 'mixed', label: 'Mixed' },
];
const DRILL_ROUND = 8;

const ARCADE_GAMES = [
  { id: 'path', label: 'Bit’s Trail' },
  { id: 'loops', label: 'Loop-o-Matic' },
  { id: 'events', label: 'Star Pop' },
  { id: 'gates', label: 'True or False Gates' },
  { id: 'coins', label: 'Coin Jar' },
];

const SKILL_LABELS = [
  { id: 'order', label: 'Instructions in order' },
  { id: 'loops', label: 'Loops' },
  { id: 'events', label: 'Events' },
  { id: 'conditions', label: 'Conditions' },
  { id: 'typed', label: 'Typed code' },
  { id: 'gadget', label: 'Making a gadget' },
  { id: 'game', label: 'Making a game' },
];

/** Read one separate store. A missing or broken key gives an empty object. */
function readExtraStore(key) {
  try {
    const text = window.localStorage.getItem(key);
    if (!text) return {};
    const data = JSON.parse(text);
    return data && typeof data === 'object' && !Array.isArray(data) ? data : {};
  } catch (error) {
    return {};
  }
}

function plainObject(value) {
  return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
}

const TYPEIT_TOTAL = LESSONS.reduce(
  (count, lesson) => count + (Array.isArray(lesson.steps) ? lesson.steps.filter((step) => step && step.type === 'typeit').length : 0),
  0,
);

/** Read the separate game and tool stores for one child. Never throws. */
function readExtras(profileId) {
  const drillStore = readExtraStore(EXTRA_KEYS.drill);
  const drillBestRaw = plainObject(plainObject(plainObject(drillStore.profiles)[profileId]).best);
  const drillBest = {};
  for (const skill of DRILL_SKILLS) {
    const score = Number(drillBestRaw[skill.id]);
    drillBest[skill.id] = Number.isFinite(score) ? Math.max(0, Math.min(DRILL_ROUND, Math.round(score))) : 0;
  }

  const typeitMap = plainObject(plainObject(plainObject(readExtraStore(EXTRA_KEYS.typeit).profiles))[profileId]);
  let typeitSolved = 0;
  for (const record of Object.values(typeitMap)) {
    if (record && typeof record === 'object' && record.solved === true) typeitSolved += 1;
  }

  const gadgetMap = plainObject(readExtraStore(EXTRA_KEYS.gadget)[profileId]);
  let gadgetsSaved = 0;
  for (const record of Object.values(gadgetMap)) {
    if (!record || typeof record !== 'object') continue;
    const program = Array.isArray(record.program) ? record.program : [];
    if (program.length > 0 || record.gadget) gadgetsSaved += 1;
  }

  const gamemakerMap = plainObject(readExtraStore(EXTRA_KEYS.gamemaker)[profileId]);
  let gamesSaved = 0;
  let gamesPlayed = 0;
  for (const record of Object.values(gamemakerMap)) {
    if (!record || typeof record !== 'object') continue;
    const rules = Array.isArray(record.rules) ? record.rules : [];
    if (record.played === true) gamesPlayed += 1;
    if (rules.length > 0 || record.played === true) gamesSaved += 1;
  }

  const arcadeRaw = plainObject(plainObject(plainObject(readExtraStore(EXTRA_KEYS.arcade).players))[profileId]);
  const arcadeBest = {};
  for (const game of ARCADE_GAMES) {
    const best = Number(plainObject(arcadeRaw[game.id]).best);
    arcadeBest[game.id] = Number.isFinite(best) ? Math.max(0, Math.floor(best)) : 0;
  }

  return { drillBest, typeitSolved, gadgetsSaved, gamesSaved, gamesPlayed, arcadeBest };
}

/** One child's full report: lessons, stars, worlds, games and skills. */
function buildReport(profile) {
  const lessonIds = getLessonIds();
  const summary = State.getSummary(profile.id, lessonIds);
  const totalStars = getTotalStars();
  const extras = readExtras(profile.id);

  const doneIds = [];
  const doneWorlds = new Set();
  const worlds = [];
  for (const world of getWorldsWithLessons()) {
    const worldSummary = State.getSummary(profile.id, world.lessons.map((lesson) => lesson.id));
    worlds.push({
      world,
      completed: worldSummary.completed,
      total: worldSummary.total,
      percent: worldSummary.total > 0 ? Math.round((worldSummary.completed / worldSummary.total) * 100) : 0,
    });
    for (const lesson of world.lessons) {
      if (State.getLessonProgress(profile.id, lesson.id).completed) {
        doneIds.push(lesson.id);
        doneWorlds.add(world.id);
      }
    }
  }

  const doneAny = (prefixes) => doneIds.some((id) => prefixes.some((prefix) => id === prefix || id.startsWith(`${prefix}-`)));
  const skills = {
    order: doneWorlds.has('first-steps') || doneAny(['order']) || extras.drillBest.order > 0,
    loops: doneAny(['loops', 'loop', 'pattern-power']) || extras.drillBest.loops > 0,
    events: doneAny(['events', 'event']) || extras.drillBest.events > 0,
    conditions: doneAny(['conditions', 'true-or-false', 'if-blocked']) || extras.drillBest.choices > 0,
    typed: doneWorlds.has('type-it') || extras.typeitSolved > 0,
    gadget: doneWorlds.has('makers-workshop') || extras.gadgetsSaved > 0,
    game: doneWorlds.has('game-maker') || extras.gamesSaved > 0,
  };

  return { summary, totalStars, extras, worlds, skills };
}

/* ---------------- Panel ---------------- */

function lessonRowHTML(lesson, profileId) {
  const record = State.getLessonProgress(profileId, lesson.id);
  const world = getWorld(lesson.worldId);
  const maxStars = getLessonMaxStars(lesson);
  const meta = `World ${world ? world.number : '?'} · Quest ${getLessonNumber(lesson.id)}`;

  if (lesson.status !== 'available') {
    return `<li class="child-lesson child-lesson--soon">
      <span class="lesson-dot" aria-hidden="true">${Art.icon('lock')}</span>
      <span class="lesson-row-text">
        <span class="lesson-row-title">${escapeHTML(lesson.title)}</span>
        <span class="lesson-row-meta">${meta}</span>
      </span>
      <span class="row-state row-state--soon">Coming soon</span>
    </li>`;
  }

  if (record.completed) {
    return `<li class="child-lesson child-lesson--done">
      <span class="lesson-dot" aria-hidden="true">${Art.icon('check')}</span>
      <span class="lesson-row-text">
        <span class="lesson-row-title">${escapeHTML(lesson.title)}</span>
        <span class="lesson-row-meta">${meta} · Done</span>
      </span>
      <span class="row-state row-state--done">${UI.starsHTML(record.stars, maxStars, 'stars--tiny')}</span>
    </li>`;
  }

  return `<li class="child-lesson child-lesson--ready">
    <span class="lesson-dot" aria-hidden="true">${Art.icon(lesson.icon)}</span>
    <span class="lesson-row-text">
      <span class="lesson-row-title">${escapeHTML(lesson.title)}</span>
      <span class="lesson-row-meta">${meta}</span>
    </span>
    <span class="row-state row-state--ready">Ready</span>
  </li>`;
}

function worldProgressHTML(worlds) {
  const items = worlds.map(({ world, completed, total, percent }) => `<li class="kid-world">
      <div class="kid-world-head">
        <span class="kid-world-name">World ${world.number}: ${escapeHTML(world.title)}</span>
        <span class="kid-world-count">${completed} of ${total}</span>
      </div>
      <div class="progress-bar progress-bar--world" role="progressbar" aria-label="${escapeAttr(world.title)} progress" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${completed}" aria-valuetext="${completed} of ${total} lessons done">
        <span style="width:${percent}%"></span>
      </div>
    </li>`).join('');
  return `<ul class="kid-worlds" aria-label="Lessons done in each world">${items}</ul>`;
}

function gamesReportHTML(extras) {
  const playedDrills = DRILL_SKILLS.filter((skill) => extras.drillBest[skill.id] > 0);
  const drillText = playedDrills.length
    ? playedDrills.map((skill) => `${skill.label} ${extras.drillBest[skill.id]}/${DRILL_ROUND}`).join(' · ')
    : 'Not played yet';
  const typeitText = extras.typeitSolved > 0 && TYPEIT_TOTAL > 0
    ? `${extras.typeitSolved} of ${TYPEIT_TOTAL} puzzles solved`
    : extras.typeitSolved > 0
      ? `${extras.typeitSolved} solved`
      : 'Not tried yet';
  const gadgetText = extras.gadgetsSaved > 0 ? `${extras.gadgetsSaved} saved` : 'Not built yet';
  const gameText = extras.gamesSaved > 0
    ? `${extras.gamesSaved} saved${extras.gamesPlayed > 0 ? ` · ${extras.gamesPlayed} played` : ''}`
    : 'Not built yet';
  const playedArcade = ARCADE_GAMES.filter((game) => extras.arcadeBest[game.id] > 0);
  const arcadeText = playedArcade.length
    ? playedArcade.map((game) => `${game.label} ${extras.arcadeBest[game.id]}`).join(' · ')
    : 'Not played yet';

  const row = (name, value) => `<li class="kid-game">
      <span class="kid-game-name">${name}</span>
      <span class="kid-game-val">${escapeHTML(value)}</span>
    </li>`;
  return `<ul class="kid-games" aria-label="Games and tools">
    ${row('Lightning Round', drillText)}
    ${row('Type It', typeitText)}
    ${row('Gadget builder', gadgetText)}
    ${row('Game Maker', gameText)}
    ${row('Arcade high scores', arcadeText)}
  </ul>`;
}

function skillsReportHTML(skills) {
  const items = SKILL_LABELS.map((skill) => {
    const done = Boolean(skills[skill.id]);
    return `<li class="kid-skill${done ? ' is-done' : ''}">
      <span class="kid-skill-mark" aria-hidden="true">${done ? Art.icon('check') : ''}</span>
      <span class="kid-skill-label">${escapeHTML(skill.label)}</span>
      <span class="kid-skill-sr">${done ? 'Done' : 'Not yet'}</span>
    </li>`;
  }).join('');
  return `<ul class="kid-skills" aria-label="Skills">${items}</ul>`;
}

function childCardHTML(profile) {
  const report = buildReport(profile);
  const { summary, totalStars, extras, worlds, skills } = report;
  const percent = summary.total > 0 ? Math.round((summary.completed / summary.total) * 100) : 0;
  const rows = LESSONS.filter((lesson) => getWorld(lesson.worldId)).map((lesson) => lessonRowHTML(lesson, profile.id)).join('');

  const profileId = escapeAttr(profile.id);
  return `<article class="child-card child-card--${escapeAttr(profile.color)}" aria-labelledby="child-${profileId}-title">
    <header class="child-head">
      <span class="child-avatar">${Character.svg(profile.look)}</span>
      <div class="child-title-wrap">
        <h3 id="child-${profileId}-title">${escapeHTML(profile.name)}</h3>
        <p class="child-buddy">Buddy: ${escapeHTML(avatarLabel(profile.avatar))}</p>
      </div>
    </header>
    <div class="child-stats">
      <div class="child-stat">
        <strong>${summary.completed}<span>/${summary.total}</span></strong>
        <span>Lessons done</span>
      </div>
      <div class="child-stat">
        <strong>${summary.stars}<span>/${totalStars}</span></strong>
        <span>Stars earned</span>
      </div>
    </div>
    <div class="progress-bar progress-bar--child" role="progressbar" aria-label="${escapeAttr(profile.name)}’s lesson progress" aria-valuemin="0" aria-valuemax="${summary.total}" aria-valuenow="${summary.completed}" aria-valuetext="${summary.completed} of ${summary.total} lessons done">
      <span style="width:${percent}%"></span>
    </div>

    <section class="kid-block" aria-label="Progress by world">
      <h4 class="kid-block-title">Progress by world</h4>
      ${worldProgressHTML(worlds)}
    </section>

    <section class="kid-block" aria-label="Games and tools">
      <h4 class="kid-block-title">Games and tools</h4>
      ${gamesReportHTML(extras)}
    </section>

    <section class="kid-block" aria-label="Skills">
      <h4 class="kid-block-title">Skills so far</h4>
      ${skillsReportHTML(skills)}
    </section>

    <section class="kid-block" aria-label="Lessons">
      <h4 class="kid-block-title">Lessons</h4>
      <ul class="child-lessons" aria-label="${escapeAttr(profile.name)}’s lessons">${rows}</ul>
    </section>

    <div class="child-actions">
      <button type="button" class="btn btn--primary btn--small kid-print-btn" data-panel-action="print-certificate" data-profile="${profileId}">${Art.icon('star')}<span>Print certificate</span></button>
      <button type="button" class="btn btn--danger-ghost btn--small" data-panel-action="reset-profile" data-profile="${profileId}">${Art.icon('reset')}<span>Reset ${escapeHTML(profile.name)}’s progress</span></button>
      <button type="button" class="btn btn--danger-ghost btn--small child-delete" data-panel-action="delete-profile" data-profile="${profileId}" aria-label="Delete ${escapeAttr(profile.name)}">${Art.icon('trash')}<span>Delete</span></button>
    </div>
  </article>`;
}

/* ---------------- Certificate ---------------- */

function formatToday() {
  try {
    return new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  } catch (error) {
    return new Date().toISOString().slice(0, 10);
  }
}

function certStarsHTML(stars) {
  const count = Math.max(0, Math.min(5, Math.round(Number(stars) || 0)));
  const total = Math.max(1, count);
  let html = '<span class="cert-stars-row" aria-hidden="true">';
  for (let index = 0; index < total; index += 1) {
    html += `<span class="cert-star${index < count ? ' is-on' : ''}">${Art.icon('star')}</span>`;
  }
  return `${html}</span>`;
}

function certificateHTML(profile, report) {
  const { summary } = report;
  const today = formatToday();
  const lessonsWord = summary.completed === 1 ? 'lesson' : 'lessons';
  const starsWord = summary.stars === 1 ? 'star' : 'stars';
  return `<div class="cert-sheet cert-sheet--${escapeAttr(profile.color)}">
    <div class="cert-frame">
      <p class="cert-kicker">${Art.icon('sparkles')}<span>Code Quest</span>${Art.icon('sparkles')}</p>
      <h1 class="cert-title">Certificate of Coding</h1>
      <p class="cert-given">This certificate is proudly given to</p>
      <p class="cert-name">${escapeHTML(profile.name)}</p>
      <div class="cert-buddy">
        <span class="cert-buddy-art">${Character.svg(profile.look)}</span>
        <span class="cert-buddy-label">Buddy: ${escapeHTML(avatarLabel(profile.avatar))}</span>
      </div>
      <p class="cert-words">For finishing <strong>${summary.completed} ${lessonsWord}</strong> and earning <strong>${summary.stars} ${starsWord}</strong> in Code Quest.</p>
      ${certStarsHTML(summary.stars)}
      <div class="cert-sign-row">
        <div class="cert-sign">
          <span class="cert-sign-line"></span>
          <span class="cert-sign-label">Grown-up signature</span>
        </div>
        <div class="cert-sign cert-sign--date">
          <span class="cert-sign-line cert-sign-date">${escapeHTML(today)}</span>
          <span class="cert-sign-label">Date</span>
        </div>
      </div>
    </div>
  </div>`;
}

function ensureCertRoot() {
  let certRoot = document.getElementById('cert-root');
  if (!certRoot) {
    certRoot = document.createElement('div');
    certRoot.id = 'cert-root';
    certRoot.className = 'cert-print-root';
    certRoot.setAttribute('aria-hidden', 'true');
    document.body.appendChild(certRoot);
  }
  return certRoot;
}

function printCertificate(profile) {
  const certRoot = ensureCertRoot();
  certRoot.innerHTML = certificateHTML(profile, buildReport(profile));
  document.body.classList.add('is-printing-cert');
  const cleanup = () => {
    document.body.classList.remove('is-printing-cert');
    certRoot.innerHTML = '';
    window.removeEventListener('afterprint', cleanup);
  };
  window.addEventListener('afterprint', cleanup);
  window.setTimeout(() => {
    try { window.print(); } catch (error) { cleanup(); }
  }, 80);
}

function renderPanel({ scroll = true } = {}) {
  currentView = 'panel';
  Speech.stop();
  const settings = State.getSettings();
  const totalStars = getTotalStars();
  const players = State.getProfiles();
  const cards = players.map((profile) => childCardHTML(profile)).join('');
  const progressBody = cards
    ? `<div class="panel-progress-grid">${cards}</div>`
    : '<p class="panel-empty">No players yet. Make a character on the home screen to start a quest.</p>';

  root.innerHTML = `<section class="view grownups-view">
    <header class="grownups-topbar">
      <a class="btn btn--ghost btn--small" href="index.html#/home">${Art.icon('chevron-left')}<span>Back to game</span></a>
      <span class="eyebrow">${Art.icon('lock')}<span>Grown-ups</span></span>
    </header>
    <main class="grownups-main" id="main" tabindex="-1">
      <div class="grownups-head">
        <div>
          <h1 class="grownups-title">Grown-up Corner</h1>
          <p class="grownups-sub">See each child’s progress and tune how Code Quest sounds.</p>
        </div>
        <div class="grownups-mascot" aria-hidden="true">${Art.mascot()}</div>
      </div>

      <section class="panel-card settings-card" aria-labelledby="settings-title">
        <div class="panel-card-head">
          <span class="panel-icon" aria-hidden="true">${Art.icon('settings')}</span>
          <h2 id="settings-title">Settings</h2>
        </div>
        <div class="setting-row">
          <div class="setting-copy">
            <label class="setting-label" for="sound-toggle">Sound effects</label>
            <p class="setting-help">Soft beeps and cheers. “Hear it” still reads lesson text aloud.</p>
          </div>
          <button type="button" id="sound-toggle" class="switch" role="switch" aria-checked="${settings.soundOn ? 'true' : 'false'}" aria-label="Sound effects">
            <span class="switch-thumb"></span>
          </button>
        </div>
        <div class="setting-divider"></div>
        <div class="setting-row setting-row--stack">
          <div class="setting-copy">
            <label class="setting-label" for="voice-select">Read-aloud voice</label>
            <p class="setting-help">Used by the “Hear it” button in lessons. Auto picks a Safari voice on this device.</p>
          </div>
          <div class="voice-row">
            <select id="voice-select" class="voice-select" aria-describedby="voice-auto-note">${voiceOptionsHTML(settings.voiceURI || '')}</select>
            <button type="button" class="btn btn--ghost btn--small voice-test" data-panel-action="test-voice">${Art.icon('speaker')}<span>Test</span></button>
          </div>
          <p class="setting-note" id="voice-auto-note"></p>
        </div>
      </section>

      <section class="panel-section" aria-labelledby="progress-title">
        <div class="panel-section-head">
          <h2 id="progress-title">Player progress</h2>
          <p>Saved on this device. ${players.length} ${players.length === 1 ? 'player' : 'players'}. Up to ${totalStars} stars across ${LESSONS.length} quests.</p>
        </div>
        ${progressBody}
      </section>

      <p class="panel-footnote">${Art.icon('lock')}<span>The grown-up question keeps children out of this page. Progress stays in this browser.</span></p>
    </main>
  </section>`;

  updateAutoVoiceNote();
  if (scroll) window.scrollTo(0, 0);
  const main = root.querySelector('#main');
  if (main) {
    try { main.focus({ preventScroll: true }); } catch (error) { /* ignore */ }
  }
}

/* ---------------- Events ---------------- */

function handleClick(event) {
  const target = event.target.closest('[data-panel-action]');
  if (!target) return;
  const action = target.dataset.panelAction;

  if (action === 'test-voice') {
    if (!Speech.isSupported()) {
      UI.toast('Read aloud is not ready on this device.');
      return;
    }
    Speech.stop();
    Sound.play('click');
    const accepted = Speech.speak('Hello! This is my Code Quest reading voice.', {
      voiceURI: State.getSettings().voiceURI || '',
      onError: () => UI.toast('Read aloud is not ready on this device.'),
    });
    if (!accepted) UI.toast('Read aloud is not ready on this device.');
    return;
  }

  if (action === 'print-certificate') {
    const profile = State.getProfile(target.dataset.profile);
    if (!profile) return;
    Sound.play('click');
    printCertificate(profile);
    return;
  }

  if (action === 'reset-profile') {
    const profile = State.getProfile(target.dataset.profile);
    if (!profile) return;
    Sound.play('click');
    UI.openModal({
      kicker: 'Grown-ups',
      title: `Reset ${profile.name}’s progress?`,
      className: 'modal--confirm',
      content: `<p class="confirm-text">This erases ${escapeHTML(profile.name)}’s stars, finished quests and saved playground program, plus their gadget, typed code, arcade scores and quiz scores. Other players and settings stay the same. This cannot be undone.</p>`,
      actions: [
        { label: 'Cancel', value: false, variant: 'ghost' },
        { label: 'Reset progress', value: true, variant: 'danger', icon: 'reset' },
      ],
      dismissValue: false,
    }).then((confirmed) => {
      if (!confirmed) return;
      State.resetProfile(profile.id);
      Sound.play('pop');
      renderPanel({ scroll: false });
      UI.toast(`${profile.name}’s progress was reset.`);
    });
    return;
  }

  if (action === 'delete-profile') {
    const profile = State.getProfile(target.dataset.profile);
    if (!profile) return;
    Sound.play('click');
    UI.openModal({
      kicker: 'Grown-ups',
      title: `Delete ${profile.name}?`,
      className: 'modal--confirm',
      content: `<p class="confirm-text">This erases ${escapeHTML(profile.name)} and all of their progress: stars, finished quests, saved programs, gadget, typed code, arcade scores and quiz scores. Other players stay the same. This cannot be undone.</p>`,
      actions: [
        { label: 'Cancel', value: false, variant: 'ghost' },
        { label: 'Delete player', value: true, variant: 'danger', icon: 'trash' },
      ],
      dismissValue: false,
    }).then((confirmed) => {
      if (!confirmed) return;
      const removed = State.removeProfile(profile.id);
      if (!removed) return;
      Sound.play('pop');
      renderPanel({ scroll: false });
      UI.toast(`${profile.name} was deleted.`);
    });
  }
}

function handleChange(event) {
  const target = event.target;
  if (target && target.id === 'voice-select') {
    State.setSetting('voiceURI', target.value || '');
    Speech.stop();
    updateAutoVoiceNote();
    UI.toast(target.value ? 'Reading voice saved.' : 'Using the automatic Safari voice.');
  }
}

function handleInput(event) {
  if (!event.target || event.target.id !== 'gate-answer') return;
  const errorEl = root.querySelector('[data-gate-error]');
  if (errorEl) errorEl.textContent = '';
  event.target.removeAttribute('aria-invalid');
}

function handleToggleSound(button) {
  const next = !State.getSettings().soundOn;
  State.setSetting('soundOn', next);
  Sound.setEnabled(next);
  if (next) {
    Sound.unlock();
    Sound.play('pop');
  }
  button.setAttribute('aria-checked', next ? 'true' : 'false');
  updateSoundToggleLabel(button, next);
}

function updateSoundToggleLabel(button, on) {
  button.setAttribute('aria-label', on ? 'Sound effects on' : 'Sound effects off');
}

/* ---------------- Boot ---------------- */

function init() {
  root = document.getElementById('grownups-app');
  if (!root) return;

  ensureCertRoot();
  State.load();
  Sound.setEnabled(State.getSettings().soundOn);
  document.addEventListener('pointerdown', () => Sound.unlock(), { once: true, passive: true });

  root.addEventListener('click', (event) => {
    const toggle = event.target.closest('#sound-toggle');
    if (toggle) {
      handleToggleSound(toggle);
      return;
    }
    handleClick(event);
  });
  root.addEventListener('change', handleChange);
  root.addEventListener('input', handleInput);
  root.addEventListener('submit', handleSubmit);

  Speech.onChange(() => {
    if (currentView === 'panel') refreshVoiceSelect();
  });

  window.addEventListener('pageshow', (event) => {
    if (!event.persisted) return;
    State.reload();
    Sound.setEnabled(State.getSettings().soundOn);
    if (isGateOpen()) renderPanel();
    else renderGate();
  });

  if (isGateOpen()) renderPanel();
  else renderGate();
}

window.CodeQuestGrownups = { version: CONFIG.VERSION, State, Speech };

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
