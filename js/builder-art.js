/**
 * Code Quest — Challenge Builder art (js/builder-art.js).
 * Owns: the inline SVGs drawn in code for the maker's goal flag and rock.
 * Pip the robot comes from Art.bolt() in js/art.js. No image files.
 */

const K = '#22304f';

export const BuilderArt = {
  /** A waving coral flag with a yellow star. Bold shapes, thick ink lines. */
  flag(className = '') {
    return `<svg class="art bw-art-flag ${className}" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <ellipse cx="50" cy="88" rx="30" ry="6" fill="${K}" opacity=".12"/>
      <rect x="24" y="14" width="10" height="74" rx="5" fill="#fff4dd" stroke="${K}" stroke-width="4.5"/>
      <path d="M34 20 C45 13 54 26 66 20 C73 17 79 18 84 22 L84 50 C78 46 72 45 66 48 C54 54 45 41 34 48 Z" fill="#ff7a59" stroke="${K}" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="M53 26 l2.7 5.4 5.9.9 -4.3 4.2 1 5.9 -5.3 -2.8 -5.3 2.8 1 -5.9 -4.3 -4.2 5.9 -.9z" fill="#ffd447" stroke="${K}" stroke-width="2.6" stroke-linejoin="round"/>
    </svg>`;
  },

  /** A chunky grey rock with a soft shadow and a bright top edge. */
  rock(className = '') {
    return `<svg class="art bw-art-rock ${className}" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <ellipse cx="50" cy="86" rx="33" ry="6" fill="${K}" opacity=".14"/>
      <path d="M13 82 L21 50 L37 27 L60 21 L81 40 L89 82 Z" fill="#b7c3d8" stroke="${K}" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="M21 50 L37 27 L60 21 L52 46 L34 56 Z" fill="#dde6f4"/>
      <path d="M52 46 L60 21 L81 40 L89 82 L67 82 L58 58 Z" fill="#98a8c2"/>
      <path d="M34 56 L52 46 L58 58 L50 67 Z" fill="#ffffff" opacity=".38"/>
    </svg>`;
  },
};
