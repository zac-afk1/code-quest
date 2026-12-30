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
- **Type It (`js/typeit.js`, parser in `js/typeit-parse.js`, score helper in `js/typeit-score.js`):** the child types real code words (`move`, `left`, `right`, `repeat N`, `if blocked`, `else`, `end`) into a code box with helper keys and runs them on a grid. World 8 adds `teach NAME ... end` commands and command calls. World 9 adds `set score 0`, `add 1 to score` and `repeat until score N ... end`, with a live score counter in the pad. World 10 adds a turtle pen pad (`js/turtle.js`): `forward 40`, `left 45`, `right 90`, `repeat 4 ... end`; win by touching every guide dot. Saves under its own key.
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
| 9 | `keep-score` | Keep Score | `berry` | A number the child sets, changes and checks: `set score 0`, `add 1 to score`, and `repeat until score N ... end`. Bolt wins only when Bolt reaches the star and the score is the target. |
| 10 | `draw-with-code` | Draw with Code | `indigo` | A turtle pen driven by typed code: `forward 40`, `left 45`, `right 90`, `repeat 4 ... end`. Win by passing near every guide dot; lesson 3 ends with a free draw pad. |

Current totals: 10 worlds, 54 quests, up to 162 stars (all lessons have `maxStars: 3`). UI and grown-up views read these numbers from `js/lessons.js`; do not hardcode them in screens.

World 8 lessons (`js/parts/world8-commands.js`):

| Lesson id | Title | Teaches |
| --- | --- | --- |
| `make-teach-a-word` | Teach a Word | A command is a named list of steps. `teach go` with 3 moves, then call `go` two times. |
| `make-one-name-many-times` | One Name, Many Times | A command that turns (`teach side` with `move 3` and `right`), called 4 times with `repeat 4` to walk a square. |
| `make-word-with-choice` | Word with a Choice | A command with `if blocked` / `else` inside, called twice in different places. |

World 9 lessons (`js/parts/world9-score.js`):

| Lesson id | Title | Teaches |
| --- | --- | --- |
| `score-make-a-number` | Make a Number | A variable is a named number. `set score 0`, then `add 1 to score` twice; the counter shows the score go up and the target is 2. |
| `score-repeat-until` | Repeat Until | `repeat until score 3` with `move` and `add 1 to score` inside, so Bolt walks and counts to 3 at the same time. |
| `score-count-and-turn` | Count and Turn | `repeat until score 4` with `move 3`, `right` and `add 1 to score` inside to walk a square and count its 4 sides, then turn right and move 2 to the star. |

World 10 lessons (`js/parts/world10-draw.js`):

| Lesson id | Title | Steps |
| --- | --- | --- |
| `draw-a-line` | Draw a Line | Learn (code card), quiz, draw: `forward 120` covers a 10-dot guide line. |
| `draw-a-square` | Draw a Square | Learn, quiz, draw: `repeat 4` with `forward 80` and `right 90` traces a 16-dot square. |
| `draw-a-house` | Draw a House | Learn, quiz, draw: the square, then a roof with `right 45` (21 dots), plus a free draw pad step. |

Notes from the code:

- `js/parts/world1.js`, `world2.js`, `world3.js`, `world4.js`, `world6-typeit.js`, `world6-typeit-2.js`, `world7-gamemaker.js`, `world8-commands.js`, `world9-score.js`, and `world10-draw.js` replace the base placeholders (and add extra lessons) for Worlds 1–4 and 6–10.
- World 5 lessons currently come from `practice-order.js`, `practice-loops.js`, `practice-events.js`, and `practice-if.js`.
- `practice-fixit.js` and `practice-mixed.js` are in `js/parts/` but are **not imported** in `js/lessons.js` at the time this README was written, so their lessons do not load. See “Open questions”.
- At the time this README was written, all visible lessons had `status: 'available'`. Check `js/lessons.js` and the part files for the current state.
- World themes are styled in `css/base.css` and `css/practice-park.css`. `practice-park.css` also defines the `plum`, `berry` and `indigo` themes. A world with no lessons does not show on the map (`getWorldsWithLessons` filters it out).

## Step types, save keys and shared APIs

See [docs/REFERENCE.md](docs/REFERENCE.md) for step-type details, playground, Type It, gadget and draw config, every save key, state helpers and shared APIs.

## Type It config (`step.typeit`) and syntax

Passed to `TypeIt.mount`. Fields: see the Type It config table in [docs/REFERENCE.md](docs/REFERENCE.md).

Typed-code syntax (`js/typeit-parse.js`, `parseProgram`, used by `js/typeit.js`):

- One command per line. Only letters, numbers, and spaces are needed.
- `move` moves one step. `move 3` moves 3 steps (1–8). `forward` and `forward 3` are accepted too.
- `left` / `right` turn in place. `turn left` / `turn right` are accepted too.
- `repeat 4` starts a loop (1–9). `end` closes it. Repeats nest up to 2 deep.
- `if blocked` runs the lines inside only when a rock or the edge is ahead. `else` runs the lines inside when the way is clear. `end` closes it.
- `teach NAME` starts a command and `end` closes it (World 8, `allowCommands: true`). `NAME` is one word of 3–10 lowercase letters, a–z, and cannot be an existing word (`move`, `left`, `right`, `turn`, `repeat`, `if`, `else`, `end`, `teach`); `go` is also allowed for the first World 8 lesson. After it is defined, `NAME` on its own line runs the command. Calls work inside `repeat` and `if blocked` / `else`, and a `teach` block can call commands taught earlier. A `teach` block cannot hold another `teach` and a command cannot call itself (directly or through another command).
- Command mistakes get kid-friendly messages: `teach` with no name, a bad name, a missing `end`, a word that was never taught (“I don't know the word 'jump'. Did you teach it?”), or a self-call.
- `set score 0` makes a number called score and sets it (0–20). `add 1 to score` adds 1–9 to it. Both are allowed only when `allowScore: true`; without it, old puzzles behave exactly as before.
- `repeat until score 3` starts a loop that runs until score reaches 3 (target 1–20). `end` closes it. It works with `move`, turns, `add` and commands inside, and nests like `repeat` (2 deep, 3 blocks deep in total).
- Score mistakes get kid-friendly messages with the line number: missing number (`set needs a number...`, `add needs a number...`, `repeat until needs a number...`), a missing `end` (`this repeat until has no end...`), or using score before `set` (`set score first, then add to it...` / `set score first, then use repeat until...`).
- Score win rule (World 9): Bolt must reach the star AND the score must equal `targetScore`. The score resets to 0 each time the child presses Run. If Bolt reaches the star with the wrong score, the message says the score is X of Y. If a `repeat until` loop hits its cap before the score gets there, the message says `score stopped at X of Y`. 
- Forgiving rules: capital letters are ignored, extra spaces and blank lines are ignored, and Windows/Unix line endings both work.
- Limits: at most 3 commands taught per puzzle, 80 code lines, 6 nested calls, 200 expanded actions, 30 loops per `repeat until` per run (`MAX_UNTIL_ITERATIONS` in `js/typeit-score.js`), and 2000 saved characters. The action limit and the loop cap stop a program from hanging the page. When the loop cap is hit, the message says the loop can only go 30 times.
- Mistakes get a kid-friendly message with the line number: unknown words, bad numbers, missing `end`, an extra `end`, a repeat that is too deep, or a repeat when `allowRepeat` is false. The bad line glows in the line-number gutter. Empty code gets a “type some code first” message.
- Helper keys (`Move`, `Left`, `Right`, `Repeat`, `If blocked`, `Else`, `Teach`, `End`, plus `Set score`, `Add 1`, `Until` when `allowScore` is true) insert their word at the cursor on a fresh line if needed. `Teach` inserts `teach ` and shows only when `allowCommands` is true. The score keys are defined in `js/typeit-score.js` and hidden by not rendering in puzzles without `allowScore`. The code box has line numbers, auto-grow, and no autocorrect/autocapitalize.
- Mount: `TypeIt.mount(container, config, { profileId, onSolved, state? })` returns `{ getSolved(), getCode(), run(), destroy() }`. Also exports `TypeIt.getSaved(profileId, id)`, `TypeIt.parseProgram`, and `TypeIt.STORAGE_KEY`.

## Draw with Code (World 10) and syntax

`draw` steps mount the turtle pad from `js/turtle.js` (parser in `js/turtle-parse.js`, styles in `css/turtle.css`). Lesson data sets `draw: { id, start: { x, y, heading }, guide: [{ x, y }], freeDraw?, starter?, winText?, hint?, ariaLabel? }`.

- The arena is a fixed 300 × 300 SVG board that scales to the phone width. The turtle is a blue arrow at `start`, pointing up (`heading: 0`).
- `forward 40` moves the turtle 40 steps and draws a line (1–200). `right 90` turns right and `left 45` turns left (1–360 degrees). The pen is always down.
- `repeat 4` ... `end` does the lines inside 4 times (1–9, up to 2 repeats deep; 80 lines and 200 actions). Capital letters, extra spaces and blank lines are ignored.
- Win rule: the pen must pass within 8 px of every guide dot, in any order. The counter shows `dots: 6 of 10`. Any code that works counts. The turtle resets on each Run.
- Draw mistakes get a line-number message: unknown word, missing number (`forward needs a number...`, `right needs a number...`), number outside the range (`forward can go from 1 to 200...`, `right can go from 1 to 360...`), `repeat` without a number, missing `end`, or extra `end`.
- Word bar above the code box: `Forward`, `Left`, `Right`, `Repeat`, `End` (inserts `forward `, `left `, `right `, `repeat ` and `end`).
- Free draw (`freeDraw: true`, no guide dots, 4th step of lesson 3): a blank board with a **Keep this drawing** button. Saved code and drawings go to `codeQuest.draw.v1` (see [docs/REFERENCE.md](docs/REFERENCE.md)); the last 6 show as small pictures that load the code again.
- Mount: `Turtle.mount(container, config, { profileId, onSolved })` returns `{ getSolved(), getCode(), run(), destroy() }`. Also exports `Turtle.getSaved`, `Turtle.parseDraw` and `Turtle.STORAGE_KEY`. See the turtle API in [docs/REFERENCE.md](docs/REFERENCE.md).

## File map

Each file has one concern. In a swarm, give each file one owner at a time.

| File | Owns | Notes for editors |
| --- | --- | --- |
| `index.html` | App shell for home, map, lessons, and arcade | `#app`, `#modal-root`, `#fx-layer`, meta tags, favicon as inline SVG. Loads `js/arcade.js` and `js/app.js`. Links `style.css`, `gadget.css`, `pc.css`, `arcade.css`, `gamemaker.css`, `character.css`, `turtle.css`. |
| `drill.html` | Lightning Round shell | Loads `js/drill-questions.js` then `js/drill.js`. Links `style.css`, `pc.css`, `drill.css`, `character.css`. |
| `grownups.html` | Grown-up corner shell | Loads `js/grownups-report.js`, `js/grownups-cert.js`, then `js/grownups.js`. Links `style.css`, `pc.css`, `character.css`. |
| `css/style.css` | Stylesheet entry | Imports `base.css`, `lesson.css`, `grownups.css`, `practice-park.css`, `typeit.css` in that order. Keep HTML linked to this file. |
| `css/base.css` | Core styles | Design tokens, reset, shared UI, scenery, home, quest map, world themes, modals, lesson engine, playground, grown-up styles, responsive and reduced-motion rules. |
| `css/lesson.css` | Lesson/playground part | Modals, toast, effects, lesson engine, celebration, playground. |
| `css/grownups.css` | Grown-up/responsive part | Grown-up gate and panel, keyframes, responsive rules, `prefers-reduced-motion`. |
| `css/practice-park.css` | Extra world colours | `coral`, `teal`, `plum`, `berry`, `indigo` themes and the wide-screen Practice Park map rule. |
| `css/typeit.css` | Type It styles | Code box, line numbers, helper keys, score counter pill, wide layout. Reuses `pg-*` classes from `lesson.css`. |
| `css/turtle.css` | Draw with Code styles | Turtle arena, guide dots, dots counter pill, free draw gallery, wide layout for `.pg.tu`. Reuses `pg-*` and `ti-*` classes. |
| `css/gadget.css` | Gadget builder + World 4 art | All builder classes start with `gadget-` or `.gadget`. Uses container queries. |
| `css/pc.css` | PC/tablet layout | All rules are inside media queries (700, 1024, 1280 px). Hover rules only on hover devices. |
| `css/arcade.css` | Arcade styles | Arcade banner, room, cards, game frame, five mini games. |
| `css/drill.css` | Lightning Round styles | Phone first, then tablet/PC. |
| `css/gamemaker.css` | Game Maker stub | Currently only a comment; no world or code uses it yet. |
| `css/character.css` | Character art + creator | Loaded on every page that shows a player’s face. Character sizing, 8 colour tints, home start card, creator sheet, Lightning Round empty card. |
| `js/config.js` | Constants and profiles | App version, storage keys, character parts (buddy, colour, hat, face extra), `sanitizeLook`, legacy starter list for old saves. No DOM code. |
| `js/character.js` | Character art | Draws one character SVG from four parts: `Character.svg(look)`, `Character.head(creature)`. No image files. |
| `js/creator.js` | Character creator sheet | Live preview, name box, buddy / colour / hat / face extra rows. Saves through `State.addProfile` or `State.updateProfile`. |
| `js/state.js` | Main save file | Only module for `codeQuest.save.v1`: schema, sanitizing, lesson and playground records, settings, summaries, reset. |
| `js/lessons.js` | Worlds, base lessons, part merging, lookup helpers, read-aloud rule | Imports the part files and exposes `WORLDS`, `LESSONS`, `getWorld`, `getLesson`, `getLessonNumber`, `getLessonIds`, `getLessonMaxStars`, `getTotalStars`, `getWorldsWithLessons`, `getReadAloudText`. |
| `js/parts/*.js` | Lesson content by world/topic | Each exports `lessons`. See “Add a lesson”. World 8 lives in `js/parts/world8-commands.js`, World 9 in `js/parts/world9-score.js` and World 10 in `js/parts/world10-draw.js`. |
| `js/app.js` | App router and home/map screens | Hash routes `#/home`, `#/map`, `#/lesson/<id>`, `#/arcade`. Profile pick, trail drawing, coming-soon modal, opens `js/creator.js`, mounts `LessonEngine` and `Arcade`. |
| `js/lesson-engine.js` | Lesson player | Runs steps, dots, Hear it, quizzes, mounts Playground / TypeIt / Gadget, star scoring, completion saving, celebration, replay. |
| `js/playground.js` | Block playground component | Blocks, nested Repeat, When tapped events, If blocked, See the code, Bolt grid runner, hint, save callbacks. |
| `js/gadget.js` | Gadget builder component | Gadget picker, flat block program, runner, checklist/goal evaluation, See the code, `codeQuest.gadget.v1`. |
| `js/typeit.js` | Type It component | Code box, helper keys, Bolt grid runner, `codeQuest.typeit.v1`. Imports score keys and helpers from `js/typeit-score.js`. |
| `js/typeit-parse.js` | Typed-code parser | Turns typed lines into a program tree and action list. Handles `teach NAME ... end`, command calls, World 9 score commands, limits, and friendly line messages. |
| `js/typeit-score.js` | World 9 score helper | Score helper keys, the score counter pill, the score value, the `repeat until` loop with its 30-loop cap, and the score win/fail messages. Small module imported by `js/typeit.js`. |
| `js/turtle.js` | World 10 turtle pad | Draw Code Pad, word bar, turtle runner, dot progress, free draw gallery, `codeQuest.draw.v1`. Imports `js/turtle-parse.js`. |
| `js/turtle-parse.js` | Turtle draw parser | Turns typed lines into turtle actions: `forward`, `left`, `right`, `repeat`/`end`, limits, friendly line messages, path helpers. |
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
| `docs/REFERENCE.md` | Deep reference | Step types, playground and gadget config, save keys, state helpers and shared APIs. |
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
  theme: 'mint', // gold | mint | grape | sky | coral | teal | plum | berry | indigo
}
```

2. Add lessons with `worldId: 'my-world'`.
3. Add or reuse a `.world-card--<theme>` colour block in `css/practice-park.css` or `css/base.css`.
4. A world with no lessons does not show on the map.

## How to add a step type

1. Add the markup function and a branch in `stepMarkup`, `renderStep`, and `isStepComplete` in `js/lesson-engine.js`. If it is a puzzle that should count for the third star, add it to `hasSolvedPlaygrounds`. If it should mount a component, mount and destroy it in `renderStep` and `destroy`.
2. Add any styles to an owning CSS file (for example `css/lesson.css` or a new stylesheet linked from the HTML).
3. If it saves data, give it an owned key or a main save field with sanitizing, and document it in this README.
4. Update the step table in `docs/REFERENCE.md` and the comment in `js/lessons.js`.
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
