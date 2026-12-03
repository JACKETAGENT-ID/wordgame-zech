// main.js — wires Summit Ladder together: screens, keyboard + mouse, timer, shots.
// ?shot=start|play|end stages a fixed scene for screenshots and sets window.__shotReady.
import { MOUNTAINS } from "./words.js";
import { applyGuess, checkGuess, frozenAt, intendedAt, newClimb } from "./ladder.js";
import { renderHowto, renderHud, renderMountainEnd, renderPlay, renderSummit } from "./render.js";

const params = new URLSearchParams(window.location.search);
const shot = params.get("shot");
const hud = document.getElementById("hud");
const screen = document.getElementById("screen");
const status = document.getElementById("status");

let mode = "howto"; // howto | play | mend | summit
let climb = null;
let results = [];
let totalScore = 0;
let draft = "";
let feedback = "Type your next rung, then press Enter.";
let feedbackGood = true;
let startedAt = 0;

function announce(msg) { status.textContent = msg; }

function draw() {
  renderHud(hud, mode === "howto" ? null : climb, totalScore, mode);
  if (mode === "howto") renderHowto(screen, startGame);
  else if (mode === "play") renderPlay(screen, climb, draft, feedback, feedbackGood);
  else if (mode === "mend") renderMountainEnd(screen, climb, totalScore, nextMountain);
  else renderSummit(screen, results, totalScore, restart);
  screen.querySelectorAll("[data-key]").forEach((b) =>
    b.addEventListener("click", () => pressKey(b.dataset.key)));
}

function startGame() {
  results = []; totalScore = 0; climb = newClimb(0);
  draft = ""; feedback = "Type your next rung, then press Enter."; feedbackGood = true;
  startedAt = performance.now(); mode = "play"; draw();
}

function nextMountain() {
  if (climb.mountainIndex + 1 >= MOUNTAINS.length) { mode = "summit"; draw(); return; }
  climb = newClimb(climb.mountainIndex + 1);
  draft = ""; feedback = "New mountain! Type your next rung."; feedbackGood = true;
  startedAt = performance.now(); mode = "play"; draw();
}

function restart() { startGame(); }

function submitGuess() {
  if (mode !== "play" || !climb) return;
  const frozen = frozenAt(climb.mountain, climb.steps);
  const check = checkGuess(climb.current, draft, frozen);
  if (!check.ok) { feedback = check.why; feedbackGood = false; announce(feedback); draw(); return; }
  climb.seconds = Math.round((performance.now() - startedAt) / 1000);
  feedback = applyGuess(climb, draft);
  feedbackGood = true;
  announce(feedback);
  draft = "";
  if (climb.done) { totalScore += climb.score; results.push(climb); mode = "mend"; }
  draw();
}

function pressKey(key) {
  if (mode === "howto" && (key === "Enter" || key === " ")) { startGame(); return; }
  if (mode === "mend" && key === "Enter") { nextMountain(); return; }
  if (mode === "summit" && key === "Enter") { restart(); return; }
  if (mode !== "play") return;
  if (key === "Enter") submitGuess();
  else if (key === "Backspace") { draft = draft.slice(0, -1); draw(); }
  else if (/^[a-zA-Z]$/.test(key) && draft.length < 4) { draft += key.toLowerCase(); draw(); }
}

document.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === "Backspace" || /^[a-zA-Z]$/.test(e.key)) {
    e.preventDefault(); pressKey(e.key);
  }
});

// ---- screenshot staging: play the real rules forward, deterministically ----
function stageShot(name) {
  if (name === "start") { mode = "howto"; draw(); return; }
  if (name === "end") {
    // Climb every mountain on the par path, first try, fixed fake time.
    results = MOUNTAINS.map((m, i) => {
      const c = newClimb(i);
      c.seconds = 45;
      for (let s = 0; s < m.rungs.length; s += 1) applyGuess(c, intendedAt(m, s));
      return c;
    });
    totalScore = results.reduce((sum, c) => sum + c.score, 0);
    climb = results[results.length - 1];
    mode = "summit"; draw(); return;
  }
  // play: mountain 1, two rungs climbed, third rung half-typed.
  climb = newClimb(0);
  climb.seconds = 20;
  applyGuess(climb, "cord");
  applyGuess(climb, "word");
  draft = "wa";
  feedback = `Nice climb! "WORD" fits the clue.`;
  feedbackGood = true;
  mode = "play"; draw();
}

if (shot) {
  stageShot(shot);
  requestAnimationFrame(() => requestAnimationFrame(() => { window.__shotReady = true; }));
} else {
  draw();
}
