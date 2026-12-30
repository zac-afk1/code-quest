/**
 * Code Quest — Game Maker ("World 7").
 * Owns: picking a hero, a background and a falling thing, building a short
 * WHEN … THEN rule list, playing the child's own tiny game right on the
 * page, and saving the built game under its own key.
 *
 * Usage:
 *   const gm = GameMaker.mount(containerEl, {
 *     id: 'gm-first-fall',          // save id: a-z 0-9 _ -
 *     profileId: 'pip',
 *     goal: (info) => info.hasParts && info.played,
 *     checklist: ['parts', 'played'],
 *   }, {
 *     onChange: (info) => {},
 *   });
 *   gm.getInfo(); gm.play(); gm.reset(); gm.destroy();
 *
 * Saved shape: localStorage['codeQuest.gamemaker.v1'] = {
 *   [profileId]: { [builderId]: { hero, scene, falling, rules: [{ when, then }], played, updatedAt } }
 * }
 * The main save key (codeQuest.save.v1) is not touched.
 */

import { Art } from './art.js';
import { Sound } from './audio.js';
import { Celebrate } from './celebrate.js';
import { UI } from './ui.js';
import { HEROES, HERO_ORDER, SCENES, SCENE_ORDER, FALLINGS, FALLING_ORDER } from './gamemaker-art.js';

const { escapeHTML, escapeAttr } = UI;

export const GAMEMAKER_STORAGE_KEY = 'codeQuest.gamemaker.v1';

const MAX_RULES = 6;
const MAX_SECONDS = 30;
const START_LIVES = 3;
const DEFAULT_CHECKLIST = ['parts', 'rules3', 'played'];

const WHENS = [
  { key: 'touch', icon: 'target', tone: 'gold', label: (falling) => `${fallingPhrase(falling)} touches the hero` },
  { key: 'tap', icon: 'bolt', tone: 'coral', label: () => 'the hero is tapped' },
  { key: 'time5', icon: 'reset', tone: 'blue', label: () => '5 seconds pass' },
  { key: 'time10', icon: 'reset', tone: 'blue', label: () => '10 seconds pass' },
  { key: 'time20', icon: 'reset', tone: 'blue', label: () => '20 seconds pass' },
  { key: 'lives0', icon: 'heart', tone: 'purple', label: () => 'lives reach 0' },
];

const THENS = [
  { key: 'point', icon: 'plus', tone: 'green', label: 'add a point' },
  { key: 'life', icon: 'heart', tone: 'coral', label: 'lose a life' },
  { key: 'end', icon: 'flag', tone: 'purple', label: 'end the game' },
  { key: 'faster', icon: 'bolt', tone: 'gold', label: 'drop things faster' },
  { key: 'sound', icon: 'music', tone: 'blue', label: 'play a sound' },
  { key: 'slow', icon: 'reset', tone: 'teal', label: 'drop things slower' },
];

const TIME_MARKS = [
  { key: 'time5', at: 5 },
  { key: 'time10', at: 10 },
  { key: 'time20', at: 20 },
];

const CHECKS = {
  parts: { label: 'Pick a hero, a background and a falling thing', test: (info) => info.hasParts },
  rules3: { label: 'Add 3 rules', test: (info) => info.ruleCount >= 3 },
  score: { label: 'Add a scoring rule', test: (info) => info.hasScore },
  life: { label: 'Add a rule to lose a life', test: (info) => info.hasLife },
  end: { label: 'Add a rule to end the game', test: (info) => info.hasEnd },
  faster: { label: 'Add a faster rule', test: (info) => info.hasFaster },
  sound: { label: 'Add a sound rule', test: (info) => info.hasSound },
  played: { label: 'Press Play and play once', test: (info) => info.played },
};

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

let ruleCounter = 0;

function makeId() {
  ruleCounter += 1;
  return `gmr${ruleCounter}`;
}

function safeKey(key) {
  return typeof key === 'string' && /^[a-zA-Z0-9_-]{1,64}$/.test(key);
}

function fallingPhrase(fallingId) {
  if (fallingId === 'apple') return 'an apple';
  if (fallingId === 'star') return 'a star';
  if (fallingId === 'bug') return 'a bug';
  return 'a falling thing';
}

function whenDef(key) {
  return WHENS.find((def) => def.key === key) || null;
}

function thenDef(key) {
  return THENS.find((def) => def.key === key) || null;
}

function whenLabel(key, falling) {
  const def = whenDef(key);
  return def ? def.label(falling) : '';
}

function thenLabel(key) {
  const def = thenDef(key);
  return def ? def.label : '';
}

function prefersReducedMotion() {
  return typeof window !== 'undefined'
    && typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Read a saved game for one profile. Never throws. */
function loadSaved(profileId, builderId) {
  if (typeof window === 'undefined') return null;
  if (!safeKey(profileId) || !safeKey(builderId)) return null;
  try {
    const raw = window.localStorage.getItem(GAMEMAKER_STORAGE_KEY);
    if (!raw) return null;
    const store = JSON.parse(raw);
    const record = store && store[profileId] && store[profileId][builderId];
    return record && typeof record === 'object' ? record : null;
  } catch (error) {
    return null;
  }
}

/** Write a saved game for one profile. Never throws. */
function saveRecord(profileId, builderId, record) {
  if (typeof window === 'undefined') return;
  if (!safeKey(profileId) || !safeKey(builderId)) return;
  try {
    const raw = window.localStorage.getItem(GAMEMAKER_STORAGE_KEY);
    let store = raw ? JSON.parse(raw) : {};
    if (!store || typeof store !== 'object' || Array.isArray(store)) store = {};
    const mine = store[profileId] && typeof store[profileId] === 'object' ? store[profileId] : {};
    store[profileId] = { ...mine, [builderId]: record };
    window.localStorage.setItem(GAMEMAKER_STORAGE_KEY, JSON.stringify(store));
  } catch (error) {
    // Private mode or full storage: the game still works this session.
  }
}

/** Rebuild a clean rule list from saved data. */
function sanitizeRules(raw) {
  if (!Array.isArray(raw)) return [];
  const clean = [];
  for (const item of raw) {
    if (clean.length >= MAX_RULES) break;
    if (!item || typeof item !== 'object') continue;
    if (!whenDef(item.when) || !thenDef(item.then)) continue;
    if (clean.some((rule) => rule.when === item.when && rule.then === item.then)) continue;
    clean.push({ id: makeId(), when: item.when, then: item.then });
  }
  return clean;
}

function serializeRules(rules) {
  return rules.map((rule) => ({ when: rule.when, then: rule.then }));
}

function svgBox(inner, viewBox = '0 0 100 100') {
  return `<svg viewBox="${viewBox}" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
}

/* ------------------------------------------------------------------ */
/* Mount                                                               */
/* ------------------------------------------------------------------ */

function mount(container, config = {}, options = {}) {
  if (!container || !(container instanceof Element)) {
    throw new Error('GameMaker.mount needs a container element.');
  }
  const builderId = safeKey(config.id) ? config.id : 'gamemaker';
  const profileId = safeKey(config.profileId) ? config.profileId : 'guest';
  const checklistKeys = Array.isArray(config.checklist)
    ? config.checklist.filter((key) => CHECKS[key])
    : DEFAULT_CHECKLIST;
  const customGoal = typeof config.goal === 'function' ? config.goal : null;
  const noGoal = config.goal === null || config.goal === false;
  const goalFn = (info) => {
    if (noGoal) return true;
    if (customGoal) return Boolean(customGoal(info));
    return checklistKeys.every((key) => CHECKS[key].test(info));
  };
  const notifyChange = typeof options.onChange === 'function' ? options.onChange : () => {};

  const saved = options.state && typeof options.state === 'object'
    ? options.state
    : loadSaved(profileId, builderId);

  let heroId = saved && HEROES[saved.hero] ? saved.hero : '';
  let sceneId = saved && SCENES[saved.scene] ? saved.scene : '';
  let fallingId = saved && FALLINGS[saved.falling] ? saved.falling : '';
  let rules = sanitizeRules(saved && saved.rules);
  let pendingWhen = '';
  let pendingThen = '';
  let played = Boolean(saved && saved.played);
  let met = false;
  let running = false;
  let destroyed = false;
  let runToken = 0;
  let activeRaf = 0;
  let activeToken = 0;

  // Live game values.
  let score = 0;
  let lives = START_LIVES;
  let elapsed = 0;
  let speedMult = 1;
  let firedTimes = new Set();
  let lives0Fired = false;
  let items = [];
  let stageW = 0;
  let stageH = 0;
  let heroEl = null;
  let heroW = 64;
  let heroH = 64;
  let heroX = 0;
  let heroY = 0;
  let dragging = false;

  /* ---------------- Static markup ---------------- */

  const root = document.createElement('div');
  root.className = 'gm';
  root.dataset.gmId = builderId;
  root.innerHTML = `
    <div class="gm-layout">
      <div class="gm-playcol">
        <div class="gm-section-head">
          <span class="gm-section-num" aria-hidden="true">3</span>
          <h2 class="gm-h">Play it</h2>
        </div>
        <div class="gm-stage" data-gm-stage tabindex="0" role="application" aria-label="Play area. Drag your hero left and right.">
          <div class="gm-scene" data-gm-scene aria-hidden="true"></div>
          <div class="gm-hud" aria-hidden="true">
            <span class="gm-pill gm-pill--score">${Art.icon('star')}<span>Points</span><b data-gm-score>0</b></span>
            <span class="gm-pill gm-pill--lives">${Art.icon('heart')}<span>Lives</span><b data-gm-lives>${START_LIVES}</b></span>
            <span class="gm-pill gm-pill--time">${Art.icon('reset')}<span>Time</span><b data-gm-time>${MAX_SECONDS}</b></span>
          </div>
          <div class="gm-entities" data-gm-entities></div>
          <div class="gm-overlay" data-gm-overlay></div>
        </div>
        <p class="gm-status" data-gm-status role="status" aria-live="polite"></p>
        <div class="gm-runrow">
          <button type="button" class="btn gm-play" data-gm-action="play">${Art.icon('play')}<span data-gm-play-label>Play</span></button>
          <button type="button" class="btn btn--ghost gm-reset" data-gm-action="reset">${Art.icon('reset')}<span>Reset</span></button>
        </div>
        <ul class="gm-checks" data-gm-checks aria-label="Your game goal"></ul>
      </div>
      <div class="gm-buildcol">
        <div class="gm-section">
          <div class="gm-section-head">
            <span class="gm-section-num" aria-hidden="true">1</span>
            <h2 class="gm-h">Pick your game</h2>
          </div>
          <div class="gm-pickgroups" data-gm-picks></div>
        </div>
        <div class="gm-section">
          <div class="gm-section-head">
            <span class="gm-section-num" aria-hidden="true">2</span>
            <h2 class="gm-h">Set the rules</h2>
            <span class="gm-note" data-gm-full-note hidden>Full! Remove a rule first.</span>
          </div>
          <div class="gm-palette" data-gm-palette></div>
        </div>
        <div class="gm-section">
          <div class="gm-section-head">
            <h2 class="gm-h gm-h--sub">Your rules</h2>
            <span class="gm-rulecount" data-gm-rulecount>0 rules</span>
          </div>
          <ol class="gm-rules" data-gm-rules></ol>
        </div>
      </div>
    </div>`;

  container.innerHTML = '';
  container.appendChild(root);

  const stageEl = root.querySelector('[data-gm-stage]');
  const sceneEl = root.querySelector('[data-gm-scene]');
  const entitiesEl = root.querySelector('[data-gm-entities]');
  const overlayEl = root.querySelector('[data-gm-overlay]');
  const scoreEl = root.querySelector('[data-gm-score]');
  const livesEl = root.querySelector('[data-gm-lives]');
  const timeEl = root.querySelector('[data-gm-time]');
  const statusEl = root.querySelector('[data-gm-status]');
  const playBtn = root.querySelector('[data-gm-action="play"]');
  const playLabelEl = root.querySelector('[data-gm-play-label]');
  const checksEl = root.querySelector('[data-gm-checks]');
  const picksEl = root.querySelector('[data-gm-picks]');
  const paletteEl = root.querySelector('[data-gm-palette]');
  const fullNoteEl = root.querySelector('[data-gm-full-note]');
  const ruleCountEl = root.querySelector('[data-gm-rulecount]');
  const rulesEl = root.querySelector('[data-gm-rules]');

  /* ---------------- Info and saving ---------------- */

  function computeInfo() {
    const serialized = serializeRules(rules);
    const hasParts = Boolean(heroId && sceneId && fallingId);
    return {
      hero: heroId,
      scene: sceneId,
      falling: fallingId,
      rules: serialized,
      ruleCount: rules.length,
      hasParts,
      hasScore: rules.some((rule) => rule.then === 'point'),
      hasLife: rules.some((rule) => rule.then === 'life'),
      hasEnd: rules.some((rule) => rule.then === 'end'),
      hasFaster: rules.some((rule) => rule.then === 'faster'),
      hasSound: rules.some((rule) => rule.then === 'sound'),
      played,
      met,
    };
  }

  function persist() {
    saveRecord(profileId, builderId, {
      hero: heroId,
      scene: sceneId,
      falling: fallingId,
      rules: serializeRules(rules),
      played,
      updatedAt: new Date().toISOString(),
    });
  }

  /* ---------------- Stage drawing ---------------- */

  function setStatus(text, tone = '') {
    statusEl.textContent = text || '';
    statusEl.dataset.tone = tone;
  }

  function updateHud() {
    scoreEl.textContent = String(score);
    livesEl.textContent = String(Math.max(0, lives));
    timeEl.textContent = String(Math.max(0, Math.ceil(MAX_SECONDS - elapsed)));
  }

  function stageHintText() {
    if (!heroId) return 'Pick a hero first!';
    if (!sceneId || !fallingId) return 'Pick a background and a falling thing!';
    return 'Press Play!';
  }

  function showIdleStage() {
    clearItems();
    const scene = SCENES[sceneId] || SCENES.meadow;
    sceneEl.className = `gm-scene gm-scene--${sceneId || 'meadow'}`;
    sceneEl.innerHTML = svgBox(scene.art(), '0 0 400 300');
    entitiesEl.innerHTML = heroId
      ? `<div class="gm-hero" data-gm-hero>${svgBox(HEROES[heroId].art)}</div>`
      : '';
    overlayEl.hidden = false;
    overlayEl.innerHTML = `<p class="gm-overlay-title">${escapeHTML(stageHintText())}</p>`;
    heroEl = null;
  }

  function clearItems() {
    for (const item of items) {
      if (item.el && item.el.parentNode) item.el.parentNode.removeChild(item.el);
    }
    items = [];
  }

  function updateRunButton() {
    playBtn.disabled = running;
    playLabelEl.textContent = running ? 'Playing…' : 'Play';
    root.classList.toggle('is-running', running);
  }

  /* ---------------- Step 1: picks ---------------- */

  function pickTile(kind, value, art, name, selected) {
    return `<button type="button" class="gm-pick${selected ? ' is-selected' : ''}" data-gm-pick="${kind}" data-gm-value="${value}" aria-pressed="${selected ? 'true' : 'false'}">
        <span class="gm-pick-art${kind === 'scene' ? ' gm-pick-art--scene' : ''}" aria-hidden="true">${art}</span>
        <span class="gm-pick-name">${escapeHTML(name)}</span>
      </button>`;
  }

  function renderPicks() {
    const heroes = HERO_ORDER.map((key) => pickTile(
      'hero', key, svgBox(HEROES[key].art), HEROES[key].name, key === heroId,
    )).join('');
    const scenes = SCENE_ORDER.map((key) => pickTile(
      'scene', key, svgBox(SCENES[key].art(), '0 0 400 300'), SCENES[key].name, key === sceneId,
    )).join('');
    const fallings = FALLING_ORDER.map((key) => pickTile(
      'falling', key, svgBox(FALLINGS[key].art(), '0 0 60 60'), FALLINGS[key].name, key === fallingId,
    )).join('');

    picksEl.innerHTML = `
      <div class="gm-pickgroup">
        <h3 class="gm-subh">Hero</h3>
        <div class="gm-picks gm-picks--heroes" role="group" aria-label="Pick a hero">${heroes}</div>
      </div>
      <div class="gm-pickgroup">
        <h3 class="gm-subh">Background</h3>
        <div class="gm-picks gm-picks--scenes" role="group" aria-label="Pick a background">${scenes}</div>
      </div>
      <div class="gm-pickgroup">
        <h3 class="gm-subh">What falls from the sky</h3>
        <div class="gm-picks gm-picks--fallings" role="group" aria-label="Pick what falls from the sky">${fallings}</div>
      </div>`;
  }

  function pickPart(kind, value) {
    if (running || destroyed) return;
    if (kind === 'hero' && HEROES[value]) heroId = value;
    else if (kind === 'scene' && SCENES[value]) sceneId = value;
    else if (kind === 'falling' && FALLINGS[value]) fallingId = value;
    else return;
    Sound.play('pop');
    afterEdit();
  }

  /* ---------------- Step 2: rule chips ---------------- */

  function hasRule(when, then) {
    return rules.some((rule) => rule.when === when && rule.then === then);
  }

  function renderPalette() {
    const full = rules.length >= MAX_RULES;
    const whenChips = WHENS.map((def) => {
      const picked = pendingWhen === def.key;
      return `<button type="button" class="gm-chip gm-chip--when gm-tone--${def.tone}${picked ? ' is-picked' : ''}" data-gm-when="${def.key}" aria-pressed="${picked ? 'true' : 'false'}">
          <span class="gm-chip-icon">${Art.icon(def.icon)}</span>
          <span class="gm-chip-text"><span class="gm-chip-tag">WHEN</span>${escapeHTML(def.label(fallingId))}</span>
        </button>`;
    }).join('');
    const thenChips = THENS.map((def) => {
      const picked = pendingThen === def.key;
      return `<button type="button" class="gm-chip gm-chip--then gm-tone--${def.tone}${picked ? ' is-picked' : ''}" data-gm-then="${def.key}" aria-pressed="${picked ? 'true' : 'false'}">
          <span class="gm-chip-icon">${Art.icon(def.icon)}</span>
          <span class="gm-chip-text"><span class="gm-chip-tag">THEN</span>${escapeHTML(def.label)}</span>
        </button>`;
    }).join('');

    let preview = 'Tap a WHEN part and a THEN part.';
    let note = '';
    if (pendingWhen && pendingThen) {
      preview = `WHEN ${whenLabel(pendingWhen, fallingId)} → THEN ${thenLabel(pendingThen)}`;
      if (full) note = 'Full! Remove a rule first.';
      else if (hasRule(pendingWhen, pendingThen)) note = 'You already have this rule.';
    } else if (pendingWhen) {
      preview = `WHEN ${whenLabel(pendingWhen, fallingId)} → THEN …?`;
    } else if (pendingThen) {
      preview = `WHEN …? → THEN ${thenLabel(pendingThen)}`;
    }
    const canAdd = Boolean(pendingWhen && pendingThen) && !full && !hasRule(pendingWhen, pendingThen);

    paletteEl.innerHTML = `
      <div class="gm-chipgroup">
        <h3 class="gm-subh gm-subh--when">WHEN …</h3>
        <div class="gm-chips" role="group" aria-label="Pick a WHEN part">${whenChips}</div>
      </div>
      <div class="gm-chipgroup">
        <h3 class="gm-subh gm-subh--then">THEN …</h3>
        <div class="gm-chips" role="group" aria-label="Pick a THEN part">${thenChips}</div>
      </div>
      <div class="gm-addrow">
        <p class="gm-preview" data-gm-preview>${escapeHTML(preview)}${note ? ` <span class="gm-preview-note">${escapeHTML(note)}</span>` : ''}</p>
        <button type="button" class="btn gm-addrule" data-gm-action="add-rule"${canAdd ? '' : ' disabled'}>${Art.icon('plus')}<span>Add rule</span></button>
      </div>`;
    fullNoteEl.hidden = !full;
  }

  function pickWhen(key) {
    if (running || destroyed || !whenDef(key)) return;
    pendingWhen = pendingWhen === key ? '' : key;
    Sound.play('tap');
    renderPalette();
  }

  function pickThen(key) {
    if (running || destroyed || !thenDef(key)) return;
    pendingThen = pendingThen === key ? '' : key;
    Sound.play('tap');
    renderPalette();
  }

  /* ---------------- Rules list ---------------- */

  function ruleHTML(rule, index) {
    const wDef = whenDef(rule.when);
    const tDef = thenDef(rule.then);
    if (!wDef || !tDef) return '';
    const canUp = index > 0;
    const canDown = index < rules.length - 1;
    return `<li class="gm-rule gm-tone--${tDef.tone}" data-gm-rule="${rule.id}">
      <div class="gm-rule-main">
        <span class="gm-rule-line">
          <span class="gm-rule-tag gm-rule-tag--when">WHEN</span>
          <span class="gm-rule-words">${escapeHTML(whenLabel(rule.when, fallingId))}</span>
        </span>
        <span class="gm-rule-arrow" aria-hidden="true">${Art.icon('arrow-right')}</span>
        <span class="gm-rule-line">
          <span class="gm-rule-tag gm-rule-tag--then">THEN</span>
          <span class="gm-rule-words">${escapeHTML(thenLabel(rule.then))}</span>
        </span>
      </div>
      <div class="gm-rule-ctrl">
        <span class="gm-rule-icon" aria-hidden="true">${Art.icon(tDef.icon)}</span>
        <span class="gm-ctrl-gap"></span>
        <button type="button" class="gm-mini gm-mini--up" data-gm-act="rule-up" data-gm-id="${rule.id}" aria-label="Move rule up"${canUp ? '' : ' disabled'}>${Art.icon('arrow-left')}</button>
        <button type="button" class="gm-mini gm-mini--down" data-gm-act="rule-down" data-gm-id="${rule.id}" aria-label="Move rule down"${canDown ? '' : ' disabled'}>${Art.icon('arrow-left')}</button>
        <button type="button" class="gm-mini gm-mini--x" data-gm-act="rule-remove" data-gm-id="${rule.id}" aria-label="Remove rule">${Art.icon('x')}</button>
      </div>
    </li>`;
  }

  function renderRules() {
    if (!rules.length) {
      rulesEl.innerHTML = `<li class="gm-empty">${Art.icon('plus')}<span>No rules yet. Pick WHEN and THEN above to add one!</span></li>`;
    } else {
      rulesEl.innerHTML = rules.map((rule, index) => ruleHTML(rule, index)).join('');
    }
    ruleCountEl.textContent = `${rules.length} rule${rules.length === 1 ? '' : 's'}`;
  }

  function addRule() {
    if (running || destroyed) return;
    if (!pendingWhen || !pendingThen) {
      Sound.play('oops');
      setStatus('Pick a WHEN part and a THEN part first!', 'warn');
      return;
    }
    if (rules.length >= MAX_RULES) {
      Sound.play('oops');
      setStatus(`Your game is full (${MAX_RULES} rules). Remove one to add another.`, 'warn');
      return;
    }
    if (hasRule(pendingWhen, pendingThen)) {
      Sound.play('oops');
      setStatus('You already have that rule. Try a different one!', 'warn');
      return;
    }
    rules.push({ id: makeId(), when: pendingWhen, then: pendingThen });
    pendingWhen = '';
    pendingThen = '';
    Sound.play('pop');
    setStatus('Rule added. Press Play to try your game!', '');
    afterEdit();
  }

  function handleRuleAction(action, id) {
    if (running || destroyed) return;
    const index = rules.findIndex((rule) => rule.id === id);
    if (index < 0) return;
    const rule = rules[index];
    if (action === 'rule-remove') {
      rules.splice(index, 1);
      Sound.play('click');
      setStatus('Rule removed.', '');
      afterEdit();
      return;
    }
    if (action === 'rule-up' || action === 'rule-down') {
      const target = action === 'rule-up' ? index - 1 : index + 1;
      if (target < 0 || target >= rules.length) return;
      rules.splice(index, 1);
      rules.splice(target, 0, rule);
      Sound.play('step');
      setStatus(action === 'rule-up' ? 'Rule moved up.' : 'Rule moved down.', '');
      afterEdit();
    }
  }

  /* ---------------- Goal checklist ---------------- */

  function renderChecks(info) {
    const keys = noGoal ? [] : checklistKeys;
    checksEl.hidden = keys.length === 0;
    checksEl.innerHTML = keys.map((key) => {
      const def = CHECKS[key];
      const done = Boolean(def.test(info));
      return `<li class="gm-check${done ? ' is-done' : ''}">${Art.icon(done ? 'check' : 'flag')}<span>${escapeHTML(def.label)}</span></li>`;
    }).join('');
  }

  function evaluate({ initial = false } = {}) {
    const info = computeInfo();
    const nextMet = goalFn(info);
    const justMet = nextMet && !met;
    if (nextMet) met = true;
    info.met = met;
    if (justMet && !initial) {
      Sound.play('star');
      Celebrate.sparkles(stageEl, { count: 14, originX: 50, originY: 40, spread: 120 });
      setStatus('Goal complete! Your game works!', 'success');
    }
    renderPicks();
    renderPalette();
    renderRules();
    renderChecks(info);
    updateRunButton();
    notifyChange(info);
    return info;
  }

  function afterEdit() {
    persist();
    if (!running) showIdleStage();
    setStatus('Press Play to try your game!', '');
    evaluate();
  }

  /* ---------------- Playing the game ---------------- */

  function placeHero() {
    if (!heroEl) return;
    heroEl.style.left = `${heroX - heroW / 2}px`;
    heroEl.style.top = `${heroY}px`;
    heroEl.style.bottom = 'auto';
    heroEl.style.transform = 'none';
  }

  function applyThen(thenKey, depth) {
    if (thenKey === 'point') {
      score += 1;
      Sound.play('tap');
    } else if (thenKey === 'life') {
      if (lives > 0) {
        lives -= 1;
        Sound.play('oops');
      }
      if (lives <= 0 && !lives0Fired) {
        lives0Fired = true;
        applyWhen('lives0', depth + 1);
      }
    } else if (thenKey === 'end') {
      endRun('ended');
    } else if (thenKey === 'faster') {
      speedMult = Math.min(2.6, speedMult * 1.3);
      Sound.play('turn');
    } else if (thenKey === 'slow') {
      speedMult = Math.max(0.5, speedMult * 0.78);
      Sound.play('step');
    } else if (thenKey === 'sound') {
      Sound.play('pop');
    }
  }

  /** Run every rule whose WHEN part is `whenKey`, in the child's order. */
  function applyWhen(whenKey, depth = 0) {
    if (depth > 3 || !running) return;
    for (const rule of rules) {
      if (!running) break;
      if (rule.when !== whenKey) continue;
      applyThen(rule.then, depth);
    }
  }

  function spawnItem(baseSpeed) {
    if (!fallingId || !entitiesEl) return;
    const el = document.createElement('span');
    el.className = 'gm-item';
    el.innerHTML = svgBox(FALLINGS[fallingId].art, '0 0 60 60');
    entitiesEl.appendChild(el);
    const size = el.offsetWidth || 42;
    const x = 8 + Math.random() * Math.max(1, stageW - 16 - size);
    const item = { el, x, y: -size - Math.random() * 30, size };
    el.style.transform = `translate(${x}px, ${item.y}px)`;
    items.push(item);
  }

  function removeItem(item) {
    const index = items.indexOf(item);
    if (index >= 0) items.splice(index, 1);
    if (item.el && item.el.parentNode) item.el.parentNode.removeChild(item.el);
  }

  function stepItems(dt, baseSpeed) {
    const heroCx = heroX;
    const hitHeight = (heroW + 40) * 0.44;
    for (let index = items.length - 1; index >= 0; index -= 1) {
      if (!running) break;
      const item = items[index];
      item.y += baseSpeed * speedMult * dt;
      item.el.style.transform = `translate(${item.x}px, ${item.y}px)`;
      const itemCx = item.x + item.size / 2;
      const touchingY = item.y + item.size >= heroY + heroH * 0.12 && item.y <= heroY + heroH * 0.9;
      if (touchingY && Math.abs(itemCx - heroCx) < hitHeight) {
        removeItem(item);
        applyWhen('touch');
        continue;
      }
      if (item.y > stageH + item.size) removeItem(item);
    }
  }

  function buildNotes(reason) {
    const notes = [];
    const hasEnd = rules.some((rule) => rule.then === 'end');
    const hasPoint = rules.some((rule) => rule.then === 'point');
    const hasLife = rules.some((rule) => rule.then === 'life');
    if (!hasEnd) {
      notes.push('Your game never ended, because no rule says when to stop. Add one!');
    } else if (reason === 'timeout') {
      notes.push('Time ran out before your end rule happened. Check your end rule!');
    }
    if (!hasPoint) {
      notes.push('Score stayed 0, because no rule adds a point. Add one!');
    } else if (score === 0 && reason !== 'ended') {
      notes.push('No points yet. Try to catch the falling things!');
    }
    if (!hasLife && notes.length < 2) {
      notes.push('Lives never changed, because no rule takes a life away. Add one!');
    }
    return notes.slice(0, 2);
  }

  function endRun(reason) {
    if (!running) return;
    running = false;
    if (activeRaf) window.cancelAnimationFrame(activeRaf);
    activeRaf = 0;
    clearItems();
    root.classList.remove('is-running');
    played = true;
    updateHud();
    updateRunButton();
    const points = `${score} point${score === 1 ? '' : 's'}`;
    const title = reason === 'ended' ? `Game over! You got ${points}.` : `Time’s up! You got ${points}.`;
    const notes = buildNotes(reason);
    const notesHTML = notes.length
      ? `<ul class="gm-overlay-notes">${notes.map((note) => `<li>${escapeHTML(note)}</li>`).join('')}</ul>`
      : '<p class="gm-overlay-good">Your rules made your game work!</p>';
    overlayEl.hidden = false;
    overlayEl.innerHTML = `<p class="gm-overlay-title">${escapeHTML(title)}</p>${notesHTML}`;
    setStatus(reason === 'ended' ? 'Your game ended. Press Play to go again!' : 'Time is up. Press Play to go again!', 'success');
    persist();
    evaluate();
  }

  function startRun() {
    if (running || destroyed) return;
    if (!heroId || !sceneId || !fallingId) {
      Sound.play('oops');
      const missing = !heroId ? 'a hero' : !sceneId ? 'a background' : 'a falling thing';
      setStatus(`Pick ${missing} first, then press Play!`, 'warn');
      return;
    }
    Sound.unlock();
    runToken += 1;
    const token = runToken;
    running = true;
    score = 0;
    lives = START_LIVES;
    elapsed = 0;
    speedMult = 1;
    firedTimes = new Set();
    lives0Fired = false;
    clearItems();

    const scene = SCENES[sceneId];
    sceneEl.className = `gm-scene gm-scene--${sceneId}`;
    sceneEl.innerHTML = svgBox(scene.art(), '0 0 400 300');
    entitiesEl.innerHTML = `<div class="gm-hero" data-gm-hero>${svgBox(HEROES[heroId].art)}</div>`;
    heroEl = entitiesEl.querySelector('[data-gm-hero]');
    overlayEl.hidden = true;
    overlayEl.innerHTML = '';

    stageW = stageEl.clientWidth;
    stageH = stageEl.clientHeight;
    heroW = heroEl.offsetWidth || 64;
    heroH = heroEl.offsetHeight || 64;
    heroX = stageW / 2;
    heroY = stageH - heroH - 8;
    placeHero();

    root.classList.add('is-running');
    updateRunButton();
    updateHud();
    setStatus('Drag your hero left and right!', 'run');
    try { stageEl.focus({ preventScroll: true }); } catch (error) { /* ignore */ }

    const baseSpeed = stageH / 2.9;
    let lastTime = performance.now();
    let spawnTimer = 0.45;
    const spawnEvery = 0.9;

    function frame(now) {
      if (destroyed || token !== runToken || !running) return;
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;
      elapsed += dt;

      for (const mark of TIME_MARKS) {
        if (!running) break;
        if (elapsed >= mark.at && !firedTimes.has(mark.key)) {
          firedTimes.add(mark.key);
          applyWhen(mark.key);
        }
      }

      if (running) {
        spawnTimer -= dt;
        if (spawnTimer <= 0 && items.length < 6) {
          spawnItem(baseSpeed);
          spawnTimer = spawnEvery / speedMult;
        }
        stepItems(dt, baseSpeed);
      }

      updateHud();

      if (running && elapsed >= MAX_SECONDS) {
        endRun('timeout');
        return;
      }
      if (running) {
        activeRaf = window.requestAnimationFrame(frame);
        activeToken = token;
      }
    }
    activeToken = token;
    activeRaf = window.requestAnimationFrame(frame);
  }

  function resetRun({ quiet = false } = {}) {
    if (running || destroyed) return;
    runToken += 1;
    if (activeRaf) window.cancelAnimationFrame(activeRaf);
    activeRaf = 0;
    score = 0;
    lives = START_LIVES;
    elapsed = 0;
    speedMult = 1;
    firedTimes = new Set();
    lives0Fired = false;
    updateHud();
    showIdleStage();
    if (!quiet) {
      Sound.play('click');
      setStatus('Ready! Press Play to try your game.', '');
    }
  }

  /* ---------------- Hero moving (touch, mouse, keys) ---------------- */

  function moveHeroTo(clientX) {
    if (!running || !heroEl) return;
    const rect = stageEl.getBoundingClientRect();
    const x = clientX - rect.left;
    const next = Math.max(heroW / 2, Math.min(stageW - heroW / 2, x));
    heroX = next;
    placeHero();
  }

  function onPointerDown(event) {
    if (destroyed || !running) return;
    const onHero = event.target && event.target.closest && event.target.closest('[data-gm-hero]');
    if (onHero) applyWhen('tap');
    if (!running) return;
    dragging = true;
    try { stageEl.setPointerCapture(event.pointerId); } catch (error) { /* ignore */ }
    moveHeroTo(event.clientX);
    event.preventDefault();
  }

  function onPointerMove(event) {
    if (!dragging || !running) return;
    moveHeroTo(event.clientX);
    event.preventDefault();
  }

  function onPointerEnd(event) {
    if (!dragging) return;
    dragging = false;
    try { stageEl.releasePointerCapture(event.pointerId); } catch (error) { /* ignore */ }
  }

  function onStageKeydown(event) {
    if (destroyed || !running || !heroEl) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const step = Math.max(18, stageW * 0.07);
    const next = Math.max(heroW / 2, Math.min(stageW - heroW / 2, heroX + (event.key === 'ArrowLeft' ? -step : step)));
    heroX = next;
    placeHero();
  }

  /* ---------------- Events ---------------- */

  function onClick(event) {
    if (destroyed) return;

    const pickBtn = event.target.closest('[data-gm-pick]');
    if (pickBtn) {
      pickPart(pickBtn.dataset.gmPick, pickBtn.dataset.gmValue);
      return;
    }

    const whenBtn = event.target.closest('[data-gm-when]');
    if (whenBtn) {
      pickWhen(whenBtn.dataset.gmWhen);
      return;
    }

    const thenBtn = event.target.closest('[data-gm-then]');
    if (thenBtn) {
      pickThen(thenBtn.dataset.gmThen);
      return;
    }

    const actBtn = event.target.closest('[data-gm-act]');
    if (actBtn) {
      if (!actBtn.disabled) handleRuleAction(actBtn.dataset.gmAct, actBtn.dataset.gmId);
      return;
    }

    const actionBtn = event.target.closest('[data-gm-action]');
    if (!actionBtn || actionBtn.disabled) return;
    if (actionBtn.dataset.gmAction === 'add-rule') addRule();
    else if (actionBtn.dataset.gmAction === 'play') startRun();
    else if (actionBtn.dataset.gmAction === 'reset') resetRun();
  }

  root.addEventListener('click', onClick);
  stageEl.addEventListener('pointerdown', onPointerDown);
  stageEl.addEventListener('pointermove', onPointerMove);
  stageEl.addEventListener('pointerup', onPointerEnd);
  stageEl.addEventListener('pointercancel', onPointerEnd);
  stageEl.addEventListener('keydown', onStageKeydown);

  /* ---------------- Start ---------------- */

  updateHud();
  showIdleStage();
  setStatus('Pick a hero, a background and a falling thing. Then press Play!', '');
  evaluate({ initial: true });

  return {
    destroy() {
      if (destroyed) return;
      destroyed = true;
      runToken += 1;
      running = false;
      if (activeRaf) window.cancelAnimationFrame(activeRaf);
      activeRaf = 0;
      clearItems();
      root.removeEventListener('click', onClick);
      stageEl.removeEventListener('pointerdown', onPointerDown);
      stageEl.removeEventListener('pointermove', onPointerMove);
      stageEl.removeEventListener('pointerup', onPointerEnd);
      stageEl.removeEventListener('pointercancel', onPointerEnd);
      stageEl.removeEventListener('keydown', onStageKeydown);
      root.remove();
    },
    getInfo() {
      return computeInfo();
    },
    play() {
      startRun();
    },
    reset() {
      resetRun();
    },
  };
}

export const GameMaker = {
  mount,
  storageKey: GAMEMAKER_STORAGE_KEY,
};
