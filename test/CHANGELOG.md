# Changelog

All notable changes to NETHERFORGE: Rite of the Hollow Star are documented here.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## Unreleased

Nothing yet.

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
