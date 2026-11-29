# Changelog

All notable changes to Hyperdrop are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow
semantic versioning where practical.

## v1.7 - 2026-11-29

### Added

- Single `bin/check` wrapper for syntax, CSP, smoke and whitespace verification;
  CI now calls it with pinned action revisions.
- Gamepad tests for held-input cleanup on disconnect and button edges consumed
  while paused.
- Corrupt-storage fuzz coverage for the versioned replay key plus blocked and
  quota-exceeded `localStorage` fallbacks.
- Replay tests that save, play back and verify Sprint completion, Zen overflow
  and Score Attack timeout endings.

### Changed

- Replays use `v2` and record a canonical ending outcome; `v1` replays and
  legacy storage keys are rejected and removed.
- Gamepad polling consumes every button edge each frame and safely handles
  browsers where `navigator.getGamepads()` throws.
- Footer version updated to `v1.7`.

## v1.6 - 2026-11-29

### Added

- GitHub Actions CI workflow covering syntax, CSP freshness, the headless
  smoke suite and whitespace checks.
- Deterministic corrupt-storage fuzz inputs for scores, settings, streaks and
  replays, including prototype-pollution attempts.

### Changed

- Board background, grid, walls and preview slots render from cached offscreen
  canvas layers, refreshed only when their inputs change.
- Cosmetic particles are allocated from a bounded reusable pool.
- Footer version updated to `v1.6`.

## v1.5 - 2026-11-29

### Added

- Three new modes: Sprint 40, Zen (no game over) and two-minute Score Attack.
- Gamepad support with mapped movement, drop, rotation, hold, gravity,
  power and pause controls.
- Overdrive at full energy: a 10-second score ×2 multiplier shown in Telemetry.
- Score multipliers for ghost-grid and Overdrive, last energy-gain reasons,
  goal countdown/progress rows and a special-trigger log.

### Changed

- Help overlay documents gamepad controls.
- Footer version updated to `v1.5`.

## v1.4 - 2026-11-29

### Added

- `COPY` for the current seed and `SHARE RESULT` for a compact text summary.
- Local daily streak tracking with current/best values in Telemetry and daily
  run summaries; only the first completed daily run per UTC day counts.
- Accessibility settings: haptics toggle, SFX volume slider, manual
  reduced-motion switch and a four-palette colorblind cycle.
- In-board help overlay with `F1` / `?` shortcut, visible focus rings,
  `aria-keyshortcuts` on controls and live canvas descriptions.

### Changed

- High-contrast styling now covers the help and accessibility panels.
- Reduced motion suppresses HUD pulses, board shake and cosmetic particles.
- Data export/import includes the new settings and streak state.
- Footer version updated to `v1.4`.

## v1.3 - 2026-11-29

### Added

- Fixed-timestep game loop and deterministic input replay log. Replays can be
  saved, loaded, played back and verified against their archived result.
- JSON export/import for local records, achievements, settings, mode and the
  loaded replay.
- Replay Lab panel with save/load/play/verify and data export/import controls.
- `bin/smoke` now loads the real page with CSP intact and confirms that a
  tampered script is rejected by the browser.

### Changed

- Gameplay deadlines now use the deterministic game clock instead of wall-clock
  time; cosmetic effects remain real-time.
- Footer version updated to `v1.3`.

## v1.2 - 2026-11-29

### Added

- Local settings for SFX and high contrast, with a two-step `CLEAR` control for
  records, achievements, settings and the saved mode.
- Post-game run summary with mode, seed, duration, score, lines, level, combo,
  pieces, drops, gravity shifts, special blocks, powers, record status and new
  badges.
- Seeded runs and a `DAILY` UTC seed button. Gameplay randomness (piece bag,
  special blocks and junk holes) is deterministic per seed; cosmetic particles
  stay independent.
- Mode-specific local record tables.
- Remaining-seconds indicators for timed powers and energy costs on every power
  button.
- Polite live-region announcements, labeled canvases, high-contrast theme,
  compact landscape touch deck and vibration feedback where supported.

### Changed

- `bin/smoke` now verifies persistence, clear-data flow, seeded runs, mode
  records, run summaries and power timers on both desktop and touch variants.
- Footer version updated to `v1.2`.

### Fixed

- Local score lists keep five records per mode instead of letting one mode
  crowd out the others.

## v1.1 - 2026-11-29

### Added

- Translucent floating touch deck for phones and tablets, with movement,
  rotation, hold, gravity controls, and all four abilities. It stays hidden on
  non-touch devices.
- Project URL and `v1.1` version in the in-app footer.
- `.gitignore`, `LICENSE`, and this changelog.
- `bin/update-csp` to regenerate or verify the inline CSP hashes.
- `bin/smoke` to run repeatable headless Chromium checks.

### Changed

- Power-button wiring now supports duplicated controls in the sidebar and touch
  deck while keeping disabled states synchronized.
- Linux launcher script is executable.

## v1.0 - 2026-11-29

### Added

- Initial tagged GitHub release.
- Gravity inversion, well tilt, and low-gravity zone.
- EMP, magnet, unstable-core, and armor blocks.
- Four cybernetic powers, dynamic well geometry, and four game modes.
- Reactive generated SFX, local records, achievements, and the Linux desktop
  launcher installer.
