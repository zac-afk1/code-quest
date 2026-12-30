# Code Quest

A playful learn-to-code site for kids, designed for a phone first. Plain HTML, CSS, and JavaScript. No build step, no frameworks, no packages, no image or audio files. All art is drawn in code.

- **Site for kids:** https://zac-afk1.github.io/code-quest/
- **Grown-up corner:** https://zac-afk1.github.io/code-quest/grownups.html (also linked from the home and map screens)
- **Lightning Round:** https://zac-afk1.github.io/code-quest/drill.html
- **Repo / branch:** `zac-afk1/code-quest`, branch `main`. GitHub Pages serves the site from the repo root.

The home screen pill and meta description in `index.html` say **“Ages 8–9”** and the site is built for young readers. See “Open questions” at the end about the age range.

## Run locally

Open `index.html` directly, or serve the folder:

```bash
python3 -m http.server 3000
# http://localhost:3000/
```

Use a server rather than `file://` when testing, because the app uses ES modules.

## What is on the site

- **Home (`index.html`):** a character creator (name, buddy, body colour, hat, face extra) that saves each kid’s own progress in `localStorage`. A fresh save has no players until a kid makes one. A banner links to **Bit’s Arcade**.
- **Quest map (`index.html#/map`):** shows the worlds and lessons from `js/lessons.js`. Playable lessons open the lesson engine. Lessons with `status: 'coming-soon'` open a “coming soon” dialog. An arcade banner links to `#/arcade`.
- **Lesson engine:** progress dots, drawn art, a **Hear it** read-aloud button, quizzes, playground steps, gadget steps, typed-code steps, stars, a celebration overlay, and replay.
- **Playground (“Bolt’s Code Pad”, `js/playground.js`):** the child taps blocks to build a program, presses Run, and watches Bolt move on a grid. Includes a **See the code** toggle. Programs and solved state are saved per profile.
- **Gadget builder (“My Gadget”, `js/gadget.js`):** the child picks a gadget (Pet, Light, Alarm, Music, Counter), adds blocks, presses Play or taps the gadget, and sees it react. Includes **See the code**. Saves under its own key.
- **Type It (`js/typeit.js`, parser in `js/typeit-parse.js`):** the child types real code words (`move`, `left`, `right`, `repeat N`, `if blocked`, `else`, `end`) into a code box with helper keys and runs them on a grid. World 8 adds `teach NAME ... end` commands and command calls. Saves under its own key.
- **Bit’s Arcade (`index.html#/arcade`, `js/arcade.js`):** five quick mini games: Bit’s Trail (steps), Loop-o-Matic (loops), Star Pop (events), True or False Gates (conditions), and Coin Jar (variables). Best scores save under its own key. Works with a profile or as a guest.
- **Lightning Round (`drill.html`, `js/drill.js`, `js/drill-questions.js`):** standalone quiz page with five skills (Order, Loops, Events, Choices, Mixed). Each round has 8 random questions with no repeats, instant feedback, streaks, ranks, and best scores. Saves under its own key.
- **Grown-up corner (`grownups.html`, `js/grownups.js`, `js/grownups-report.js`, `js/grownups-cert.js`):** typed 6th-grade gate question, sound on/off, read-aloud voice picker with Test, per-child lesson progress, and reset of one child’s progress.
- **Touches:** Web Audio sound effects, speech synthesis, confetti and sparkles, Bit the fox mascot, and Bolt the robot, all drawn in SVG/CSS.

## Worlds (`js/lessons.js`)

Worlds live in `WORLDS` in `js/lessons.js`. Lessons live in `js/lessons.js` and in part files under `js/parts/`. For the current lesson list and totals, read `js/lessons.js` and the part files it imports. Do not hardcode counts in docs or UI.

| # | World id | Title | Theme | Teaches |
| --- | --- | --- | --- | --- |
| 1 | `first-steps` | First Steps | `gold` | What code is, giving instructions in order, clear instructions, and fixing a bug. |
| 2 | `code-powers` | Code Powers | `mint` | Loops (Repeat), events (When tapped), and combining them in a pattern puzzle. |
| 3 | `big-brain` | Big Brain | `grape` | Conditions (if/then choices), variables, and true/false checks. |
| 4 | `makers-workshop` | Maker’s Workshop | `sky` | Building and running a small gadget with When tapped, Repeat, and Count blocks. |
| 5 | `practice-park` | Practice Park | `coral` | Short puzzle drills: step order, loops, events (When tapped), choices (If blocked, turn). |
| 6 | `type-it` | Type It | `teal` | Typing real code words on a grid: `move`, `left`, `right`, `repeat N`, `if blocked`, `else`, `end`. |
| 7 | `game-maker` | Game Maker | `plum` | Building a tiny game with rules and playing it. |
| 8 | `make-a-command` | Make a Command | `mint` | Code reuse: `teach NAME ... end` to make a new word, then call it again and again. |

Current totals: 8 worlds, 48 quests, up to 144 stars (all lessons have `maxStars: 3`). UI and grown-up views read these numbers from `js/lessons.js`; do not hardcode them in screens.

World 8 lessons (`js/parts/world8-commands.js`):

| Lesson id | Title | Teaches |
| --- | --- | --- |
| `make-teach-a-word` | Teach a Word | A command is a named list of steps. `teach go` with 3 moves, then call `go` two times. |
| `make-one-name-many-times` | One Name, Many Times | A command that turns (`teach side` with `move 3` and `right`), called 4 times with `repeat 4` to walk a square. |
| `make-word-with-choice` | Word with a Choice | A command with `if blocked` / `else` inside, called twice in different places. |

Notes from the code:

- `js/parts/world1.js`, `world2.js`, `world3.js`, `world4.js`, `world6-typeit.js`, `world6-typeit-2.js`, `world7-gamemaker.js`, and `world8-commands.js` replace the base placeholders (and add extra lessons) for Worlds 1–4 and 6–8.
- World 5 lessons currently come from `practice-order.js`, `practice-loops.js`, `practice-events.js`, and `practice-if.js`.
- `practice-fixit.js` and `practice-mixed.js` are in `js/parts/` but are **not imported** in `js/lessons.js` at the time this README was written, so their lessons do not load. See “Open questions”.
- At the time this README was written, all visible lessons had `status: 'available'`. Check `js/lessons.js` and the part files for the current state.
- World themes are styled in `css/base.css` and `css/practice-park.css`. `practice-park.css` also defines a `plum` theme. A world with no lessons does not show on the map (`getWorldsWithLessons` filters it out).

## Step types

The lesson engine (`js/lesson-engine.js`) supports five step types. Each step needs a unique `id` inside its lesson. Unknown types fall back to the `teach` layout.

| Type | Fields | Behaviour |
| --- | --- | --- |
| `teach` | `id`, `type`, `label`, `title`, `text`, `art?`, `artSvg?`, `artCaption?` | Shows short text and a code-drawn scene. Use `art` with a named scene from `Art.scene(name)`, or `artSvg` with inline SVG markup a part file draws itself. `artSvg` wins if both are present. “Hear it” reads only `text`. |
| `quiz` | `id`, `type`, `label`, `title`, `question`, `choices`, `explain`, `wrongHint?` | Choices: `{ id, text, icon?, correct? }`, ids `a`–`f`, exactly one with `correct: true`. Wrong choices are marked wrong and locked; the child can try another. Correct answer unlocks Next. “Hear it” reads only `question`. |
| `playground` | `id`, `type`, `label`, `title`, `text`, `playground`, `requireGoal?` | Shows text and mounts `Playground` with `step.playground`. Next unlocks when the goal is reached unless `requireGoal: false`. A saved solved state counts when replaying. “Hear it” reads only `text`. Put the hint in `playground.hint`. |
| `typeit` | `id`, `type`, `label`, `title`, `text`, `typeit`, `requireGoal?` | Shows text and mounts `TypeIt` with `step.typeit`. Next unlocks when the puzzle is solved unless `requireGoal: false`. A saved solved state counts when replaying. “Hear it” reads only `text`. Put the hint in `typeit.hint`. |
| `gadget` | `id`, `type`, `label`, `title`, `text`, `gadget`, `requireGoal?` | Shows text and mounts `Gadget` with `step.gadget`. Next unlocks when the gadget goal is met unless `requireGoal: false`. There is no saved solved state for gadget steps; the gadget is saved by `js/gadget.js`. “Hear it” reads only `text`. |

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

### Playground config (`step.playground`)

Passed to `Playground.mount`. All fields except `id` are optional.

| Field | Default | Limits / shape |
| --- | --- | --- |
| `id` | `'playground'` | Save id: `a-z 0-9 _ -`, max 64 chars. Saved under `profiles[profileId].playgrounds[id]`. |
| `cols`, `rows` | `5` | 2–8 each. |
| `start` | `{ col: 0, row: 0, facing: 'east' }` | `facing`: `north`, `east`, `south`, or `west`. |
| `goal` | `{ col: 0, row: 0 }` | If on the same cell as `start`, moved one cell right automatically. |
| `obstacles` | `[]` | Array of `{ col, row }`. Cells on start or goal are ignored. |
| `allowRepeat` | `true` | Set `false` to hide and disable Repeat. |
| `maxRepeat` | `5` | 1–9. |
| `allowEvents` | `false` | Set `true` to offer the **When tapped** block and the big tap button. |
| `maxTaps` | `6` | 1–12. |
| `allowIf` | `false` | Set `true` to offer the **If blocked, turn** block. |
| `maxBlocks` | `24` | 4–40 total blocks, including blocks inside containers. |
| `maxActions` | `80` | 10–200 expanded actions. |
| `winText` | `'You did it! Bolt reached the star!'` | Success message. |
| `hint` | `''` | Shown after two failed runs without an edit in between. |
| `ariaLabel` | auto | Describes the grid for screen readers. Bolt’s live position is appended automatically. |

Blocks and rules:

- Block types: `move`, `turn-left`, `turn-right`, `repeat` (times 1–`maxRepeat`), plus `if-blocked` when `allowIf` is true, plus `when-tapped` when `allowEvents` is true.
- **Repeat** can sit at the top level or inside **When tapped**. In the palette, Repeat is not offered inside another Repeat, although saved programs can contain nested repeats (up to three levels; blocks deeper than that are dropped). Repeat holds blocks such as Move, Turn, and If blocked; If blocked can sit at the top level, inside Repeat, or inside When tapped.
- **When tapped:** at most one, top level only. Run first runs the normal top-level blocks. Then Bolt listens: each tap on the big **Tap the button!** button runs the When tapped body again, up to `maxTaps` times. The program wins when Bolt lands on the star after a tap. If the program has only a When tapped block, Run goes straight to listening.
- **If blocked, turn:** looks one cell ahead. If that cell is off the board or has a rock, Bolt turns right in place and the run continues. If the way ahead is clear, the block does nothing.
- **See the code** shows equivalent lines for the blocks. The toggle state is saved globally under `codeQuest.seecode.v1` (shared by the playground and the gadget builder).
- Saved program JSON:

```js
[
  { type: 'when-tapped', body: [{ type: 'move' }, { type: 'move' }] },
  { type: 'repeat', times: 3, body: [{ type: 'move' }] },
  { type: 'if-blocked' },
  { type: 'turn-left' },
]
```

- **How the special blocks save:** `when-tapped` saves as `{ type: 'when-tapped', body: [...] }` (its body is a normal block array). `if-blocked` saves as `{ type: 'if-blocked' }`, a plain block with no body. Both are kept when loading only if the config allows them (`allowEvents` for When tapped, `allowIf` for If blocked). Configs and saved programs without these fields keep working.

Mount API:

```js
const pg = Playground.mount(containerEl, config, {
  state: saved,                           // { program, solved } or null
  onChange: ({ program, solved }) => {},  // every edit and solve
  onSolved: ({ firstSolve, program }) => {},
});
pg.getProgram(); pg.getSolved(); pg.run(); pg.tap();
pg.isListening(); pg.destroy();
Playground.expandProgram(program);    // flat actions for the normal blocks
Playground.expandTapProgram(program); // flat actions for one tap
```

### Gadget config (`step.gadget`)

Passed to `Gadget.mount`. Fields:

- `id`: save id, `a-z 0-9 _ -`, max 64 chars. Default `'gadget'`.
- `checklist?`: array of check keys for the default goal. Keys: `tap`, `repeatOrCount`, `ran`. Default `['tap', 'repeatOrCount', 'ran']`.
- `goal?`: optional function `(info) => boolean` that replaces the checklist goal. `info` has `{ gadget, program, blockCount, hasTap, hasRepeat, hasCount, hasVariable, ran, met }`. If `goal` is `null` or `false` (or the step has `requireGoal: false`, which the engine passes as `goal: null`), the step has no goal and Next unlocks right away.

Gadget builder details:

- Five gadgets: `pet`, `light`, `alarm`, `music`, `counter`. Each has its own inline SVG art, colours, lines, and reaction.
- Blocks: `tap` (When tapped, at most one, moved to the top), `repeat` (times 2–5, repeats the block right under it), `say`, `sound`, `color`, `count`, `wait`. Flat list; max 8 blocks and max 40 expanded actions. **See the code** shows equivalent code lines.
- Mount: `Gadget.mount(container, { id, profileId, goal?, checklist? }, { onChange })` returns `{ getInfo(), run(), reset(), destroy() }`. Also exports `Gadget.expandProgram` and `Gadget.storageKey`.

### Type It config (`step.typeit`) and syntax

Passed to `TypeIt.mount`. Fields:

| Field | Default | Notes |
| --- | --- | --- |
| `id` | `'typeit'` | Save id, `a-z 0-9 _ -`, max 64 chars. |
| `cols`, `rows` | `5` | 2–8 each. |
| `start` | `{ col: 0, row: 0, facing: 'east' }` | `facing`: `north`, `east`, `south`, `west`. |
| `goal` | `{ col: 0, row: 0 }` | If on the start cell, moved one cell right automatically. |
| `obstacles` | `[]` | Array of `{ col, row }`. |
| `allowRepeat` | `false` | Set `true` to allow `repeat`/`end` and show those helper keys. (Different from Playground, where Repeat defaults on.) |
| `allowCommands` | `false` | Set `true` to allow `teach NAME ... end` and command calls, and show the **Teach** helper key. World 8 sets this to `true`. |
| `starter` | `''` | Starting text in the code box. Ignored when a saved code exists. |
| `winText` | `'You did it! Bolt reached the star!'` | Success message. |
| `hint` | `''` | Shown after two failed runs without an edit in between. |
| `ariaLabel` | auto | Grid description for screen readers; Bolt’s live position is appended. |

Typed-code syntax (`js/typeit-parse.js`, `parseProgram`, used by `js/typeit.js`):

- One command per line. Only letters, numbers, and spaces are needed.
- `move` moves one step. `move 3` moves 3 steps (1–8). `forward` and `forward 3` are accepted too.
- `left` / `right` turn in place. `turn left` / `turn right` are accepted too.
- `repeat 4` starts a loop (1–9). `end` closes it. Repeats nest up to 2 deep.
- `if blocked` runs the lines inside only when a rock or the edge is ahead. `else` runs the lines inside when the way is clear. `end` closes it.
- `teach NAME` starts a command and `end` closes it (World 8, `allowCommands: true`). `NAME` is one word of 3–10 lowercase letters, a–z, and cannot be an existing word (`move`, `left`, `right`, `turn`, `repeat`, `if`, `else`, `end`, `teach`); `go` is also allowed for the first World 8 lesson. After it is defined, `NAME` on its own line runs the command. Calls work inside `repeat` and `if blocked` / `else`, and a `teach` block can call commands taught earlier. A `teach` block cannot hold another `teach` and a command cannot call itself (directly or through another command).
- Command mistakes get kid-friendly messages: `teach` with no name, a bad name, a missing `end`, a word that was never taught (“I don't know the word 'jump'. Did you teach it?”), or a self-call.
- Forgiving rules: capital letters are ignored, extra spaces and blank lines are ignored, and Windows/Unix line endings both work.
- Limits: at most 3 commands taught per puzzle, 80 code lines, 6 nested calls, 200 expanded actions, and 2000 saved characters. The action limit stops a program from hanging the page.
- Mistakes get a kid-friendly message with the line number: unknown words, bad numbers, missing `end`, an extra `end`, a repeat that is too deep, or a repeat when `allowRepeat` is false. The bad line glows in the line-number gutter. Empty code gets a “type some code first” message.
- Helper keys (`Move`, `Left`, `Right`, `Repeat`, `If blocked`, `Else`, `Teach`, `End`) insert their word at the cursor on a fresh line if needed. `Teach` inserts `teach ` and shows only when `allowCommands` is true. The code box has line numbers, auto-grow, and no autocorrect/autocapitalize.
- Mount: `TypeIt.mount(container, config, { profileId, onSolved, state? })` returns `{ getSolved(), getCode(), run(), destroy() }`. Also exports `TypeIt.getSaved(profileId, id)`, `TypeIt.parseProgram`, and `TypeIt.STORAGE_KEY`.

## Save keys

The main save key is still `codeQuest.save.v1` (owned by `js/state.js`). Several feature modules now own separate keys so they never write the main save. All keys are for this browser’s `localStorage` unless marked session.

| Key | Owner | Holds |
| --- | --- | --- |
| `codeQuest.save.v1` | `js/state.js` | `{ version: 1, settings: { soundOn, voiceURI }, players: [{ id, name, avatar, color, look: { creature, colour, hat, extra } }], profiles: { [playerId]: { lessons: { [lessonId]: { completed, stars, plays, lastPlayedAt } }, playgrounds: { [playgroundId]: { program, solved, updatedAt } } } }, updatedAt }`. Settings, players and lesson/playground progress. `avatar` and `color` mirror `look.creature` and `look.colour`. A very old save with only `profiles` (no `players` list) is migrated to the old starter players on load. |
| `codeQuest.gadget.v1` | `js/gadget.js` | `{ [profileId]: { [builderId]: { gadget, program: [{ type, times? }], updatedAt } } }`. No version field. |
| `codeQuest.typeit.v1` | `js/typeit.js` | `{ version: 1, profiles: { [profileId]: { [puzzleId]: { code, solved, updatedAt } } } }`. Holds both World 6 Type It puzzles and World 8 Make a Command puzzles. |
| `codeQuest.drill.v1` | `js/drill.js` | `{ version: 1, profiles: { pip, dot: { best: { order, loops, events, choices, mixed }, rounds } } }`. Best score (0–8) per skill and total rounds. |
| `codeQuest.arcade.v1` | `js/arcade.js` | `{ version: 1, players: { pip, dot, guest: { [gameId]: { best, plays, lastPlayedAt } } }, updatedAt }`. Game ids: `path`, `loops`, `events`, `gates`, `coins`. |
| `codeQuest.seecode.v1` | `js/playground.js` and `js/gadget.js` (shared) | `'1'` or `'0'`: whether the **See the code** panel is open. Not per profile. |
| `codeQuest.activeProfile` | `js/config.js` (used by `js/app.js`, read by `js/drill.js`) | **sessionStorage.** The id of the last picked player on this tab. |
| `codeQuest.grownupOk` | `js/config.js` (used by `js/grownups.js`) | **sessionStorage.** `'1'` after a correct gate answer on this tab. |

Main save shape:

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

- `settings.voiceURI` is `''` for Auto (Safari/device voice), or a voice’s `voiceURI` or name.
- Main save: keep old fields and old saves loading. New core progress goes in `profiles[id]` through `makeProfileProgress()` and `sanitizeSave()` in `js/state.js`. Do not rename existing fields or keys.
- Separate keys: modules like the gadget builder, Type It, Lightning Round, and the arcade own their keys and sanitize their own data. They never write `codeQuest.save.v1`. The grown-up reset (`State.resetProfile`) clears only the main save, so separate keys are not reset by it. See “Open questions”.
- Missing or broken JSON falls back to a clean save/store. If `localStorage` is blocked, each module keeps playing with an in-memory copy for the session.

## State helpers (`js/state.js`)

| Method | Returns / does |
| --- | --- |
| `State.load()` / `State.reload()` | Read the main save from `localStorage` into the cache and return it. |
| `State.getSave()` | Cached main save object. |
| `State.getSettings()` | `{ soundOn, voiceURI }`. |
| `State.setSetting(key, value)` | Accepts `soundOn` or `voiceURI`; saves and returns the stored value. |
| `State.getLessonProgress(profileId, lessonId)` | `{ completed, stars, plays, lastPlayedAt }`. |
| `State.completeLesson(profileId, lessonId, { stars, maxStars })` | Saves completion; returns `{ record, earned, improved, firstCompletion }`. Keeps best stars and counts plays. |
| `State.getPlayground(profileId, playgroundId)` | Cloned `{ program, solved, updatedAt }` or `null`. |
| `State.savePlayground(profileId, playgroundId, data)` | Saves a cloned record with a fresh `updatedAt`. |
| `State.getSummary(profileId, lessonIds)` | `{ stars, completed, total }` for the given lesson ids. |
| `State.resetProfile(profileId)` | Clears that child’s `lessons` and `playgrounds` in the main save. Settings stay. |

## Shared APIs

### `Speech` (`js/speech.js`)

- `Speech.isSupported()`, `Speech.getVoices({ englishOnly = true })`, `Speech.getAutoVoice()`, `Speech.onChange(listener)`.
- `Speech.speak(text, { voiceURI, onStart, onEnd, onError })`, `Speech.stop()`.
- Auto picks the first installed match from Samantha, Alex, Karen, Moira, Daniel, Tessa, Google US English, Microsoft Aria, then any en-US voice, then the device default.
- `getReadAloudText(step)` in `js/lessons.js` is the single rule for what “Hear it” may read in lessons: `quiz` → `question`; `teach`, `playground`, `typeit`, and `gadget` → `text`. Do not pass titles, labels, choices, or star messages to `Speech.speak`.
- Lightning Round has its own `Hear it` and reads only the quiz question text (`question.text` in `js/drill.js`).
- Save the chosen voice with `State.setSetting('voiceURI', uri)`.

### `Sound` (`js/audio.js`)

`Sound.play(name)`, `Sound.setEnabled(bool)`, `Sound.isEnabled()`, `Sound.unlock()`.
Names: `tap`, `click`, `step`, `turn`, `pop`, `star`, `unlock`, `win`, `fanfare`, `oops`, `bump`. Unknown names play `click`. Sound is optional: errors are swallowed. The audio context starts on the first tap.

### `UI` (`js/ui.js`)

- `UI.escapeHTML(value)` (alias `UI.escapeAttr`).
- `UI.starsHTML(stars, max = 3, extraClass = '')` returns star icons.
- `UI.openModal({ kicker, title, content, actions, className, dismissible, dismissValue, initialFocus })` returns a Promise that resolves with the chosen action’s `value` (or `dismissValue`). Actions: `{ label, value, variant: 'primary' | 'ghost' | 'danger', icon? }`. Focus is trapped and restored.
- `UI.closeModal(value)` and `UI.toast(message, { duration = 2400 })`.

### `Art` (`js/art.js`)

`Art.icon(name, className?)`, `Art.mascot({ className?, wave? })`, `Art.avatar('fox' | 'robot')` (game sprites only; player faces come from `Character.svg(look)` in `js/character.js`), `Art.avatarFox()`, `Art.avatarRobot()`, `Art.bolt()`, `Art.scene(name)`, `Art.homeBackdrop()`, `Art.mapBackdrop()`, `Art.sun()`, `Art.cloud()`. Everything is inline SVG; no image files.

Existing `Art.scene` names: `code-bubble`, `code-everywhere`, `steps-order`. Unknown names fall back to `code-bubble`. Part files draw their own lesson scenes with `artSvg` instead of adding to `js/art.js`.

Existing icon names: `star`, `lock`, `arrow-left`, `arrow-right`, `chevron-left`, `chevron-right`, `play`, `speaker`, `check`, `x`, `plus`, `minus`, `reset`, `trash`, `compass`, `bolt`, `bulb`, `wrench`, `sparkles`, `flag`, `question`, `box`, `move`, `turn-left`, `turn-right`, `repeat`, `list`, `food`, `music`, `shuffle`, `back`, `target`, `users`, `settings`, `gamepad`, `phone`, `robot`, `code`, `map`, `home`, `heart`. Unknown names fall back to `star`.

### `Celebrate` (`js/celebrate.js`)

`Celebrate.confetti({ count, duration })` and `Celebrate.sparkles(container, { count, originX, originY, spread })`. Both do nothing when the device asks for reduced motion.

### `LessonEngine` mounting

```js
const engine = LessonEngine.mount(containerEl, lessonId, {
  profileId: 'pip',
  onExit: () => {}, // called when the child taps the back button or "Back to the map"
});
engine.getState(); // { lessonId, stepIndex, finished }
engine.destroy();
```

### `Arcade` mounting

```js
const arcade = Arcade.mount(appEl, {
  profileId: 'pip',              // 'pip' | 'dot' | null (guest)
  exitLabel: 'Back to home',
  onExit: () => {},
});
arcade.destroy();
```

### App handles for the console

- On `index.html`: `window.CodeQuest = { version, State, Lessons, navigate }`.
- On `grownups.html`: `window.CodeQuestGrownups = { version, State, Speech }`.
- On `index.html` (arcade script): `window.CodeQuestArcade = { Arcade, key, games }`.
- On `drill.html`: `window.CodeQuestDrill = { getState() }`.

## File map

Each file has one concern. In a swarm, give each file one owner at a time.

| File | Owns | Notes for editors |
| --- | --- | --- |
| `index.html` | App shell for home, map, lessons, and arcade | `#app`, `#modal-root`, `#fx-layer`, meta tags, favicon as inline SVG. Loads `js/arcade.js` and `js/app.js`. Links `style.css`, `gadget.css`, `pc.css`, `arcade.css`, `gamemaker.css`, `character.css`. |
| `drill.html` | Lightning Round shell | Loads `js/drill-questions.js` then `js/drill.js`. Links `style.css`, `pc.css`, `drill.css`, `character.css`. |
| `grownups.html` | Grown-up corner shell | Loads `js/grownups-report.js`, `js/grownups-cert.js`, then `js/grownups.js`. Links `style.css`, `pc.css`, `character.css`. |
| `css/style.css` | Stylesheet entry | Imports `base.css`, `lesson.css`, `grownups.css`, `practice-park.css`, `typeit.css` in that order. Keep HTML linked to this file. |
| `css/base.css` | Core styles | Design tokens, reset, shared UI, scenery, home, quest map, world themes, modals, lesson engine, playground, grown-up styles, responsive and reduced-motion rules. |
| `css/lesson.css` | Lesson/playground part | Modals, toast, effects, lesson engine, celebration, playground. |
| `css/grownups.css` | Grown-up/responsive part | Grown-up gate and panel, keyframes, responsive rules, `prefers-reduced-motion`. |
| `css/practice-park.css` | Extra world colours | `coral`, `teal`, `plum` themes and the wide-screen Practice Park map rule. |
| `css/typeit.css` | Type It styles | Code box, line numbers, helper keys, wide layout. Reuses `pg-*` classes from `lesson.css`. |
| `css/gadget.css` | Gadget builder + World 4 art | All builder classes start with `gadget-` or `.gadget`. Uses container queries. |
| `css/pc.css` | PC/tablet layout | All rules are inside media queries (700, 1024, 1280 px). Hover rules only on hover devices. |
| `css/arcade.css` | Arcade styles | Arcade banner, room, cards, game frame, five mini games. |
| `css/drill.css` | Lightning Round styles | Phone first, then tablet/PC. |
| `css/gamemaker.css` | Game Maker stub | Currently only a comment; no world or code uses it yet. |
| `css/character.css` | Character art + creator | Loaded last on every page that shows a player’s face. Character sizing, 8 colour tints, home start card, creator sheet, Lightning Round empty card. |
| `js/config.js` | Constants and profiles | App version, storage keys, character parts (buddy, colour, hat, face extra), `sanitizeLook`, legacy starter list for old saves. No DOM code. |
| `js/character.js` | Character art | Draws one character SVG from four parts: `Character.svg(look)`, `Character.head(creature)`. No image files. |
| `js/creator.js` | Character creator sheet | Live preview, name box, buddy / colour / hat / face extra rows. Saves through `State.addProfile` or `State.updateProfile`. |
| `js/state.js` | Main save file | Only module for `codeQuest.save.v1`: schema, sanitizing, lesson and playground records, settings, summaries, reset. |
| `js/lessons.js` | Worlds, base lessons, part merging, lookup helpers, read-aloud rule | Imports the part files and exposes `WORLDS`, `LESSONS`, `getWorld`, `getLesson`, `getLessonNumber`, `getLessonIds`, `getLessonMaxStars`, `getTotalStars`, `getWorldsWithLessons`, `getReadAloudText`. |
| `js/parts/*.js` | Lesson content by world/topic | Each exports `lessons`. See “Add a lesson”. World 8 lives in `js/parts/world8-commands.js`. |
| `js/app.js` | App router and home/map screens | Hash routes `#/home`, `#/map`, `#/lesson/<id>`, `#/arcade`. Profile pick, trail drawing, coming-soon modal, opens `js/creator.js`, mounts `LessonEngine` and `Arcade`. |
| `js/lesson-engine.js` | Lesson player | Runs steps, dots, Hear it, quizzes, mounts Playground / TypeIt / Gadget, star scoring, completion saving, celebration, replay. |
| `js/playground.js` | Block playground component | Blocks, nested Repeat, When tapped events, If blocked, See the code, Bolt grid runner, hint, save callbacks. |
| `js/gadget.js` | Gadget builder component | Gadget picker, flat block program, runner, checklist/goal evaluation, See the code, `codeQuest.gadget.v1`. |
| `js/typeit.js` | Type It component | Code box, helper keys, Bolt grid runner, `codeQuest.typeit.v1`. |
| `js/typeit-parse.js` | Typed-code parser | Turns typed lines into a program tree and action list. Handles `teach NAME ... end`, command calls, limits, and friendly line messages. |
| `js/drill-questions.js` | Lightning Round question bank | Five skills, question banks, ranks, shuffle, 8-question round builder. No DOM or storage. |
| `js/drill.js` | Lightning Round page | Skill pickers, round flow, speech, scoring, `codeQuest.drill.v1`. |
| `js/arcade.js` | Arcade room and game frame | Game list, scores, `codeQuest.arcade.v1`, `Arcade.mount`. |
| `js/arcade-games1.js` | Arcade games part 1 | `playPath` (Bit’s Trail), `playLoops` (Loop-o-Matic). |
| `js/arcade-games2.js` | Arcade games part 2 | `playEvents` (Star Pop), `playGates` (True or False Gates), `playCoins` (Coin Jar). |
| `js/ui.js` | Shared UI helpers | `escapeHTML`, `starsHTML`, focus-trapped modal, `closeModal`, `toast`. |
| `js/art.js` | Shared artwork | Inline SVG icons, Bit, avatars, Bolt, lesson scenes, sky and map backdrops. No image files. |
| `js/audio.js` | Sound effects | Web Audio tones only. `Sound.play(name)`. |
| `js/speech.js` | Read-aloud engine | Voice list, Safari-friendly auto voice, `speak`, `stop`. Does not choose lesson text. |
| `js/celebrate.js` | Confetti and sparkles | DOM + CSS effects. Both respect reduced motion. |
| `js/grownups-report.js` | Grown-up report data | Reads the separate feature stores and builds one child's report. No DOM. |
| `js/grownups-cert.js` | Grown-up certificate | Certificate markup, cert print root, printing. |
| `js/grownups.js` | Gate and grown-up panel | Gate question bank, settings, voice picker, progress cards, reset confirmation. |
| `README.md` | This guide | Update it when you add a step type, save field, key, or public API. |

**Lesson content rule:** put lesson content in `js/parts/*.js` so several chats can work at once without editing `js/lessons.js` for every lesson. `js/lessons.js` is the only file that imports the parts. Only edit `js/lessons.js` to add a new part import, add a world, or change base lessons/helpers.

## How to add a lesson

1. Create or open a file in `js/parts/` (for example `js/parts/world7.js`).
2. Export `lessons` as an array of lesson objects. The shape is the same as the base lessons in `js/lessons.js`:

```js
export const lessons = [
  {
    id: 'my-new-lesson',            // unique; a-z 0-9 _ -, max 64 chars
    worldId: 'practice-park',       // must match a WORLDS id
    title: 'My New Lesson',
    blurb: 'One short line for the map.',
    icon: 'star',                   // Art.icon name
    status: 'available',            // or 'coming-soon'
    minutes: 5,                     // shown on locked/coming-soon info
    maxStars: 3,                    // optional, default 3
    steps: [ /* teach / quiz / playground / typeit / gadget steps */ ],
  },
];
```

3. If the file is new, import it in `js/lessons.js` and add it to the `PARTS` array.

Rules:

- **Existing id replaces:** if a part lesson has the same `id` as a base lesson (or an earlier part lesson), the later one replaces it. This is how part files replace the base placeholders. If the id is new, it is added to its world.
- On the map, base lessons keep their base order first, then extra part lessons are grouped by world in part order. Lesson numbers are position + 1. `world.number` is the “World n” label.
- A lesson with no `steps` throws when mounted. Keep at least one step.
- Give every playground and typeit config an `id` that is unique site-wide (for example a short prefix per part file). Playground ids share the main save; typeit ids share the typeit key.
- Change a placeholder lesson to playable by setting `status: 'available'` and adding `steps`.
- Put art in the part file as inline SVG (`artSvg` on teach steps) so you do not need to edit `js/art.js`.

## How to add a world

1. Add an entry to `WORLDS` in `js/lessons.js`:

```js
{
  id: 'my-world',
  number: 7,
  title: 'My World',
  tagline: 'A short line for the map.',
  icon: 'sparkles',
  theme: 'mint', // gold | mint | grape | sky | coral | teal | plum
}
```

2. Add lessons with `worldId: 'my-world'`.
3. Add or reuse a `.world-card--<theme>` colour block in `css/practice-park.css` or `css/base.css`.
4. A world with no lessons does not show on the map.

## How to add a step type

1. Add the markup function and a branch in `stepMarkup`, `renderStep`, and `isStepComplete` in `js/lesson-engine.js`. If it is a puzzle that should count for the third star, add it to `hasSolvedPlaygrounds`. If it should mount a component, mount and destroy it in `renderStep` and `destroy`.
2. Add any styles to an owning CSS file (for example `css/lesson.css` or a new stylesheet linked from the HTML).
3. If it saves data, give it an owned key or a main save field with sanitizing, and document it in this README.
4. Update the step table in this README and the comment in `js/lessons.js`.
5. Prefer reusing `Playground`, `TypeIt`, or `Gadget` over changing existing step types; keep old lessons working.

## Stars and lesson flow

A lesson gives up to `maxStars` (default 3):

1. **Finish** the last step.
2. **Perfect quiz:** every quiz step was answered right on the first try.
3. **Playground solver:** every required `playground` and `typeit` step is solved. (Gadget steps gate Next but do not add to this star check.)

`State.completeLesson` keeps the best star score and counts plays. The celebration shows the best score and tells the child to play again if stars remain. “Play again” restarts at step 1 with fresh quizzes; saved stars and saved playgrounds stay.

## Grown-up gate and panel

- Gate questions live in `GATE_QUESTIONS` in `js/grownups.js`: six 6th-grade questions (percent, fraction, area, simple algebra). One is picked at random per visit. Answers are numbers; spaces, commas, and `$` signs are ignored before checking.
- A hint appears after 2 wrong answers. A correct answer sets the session key `codeQuest.grownupOk`; reloading the same tab keeps the panel open. A new tab or browser asks again.
- This is a barrier for children, not real security. The site is static and all code is visible in the browser.
- Settings are saved in the main save key. Sound off mutes Web Audio effects, but “Hear it” read-aloud stays available. Reset asks for confirmation, clears only that child’s quests and playground in the main save, and keeps settings.

## Rules for the swarm

1. **One owner per file at a time.** Put lesson content in `js/parts/*.js`; put shared art in `js/art.js`; put core save logic in `js/state.js`; put each feature’s own save logic in that feature’s module.
2. **No build step, no packages, no frameworks, no external requests, no image or audio files.** All art is drawn in code (SVG/CSS); sound is Web Audio; speech is the browser’s speech synthesis. Do not add image, audio, or font files.
3. **Phone first, 390 px wide.** Check every change at 390 × 844 first, then at 1280 px wide. Keep touch targets large, text short and friendly, and respect `prefers-reduced-motion`. `css/pc.css` holds desktop-only rules in media queries; keep phone rules out of it.
4. **Keep old saves loading.** Do not rename existing fields or keys. Main save data stays additive and sanitized in `js/state.js`. Feature modules that use a separate key must keep their own sanitizing and never write `codeQuest.save.v1`.
5. **Keep “Hear it” limited.** In lessons, use `getReadAloudText`: only the quiz `question` or the step `text`. In Lightning Round, only the question text. Never read UI labels, titles, choices, explanations, or star messages.
6. **Keep the gate and panel working.** New settings belong in the grown-up panel, not on the child screens.
7. **New step types or builders** need coordinated edits in `js/lesson-engine.js` (and the owning CSS and save module). Prefer reusing existing components over changing the existing five step types.
8. **Do not commit screenshots or test artifacts.**

## How to test

Open these pages in a browser (use the local server, not `file://`):

- `index.html` — home, `#/map`, `#/lesson/<id>`, `#/arcade`
- `drill.html` — Lightning Round
- `grownups.html` — gate and panel

Check both widths that matter:

- **390 px** (phone, iPhone Safari first; 390 × 844)
- **1280 px** (desktop)

Also check:

- No horizontal overflow at 390 px.
- No console errors or warnings.
- Reload to confirm saves (main save, playground, gadget, typeit, drill, arcade, see-code).
- Speech and sound still behave when unsupported or blocked.

**Cache-buster trick for GitHub Pages:** Pages and browsers cache JS and CSS. When checking a change on the live site, add a query string to the URL, for example `https://zac-afk1.github.io/code-quest/?v=2` or `.../drill.html?v=2`. To bust a single module or stylesheet during local/live checks, append `?v=2` to its URL. A hard reload also helps.

**Done rule:** nothing is done until it is checked on the live site at https://zac-afk1.github.io/code-quest/ after the push, at 390 px and 1280 px, with no console errors. A local pass alone is not enough.

## Open questions

- `js/parts/practice-fixit.js` and `js/parts/practice-mixed.js` exist on `main`, but `js/lessons.js` does not import them or list them in `PARTS`, so their lessons do not load. Should they be registered?
- `index.html` meta description and home pill say “Ages 8–9”, while the project brief says kids aged 6 to 10. Which age range should the copy show?
- `State.resetProfile` (used by the grown-up panel) clears only `codeQuest.save.v1`. Separate keys (`gadget`, `typeit`, `drill`, `arcade`, `seecode`) are not cleared. Is reset meant to clear all of a child’s data?
- The header comment in `js/lessons.js` still lists only `teach`, `quiz`, and `playground` step types even though the engine supports `gadget` and `typeit` too. It is a stale comment, not a behaviour bug.
- The old rule said “keep one save key”, but four feature modules and the see-code flag now use separate keys. This README describes the current keys; confirm the separate-key pattern is the intended direction for new features.
