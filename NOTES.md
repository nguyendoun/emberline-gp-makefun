# Emberline GP: build notes

## What it is
An original 3D arcade racer (three.js r170 vendored; everything else written for this entry).
3 circuits, 4 cars with their own silhouettes and handling, 7 rivals, 3-lap races, drift boost
(blue, then gold), slipstream, timed launch, ghost lap, minimap, timing tower, results board,
synthesised sound and music.

## How to play
`node serve.ts`, open http://localhost:8080. Pick a circuit (up/down) and a car (left/right), Enter.
W/S gas and brake, A/D steer, Space + steer to drift, release to boost. C camera, P pause,
R restart, Esc garage, M mute. Mouse also drives (hold left button, pointer steers, right brakes).

## Checks run (2026-12-03, about 04:30 UTC)
- `MAKEFUN_OUTPUT_DIR=out node main.ts`: writes the dossier; two runs gave identical `dossier.json`.
  All 43 source files fit whole (159,594 of 163,840 bytes of text): about 4 KB of room is left.
- Screenshots are 170 to 209 KB each (cap 256 KB), 1280x800.
- The local kit's command line is older than the one make.fun now serves (the `check` notes say
  so, same kit level). Download the kit again before bundling and submitting.
- Kit `check --repo .` (no transcripts): competition_open, snapshot, license_osi and entrypoint pass.
  The only FAIL is `transcripts_present`, expected until the sessions are bundled.
- There is no local grade for this competition. The gate's game_files and references rows were not
  run by the real scorer here. A search of game/src, index.html and styles found no http(s) URL,
  fetch, worker or eval, and one literal dynamic import of a local file.
- Headless Chromium on this machine's GPU: no console errors in the final screenshot run.
- `dev/play-test.mjs` drove the game with keyboard and mouse (countdown, drift, camera, restart,
  garage, mouse driving): no console errors.
- `dev/finish-test.mjs` ran a full live race on the final game code (pause, 3 laps, results, saved
  ghost, race again): no console errors. Its player only holds the gas, finishes 8th and ends up
  about a minute behind the next car, so the pack does not wait for a driver who never steers.
- `dev/recover-test.mjs`: a player turned backwards is set straight after 3 s (headless sim).
- Balance (`dev/lazy-driver.mjs`): a clean scripted driver wins on all three circuits; one that never
  brakes finishes 4th to 6th; holding only the gas finishes last.
- Frame rate in headless Chromium varied from about 9 to 58 fps while this machine was heavily
  loaded (load average about 17). Not measured on an idle desktop; worth a quick hand play.
- Sound was not listened to: headless runs cannot confirm how it sounds.

## Screenshots
Real renders of the game's code via `?photo=final-lap|grid|night|flag` and `dev/shoot.mjs`, never
edited. Photo mode runs the real race with the player's car on the rivals' autopilot (the final-lap
scene with a slightly higher autopilot pace), stops at a chosen moment, and for final-lap, grid and
flag places the camera itself instead of using the chase view.

## Before submitting (for the person; none of this was done)
- Entry route: the repo starts with a "Starter from the kit" commit, so it was not begun with the
  kit's `init`. A GitHub repository entry is the straightforward route. A source bundle entry would
  need a new history started by `init`.
- GitHub route needs: `.makefun/owner.json` with the wallet (unless the repo owner is the linked
  GitHub login), the three make.fun badges in README.md with the real owner/repo, and the GitHub
  About website and `makefun` topic (RULES.txt, Enter, step 4). Then re-run `check`.
- Run record: give the opening prompt and its origin truthfully. If another agent or a script
  started the building session, its parent chats must be uploaded too (transcripts_run_record).
- Bundle: other run logs sit in the folder above. `bot/` held only the starter when this session
  began. Check `bundle --dry-run` to see which sessions it picks up, and redact personal details.
- Entries close 2026-12-03 20:00 UTC. Rounds are blind; only the latest (or picked) entry counts.
