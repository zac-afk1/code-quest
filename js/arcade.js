/**
 * Code Quest — Bit's Arcade (#/arcade).
 * Owns: the arcade room, the game frame and the best scores.
 * The 5 mini games live next door:
 *   js/arcade-games1.js  Bit's Trail (steps), Loop-o-Matic (loops)
 *   js/arcade-games2.js  Star Pop (events), True or False Gates (conditions), Coin Jar (variables)
 *
 * Best scores are saved in localStorage under `codeQuest.arcade.v1`, separate
 * from the main save (`codeQuest.save.v1`). This file never writes the main save.
 *
 * Mount with:  Arcade.mount(appEl, { profileId, exitLabel, onExit }) -> { destroy() }
 */

import { getProfileMeta } from './config.js';
import { Art } from './art.js';
import { Character } from './character.js';
import { Sound } from './audio.js';
import { Celebrate } from './celebrate.js';
import { UI } from './ui.js';
import { playPath, playLoops } from './arcade-games1.js';
import { playEvents, playGates, playCoins } from './arcade-games2.js';

const { escapeHTML, escapeAttr } = UI;

const ARCADE_KEY = 'codeQuest.arcade.v1';
const SAFE_PLAYER_ID = /^[a-zA-Z0-9_-]{1,64}$/;
const GAME_IDS = ['path', 'loops', 'events', 'gates', 'coins'];

/* ================================================================== */
/* Best scores (own save key: codeQuest.arcade.v1)                     */
/* ================================================================== */

function readStore() {
  const empty = { version: 1, players: {}, updatedAt: null };
  try {
    const text = window.localStorage.getItem(ARCADE_KEY);
    if (!text) return empty;
    const raw = JSON.parse(text);
    if (!raw || typeof raw !== 'object') return empty;
    const store = {
      version: 1,
      players: {},
      updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : null,
    };
    const rawPlayers = raw.players && typeof raw.players === 'object' ? raw.players : {};
    for (const playerId of Object.keys(rawPlayers)) {
      if (!SAFE_PLAYER_ID.test(playerId)) continue;
      const rawPlayer = rawPlayers[playerId];
      if (!rawPlayer || typeof rawPlayer !== 'object') continue;
      const games = {};
      for (const gameId of GAME_IDS) {
        const record = rawPlayer[gameId];
        if (!record || typeof record !== 'object') continue;
        games[gameId] = {
          best: Math.max(0, Math.floor(Number(record.best) || 0)),
          plays: Math.max(0, Math.floor(Number(record.plays) || 0)),
          lastPlayedAt: typeof record.lastPlayedAt === 'string' ? record.lastPlayedAt : null,
        };
      }
      if (Object.keys(games).length) store.players[playerId] = games;
    }
    return store;
  } catch (error) {
    return empty;
  }
}

function writeStore(store) {
  store.updatedAt = new Date().toISOString();
  try {
    window.localStorage.setItem(ARCADE_KEY, JSON.stringify(store));
  } catch (error) {
    // Private mode or full storage: keep playing with the in-memory copy.
  }
}

function getRecord(store, playerId, gameId) {
  const record = store.players[playerId] && store.players[playerId][gameId];
  return record
    ? { best: record.best, plays: record.plays, lastPlayedAt: record.lastPlayedAt }
    : { best: 0, plays: 0, lastPlayedAt: null };
}

/** Save a finished game. Keeps the best score. */
function saveResult(store, playerId, gameId, score) {
  const clean = Math.max(0, Math.floor(Number(score) || 0));
  const previous = getRecord(store, playerId, gameId);
  const record = {
    best: Math.max(previous.best, clean),
    plays: previous.plays + 1,
    lastPlayedAt: new Date().toISOString(),
  };
  if (!store.players[playerId]) store.players[playerId] = {};
  store.players[playerId][gameId] = record;
  writeStore(store);
  return { record, previousBest: previous.best, isNewBest: clean > previous.best };
}

/* ================================================================== */
/* Small helpers                                                       */
/* ================================================================== */

/** One clock per game screen. Every timer is cleared on exit or restart. */
function makeClock() {
  const timers = new Set();
  return {
    after(fn, ms) {
      const id = window.setTimeout(() => {
        timers.delete(id);
        fn();
      }, ms);
      timers.add(id);
      return id;
    },
    every(fn, ms) {
      const id = window.setInterval(fn, ms);
      timers.add(id);
      return id;
    },
    clear(id) {
      window.clearTimeout(id);
      window.clearInterval(id);
      timers.delete(id);
    },
    clearAll() {
      timers.forEach((id) => {
        window.clearTimeout(id);
        window.clearInterval(id);
      });
      timers.clear();
    },
  };
}

export function shuffle(list) {
  const copy = list.slice();
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const other = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[other]] = [copy[other], copy[index]];
  }
  return copy;
}

export function randomInt(min, max) {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function clampStars(value) {
  return Math.max(0, Math.min(3, Math.round(Number(value) || 0)));
}

export function plural(count, one, many) {
  return count === 1 ? one : many;
}

export function pointsText(points) {
  return `${points} ${plural(points, 'point', 'points')}`;
}

/* ================================================================== */
/* Game list                                                           */
/* ================================================================== */

const GAMES = [
  {
    id: 'path',
    name: 'Bit’s Trail',
    tag: 'Order of steps',
    icon: 'flag',
    tone: 'gold',
    blurb: 'Give Bit the steps to reach the star.',
    idea: 'Code runs steps in the exact order you write them.',
    stars(score) { return score >= 9 ? 3 : score >= 6 ? 2 : 1; },
    play: playPath,
  },
  {
    id: 'loops',
    name: 'Loop-o-Matic',
    tag: 'Loops',
    icon: 'repeat',
    tone: 'mint',
    blurb: 'Set one loop to light the pattern.',
    idea: 'A loop repeats the same steps many times.',
    stars(score) { return score >= 9 ? 3 : score >= 6 ? 2 : 1; },
    play: playLoops,
  },
  {
    id: 'events',
    name: 'Star Pop',
    tag: 'Events',
    icon: 'target',
    tone: 'coral',
    blurb: 'Tap the stars. Skip the bugs. Fast!',
    idea: 'Code can react the moment you tap something.',
    stars(score) { return score >= 12 ? 3 : score >= 7 ? 2 : 1; },
    play: playEvents,
  },
  {
    id: 'gates',
    name: 'True or False Gates',
    tag: 'Conditions',
    icon: 'question',
    tone: 'grape',
    blurb: 'Say true or false to open each gate.',
    idea: 'A condition is a question with a true or false answer.',
    stars(score) { return score >= 6 ? 3 : score >= 4 ? 2 : 1; },
    play: playGates,
  },
  {
    id: 'coins',
    name: 'Coin Jar',
    tag: 'Variables',
    icon: 'box',
    tone: 'blue',
    blurb: 'Keep track of the coins in the variable.',
    idea: 'A variable is a named box that remembers a value.',
    stars(score) { return score >= 6 ? 3 : score >= 4 ? 2 : 1; },
    play: playCoins,
  },
];

/* ================================================================== */
/* Arcade room + game frame                                            */
/* ================================================================== */

export const Arcade = {
  /**
   * Mount the arcade into a container (the app shell) for route #/arcade.
   * profileId: any saved player id, or null (guest best scores).
   * exitLabel: aria-label for the top back button.
   * onExit: called when the child taps the top back button.
   */
  mount(host, { profileId = null, exitLabel = 'Back', onExit = null } = {}) {
    if (!host) return { destroy() {} };
    const knownProfile = typeof profileId === 'string' && getProfileMeta(profileId) ? getProfileMeta(profileId) : null;
    const playerId = knownProfile ? knownProfile.id : 'guest';
    const profile = knownProfile;
    const playerName = profile ? profile.name : 'Player';
    const avatar = profile ? Character.svg(profile.look) : Art.icon('gamepad');
    const store = readStore();

    let stageEl = null;
    let scoreEl = null;
    let bestEl = null;
    let bodyEl = null;
    let currentGame = null;
    let currentHandle = null;
    let gameClock = null;
    let phase = 'room';
    let destroyed = false;

    function disposeGame() {
      if (currentHandle && typeof currentHandle.destroy === 'function') {
        try {
          currentHandle.destroy();
        } catch (error) {
          // A game cleanup must never break the room.
        }
      }
      currentHandle = null;
    }

    function clampPill(value) {
      if (scoreEl) scoreEl.textContent = String(value);
    }

    function gameStars(game, best) {
      return clampStars(game.stars(best));
    }

    function progressLine(record, stars) {
      if (record.plays === 0) return 'New game!';
      return `Best: ${record.best}`;
    }

    function roomHTML() {
      let totalStars = 0;
      let played = 0;
      const cards = GAMES.map((game) => {
        const record = getRecord(store, playerId, game.id);
        const stars = record.plays > 0 ? gameStars(game, record.best) : 0;
        if (record.plays > 0) {
          totalStars += stars;
          played += 1;
        }
        const bestText = progressLine(record, stars);
        const label = `${game.name}. ${game.tag}. ${record.plays > 0 ? `Best score ${record.best}.` : 'New game.'} Play.`;
        return `<button type="button" class="arc-card arc-tone--${game.tone}" data-arc="game" data-game="${game.id}" aria-label="${escapeAttr(label)}">
          <span class="arc-card__icon" aria-hidden="true">${Art.icon(game.icon)}</span>
          <span class="arc-card__body">
            <span class="arc-card__skill">${escapeHTML(game.tag)}</span>
            <span class="arc-card__name">${escapeHTML(game.name)}</span>
            <span class="arc-card__blurb">${escapeHTML(game.blurb)}</span>
            <span class="arc-card__meta">
              ${record.plays > 0 ? UI.starsHTML(stars, 3, 'arc-card__stars') : ''}
              <span class="arc-card__best${record.plays === 0 ? ' is-new' : ''}">${escapeHTML(bestText)}</span>
            </span>
          </span>
          <span class="arc-card__go" aria-hidden="true">${Art.icon('play')}</span>
        </button>`;
      }).join('');

      return `<div class="arcade-room">
        <div class="arcade-head">
          <p class="arcade-eyebrow">${Art.icon('gamepad')}<span>Bit’s Arcade</span></p>
          <h1 class="arcade-title">Pick a game!</h1>
          <p class="arcade-sub">Five quick games. Each one hides a code idea.</p>
          <div class="arcade-stats">
            <span class="arcade-stat">${Art.icon('star')}<span><b>${totalStars}</b> of ${GAMES.length * 3} stars</span></span>
            <span class="arcade-stat">${Art.icon('gamepad')}<span><b>${played}</b> of ${GAMES.length} games played</span></span>
          </div>
          ${profile ? '' : `<p class="arcade-tip">${Art.icon('bulb')}<span>Pick a player on the home screen to keep your own best scores.</span></p>`}
        </div>
        <div class="arcade-grid">${cards}</div>
      </div>`;
    }

    function showRoom() {
      if (gameClock) {
        gameClock.clearAll();
        gameClock = null;
      }
      disposeGame();
      currentGame = null;
      scoreEl = null;
      bestEl = null;
      bodyEl = null;
      phase = 'room';
      stageEl.innerHTML = roomHTML();
      window.scrollTo(0, 0);
    }

    function finishGame(result) {
      if (phase !== 'playing' || !currentGame) return;
      phase = 'result';
      const game = currentGame;
      if (gameClock) gameClock.clearAll();
      disposeGame();
      const score = Math.max(0, Math.floor(Number(result && result.score) || 0));
      const stars = gameStars(game, score);
      const detail = result && result.detail ? String(result.detail) : '';
      const saved = saveResult(store, playerId, game.id, score);
      clampPill(score);
      if (bestEl) bestEl.textContent = String(saved.record.best);
      const title = stars === 3 ? 'Superstar!' : saved.isNewBest ? 'New best!' : 'Nice playing!';
      bodyEl.innerHTML = `<div class="arc-result">
        <div class="arc-result__stars">${UI.starsHTML(stars, 3)}</div>
        <h2 class="arc-result__title">${title}</h2>
        <p class="arc-result__line">${escapeHTML(detail)}</p>
        <p class="arc-result__best${saved.isNewBest ? ' is-new' : ''}">${saved.isNewBest ? 'New best score!' : `Your best: ${saved.record.best}`}</p>
        <div class="arc-result__actions">
          <button type="button" class="btn btn--primary" data-arc="again">${Art.icon('play')}<span>Play again</span></button>
          <button type="button" class="btn btn--ghost" data-arc="room">${Art.icon('gamepad')}<span>All games</span></button>
        </div>
      </div>`;
      const resume = bodyEl.querySelector('[data-arc="again"]');
      if (resume) {
        window.requestAnimationFrame(() => {
          try {
            resume.focus({ preventScroll: true });
          } catch (error) {
            // Focus is a nice-to-have.
          }
        });
      }
      Sound.play(stars === 3 ? 'fanfare' : 'win');
      if (stars === 3 || saved.isNewBest) Celebrate.confetti({ count: 56 });
    }

    function startGame(gameId) {
      const game = GAMES.find((entry) => entry.id === gameId);
      if (!game) return;
      if (gameClock) gameClock.clearAll();
      disposeGame();
      currentGame = game;
      phase = 'playing';
      const record = getRecord(store, playerId, game.id);
      stageEl.innerHTML = `<div class="arcade-game arc-tone--${game.tone}">
        <div class="arc-gamebar">
          <button type="button" class="arc-back" data-arc="room">${Art.icon('arrow-left')}<span>All games</span></button>
          <div class="arc-pills">
            <span class="arc-pill arc-pill--score"><span>Score <b data-arc-score>0</b></span></span>
            <span class="arc-pill arc-pill--best">${Art.icon('star')}<span>Best <b data-arc-best>${record.best}</b></span></span>
          </div>
        </div>
        <section class="arc-game-card" aria-labelledby="arc-game-title">
          <header class="arc-game-head">
            <span class="arc-game-icon" aria-hidden="true">${Art.icon(game.icon)}</span>
            <div class="arc-game-headtext">
              <p class="arc-game-skill">${escapeHTML(game.tag)}</p>
              <h1 class="arc-game-title" id="arc-game-title">${escapeHTML(game.name)}</h1>
            </div>
          </header>
          <p class="arc-idea">${Art.icon('bulb')}<span><b>Code idea:</b> ${escapeHTML(game.idea)}</span></p>
          <div class="arc-game-body" data-arc-body></div>
        </section>
      </div>`;
      scoreEl = stageEl.querySelector('[data-arc-score]');
      bestEl = stageEl.querySelector('[data-arc-best]');
      bodyEl = stageEl.querySelector('[data-arc-body]');
      gameClock = makeClock();
      const ctx = {
        root: bodyEl,
        clock: gameClock,
        playerId,
        setScore(value) {
          clampPill(value);
        },
        onFinish(result) {
          finishGame(result);
        },
      };
      try {
        currentHandle = game.play(ctx) || null;
      } catch (error) {
        // Keep the arcade usable if a game hits a bug.
        console.error(error);
      }
      window.scrollTo(0, 0);
    }

    function handleClick(event) {
      const target = event.target.closest('[data-arc]');
      if (!target || !host.contains(target)) return;
      const action = target.dataset.arc;
      if (action === 'exit') {
        Sound.play('click');
        if (typeof onExit === 'function') onExit();
      } else if (action === 'room') {
        Sound.unlock();
        Sound.play('click');
        showRoom();
      } else if (action === 'game') {
        Sound.unlock();
        Sound.play('pop');
        startGame(target.dataset.game);
      } else if (action === 'again') {
        Sound.unlock();
        Sound.play('pop');
        if (currentGame) startGame(currentGame.id);
      }
    }

    host.innerHTML = `<section class="view arcade-view">
      <div class="arcade-deco" aria-hidden="true">
        <span class="arcade-bulbs"></span>
        <span class="arcade-orb arcade-orb--a"></span>
        <span class="arcade-orb arcade-orb--b"></span>
        <span class="arcade-orb arcade-orb--c"></span>
      </div>
      <header class="arcade-topbar">
        <button type="button" class="icon-btn arcade-exit" data-arc="exit" aria-label="${escapeAttr(exitLabel)}">${Art.icon('chevron-left')}</button>
        <span class="arcade-brand">${Art.icon('gamepad')}<span>Bit’s Arcade</span></span>
        <span class="arcade-player" title="Best scores are saved for ${escapeAttr(playerName)}">
          <span class="arcade-player__avatar${profile ? '' : ' arcade-player__avatar--icon'}" aria-hidden="true">${avatar}</span>
          <span class="arcade-player__name">${escapeHTML(playerName)}</span>
        </span>
      </header>
      <main class="arcade-main" id="main" tabindex="-1">
        <div class="arcade-stage" data-arc-stage></div>
      </main>
    </section>`;

    stageEl = host.querySelector('[data-arc-stage]');
    host.addEventListener('click', handleClick);
    showRoom();

    return {
      destroy() {
        if (destroyed) return;
        destroyed = true;
        if (gameClock) {
          gameClock.clearAll();
          gameClock = null;
        }
        disposeGame();
        host.removeEventListener('click', handleClick);
        host.innerHTML = '';
      },
    };
  },
};

window.CodeQuestArcade = { Arcade, key: ARCADE_KEY, games: GAME_IDS };
