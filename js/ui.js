/**
 * Code Quest — shared UI helpers.
 * Owns: HTML escaping, star markup, modal dialogs, small toasts.
 * Screens use these helpers so buttons and dialogs stay consistent.
 */

import { Art } from './art.js';

const FOCUSABLE = 'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

let activeModal = null;

function escapeHTML(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function starsHTML(stars = 0, max = 3, extraClass = '') {
  const earned = Math.max(0, Math.min(max, Math.round(Number(stars) || 0)));
  let markup = `<span class="stars ${extraClass}" role="img" aria-label="${earned} of ${max} stars">`;
  for (let index = 0; index < max; index += 1) {
    markup += `<span class="star ${index < earned ? 'star--on' : 'star--off'}">${Art.icon('star')}</span>`;
  }
  markup += '</span>';
  return markup;
}

function getModalRoot() {
  let root = document.getElementById('modal-root');
  if (!root) {
    root = document.createElement('div');
    root.id = 'modal-root';
    document.body.appendChild(root);
  }
  return root;
}

/**
 * Open a friendly modal dialog. Returns a Promise that resolves with the
 * chosen action's value, or `dismissValue` when closed with X / backdrop / Esc.
 *
 * actions: [{ label, value, variant: 'primary'|'ghost'|'danger', icon?, autofocus? }]
 */
function openModal({
  kicker = '',
  title = '',
  content = '',
  actions = [],
  className = '',
  dismissible = true,
  dismissValue = null,
  initialFocus = 'card',
} = {}) {
  if (activeModal) activeModal.close(null);
  const root = getModalRoot();
  const previousFocus = document.activeElement;
  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';

  const actionsMarkup = actions.map((action, index) => {
    const variant = action.variant === 'primary' ? 'btn--primary' : action.variant === 'danger' ? 'btn--danger' : 'btn--ghost';
    const icon = action.icon ? Art.icon(action.icon) : '';
    return `<button type="button" class="btn ${variant}" data-modal-action="${index}">${icon}<span>${escapeHTML(action.label)}</span></button>`;
  }).join('');

  backdrop.innerHTML = `
    <div class="modal-card ${className}" role="dialog" aria-modal="true" aria-labelledby="modal-title" tabindex="-1">
      ${dismissible ? `<button type="button" class="icon-btn modal-x" data-modal-close aria-label="Close">${Art.icon('x')}</button>` : ''}
      <div class="modal-head">
        ${kicker ? `<p class="modal-kicker">${escapeHTML(kicker)}</p>` : ''}
        <h2 class="modal-title" id="modal-title">${escapeHTML(title)}</h2>
      </div>
      <div class="modal-content">${content}</div>
      ${actions.length ? `<div class="modal-actions">${actionsMarkup}</div>` : ''}
    </div>`;

  let closed = false;
  let resolvePromise;
  const promise = new Promise((resolve) => { resolvePromise = resolve; });

  function onKeydown(event) {
    if (event.key === 'Escape' && dismissible) {
      event.preventDefault();
      close(dismissValue);
      return;
    }
    if (event.key !== 'Tab') return;
    const card = backdrop.querySelector('.modal-card');
    const focusable = Array.from(card.querySelectorAll(FOCUSABLE)).filter((element) => element.offsetParent !== null);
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
  }

  function close(value) {
    if (closed) return;
    closed = true;
    document.removeEventListener('keydown', onKeydown, true);
    backdrop.classList.remove('is-open');
    document.body.classList.remove('has-modal');
    window.setTimeout(() => backdrop.remove(), 200);
    activeModal = null;
    if (previousFocus && typeof previousFocus.focus === 'function' && document.contains(previousFocus)) {
      try { previousFocus.focus({ preventScroll: true }); } catch (error) { /* ignore */ }
    }
    resolvePromise(value);
  }

  backdrop.addEventListener('click', (event) => {
    if (event.target === backdrop && dismissible) {
      close(dismissValue);
      return;
    }
    if (event.target.closest('[data-modal-close]')) {
      close(dismissValue);
      return;
    }
    const actionButton = event.target.closest('[data-modal-action]');
    if (actionButton) {
      const action = actions[Number(actionButton.dataset.modalAction)];
      if (action) close(action.value !== undefined ? action.value : action.label);
    }
  });

  document.addEventListener('keydown', onKeydown, true);
  activeModal = { close };
  root.appendChild(backdrop);
  document.body.classList.add('has-modal');
  window.requestAnimationFrame(() => {
    backdrop.classList.add('is-open');
    const card = backdrop.querySelector('.modal-card');
    let focusTarget = card;
    if (initialFocus === 'action') {
      const auto = actions.findIndex((action) => action.autofocus);
      const index = auto >= 0 ? auto : 0;
      focusTarget = backdrop.querySelector(`[data-modal-action="${index}"]`) || card;
    } else if (initialFocus && typeof initialFocus === 'object') {
      focusTarget = initialFocus;
    }
    if (focusTarget) {
      try { focusTarget.focus({ preventScroll: true }); } catch (error) { /* ignore */ }
    }
  });

  return promise;
}

function closeModal(value = null) {
  if (activeModal) activeModal.close(value);
}

/** Small message that appears near the bottom of the screen. */
function toast(message, { duration = 2400 } = {}) {
  let root = document.getElementById('toast-root');
  if (!root) {
    root = document.createElement('div');
    root.id = 'toast-root';
    root.className = 'toast-root';
    root.setAttribute('role', 'status');
    root.setAttribute('aria-live', 'polite');
    document.body.appendChild(root);
  }
  const item = document.createElement('div');
  item.className = 'toast';
  item.innerHTML = `${Art.icon('check')}<span>${escapeHTML(message)}</span>`;
  root.appendChild(item);
  window.requestAnimationFrame(() => item.classList.add('is-open'));
  window.setTimeout(() => {
    item.classList.remove('is-open');
    window.setTimeout(() => item.remove(), 260);
  }, duration);
}

export const UI = {
  escapeHTML,
  escapeAttr: escapeHTML,
  starsHTML,
  openModal,
  closeModal,
  toast,
};
