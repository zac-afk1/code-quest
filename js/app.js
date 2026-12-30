/**
 * Code Quest — app shell for index.html.
 * Owns: home screen, profile picking, quest map, coming-soon dialog,
 * hash routing (#/home, #/map, #/lesson/<id>), and starting the lesson engine.
 */

import { AVATARS, CONFIG, PROFILE_COLORS, sanitizeName } from './config.js';
import { State } from './state.js';
import {
  LESSONS,
  WORLDS,
  getLesson,
  getLessonIds,
  getLessonMaxStars,
  getLessonNumber,
  getTotalStars,
  getWorld,
  getWorldsWithLessons,
} from './lessons.js';
import { Art } from './art.js';
import { Sound } from './audio.js';
import { Speech } from './speech.js';
import { UI } from './ui.js';
import { LessonEngine } from './lesson-engine.js';
import { Arcade } from './arcade.js';

const { escapeHTML, escapeAttr } = UI;

let appEl = null;
let currentView = 'home';
let currentEngine = null;
let currentArcade = null;
let arcadeReturn = '#/home';
let activeProfileId = null;
let resizeTimer = 0;
let sheetEl = null;
let sheetState = null;
let sheetKeyHandler = null;
let sheetReturnFocus = null;

/* ---------------- Session helpers ---------------- */

function readSession(key) {
  try { return window.sessionStorage.getItem(key); } catch (error) { return null; }
}

function writeSession(key, value) {
  try {
    if (value === null || value === undefined) window.sessionStorage.removeItem(key);
    else window.sessionStorage.setItem(key, value);
  } catch (error) {
    // Session storage can be blocked; the in-memory value still works.
  }
}

/* ---------------- Routing ---------------- */

function parseRoute() {
  const raw = window.location.hash.replace(/^#\/?/, '').replace(/\/$/, '');
  if (raw === '' || raw === 'home') return { name: 'home', needsHomeFix: raw !== 'home' };
  if (raw === 'map') return { name: 'map' };
  if (raw === 'arcade') return { name: 'arcade' };
  const match = raw.match(/^lesson\/([a-zA-Z0-9_-]+)$/);
  if (match) return { name: 'lesson', lessonId: match[1] };
  return { name: 'home', needsHomeFix: true };
}

function replaceRoute(hash) {
  try {
    window.history.replaceState(null, '', hash);
  } catch (error) {
    window.location.hash = hash;
  }
}

function navigate(hash) {
  if (window.location.hash === hash) {
    renderRoute();
    return;
  }
  window.location.hash = hash;
}

function cleanupView() {
  closeProfileSheet({ restoreFocus: false });
  if (currentEngine) {
    currentEngine.destroy();
    currentEngine = null;
  }
  if (currentArcade) {
    currentArcade.destroy();
    currentArcade = null;
  }
  UI.closeModal(null);
  Speech.stop();
}

/* ---------------- Arcade ---------------- */

function arcadeBannerHTML(extraClass = '') {
  return `<a class="arcade-banner ${extraClass}" href="#/arcade" data-action="open-arcade" aria-label="Bit’s Arcade: play 5 quick coding games">
    <span class="arcade-banner__icon" aria-hidden="true">${Art.icon('gamepad')}</span>
    <span class="arcade-banner__text">
      <span class="arcade-banner__title">Bit’s Arcade</span>
      <span class="arcade-banner__sub">5 quick coding games. Tap to play!</span>
    </span>
    <span class="arcade-banner__go" aria-hidden="true">${Art.icon('play')}</span>
  </a>`;
}

function lightningBannerHTML() {
  return `<a class="arcade-banner lightning-banner" href="drill.html" aria-label="Lightning Round: quick quiz. Tap to play!">
    <span class="arcade-banner__icon" aria-hidden="true">${Art.icon('bolt')}</span>
    <span class="arcade-banner__text">
      <span class="arcade-banner__title">Lightning Round</span>
      <span class="arcade-banner__sub">Quick quiz. Tap to play!</span>
    </span>
    <span class="arcade-banner__go" aria-hidden="true">${Art.icon('play')}</span>
  </a>`;
}

function badgesBannerHTML() {
  return `<a class="arcade-banner badges-banner" href="badges.html" aria-label="Badge Shelf: see the badges you earned. Tap to look!">
    <span class="arcade-banner__icon" aria-hidden="true">${Art.icon('star')}</span>
    <span class="arcade-banner__text">
      <span class="arcade-banner__title">Badge Shelf</span>
      <span class="arcade-banner__sub">Collect badges as you code!</span>
    </span>
    <span class="arcade-banner__go" aria-hidden="true">${Art.icon('play')}</span>
  </a>`;
}

function builderBannerHTML() {
  return `<a class="arcade-banner builder-banner" href="builder.html" aria-label="Challenge Builder: make your own puzzle and play it. Tap to build!">
    <span class="arcade-banner__icon" aria-hidden="true">${Art.icon('box')}</span>
    <span class="arcade-banner__text">
      <span class="arcade-banner__title">Challenge Builder</span>
      <span class="arcade-banner__sub">Make your own puzzle!</span>
    </span>
    <span class="arcade-banner__go" aria-hidden="true">${Art.icon('play')}</span>
  </a>`;
}

function renderArcade() {
  currentView = 'arcade';
  const profile = State.getProfile(activeProfileId || '');
  const goMap = arcadeReturn === '#/map' && Boolean(profile);
  currentArcade = Arcade.mount(appEl, {
    profileId: profile ? profile.id : null,
    exitLabel: goMap ? 'Back to the quest map' : 'Back to home',
    onExit: () => navigate(goMap ? '#/map' : '#/home'),
  });
}

/* ---------------- Home ---------------- */

function profileCardHTML(profile, summary, isLast) {
  const profileId = escapeAttr(profile.id);
  const name = escapeAttr(profile.name);
  return `<div class="profile-row">
    <button type="button" class="profile-card profile-card--${escapeAttr(profile.color)}" data-action="pick-profile" data-profile="${profileId}"
      aria-label="Play as ${name}. ${escapeAttr(profile.tagline)}. ${summary.completed} of ${summary.total} quests done, ${summary.stars} stars.">
      <span class="profile-avatar">${Art.avatar(profile.avatar)}</span>
      <span class="profile-info">
        <span class="profile-name-row">
          <span class="profile-name">${escapeHTML(profile.name)}</span>
          ${isLast ? '<span class="profile-last">Last played</span>' : ''}
        </span>
        <span class="profile-tag">${escapeHTML(profile.tagline)}</span>
        <span class="profile-stats">
          <span class="profile-star-pill">${Art.icon('star')}<span>${summary.stars}</span></span>
          <span class="profile-quests">${summary.completed} of ${summary.total} quests</span>
        </span>
      </span>
      <span class="profile-go" aria-hidden="true">${Art.icon('arrow-right')}</span>
    </button>
    <button type="button" class="profile-edit" data-action="edit-profile" data-profile="${profileId}" aria-label="Change ${name}’s name or buddy">${Art.icon('pencil')}</button>
  </div>`;
}

function addProfileCardHTML() {
  return `<button type="button" class="profile-add" data-action="add-profile" aria-label="Add a player. Make a new player with your own name and buddy.">
    <span class="profile-add-plus" aria-hidden="true">${Art.icon('plus')}</span>
    <span class="profile-add-info">
      <span class="profile-add-title">Add a player</span>
      <span class="profile-add-sub">Pick your name and your buddy</span>
    </span>
  </button>`;
}

function renderHome() {
  currentView = 'home';
  const lessonIds = getLessonIds();
  const cards = State.getProfiles().map((profile) => {
    const summary = State.getSummary(profile.id, lessonIds);
    return profileCardHTML(profile, summary, activeProfileId === profile.id);
  }).join('') + addProfileCardHTML();

  appEl.innerHTML = `<section class="view home-view">
    ${Art.homeBackdrop()}
    <header class="home-topbar">
      <span class="top-pill">${Art.icon('sparkles')}<span>Ages 6–10</span></span>
      <a class="grownup-link" href="grownups.html" aria-label="Grown-ups: settings and progress">${Art.icon('lock')}<span>Grown-ups</span></a>
    </header>
    <main class="home-main" id="main" tabindex="-1">
      <div class="home-logo">
        <span class="logo-spark logo-spark--one" aria-hidden="true">${Art.icon('star')}</span>
        <span class="logo-spark logo-spark--two" aria-hidden="true">${Art.icon('star')}</span>
        <h1 class="logo" aria-label="Code Quest"><span class="logo__code">Code</span><span class="logo__quest">Quest</span></h1>
        <p class="tagline">Learn to code. Go on a quest!</p>
      </div>
      <div class="home-hero">
        <div class="hero-mascot">${Art.mascot()}</div>
        <div class="hero-bubble">
          <span class="hero-bubble__hi">Hi, I’m Bit!</span>
          <span class="hero-bubble__text">Pick your name and let’s start coding.</span>
        </div>
      </div>
      ${arcadeBannerHTML('arcade-banner--home')}
      ${lightningBannerHTML()}
      ${badgesBannerHTML()}
      ${builderBannerHTML()}
      <section class="profiles" aria-labelledby="profiles-title">
        <h2 class="profiles-title" id="profiles-title">Who’s coding today?</h2>
        <div class="profile-list">${cards}</div>
      </section>
    </main>
  </section>`;
  window.scrollTo(0, 0);
}

/* ---------------- Add / change player sheet ---------------- */

const SHEET_FOCUSABLE = 'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function avatarOptionsHTML(selected) {
  return AVATARS.map((avatar) => `<button type="button" class="avatar-option" data-sheet-avatar="${escapeAttr(avatar.id)}" aria-pressed="${avatar.id === selected ? 'true' : 'false'}" aria-label="${escapeAttr(avatar.label)}">
      ${Art.avatar(avatar.id)}
      <span class="avatar-option-check" aria-hidden="true">${Art.icon('check')}</span>
    </button>`).join('');
}

function colorOptionsHTML(selected) {
  return PROFILE_COLORS.map((color) => `<button type="button" class="color-option color-option--${escapeAttr(color.id)}" data-sheet-color="${escapeAttr(color.id)}" aria-pressed="${color.id === selected ? 'true' : 'false'}" aria-label="${escapeAttr(color.label)}">
      <span class="color-option-check" aria-hidden="true">${Art.icon('check')}</span>
    </button>`).join('');
}

function updateSheetPreview() {
  if (!sheetEl || !sheetState) return;
  const preview = sheetEl.querySelector('[data-sheet-preview]');
  if (preview) preview.innerHTML = Art.avatar(sheetState.avatar);
  const bubble = sheetEl.querySelector('[data-sheet-bubble]');
  if (bubble) {
    const name = sanitizeName(sheetState.name);
    bubble.textContent = name ? `Hi, I’m ${name}!` : 'Hi! Pick your buddy.';
  }
  const stage = sheetEl.querySelector('[data-sheet-stage]');
  if (stage) stage.className = `sheet-stage sheet-stage--${sheetState.color}`;
  sheetEl.querySelectorAll('[data-sheet-avatar]').forEach((button) => {
    button.setAttribute('aria-pressed', button.dataset.sheetAvatar === sheetState.avatar ? 'true' : 'false');
  });
  sheetEl.querySelectorAll('[data-sheet-color]').forEach((button) => {
    button.setAttribute('aria-pressed', button.dataset.sheetColor === sheetState.color ? 'true' : 'false');
  });
}

function closeProfileSheet({ restoreFocus = true } = {}) {
  if (!sheetEl) return;
  const el = sheetEl;
  const opener = sheetReturnFocus;
  sheetEl = null;
  sheetState = null;
  sheetReturnFocus = null;
  if (sheetKeyHandler) {
    document.removeEventListener('keydown', sheetKeyHandler, true);
    sheetKeyHandler = null;
  }
  document.body.classList.remove('has-sheet');
  el.classList.remove('is-open');
  window.setTimeout(() => el.remove(), 220);
  if (restoreFocus && opener && typeof opener.focus === 'function' && document.contains(opener)) {
    try { opener.focus({ preventScroll: true }); } catch (error) { /* ignore */ }
  }
}

function openProfileSheet(mode, profile = null) {
  closeProfileSheet({ restoreFocus: false });
  const editing = mode === 'edit' && Boolean(profile);
  sheetReturnFocus = document.activeElement;
  sheetState = {
    mode: editing ? 'edit' : 'add',
    id: editing ? profile.id : null,
    name: editing ? profile.name : '',
    avatar: editing ? profile.avatar : 'cat',
    color: editing ? profile.color : 'purple',
  };

  const backdrop = document.createElement('div');
  backdrop.className = 'sheet-backdrop';
  backdrop.innerHTML = `<section class="profile-sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title" tabindex="-1">
    <header class="sheet-head">
      <div>
        <p class="sheet-kicker">${editing ? 'Change player' : 'New player'}</p>
        <h2 class="sheet-title" id="sheet-title">${editing ? 'Change your player' : 'Make your player'}</h2>
      </div>
      <button type="button" class="icon-btn sheet-close" data-sheet-action="close" aria-label="Close">${Art.icon('x')}</button>
    </header>
    <form class="sheet-form" data-sheet-form novalidate>
      <div class="sheet-stage sheet-stage--${escapeAttr(sheetState.color)}" data-sheet-stage>
        <span class="sheet-preview-avatar" data-sheet-preview aria-hidden="true">${Art.avatar(sheetState.avatar)}</span>
        <span class="sheet-bubble" data-sheet-bubble>Hi! Pick your buddy.</span>
      </div>
      <label class="sheet-label" for="sheet-name">Your name</label>
      <input class="sheet-name-input" id="sheet-name" name="name" type="text" maxlength="${CONFIG.MAX_NAME_LENGTH}" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" placeholder="Type your name" value="${escapeAttr(sheetState.name)}" aria-describedby="sheet-name-hint sheet-error">
      <p class="sheet-hint" id="sheet-name-hint">Up to ${CONFIG.MAX_NAME_LENGTH} letters.</p>
      <p class="sheet-label" id="sheet-avatar-label">Pick your buddy</p>
      <div class="avatar-picker" role="group" aria-labelledby="sheet-avatar-label">${avatarOptionsHTML(sheetState.avatar)}</div>
      <p class="sheet-label" id="sheet-color-label">Pick your colour</p>
      <div class="color-picker" role="group" aria-labelledby="sheet-color-label">${colorOptionsHTML(sheetState.color)}</div>
      <p class="sheet-error" id="sheet-error" data-sheet-error role="alert"></p>
      <div class="sheet-actions">
        <button type="button" class="btn btn--ghost sheet-cancel" data-sheet-action="close">Cancel</button>
        <button type="submit" class="btn btn--primary sheet-save">${Art.icon('check')}<span>Save</span></button>
      </div>
    </form>
  </section>`;

  backdrop.addEventListener('click', handleSheetClick);
  backdrop.addEventListener('input', handleSheetInput);
  backdrop.addEventListener('submit', handleSheetSubmit);
  sheetKeyHandler = (event) => {
    if (!sheetEl) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      closeProfileSheet();
      return;
    }
    if (event.key !== 'Tab') return;
    const card = sheetEl.querySelector('.profile-sheet');
    const focusable = Array.from(card.querySelectorAll(SHEET_FOCUSABLE)).filter((item) => item.offsetParent !== null);
    if (!focusable.length) {
      event.preventDefault();
      card.focus();
      return;
    }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const current = document.activeElement;
    if (event.shiftKey && (current === first || !card.contains(current))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (current === last || !card.contains(current))) {
      event.preventDefault();
      first.focus();
    }
  };
  document.addEventListener('keydown', sheetKeyHandler, true);
  document.body.appendChild(backdrop);
  document.body.classList.add('has-sheet');
  sheetEl = backdrop;
  updateSheetPreview();
  window.requestAnimationFrame(() => {
    if (!sheetEl) return;
    backdrop.classList.add('is-open');
    const input = backdrop.querySelector('#sheet-name');
    if (input) {
      try { input.focus({ preventScroll: true }); } catch (error) { /* ignore */ }
      if (editing) {
        try { input.select(); } catch (error) { /* ignore */ }
      }
    }
  });
}

function handleSheetClick(event) {
  if (!sheetEl || !sheetState) return;
  if (event.target === sheetEl) {
    closeProfileSheet();
    return;
  }
  if (event.target.closest('[data-sheet-action="close"]')) {
    Sound.play('click');
    closeProfileSheet();
    return;
  }
  const avatarButton = event.target.closest('[data-sheet-avatar]');
  if (avatarButton) {
    sheetState.avatar = avatarButton.dataset.sheetAvatar;
    Sound.play('click');
    updateSheetPreview();
    return;
  }
  const colorButton = event.target.closest('[data-sheet-color]');
  if (colorButton) {
    sheetState.color = colorButton.dataset.sheetColor;
    Sound.play('click');
    updateSheetPreview();
  }
}

function handleSheetInput(event) {
  if (!sheetEl || !sheetState || !event.target || event.target.id !== 'sheet-name') return;
  const input = event.target;
  const short = Array.from(input.value).slice(0, CONFIG.MAX_NAME_LENGTH).join('');
  if (input.value !== short) input.value = short;
  sheetState.name = input.value;
  const errorEl = sheetEl.querySelector('[data-sheet-error]');
  if (errorEl) errorEl.textContent = '';
  input.removeAttribute('aria-invalid');
  updateSheetPreview();
}

function handleSheetSubmit(event) {
  if (!sheetEl || !sheetState) return;
  const form = event.target.closest('[data-sheet-form]');
  if (!form) return;
  event.preventDefault();
  const input = form.querySelector('#sheet-name');
  const errorEl = form.querySelector('[data-sheet-error]');
  const name = sanitizeName(input.value);

  if (!name) {
    errorEl.textContent = 'Type a name first.';
    input.setAttribute('aria-invalid', 'true');
    input.focus();
    return;
  }
  if (input.value !== name) input.value = name;

  const editing = sheetState.mode === 'edit';
  const payload = { name, avatar: sheetState.avatar, color: sheetState.color };
  const saved = editing ? State.updateProfile(sheetState.id, payload) : State.addProfile(payload);
  if (!saved) {
    errorEl.textContent = 'That name did not work. Try another one.';
    input.focus();
    return;
  }

  closeProfileSheet({ restoreFocus: false });
  Sound.unlock();
  Sound.play('pop');
  if (currentView === 'home') renderHome();
  UI.toast(editing ? `${saved.name} is saved.` : `${saved.name} is ready to play!`);
}

/* ---------------- Map ---------------- */

function worldHTML(world, profileId) {
  const stops = world.lessons.map((lesson, index) => stopHTML(lesson, index, profileId)).join('');
  return `<section class="world-card world-card--${world.theme}" aria-labelledby="world-${world.id}-title">
    <header class="world-head">
      <span class="world-icon" aria-hidden="true">${Art.icon(world.icon)}</span>
      <div class="world-head-text">
        <p class="world-kicker">World ${world.number}</p>
        <h2 class="world-title" id="world-${world.id}-title">${escapeHTML(world.title)}</h2>
        <p class="world-tagline">${escapeHTML(world.tagline)}</p>
      </div>
    </header>
    <div class="trail">
      <svg class="trail-svg" aria-hidden="true" focusable="false"></svg>
      ${stops}
    </div>
  </section>`;
}

function stopHTML(lesson, index, profileId) {
  const number = getLessonNumber(lesson.id);
  const side = index % 2 === 0 ? 'left' : 'right';
  const maxStars = getLessonMaxStars(lesson);

  if (lesson.status === 'available') {
    const progress = State.getLessonProgress(profileId, lesson.id);
    const done = Boolean(progress.completed);
    const stars = progress.stars || 0;
    const label = done
      ? `${lesson.title}. Done. ${stars} of ${maxStars} stars. Play again.`
      : `${lesson.title}. Ready to play.`;
    return `<button type="button" class="stop stop--${side} ${done ? 'stop--done' : 'stop--ready'}" data-action="open-lesson" data-lesson="${escapeAttr(lesson.id)}" aria-label="${escapeAttr(label)}">
      <span class="stop-node" aria-hidden="true">${Art.icon(done ? 'check' : lesson.icon)}</span>
      <span class="stop-card">
        <span class="stop-kicker">Quest ${number} · ${done ? 'Complete' : 'Ready'}</span>
        <span class="stop-title">${escapeHTML(lesson.title)}</span>
        <span class="stop-blurb">${escapeHTML(lesson.blurb)}</span>
        <span class="stop-foot">
          ${done
            ? `<span class="stop-stars">${UI.starsHTML(stars, maxStars)}<span class="stop-replay">Play again</span></span>`
            : `<span class="stop-cta"><span>Start quest</span>${Art.icon('arrow-right')}</span>`}
        </span>
      </span>
    </button>`;
  }

  return `<button type="button" class="stop stop--${side} stop--soon" data-action="open-lesson" data-lesson="${escapeAttr(lesson.id)}" aria-label="${escapeAttr(`${lesson.title}. Coming soon.`)}">
    <span class="stop-node" aria-hidden="true">${Art.icon('lock')}</span>
    <span class="stop-card">
      <span class="stop-kicker">Quest ${number} · Coming soon</span>
      <span class="stop-title">${escapeHTML(lesson.title)}</span>
      <span class="stop-blurb">${escapeHTML(lesson.blurb)}</span>
      <span class="stop-foot"><span class="stop-soon-tag">${Art.icon('lock')}<span>Coming soon</span></span></span>
    </span>
  </button>`;
}

function drawTrails() {
  if (currentView !== 'map' || !appEl) return;
  const trails = appEl.querySelectorAll('.trail');
  trails.forEach((trail) => {
    const svg = trail.querySelector('.trail-svg');
    const nodes = Array.from(trail.querySelectorAll('.stop-node'));
    if (!svg) return;
    const box = trail.getBoundingClientRect();
    if (box.width < 1 || box.height < 1) return;
    svg.setAttribute('viewBox', `0 0 ${box.width.toFixed(1)} ${box.height.toFixed(1)}`);
    if (nodes.length < 2) {
      svg.innerHTML = '';
      return;
    }
    const points = nodes.map((node) => {
      const rect = node.getBoundingClientRect();
      return {
        x: rect.left - box.left + rect.width / 2,
        y: rect.top - box.top + rect.height / 2,
      };
    });
    let path = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
    for (let index = 1; index < points.length; index += 1) {
      const from = points[index - 1];
      const to = points[index];
      const midY = (from.y + to.y) / 2;
      path += ` C ${from.x.toFixed(1)} ${midY.toFixed(1)}, ${to.x.toFixed(1)} ${midY.toFixed(1)}, ${to.x.toFixed(1)} ${to.y.toFixed(1)}`;
    }
    svg.innerHTML = `<path class="trail-path" d="${path}"/>`;
  });
}

function renderMap(profileId) {
  currentView = 'map';
  const profile = State.getProfile(profileId);
  if (!profile) return;
  const lessonIds = getLessonIds();
  const summary = State.getSummary(profileId, lessonIds);
  const worlds = getWorldsWithLessons();
  const percent = summary.total > 0 ? Math.round((summary.completed / summary.total) * 100) : 0;

  appEl.innerHTML = `<section class="view map-view">
    ${Art.mapBackdrop()}
    <header class="map-topbar">
      <button type="button" class="icon-btn map-back" data-action="back-home" aria-label="Back to home">${Art.icon('chevron-left')}</button>
      <button type="button" class="profile-chip" data-action="switch-profile" aria-label="Switch player. Playing as ${escapeAttr(profile.name)}.">
        <span class="profile-chip-avatar">${Art.avatar(profile.avatar)}</span>
        <span class="profile-chip-name">${escapeHTML(profile.name)}</span>
        <span class="profile-chip-switch" aria-hidden="true">${Art.icon('users')}</span>
      </button>
      <a class="icon-btn map-grownup" href="grownups.html" aria-label="Grown-ups: settings and progress">${Art.icon('lock')}</a>
    </header>
    <main class="map-main" id="main" tabindex="-1">
      <div class="map-head">
        <p class="eyebrow">${Art.icon('map')}<span>${escapeHTML(profile.name)}’s quest map</span></p>
        <h1 class="map-title">Your Coding Quest</h1>
        <div class="map-progress-card">
          <div class="map-progress-row">
            <span class="map-progress-text"><strong>${summary.completed}</strong> of ${summary.total} quests done</span>
            <span class="map-star-total" aria-label="${summary.stars} stars earned">${Art.icon('star')}<span>${summary.stars}</span></span>
          </div>
          <div class="progress-bar" role="progressbar" aria-label="Quests completed" aria-valuemin="0" aria-valuemax="${summary.total}" aria-valuenow="${summary.completed}" aria-valuetext="${summary.completed} of ${summary.total} quests done">
            <span style="width:${percent}%"></span>
          </div>
        </div>
      </div>
      ${arcadeBannerHTML('arcade-banner--map')}
      <div class="worlds">${worlds.map((world) => worldHTML(world, profileId)).join('')}</div>
      <div class="map-footer">
        <div class="map-footer-mascot" aria-hidden="true">${Art.mascot()}</div>
        <p><strong>More quests are on the way!</strong><span>Bit is packing new puzzles and a gadget workshop.</span></p>
      </div>
    </main>
  </section>`;

  window.scrollTo(0, 0);
  window.requestAnimationFrame(() => {
    drawTrails();
    window.requestAnimationFrame(drawTrails);
  });
}

function openComingSoon(lesson) {
  const world = getWorld(lesson.worldId);
  UI.openModal({
    kicker: world ? `World ${world.number} · ${world.title}` : 'Coming soon',
    title: lesson.title,
    className: 'modal--soon',
    content: `<div class="soon-art">
        <span class="soon-badge">${Art.icon(lesson.icon)}</span>
        <span class="soon-mascot">${Art.mascot()}</span>
      </div>
      <p class="soon-text">${escapeHTML(lesson.blurb)}</p>
      <p class="soon-note">${Art.icon('wrench')}<span>Bit is still building this quest. Check back soon!</span></p>`,
    actions: [{ label: 'Got it!', value: 'ok', variant: 'primary', icon: 'check' }],
    initialFocus: 'action',
  });
}

/* ---------------- Lesson ---------------- */

function renderLesson(lesson, profileId) {
  currentView = 'lesson';
  currentEngine = LessonEngine.mount(appEl, lesson.id, {
    profileId,
    onExit: () => navigate('#/map'),
  });
}

/* ---------------- Route dispatcher ---------------- */

function renderRoute() {
  cleanupView();
  const route = parseRoute();

  if (route.name === 'lesson') {
    const profile = State.getProfile(activeProfileId || '');
    const lesson = getLesson(route.lessonId);
    if (!profile) {
      replaceRoute('#/home');
      renderHome();
      return;
    }
    if (!lesson || lesson.status !== 'available') {
      replaceRoute('#/map');
      renderMap(profile.id);
      return;
    }
    renderLesson(lesson, profile.id);
    return;
  }

  if (route.name === 'map') {
    const profile = State.getProfile(activeProfileId || '');
    if (!profile) {
      replaceRoute('#/home');
      renderHome();
      return;
    }
    renderMap(profile.id);
    return;
  }

  if (route.name === 'arcade') {
    renderArcade();
    return;
  }

  if (route.needsHomeFix) replaceRoute('#/home');
  renderHome();
}

/* ---------------- Events ---------------- */

function handleAppClick(event) {
  if (currentView === 'lesson') return;
  const target = event.target.closest('[data-action]');
  if (!target || !appEl.contains(target)) return;
  const action = target.dataset.action;

  if (action === 'open-arcade') {
    arcadeReturn = currentView === 'map' ? '#/map' : '#/home';
    Sound.unlock();
    Sound.play('pop');
    return;
  }

  if (action === 'pick-profile') {
    const profile = State.getProfile(target.dataset.profile);
    if (!profile) return;
    activeProfileId = profile.id;
    writeSession(CONFIG.ACTIVE_PROFILE_KEY, profile.id);
    Sound.unlock();
    Sound.play('pop');
    navigate('#/map');
  } else if (action === 'add-profile') {
    Sound.play('click');
    openProfileSheet('add');
  } else if (action === 'edit-profile') {
    const profile = State.getProfile(target.dataset.profile);
    if (!profile) return;
    Sound.play('click');
    openProfileSheet('edit', profile);
  } else if (action === 'back-home' || action === 'switch-profile') {
    Sound.play('click');
    navigate('#/home');
  } else if (action === 'open-lesson') {
    const lesson = getLesson(target.dataset.lesson);
    if (!lesson) return;
    if (lesson.status !== 'available') {
      Sound.play('click');
      openComingSoon(lesson);
      return;
    }
    Sound.unlock();
    Sound.play('pop');
    navigate(`#/lesson/${lesson.id}`);
  }
}

function debounce(fn, delay) {
  return (...args) => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => fn(...args), delay);
  };
}

/* ---------------- Boot ---------------- */

function init() {
  appEl = document.getElementById('app');
  if (!appEl) return;

  State.load();
  const savedProfile = readSession(CONFIG.ACTIVE_PROFILE_KEY);
  activeProfileId = State.getProfile(savedProfile || '') ? savedProfile : null;

  Sound.setEnabled(State.getSettings().soundOn);
  document.addEventListener('pointerdown', () => Sound.unlock(), { once: true, passive: true });

  appEl.addEventListener('click', handleAppClick);
  window.addEventListener('hashchange', renderRoute);
  window.addEventListener('resize', debounce(() => {
    if (currentView === 'map') drawTrails();
  }, 120));
  window.addEventListener('pageshow', (event) => {
    if (!event.persisted) return;
    State.reload();
    activeProfileId = State.getProfile(activeProfileId || '') ? activeProfileId : null;
    Sound.setEnabled(State.getSettings().soundOn);
    renderRoute();
  });

  renderRoute();
}

window.CodeQuest = {
  version: CONFIG.VERSION,
  State,
  Lessons: { WORLDS, LESSONS, getLesson, getWorldsWithLessons, getLessonIds, getTotalStars },
  navigate,
};

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
