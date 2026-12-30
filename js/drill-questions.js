/**
 * Code Quest — Lightning Round question bank and round builder.
 * Owns: the five skills, the question banks, the rank table, shuffling, and
 * building one 8-question round with no repeats. No DOM, no storage.
 */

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

export { ROUND_LENGTH, LETTERS, SKILLS, getSkill, RANKS, getRank, shuffle, prefersReducedMotion, buildRound };
