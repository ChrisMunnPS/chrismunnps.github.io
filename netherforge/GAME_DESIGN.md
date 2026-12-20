# Game Design — NETHERFORGE: Rite of the Hollow Star

This document is the working rulebook for version 1.1.1. All numbers below are the values used by the simulation (`src/game/GameSession.ts`, `src/game/Scoring.ts`, `src/game/tables/*`) unless marked otherwise.

## 1. Fantasy and pitch

A dying forge-cathedral hangs between worlds. The player is a Seeker feeding it souls, lighting three banks of sigils and raiding the sealed vault before **The Hollow Star** wakes. Each banishment of the Star resets the Rite harder and faster: endless cycles are the score ceiling.

The game is an original arcade pinball table in the spirit of 16-bit dark-fantasy pinball: fast, readable, a little cruel, with one screen of cabinet at a time, follow-the-ball camera, punchy callouts and a driven synth soundtrack. No assets, names or layouts are borrowed from existing tables.

### Design pillars

1. **One more launch.** Short skill-shot feedback and a visible top-10 board make every run feel recoverable.
2. **Readable depth.** Three banks, three clear goals: multiball, bonus vault, boss. Every target belongs to a bank.
3. **No dead bounces.** Physics is tuned for live flippers and capped ball speeds; resting flippers absorb the ball, Pyre Bumper crown hits walk sideways off the cap, rapid slingshot volleys fatigue so the ball drops out, and the table never stalls invisibly.
4. **Fair saves.** Ball save is generous enough to forgive a first mistake but limited to one save per launched ball; tilt bypasses it.
5. **Everything on screen.** No hidden panels for critical state: score, multiplier, banks, boss/ball-save timers, cycle, balls and bonus bank appear in the HUD/canvas.

## 2. Playfield

### 2.1 Main table — NETHERFORGE (480 × 1800 logical units)

| Section          | Vertical range | Contents                                                                                                       |
| ---------------- | -------------- | -------------------------------------------------------------------------------------------------------------- |
| Upper playfield  | y 0–600        | Launch orbit and cathedral arch, Cherub Gear bumpers, three Hollow Sigils, hidden cache, boss altar            |
| Middle playfield | y 600–1080     | Wraith Rotor, three Eclipse Seals, mini flippers, Warp Conduit ramp, Maw Kicker                                |
| Lower playfield  | y 1080-1800    | Three Pyre Bumpers, three Cinder Bank targets, a roaming Pyre Imp, two slingshots, two main flippers and drain |
| Launch lane      | x 434–462      | Plunger seat at (448, 1733); lane floor and one-way canopy                                                     |

- **Symmetry.** The playfield walls sit at x = 20 and x = 434, so symmetric main-table features mirror about **x = 227** (the launch lane on the right is the one intentional asymmetry). Pyre Bumpers sit at (150, 1255), (227, 1195) and (304, 1255) with r = 22: 108 units of clearance to each wall and 33 units between neighbours. The Cinder Bank, Eclipse Seals, Hollow Sigils, Cherub Gears, slingshots, mini flippers, Wraith Rotor, boss altar, return spawn and multiball spawns all follow the same centre line.
- The viewport is 480 × 800; the camera tracks the **lowest ball** over camera range 0-1000 with smoothing. A mode transition resets the camera.
- Gravity is 1450 units/s². Drain line is y = 1792. Maximum ball speed is 2700 units/s, with 4% air drag per second.
- **Anti-stall physics.** Near-vertical crown hits on a Pyre Bumper (`|nx| < 0.12`, `ny < -0.9`) receive a deterministic sideways bias: flank bumpers throw the ball toward the centre, the centre bumper alternates by ball id. Sling hits are tracked in a 1.25-second volley: the first four use normal restitution 0.42 and kick 430; the fifth and later hits in the same volley drop to restitution 0.14 with no kick until 1.25 seconds pass without a sling hit. Any non-sling circle hit (bumper, target, boss), flipper hit or rotor hit also clears the volley. Balls stuck almost motionless below 24 units/s for 3 seconds (outside the launch lane and off flippers) receive a small escape kick so play cannot stall.
- **Active ball.** Some main-table timers (imps, ball-save) advance only while a ball is actually in play. A ball waiting motionless on the plunger seat (`x` within the lane bounds, `y > 1690`, speed < 80) counts as waiting, not in play; a ball held by the table (ramp/kicker capture) still counts as in play.

### 2.2 Bonus table — THE NULL VAULT (480 × 800)

A self-contained arena with its own ball, flippers and music. There is no plunger: the ball spawns at the top at (240, 98) with velocity (75, 120).

| Feature        | Count | Position / notes                                         | Base points |
| -------------- | ----- | -------------------------------------------------------- | ----------- |
| Vault Wardens  | 2     | Bumpers at (115, 366) and (365, 366)                     | 600         |
| Vault Core     | 1     | Bumper at (240, 265)                                     | 2,500       |
| Soul Shards    | 4     | Targets at (76, 492), (180, 540), (300, 540), (404, 492) | 1,500       |
| Vault Slings   | 2     | Lower left/right                                         | 150         |
| Vault Flippers | 2     | Pivots at (158, 720) and (322, 720)                      | -           |

- The outlane funnels run from (20, 652) to (134, 704) and from (460, 652) to (346, 704). Both flippers pivot at y = 720, 16 units below the funnel lips, so a ball rolling down either outlane falls through the open throat beside the bat base and drains instead of resting in a pocket behind the flipper (fixed in 1.1.1).
- Bonus timer: **22 seconds**.
- Soul Shards disable on hit and recharge after **1.5 seconds**, so they can be farmed during the window.
- All bonus scoring uses the active combo/multiplier but never feeds the end-of-ball bonus bank (`bank: false`). Earned bonus points are tracked separately for the `Bonus haul` summary.
- The combo chain resets when entering the bonus stage; bonus hits still build a fresh chain.
- Leaving the bonus stage (timer, drain or tilt) resets the combo, clears bonus balls, returns one ball to the main table at (227, 1460) with velocity (80, -300), grants a fresh 6-second ball save, resets tilt state and **relights all Eclipse Seals**. Bonus points already scored are kept.
- Draining in the bonus stage never costs a ball.
- Leaving the bonus stage (or a ball loss) also clears any roaming imps and restarts their 3-second awakening timer.

### 2.3 Roaming imps (original creatures)

| Imp          | Kind       | Patrol centre | Patrol (x / y) | Speed (rad/s) | Touch radius | Bounty (cycle 1) | Lifetime |
| ------------ | ---------- | ------------- | -------------- | ------------- | ------------ | ---------------- | -------- |
| **Pyre Imp** | `pyre-imp` | (227, 1120)   | 112 / 14       | 1.15          | 22           | 1,500            | 12 s     |
| **Veil Imp** | `veil-imp` | (227, 565)    | 118 / 16       | 0.90          | 22           | 2,500            | 12 s     |

- **Wake cycle.** While a launched ball is in play and the table is not tilted, a spawn timer starts at 3 seconds. The first imp wakes at zero; each subsequent wake arms a 6-second timer. If both imps are already loose when the timer fires, it retries every 1.25 seconds. Spawns alternate Pyre Imp, then Veil Imp, then repeat.
- **Patrol.** Position is deterministic: `x = cx + sin(phase + age × speed) × patrolX`, `y = cy + cos((phase + age × speed) × 1.37) × patrolY`. Both patrols stay well inside the playfield walls.
- **Lifetime.** Each imp stays for 12 seconds (its HUD/render ring shows time left), then flees in smoke with no points. An imp that is banished is dormant until its next turn come round.
- **Contact.** Imps are spirit contacts, not physics colliders: a free ball overlapping an active imp's touch radius (22 + ball radius 10) banishes it. The ball is not deflected. Held, ramp or drained balls cannot banish imps.
- **Banish award.** Banishment awards the imp's points through the normal scoring path (`Scoring.register` with combo and bonus bank): the hit extends the combo, uses (and can raise) the multiplier, and adds one tenth of base value to the end-of-ball bonus bank. A popup shows the imp's name and the points gained in its signature colour, with shard burst, ring, flash and shake plus the `creatureBanish` effect.
- **Spawn feedback.** Waking an imp plays `creatureSpawn`, a smoke burst, a shake and an `IMP NAME WAKES` popup. The first wake in a game also shows the violet banner `IMPS STIR`.
- **Resets.** Imps are cleared without scoring by a ball loss (including a drain saved by ball save) and by entering the bonus stage. A new game resets the whole cycle; a saved run never stores imps. `clearCreatures` restarts the 3-second timer, so every newly launched ball gets the same opening beat.
- **Art and audio.** Both imps are drawn procedurally on the canvas: the Pyre Imp is an ember-coloured round fiend with a flickering flame crown between two horns, slanted slit-pupil eyes, a heavy scowl and a fanged grin; the Veil Imp is a violet tattered-hood phantom with a single large slit-pupil eye, sewn grin and slow eye glow. Both have flapping bat wings, a spade-tipped tail, a hover bob, an aura, fade in/out and a lifetime ring. Their silhouettes differ (horned round head vs hooded single eye) so they are distinguishable without colour. Three SFX cover `creatureSpawn`, `creatureBanish` and `creatureFlee`.
- **Scaling.** Imp bounty is a fixed base value like other targets: it is not multiplied by cycle, but it does scale with the live combo multiplier.

## 3. Controls and plunger

See the README controls table. A few implementation-specific details matter for play and for tuning:

- **Keyboard taps are never lost.** Keys pressed and released between two animation frames are latched through a `pressedKeys` set and processed on the next update. Auto-repeat is ignored.
- **Simultaneous devices merge.** Keyboard and controller logical actions OR together. UI navigation is queued separately so a key that closes a menu (for example `Esc` or gamepad `Start`) cannot immediately re-open or trigger gameplay. After controller binding capture ends, held buttons are rebaselined so a still-held button cannot become a phantom menu press or action.
- **Launch charge.** Holding launch adds `dt / 1.05` to the meter, clamped to 1. Release fires with clamped charge. A tap that never charges fires at a minimum charge of 0.1 so quick taps still launch weakly. The plunger must be released before it can be re-charged.
- **Launch velocity.** `2240 + 240 × charge` units/s upward. Every charge reaches the top orbit; charge controls entry timing, not whether the ball clears the arch.
- **Skill shot.** A launched ball crossing above `y = 150` whose stored launch charge is between **0.50 and 0.78** (about 0.53–0.82 seconds of hold) scores **+15,000** and a gold banner. Outside that window it simply enters play.
- **Flippers.** Left/right inputs drive main and mini flippers (same side) on the main table, and the tall pair in the vault. Flipper restitution is velocity-dependent: a resting bat is nearly dead (so balls settle instead of ping-ponging), while a moving bat transfers energetic contact.
- **Analog nudges.** Stick deflection beyond the deadzone is rescaled to 0–1. In play, `|x| ≥ 0.55` nudges sideways and `y ≤ −0.6` nudges forward, with a 0.34-second application cooldown separate from the session's 0.24-second nudge cooldown. Triggers drive flippers; the trigger strength (post-threshold) feeds flipper contact.
- **Trigger sensitivity.** Pull threshold = `0.85 − 0.65 × sensitivity`. Default sensitivity 0.5 needs a 52.5% pull. Digital trigger buttons (`pressed` with zero value) count as a full pull. Analog axes fall back as triggers when a pad reports non-standard trigger buttons.

## 4. Scoring

### 4.1 Base values (cycle 1)

| Source                        | Where               | Base points | Feeds bonus bank? |
| ----------------------------- | ------------------- | ----------- | ----------------- |
| Sling                         | Main / Vault        | 100 / 150   | Yes / No          |
| Pyre Bumper                   | Main                | 250         | Yes               |
| Cherub Gear                   | Main                | 300         | Yes               |
| Wraith Rotor (Wraith Blade)   | Main                | 200         | Yes               |
| Cinder Sigil                  | Main                | 500         | Yes               |
| Eclipse Seal                  | Main                | 1,000       | Yes               |
| Hollow Sigil                  | Main                | 1,250       | Yes               |
| Warp Conduit ramp             | Main (Warp Conduit) | 2,000       | Yes               |
| Maw Kicker                    | Main (Maw Kicker)   | 3,000       | Yes               |
| Vault Warden                  | Bonus               | 600         | No                |
| Vault Core                    | Bonus               | 2,500       | No                |
| Soul Shard                    | Bonus               | 1,500       | No                |
| Vault Sling                   | Bonus               | 150         | No                |
| Boss strike (Hollow Star)     | Main                | 5,000       | Yes               |
| Boss banishment               | Main                | 50,000      | Yes               |
| Skill shot                    | Main                | 15,000      | Yes               |
| Hidden cache                  | Main                | 25,000      | Yes               |
| Cinder Bank completion        | Main                | 2,500       | Yes               |
| Eclipse Gate completion       | Main                | 5,000       | Yes               |
| Hollow Convocation completion | Main                | 7,500       | Yes               |

Completion awards and boss/skill/cache awards use the same combo and multiplier rules as ordinary hits. Bonuses appear as `popup` events; labels match the table above.

### 4.2 Combo and multiplier

- Any scoring hit with combo enabled extends the chain and resets the combo timer to **2.6 seconds**.
- Every **3 combo hits** increases the multiplier by 1, up to **x10**.
- Hits are counted **before** computing the multiplier, so the 3rd, 6th, 9th… hit immediately scores with the newly earned multiplier.
- If the timer expires, the chain and multiplier drop back to x1. A hit within the window keeps the chain alive.
- `bestCombo` records the longest chain reached in the run (saved and shown on the game-over screen).
- Points are rounded to the nearest 10 after applying the multiplier: `round(base × multiplier / 10) × 10`, so clean numbers accumulate.
- **Bonus bank:** each bank-feeding hit adds `round(base / 10) × 10` (one tenth of base, rounded to 10s), multiplied only at cash-out.

### 4.3 End of ball

When a main-table ball is lost:

1. The bonus bank is cashed out at the **current multiplier**: `round(bank × multiplier / 10) × 10`. The bank is zeroed.
2. The combo resets.
3. If a boss encounter is active, it ends immediately, its collider is disabled and the Sigils bank is reset.
4. `ballsLeft` decreases by one. A `ball-lost` event carries the bonus payout and remaining balls.
5. If balls remain, inputs are released, tilt state and ball-save timers reset, the per-ball cache flag resets and a fresh ball spawns in the plunger lane with a `new-ball` event.
6. If no balls remain, the game ends: `game-over` fires, all balls clear, and the app clears the saved run and opens the Game Over overlay.

Multiball drains only risk a ball when the **last** ball on the main table drains.

## 5. The three banks

Each bank has three targets, lit in any order. Once hit, a target disables until its bank relights.

| Bank          | Targets (x, y)                        | Hit points | Completion award | Completion effect                                                                       | Relight rule                                                                                                        |
| ------------- | ------------------------------------- | ---------- | ---------------- | --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Cinder Bank   | (140, 1395), (227, 1358), (314, 1395) | 500        | +2,500           | +1 forge charge (max 3). Third charge triggers Forge Multiball and resets charges to 0. | Timer: `max(0.9, 2.2 - (cycle-1)×0.2)` seconds after completion                                                     |
| Eclipse Seals | (92, 900), (227, 835), (362, 900)     | 1,000      | +5,000           | Opens The Null Vault bonus stage immediately.                                           | Relights when the bonus stage ends. Partial progress persists across balls.                                         |
| Hollow Sigils | (100, 365), (227, 468), (354, 365)    | 1,250      | +7,500           | Summons The Hollow Star boss encounter.                                                 | Relights 1.4 s after boss defeat, 1.5 s after boss timeout, or immediately when a boss encounter ends by ball loss. |

All three banks mirror about x = 227; the middle target of each sits on the centre line.

### 5.1 Forge Multiball

- The third Cinder completion clears the charge counter to 0 and spawns two extra balls at (187, 1480) with velocity (-160, -320) and at (267, 1480) with velocity (160, -320).
- The hard cap is **5 balls** on the table. A normal activation from one ball therefore produces a 3-ball multiball.
- Starting multiball arms a **6-second ball-save window** (it never shortens an existing longer window). Multiball music (`intense`) plays while more than one ball is in play.
- Any ball draining while another remains simply removes that ball. When the last ball drains, normal ball-save/ball-loss logic applies.

### 5.2 Other main-table mechanisms

- **Warp Conduit ramp.** Entering the sensor at (72, 778) with speed ≥ 90 captures the ball for 1.15 s along a sampled spline path and exits at (390, 470) with velocity (−140, −160). It awards 2,000 and has a 0.8 s cooldown after exit.
- **Maw Kicker.** Crossing the capture zone around (392, 612) with speed ≥ 25 holds the ball for 0.32 s, awards 3,000, then launches it with velocity (−500, −520). Cooldown is 0.32 + 0.65 s.
- **Wraith Rotor.** A two-armed rotating bar at (227, 700): 68-unit arms, 8-unit arm radius, base angular speed 0.95 rad/s. Rotor contacts award 200 (`WRAITH BLADE`) and kick with restitution 0.58 plus a 70-unit impulse.
- **Hidden cache.** A 25-unit-radius secret sensor at (50, 385) pays **+25,000** once per ball (`cacheFoundThisBall`), with the banner `SECRET CACHE FOUND`. The permanent `cacheFound` flag is saved in suspended runs and shown in the HUD.

## 6. Boss encounter — The Hollow Star

- **Summon:** complete the Hollow Sigils.
- **Stats at cycle c:**
  - HP = `5 + 2 × (c − 1)` strikes. Cycle 1: 5; cycle 2: 7; cycle 3: 9; and so on.
  - Timer = `max(16, 28 − 2 × (c − 1))` seconds. Cycle 1: 28 s; cycle 2: 26 s; down to a 16-second floor.
- **Spawn shield:** the boss is invulnerable for the first **0.9 seconds**. Contacts during the shield do nothing.
- **Movement:** the boss orbits the altar around (227, 322) with amplitudes 28 (x) and 10 (y).
- **Strikes:** each valid contact deals 1 HP and awards 5,000 base points. A 0.15 s per-collider hit interval and the boss cooldown prevent multi-counting on one contact.
- **Defeat:** awards 50,000 base points, increments the cycle, and:
  - grants **one extra ball per game** on the first defeat only (`ballsLeft + 1`, with an `extra-ball` event and an `EXTRA BALL` popup);
  - applies the new cycle's difficulty immediately;
  - relights the Sigils after 1.4 seconds;
  - plays the boss-defeat effect, triple shard burst, flash, shake and the banner `THE HOLLOW STAR BANISHED — Cycle N`.
- **Timeout:** the boss fades (`THE HOLLOW STAR FADES`), its collider disables, no defeat/extra ball/cycle occurs, and the Sigils relight after 1.5 seconds.
- **Ball loss:** if the last main ball drains during an encounter, the encounter ends immediately without reward or penalty beyond the lost ball, and the Sigils reset.

## 7. Cycles and difficulty

There is no final cycle; the run continues until three balls (plus any extra ball earned) are lost. At cycle `c`, with `tier = c − 1`:

| Property                  | Scaling per tier   | Notes / floor                           |
| ------------------------- | ------------------ | --------------------------------------- |
| Bumper kick impulse       | ×(1 + 0.08 × tier) | Applies to main and bonus bumpers       |
| Sling kick impulse        | ×(1 + 0.08 × tier) | Applies to main and bonus slings        |
| Boss contact kick         | ×(1 + 0.08 × tier) |                                         |
| Rotor angular speed       | ×(1 + 0.12 × tier) | Both rotors; also affects rotor contact |
| Boss HP                   | +2 per tier        |                                         |
| Boss timer                | −2 s per tier      | Floor 16 s                              |
| Cinder bank relight delay | −0.2 s per tier    | Floor 0.9 s                             |

Scaling is absolute for the current cycle, not cumulative per event. Continuing a saved run re-applies difficulty from the saved cycle.

## 8. Ball save, draining and tilt

### 8.1 Ball save

- A normal launch arms an **8-second** save window (only if the per-ball save is available; the timer takes the maximum of current and 8).
- Starting multiball and returning from the bonus stage each set the timer to at least **6 seconds**; the bonus return also re-enables the launch save.
- When the last main ball drains while the timer is running and the table is not tilted, the save is consumed: timer → 0, a `BALL SAVED` banner plays, and a fresh ball spawns at the plunger. No ball is lost and `ballsLeft` does not change.
- **One save per ball:** consuming a save marks the launch save unavailable, so launching the replacement ball does not arm a new 8-second save. A replacement must earn any later save through an explicit multiball/vault window. A fresh ball from the next launch starts with the launch save available again.
- Ball-save time ticks only while play is active (a ball is in play); it does not count down while the next ball is still waiting at the plunger.
- Tilt disables ball save: triggerTilt zeroes the timer, and a tilted drain cannot be saved.
- The countdown shown in the HUD is `ceil(ballSaveSeconds)`.

### 8.2 Tilt

| Event                 | Effect                                                                                                                              |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Side nudge            | Ball receives (+/−98, −14) impulse on all free balls; meter +0.85                                                                   |
| Forward nudge         | Ball receives (±14 alternating, −95) impulse; meter +1.05                                                                           |
| Cooldown              | 0.24 s between accepted nudges                                                                                                      |
| Decay                 | 0.42 meter per second while not tilted and meter > 0                                                                                |
| Warning               | Once, when meter reaches ≥ 2.0 (`TILT WARNING`, banner + sound + shake). Can re-arm after meter decays below 1.4                    |
| Tilt                  | At meter ≥ 3.0: `tilted = true`, ball save cancelled, inputs released, flippers forced off                                          |
| Tilted state          | Launch, flippers and further nudges are rejected for 0.9 s (`TILT_DRAIN_DELAY`)                                                     |
| Penalty — main table  | Balls cleared; if any ball was present, `loseBall()` runs (ball loss, bonus cash-out, tilt does not count as a drain for ball save) |
| Penalty — bonus stage | `endBonus('tilt')`: returns to main table, keeps haul, no ball lost; subtitle prefixed `Tilted!`                                    |

## 9. Run lifecycle, persistence and high scores

### 9.1 States

- `idle` → `playing` (main or bonus) → `gameover`.
- `newGame()` resets session state, sets 3 balls, cycle 1, difficulty tier 1, spawns the plunger ball and emits the `RITE BEGINS` banner.
- `restartGame()` from the pause menu starts a brand-new run immediately.
- Returning to the main menu from pause saves the current run and puts the session back to idle; the menu then offers **Continue Rite**.
- `gameover` ignores all further commands and simulation steps.

### 9.2 Saved run

`savedRun` is an exported snapshot of durable run state:

`version, score, ballsLeft, cycle, cinder[3], seals[3], sigils[3], cinderCharges, cacheFound, bossDefeats, extraBallAwarded, bestCombo, bonusBank`.

- **When saved:** autosave every 500 ms of active play, immediately on pause, blur, `pagehide`, `beforeunload`, visibility loss, and before switching to the main menu. Game over clears it (a `null` marker is stored so a corrupt old value cannot resurrect).
- **What is not saved:** live ball positions, in-flight timers, active boss encounter, bonus stage, roaming imps, combo chain/timer, or current tilt meter. Resuming always starts with a ball at the plunger, no ball-save timer, no active imps (fresh 3-second wake timer), combo at x1 and tilt cleared.
- **Sanitisation on load (`sanitizeSavedRun`):** requires `version === 1`, a finite non-negative score, integer `ballsLeft` 1–9 and `cycle` 1–999, and three boolean arrays of length 3. Optional fields are clamped or defaulted: `cinderCharges` 0–2, `bossDefeats` 0–9999, `bestCombo` 0–99999, `bonusBank` 0–9,999,999. Unknown fields are stripped. Invalid payloads return `null`.
- **Resume normalisation:** any bank that is fully lit in the saved snapshot is relit from empty on resume. This closes the gap where pausing between a bank completion and its reset timer could otherwise leave the bank permanently dark. Active boss and bonus-state fields are derived from the saved `bossDefeats`/progress as described above.

### 9.3 High scores

- A local top-10 list is stored in `localStorage` under `netherforge.highscores.v1`.
- A score qualifies only when it is **greater than 0** and either fewer than 10 entries exist or it beats the lowest stored score.
- On Game Over with a qualifying score, the player may carve a name (max 12 characters; blank becomes `SEEKER`). Names are stripped of control and markup characters, angle brackets, quotes and ampersands, collapsed, trimmed and uppercased.
- Entries store `name`, `score`, `cycle` and a `YYYY-MM-DD` date. Ties sort by earlier date; only the top 10 are kept.
- Stored lists are validated on load: non-array payloads are ignored, only the first 20 raw rows are inspected, invalid entries are dropped, names re-sanitised and scores floored.

## 10. Settings and accessibility

- **Audio:** master, music and effects volumes (0–100%), mute-all toggle (also `M`), live synthesis note. Defaults: master 0.80, music 0.55, sfx 0.80, unmuted.
- **Video:** graphics quality Low (DPR 1, no glow), Medium (DPR up to 1.5), High (DPR up to 2, full glow); fullscreen toggle (also `F`). Default High.
- **Accessibility:** reduced motion (calms camera shake, particles and flash intensity), high contrast (brighter outlines, balls, guides), colour-blind patterns (shape/pattern marks on banks and flipper-side markers), reduced flashing (dims flashes and removes trails). All default off. CSS overlay animations also respect `prefers-reduced-motion`.
- **Keys / Pad:** full remapping. Keyboard actions hold 1–4 key codes; binding a key already used elsewhere swaps or moves it when possible; duplicate final bindings are prevented. Controller bindings store raw standard-mapping button indices 0–15 shown as named labels (`A`, `B`, `X`, `Y`, `LB`, `RB`, `LT`, `RT`, `START`, `D-pad …`, fallback `BTN n`). Conflicting controller buttons are rejected without modifying the existing binding.
- **Pad tuning:** left-stick deadzone 0.05–0.60 (default 0.25), trigger sensitivity 0.00–1.00 (default 0.50 → 52.5% pull threshold).
- **Persistence and reset:** every change applies immediately, is saved as `netherforge.settings.v1`, and can be restored with `RESTORE DEFAULTS` (plus per-tab keyboard defaults).
- **Menus:** semantic buttons, roving D-pad/tab focus, `aria-selected` tabs, visible focus styles, status/live regions for toasts, capture prompts, settings messages and score confirmation. All dynamic text is written with `textContent`.

## 11. Audio direction

- **Tracks:** `menu` (84 BPM, sparse arpeggio), `main` (128 BPM drive), `intense` (multiball), `boss`, `bonus`, `gameover`, plus `none`. Each is a 32-step, two-bar procedural pattern with bass, arpeggio, pads, kick/snare/hat patterns built from oscillators and noise.
- **Selection:** idle → `menu`; main table with multiball → `intense`; active boss → `boss`; bonus mode → `bonus`; game over → `gameover`. Paused overlays duck the music (gain reduction) instead of stopping the scheduler.
- **SFX:** 35 synthesised effects (rails, flippers, bumpers, slings, targets, seals, sigils, rotor, creature spawn/banish/flee, boss start/hit/defeat/escape, ramp, kicker, skill shot, drain, ball save, multiball, bonus start/end, game over, tilt warning/tilt, nudge, cache, bank complete, ball lost, extra ball, menu move/confirm/back). Rapid effects such as rail, flipper, bumper, sling and imp spawn/flee have minimum gaps to prevent stacking.
- **Autoplay policy:** the `AudioContext` is created/resumed only from real gesture handlers (`keydown`/`pointerdown` at app level) with a 120 ms throttle. Animation-frame calls never unlock audio.

## 12. Balance and tuning notes

- **Flipper restitution** intentionally fades to near zero as bat angular velocity approaches zero. This eliminates endless low-energy pinball between a resting bat and its lane wall while keeping live shots strong.
- **Ball save** was tightened from "any number of saves inside the window" to one save per launched ball so multiball and the vault return keep distinct value.
- **Cinder relight** shortens with the cycle, but never below 0.9 seconds, so late-cycle multiball remains attainable without becoming trivial.
- **Boss shield** of 0.9 seconds prevents instant deletion by a returning orbit or a lucky multiball spray.
- **No negative feedback loops:** losing a ball cashes out the bank rather than erasing it, so a bad ball still advances the score; the bank is not multiplied twice.
- **Cycle scaling** is deliberately modest (+8% kicks, +12% rotor speed, +2 HP / -2 s boss, -0.2 s Cinder relight) so cycle 4-5 is a real achievement without becoming random.
- **Anti-stall physics (1.1.0):** Pyre Bumper crown hits receive a deterministic ±48 sideways bias (`|nx| < 0.12` and `ny < -0.9`), slingshot volleys drop to restitution 0.14 with no kick after four driven hits inside 1.25 seconds, and non-sling hits clear the volley. These are engine rules in `World`, not per-table hacks, and deterministic tests in `tests/physics.test.ts` pin the crown drop, real-table sling-zone drains and sling fatigue. A 7,200-start deterministic sweep (grid plus seeded random trajectories on the final geometry) drained every run.
- **Lower-table symmetry (1.1.0):** the walls at x = 20 and x = 434 put the centre line at x = 227, fixing the earlier 240-centred layout. Every symmetric feature mirrors about that line and `tests/table.test.ts` locks the invariants: 108-unit wall-to-bumper gaps, 33-unit inter-bumper gaps, mirrored Cinder / Eclipse / Hollow banks, slings, main and mini flippers, rotor, altar, return spawn and multiball spawns. The launch lane and warp conduit remain intentionally asymmetric.
- **Null Vault outlanes (1.1.1):** both vault flippers pivot at y = 720, 16 units below the outlane funnel lips at y = 704. The earlier y = 700 pivots left a narrow pocket between funnel tip and bat base where slow balls settled while still touching the flipper (so the generic stuck-ball nudge skipped them). The lower pivot opens a 9.8-unit clearance for the ball to fall through, and the rest position still leaves a 24-unit centre drain gap. `tests/physics.test.ts` sweeps both outlanes and checks the lowered flipper can launch a resting ball; `tests/table.test.ts` pins the mirrored vault geometry.
- **Imp economy:** 1,500 / 2,500 bounties roughly match a pair of bank targets and scale with the live combo/multiplier, but imps appear only while a ball is in play, cap at two loose at once and never physically obstruct the ball, so they add chase targets without making the table easier to stall or harder to drain.

## 13. Future direction (post-1.1.1)

See the roadmap section in the README/CHANGELOG for what shipped. Candidate future work, not in 1.1.1:

- Additional tables or a selectable Seeker loadout/table rule set.
- Daily/local challenge seeds and score export/import.
- Touch-friendly on-screen flipper zones for mobile play.
- Optional WebMIDI controller support and rumble.
- More granular volume faders per track, remappable `M`/`F` hotkeys.
- Achievements/statistics and replay highlights.
