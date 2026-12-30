/**
 * Code Quest — badge definitions, rules and drawn art (used by badges.html).
 *
 * No DOM code here. Every badge is worked out from progress that already
 * exists: codeQuest.save.v1 (finished lessons and stars), codeQuest.drill.v1
 * (best Lightning Round score) and codeQuest.arcade.v1 (best arcade score).
 * Nothing in this file reads or writes a save key.
 */

const INK = '#22304f';

/** Best Lightning Round score (out of 8) that earns the Lightning Round badge. */
export const DRILL_LINE = 5;

/** Star Collector tiers: 10 stars, 25 stars, 50 stars. */
export const STAR_TIERS = [10, 25, 50];

/* ================================================================== */
/* Badge frame: a bright rosette with an inner face                    */
/* ================================================================== */

function rosettePath(lobes, outer, inner) {
  const points = [];
  for (let index = 0; index < lobes * 2; index += 1) {
    const angle = (Math.PI * index) / lobes - Math.PI / 2;
    const radius = index % 2 === 0 ? outer : inner;
    points.push(`${(60 + Math.cos(angle) * radius).toFixed(2)} ${(60 + Math.sin(angle) * radius).toFixed(2)}`);
  }
  return `M${points.join('L')}Z`;
}

const ROSETTE = rosettePath(14, 55.5, 49);

/** Full inline SVG for one badge. The locked look comes from CSS. */
export function badgeArt(badge) {
  const palette = (badge && badge.palette) || { ring: '#ffd447', face: '#fff8e1' };
  const inner = badge && typeof badge.draw === 'string' ? badge.draw : '';
  return `<svg class="badge-art" viewBox="0 0 120 120" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">`
    + `<path d="${ROSETTE}" fill="${palette.ring}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>`
    + `<circle cx="60" cy="60" r="41" fill="${palette.face}" stroke="${INK}" stroke-width="4.5"/>`
    + inner
    + '</svg>';
}

/* ================================================================== */
/* Badge drawings (each sits inside the 41 px inner face)              */
/* ================================================================== */

function keyboardKeys() {
  const keys = [];
  for (const y of [49, 60]) {
    for (const x of [39, 49.5, 60, 70.5]) {
      keys.push(`<rect x="${x}" y="${y}" width="9" height="8" rx="2.4"/>`);
    }
  }
  return keys.join('') + '<rect x="47" y="71" width="26" height="8" rx="3.2"/>';
}

const ART = {
  firstQuest: `
    <path d="M46 88V33" fill="none" stroke="${INK}" stroke-width="5.5" stroke-linecap="round"/>
    <path d="M48 35h32l-8 11 8 11H48z" fill="#ff7a59" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M60 42.5l1.9 3.9 4.3.6-3.1 3 .7 4.3-3.8-2-3.8 2 .7-4.3-3.1-3 4.3-.6z" fill="#fff8e1" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
    <circle cx="46" cy="88" r="4.5" fill="#ffd447" stroke="${INK}" stroke-width="3.5"/>`,

  compass: `
    <path d="M60 31v5M60 84v5M31 60h5M84 60h5" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>
    <circle cx="60" cy="60" r="21" fill="#ffffff" stroke="${INK}" stroke-width="4"/>
    <path d="M72 48L64.5 64.5 48 72 55.5 55.5Z" fill="#ff7a59" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
    <circle cx="60" cy="60" r="4.6" fill="#fff8e1" stroke="${INK}" stroke-width="3"/>`,

  bolt: `
    <path d="M66 34L42 64h15l-5 23 27-34H62z" fill="#ffd447" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>`,

  bulb: `
    <path d="M36 42l-5-5M84 42l5-5M60 30v-6M34 60h-6M86 60h6" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>
    <circle cx="60" cy="55" r="17" fill="#ffd447" stroke="${INK}" stroke-width="4"/>
    <path d="M55 54q5 9 10 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
    <path d="M52 72h16v5a5 5 0 0 1-5 5h-6a5 5 0 0 1-5-5z" fill="#c9d6e8" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M55 79h10" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>`,

  gear: `
    <circle cx="60" cy="60" r="21" fill="none" stroke="${INK}" stroke-width="11" stroke-dasharray="7 9.5" stroke-linecap="round"/>
    <circle cx="60" cy="60" r="18" fill="#69b5ff" stroke="${INK}" stroke-width="4"/>
    <circle cx="60" cy="60" r="6.5" fill="#eaf6ff" stroke="${INK}" stroke-width="3.5"/>`,

  target: `
    <circle cx="60" cy="60" r="22" fill="#ffffff" stroke="${INK}" stroke-width="4"/>
    <circle cx="60" cy="60" r="14.5" fill="#ff7a59" stroke="${INK}" stroke-width="3.5"/>
    <circle cx="60" cy="60" r="7" fill="#ffffff" stroke="${INK}" stroke-width="3.5"/>
    <circle cx="60" cy="60" r="2.6" fill="#ff7a59"/>
    <path d="M82 33l2 4.2 4.6.6-3.4 3.2.9 4.6-4.1-2.3-4.1 2.3.9-4.6-3.4-3.2 4.6-.6z" fill="#ffd447" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`,

  brackets: `
    <path d="M67 37L53 83" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>
    <path d="M67 37L53 83" stroke="#ff7a59" stroke-width="4.5" stroke-linecap="round"/>
    <g fill="none" stroke="${INK}" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M46 43L31 60l15 17"/>
      <path d="M74 43l15 17-15 17"/>
    </g>`,

  gamepad: `
    <path d="M41 47h38c8 0 12.5 6.5 11 14.5l-2.4 10c-1.6 6.5-8.4 7.4-11.8 2.4L72 69H48l-3.8 4.9c-3.4 5-10.2 4.1-11.8-2.4l-2.4-10C28.5 53.5 33 47 41 47z" fill="#8467ff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M45 57v14M38 64h14" stroke="#fff8eb" stroke-width="5" stroke-linecap="round"/>
    <circle cx="74" cy="60" r="4.2" fill="#ffd447" stroke="${INK}" stroke-width="2.5"/>
    <circle cx="82" cy="67.5" r="4.2" fill="#ff7a59" stroke="${INK}" stroke-width="2.5"/>
    <circle cx="69.5" cy="68.5" r="3.2" fill="#fff8eb" stroke="${INK}" stroke-width="2.3"/>`,

  repeat: `
    <g transform="translate(25.2 25.2) scale(2.9)" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="M4 11a6 6 0 0 1 6-6h8" stroke="${INK}" stroke-width="2.7"/>
      <path d="M15 2l3 3-3 3" stroke="${INK}" stroke-width="2.7"/>
      <path d="M20 13a6 6 0 0 1-6 6H6" stroke="${INK}" stroke-width="2.7"/>
      <path d="M9 22l-3-3 3-3" stroke="${INK}" stroke-width="2.7"/>
      <path d="M4 11a6 6 0 0 1 6-6h8" stroke="#2fbf7a" stroke-width="1.15"/>
      <path d="M15 2l3 3-3 3" stroke="#2fbf7a" stroke-width="1.15"/>
      <path d="M20 13a6 6 0 0 1-6 6H6" stroke="#2fbf7a" stroke-width="1.15"/>
      <path d="M9 22l-3-3 3-3" stroke="#2fbf7a" stroke-width="1.15"/>
    </g>`,

  starTap: `
    <path d="M81 43a11 11 0 0 1 4.5 7.5" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M88 36a17 17 0 0 1 6.5 11" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M60 37L66.5 53.1 83.8 54.3 70.5 65.4 74.7 82.2 60 73 45.3 82.2 49.5 65.4 36.2 54.3 53.5 53.1Z" fill="#ffd447" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M52 52q2.5-5 7-6.5" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>`,

  signpost: `
    <path d="M60 35V88" stroke="${INK}" stroke-width="6.5" stroke-linecap="round"/>
    <path d="M42 40H75L86 49 75 58H42z" fill="#ff8fb8" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
    <path d="M78 64H45L34 73 45 82H78z" fill="#69b5ff" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
    <circle cx="60" cy="33" r="4.5" fill="#ffd447" stroke="${INK}" stroke-width="3"/>`,

  bugGlass: `
    <path d="M71 71L82 82" stroke="${INK}" stroke-width="12" stroke-linecap="round"/>
    <path d="M71 71L82 82" stroke="#ff9a3d" stroke-width="5.5" stroke-linecap="round"/>
    <circle cx="56" cy="56" r="21" fill="#d9f4ff" stroke="${INK}" stroke-width="4.5"/>
    <ellipse cx="56" cy="60" rx="9.5" ry="11" fill="#ff5a4a" stroke="${INK}" stroke-width="3"/>
    <circle cx="56" cy="47.5" r="5.5" fill="${INK}"/>
    <circle cx="54" cy="46.5" r="1.5" fill="#ffffff"/>
    <circle cx="58" cy="46.5" r="1.5" fill="#ffffff"/>
    <path d="M52 43l-4-4M60 43l4-4" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>
    <path d="M56 51v19" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
    <circle cx="51.5" cy="57" r="1.8" fill="#fff8e1"/>
    <circle cx="60.5" cy="57" r="1.8" fill="#fff8e1"/>
    <circle cx="51.5" cy="64" r="1.8" fill="#fff8e1"/>
    <circle cx="60.5" cy="64" r="1.8" fill="#fff8e1"/>
    <path d="M45 48a13 13 0 0 1 7-7.5" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>`,

  keyboard: `
    <rect x="33" y="43" width="54" height="39" rx="8" fill="#3d8bff" stroke="${INK}" stroke-width="4"/>
    <g fill="#fff8eb" stroke="${INK}" stroke-width="2.4">${keyboardKeys()}</g>
    <circle cx="84" cy="37" r="6" fill="#ffd447" stroke="${INK}" stroke-width="3"/>`,

  bigBolt: `
    <path d="M68 33L40 65h16l-5 23 29-35H64z" fill="#ffd447" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M62 45l-7 10" stroke="#ffffff" stroke-width="3.2" stroke-linecap="round" opacity="0.85"/>`,

  joystick: `
    <path d="M60 69L67 48" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>
    <path d="M60 69L67 48" stroke="#c9d6e8" stroke-width="3.4" stroke-linecap="round"/>
    <circle cx="68" cy="43.5" r="9" fill="#ff5a4a" stroke="${INK}" stroke-width="4"/>
    <circle cx="65" cy="40.5" r="2.6" fill="#ffffff" opacity="0.9"/>
    <path d="M42 85h36l-6-16H48z" fill="#8467ff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <circle cx="51" cy="77.5" r="3.2" fill="#ffd447" stroke="${INK}" stroke-width="2.4"/>
    <circle cx="69" cy="77.5" r="3.2" fill="#ff7a59" stroke="${INK}" stroke-width="2.4"/>`,

  luckyStar: `
    <path d="M42 40l2.4 5 5.5.8-4 3.9 1 5.5-4.9-2.6-4.9 2.6 1-5.5-4-3.9 5.5-.8z" fill="#ff8fb8" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <path d="M84 53l1.8 3.7 4 .6-2.9 2.8.7 4-3.6-1.9-3.6 1.9.7-4-2.9-2.8 4-.6z" fill="#ffffff" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M60 35l7.2 14.6 16.1 2.3-11.7 11.4 2.8 16-14.4-7.6-14.4 7.6 2.8-16-11.7-11.4 16.1-2.3z" fill="#ffd447" stroke="${INK}" stroke-width="4.2" stroke-linejoin="round"/>
    <path d="M53 50q3-6 9-7.5" fill="none" stroke="#ffffff" stroke-width="3.4" stroke-linecap="round"/>`,
};

/* ================================================================== */
/* Rules                                                               */
/* ================================================================== */

/** Available lessons in one world, and how many are done. */
function worldProgress(ctx, worldId) {
  const list = (ctx.lessons || []).filter((lesson) => lesson && lesson.worldId === worldId && lesson.status === 'available');
  const done = list.filter((lesson) => ctx.completedIn(lesson.id)).length;
  return { done, total: list.length, complete: list.length > 0 && done === list.length };
}

function textOf(lesson) {
  return `${lesson.id || ''} ${lesson.title || ''}`.toLowerCase();
}

function stepsOf(lesson) {
  return Array.isArray(lesson.steps) ? lesson.steps : [];
}

function hasStep(lesson, type) {
  return stepsOf(lesson).some((step) => step && step.type === type);
}

function hasFlag(lesson, flag) {
  return stepsOf(lesson).some((step) => step && step.type === 'playground' && step.playground && step.playground[flag] === true);
}

const PATTERNS = {
  loop: /loop|repeat/,
  event: /event|tap/,
  choose: /(^|[^a-z])if([^a-z]|$)|condition|choice|true-or-false/,
  fix: /fix|bug/,
};

/** True when the child finished at least one lesson of that skill kind. */
function skillDone(ctx, kind) {
  return (ctx.lessons || []).some((lesson) => {
    if (!lesson || !ctx.completedIn(lesson.id)) return false;
    if (kind === 'typeit') return lesson.worldId === 'type-it' || hasStep(lesson, 'typeit');
    if (kind === 'event') return hasFlag(lesson, 'allowEvents') || PATTERNS.event.test(textOf(lesson));
    if (kind === 'choose') return hasFlag(lesson, 'allowIf') || PATTERNS.choose.test(textOf(lesson));
    return PATTERNS[kind].test(textOf(lesson));
  });
}

function worldBadge({ id, name, how, cheer, worldId, palette, draw }) {
  return {
    id,
    group: 'finishing',
    name,
    how,
    cheer,
    palette,
    draw,
    test: (ctx) => worldProgress(ctx, worldId).complete,
    meter: (ctx) => {
      const world = worldProgress(ctx, worldId);
      return world.total ? `${world.done} of ${world.total}` : '';
    },
  };
}

/* ================================================================== */
/* The shelf: 16 badges in three groups                                */
/* ================================================================== */

export const BADGES = [
  /* ---------- Finishing things ---------- */
  {
    id: 'first-quest',
    group: 'finishing',
    name: 'First Quest',
    how: 'Finish 1 quest.',
    cheer: 'You finished your first quest!',
    palette: { ring: '#ff9a3d', face: '#fff6e9', bg: '#fff2e2', accent: '#ff9a3d' },
    draw: ART.firstQuest,
    test: (ctx) => Boolean(ctx.anyCompleted),
  },
  worldBadge({
    id: 'world-1',
    name: 'World 1 Hero',
    how: 'Finish all World 1 quests.',
    cheer: 'World 1 is all done!',
    worldId: 'first-steps',
    palette: { ring: '#ffd447', face: '#fffbea', bg: '#fff8e4', accent: '#f0b323' },
    draw: ART.compass,
  }),
  worldBadge({
    id: 'world-2',
    name: 'World 2 Hero',
    how: 'Finish all World 2 quests.',
    cheer: 'World 2 is all done!',
    worldId: 'code-powers',
    palette: { ring: '#4fd695', face: '#edfbf5', bg: '#e9faf3', accent: '#2fbf7a' },
    draw: ART.bolt,
  }),
  worldBadge({
    id: 'world-3',
    name: 'World 3 Hero',
    how: 'Finish all World 3 quests.',
    cheer: 'World 3 is all done!',
    worldId: 'big-brain',
    palette: { ring: '#9d87ff', face: '#f5f1ff', bg: '#f4efff', accent: '#8467ff' },
    draw: ART.bulb,
  }),
  worldBadge({
    id: 'world-4',
    name: 'World 4 Hero',
    how: 'Finish all World 4 quests.',
    cheer: 'World 4 is all done!',
    worldId: 'makers-workshop',
    palette: { ring: '#69b5ff', face: '#eef7ff', bg: '#eaf6ff', accent: '#3d8bff' },
    draw: ART.gear,
  }),
  worldBadge({
    id: 'practice-park',
    name: 'Practice Park Pro',
    how: 'Finish all Practice Park quests.',
    cheer: 'Practice Park is all done!',
    worldId: 'practice-park',
    palette: { ring: '#ff7a59', face: '#fff2ec', bg: '#fff0ea', accent: '#ff7a59' },
    draw: ART.target,
  }),
  worldBadge({
    id: 'type-it-hero',
    name: 'Type It Hero',
    how: 'Finish all World 6 quests.',
    cheer: 'World 6 is all done!',
    worldId: 'type-it',
    palette: { ring: '#3fd6c6', face: '#e9fbf8', bg: '#e6fbf8', accent: '#23c7b8' },
    draw: ART.brackets,
  }),
  worldBadge({
    id: 'game-maker',
    name: 'Game Maker',
    how: 'Finish all World 7 quests.',
    cheer: 'World 7 is all done!',
    worldId: 'game-maker',
    palette: { ring: '#ff8fb8', face: '#fff1f7', bg: '#fff0f6', accent: '#ff8fb8' },
    draw: ART.gamepad,
  }),

  /* ---------- Skills ---------- */
  {
    id: 'loopy',
    group: 'skills',
    name: 'Loopy',
    how: 'Finish a loops quest.',
    cheer: 'You used a loop like a pro!',
    palette: { ring: '#5fe08a', face: '#ecfcf2', bg: '#eafcf1', accent: '#2fbf7a' },
    draw: ART.repeat,
    test: (ctx) => skillDone(ctx, 'loop'),
  },
  {
    id: 'event-star',
    group: 'skills',
    name: 'Event Star',
    how: 'Finish an events quest.',
    cheer: 'You made code react to a tap!',
    palette: { ring: '#ffc533', face: '#fff9e3', bg: '#fff7dd', accent: '#ffb02e' },
    draw: ART.starTap,
    test: (ctx) => skillDone(ctx, 'event'),
  },
  {
    id: 'choice-maker',
    group: 'skills',
    name: 'Choice Maker',
    how: 'Finish an if quest.',
    cheer: 'You helped code choose!',
    palette: { ring: '#b28cff', face: '#f7f0ff', bg: '#f5efff', accent: '#8467ff' },
    draw: ART.signpost,
    test: (ctx) => skillDone(ctx, 'choose'),
  },
  {
    id: 'bug-hunter',
    group: 'skills',
    name: 'Bug Hunter',
    how: 'Finish a fix-it quest.',
    cheer: 'You found and fixed a bug!',
    palette: { ring: '#ffb35c', face: '#fff4e6', bg: '#fff3e2', accent: '#ff9a3d' },
    draw: ART.bugGlass,
    test: (ctx) => skillDone(ctx, 'fix'),
  },
  {
    id: 'typed-coder',
    group: 'skills',
    name: 'Typed Coder',
    how: 'Finish a Type It quest.',
    cheer: 'You typed real code!',
    palette: { ring: '#58bdff', face: '#edf8ff', bg: '#eaf6ff', accent: '#3d8bff' },
    draw: ART.keyboard,
    test: (ctx) => skillDone(ctx, 'typeit'),
  },

  /* ---------- Challenge ---------- */
  {
    id: 'lightning-round',
    group: 'challenge',
    name: 'Lightning Round',
    how: `Get ${DRILL_LINE} right in one Lightning Round.`,
    cheer: `You got ${DRILL_LINE} right in a Lightning Round!`,
    palette: { ring: '#ffd447', face: '#fff8dc', bg: '#fff7d6', accent: '#f0b323' },
    draw: ART.bigBolt,
    test: (ctx) => Number(ctx.drillBest) >= DRILL_LINE,
    meter: (ctx, tier, earned) => (earned ? '' : `${Math.min(Math.max(0, Number(ctx.drillBest) || 0), DRILL_LINE)} of ${DRILL_LINE}`),
  },
  {
    id: 'arcade-champ',
    group: 'challenge',
    name: 'Arcade Champ',
    how: 'Get a score in any arcade game.',
    cheer: 'You scored in the arcade!',
    palette: { ring: '#ff8fb8', face: '#fff0f6', bg: '#fff0f6', accent: '#f06a9b' },
    draw: ART.joystick,
    test: (ctx) => Number(ctx.arcadeBest) >= 1,
  },
  {
    id: 'star-collector',
    group: 'challenge',
    name: 'Star Collector',
    how: 'Collect 10 stars.',
    tiers: STAR_TIERS,
    cheer: (ctx, tier) => (tier >= 3 ? 'Top tier! 50 stars!' : tier === 2 ? 'Wow! 25 stars!' : 'You collected 10 stars!'),
    palette: { ring: '#ffb02e', face: '#fff5d6', bg: '#fff6dd', accent: '#ffb02e' },
    draw: ART.luckyStar,
    meter: (ctx, tier, earned) => {
      const stars = Math.max(0, Math.floor(Number(ctx.stars) || 0));
      if (!earned) return `${Math.min(stars, STAR_TIERS[0])} of ${STAR_TIERS[0]} stars`;
      if (tier < STAR_TIERS.length) return `Next: ${STAR_TIERS[tier]} stars`;
      return '';
    },
  },
];

/**
 * Work out every badge for one child.
 * ctx: { lessons, worlds, completedIn(id), anyCompleted, stars, drillBest, arcadeBest }
 * Returns one row per badge: { id, badge, earned, tier, how, cheer, meter }.
 */
export function evaluateBadges(ctx) {
  const safeCtx = ctx || {};
  return BADGES.map((badge) => {
    let earned = false;
    let tier = 0;
    if (Array.isArray(badge.tiers)) {
      badge.tiers.forEach((min, index) => {
        if (Number(safeCtx.stars) >= min) tier = index + 1;
      });
      earned = tier > 0;
    } else {
      try {
        earned = Boolean(badge.test && badge.test(safeCtx));
      } catch (error) {
        earned = false;
      }
    }
    const resolve = (value) => (typeof value === 'function' ? value(safeCtx, tier) : value);
    let meter = '';
    try {
      if (badge.meter) meter = badge.meter(safeCtx, tier, earned) || '';
    } catch (error) {
      meter = '';
    }
    return {
      id: badge.id,
      badge,
      earned,
      tier,
      how: resolve(badge.how) || '',
      cheer: earned ? (resolve(badge.cheer) || '') : '',
      meter,
    };
  });
}
