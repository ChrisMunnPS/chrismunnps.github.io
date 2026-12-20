# NETHERFORGE: Rite of the Hollow Star

An original, complete browser pinball game inspired by the dark-fantasy arcade tables of the 16-bit era. Climb a three-storey gothic-machine playfield, light the Cinder, Eclipse and Hollow banks, raid **The Null Vault** bonus table, and banish **The Hollow Star** before its timer runs dry.

Everything is original and self-contained: the art is drawn procedurally on a 2D canvas, the soundtrack and sound effects are synthesised live with the Web Audio API, and there are no image, font, audio or runtime library downloads.

- **Genre:** single-player arcade pinball
- **Platform:** modern desktop browsers (keyboard or standard-mapped controller); responsive cabinet layout scales down to phones for menu/HUD use
- **Stack:** TypeScript, HTML5 Canvas 2D, Web Audio, DOM overlays, Vite
- **Runtime dependencies:** none
- **Version:** 1.1.1

## Features

- **Full arcade run** — three balls, three main banks, a 22-second bonus stage, a recurring boss, endless difficulty cycles and a local top-10 leaderboard.
- **Three-storey main table** - launch orbit and boss altar at the top, Wraith Rotor / Eclipse Seals / Warp Conduit / Maw Kicker in the middle, Pyre Bumpers / Cinder Bank / slingshots / flippers below. The lower playfield is mirrored about the centre line (x = 227) with equal left/right and inter-bumper gaps. A camera smoothly follows the lowest ball.
- **Roaming imps** - original demon-like creatures wake during play: the **Pyre Imp** (1,500) patrols the lower playfield and the **Veil Imp** (2,500) patrols the upper-middle playfield. Strike one with the ball to banish it for combo-scored points and bonus bank, or watch it vanish when its 12-second timer runs out. They are drawn procedurally (blazing horned grin vs. tattered cyclops hood) with their own spawn, banish and flee effects.
- **Bonus stage: The Null Vault** — its own arena, ball, music, bumpers, slings, recharging Soul Shards and bonus timer.
- **Boss encounters** — light all three Hollow Sigils to summon The Hollow Star. Each cycle adds hit points, trims its timer and accelerates the table.
- **Forge Multiball** — complete the Cinder Bank three times to add two extra balls (hard cap of five balls).
- **Score depth** — 2.6-second hit combos, x1–x10 multiplier, end-of-ball bonus bank, 15,000-point skill shot, 25,000-point hidden cache.
- **Custom physics engine** - deterministic 240 Hz fixed-step simulation, circle/capsule/segment collisions, swept speed clamping against tunnelling, kinematic flippers, rotors, bumpers, slingshots, spring kickers and one-way sensor ramps.
- **Anti-stall tuning** - Pyre Bumper crown hits get a deterministic sideways escape bias, rapid slingshot volleys fatigue after four kicks so the ball can no longer ping-pong forever between slings, and stuck-ball detection adds a small rescue kick.
- **Keyboard + controller** — simultaneous input, analog trigger flipper strength, stick deadzone, remappable keyboard and controller bindings with conflict protection, live controller test monitor and capture cancellation.
- **Original procedural audio** - seven original music cues (`menu`, `main`, `intense`, `boss`, `bonus`, `gameover`, silence) and 35 synthesised sound effects, unlocked only from a real user gesture.
- **Persistence without a backend** — settings, high scores and a suspended run live in `localStorage`; every stored payload is sanitised before use.
- **Accessibility** — reduced motion, high contrast, colour-blind patterns, reduced flashing, full keyboard/controller menus, visible focus, live status regions and no reliance on colour alone for objectives.
- **Security-conscious build** — strict Content Security Policy, zero `innerHTML`, zero runtime dependencies and no network calls.

## Quick start

Requires **Node.js 22.12 or newer** (developed on Node 26, npm 11).

```bash
npm ci
npm run dev       # Vite dev server at http://localhost:5173
npm run build     # type-check + production build into dist/index.html
npm run preview   # serve dist/ at http://localhost:4173
```

**Play the built game:** after `npm run build`, `dist/index.html` is one self-contained file - all JavaScript and CSS are inlined, so you can **double-click it to open directly from disk** (`file://`), run `npm run preview`, or upload that single file to any static host or subdirectory. Double-clicking the repository-root `index.html` also works after a build: when opened from disk it automatically forwards to `dist/index.html`. For source development use `npm run dev` (the page shows a help message if scripts cannot run).

## Controls

| Action         | Keyboard (default)                     | Standard gamepad (default) |
| -------------- | -------------------------------------- | -------------------------- |
| Left flipper   | `←` or `A`                             | `LT` (analog strength)     |
| Right flipper  | `→` or `D`                             | `RT` (analog strength)     |
| Launch plunger | Hold `Space`, release                  | Hold `A`, release          |
| Nudge left     | `Z`                                    | Left stick left            |
| Nudge right    | `X`                                    | Left stick right           |
| Nudge forward  | `↓`                                    | Left stick up              |
| Pause / menu   | `P` or `Esc`                           | `Start`                    |
| Menus          | Arrows + `Enter` / `Space`, `Esc` back | D-pad + `A`, `B` back      |
| Mute audio     | `M`                                    | —                          |
| Fullscreen     | `F`                                    | —                          |

Every keyboard action and controller gameplay/menu button can be remapped in **Settings → Keys** or **Settings → Pad**. Binding an in-use key moves the old binding when possible; controller conflicts are rejected with an explanation. While waiting for a controller button, `B` cancels capture; `Esc` cancels keyboard capture.

Gamepad tuning lives in **Settings → Pad**: left-stick deadzone (5–60%), trigger sensitivity (0.00–1.00, which maps to a pull threshold from 85% down to 20%), plus a live monitor for triggers, sticks and detected controller name.

## How to play

1. **Launch.** Hold launch to fill the plunger meter (0 → 100% in 1.05 seconds), then release. Every launch reaches the top orbit; releasing between 50% and 78% charge fires a **Skill Shot** worth +15,000. Any launch starts up to an 8-second ball save.
2. **Light the banks.** Hit all three targets in a bank to complete it:
   - **Cinder Bank** (500 each, +2,500 completion): earns one forge charge, up to three. The third charge erupts into **Forge Multiball**. The bank relights after 2.2 seconds, faster in later cycles.
   - **Eclipse Seals** (1,000 each, +5,000 completion): opens the gate to **The Null Vault** for 22 seconds. The sealed vault returns your ball to the main table with a 6-second ball save.
   - **Hollow Sigils** (1,250 each, +7,500 completion): summons **The Hollow Star**. Strike it five times (plus two per cycle) within 28 seconds (minus two per cycle, floor 16) to banish it. The first banishment awards an extra ball; every banishment advances the cycle and resets the Sigils.
3. **Chain combos.** Any scoring hit within 2.6 seconds extends the combo. Every third hit raises the multiplier, up to x10. The third hit in a chain already scores at the new multiplier.
4. **Bank the bonus.** Every scoring hit on the main table adds one tenth of its base value (rounded to 10s) to the end-of-ball bonus bank. When a ball is lost, the bank is paid out at the current multiplier.
5. **Mind the tilt meter.** Nudging shifts the ball but adds 0.85 (sideways) or 1.05 (forward) to the tilt meter, with a 0.24-second cooldown. At 2.0 you get one warning. At 3.0 the table tilts: during the 0.9-second grace period flippers, launch and nudging are disabled, then a main-table tilt loses the ball (ball save does not apply). A bonus-stage tilt ejects you early without losing a ball.
6. **Banish imps.** Once a launched ball is in play, the first imp wakes after 3 seconds and another wakes every 6 seconds while one is dormant. Each imp lasts 12 seconds. Hit the **Pyre Imp** (lower playfield, 1,500) or **Veil Imp** (upper-middle, 2,500) with a free ball to banish it: its bounty is combo-scored and feeds the end-of-ball bonus bank. An imp that times out flees without scoring. Imps freeze while the ball waits on the plunger and clear when the ball is lost, the bonus stage starts or the run ends.
7. **Find the cache.** A hidden alcove on the upper-left wall pays +25,000 once per ball.
8. **Survive.** Launch, bonus return and multiball grant a ball-save window: a draining ball is returned to the plunger instead of being lost - but only **once per ball**. Losing the final ball ends the run. A positive score enters the local top 10 if there is room or it beats the lowest entry.

Full rules, target values, timing windows and design rationale are in [GAME_DESIGN.md](GAME_DESIGN.md).

## Scripts

| Command                 | What it does                                                               |
| ----------------------- | -------------------------------------------------------------------------- |
| `npm run dev`           | Vite development server with HMR                                           |
| `npm run build`         | `tsc --noEmit` then single-file Vite production build to `dist/index.html` |
| `npm run preview`       | Serve `dist/` locally                                                      |
| `npm run typecheck`     | Strict TypeScript check only                                               |
| `npm run lint`          | ESLint over source, tests, configs and scripts                             |
| `npm run format`        | Prettier write                                                             |
| `npm run format:check`  | Prettier check                                                             |
| `npm test`              | Vitest unit suite (167 tests in 8 files)                                   |
| `npm run test:watch`    | Vitest watch mode                                                          |
| `npm run test:coverage` | Unit coverage report (text + HTML in `coverage/`)                          |
| `npm run smoke`         | Build-dependent browser smoke test (see below)                             |
| `npm run verify`        | Type-check, lint, unit tests and production build in sequence              |

### Browser smoke test

`scripts/smoke.mjs` verifies the production build end to end in headless Chromium (Microsoft Edge or Google Chrome; `playwright-core` drives the locally installed browser, so no browser download is needed).

```bash
npm run build
npm run smoke
```

By default the script starts its own Vite preview server on a free port starting at 4173, then exercises:

1. Menu rendering, focus and canvas size.
2. Keyboard start (`Enter`), held-`Space` charge and launch, saved-run persistence.
3. Flipper and nudge inputs.
4. Pause with `P`, resume with `Esc`, paused-run persistence.
5. All settings tabs plus a keyboard launch remap.
6. Fake standard-gamepad injection: live trigger/stick monitor, controller remap and conflict rejection.
7. Return to menu, page reload, settings + saved-run restoration, and **Continue Rite**.
8. Remapped launch scoring, tilt-losses through all balls and **Game Over**.
9. Saved-run clearing, qualifying-score initials flow, high-score persistence and the High Scores page.
10. A 390 × 844 mobile viewport check for menu, game, pause and settings layout.
11. A menu layout matrix at 1440×900, 1280×720, 1240×1200, 1000×700, 820×1180 and 390×844: no page or rail overflow, no clipped menu content, a fitting logo and a usable canvas.
12. Opening `dist/index.html` directly over `file://` and playing a launch without any server, including a non-blank playfield check, persistence and zero errors.
13. Opening the repository-root `index.html` over `file://`, verifying it forwards to `dist/index.html` and reaches the menu with zero errors.

Every page is watched for `console.error`, uncaught page errors, failed requests and HTTP errors. The local release run passes **17/17 steps**.

Environment options:

| Variable      | Purpose                                                           |
| ------------- | ----------------------------------------------------------------- |
| `NF_URL`      | Test an already running server instead of starting `vite preview` |
| `NF_BROWSER`  | Explicit path to an Edge/Chrome/Chromium executable               |
| `NF_EDGE`     | Alias for `NF_BROWSER`                                            |
| `NF_HEADED=1` | Show the browser window                                           |

If no browser is found automatically, set `NF_BROWSER` to your Edge or Chrome executable. The script needs `dist/index.html`, so run `npm run build` after source changes.

## Project layout

```text
netherforge-pinball/
├─ index.html                 CSP, metadata, favicon, loading fallback, dev mount point
├─ src/
│  ├─ main.ts                 boot + error fallback
│  ├─ style.css               cabinet, overlays, HUD, responsive and a11y styles
│  ├─ app/GameApp.ts          loop, input routing, pause, autosave, audio unlock
│  ├─ core/                   fixed-step clock, math, storage, logger
│  ├─ config/                 settings defaults/sanitizer, SettingsStore
│  ├─ physics/                World, Ball, Flipper, colliders
│  ├─ game/                   GameSession, Scoring, TableRuntime, tables, scores, events
│  ├─ input/InputManager.ts   keyboard + gamepad merge, remapping, UI queue
│  ├─ audio/                  AudioEngine + original procedural tracks
│  ├─ render/                 canvas Renderer, procedural table/entity art, art utils
│  └─ ui/                     DOM UI screens, HUD, safe DOM helpers
├─ tests/                     8 Vitest suites (167 tests)
├─ scripts/smoke.mjs          browser smoke test
└─ dist/                      single-file production build output (generated, git-ignored)
```

Detailed module responsibilities and data flow are in [ARCHITECTURE.md](ARCHITECTURE.md).

## Testing and quality gates

```bash
npm run verify       # typecheck + lint + 167 unit tests + production build
npm run build && npm run smoke
npm audit            # 0 vulnerabilities at release
```

- **Unit suites:** `core` (math, fixed-step clock, spline sampling), `settings` (defaults, clamping, corrupted storage, prototype-pollution payloads), `highscores` (name sanitising, validation, ranking, persistence), `scoring` (combo, multiplier, bonus bank, cash-out), `physics` (tunnelling, collisions, flippers, rotors, events, plus anti-stall regressions: Pyre crown drops, real-table sling-volley drains and sling fatigue), `table` (lower-table mirror symmetry, equal bumper gaps, imp patrol bounds), `input` (keyboard edges, trigger curves, deadzones, remapping, capture regressions, hot-plug, controller names) and `session` (launch/skill shot, cache, banks, multiball, bonus, boss, cycles, tilt, ball save, roaming imps, save/continue, sanitisation, determinism and a two-minute seeded autoplay soak).
- **Unit coverage highlights:** pure rules and simulation are well covered (`highScores` 100%, `TableRuntime` 98%, `Flipper` 95.7%, `GameSession` 93.6%, `World` 92.6% statements; `src/game` 94.7% and `src/physics` 93.7% statements). Rendering, DOM UI and live audio are exercised by the browser smoke test rather than unit tests, so the headline all-`src` coverage figure is intentionally lower (about 31% statements at release).
- **Smoke suite:** the 17-step production-build browser test described above, including layout checks across six viewport sizes, direct `file://` standalone and root-entry launches, and a zero-error console/page/request assertion.

## Browser support

- Chromium-based browsers (Edge, Chrome, Chromium), Firefox and Safari are supported targets for the technologies used (Canvas 2D, Web Audio, DOM). Release verification was run on Microsoft Edge (Chromium).
- Web Audio is required for sound; if it is unavailable the game continues silently.
- A connected controller must expose the W3C **standard** gamepad mapping for the default button indices. Both analog triggers and digital trigger fallbacks are handled.
- The cabinet has responsive breakpoints for tablet and phone widths. Gameplay requires a keyboard or controller and a landscape/portrait screen large enough for the playfield; touch controls are not part of the 1.1.x release.

## Deployment

1. `npm ci && npm run build`.
2. Upload the single `dist/index.html` file to any static host or subdirectory; it also runs directly from disk.
3. Serve over HTTPS and send the recommended security headers from [SECURITY.md](SECURITY.md). In particular, `frame-ancestors` cannot be enforced from the meta tag and should be added to the HTTP `Content-Security-Policy` header on the host. If you send a full CSP header, include the build's script hash (or send only `frame-ancestors` and let the meta tag enforce the rest).

All data is local to the browser profile; there is no backend, account system, telemetry or external request at runtime.

## Roadmap

**Shipped through 1.1.1:** the full NETHERFORGE table, The Null Vault bonus stage, The Hollow Star boss and cycle scaling, Forge Multiball, skill shot and hidden cache, combo/multiplier and end-of-ball bank scoring, ball save and tilt, keyboard and controller play with remapping and a live pad monitor, procedural art and audio, accessibility options, persistence, leaderboard, tests and documentation. Version 1.0.1 added a standalone single-file build (playable straight from disk) and fixed mid-size and compact layout issues; 1.0.2 makes the repository-root `index.html` forward to the built game when opened from disk. Version 1.1.0 adds roaming Pyre and Veil Imps, mirrors the lower playfield about x = 227 with equal left/right and inter-bumper gaps, and fixes the perpetual Pyre Bumper and sling-volley bounce loops. Version 1.1.1 lowers the Null Vault flipper pivots below the outlane funnel lips so bonus outlane balls drain cleanly instead of lodging behind the flippers.

**Planned / under consideration after 1.1.1** (not commitments and not in the current build):

- Touch-friendly on-screen flipper zones for phone play.
- Additional tables or selectable Seeker rule sets.
- Optional gamepad rumble and Web MIDI controller support.
- Daily/local challenge seeds, per-track volume faders and more remappable hotkeys.
- Achievement/stat tracking and score export/import.

See [GAME_DESIGN.md §13](GAME_DESIGN.md#13-future-direction-post-110) for detail. Breaking and user-visible changes are tracked in [CHANGELOG.md](CHANGELOG.md).

## Documentation

- [GAME_DESIGN.md](GAME_DESIGN.md) — rules, table map, scoring, modes, controls, balance and lifecycle
- [ARCHITECTURE.md](ARCHITECTURE.md) — modules, simulation loop, events, rendering, persistence, audio and tests
- [SECURITY.md](SECURITY.md) — threat model, CSP, input/storage validation and reporting
- [CONTRIBUTING.md](CONTRIBUTING.md) — setup, standards, tests, commit conventions and review checklist
- [CHANGELOG.md](CHANGELOG.md) - release history and notes
- [LICENSE](LICENSE) — MIT License

## Credits and licence

Game design, code, procedural art, music and sound are original to this project. Inspired by classic dark-fantasy arcade pinball tables, with no assets or code from them.

Licensed under the [MIT License](LICENSE).
