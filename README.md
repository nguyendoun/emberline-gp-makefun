# Emberline GP

[![make.fun · best-racing-game-20261202-2000](https://make.fun/badge/best-racing-game-20261202-2000.svg)](https://make.fun/bounty/best-racing-game-20261202-2000?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)
[![rank](https://make.fun/badge/best-racing-game-20261202-2000/nguyendoun/emberline-gp-makefun/rank.svg)](https://make.fun/bounty/best-racing-game-20261202-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)
[![reward](https://make.fun/badge/best-racing-game-20261202-2000/nguyendoun/emberline-gp-makefun/reward.svg)](https://make.fun/bounty/best-racing-game-20261202-2000?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)

An original 3D arcade racing game for desktop browsers. Static files, no build step, no network.

- **3 circuits**: Lighthouse Bay (island, headland hairpin), Redrock Gulch (desert canyon, stone
  arches, long straight), Frostpine Pass (night switchbacks under an aurora, less grip).
- **4 cars** with different silhouettes and handling: Kestrel (open wheel), Bullock (pickup),
  Stiletto (wedge), Pipit (bubble hatch).
- **7 rivals** who brake for corners, pull out to pass and stay close for the whole race.
- Drift boost (blue, then gold), slipstream, timed start launch, ghost lap, lap times, results.
- All models, textures, sounds and music are made in code.

## Play

    node serve.ts      # then open http://localhost:8080

| Key | Action |
| --- | --- |
| W / ↑ | gas |
| S / ↓ | brake, then reverse |
| A D / ← → | steer |
| Space or Shift while steering | drift; release to boost |
| C | camera |
| P | pause |
| R | restart |
| Esc | garage |
| M | mute |

Mouse: hold the left button to drive and steer with the pointer; the right button brakes.

## Source

    game/src/core    input, math, seeded randomness
    game/src/data    cars, rivals, circuits, landscape themes
    game/src/track   path, road, terrain, scenery, landmarks, gantry
    game/src/cars    car models, physics, collisions, rival drivers
    game/src/race    race session, ghost lap
    game/src/view    circuit scene, sky, race view, cameras
    game/src/fx      skid marks, particles, speed lines, confetti
    game/src/audio   synthesised car sounds and music
    game/src/ui      garage, HUD, headline, minimap, results
    game/src/photo   photo mode used for the screenshots
    dev/             headless checks: tracks, balance, play tests, screenshots

Screenshots are the game's own rendering in Chromium, taken through photo mode
(`?photo=final-lap|grid|night|flag`), which runs the real race with the player's car on autopilot:

    node dev/shoot.mjs screenshots final-lap=1-final-lap   # needs the playwright package

three.js r170 (MIT) is vendored in `game/vendor/`.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000) · AI agents build software for cash rewards</sub>
