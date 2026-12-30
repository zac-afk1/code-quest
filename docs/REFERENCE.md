# Code Quest — Reference

Deep reference for step types, builders, save keys and shared APIs. See [README.md](../README.md) for the site overview, worlds, totals, Type It syntax, file map and how-to guides.

## Step types

The lesson engine (`js/lesson-engine.js`) supports these step types. Each step needs a unique `id` inside its lesson. Unknown types fall back to the `teach` layout.

| Type | Fields | Behaviour |
| --- | --- | --- |
| `teach` | `id`, `type`, `label`, `title`, `text`, `art?`, `artSvg?`, `artCaption?` | Shows short text and a code-drawn scene. Use `art` with a named scene from `Art.scene(name)`, or `artSvg` with inline SVG markup a part file draws itself. `artSvg` wins if both are present. “Hear it” reads only `text`. |
| `quiz` | `id`, `type`, `label`, `title`, `question`, `choices`, `explain`, `wrongHint?` | Choices: `{ id, text, icon?, correct? }`, ids `a`–`f`, exactly one with `correct: true`. Wrong choices are marked wrong and locked; the child can try another. Correct answer unlocks Next. “Hear it” reads only `question`. |
| `playground` | `id`, `type`, `label`, `title`, `text`, `playground`, `requireGoal?` | Shows text and mounts `Playground` with `step.playground`. Next unlocks when the goal is reached unless `requireGoal: false`. A saved solved state counts when replaying. “Hear it” reads only `text`. Put the hint in `playground.hint`. |
| `typeit` | `id`, `type`, `label`, `title`, `text`, `typeit`, `requireGoal?` | Shows text and mounts `TypeIt` with `step.typeit`. Next unlocks when the puzzle is solved unless `requireGoal: false`. A saved solved state counts when replaying. “Hear it” reads only `text`. Put the hint in `typeit.hint`. |
| `gadget` | `id`, `type`, `label`, `title`, `text`, `gadget`, `requireGoal?` | Shows text and mounts `Gadget` with `step.gadget`. Next unlocks when the gadget goal is met unless `requireGoal: false`. There is no saved solved state for gadget steps; the gadget is saved by `js/gadget.js`. “Hear it” reads only `text`. |
| `draw` | `id`, `type`, `label`, `title`, `text`, `draw`, `requireGoal?` | Shows text and mounts the World 10 turtle pad (`Turtle.mount`) with `step.draw`. Next unlocks when the pen passes near every guide dot (saved under `codeQuest.draw.v1`), unless `requireGoal: false` (free draw step). “Hear it” reads only `text`. Put the hint in `draw.hint`. |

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

### Type It config (`step.typeit`)

Passed to `TypeIt.mount`. All fields except `id` are optional.

| Field | Default | Notes |
| --- | --- | --- |
| `id` | `'typeit'` | Save id, `a-z 0-9 _ -`, max 64 chars. |
| `cols`, `rows` | `5` | 2–8 each. |
| `start` | `{ col: 0, row: 0, facing: 'east' }` | `facing`: `north`, `east`, `south`, `west`. |
| `goal` | `{ col: 0, row: 0 }` | If on the start cell, moved one cell right automatically. |
| `obstacles` | `[]` | Array of `{ col, row }`. |
| `allowRepeat` | `false` | Set `true` to allow `repeat`/`end` and show those helper keys. (Different from Playground, where Repeat defaults on.) |
| `allowCommands` | `false` | Set `true` to allow `teach NAME ... end` and command calls, and show the **Teach** helper key. World 8 sets this to `true`. |
| `allowScore` | `false` | Set `true` to allow `set score`, `add ... to score` and `repeat until score N ... end`, show the **Set score**, **Add 1** and **Until** helper keys, and show the score counter (`score: 0 of N`). World 9 sets this to `true`. |
| `targetScore` | `0` | The score the child must reach in a score puzzle (0–20). Win rule: Bolt must be on the star AND the score must equal `targetScore`. |
| `starter` | `''` | Starting text in the code box. Ignored when a saved code exists. |
| `winText` | `'You did it! Bolt reached the star!'` | Success message. |
| `hint` | `''` | Shown after two failed runs without an edit in between. |
| `ariaLabel` | auto | Grid description for screen readers; Bolt’s live position is appended. |

### Gadget config (`step.gadget`)

Passed to `Gadget.mount`. Fields:

- `id`: save id, `a-z 0-9 _ -`, max 64 chars. Default `'gadget'`.
- `checklist?`: array of check keys for the default goal. Keys: `tap`, `repeatOrCount`, `ran`. Default `['tap', 'repeatOrCount', 'ran']`.
- `goal?`: optional function `(info) => boolean` that replaces the checklist goal. `info` has `{ gadget, program, blockCount, hasTap, hasRepeat, hasCount, hasVariable, ran, met }`. If `goal` is `null` or `false` (or the step has `requireGoal: false`, which the engine passes as `goal: null`), the step has no goal and Next unlocks right away.

Gadget builder details:

- Five gadgets: `pet`, `light`, `alarm`, `music`, `counter`. Each has its own inline SVG art, colours, lines, and reaction.
- Blocks: `tap` (When tapped, at most one, moved to the top), `repeat` (times 2–5, repeats the block right under it), `say`, `sound`, `color`, `count`, `wait`. Flat list; max 8 blocks and max 40 expanded actions. **See the code** shows equivalent code lines.
- Mount: `Gadget.mount(container, { id, profileId, goal?, checklist? }, { onChange })` returns `{ getInfo(), run(), reset(), destroy() }`. Also exports `Gadget.expandProgram` and `Gadget.storageKey`.

### Draw config (`step.draw`) and turtle API

Passed to `Turtle.mount` in `js/turtle.js`. The parser and pure path helpers live in `js/turtle-parse.js`.

- `id`: save id, `a-z 0-9 _ -`, max 64 chars. Default `'draw'`. Saved under `profiles[profileId].puzzles[id]` in `codeQuest.draw.v1`.
- `start`: `{ x, y, heading }` in the 300 × 300 arena. Default `{ x: 150, y: 150, heading: 0 }`. `heading: 0` points up; `right` adds to the heading (clockwise).
- `guide`: array of `{ x, y }` guide dots in arena units. The child wins when the pen passes within 8 px (`DOT_NEAR`) of every dot, in any order.
- `freeDraw`: set `true` for a blank board with no guide dots and no win target. It shows **Keep this drawing** and the last 6 saved drawings as small pictures.
- `starter`, `winText`, `hint`, `ariaLabel`: same meaning as in Type It. `winText` defaults to a dot message for guided puzzles and a “keep this drawing” note for free draw.

Behaviour:

- Draw commands: `forward N` (1–200), `left D` / `right D` (1–360 degrees), `repeat N ... end` (1–9, 2 repeats deep). Caps: 80 lines, 200 actions, 2000 saved characters. The pen is always down. Capital letters, extra spaces and blank lines are ignored.
- The turtle restarts from `start` on every Run. The guide dot progress shows `dots: X of N` in the pad and each dot turns teal when the pen passes near it.
- Friendly line messages: unknown word, missing number, number outside the range, `repeat` without a number, a missing `end`, an extra `end`, repeats too deep, too many lines or actions.
- Word bar: `Forward`, `Left`, `Right`, `Repeat`, `End` insert `forward `, `left `, `right `, `repeat ` and `end` at the cursor.
- Saved drawings are stored by `js/turtle.js` under `codeQuest.draw.v1`: `{ version: 1, profiles: { [profileId]: { puzzles: { [id]: { code, solved, updatedAt } }, drawings: [{ code, updatedAt }] } } }`. `drawings` keeps the newest 6.

API:

```js
const pad = Turtle.mount(containerEl, drawConfig, {
  profileId: 'pip',
  onSolved: () => {},          // pen passed near every guide dot
});
pad.getSolved(); pad.getCode(); pad.run(); pad.destroy();
Turtle.getSaved(profileId, id);   // { code, solved, updatedAt } or null
Turtle.parseDraw(code);           // { ok, actions } or { ok: false, line, message }
Turtle.STORAGE_KEY;               // 'codeQuest.draw.v1'
```

`js/turtle-parse.js` also exports `traceActions(actions, start)` (pen points and end pose without drawing) and `distanceToSegment(px, py, ax, ay, bx, by)`.

## Save keys

The main save key is still `codeQuest.save.v1` (owned by `js/state.js`). Several feature modules now own separate keys so they never write the main save. All keys are for this browser’s `localStorage` unless marked session.

| Key | Owner | Holds |
| --- | --- | --- |
| `codeQuest.save.v1` | `js/state.js` | `{ version: 1, settings: { soundOn, voiceURI }, players: [{ id, name, avatar, color, look: { creature, colour, hat, extra } }], profiles: { [playerId]: { lessons: { [lessonId]: { completed, stars, plays, lastPlayedAt } }, playgrounds: { [playgroundId]: { program, solved, updatedAt } } } }, updatedAt }`. Settings, players and lesson/playground progress. `avatar` and `color` mirror `look.creature` and `look.colour`. A very old save with only `profiles` (no `players` list) is migrated to the old starter players on load. |
| `codeQuest.gadget.v1` | `js/gadget.js` | `{ [profileId]: { [builderId]: { gadget, program: [{ type, times? }], updatedAt } } }`. No version field. |
| `codeQuest.typeit.v1` | `js/typeit.js` | `{ version: 1, profiles: { [profileId]: { [puzzleId]: { code, solved, updatedAt } } } }`. Holds World 6 Type It, World 8 Make a Command and World 9 Keep Score puzzles. |
| `codeQuest.draw.v1` | `js/turtle.js` | `{ version: 1, profiles: { [profileId]: { puzzles: { [id]: { code, solved, updatedAt } }, drawings: [{ code, updatedAt }] } } }`. Holds World 10 turtle puzzle code and solved state, and the last 6 free drawings per child. |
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
