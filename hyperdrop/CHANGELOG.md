# Changelog

All notable changes to Hyperdrop are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow
semantic versioning where practical.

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
