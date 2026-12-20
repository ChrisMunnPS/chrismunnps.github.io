# Changelog

All notable changes to NETHERFORGE: Rite of the Hollow Star are documented here.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## Unreleased

Nothing yet.

## 1.1.1 - 2026-12-20

### Fixed

- **Null Vault outlane trap.** The bonus stage's two flippers now pivot at (158, 720) and (322, 720) instead of y = 700, seating each bat 16 units below the outlane funnel lip at y = 704. Before, a slow ball rolling down either outlane could wedge in the pocket between the funnel tip and the flipper base, touching the flipper so the stuck-ball rescue never fired and leaving the bonus unplayable until the timer expired. With the lower pivot the outlane throat stays open and the ball drops through to the drain. `tests/physics.test.ts` sweeps both Null Vault outlanes and checks that the lowered flipper can still launch a ball; `tests/table.test.ts` pins the mirrored vault geometry and pivot clearance.

### Changed

- Version bumped to **1.1.1 "Imps" patch release**. Unit suite grows to **167 tests across 8 files**.

## 1.1.0 - 2026-12-19

### Added

- **Roaming imps.** Two original demon-like creatures stir on the main table once a launched ball is in play: the **Pyre Imp** (1,500 points) patrols the lower playfield around y = 1120 and the **Veil Imp** (2,500 points) patrols the upper-middle playfield around y = 565. Each wakes three seconds after a ball enters play, then a new imp wakes every six seconds while one of the pair is dormant; each lasts 12 seconds before vanishing in smoke. Touch an imp with a free ball to banish it: it pays combo/multiplier-scored points, feeds the end-of-ball bonus bank, and triggers a shard burst, ring, flash, shake, popup and dedicated effects. A one-time `IMPS STIR` banner announces the first encounter. Imps do not count as physical colliders: the ball passes through them, so the physics cannot regress. They freeze while the ball waits at the plunger, despawn when a ball is lost, cleared on new game, save resume, bonus entry and game over, and are never written to saved runs.
- **Original imp art and audio.** Both species are drawn procedurally with bat wings, spade-tipped tails, horned ember grins or tattered hoods with a single slit-pupiled eye, animated flight, a lifetime arc and spawn/escape fades. Three new synthesised effects (`creatureSpawn`, `creatureBanish`, `creatureFlee`) bring the SFX count to 35.
- **Imp HUD feedback.** The HUD shows whether imps are loose (`IMPS LOOSE` / `IMP xN`) or a countdown to the next awakening (`IN Ns`), and the hint line explains how to banish them.
- **Table symmetry tests.** `tests/table.test.ts` asserts that the walls, Pyre Bumpers, bank targets, slings, flippers (main and mini), rotor, boss altar, return spawn and multiball spawns mirror about x = 227, that the left/right and inter-bumper gaps are equal, and that imp patrol paths stay inside the playfield.

### Fixed

- **Perpetual bumper teetering is gone.** Near-vertical hits on a Pyre Bumper crown now receive a deterministic sideways bias (alternating for the centre bumper), walking the ball off the crown instead of letting it bounce on top forever.
- **Repeated sling volleys can no longer lock the ball between slingshots.** After four rapid sling kicks inside 1.25 seconds, sling restitution drops to 0.14 and the kick is removed until the volley calms down; non-sling hits, flipper hits and rotor hits also clear the chain. A deterministic sweep of 7,200 starts now drains cleanly with no trapped trajectories.
- **Lower table balance.** Playfield walls at x = 20 and x = 434 put the centre line at **x = 227**, and every symmetric feature is now placed about it: Pyre Bumpers at (150, 1255), (227, 1195) and (304, 1255) with equal 108-unit wall gaps and 33-unit neighbour gaps; Cinder Bank at x = 140 / 227 / 314; Eclipse Seals at x = 92 / 227 / 362; Hollow Sigils at x = 100 / 227 / 354; Cherub Gears at x = 93 / 361; slingshots at (58, 1538)-(125, 1632) and its mirror (396, 1538)-(329, 1632); mini flippers pivoted at x = 160 and 294; rotor, boss altar orbit, return spawn and multiball spawns centred on 227. Background art, glows, arches, rings and spawn popups follow the same centre line.

### Changed

- Version bumped to **1.1.0 "Imps" release**. Unit suite grows to **164 tests across 8 files**; README, GAME_DESIGN, ARCHITECTURE, SECURITY and in-game help text updated for imps, symmetry and anti-stall physics.

## 1.0.2 - 2026-12-18

### Fixed

- **Double-clicking the repository-root `index.html` now opens the game.** When the source entry is opened over `file://`, a tiny hash-authorised redirect script in its head forwards to `dist/index.html` before the dev module script is requested, so it no longer stops on the loading/help panel with a CORS error. This was the path used by the default browser in the original report; the fix was verified in Brave as well as Edge.
- **Build hygiene.** `singleFileBuild()` now validates and strips the dev redirect script and its CSP hash from the production bundle (failing the build if the source hash goes stale), so `dist/index.html` never forwards anywhere even if copied or renamed, and keeps only the bundle's own script hash in its CSP.

### Changed

- Browser smoke suite extended from 16 to 17 steps with a repository-root `file://` forward test, including zero console/page/request errors during the redirect.
- README, ARCHITECTURE and SECURITY updated for the root-entry redirect and its hash handling.

## 1.0.1 - 2026-12-18

### Fixed

- **Blank screen when opening the built game from disk.** `dist/index.html` is now a single self-contained file with the JS entry and CSS inlined, so double-clicking it works over `file://` instead of failing with CORS errors on external module scripts and stylesheets. The CSP meta tag receives a per-build SHA-256 hash for the inline module script, so scripts still do not need `'unsafe-inline'`.
- **Helpful source-entry fallback.** Opening the repository-root `index.html` without the dev server now shows an explanatory loading/help panel instead of a blank page; the panel is cleared automatically when the game boots.
- **Mid-size and compact layout fixes.** Full HUD rails no longer overflow horizontally (seen around 1280×720 and at 1240 px widths), bank rows stack their status text cleanly, the NETHERFORGE wordmark always fits inside the menu card on compact playfields, and short 600×600 windows fit without vertical page scrolling.
- **Regression coverage.** The browser smoke suite grows from 14 to 16 steps with a six-viewport menu layout matrix and a direct `file://` standalone launch, playfield pixel check and persistence check.

### Changed

- Production output is one `dist/index.html` (about 208 kB, ~61 kB gzipped) instead of `index.html` plus hashed files under `assets/`.
- README, ARCHITECTURE, CONTRIBUTING and SECURITY document the single-file build and how to deploy CSP headers with its per-build script hash.

## 1.0.0 - 2026-12-18

First complete release.

### Added

- **Complete arcade pinball game** with menus, three-ball games, pause/restart/continue, game over, local top-10 high scores and an endless difficulty cycle loop.
- **Three-storey main table — NETHERFORGE** (480 × 1800 logical units) with a launch lane, cathedral arch orbit, Cherub Gear bumpers, Hollow Sigils, Wraith Rotor, Eclipse Seals, mini flippers, Warp Conduit ramp, Maw Kicker, Cinder Bank, Pyre Bumpers, slingshots, main flippers, hidden cache and drain; camera smoothly tracks the lowest ball.
- **Bonus stage — THE NULL VAULT**: a self-contained 22-second arena with its own ball, flippers, bumpers, Vault Core, slings and recharging Soul Shards. Draining or tilting out ends the bonus early without costing a main-table ball and keeps the haul.
- **Boss encounter — THE HOLLOW STAR**: light all Hollow Sigils to summon it; strike it 5 + 2 per cycle times within 28 − 2 s per cycle (16 s floor). Defeat pays 50,000 base, grants one extra ball per game on the first defeat, advances the cycle and relights the Sigils after 1.4 s; timeout relights after 1.5 s without a reward.
- **Forge Multiball**: third Cinder Bank completion adds two extra balls (hard cap five), starts intense music and arms a six-second ball save.
- **Scoring depth**: 2.6-second combo chain, x1–x10 multiplier raised every three combo hits, +2,500/+5,000/+7,500 bank completion awards, end-of-ball bonus bank paid at the current multiplier, launch skill shot (+15,000 for 50–78% charge), per-ball hidden cache (+25,000), and +8% bumper/sling/boss kick, +12% rotor speed, shortened Cinder relight and tougher boss each cycle.
- **Ball save and tilt**: launch arms an 8-second save, multiball and vault return rearm at least 6 seconds, limited to one save per ball; nudges add 0.85/1.05 tilt with warning at 2.0 and tilt at 3.0, a 0.9-second penalty delay, and no save on a tilted drain.
- **Custom deterministic physics engine**: 240 Hz fixed-step simulation, gravity/drag/speed clamp, circle/capsule/segment collisions, kinematic flippers with velocity-dependent restitution, rotors, bumpers with kick injectors, slingshots, ramps, kickers, ball-to-ball collisions and stuck-ball escape. No tunnelling-prone randomness in simulation.
- **Keyboard and gamepad input**: Left/Right or A/D flippers, hold Space to charge launch, Z/X/Down nudges, P/Esc pause, Enter menus; standard-mapping controller LT/RT analog flippers, A launch, left-stick nudges, Start pause, D-pad menus. Includes stick deadzone, trigger sensitivity curve, hot-plug notices, friendly controller names, full keyboard and controller remapping with conflict handling, capture cancellation and a live controller monitor with test feedback.
- **Original procedural presentation**: Canvas 2D renderer with cached offscreen backgrounds, procedural table and entity art, particles, rings, score popups, banners, flashes, camera shake and a launch-charge overlay; responsive cabinet layout with full HUD rails and compact HUD for tablet/phone widths; system-font typography and no external image, font or audio assets.
- **Fully synthesised audio**: Web Audio engine with original 32-step looped tracks for menu, main, intense, boss, bonus and game over, plus 32 synthesised sound effects, volume/mute controls, music ducking when paused/hidden, and gesture-only audio unlock that respects browser autoplay policies.
- **Settings and accessibility**: settings screens for audio, video, accessibility, keyboard and controller; reduced motion (plus OS `prefers-reduced-motion` CSS handling), high contrast, colour-blind pattern cues, reduced flashing; visible focus, semantic controls, live status announcements and focus-safe gamepad/keyboard navigation.
- **Local persistence**: versioned `localStorage` keys for settings, high scores and a suspended run, with an in-memory fallback when storage is unavailable. Suspended runs autosave every 500 ms and on pause, blur, visibility loss, page hide and return to menu; game over clears them. Saved runs restore balls, cycle, bank progress, forge charges, cache, boss defeats, extra-ball flag, best combo and bonus bank.
- **Documentation**: `README.md`, `GAME_DESIGN.md`, `ARCHITECTURE.md`, `SECURITY.md`, `CONTRIBUTING.md`, `CHANGELOG.md` and MIT `LICENSE`.
- **Quality tooling**: strict TypeScript 6, ESLint 10 + typescript-eslint, Prettier 3, Vitest 5 with v8 coverage, Vite 8 production build, and a 14-step Playwright Core browser smoke test against the built site.
- **Unit test suite**: 153 tests across 7 files covering core utilities, settings sanitisation, high scores, scoring, physics, input handling and full game-session rules, save/continue, determinism and a seeded two-minute autoplay soak.

### Security

- Zero runtime dependencies; no backend, accounts, telemetry, cookies or runtime network requests.
- Content Security Policy in `index.html` with `default-src 'self'`, `script-src 'self'`, `object-src 'none'`, `base-uri 'self'` and `media-src 'none'`; stricter header guidance (including `frame-ancestors 'none'`) documented in `SECURITY.md`.
- All dynamic DOM text written with `textContent`; no `innerHTML`, `eval` or equivalent sinks.
- Settings, suspended runs and high scores are strictly validated and clamped on read, with 64 KiB storage payload cap, name sanitisation and in-memory storage fallback.
- `npm audit` reports zero known vulnerabilities at release.

### Notes

- Version 1.0.0 is desktop-first: it needs a keyboard or standard-mapping controller; touch on-screen flipper controls are not included.
- High scores and progress are local to one browser profile.
- `style-src` currently allows `'unsafe-inline'` for dynamic inline styles and the `<noscript>` fallback; see `SECURITY.md` for details and deployment headers.
