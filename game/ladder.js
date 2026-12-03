// ladder.js — the pure climbing rules: one-letter steps, frozen letters, scoring.
// No DOM here, so the rules can be tested on their own.
import { MOUNTAINS, WORDS } from "./words.js";

/** Positions that differ between two equal-length words. */
export function diffPositions(a, b) {
  const out = [];
  for (let i = 0; i < a.length; i += 1) if (a[i] !== b[i]) out.push(i);
  return out;
}

/** The frozen position on rung `step` of a mountain (ice set by the wind). */
export function frozenAt(mountain, step) {
  return mountain.rungs[Math.min(step, mountain.rungs.length - 1)].frozen;
}

/** The clue the player is solving on rung `step`. */
export function clueAt(mountain, step) {
  return mountain.rungs[Math.min(step, mountain.rungs.length - 1)].clue;
}

/** The word the clue points at on rung `step` (the par path). */
export function intendedAt(mountain, step) {
  return mountain.rungs[Math.min(step, mountain.rungs.length - 1)].word;
}

/**
 * Check a guess against the current word. Returns { ok } or { ok:false, why }.
 * A legal step: a real word, exactly one letter changed, frozen letter untouched.
 */
export function checkGuess(current, guess, frozen) {
  const g = guess.toLowerCase();
  if (g.length !== 4) return { ok: false, why: "Type a 4-letter word." };
  if (!WORDS.has(g)) return { ok: false, why: `"${g.toUpperCase()}" is not in the word list.` };
  const diff = diffPositions(current, g);
  if (diff.length === 0) return { ok: false, why: "That is the word you are standing on." };
  if (diff.length !== 1) return { ok: false, why: `Change exactly ONE letter — you changed ${diff.length}.` };
  if (diff[0] === frozen) return { ok: false, why: "That letter is FROZEN by ice — pick another one!" };
  return { ok: true, changed: diff[0] };
}

/** Fresh climb state for mountain `index` (0-based). */
export function newClimb(index) {
  const m = MOUNTAINS[index];
  return {
    mountainIndex: index, mountain: m, current: m.start,
    steps: 0, firstTry: true, firstTryStreak: 0, history: [m.start],
    done: false, score: 0, seconds: 0,
  };
}

/** Apply a legal guess; returns the feedback message. Mutates the climb. */
export function applyGuess(climb, guess) {
  const g = guess.toLowerCase();
  climb.steps += 1;
  climb.current = g;
  climb.history.push(g);
  const intended = intendedAt(climb.mountain, climb.steps - 1);
  let msg;
  if (g === intended) {
    msg = `Nice climb! "${g.toUpperCase()}" fits the clue.`;
    climb.firstTryStreak += 1;
  } else {
    msg = `"${g.toUpperCase()}" is a legal step — but the clue points elsewhere. Keep climbing!`;
    climb.firstTry = false;
  }
  if (g === climb.mountain.target) {
    climb.done = true;
    const extra = Math.max(0, climb.steps - climb.mountain.par);
    const timeBonus = Math.max(0, 300 - climb.seconds * 2);
    const streakBonus = climb.firstTry ? 100 : 0;
    climb.score = Math.max(100, 1000 - 60 * extra) + timeBonus + streakBonus;
    msg = `SUMMIT! ${climb.mountain.target.toUpperCase()} in ${climb.steps} steps (par ${climb.mountain.par}). Score ${climb.score}.`;
  }
  return msg;
}

export { MOUNTAINS };
