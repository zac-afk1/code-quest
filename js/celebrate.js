/**
 * Code Quest — confetti and sparkle effects, drawn with DOM + CSS.
 * No images, no canvas, no audio files.
 */

const CONFETTI_COLORS = ['#ffd447', '#ff7a59', '#23c7b8', '#8467ff', '#3d8bff', '#ff8fb8', '#2fbf7a', '#ffffff'];
const SPARKLE_COLORS = ['#ffd447', '#ffffff', '#ff8fb8', '#8ff3ea', '#ffb35c'];

function prefersReducedMotion() {
  return typeof window !== 'undefined'
    && typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function randomBetween(min, max) {
  return min + Math.random() * (max - min);
}

function getFxLayer() {
  let layer = document.getElementById('fx-layer');
  if (!layer) {
    layer = document.createElement('div');
    layer.id = 'fx-layer';
    layer.className = 'fx-layer';
    layer.setAttribute('aria-hidden', 'true');
    document.body.appendChild(layer);
  }
  return layer;
}

export const Celebrate = {
  /** A soft shower of paper confetti across the whole screen. */
  confetti({ count = 64, duration = 3600 } = {}) {
    if (prefersReducedMotion()) return null;
    const layer = document.createElement('div');
    layer.className = 'confetti-layer';
    layer.setAttribute('aria-hidden', 'true');

    for (let index = 0; index < count; index += 1) {
      const piece = document.createElement('i');
      piece.className = 'confetti-piece';
      const shape = index % 5;
      const width = shape === 1 ? randomBetween(7, 10) : randomBetween(8, 13);
      const height = shape === 1 ? width : randomBetween(11, 19);
      piece.style.setProperty('--x', `${randomBetween(0, 100)}vw`);
      piece.style.setProperty('--drift', `${randomBetween(-16, 16)}vw`);
      piece.style.setProperty('--rot', `${randomBetween(260, 900)}deg`);
      piece.style.setProperty('--w', `${width}px`);
      piece.style.setProperty('--h', `${height}px`);
      piece.style.setProperty('--color', CONFETTI_COLORS[index % CONFETTI_COLORS.length]);
      piece.style.setProperty('--dur', `${randomBetween(2.5, 3.8)}s`);
      piece.style.setProperty('--delay', `${randomBetween(0, 0.7)}s`);
      if (shape === 1) piece.style.setProperty('--radius', '50%');
      if (shape === 2) piece.style.setProperty('--radius', '3px');
      if (shape === 3) piece.classList.add('confetti-piece--triangle');
      layer.appendChild(piece);
    }

    getFxLayer().appendChild(layer);
    const cleanupDelay = Math.round(duration + 1400);
    window.setTimeout(() => layer.remove(), cleanupDelay);
    return layer;
  },

  /** A quick burst of tiny stars inside a positioned container. */
  sparkles(container, { count = 12, originX = 50, originY = 50, spread = 130 } = {}) {
    if (!container || prefersReducedMotion()) return null;
    const oldBurst = container.querySelector('.sparkle-burst');
    if (oldBurst) oldBurst.remove();

    const burst = document.createElement('div');
    burst.className = 'sparkle-burst';
    burst.setAttribute('aria-hidden', 'true');
    for (let index = 0; index < count; index += 1) {
      const spark = document.createElement('i');
      spark.className = 'sparkle';
      const angle = (Math.PI * 2 * index) / count + randomBetween(-0.35, 0.35);
      const distance = randomBetween(spread * 0.45, spread);
      const size = randomBetween(8, 17);
      spark.style.setProperty('--x', `${originX + randomBetween(-6, 6)}%`);
      spark.style.setProperty('--y', `${originY + randomBetween(-6, 6)}%`);
      spark.style.setProperty('--dx', `${Math.cos(angle) * distance}px`);
      spark.style.setProperty('--dy', `${Math.sin(angle) * distance}px`);
      spark.style.setProperty('--rot', `${randomBetween(-140, 140)}deg`);
      spark.style.setProperty('--size', `${size}px`);
      spark.style.setProperty('--color', SPARKLE_COLORS[index % SPARKLE_COLORS.length]);
      spark.style.setProperty('--delay', `${Math.round(randomBetween(0, 140))}ms`);
      burst.appendChild(spark);
    }
    container.appendChild(burst);
    window.setTimeout(() => burst.remove(), 1200);
    return burst;
  },
};
