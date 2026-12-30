/**
 * Code Quest — grown-up certificate.
 * Owns: the printable certificate markup, the cert print root, and printing.
 */

import { avatarLabel } from './config.js';
import { Art } from './art.js';
import { Character } from './character.js';
import { UI } from './ui.js';
import { buildReport } from './grownups-report.js';

const { escapeHTML, escapeAttr } = UI;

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


export { ensureCertRoot, printCertificate };
