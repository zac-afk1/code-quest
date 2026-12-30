/**
 * Code Quest — the character creator sheet (index.html).
 * Owns: the bottom sheet on a phone / dialog on a PC with a live preview,
 * the name box and the four option rows (buddy, body colour, hat, face
 * extra). Saves through State.addProfile or State.updateProfile and hands
 * the saved player back to the app.
 */

import {
  AVATARS,
  CONFIG,
  DEFAULT_LOOK,
  EXTRAS,
  HATS,
  PROFILE_COLORS,
  sanitizeLook,
  sanitizeName,
} from './config.js';
import { State } from './state.js';
import { Art } from './art.js';
import { Character } from './character.js';
import { Sound } from './audio.js';
import { UI } from './ui.js';

const { escapeAttr, escapeHTML } = UI;

const FOCUSABLE = 'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
const START_LOOK = Object.freeze({ creature: 'cat', colour: 'purple', hat: 'none', extra: 'none' });

let sheetEl = null;
let state = null;
let keyHandler = null;
let returnFocus = null;
let onSavedCb = null;

function buddyTilesHTML() {
  return AVATARS.map((item) => `<button type="button" class="creator-opt creator-opt--buddy" data-creator-buddy="${escapeAttr(item.id)}" aria-pressed="${item.id === state.look.creature ? 'true' : 'false'}" aria-label="${escapeAttr(item.label)}">
    <span class="creator-opt__art" aria-hidden="true">${Character.head(item.id)}</span>
    <span class="creator-opt__label">${escapeHTML(item.label)}</span>
  </button>`).join('');
}

function colourTilesHTML() {
  return PROFILE_COLORS.map((item) => `<button type="button" class="color-option color-option--${escapeAttr(item.id)}" data-creator-colour="${escapeAttr(item.id)}" aria-pressed="${item.id === state.look.colour ? 'true' : 'false'}" aria-label="${escapeAttr(item.label)}">
    <span class="color-option-check" aria-hidden="true">${Art.icon('check')}</span>
  </button>`).join('');
}

function optTilesHTML(items, kind) {
  return items.map((item) => `<button type="button" class="creator-opt" data-creator-${kind}="${escapeAttr(item.id)}" aria-pressed="${item.id === state.look[kind] ? 'true' : 'false'}" aria-label="${escapeAttr(item.label)}">
    <span class="creator-opt__art" aria-hidden="true">${Character.svg({ ...state.look, [kind]: item.id })}</span>
    <span class="creator-opt__label">${escapeHTML(item.label)}</span>
    <span class="creator-opt__check" aria-hidden="true">${Art.icon('check')}</span>
  </button>`).join('');
}

function update({ bump = true } = {}) {
  if (!sheetEl || !state) return;
  const look = state.look;

  const preview = sheetEl.querySelector('[data-sheet-preview]');
  if (preview) {
    preview.innerHTML = Character.svg(look);
    if (bump) {
      preview.classList.remove('is-bump');
      void preview.offsetWidth;
      preview.classList.add('is-bump');
    }
  }

  const bubble = sheetEl.querySelector('[data-sheet-bubble]');
  if (bubble) {
    const name = sanitizeName(state.name);
    bubble.textContent = name ? `Hi, I’m ${name}!` : 'Hi! Pick your buddy.';
  }

  const stage = sheetEl.querySelector('[data-sheet-stage]');
  if (stage) {
    PROFILE_COLORS.forEach((item) => {
      stage.classList.toggle(`sheet-stage--${item.id}`, item.id === look.colour);
    });
  }

  sheetEl.querySelectorAll('[data-creator-buddy]').forEach((button) => {
    button.setAttribute('aria-pressed', button.dataset.creatorBuddy === look.creature ? 'true' : 'false');
  });
  sheetEl.querySelectorAll('[data-creator-colour]').forEach((button) => {
    button.setAttribute('aria-pressed', button.dataset.creatorColour === look.colour ? 'true' : 'false');
  });
  /* Hat and extra tiles show the current character wearing that option. */
  sheetEl.querySelectorAll('[data-creator-hat]').forEach((button) => {
    const id = button.dataset.creatorHat;
    button.setAttribute('aria-pressed', id === look.hat ? 'true' : 'false');
    const art = button.querySelector('.creator-opt__art');
    if (art) art.innerHTML = Character.svg({ ...look, hat: id });
  });
  sheetEl.querySelectorAll('[data-creator-extra]').forEach((button) => {
    const id = button.dataset.creatorExtra;
    button.setAttribute('aria-pressed', id === look.extra ? 'true' : 'false');
    const art = button.querySelector('.creator-opt__art');
    if (art) art.innerHTML = Character.svg({ ...look, extra: id });
  });
}

export function closeCreator({ restoreFocus = true } = {}) {
  if (!sheetEl) return;
  const el = sheetEl;
  const opener = returnFocus;
  sheetEl = null;
  state = null;
  returnFocus = null;
  onSavedCb = null;
  if (keyHandler) {
    document.removeEventListener('keydown', keyHandler, true);
    keyHandler = null;
  }
  document.body.classList.remove('has-sheet');
  el.classList.remove('is-open');
  window.setTimeout(() => el.remove(), 220);
  if (restoreFocus && opener && typeof opener.focus === 'function' && document.contains(opener)) {
    try { opener.focus({ preventScroll: true }); } catch (error) { /* ignore */ }
  }
}

export function openCreator({ mode = 'add', profile = null, onSaved = null } = {}) {
  closeCreator({ restoreFocus: false });
  const editing = mode === 'edit' && Boolean(profile);
  returnFocus = document.activeElement;
  onSavedCb = typeof onSaved === 'function' ? onSaved : null;
  const look = editing
    ? sanitizeLook(profile.look, { creature: profile.avatar, colour: profile.color })
    : { ...START_LOOK };
  state = {
    mode: editing ? 'edit' : 'add',
    id: editing ? profile.id : null,
    name: editing ? profile.name : '',
    look,
  };

  const backdrop = document.createElement('div');
  backdrop.className = 'sheet-backdrop';
  backdrop.innerHTML = `<section class="profile-sheet creator-sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title" tabindex="-1">
    <header class="sheet-head">
      <div>
        <p class="sheet-kicker">${editing ? 'Change character' : 'New character'}</p>
        <h2 class="sheet-title" id="sheet-title">${editing ? 'Change your character' : 'Make your character'}</h2>
      </div>
      <button type="button" class="icon-btn sheet-close" data-sheet-action="close" aria-label="Close">${Art.icon('x')}</button>
    </header>
    <form class="sheet-form" data-sheet-form novalidate>
      <div class="sheet-stage creator-stage sheet-stage--${escapeAttr(look.colour)}" data-sheet-stage>
        <span class="sheet-preview-avatar creator-preview" data-sheet-preview aria-hidden="true">${Character.svg(look)}</span>
        <span class="sheet-bubble" data-sheet-bubble>Hi! Pick your buddy.</span>
      </div>
      <label class="sheet-label" for="sheet-name">Your name</label>
      <input class="sheet-name-input" id="sheet-name" name="name" type="text" maxlength="${CONFIG.MAX_NAME_LENGTH}" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" placeholder="Type your name" value="${escapeAttr(state.name)}" aria-describedby="sheet-name-hint sheet-error">
      <p class="sheet-hint" id="sheet-name-hint">Up to ${CONFIG.MAX_NAME_LENGTH} letters.</p>
      <p class="sheet-label" id="creator-buddy-label">Your buddy</p>
      <div class="creator-grid creator-grid--buddy" role="group" aria-labelledby="creator-buddy-label">${buddyTilesHTML()}</div>
      <p class="sheet-label" id="creator-colour-label">Body colour</p>
      <div class="color-picker creator-colours" role="group" aria-labelledby="creator-colour-label">${colourTilesHTML()}</div>
      <p class="sheet-label" id="creator-hat-label">Hat</p>
      <div class="creator-grid creator-grid--hat" role="group" aria-labelledby="creator-hat-label">${optTilesHTML(HATS, 'hat')}</div>
      <p class="sheet-label" id="creator-extra-label">Face fun</p>
      <div class="creator-grid creator-grid--extra" role="group" aria-labelledby="creator-extra-label">${optTilesHTML(EXTRAS, 'extra')}</div>
      <p class="sheet-error" id="sheet-error" data-sheet-error role="alert"></p>
      <div class="sheet-actions">
        <button type="button" class="btn btn--ghost sheet-cancel" data-sheet-action="close">Cancel</button>
        <button type="submit" class="btn btn--primary sheet-save">${Art.icon('check')}<span>${editing ? 'Save' : 'That’s me!'}</span></button>
      </div>
    </form>
  </section>`;

  backdrop.addEventListener('click', handleClick);
  backdrop.addEventListener('input', handleInput);
  backdrop.addEventListener('submit', handleSubmit);
  keyHandler = (event) => {
    if (!sheetEl) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      closeCreator();
      return;
    }
    if (event.key !== 'Tab') return;
    const card = sheetEl.querySelector('.profile-sheet');
    const focusable = Array.from(card.querySelectorAll(FOCUSABLE)).filter((item) => item.offsetParent !== null);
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
  document.addEventListener('keydown', keyHandler, true);
  document.body.appendChild(backdrop);
  document.body.classList.add('has-sheet');
  sheetEl = backdrop;
  update({ bump: false });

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

function handleClick(event) {
  if (!sheetEl || !state) return;
  if (event.target === sheetEl) {
    closeCreator();
    return;
  }
  if (event.target.closest('[data-sheet-action="close"]')) {
    Sound.play('click');
    closeCreator();
    return;
  }
  const buddy = event.target.closest('[data-creator-buddy]');
  if (buddy) {
    state.look.creature = buddy.dataset.creatorBuddy;
    Sound.play('click');
    update();
    return;
  }
  const colour = event.target.closest('[data-creator-colour]');
  if (colour) {
    state.look.colour = colour.dataset.creatorColour;
    Sound.play('click');
    update();
    return;
  }
  const hat = event.target.closest('[data-creator-hat]');
  if (hat) {
    state.look.hat = hat.dataset.creatorHat;
    Sound.play('click');
    update();
    return;
  }
  const extra = event.target.closest('[data-creator-extra]');
  if (extra) {
    state.look.extra = extra.dataset.creatorExtra;
    Sound.play('click');
    update();
  }
}

function handleInput(event) {
  if (!sheetEl || !state || !event.target || event.target.id !== 'sheet-name') return;
  const input = event.target;
  const short = Array.from(input.value).slice(0, CONFIG.MAX_NAME_LENGTH).join('');
  if (input.value !== short) input.value = short;
  state.name = input.value;
  const errorEl = sheetEl.querySelector('[data-sheet-error]');
  if (errorEl) errorEl.textContent = '';
  input.removeAttribute('aria-invalid');
  update({ bump: false });
}

function handleSubmit(event) {
  if (!sheetEl || !state) return;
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

  const editing = state.mode === 'edit';
  const payload = {
    name,
    avatar: state.look.creature,
    color: state.look.colour,
    look: { ...state.look },
  };
  const saved = editing ? State.updateProfile(state.id, payload) : State.addProfile(payload);
  if (!saved) {
    errorEl.textContent = 'That name did not work. Try another one.';
    input.focus();
    return;
  }

  const done = onSavedCb;
  closeCreator({ restoreFocus: false });
  if (done) done(saved, editing);
}
