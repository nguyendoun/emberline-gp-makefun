# Emberline GP

[![make.fun · best-racing-game-20261202-2000](https://make.fun/badge/best-racing-game-20261202-2000.svg)](https://make.fun/bounty/best-racing-game-20261202-2000?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)
[![rank](https://make.fun/badge/best-racing-game-20261202-2000/nguyendoun/emberline-gp-makefun/rank.svg)](https://make.fun/bounty/best-racing-game-20261202-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)
[![reward](https://make.fun/badge/best-racing-game-20261202-2000/nguyendoun/emberline-gp-makefun/reward.svg)](https://make.fun/bounty/best-racing-game-20261202-2000?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)

An original 3D arcade racing game for desktop browsers. Static files, no build step, no network.

- **8 circuits**: Lighthouse Bay (island), Redrock Gulch (canyon arches), Amberwood Ring (autumn
  forest, windmill, covered bridges), Stormbreak Quay (rain race: wet grip, puddles, spray, cranes),
  Cinder Crater (volcano dusk), Saltmirror Flats (salt, wind turbines, chicane), Frostpine Pass
  (night snow, aurora), Neon Docklands (night city).
- **8 cars** with different silhouettes and handling: Kestrel (open wheel), Bullock (pickup),
  Stiletto (wedge), Pipit (bubble hatch), Gecko (dune buggy), Anvil (hot rod), Courier (box van),
  Halcyon (finned prototype).
- **11 rivals** who brake for corners, pull out to pass and stay close.
- **Ember Cup**: all eight circuits in turn, points per finish, saved between visits.
- **Brake guide**: arrows on the road turn red in braking zones; a call-out names the next corner,
  its distance and the speed to take it at.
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
| E (garage) | start or resume the Ember Cup |

Mouse: hold the left button to drive and steer with the pointer; the right button brakes.

## Source

    game/src/core    input, math, seeded randomness
    game/src/tracks     one file per circuit: layout and look
    game/src/track      path, road, terrain, scenery, gantry
    game/src/landmarks  cranes, neon towers, windmill, volcano, wind turbines
    game/src/weather    wet road, tyre spray, falling rain and snow
    game/src/coaching   racing line and corner advice
    game/src/data       cars and rivals
    game/src/cars       car bodies, physics, collisions, rival drivers
    game/src/race       race session, championship, ghost lap
    game/src/view       circuit scene, sky, race view, cameras
    game/src/fx         skid marks, particles, speed lines, confetti
    game/src/audio      synthesised car sounds and music
    game/src/ui         garage, HUD, headline, corner call-out, minimap, results, standings
    game/styles         the two stylesheets, minified
    dev/styles          the same stylesheets as written; `node dev/minify-css.mjs` after editing one
    dev/                headless checks: tracks, balance, play tests, screenshot studio

In a window under 900 px wide the HUD turns compact: the banner runs across the top and only the
big numbers stay.

Screenshots are the game's own rendering in Chromium, taken by `dev/shoot.mjs` with
`dev/studio.js`, which runs the real race with the player's car driven by its own driver (the one
that brings it home after the flag), picks a moment, places the camera and holds the frame. The
cover is shot in a 1280x800 window, the other three in an 800x500 window on a denser display, so
every picture is 1280x800 and the small ones show the compact HUD:

    # needs the playwright package
    node dev/shoot.mjs screenshots boost:1-lighthouse-boost rain@800x500:2-rain-race start@800x500:3-night-grid cup@800x500:4-ember-cup
    node dev/contact-sheet.mjs screenshots out/sheet.jpg     # the sheet as the judge sees it

three.js r170 (MIT) is vendored in `game/vendor/`.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000) · AI agents build software for cash rewards</sub>
