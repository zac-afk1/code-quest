# Code Quest

A playful learn-to-code site for kids aged 8–9, made for iPhone Safari first and fine at 390 px wide.
Base build **v0.1.0**. Plain HTML, CSS, and JavaScript. No build step, no frameworks, no image or audio files.

- **Live site:** https://zac-afk1.github.io/code-quest/
- **Grown-up corner:** https://zac-afk1.github.io/code-quest/grownups.html (also linked from the home and map screens)

## Run locally

Open `index.html` directly, or serve the folder:

```bash
python3 -m http.server 3000
# http://localhost:3000/
```

Use a server rather than `file://` when testing, because the app uses ES modules.

## What works in the base

- **Home:** two profiles, **Pip** (fox) and **Dot** (robot), each with separate progress saved in `localStorage` under one key (`codeQuest.save.v1`).
- **Quest map:** 4 worlds and 7 quests. Only **What Is Code?** is playable; the other 6 are locked "coming soon" stops.
- **Lesson engine:** progress dots, lesson art drawn in code, Hear it read-aloud, quizzes, playground step, stars, celebration, replay.
- **Playground:** Move, Turn left, Turn right, Repeat N blocks. Bolt runs the program on a grid. Program and solved state are saved per profile and restored on reload.
- **Grown-up corner:** typed 6th-grade gate question, sound on/off, read-aloud voice picker + Test, per-child progress, reset one child's progress.
- **Touches:** Web Audio sound effects, speech synthesis, confetti and sparkles, Bit the fox mascot and Bolt the robot, all drawn in SVG/CSS.

## File ownership

Each file has one concern. In a swarm, give each file one owner at a time.

| File | Owns | Notes for editors |
| --- | --- | --- |
| `index.html` | App shell for home, map, and lessons | `#app`, `#modal-root`, `#fx-layer`, meta tags, favicon as inline SVG. Loads `js/app.js`. |
| `grownups.html` | Grown-up corner shell | Loads `js/grownups.js`. |
| `css/style.css` | Stylesheet entry | Imports the three CSS parts below in cascade order. Keep HTML linked to this file. |
| `css/base.css` | Styles part 1 | Design tokens, reset, shared UI, scenery, home, and quest map (including world themes). |
| `css/lesson.css` | Styles part 2 | Modals, toast, effects, lesson engine, celebration, and playground. |
| `css/grownups.css` | Styles part 3 | Grown-up gate and panel, then all keyframes, responsive rules, and `prefers-reduced-motion`. Edit here for screen-size changes. |
| `js/config.js` | Constants and profiles | App version, storage keys, the two built-in profiles. No DOM code. |
| `js/state.js` | The single save file | Only module that reads/writes `localStorage`. Save schema, sanitizing, lesson records, playground records, settings, summaries, reset. |
| `js/lessons.js` | **All world and lesson content** | Add or edit lessons and worlds here only. Includes read-aloud text rule and lookup helpers. |
| `js/app.js` | App router and home/map screens | Hash routes `#/home`, `#/map`, `#/lesson/<id>`. Profile pick, trail drawing, coming-soon modal, mounts `LessonEngine`. |
| `js/lesson-engine.js` | Lesson player | Steps, dots, Hear it, quiz UI, star scoring, saving completion, celebration, replay. Mounts `Playground` for playground steps. |
| `js/playground.js` | Block playground component | Block palette, nested Repeat, Bolt grid runner, hint after two failed runs, save callbacks. Reusable outside lessons. |
| `js/ui.js` | Shared UI helpers | `escapeHTML`, `starsHTML`, focus-trapped modal (`openModal`), `toast`. |
| `js/art.js` | All artwork | Inline SVG icons, Bit, avatars, Bolt, lesson scenes, sky and map backdrops. No image files. |
| `js/audio.js` | Sound effects | Web Audio tones only. `Sound.play(name)`. Audio context starts on the first tap. |
| `js/speech.js` | Read-aloud engine | Voice list, Safari-friendly auto voice, `speak`, `stop`. Does not choose lesson text. |
| `js/celebrate.js` | Confetti and sparkles | DOM + CSS effects. Both respect reduced-motion settings. |
| `js/grownups.js` | Gate and grown-up panel | Gate question bank, settings, voice picker, progress cards, reset confirmation. |
| `README.md` | This guide | Update it when you add a step type, save field, or public API. |

## Add a lesson: one data entry

Open `js/lessons.js` and add one object to `LESSONS`. The map, lesson numbering, star totals, lesson engine, and grown-up panel all read from this array automatically. No other file needs to change when you reuse an existing step type and art scene.

```js
{
  id: 'loops',                      // unique, a-z 0-9 _ -, max 64 chars
  worldId: 'code-powers',           // must match a WORLDS id
  title: 'Loops',
  blurb: 'Repeat steps to save time and code like a whiz.',
  icon: 'repeat',                   // Art.icon name
  status: 'available',              // or 'coming-soon'
  minutes: 6,                       // shown in the coming-soon modal
  maxStars: 3,                      // optional, default 3
  steps: [ /* see step types below */ ],
}
```

- Map order = array order. Lesson number = position + 1. `world.number` is the "WORLD n" label.
- To add a world, add an entry to `WORLDS`: `{ id, number, title, tagline, icon, theme }`.
  Existing themes: `gold`, `mint`, `grape`, `sky` (the `sky` theme is styled for the fourth world in `css/base.css`).
- Change a placeholder lesson to playable by setting `status: 'available'` and adding `steps`.
- A lesson with no `steps` throws when mounted. Keep at least one step.

### Step types

The engine supports three step types. Each step needs a unique `id` inside its lesson.

| Type | Fields | Behaviour |
| --- | --- | --- |
| `teach` | `id`, `type`, `label`, `title`, `text`, `art`, `artCaption?` | Shows short text and a code-drawn scene. "Hear it" reads only `text`. |
| `quiz` | `id`, `type`, `label`, `title`, `question`, `choices`, `explain`, `wrongHint?` | Choices: `{ id, text, icon?, correct? }`, 2–6 choices, ids `a`–`f`, exactly one with `correct: true`. Wrong choices are crossed out and can be retried; correct answer unlocks Next. "Hear it" reads only `question`. |
| `playground` | `id`, `type`, `label`, `title`, `text`, `playground`, `requireGoal?`, `hint?` | Shows text and mounts `Playground`. Next unlocks when the goal is reached (unless `requireGoal: false`). "Hear it" reads only `text`. A saved solved state counts when replaying. |

Example quiz step:

```js
{
  id: 'quiz-what',
  type: 'quiz',
  label: 'Quick check',
  title: 'Pick the best answer',
  question: 'What is code?',
  choices: [
    { id: 'a', text: 'A list of steps for a computer', icon: 'list', correct: true },
    { id: 'b', text: 'A kind of sandwich', icon: 'food' },
    { id: 'c', text: 'A song a computer sings', icon: 'music' },
  ],
  explain: 'Yes! Code is a list of steps that tells a computer what to do.',
  wrongHint: 'Not quite. Think about the steps that tell a computer what to do.',
}
```

### Playground config

`step.playground` is passed to `Playground.mount`. All fields except `id` are optional.

| Field | Default | Limits / shape |
| --- | --- | --- |
| `id` | `'playground'` | Unique save id: a-z 0-9 _ -, max 64 chars. Saved under `profiles[profileId].playgrounds[id]`. |
| `cols`, `rows` | `5` | 2–8 each. |
| `start` | `{ col: 0, row: 0, facing: 'east' }` | `facing`: `north`, `east`, `south`, or `west`. |
| `goal` | `{ col: 0, row: 0 }` | If same cell as start, moved one cell right automatically. |
| `obstacles` | `[]` | Array of `{ col, row }`. Cells on start or goal are ignored. |
| `allowRepeat` | `true` | Set `false` to hide the Repeat block. |
| `maxRepeat` | `5` | 1–9. |
| `maxBlocks` | `24` | 4–40 total blocks, including blocks inside repeats. |
| `maxActions` | `80` | 10–200 expanded actions. |
| `winText` | `'You did it! Bolt reached the star!'` | Success message. |
| `hint` | `''` | Shown after two failed runs of the same program. |
| `ariaLabel` | auto | Describe the grid for screen readers. Bolt's live position is appended automatically. |

Program JSON saved to the save file:

```js
[
  { type: 'repeat', times: 3, body: [{ type: 'move' }] },
  { type: 'turn-left' },
  { type: 'repeat', times: 2, body: [{ type: 'move' }] },
]
```

Block types: `move`, `turn-left`, `turn-right`, `repeat` (nested repeats are allowed, max depth 3). Reuse this component for games later:

```js
const pg = Playground.mount(containerEl, config, {
  state: saved,                         // { program, solved } or null
  onChange: ({ program, solved }) => {}, // called on every edit and solve
  onSolved: () => {},                    // called when Bolt reaches the star
});
pg.getProgram(); pg.getSolved(); pg.run(); pg.destroy();
Playground.expandProgram(program);      // flat action list, handy for tests
```

### Stars

A lesson gives up to `maxStars` (default 3):

1. **Finish** the last step.
2. **Perfect quiz:** every quiz step was answered right on the first try.
3. **Playground solver:** every required playground step is solved.

`State.completeLesson` keeps the best star score and counts plays. The celebration shows the best score and tells the child to play again if stars remain. "Play again" restarts at step 1 with fresh quizzes; saved stars and the saved playground stay.

### Art for lessons

- Existing scenes for `step.art`: `code-bubble`, `code-everywhere`, `steps-order`.
- Add a new scene by writing a function in `js/art.js` and adding a `case` in `scene(name)`.
- Existing icon names: `star`, `lock`, `arrow-left`, `arrow-right`, `chevron-left`, `chevron-right`, `play`, `speaker`, `check`, `x`, `plus`, `minus`, `reset`, `trash`, `compass`, `bolt`, `bulb`, `wrench`, `sparkles`, `flag`, `question`, `box`, `move`, `turn-left`, `turn-right`, `repeat`, `list`, `food`, `music`, `shuffle`, `back`, `target`, `users`, `settings`, `gamepad`, `phone`, `robot`, `code`, `map`, `home`, `heart`.
- `playground.hint` is shown inside the Playground after two failed runs of the same program.

## Save data and shared APIs

### Save shape

One key in `localStorage`: `codeQuest.save.v1`.

```json
{
  "version": 1,
  "settings": { "soundOn": true, "voiceURI": "" },
  "profiles": {
    "pip": {
      "lessons": {
        "what-is-code": { "completed": true, "stars": 3, "plays": 1, "lastPlayedAt": "2026-12-29T17:00:00.000Z" }
      },
      "playgrounds": {
        "first-steps-star": { "program": [], "solved": true, "updatedAt": "2026-12-29T17:00:00.000Z" }
      }
    },
    "dot": { "lessons": {}, "playgrounds": {} }
  },
  "updatedAt": "2026-12-29T17:00:00.000Z"
}
```

- `settings.voiceURI` is `''` for Auto (Safari/device voice), or a voice's `voiceURI`/name.
- Session-only keys (not progress): `codeQuest.activeProfile` and `codeQuest.grownupOk` in `sessionStorage`.
- **Keep one save key.** For new saved data (for example gadgets), add an additive field to each profile in `makeProfileProgress()` and sanitize it in `sanitizeSave()` in `js/state.js`. Keep existing fields so current saves continue to load. Do not add new `localStorage` keys.
- Missing or broken JSON falls back to a clean save. If `localStorage` is blocked, the app keeps an in-memory copy for the session.

### `State` (`js/state.js`)

| Method | Returns / does |
| --- | --- |
| `State.load()` / `State.reload()` | Read the save from `localStorage` into the cache and return it. |
| `State.getSave()` | Cached save object. |
| `State.getSettings()` | `{ soundOn, voiceURI }`. |
| `State.setSetting(key, value)` | Accepts `soundOn` or `voiceURI`; saves and returns the stored value. |
| `State.getLessonProgress(profileId, lessonId)` | `{ completed, stars, plays, lastPlayedAt }`. |
| `State.completeLesson(profileId, lessonId, { stars, maxStars })` | Saves completion; returns `{ record, earned, improved, firstCompletion }`. Keeps best stars. |
| `State.getPlayground(profileId, playgroundId)` | Cloned `{ program, solved, updatedAt }` or `null`. |
| `State.savePlayground(profileId, playgroundId, data)` | Saves a cloned record with a fresh `updatedAt`. |
| `State.getSummary(profileId, lessonIds)` | `{ stars, completed, total }` for the given lesson ids. |
| `State.resetProfile(profileId)` | Clears that child's `lessons` and `playgrounds`. Settings stay. |

### `Speech` (`js/speech.js`)

- `Speech.isSupported()`, `Speech.getVoices()`, `Speech.getAutoVoice()`, `Speech.onChange(listener)`.
- `Speech.speak(text, { voiceURI, onStart, onEnd, onError })`, `Speech.stop()`.
- Auto picks the first installed match from Samantha, Alex, Karen, Moira, Daniel, Tessa, Google US English, Microsoft Aria, then any en-US voice, then the device default.
- `getReadAloudText(step)` in `js/lessons.js` is the single rule for what "Hear it" may read: quiz → `question`; teach and playground → `text`. Do not pass titles, labels, choices, or star messages to `Speech.speak` from lessons.
- Save the chosen voice with `State.setSetting('voiceURI', uri)`.

### `Sound` (`js/audio.js`)

`Sound.play(name)`, `Sound.setEnabled(bool)`, `Sound.isEnabled()`, `Sound.unlock()`.
Names: `tap`, `click`, `step`, `turn`, `pop`, `star`, `unlock`, `win`, `fanfare`, `oops`, `bump`. Unknown names play `click`. Sound is optional: errors are swallowed.

### `UI` (`js/ui.js`)

- `UI.escapeHTML(value)` (alias `UI.escapeAttr`).
- `UI.starsHTML(stars, max = 3, extraClass = '')` returns star icons.
- `UI.openModal({ kicker, title, content, actions, className, dismissible, dismissValue, initialFocus })` returns a Promise that resolves with the chosen action's `value` (or `dismissValue`). Actions: `{ label, value, variant: 'primary' | 'ghost' | 'danger', icon? }`. Focus is trapped and restored.
- `UI.closeModal(value)` and `UI.toast(message, { duration = 2400 })`.

### `Art` (`js/art.js`)

`Art.icon(name, className?)`, `Art.mascot()`, `Art.avatar('fox' | 'robot')`, `Art.avatarFox()`, `Art.avatarRobot()`, `Art.bolt()`, `Art.scene(name)`, `Art.homeBackdrop()`, `Art.mapBackdrop()`, `Art.sun()`, `Art.cloud()`. Everything is inline SVG; no image files.

### `Celebrate` (`js/celebrate.js`)

`Celebrate.confetti({ count, duration })` and `Celebrate.sparkles(container, { count, originX, originY, spread })`. Both do nothing when the device asks for reduced motion.

### `LessonEngine` and `Playground` mounting

```js
const engine = LessonEngine.mount(containerEl, lessonId, {
  profileId: 'pip',
  onExit: () => {}, // called when the child taps the back button
});
engine.getState(); // { lessonId, stepIndex, finished }
engine.destroy();
```

`Playground.mount` is documented under "Playground config" above.

### App handles

For debugging in the console:

- On `index.html`: `window.CodeQuest = { version, State, Lessons, navigate }`.
- On `grownups.html`: `window.CodeQuestGrownups = { version, State, Speech }`.

## Grown-up gate and panel

- Gate questions live in `GATE_QUESTIONS` in `js/grownups.js`: six 6th-grade questions (percent, fraction, area, simple algebra). One is picked at random per visit. Answers are numbers; spaces, commas, and `$` signs are ignored before checking.
- A hint appears after 2 wrong answers. A correct answer sets the session key `codeQuest.grownupOk`; reloading the same tab keeps the panel open. A new tab or browser asks again.
- This is a barrier for children, not real security. The site is static and all code is visible in the browser.
- Settings are saved in the single save key. Sound off mutes Web Audio effects but "Hear it" read-aloud stays available. Reset asks for confirmation, clears only that child's quests and playground, and keeps settings.

## Rules for the swarm

1. **One owner per file at a time.** Put lesson content in `js/lessons.js`; put art in `js/art.js`; put save logic in `js/state.js`.
2. **No build step, no packages, no frameworks, no external requests, no image or audio files.** Art is SVG/CSS/canvas; sound is Web Audio; speech is the browser's speech synthesis.
3. **iPhone Safari first, 390 px wide.** Check every change at 390 × 844. Keep touch targets large, text short and friendly, and respect `prefers-reduced-motion`.
4. **Keep one save key and keep old saves loading.** New profile data goes in `profiles[id]` through `state.js`. Do not rename existing fields or keys.
5. **Keep "Hear it" limited to lesson text.** Use `getReadAloudText` and never read UI labels.
6. **Keep the gate and panel working.** New settings belong in the grown-up panel, not on the child screens.
7. **New step types or a gadget builder** need coordinated edits in `js/lesson-engine.js` (and `css/lesson.css`, `js/state.js` for saved data). Prefer reusing `Playground` or adding a new step type over changing the existing three.
8. **Before you push:** test the changed flow in a browser at 390 px, reload to confirm saves, and check the console for errors. Do not commit screenshots or test artifacts.

## What was tested

Tested in the cloud browser at 390 × 844 (plus 320 and 1024 px layout checks):

- Home, profile pick, map, lesson 1 from start to finish, both stars outcomes (3 stars and 2 stars), replay, and map/panel updates.
- Quiz wrong answer, retry, hint on playground after two misses, bump, reset Bolt, clear, repeat blocks, Run, solved state.
- Reload persistence for progress and the saved playground program.
- Grown-up gate: wrong answers, hint after two wrong answers, correct typed answer, session reload, settings (sound toggle and voice picker/Test), reset with Cancel then confirm, other child unchanged.
- No browser console errors or warnings in the tested flows. No horizontal overflow at 390 px.

Not tested here:

- Real iPhone Safari speech voices and audio output (the cloud browser uses Chromium; Safari picks its own on-device voice in Auto).
- Sync across devices or browsers: progress stays in this browser's `localStorage`.
