// render.js — paints every screen into #screen and the HUD into #hud. DOM only.
import { MOUNTAINS } from "./words.js";
import { clueAt, frozenAt } from "./ladder.js";

const ROWS = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"];

function esc(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
}

export function renderHud(hud, climb, totalScore, screen) {
  if (!climb) { hud.innerHTML = `<span>5 mountains · 1 ladder each · no timer pressure, just par</span>`; return; }
  const m = climb.mountain;
  hud.innerHTML =
    `<span>Mountain <b>${climb.mountainIndex + 1}/5 — ${esc(m.name)}</b></span>` +
    `<span>Rung <b>${Math.min(climb.steps + 1, m.rungs.length)}/${m.rungs.length}</b></span>` +
    `<span>Target <b>${m.target.toUpperCase()}</b></span>` +
    `<span>Par <b>${m.par}</b></span>` +
    `<span>Steps <b>${climb.steps}</b></span>` +
    `<span>Score <b>${totalScore}</b></span>` +
    (screen === "play" ? `<span>❄ Frozen: letter <b>${frozenAt(m, climb.steps) + 1}</b></span>` : "");
}

export function renderHowto(el, onStart) {
  el.innerHTML = `<div class="panel"><h2>HOW TO PLAY — SUMMIT LADDER</h2>
  <p>Climb <b>5 mountains</b>. Each mountain turns a START word into a TARGET word,
  one rung at a time. Reach the summit of all five to win.</p>
  <div class="rules">
  <div class="rule"><b>1 · ONE LETTER.</b> Each rung changes exactly ONE letter of the current word,
  and the new word must be a real word from the list.</div>
  <div class="rule"><b>2 · FOLLOW THE CLUE.</b> Every rung shows a clue — the word it points at is the
  fastest way up. Other legal words work too, but cost steps against par.</div>
  <div class="rule"><b>3 · FROZEN LETTERS ❄.</b> The wind freezes one letter position on every rung
  (ice-blue tile). A frozen letter cannot change. After each correct rung the wind
  freezes a different position — watch the ice move!</div>
  <div class="rule"><b>4 · SCORE.</b> Beat par for full marks: 1000 per mountain, minus 60 per extra step,
  plus a time bonus and +100 if every rung was first try.</div>
  </div>
  <h3>Controls</h3>
  <p>Type letters on your keyboard, <b>Backspace</b> to erase, <b>Enter</b> to climb.
  Or click the on-screen keyboard. Mouse works for every button.</p>
  <h3>The five mountains</h3>
  <p>${MOUNTAINS.map((m, i) => `${i + 1}. ${esc(m.name)}: <b>${m.start.toUpperCase()} → ${m.target.toUpperCase()}</b> (par ${m.par})`).join("<br>")}</p>
  <button class="bigbtn" id="startBtn">Start climbing ⛰</button></div>`;
  el.querySelector("#startBtn").addEventListener("click", onStart);
}

export function renderPlay(el, climb, draft, feedback, good) {
  const m = climb.mountain;
  const frozen = frozenAt(m, climb.steps);
  const tiles = climb.current.split("").map((ch, i) =>
    `<span class="tile${i === frozen ? " frozen" : ""}">${esc(ch)}</span>`).join("");
  const draftTiles = [0, 1, 2, 3].map((i) =>
    `<span class="tile edit${i === frozen ? " frozen" : ""}">${esc(draft[i] ?? "")}</span>`).join("");
  el.innerHTML = `<div class="panel">
  <div class="wordrow" aria-label="Current word">${tiles}</div>
  <p class="clue">Next rung — clue: <b>${esc(clueAt(m, climb.steps))}</b></p>
  <p class="target">Climb from <b>${climb.current.toUpperCase()}</b> toward <b>${m.target.toUpperCase()}</b></p>
  <p class="frozen-note">❄ Letter ${frozen + 1} is FROZEN — it cannot change on this rung. The wind moves the ice after each rung.</p>
  <div class="wordrow" aria-label="Your guess">${draftTiles}</div>
  <p class="feedback ${good ? "good" : "bad"}" id="fb">${esc(feedback)}</p>
  <div class="history">${climb.history.map((w, i) => `<span class="${i === 0 ? "start" : ""}">${esc(w.toUpperCase())}</span>`).join(" → ")}</div>
  <div class="kbd">${ROWS.map((row) => `<div class="krow">${row.split("").map((k) =>
    `<button class="key" data-key="${k}">${k}</button>`).join("")}</div>`).join("")}
  <div class="krow"><button class="key wide" data-key="Backspace">⌫ Erase</button>
  <button class="key wide" data-key="Enter">↵ Climb</button></div></div></div>`;
}

export function renderMountainEnd(el, climb, totalScore, onNext) {
  const m = climb.mountain;
  el.innerHTML = `<div class="panel"><h2>🏔 ${esc(m.name)} — SUMMIT REACHED!</h2>
  <p class="score">You turned <b>${m.start.toUpperCase()}</b> into <b>${m.target.toUpperCase()}</b>
  in <b>${climb.steps}</b> steps (par ${m.par}) — mountain score <b>${climb.score}</b>.</p>
  <p>Ladder: ${climb.history.map((w) => esc(w.toUpperCase())).join(" → ")}</p>
  <p class="score">Total score so far: <b>${totalScore}</b></p>
  <button class="bigbtn" id="nextBtn">${climb.mountainIndex + 1 < 5 ? "Next mountain →" : "See the final summit →"}</button></div>`;
  el.querySelector("#nextBtn").addEventListener("click", onNext);
}

export function renderSummit(el, results, totalScore, onAgain) {
  el.innerHTML = `<div class="panel"><h2>🏆 YOU SUMMITED ALL FIVE MOUNTAINS!</h2>
  <p class="score">Final score: <b>${totalScore}</b></p>
  ${results.map((r) => `<div class="sumrow"><span>${esc(r.mountain.name)}: ${r.mountain.start.toUpperCase()} → ${r.mountain.target.toUpperCase()}</span><span>${r.steps} steps · ${r.score} pts</span></div>`).join("")}
  <p>Five peaks, five ladders, one climber. The wind is already freezing the next route — play again?</p>
  <button class="bigbtn" id="againBtn">Climb again ↻</button></div>`;
  el.querySelector("#againBtn").addEventListener("click", onAgain);
}
