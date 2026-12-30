/**
 * Code Quest — Lightning Round (standalone page: drill.html).
 * Owns: the five skill pickers, the question banks, a round of 8 random
 * questions with no repeats, instant answer feedback, streaks, the end
 * screen with ranks and best scores, "Hear it" read-aloud (question only),
 * and drill progress saved in localStorage key `codeQuest.drill.v1`.
 * Reads the active profile from the session and never writes the main save.
 */

import { CONFIG, getProfileMeta } from './config.js';
import { State } from './state.js';
import { Art } from './art.js';
import { Character } from './character.js';
import { Sound } from './audio.js';
import { Speech } from './speech.js';
import { Celebrate } from './celebrate.js';
import { UI } from './ui.js';

const { escapeHTML } = UI;

const DRILL_KEY = 'codeQuest.drill.v1';
const ROUND_LENGTH = 8;
const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

/* Skills */

const SKILLS = [
  { id: 'order', name: 'Order', blurb: 'What comes first?', icon: 'list', bg: '#fff8e4', accent: '#ffbe3d', deep: '#935605' },
  { id: 'loops', name: 'Loops', blurb: 'Do it again and again', icon: 'repeat', bg: '#e9faf3', accent: '#4fd695', deep: '#0e6c4b' },
  { id: 'events', name: 'Events', blurb: 'When you tap', icon: 'phone', bg: '#eaf6ff', accent: '#69b5ff', deep: '#1b53a6' },
  { id: 'choices', name: 'Choices', blurb: 'If this, then that', icon: 'compass', bg: '#f4efff', accent: '#9d87ff', deep: '#4831a6' },
  { id: 'mixed', name: 'Mixed', blurb: 'A bit of everything', icon: 'shuffle', bg: '#fff0ec', accent: '#ff8a6b', deep: '#a13a20' },
];

const BANK_SKILLS = ['order', 'loops', 'events', 'choices'];

function getSkill(id) {
  return SKILLS.find((skill) => skill.id === id) || SKILLS[0];
}

/* Question bank. Each row: id|question|choice~icon|choice~icon|choice~icon|correct index|explain|hint. Icons are names from ICONS in js/art.js. */
const BANK_SOURCE = {
  order: [
    'ord-1|What happens first in a list of code steps?|Step 1~check|The last step~flag|Any old step~shuffle|0|Code runs from the top. Step 1 goes first.|Think about reading a list from the top.',
    'ord-2|You are getting dressed. Which step comes first?|Put on socks~check|Put on shoes~move|Tie the laces~repeat|0|Socks go on first. Then shoes. Then laces.|Can you put shoes on before socks?',
    'ord-3|A robot reads a list of steps. Where does it start?|At the top~arrow-right|At the bottom~back|In the middle~target|0|A robot starts at the top and goes down.|Start at the very first line.',
    'ord-4|Toast time! What comes first?|Put bread in the toaster~food|Push the lever down~move|Take the toast out~flag|0|Bread goes in first. Then you push the lever.|Bread must be in the toaster before it can pop.',
    'ord-5|You brush your teeth. Which step comes last?|Put the brush away~box|Put toothpaste on the brush~plus|Brush your teeth~repeat|0|You put the brush away after you brush.|What do you do when you are all done?',
    'ord-6|Code: 1. Clap. 2. Jump. 3. Sit. What do you do first?|Clap~star|Jump~bolt|Sit~box|0|Clap is step 1, so it comes first.|Look at step 1.',
    'ord-7|Code: 1. Clap. 2. Jump. 3. Sit. What comes right after Jump?|Sit~box|Clap~star|Jump again~repeat|0|Sit is step 3. It comes right after Jump.|Find Jump in the list. What is the next line?',
    'ord-8|You make a jelly sandwich. Which step comes first?|Open the bread~food|Spread the jelly~wrench|Eat the sandwich~heart|0|Open the bread first. Then spread the jelly.|You cannot spread jelly on closed bread.',
    'ord-9|Which list is in the right order to start a game?|1. Sit down. 2. Press Play. 3. Have fun.~check|1. Have fun. 2. Sit down. 3. Press Play.~shuffle|1. Press Play. 2. Have fun. 3. Sit down.~back|0|Sit down first. Then press Play. Then have fun.|You sit down before you press Play.',
    'ord-10|A robot reads line 1, then line 2. What does it read next?|Line 3~list|Line 1 again~reset|Line 9~question|0|After line 2 comes line 3.|What number comes after 2?',
    'ord-11|What step is missing? 1. Get a cup. 2. ___. 3. Drink the water.|Fill the cup with water~check|Wash the cup~reset|Get a plate~food|0|You fill the cup before you drink.|How does the water get into the cup?',
    'ord-12|You wash your hands. Which step comes first?|Turn on the water~play|Dry your hands~sparkles|Turn off the water~lock|0|Turn on the water first. Then wash. Then dry.|You need water before you can wash.',
    'ord-13|What does “in order” mean?|First, then, next, last~list|Any old way~shuffle|All at the same time~sparkles|0|In order means step 1, then step 2, then step 3.|Think about 1, 2, 3.',
    'ord-14|A robot follows steps 1, 2, 3. Does it skip step 2?|No, it does every step~check|Yes, it skips step 2~x|Only on Mondays~question|0|A robot does each step in order. It does not skip.|Remember: the robot does every step.',
  ],
  loops: [
    'loop-1|“Repeat 3 times: Jump.” How many jumps is that?|3 jumps~repeat|1 jump~bolt|4 jumps~plus|0|Repeat 3 times means do it 3 times.|The number tells you how many times.',
    'loop-2|Which block makes a robot do the same thing many times?|Repeat~repeat|Move~move|Turn left~turn-left|0|Repeat runs the same steps again and again.|Look for the word that means “do it again”.',
    'loop-3|“Repeat 4 times: Clap.” How many claps?|4 claps~star|2 claps~minus|8 claps~plus|0|Repeat 4 times makes 4 claps.|Count them: 1, 2, 3, 4.',
    'loop-4|“Repeat 2 times: Move 3 steps.” How many steps in all?|6 steps~move|5 steps~shuffle|3 steps~compass|0|2 times 3 steps is 6 steps.|Move 3 steps, then move 3 steps again.',
    'loop-5|Why do coders use a loop?|To do a job many times with less code~repeat|To make the robot stop~x|To make code longer~plus|0|A loop does a big job with one small block.|Compare writing “Jump” 10 times with “Repeat 10”.',
    'loop-6|Bolt must clap 5 times. Which one is best?|Repeat 5 times: Clap~repeat|Clap. Clap. Clap.~list|Repeat 5 times: Sit~box|0|Repeat 5 times: Clap makes 5 claps with one block.|Which one makes Bolt clap 5 times?',
    'loop-7|“Repeat 3 times: Move 1 step.” How far does Bolt go?|3 steps~move|1 step~target|2 steps~shuffle|0|Three repeats of 1 step is 3 steps.|1 step, then 2, then 3.',
    'loop-8|“Repeat 1 time: Jump.” How many jumps?|1 jump~bolt|0 jumps~x|2 jumps~plus|0|Repeat 1 time does it just one time.|One time means once.',
    'loop-9|A song has 3 verses. Each verse is 2 lines. “Repeat 3 times: Sing 2 lines.” How many lines?|6 lines~music|5 lines~list|3 lines~star|0|3 times 2 lines is 6 lines.|2 lines, then 2 more, then 2 more.',
    'loop-10|What goes inside a Repeat block?|The steps to do again~repeat|Nothing at all~x|Only a snack~food|0|The Repeat block holds the steps that run again and again.|The steps you want to repeat go inside it.',
    'loop-11|“Repeat 10 times: Blink.” How many blinks?|10 blinks~star|1 blink~target|20 blinks~plus|0|Repeat 10 times makes 10 blinks.|The number in Repeat is the count.',
    'loop-12|Which one of these is a loop?|Repeat 6 times: Step~repeat|Step once~move|Stop~lock|0|Repeat is a loop. It does the step 6 times.|A loop does the same thing again and again.',
    'loop-13|“Repeat 4 times: Move 2 steps.” How many steps in all?|8 steps~move|6 steps~list|4 steps~compass|0|4 times 2 steps is 8 steps.|Count up by 2s: 2, 4, 6, 8.',
    'loop-14|“Repeat 3 times: Clap 2 times.” How many claps in all?|6 claps~star|5 claps~music|3 claps~target|0|Each repeat has 2 claps. 2, 4, 6.|Count by 2s for each repeat.',
  ],
  events: [
    'evt-1|“When tapped: Jump.” What makes the robot jump?|A tap~phone|A nap~music|Nothing~x|0|When tapped means a tap starts the jump.|Look at the word “tapped”.',
    'evt-2|“When tapped: Say Hi.” When does the robot talk?|When you tap it~speaker|Every morning~star|Never~x|0|The tap is the event. It makes the robot say Hi.|What starts the block?',
    'evt-3|What is an event?|Something that happens, like a tap~bolt|A kind of sandwich~food|A colour~sparkles|0|An event is something that happens. A tap is one.|A tap or a click is an event.',
    'evt-4|Which block waits for you to tap?|When tapped~phone|Move 1 step~move|Turn left~turn-left|0|When tapped waits for your tap, then runs its steps.|Look for the word “tapped”.',
    'evt-5|“When tapped: Clap.” You tap 3 times. How many claps?|3 claps~star|1 clap~target|6 claps~plus|0|Each tap runs the block once. 3 taps make 3 claps.|One tap, one clap.',
    'evt-6|You tap a button in a game. The game starts. What is the event?|The tap~gamepad|The game~play|The colour of the button~sparkles|0|The tap is the event. It makes the game start.|What did you do to start it?',
    'evt-7|A doorbell rings. Someone opens the door. What is the event?|The doorbell ringing~music|The door~home|The door mat~map|0|The ring is the event. It makes someone open the door.|What happened first?',
    'evt-8|Your gadget says “When tapped: Play music.” Nobody taps it. What happens?|Nothing yet~phone|Music plays all day~music|It breaks~x|0|The gadget waits for a tap. No tap means it waits.|When tapped only runs after a tap.',
    'evt-9|Which one is NOT an event?|A colour~sparkles|A tap~phone|A click~gamepad|0|A colour does not happen. A tap and a click are events.|An event is something that happens.',
    'evt-10|“When clicked: Spin.” What starts the spin?|A click~gamepad|A sneeze~heart|A snack~food|0|When clicked means a click starts the spin.|Look at the word “clicked”.',
    'evt-11|“When tapped: Say Hello. Jump.” You tap once. What happens?|It says Hello, then jumps~speaker|It only jumps~bolt|Nothing at all~x|0|One tap runs every step inside. Say Hello, then Jump.|The tap runs all the steps in the block.',
    'evt-12|A robot only moves “When tapped”. You do not tap. What does it do?|It waits~phone|It moves~move|It jumps~bolt|0|It waits for the event. No tap, no move.|The block is waiting for a tap.',
    'evt-13|“When the bell rings: Open the door.” What must happen first?|The bell rings~music|The door opens~home|The bell stops~lock|0|The bell is the event. It comes first, then the door opens.|What makes the door open?',
    'evt-14|Why do games use events?|So the game reacts to the player~gamepad|So the game ignores you~x|So the game stays off~lock|0|Events let a tap or a click make something happen right away.|Think about tapping a button in a game.',
  ],
  choices: [
    'chc-1|“If it is raining, take an umbrella.” What does this mean?|Take an umbrella only if it rains~compass|Always take an umbrella~check|Never take an umbrella~x|0|If means it only happens when the answer is yes.|If it is not raining, you do not need it.',
    'chc-2|“If the light is red, stop.” The light is green. What do you do?|Go~arrow-right|Stop~x|Wait forever~lock|0|The light is not red, so the stop rule does not run.|Is the light red? No. So what happens?',
    'chc-3|In code, what does “if” check?|If something is true~question|If it is Tuesday~star|If the code is pretty~sparkles|0|If checks a question. If the answer is yes, the steps run.|It is about true or not true.',
    'chc-4|“If you are hungry, eat a snack.” You are hungry. What happens?|You eat a snack~food|Nothing happens~x|You go to sleep~music|0|You are hungry, so the if steps run.|Is the answer yes? Then do it.',
    'chc-5|A robot has “If it sees a wall, turn right.” It sees a wall. What does it do?|Turns right~turn-right|Moves forward~move|Stops for a nap~lock|0|It sees a wall, so it turns right.|The robot sees the wall. The rule is true.',
    'chc-6|A robot has “If it sees a wall, turn right.” It sees no wall. What does it do?|It does not turn right~x|It turns right anyway~turn-right|It turns left~turn-left|0|The rule is not true, so the robot skips those steps.|Is there a wall? No. So the turn does not run.',
    'chc-7|“If it is cold, wear a coat.” You wear a coat. Why?|Because it is cold~heart|Because it is hot~star|Because the coat is red~sparkles|0|A coat goes on when it is cold. The “if” decided.|Coats keep you warm.',
    'chc-8|Which word starts a choice in code?|If~question|Then~arrow-right|Hello~speaker|0|If starts a choice. If yes, do this.|It is a tiny word: I _.',
    'chc-9|Which one is a choice in real life?|If it is dark, turn on the light~bulb|Turn on the light~bolt|The light is bright~sparkles|0|“If it is dark, turn on the light” only happens when it is dark.|Look for the word “If”.',
    'chc-10|“If you finish your work, you can play.” You did NOT finish. What happens?|No play yet~lock|You play~gamepad|You finish the work~check|0|The rule is not true yet, so no play yet.|Did you finish? No.',
    'chc-11|“If the button is blue, press it.” The button is red. What do you do?|Do not press it~x|Press it~play|Paint it blue~wrench|0|The button is not blue, so you do not press it.|Is the button blue? No.',
    'chc-12|A game says “If you get 10 points, win!” You get 10 points. What happens?|You win~star|You lose~x|Nothing~lock|0|You got 10 points. The if is true, so you win!|Did you get 10 points? Yes.',
    'chc-13|An “if” checks a question. What kind of answer does it get?|True or false~check|Big or small~box|Red or blue~heart|0|An if checks something. The answer is true or false.|Think yes or no.',
    'chc-14|“If it is your birthday, sing.” Today is not your birthday. Does the robot sing?|No~x|Yes~music|Twice~plus|0|It is not your birthday, so the if steps do not run.|The if is only for a birthday.',
  ],
};
function parseBank(rows) {
  return rows.map((row) => {
    const [id, text, c1, c2, c3, correct, explain, hint] = row.split('|');
    return {
      id, text, correct: Number(correct), explain, hint,
      choices: [c1, c2, c3].map((part) => { const [cText, icon] = part.split('~'); return { text: cText, icon }; }),
    };
  });
}
const BANKS = {};
for (const key of BANK_SKILLS) BANKS[key] = parseBank(BANK_SOURCE[key]);

/* Ranks */

const RANKS = [
  { min: 8, word: 'Lightning', line: 'Perfect round! You are lightning fast.' },
  { min: 7, word: 'Flash', line: 'So close to perfect! One more try?' },
  { min: 5, word: 'Speedy', line: 'Zoom! You are quick.' },
  { min: 3, word: 'Sharp', line: 'Good thinking! You are getting sharp.' },
  { min: 0, word: 'Rookie', line: 'Nice try! Every coder starts here.' },
];

function getRank(score) {
  return RANKS.find((rank) => score >= rank.min) || RANKS[RANKS.length - 1];
}

/* Drill progress (own localStorage key, never the main save) */

function makeProfileDrill() {
  const best = {};
  for (const skill of SKILLS) best[skill.id] = 0;
  return { best, rounds: 0 };
}

function clampScore(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return 0;
  return Math.max(0, Math.min(ROUND_LENGTH, Math.round(number)));
}

function cleanStore(raw) {
  const clean = { version: 1, profiles: {} };
  const rawProfiles = raw && typeof raw === 'object' && raw.profiles && typeof raw.profiles === 'object' ? raw.profiles : {};
  for (const profile of CONFIG.PROFILES) {
    const record = makeProfileDrill();
    const saved = rawProfiles[profile.id];
    if (saved && typeof saved === 'object') {
      record.rounds = Math.max(0, Math.floor(Number(saved.rounds) || 0));
      if (saved.best && typeof saved.best === 'object') {
        for (const skill of SKILLS) record.best[skill.id] = clampScore(saved.best[skill.id]);
      }
    }
    clean.profiles[profile.id] = record;
  }
  return clean;
}

function loadStore() {
  try {
    const text = window.localStorage.getItem(DRILL_KEY);
    return cleanStore(text ? JSON.parse(text) : null);
  } catch (error) {
    return cleanStore(null);
  }
}

function saveStore() {
  try {
    window.localStorage.setItem(DRILL_KEY, JSON.stringify(store));
  } catch (error) {
    // Private mode or full storage: keep playing with the in-memory copy.
  }
}

function profileDrill(id) {
  if (!store.profiles[id]) store.profiles[id] = makeProfileDrill();
  return store.profiles[id];
}

function recordRound(id, pick, score) {
  const record = profileDrill(id);
  const previousBest = record.best[pick] || 0;
  const improved = score > previousBest;
  if (improved) record.best[pick] = score;
  record.rounds += 1;
  saveStore();
  return { best: record.best[pick], previousBest, improved, rounds: record.rounds };
}

function readActiveProfile() {
  let id = '';
  try { id = window.sessionStorage.getItem(CONFIG.ACTIVE_PROFILE_KEY) || ''; } catch (error) { id = ''; }
  if (getProfileMeta(id)) return id;
  const first = CONFIG.PROFILES[0];
  return first ? first.id : null;
}

/* App state */

const app = document.getElementById('drill-app');
const profileId = readActiveProfile();
const profileMeta = profileId ? getProfileMeta(profileId) : null;
let store = loadStore();

let screen = 'start';
let skillId = null;
let round = [];
let index = 0;
let answered = false;
let picked = -1;
let results = [];
let streak = 0;
let speaking = false;
let speechToken = 0;
let endInfo = null;
const timers = new Set();

/* ---------------- Small helpers ---------------- */

function addTimer(callback, delay) {
  const id = window.setTimeout(() => {
    timers.delete(id);
    callback();
  }, delay);
  timers.add(id);
  return id;
}

function clearTimers() {
  for (const id of timers) window.clearTimeout(id);
  timers.clear();
}

function shuffle(list) {
  const copy = list.slice();
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function prefersReducedMotion() {
  return typeof window !== 'undefined'
    && typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function buildRound(pick) {
  const pool = pick === 'mixed'
    ? BANK_SKILLS.flatMap((key) => BANKS[key])
    : BANKS[pick] || [];
  return shuffle(pool).slice(0, ROUND_LENGTH).map((question) => {
    const order = shuffle(question.choices.map((_, i) => i));
    return {
      ...question,
      choices: order.map((i) => question.choices[i]),
      correctIndex: order.indexOf(question.correct),
      bank: pick,
    };
  });
}

/* ---------------- Speech ("Hear it" reads only the question) ---------------- */

function currentQuestion() {
  return round[index] || null;
}

function updateHearUI() {
  const button = app.querySelector('[data-drill="hear"]');
  if (!button) return;
  button.classList.toggle('is-speaking', speaking);
  button.setAttribute('aria-pressed', speaking ? 'true' : 'false');
  button.innerHTML = speaking
    ? `${Art.icon('speaker')}<span class="hear-label">Stop</span><span class="hear-wave" aria-hidden="true"><i></i><i></i><i></i></span>`
    : `${Art.icon('speaker')}<span class="hear-label">Hear it</span>`;
}

function setHearNote(message) {
  const note = app.querySelector('[data-drill="hear-note"]');
  if (note) note.textContent = message || '';
}

function stopSpeech() {
  speechToken += 1;
  speaking = false;
  Speech.stop();
  updateHearUI();
}

function toggleHear() {
  const question = currentQuestion();
  if (!question) return;
  const text = question.text;

  if (speaking) {
    stopSpeech();
    return;
  }

  setHearNote('');
  speechToken += 1;
  const token = speechToken;
  speaking = true;
  updateHearUI();

  const accepted = Speech.speak(text, {
    voiceURI: State.getSettings().voiceURI,
    onStart: () => {
      if (token !== speechToken) return;
      speaking = true;
      updateHearUI();
    },
    onEnd: () => {
      if (token !== speechToken) return;
      speaking = false;
      updateHearUI();
    },
    onError: () => {
      if (token !== speechToken) return;
      speaking = false;
      updateHearUI();
      setHearNote('Read aloud is not ready on this device.');
    },
  });

  if (!accepted && token === speechToken) {
    speaking = false;
    updateHearUI();
    setHearNote('Read aloud is not ready on this device.');
  }
}

/* ---------------- Start screen ---------------- */

function renderStart() {
  clearTimers();
  stopSpeech();
  document.body.classList.remove('has-modal');
  screen = 'start';
  skillId = null;
  round = [];
  index = 0;
  answered = false;
  picked = -1;
  results = [];
  streak = 0;
  endInfo = null;

  if (!profileMeta) {
    app.innerHTML = `<section class="view drill-view" data-screen="start">
    <header class="drill-topbar drill-topbar--start">
      <a class="btn btn--ghost btn--small drill-back" href="index.html">${Art.icon('chevron-left')}<span>Back</span></a>
      <a class="grownup-link" href="grownups.html">${Art.icon('users')}<span>Grown-ups</span></a>
    </header>
    <main class="lesson-main drill-main" id="drill-main" tabindex="-1">
      <div class="drill-hero">
        <span class="drill-hero__badge" aria-hidden="true">${Art.icon('bolt')}</span>
        <h1 class="drill-title">Lightning Round</h1>
        <p class="drill-tagline">Pick a skill. 8 fast questions. Beat your best!</p>
      </div>
      <section class="lesson-card drill-pick-card drill-noplayer" aria-labelledby="drill-noplayer-title">
        <div class="drill-noplayer__art" aria-hidden="true">${Art.mascot({ wave: false })}</div>
        <h2 class="drill-pick-title" id="drill-noplayer-title">Make your character first</h2>
        <p class="drill-noplayer__text">Go to the home screen and make a character. Then come back and play!</p>
        <a class="btn btn--primary" href="index.html">${Art.icon('play')}<span>Make your character</span></a>
      </section>
    </main>
  </section>`;
    window.scrollTo(0, 0);
    return;
  }

  const record = profileDrill(profileId);
  const skillButtons = SKILLS.map((skill) => {
    const best = record.best[skill.id] || 0;
    const bestText = best > 0 ? `Best ${best}/8` : 'New!';
    return `<button type="button" class="drill-skill" data-drill="skill" data-skill="${skill.id}" style="--sk-bg:${skill.bg};--sk-accent:${skill.accent};--sk-deep:${skill.deep}">
      <span class="drill-skill__icon">${Art.icon(skill.icon)}</span>
      <span class="drill-skill__text">
        <span class="drill-skill__name">${escapeHTML(skill.name)}</span>
        <span class="drill-skill__blurb">${escapeHTML(skill.blurb)}</span>
      </span>
      <span class="drill-skill__side">
        <span class="drill-skill__best${best > 0 ? ' is-set' : ''}">${escapeHTML(bestText)}</span>
        <span class="drill-skill__go">${Art.icon('chevron-right')}</span>
      </span>
    </button>`;
  }).join('');

  app.innerHTML = `<section class="view drill-view" data-screen="start">
    <header class="drill-topbar drill-topbar--start">
      <a class="btn btn--ghost btn--small drill-back" href="index.html">${Art.icon('chevron-left')}<span>Back</span></a>
      <a class="grownup-link" href="grownups.html">${Art.icon('users')}<span>Grown-ups</span></a>
    </header>
    <main class="lesson-main drill-main" id="drill-main" tabindex="-1">
      <div class="drill-hero">
        <span class="drill-hero__badge" aria-hidden="true">${Art.icon('bolt')}</span>
        <h1 class="drill-title">Lightning Round</h1>
        <p class="drill-tagline">Pick a skill. 8 fast questions. Beat your best!</p>
      </div>
      <p class="drill-who">
        <span class="drill-who__avatar" aria-hidden="true">${Character.svg(profileMeta.look)}</span>
        <span>Playing as <strong>${escapeHTML(profileMeta.name)}</strong></span>
      </p>
      <section class="lesson-card drill-pick-card" aria-labelledby="drill-pick-title">
        <h2 class="drill-pick-title" id="drill-pick-title">Pick your skill</h2>
        <div class="drill-skills">${skillButtons}</div>
      </section>
      <p class="drill-footnote">Grown-ups can check progress in the <a href="grownups.html">grown-up corner</a>.</p>
    </main>
  </section>`;

  window.scrollTo(0, 0);
}

/* ---------------- Round screen ---------------- */

function streakText() {
  if (streak <= 0) return 'Streak 0';
  return `${streak} in a row!`;
}

function dotsHTML() {
  let dots = '';
  for (let i = 0; i < ROUND_LENGTH; i += 1) {
    let cls = 'dot';
    if (i < results.length) cls += results[i] ? ' dot--done dot--right' : ' dot--wrong';
    else if (i === index) cls += ' dot--current';
    dots += `<span class="${cls}"></span>`;
  }
  return dots;
}

function answersHTML(question) {
  return question.choices.map((choice, i) => {
    const isPicked = answered && i === picked;
    const isRight = answered && i === question.correctIndex;
    const classes = ['drill-answer'];
    if (isRight) classes.push('is-correct');
    if (isPicked && !isRight) classes.push('is-wrong');
    let mark = '';
    if (isRight) mark = `<span class="drill-mark">${Art.icon('check')}</span>`;
    else if (isPicked) mark = `<span class="drill-mark">${Art.icon('x')}</span>`;
    return `<button type="button" class="${classes.join(' ')}" data-drill="answer" data-index="${i}"${answered ? ' disabled' : ''}>
      <span class="choice-letter">${LETTERS[i]}</span>
      <span class="choice-icon">${Art.icon(choice.icon)}</span>
      <span class="drill-answer__text">${escapeHTML(choice.text)}</span>
      ${mark}
    </button>`;
  }).join('');
}

function feedbackHTML(question) {
  if (!answered) return '';
  if (picked === question.correctIndex) {
    return `<div class="quiz-feedback quiz-feedback--correct drill-feedback" data-drill="feedback" role="status" tabindex="-1">${Art.icon('check')}<p>${escapeHTML(question.explain)}</p></div>`;
  }
  return `<div class="quiz-feedback quiz-feedback--wrong drill-feedback" data-drill="feedback" role="status" tabindex="-1">${Art.icon('bulb')}<p>${escapeHTML(question.hint)}</p></div>`;
}

function renderRound({ animate = true, focus = '' } = {}) {
  const question = currentQuestion();
  if (!question) return;
  const skill = getSkill(skillId);
  const isLast = index === ROUND_LENGTH - 1;
  const entering = animate && !prefersReducedMotion();

  app.innerHTML = `<section class="view drill-view" data-screen="round">
    <header class="drill-topbar">
      <button type="button" class="icon-btn drill-exit" data-drill="exit" aria-label="Leave round">${Art.icon('chevron-left')}</button>
      <div class="drill-progress">
        <div class="progress-dots drill-dots" role="progressbar" aria-valuemin="1" aria-valuemax="${ROUND_LENGTH}" aria-valuenow="${index + 1}" aria-valuetext="Question ${index + 1} of ${ROUND_LENGTH}" aria-label="Round progress">${dotsHTML()}</div>
      </div>
      <span class="drill-streak${streak >= 2 ? ' is-hot' : ''}" role="status"><span class="drill-streak__icon" aria-hidden="true">${Art.icon('bolt')}</span><span>${escapeHTML(streakText())}</span></span>
    </header>
    <main class="lesson-main drill-main" id="drill-main" tabindex="-1">
      <div class="lesson-card drill-card${entering ? ' is-entering' : ''}" data-drill="card" tabindex="-1">
        <div class="step-head drill-head">
          <span class="step-kicker step-kicker--quiz" style="background:${skill.bg}">${Art.icon(skill.icon)}<span>${escapeHTML(skill.name)}</span></span>
          <p class="drill-count">Question ${index + 1} of ${ROUND_LENGTH}</p>
        </div>
        <h1 class="drill-question" id="drill-question">${escapeHTML(question.text)}</h1>
        <div class="hear-row">
          <button type="button" class="hear-btn" data-drill="hear" aria-pressed="false" title="Read the question aloud">${Art.icon('speaker')}<span class="hear-label">Hear it</span></button>
          <span class="hear-note" data-drill="hear-note" role="status"></span>
        </div>
        <div class="drill-answers" role="group" aria-label="Answer choices">${answersHTML(question)}</div>
        ${feedbackHTML(question)}
      </div>
    </main>
    <footer class="lesson-dock drill-dock">
      <button type="button" class="btn btn--primary btn--next" data-drill="next"${answered ? '' : ' disabled'}>${isLast ? `${Art.icon('star')}<span>See my score!</span>` : `<span>Next</span>${Art.icon('arrow-right')}`}</button>
    </footer>
  </section>`;

  if (entering) addTimer(() => {
    const card = app.querySelector('[data-drill="card"]');
    if (card) card.classList.remove('is-entering');
  }, 420);

  if (!Speech.isSupported()) setHearNote('Read aloud is not available in this browser.');

  if (focus === 'feedback') {
    const feedback = app.querySelector('[data-drill="feedback"]');
    if (feedback) {
      try { feedback.focus({ preventScroll: true }); } catch (error) { /* ignore */ }
    }
  } else if (focus === 'card') {
    const card = app.querySelector('[data-drill="card"]');
    if (card) {
      try { card.focus({ preventScroll: true }); } catch (error) { /* ignore */ }
    }
  }
}

/* ---------------- End screen ---------------- */

function bestLineHTML() {
  const skill = getSkill(endInfo.skillId);
  const { score, best, improved, rounds } = endInfo;
  let line = '';
  if (improved && score > 0) {
    line = `<span class="drill-new-best">${Art.icon('sparkles')}<span>New best!</span></span> `;
  }
  line += `Best for ${escapeHTML(skill.name)}: <strong>${best} out of ${ROUND_LENGTH}</strong>`;
  return `${line}<span class="drill-rounds">Rounds played: ${rounds}</span>`;
}

function renderEnd() {
  const skill = getSkill(endInfo.skillId);
  const rank = getRank(endInfo.score);
  const marks = results.map((right) => (
    `<span class="drill-mark-dot ${right ? 'is-right' : 'is-miss'}" aria-hidden="true">${Art.icon(right ? 'check' : 'x')}</span>`
  )).join('');

  app.innerHTML = `<div class="lesson-celebration drill-end" data-drill="end">
    <div class="celebrate-card drill-end-card" role="dialog" aria-modal="true" aria-labelledby="drill-end-title">
      <p class="celebrate-kicker">${Art.icon('bolt')}<span>Round complete!</span></p>
      <div class="celebrate-mascot">${Art.mascot()}</div>
      <h2 class="celebrate-title" id="drill-end-title">${escapeHTML(rank.word)}!</h2>
      <p class="celebrate-rank-line">${escapeHTML(rank.line)}</p>
      <p class="celebrate-text">You got <strong>${endInfo.score} out of ${ROUND_LENGTH}</strong> right in <strong>${escapeHTML(skill.name)}</strong>.</p>
      <div class="drill-score-row" role="img" aria-label="${endInfo.score} of ${ROUND_LENGTH} right">${marks}</div>
      <p class="drill-best-line">${bestLineHTML()}</p>
      <div class="drill-end-actions">
        <button type="button" class="btn btn--primary" data-drill="again">${Art.icon('repeat')}<span>Play again</span></button>
        <button type="button" class="btn btn--ghost" data-drill="skills">${Art.icon('shuffle')}<span>Choose another skill</span></button>
        <a class="btn btn--ghost" href="index.html#/map">${Art.icon('map')}<span>Back to the map</span></a>
      </div>
    </div>
  </div>`;

  const overlay = app.querySelector('[data-drill="end"]');
  document.body.classList.add('has-modal');
  window.requestAnimationFrame(() => {
    if (overlay) overlay.classList.add('is-open');
  });

  Celebrate.confetti({ count: 78 });
  Sound.play('fanfare');

  addTimer(() => {
    const again = app.querySelector('[data-drill="again"]');
    if (again) {
      try { again.focus({ preventScroll: true }); } catch (error) { /* ignore */ }
    }
  }, 80);
}

/* ---------------- Game flow ---------------- */

function startRound(pick) {
  clearTimers();
  stopSpeech();
  document.body.classList.remove('has-modal');
  skillId = pick;
  round = buildRound(pick);
  index = 0;
  answered = false;
  picked = -1;
  results = [];
  streak = 0;
  endInfo = null;
  screen = 'round';
  Sound.unlock();
  Sound.play('pop');
  window.scrollTo(0, 0);
  renderRound({ animate: true, focus: 'card' });
}

function handleAnswer(choiceIndex) {
  if (screen !== 'round' || answered) return;
  const question = currentQuestion();
  if (!question || choiceIndex < 0 || choiceIndex >= question.choices.length) return;

  answered = true;
  picked = choiceIndex;
  const right = choiceIndex === question.correctIndex;
  results.push(right);
  if (right) {
    streak += 1;
    Sound.play('star');
  } else {
    streak = 0;
    Sound.play('oops');
  }
  stopSpeech();
  renderRound({ animate: false, focus: 'feedback' });
  if (right) {
    const card = app.querySelector('[data-drill="card"]');
    if (card) Celebrate.sparkles(card, { count: 12, originX: 50, originY: 34, spread: 120 });
  }
}

function handleNext() {
  if (screen !== 'round' || !answered) return;
  stopSpeech();
  Sound.play('tap');
  if (index < round.length - 1) {
    index += 1;
    answered = false;
    picked = -1;
    window.scrollTo(0, 0);
    renderRound({ animate: true, focus: 'card' });
    return;
  }
  finishRound();
}

function finishRound() {
  const score = results.filter(Boolean).length;
  const info = recordRound(profileId, skillId, score);
  endInfo = { score, skillId, ...info };
  screen = 'end';
  renderEnd();
}

/* ---------------- Events ---------------- */

function onClick(event) {
  const target = event.target.closest('[data-drill]');
  if (!target || !app.contains(target)) return;
  const action = target.dataset.drill;

  if (action === 'skill') {
    startRound(target.dataset.skill);
  } else if (action === 'exit') {
    Sound.play('click');
    renderStart();
  } else if (action === 'hear') {
    toggleHear();
  } else if (action === 'answer') {
    handleAnswer(Number(target.dataset.index));
  } else if (action === 'next') {
    if (!target.disabled) handleNext();
  } else if (action === 'again') {
    startRound(skillId);
  } else if (action === 'skills') {
    Sound.play('click');
    renderStart();
  }
}

app.addEventListener('click', onClick);
window.addEventListener('pagehide', () => { stopSpeech(); });

/* ---------------- Boot ---------------- */

Sound.setEnabled(State.getSettings().soundOn !== false);
renderStart();

// Small handle for debugging in the console, like the other pages.
window.CodeQuestDrill = {
  getState() {
    const question = currentQuestion();
    return {
      screen,
      skillId,
      index,
      answered,
      results: results.slice(),
      streak,
      questionId: question ? question.id : null,
      correctIndex: question ? question.correctIndex : -1,
    };
  },
};
