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

### Reactive synth audio-visuals

Short, generated SFX fire on start, movement, rotation, hard drops, clears,
powers, core blasts, and achievements. There is **no background music and no
looping audio**; the `SFX` button mutes everything. Each event also flashes the
HUD lighting layer and shakes the board. The audio context is created and
unlocked on the first real click or key press, and a short start cue confirms
it is live. Audio never loads a file or network resource.

### Records, seeds and achievements

- High scores save automatically as `PILOT` — there is no callsign input, no
  focus grab, and no browser autofill suggestion. Records are kept separately
  for each mode.
- Enter a **run seed** on the start screen, or press `DAILY` for today's UTC
  seed. Leave it blank for a generated seed. The active seed appears in
  Telemetry and in every post-game summary, so runs are reproducible.
- SFX and high-contrast preferences persist locally. The two-step `CLEAR`
  button in the header erases all local records, achievements and settings.
- The game-over overlay shows a full run summary: mode, seed, duration, score,
  lines, level, best combo, pieces, drops, gravity shifts, special blocks,
  powers used, record status and any badges unlocked this run.
- Fourteen achievements are stored locally, including new ones for EMP bursts,
  magnetic locks, core detonations, armor breaks, gravity flips, and boss
  purges. Existing local records are preserved.
- Active buffs show remaining seconds, and every power button shows its energy
  cost and affordability.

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

On phones and tablets, a translucent floating **touch deck** appears at the
bottom of the screen with movement, rotation, gravity, hold and ability buttons;
it stays hidden on non-touch devices. It has a compact landscape layout and
uses vibration feedback where the browser supports it. The game auto-pauses
when the window loses focus or the tab is hidden.

A polite live region announces system messages, the canvases have text labels,
and both reduced-motion and high-contrast modes are supported.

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
  whitelist on load. Dynamic text uses `textContent`; no `innerHTML`, `eval`,
  or string-based timers.
- Animations respect `prefers-reduced-motion`; particle count and FPS stepping
  are bounded.

## Maintenance

After editing the inline `<style>` or `<script>`, regenerate the two CSP hashes;
otherwise the page will refuse to run them:

```sh
bin/update-csp          # rewrite the hashes in index.html
bin/update-csp --check  # verify without editing
bin/smoke               # headless desktop + touch verification
```

`bin/smoke` needs Chromium in `PATH`, or set `CHROMIUM=/path/to/browser`. It
checks CSP freshness, runtime errors, footer metadata, touch-deck visibility,
power-button wiring, settings persistence, clear-data flow, seeded runs,
mode-specific records, run summaries and power timers on desktop and touch
variants. See `CHANGELOG.md` for release history.

## License

MIT — see `LICENSE`.
