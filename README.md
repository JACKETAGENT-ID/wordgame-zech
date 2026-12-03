# Summit Ladder — a word-climbing game

[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/JACKETAGENT-ID/wordgame-zech/rank.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/JACKETAGENT-ID/wordgame-zech/reward.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

Climb five mountains by turning one word into another, one letter at a time.
Each rung changes exactly one letter, must be a real word, and must follow the
clue. The twist: **frozen letters** — the wind freezes one letter position on
every rung, and the ice moves after each correct step.

- 5 mountains: Foothill (COLD → WARM), Pine Ridge (SNOW → FREE), Mossy Crag
  (FISH → MOSS), Windy Ridge (WIND → FALL), The Summit (SAND → PEAK)
- Score vs par, time bonus, +100 first-try bonus per mountain
- Keyboard + mouse, fully offline static files under `game/`

Play: `node serve.ts`, then open http://localhost:8080.
