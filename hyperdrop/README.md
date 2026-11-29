# HYPERDROP // Gravity Lab

A self-contained, futuristic browser game. Open `index.html` in any modern
browser, or launch the installed **Hyperdrop** entry from the Omarchy launcher
(`Super + Space`). No build step, no server, no dependencies, no network, no
background music, and no audio files.

## Run

```sh
xdg-open index.html
# or launch "Hyperdrop" from the app launcher
```

## Features

### Gravity shifts

- `G` flips gravity upside down. Falling pieces rise and stacks build toward
  the ceiling; the danger line moves with the spawn edge.
- `Z` / `X` tilt the well left or right, sliding pieces sideways on every
  gravity step. `K` levels it again.
- `L` arms a low-gravity zone across the middle seven rows. Pieces float slowly
  there and clears in the zone pay a 20% score bonus.

### Special and hazard blocks

Every sixth piece carries one of four special cells, marked on the board and in
the falling piece:

| Block | Behavior |
| --- | --- |
| `◎` EMP | On lock, purges three surrounding rows |
| `∪` Magnet | Drifts toward settled blocks of its own color while falling |
| `◈` Unstable core | Counts down on each lock, then detonates a 3×3 area |
| `▣` Armor | Survives its first line clear; the second one breaks it |

### Cybernetic power-ups

The landing destination of the falling piece is always drawn as a faint ghost,
as in the original game. Line clears and combos charge Overdrive energy. Spend it on:

| Key | Power | Cost | Effect |
| --- | --- | --- | --- |
| `1` | Time dilation | 25 | 9s slow gravity and ×1.5 score |
| `2` | Piece swap | 20 | Exchange the falling piece with the hold buffer |
| `3` | Row laser | 35 | Vaporize the three lowest occupied rows |
| `4` | Ghost grid | 15 | 12s brighter landing trace |

### Dynamic well geometry

The well cycles through five shapes every 18 pieces: rectangle, bottleneck,
shifting walls, split dual well, and cylindrical wraparound. Combos widen the
bottleneck for six seconds, and shifting walls realign every ten pieces without
trapping a live piece.

### Futuristic game modes

Pick a mode on the start overlay or in the left panel:

- **Classic** — escalating speed.
- **Survival** — a new wave every 20 lines, each one faster than the last.
- **Sabotage** — malware junk lines breach the well every 14 pieces.
- **Boss Rush** — clears damage the core and charge shields; core pulses are
  absorbed by shields or inject junk lines. Defeating a core starts a tougher
  one.
- **Sprint 40** — clear 40 lines to complete the run.
- **Zen** — no game over; an overflow clears the well and the run continues.
- **Score Attack** — a two-minute run with a countdown in Telemetry.

### Reactive synth audio-visuals

Short, generated SFX fire on start, movement, rotation, hard drops, clears,
powers, core blasts, and achievements. There is **no background music and no
looping audio**; the `SFX` button mutes everything. Each event also flashes the
HUD lighting layer and shakes the board. The audio context is created and
unlocked on the first real click or key press, and a short start cue confirms
it is live. Audio never loads a file or network resource.

The board background, grid, walls and preview slots are drawn into cached
offscreen canvases and refreshed only when their inputs change. Cosmetic
particles are recycled through a bounded pool instead of being reallocated on
every clear or burst.

### Records, seeds and achievements

- High scores save automatically as `PILOT` — there is no callsign input, no
  focus grab, and no browser autofill suggestion. Records are kept separately
  for each mode.
- Enter a **run seed** on the start screen, or press `DAILY` for today's UTC
  seed. Leave it blank for a generated seed. The active seed appears in
  Telemetry and in every post-game summary, so runs are reproducible.
- SFX, SFX volume, haptics, reduced motion, colorblind palette and high-contrast
  preferences persist locally. The two-step `CLEAR` button in the header erases
  all local records, achievements, streaks and settings.
- The game-over overlay shows a full run summary: mode, seed, duration, score,
  lines, level, best combo, pieces, drops, gravity shifts, special blocks,
  powers used, record status and any badges unlocked this run.
- Fourteen achievements are stored locally, including new ones for EMP bursts,
  magnetic locks, core detonations, armor breaks, gravity flips, and boss
  purges. Existing local records are preserved.
- Active buffs show remaining seconds and score multipliers, and every power
  button shows its energy cost and affordability. Telemetry reports the last
  energy gain and why it happened, plus a short log of special triggers.
  Reaching full energy engages a 10-second `OVERDRIVE` that doubles score.

### Replays and local data

- The game loop uses a fixed timestep, and every input is logged with its tick.
  `SAVE` archives the current run as a replay; `LOAD` reads one back; `PLAY`
  watches it; `VERIFY` replays it and checks the archived score, lines, level
  and ending. Replays are versioned (`v2`); older `v1` logs are rejected.
- Ordinary failure, Sprint completion, Zen overflow and Score Attack timeout
  are recorded as ending events, so saved runs verify their final outcome too.
- Replays store only the mode, seed, input events and expected result — no
  video, network service or personal data.
- `EXPORT DATA` downloads a JSON backup of records, achievements, settings,
  mode, streak and the loaded replay. `IMPORT DATA` restores it with the same
  validation used for normal local storage.

### Sharing, streaks and accessibility

- `COPY` beside the seed field puts the current seed on the clipboard. After a
  run, `SHARE RESULT` copies a short text summary with mode, seed, score, lines,
  level, combo and piece count.
- Completing a run with today's UTC daily seed advances a local daily streak.
  The current streak and best streak appear in Telemetry and are included in
  daily-run summaries. Only one completion per UTC day counts.
- The Accessibility panel adds an independent haptics toggle, an SFX volume
  slider, a manual reduced-motion switch and a colorblind palette cycle
  (`DEFAULT`, `DEUTAN`, `PROTAN`, `TRITAN`). Reduced motion also follows the
  operating system setting and suppresses HUD pulses, board shake and particles.
- Buttons expose `aria-keyshortcuts`, canvases describe their current state to
  screen readers, visible focus rings cover all controls, and `F1` or `?` opens
  an in-board help overlay that auto-pauses an active run.
- A connected gamepad is detected automatically. It can move, drop, rotate,
  hold, flip gravity, toggle low-G, deploy powers and pause without changing
  keyboard or touch controls. Button edges are consumed while paused, and a
  disconnect releases held directions and logs the matching replay events.

## Controls

| Key | Action |
| --- | --- |
| `←` / `→` or `A` / `D` | Move (with DAS/ARR) |
| `↓` or `S` | Soft drop |
| `↑` / `W` / `X` | Rotate clockwise |
| `Q` | Rotate counter-clockwise |
| `Space` | Hard drop |
| `C` / `Shift` | Hold piece |
| `G` | Flip gravity |
| `Z` / `V` / `K` | Tilt left / right / level |
| `L` | Low-gravity zone |
| `1` – `4` | Deploy power |
| `P` / `Esc` | Pause |
| `R` | Restart |
| `F1` / `?` | Open or close help |

With a gamepad: left stick or D-pad moves, `A` hard-drops, `X` / `B` rotate,
`Y` holds, `LB` flips gravity, `RB` toggles low-G, `LT` / `RT` deploy time
dilation / row laser, `BACK` swaps pieces, `START` pauses, and `L3` deploys the
ghost grid.

On phones and tablets, a translucent floating **touch deck** appears at the
bottom of the screen with movement, rotation, gravity, hold and ability buttons;
it stays hidden on non-touch devices. It has a compact landscape layout and
uses vibration feedback where the browser supports it. The game auto-pauses
when the window loses focus or the tab is hidden.

A polite live region announces system messages, the canvases describe their
contents, keyboard shortcuts are exposed to assistive tech, and reduced-motion,
colorblind and high-contrast modes are supported.

Project source: <https://github.com/chrismunnps/hyperdrop> (also linked in the
in-app footer).

## Install

`./bin/install` writes a launcher wrapper to `~/.local/bin/hyperdrop`, a
`.desktop` entry to `~/.local/share/applications`, and the icon to the local
icon theme. The wrapper opens the local file in Chromium app mode with
first-run, translate, and default-browser prompts disabled.

## Security and privacy

- No network access. CSP pins the inline script and style by exact SHA-256
  hashes; everything else is `none`.
- No third-party code, fonts, analytics, telemetry, music, or media files.
- Records and achievements stay in `localStorage`, validated against a
  whitelist on load. Corrupt values, quota failures and blocked storage are
  ignored without interrupting play. Dynamic text uses `textContent`; no
  `innerHTML`, `eval`, or string-based timers.
- Animations respect `prefers-reduced-motion` and the in-game reduced-motion
  switch; particle count and FPS stepping are bounded.

## Maintenance

After editing the inline `<style>` or `<script>`, regenerate the two CSP hashes;
otherwise the page will refuse to run them:

```sh
bin/update-csp          # rewrite the hashes in index.html
bin/update-csp --check  # verify without editing
bin/check               # full verification (syntax, CSP, smoke, whitespace)
```

`bin/check` needs Chromium in `PATH`, or set `CHROMIUM=/path/to/browser`. It
checks CSP freshness and real browser enforcement, runtime errors, footer
metadata, touch-deck visibility, power-button wiring, settings persistence,
clear-data flow, seeded runs, mode-specific records, run summaries, power
timers, replay determinism, data import/export, clipboard sharing, daily
streaks, expanded settings, colorblind palettes, help, new modes, feedback,
gamepad controls and disconnect cleanup, cached render layers, particle
recycling, corrupt-storage fuzz inputs, blocked/quota-exceeded storage, replay
versioning and saved replays for sprint, zen and score-attack endings on desktop
and touch variants.

`.github/workflows/ci.yml` calls `bin/check` on pushes and pull requests with
pinned action revisions. See `CHANGELOG.md` for release history.

## License

MIT — see `LICENSE`.
