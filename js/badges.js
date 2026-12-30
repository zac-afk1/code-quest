/**
 * Code Quest — Badge Shelf page (badges.html).
 * Owns: reading each kid's progress from the main save and the other store
 * keys, showing earned and locked badges, the kid picker, the "x of y badges"
 * bar, and a small party for badges earned since the last visit.
 *
 * Reads:  codeQuest.save.v1 (through State), codeQuest.drill.v1,
 *         codeQuest.arcade.v1.
 * Writes: codeQuest.badges.v1 (its own "seen" marker, so the party only shows
 *         once) and the session key codeQuest.activeProfile for the picker.
 * Badges are always worked out from progress, so a missing or broken marker
 * key never hides or changes a badge.
 */

import { CONFIG } from './config.js';
import { State } from './state.js';
import { LESSONS, WORLDS } from './lessons.js';
import { Art } from './art.js';
import { Character } from './character.js';
import { Celebrate } from './celebrate.js';
import { UI } from './ui.js';
import { BADGES, badgeArt, evaluateBadges } from './badges-list.js';

const { escapeHTML, escapeAttr } = UI;

const BADGE_KEY = 'codeQuest.badges.v1';
const ARCADE_KEY = 'codeQuest.arcade.v1';
const DRILL_KEY = 'codeQuest.drill.v1';
const PREVIEW_IDS = ['first-quest', 'loopy', 'lightning-round'];

let root = null;
let players = [];
let activeId = null;

/* ---------------- Storage helpers (never throw) ---------------- */

function readStore(key) {
  try {
    const text = window.localStorage.getItem(key);
    if (!text) return null;
    const value = JSON.parse(text);
    return value && typeof value === 'object' ? value : null;
  } catch (error) {
    return null;
  }
}

/** Find one player's bucket in a store (players / profiles / top-level). */
function playerBucket(store, profileId) {
  if (!store) return null;
  for (const group of [store.players, store.profiles, store]) {
    if (group && typeof group === 'object' && group[profileId] && typeof group[profileId] === 'object') {
      return group[profileId];
    }
  }
  return null;
}

/** Best Lightning Round score (0 to 8) from codeQuest.drill.v1. */
function readDrillBest(profileId) {
  const bucket = playerBucket(readStore(DRILL_KEY), profileId);
  const best = bucket && bucket.best && typeof bucket.best === 'object' ? bucket.best : null;
  if (!best) return 0;
  let top = 0;
  for (const value of Object.values(best)) {
    const score = Number(value);
    if (Number.isFinite(score) && score > top) top = score;
  }
  return Math.floor(top);
}

/** Best score across all arcade games from codeQuest.arcade.v1. */
function readArcadeBest(profileId) {
  const bucket = playerBucket(readStore(ARCADE_KEY), profileId);
  if (!bucket) return 0;
  let top = 0;
  for (const record of Object.values(bucket)) {
    const value = record && typeof record === 'object' ? (record.best ?? record.score ?? 0) : record;
    const score = Number(value);
    if (Number.isFinite(score) && score > top) top = score;
  }
  return Math.floor(top);
}

function hasStoredSave() {
  try {
    const text = window.localStorage.getItem(CONFIG.SAVE_KEY);
    if (!text) return false;
    const value = JSON.parse(text);
    return Boolean(value) && typeof value === 'object';
  } catch (error) {
    return false;
  }
}

/* ---------------- Own "seen" marker (for the party only) ---------------- */

function readBadgeStore() {
  const store = readStore(BADGE_KEY);
  const seen = {};
  if (store && store.seen && typeof store.seen === 'object') {
    for (const [id, list] of Object.entries(store.seen)) {
      if (typeof id !== 'string' || id.length > 64 || !Array.isArray(list)) continue;
      seen[id] = list.filter((item) => typeof item === 'string' && item.length <= 40).slice(0, 64);
    }
  }
  return { version: 1, seen };
}

function writeBadgeStore(store) {
  store.version = 1;
  store.updatedAt = new Date().toISOString();
  try {
    window.localStorage.setItem(BADGE_KEY, JSON.stringify(store));
  } catch (error) {
    // The marker is optional: the shelf still works without it.
  }
}

/**
 * Compare earned badges with what this child has already seen.
 * Returns the ids that are new since the last visit. The very first visit
 * (no entry yet) quietly makes a baseline and celebrates nothing.
 */
function syncNewBadges(profileId, earnedIds) {
  const store = readBadgeStore();
  const previous = store.seen[profileId];
  const baseline = !Array.isArray(previous);
  const known = new Set(baseline ? [] : previous);
  const fresh = baseline ? [] : earnedIds.filter((id) => !known.has(id));
  store.seen[profileId] = earnedIds.slice();
  writeBadgeStore(store);
  return fresh;
}

/* ---------------- Session helpers ---------------- */

function readActiveId() {
  try {
    return window.sessionStorage.getItem(CONFIG.ACTIVE_PROFILE_KEY);
  } catch (error) {
    return null;
  }
}

function writeActiveId(id) {
  try {
    window.sessionStorage.setItem(CONFIG.ACTIVE_PROFILE_KEY, id);
  } catch (error) {
    // Session storage can be blocked; the page still works until it closes.
  }
}

/* ---------------- Progress for one child ---------------- */

function buildContext(profileId) {
  const save = State.getSave();
  const profile = (save.profiles && save.profiles[profileId]) || { lessons: {}, playgrounds: {} };
  const records = profile.lessons && typeof profile.lessons === 'object' ? profile.lessons : {};

  const completedIn = (lessonId) => Boolean(records[lessonId] && records[lessonId].completed === true);
  const anyCompleted = Object.values(records).some((record) => record && record.completed === true);

  let stars = 0;
  for (const lesson of LESSONS) {
    const record = records[lesson.id];
    if (record && record.completed === true) {
      stars += Math.max(0, Math.floor(Number(record.stars) || 0));
    }
  }

  return {
    lessons: LESSONS,
    worlds: WORLDS,
    completedIn,
    anyCompleted,
    stars,
    drillBest: readDrillBest(profileId),
    arcadeBest: readArcadeBest(profileId),
  };
}

function earnedIdsFor(profileId) {
  return evaluateBadges(buildContext(profileId)).filter((row) => row.earned).map((row) => row.id);
}

/* ---------------- Markup helpers ---------------- */

function topbarHTML() {
  return `<header class="badges-topbar">
    <a class="btn btn--ghost btn--small badges-back" href="index.html">${Art.icon('chevron-left')}<span>Back</span></a>
    <span class="eyebrow">${Art.icon('star')}<span>Code Quest</span></span>
  </header>`;
}

function kidButtonHTML(player, active) {
  return `<button type="button" class="kid-btn kid-btn--${escapeAttr(player.color)}" data-kid="${escapeAttr(player.id)}" aria-pressed="${active ? 'true' : 'false'}">
    <span class="kid-btn__avatar" aria-hidden="true">${Character.svg(player.look)}</span>
    <span class="kid-btn__name">${escapeHTML(player.name)}</span>
  </button>`;
}

function cheerLine(earned, total, name) {
  if (earned === 0) return 'Finish a quest to earn your first badge!';
  if (earned >= total) return `You filled the whole shelf, ${name}!`;
  if (earned === total - 1) return 'One badge to go!';
  if (earned >= 10) return 'Wow! So many badges!';
  if (earned >= 5) return 'You are on a roll!';
  return 'Great start! Keep going!';
}

function cardHTML(row, isNew) {
  const { badge, earned } = row;
  const palette = badge.palette || {};
  const line = earned
    ? `<p class="badge-card__note">${escapeHTML(row.cheer)}</p>`
    : `<p class="badge-card__how">${escapeHTML(row.how)}</p>`;
  const meter = row.meter ? `<p class="badge-card__meter">${escapeHTML(row.meter)}</p>` : '';
  return `<li class="badge-card ${earned ? 'badge-card--earned' : 'badge-card--locked'}${isNew ? ' is-new' : ''}" style="--b-bg:${palette.bg || '#fff8e4'};--b-accent:${palette.accent || '#ffb02e'};">
    <span class="sr-only">${earned ? 'Earned:' : 'Locked:'}</span>
    <div class="badge-card__top">
      <span class="badge-card__art">${badgeArt(badge)}</span>
      ${earned
        ? `<span class="badge-card__seal" aria-hidden="true">${Art.icon('check')}</span>`
        : `<span class="badge-card__lock" aria-hidden="true">${Art.icon('lock')}</span>`}
      ${isNew ? '<span class="badge-card__new">New!</span>' : ''}
    </div>
    <h3 class="badge-card__name">${escapeHTML(badge.name)}</h3>
    ${line}
    ${meter}
  </li>`;
}

function partyHTML(freshRows, name) {
  if (!freshRows.length) return '';
  const names = freshRows.map((row) => row.badge.name);
  const title = freshRows.length === 1 ? `You earned ${names[0]}!` : `You earned ${freshRows.length} new badges!`;
  const text = freshRows.length === 1
    ? 'A new badge is on your shelf. Great job!'
    : freshRows.length === 2
      ? `${names[0]} and ${names[1]} are on your shelf.`
      : `Great job, ${name}! They are all on your shelf.`;
  const arts = freshRows.slice(0, 4).map((row) => `<span class="badges-party__art">${badgeArt(row.badge)}</span>`).join('');
  return `<section class="badges-party" role="status" aria-labelledby="party-title">
    <div class="badges-party__arts" aria-hidden="true">${arts}</div>
    <div class="badges-party__copy">
      <p class="badges-party__kicker">${freshRows.length === 1 ? 'New badge!' : `${freshRows.length} new badges!`}</p>
      <h2 class="badges-party__title" id="party-title">${escapeHTML(title)}</h2>
      <p class="badges-party__text">${escapeHTML(text)}</p>
    </div>
  </section>`;
}

/* ---------------- Screens ---------------- */

function renderEmpty(kind) {
  const noPlayers = kind === 'no-players';
  const preview = PREVIEW_IDS
    .map((id) => BADGES.find((badge) => badge.id === id))
    .filter(Boolean)
    .map((badge) => badgeArt(badge))
    .join('');

  root.innerHTML = `<section class="badges-view">
    ${topbarHTML()}
    <main id="main" class="badges-main" tabindex="-1">
      <header class="badges-head">
        <div class="badges-head__text">
          <h1 class="badges-title">Badge Shelf</h1>
          <p class="badges-sub">Earn badges for what you do in Code Quest.</p>
        </div>
      </header>
      <section class="badges-empty" aria-labelledby="empty-title">
        <div class="badges-empty__mascot" aria-hidden="true">${Art.mascot({ wave: true })}</div>
        <div class="badges-empty__shelf" aria-hidden="true">${preview}</div>
        <h2 class="badges-empty__title" id="empty-title">${noPlayers ? 'No players yet!' : 'No badges yet!'}</h2>
        <p class="badges-empty__text">${noPlayers
          ? 'Make a character on the home screen. Then finish a quest to start a badge shelf.'
          : 'Make a character on the home screen and finish one quest. Your first badge will land right here!'}</p>
        <a class="btn btn--primary badges-empty__go" href="index.html">${Art.icon('play')}<span>Go to Code Quest</span></a>
      </section>
    </main>
  </section>`;

  window.scrollTo(0, 0);
  const main = root.querySelector('#main');
  if (main) {
    try { main.focus({ preventScroll: true }); } catch (error) { /* ignore */ }
  }
}

function renderShelf({ fresh = [], scrollTop = false, confetti = false } = {}) {
  const player = players.find((item) => item.id === activeId) || players[0];
  if (!player) return;
  activeId = player.id;

  const results = evaluateBadges(buildContext(player.id));
  const freshSet = new Set(fresh);
  const total = results.length;
  const earnedCount = results.filter((row) => row.earned).length;
  const percent = total ? Math.round((earnedCount / total) * 100) : 0;
  const freshRows = results.filter((row) => freshSet.has(row.id));
  const kids = players.map((item) => kidButtonHTML(item, item.id === player.id)).join('');
  const cards = results.map((row) => cardHTML(row, freshSet.has(row.id))).join('');

  root.innerHTML = `<section class="badges-view">
    ${topbarHTML()}
    <main id="main" class="badges-main" tabindex="-1">
      <header class="badges-head">
        <div class="badges-head__text">
          <h1 class="badges-title">Badge Shelf</h1>
          <p class="badges-sub">Earn badges for what you do in Code Quest.</p>
        </div>
        <div class="badges-head__buddy" aria-hidden="true">${Character.svg(player.look)}</div>
      </header>

      <section class="badges-board" aria-label="Choose a player">
        <div class="badges-pick">
          <p class="badges-pick__label" id="badges-pick-label">Who is looking?</p>
          <div class="badges-kids" role="group" aria-labelledby="badges-pick-label">${kids}</div>
        </div>
        <div class="badges-progress">
          <div class="badges-progress__row">
            <p class="badges-count"><strong>${earnedCount}</strong> of ${total} badges</p>
            <span class="badges-cheer">${escapeHTML(cheerLine(earnedCount, total, player.name))}</span>
          </div>
          <div class="progress-bar badges-bar" role="progressbar" aria-label="${escapeAttr(player.name)}’s badges" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${earnedCount}" aria-valuetext="${earnedCount} of ${total} badges">
            <span style="width:${percent}%"></span>
          </div>
        </div>
      </section>

      ${partyHTML(freshRows, player.name)}

      <section class="badges-shelf" aria-labelledby="shelf-title">
        <h2 class="sr-only" id="shelf-title">${escapeAttr(player.name)}’s badges</h2>
        <ul class="badges-grid">${cards}</ul>
      </section>
    </main>
  </section>`;

  if (scrollTop) window.scrollTo(0, 0);
  if (confetti) window.setTimeout(() => Celebrate.confetti({ count: 48 }), 320);
}

/* ---------------- Events & boot ---------------- */

function handleClick(event) {
  const button = event.target.closest('[data-kid]');
  if (!button) return;
  const id = button.dataset.kid;
  if (!id || id === activeId || !players.some((item) => item.id === id)) return;

  activeId = id;
  writeActiveId(id);
  const fresh = syncNewBadges(id, earnedIdsFor(id));
  renderShelf({ fresh, scrollTop: fresh.length > 0, confetti: fresh.length > 0 });

  const nextButton = root.querySelector(`[data-kid="${id}"]`);
  if (nextButton) {
    try { nextButton.focus({ preventScroll: true }); } catch (error) { /* ignore */ }
  }
}

function init() {
  root = document.getElementById('badges-app');
  if (!root) return;

  State.load();

  if (!hasStoredSave()) {
    renderEmpty('no-save');
    return;
  }

  players = State.getProfiles();
  if (!players.length) {
    renderEmpty('no-players');
    return;
  }

  const remembered = readActiveId();
  activeId = players.some((item) => item.id === remembered) ? remembered : players[0].id;
  writeActiveId(activeId);

  const fresh = syncNewBadges(activeId, earnedIdsFor(activeId));
  renderShelf({ fresh, confetti: fresh.length > 0 });

  root.addEventListener('click', handleClick);

  window.addEventListener('pageshow', (event) => {
    if (!event.persisted) return;
    State.reload();
    players = State.getProfiles();
    if (!players.length) {
      renderEmpty('no-players');
      return;
    }
    if (!players.some((item) => item.id === activeId)) activeId = players[0].id;
    renderShelf();
  });
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
