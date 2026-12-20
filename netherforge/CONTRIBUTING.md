# Contributing to NETHERFORGE

Thanks for considering a contribution. This is a small, original, dependency-free browser pinball game; focused bug reports, rule/physics fixes, accessibility improvements, tests and documentation corrections are all welcome.

## Ground rules

- Be respectful and constructive. Harassment or discrimination is not tolerated.
- Keep the game original. Do not submit copyrighted art, music, sound effects, table layouts, names or code from other pinball games. Procedural art and synthesised audio should be authored in-repo.
- Keep the runtime self-contained: no CDN links, remote fonts/images/audio, analytics or backend calls.
- Prefer minimal, surgical changes with tests over broad refactors. If a proposal changes scoring, physics feel, public settings shape or persistence format, open an issue or draft PR describing the intent first.

## Getting started

Requirements:

- Node.js **22.12 or newer** (developed on Node 26) and npm 11+
- Git
- For the browser smoke test: a locally installed Microsoft Edge or Google Chrome (driven by `playwright-core`; no browser download is needed)

```bash
git clone <your-fork-url> netherforge-pinball
cd netherforge-pinball
npm ci
npm run dev
```

Create a topic branch from `main`, for example `fix/flipper-capture` or `feat/vault-shards`.

## Everyday commands

| Command                 | Purpose                                                        |
| ----------------------- | -------------------------------------------------------------- |
| `npm run dev`           | Vite dev server with HMR at `http://localhost:5173`            |
| `npm run typecheck`     | Strict `tsc --noEmit`                                          |
| `npm run lint`          | ESLint over `src`, `tests`, configs and `scripts`              |
| `npm run format`        | Prettier write                                                 |
| `npm run format:check`  | Prettier check                                                 |
| `npm test`              | Vitest unit suite (Node environment)                           |
| `npm run test:watch`    | Vitest watch mode                                              |
| `npm run test:coverage` | v8 coverage report (`text` + HTML in `coverage/`)              |
| `npm run build`         | Type-check + single-file production build to `dist/index.html` |
| `npm run smoke`         | Browser smoke test against `dist/` (run `npm run build` first) |
| `npm run verify`        | `typecheck` → `lint` → `test` → `build`                        |

Before opening a pull request, run at minimum:

```bash
npm run format:check
npm run verify
npm run build && npm run smoke
npm audit
```

`npm run smoke` starts a Vite preview server for `dist/` unless `NF_URL` points at an existing server. See the README for `NF_BROWSER`, `NF_EDGE` and `NF_HEADED` if browser discovery needs help.

## Code standards

### TypeScript and project configuration

- Strict TypeScript is enforced, including `noUnusedLocals`, `noUnusedParameters`, `noUncheckedIndexedAccess`, `noImplicitOverride`, `exactOptionalPropertyTypes` and `verbatimModuleSyntax`. Use `import type` for type-only imports.
- Prefer explicit types on public APIs, exported functions and domain objects. Avoid `any`; use `unknown` plus validation for untrusted data.
- Follow the existing module layout and dependency direction in [ARCHITECTURE.md](ARCHITECTURE.md). Rules and simulation belong in `src/game` and `src/physics`; `GameApp` orchestrates; `UI` renders and edits settings; `Renderer` only reads state and visualises events.
- Do not introduce runtime dependencies without strong justification. Dev-only tooling may be proposed separately.
- `GameSession`, `Scoring`, `TableRuntime`, `World` and `InputManager` logic must be deterministic: no `Math.random()`, `Date.now()`, DOM access or timers inside simulation/rule code. Cosmetic randomness belongs in the renderer (seeded RNG).
- Emit domain events as plain data from `GameSession`; do not call the renderer, audio engine or DOM from simulation code.

### DOM, storage and security

- Never use `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, `eval` or string-built HTML. Build elements with the helpers in `src/ui/dom.ts` and write dynamic text with `textContent`.
- Treat `localStorage` as hostile input. Any new or changed stored field needs type checking, bounds/finite checks and unknown-field stripping in the relevant sanitizer (`sanitizeSettings`, `validateHighScores`, `sanitizeSavedRun`), with tests for corrupted and prototype-pollution payloads.
- New settings must also update defaults, `cloneSettings`/`sanitizeSettings`, the settings UI, persistence and the README/ARCHITECTURE descriptions. Never weaken the CSP in `index.html` without reviewing [SECURITY.md](SECURITY.md).
- Keep all audio, art and assets local and procedurally generated. No network requests at runtime. The production build is a single self-contained `dist/index.html` produced by `singleFileBuild()` in `vite.config.ts`; if you add an emitted asset, teach the plugin to inline it (the build fails rather than silently leaving files behind). The `dev-file-redirect` script in `index.html` is hash-authorised by the CSP meta tag; if you edit its body, update its SHA-256 hash in the same file - the build fails with a clear error when that hash is stale.

### Gameplay and physics

- Keep the fixed-step contract: physics runs in `GameSession.step(1/240)`; `FixedStepClock` and `GameApp` control how many steps a frame gets. Never use frame-time-scaled physics inside `World`.
- New target/bumper/sling values belong in `src/game/tables/mainTable.ts` or `bonusTable.ts`. New rule outcomes should live in `GameSession` and be covered in `tests/session.test.ts`.
- If run state must survive a pause, extend `SavedRun`, `exportSavedRun`, `continueGame` and `sanitizeSavedRun` together, including normalisation for half-finished timers.
- Be careful with the ball-save, tilt and boss/cycle timers; document any balance change in [GAME_DESIGN.md](GAME_DESIGN.md) and call it out in the PR and changelog.
- Keep flipper capture and hold semantics regression-tested in `tests/input.test.ts`; phantom presses after capture are a recurring class of bug.

### UI, accessibility and CSS

- Every interactive control must be a real `<button>`, `<input>` or slider with a visible label, keyboard focus style and logical focus order. Preserve the D-pad/arrow/Enter/Esc handling in `UI.handleUiEvents`.
- Announce dynamic status via the existing live/status regions. Do not remove `aria-*` attributes, roving tab behaviour or capture-safe focus handling.
- New accessibility options must default to off and be wired into both DOM/CSS and renderer checks (see how `reducedMotion`, `highContrast`, `colorBlindPatterns` and `reducedFlashing` are threaded through `Renderer.render`).
- The layout must not overflow horizontally at 390 px or 320 px widths. Check the three CSS breakpoints (`max-width: 1000px` / `max-height: 560px`, `max-width: 560px`, and `prefers-reduced-motion`).
- Prefer classes toggled from TypeScript over inline styles; CSS must respect `prefers-reduced-motion`.

### Formatting and lint

- Prettier settings live in `.prettierrc.json` (single quotes, semicolons, trailing commas, 100 columns, 2-space indent). Run `npm run format` before committing.
- ESLint enforces `eqeqeq`, `prefer-const`, consistent type imports and flags `console.log`/`info` in TypeScript (use the `logger` wrapper).
- Keep comments purposeful: explain invariants, timing or non-obvious tuning, not line-by-line narration.

## Testing expectations

| Change area                                     | Add/update                                                                |
| ----------------------------------------------- | ------------------------------------------------------------------------- |
| Math, clock, storage helpers                    | `tests/core.test.ts`                                                      |
| Settings defaults/clamping/sanitising           | `tests/settings.test.ts`                                                  |
| Names, leaderboard validation/ranking           | `tests/highscores.test.ts`                                                |
| Combo, multiplier, bonus bank, cash-out         | `tests/scoring.test.ts`                                                   |
| Collisions, flippers, rotors, physics events    | `tests/physics.test.ts` (includes table drain/launch regressions)         |
| Table symmetry, bumper gaps, imp patrol bounds  | `tests/table.test.ts` (includes Null Vault outlane clearance)             |
| Keyboard/gamepad edges, deadzone, capture, UI   | `tests/input.test.ts`                                                     |
| Rules, modes, saves, imps, balance, determinism | `tests/session.test.ts`                                                   |
| UI flows, persistence, layout, boot             | `scripts/smoke.mjs` (extend only when the browser flow genuinely changes) |

Guidelines:

- Test behaviour, not implementation details. Use the session's public commands and events where possible.
- Determinism tests require that identical input timelines produce identical scores and events. Do not seed randomness into the simulation.
- When fixing a regression, add a test that fails before the fix. Mention the issue number in the test description if one exists.
- Update the stated test counts in the README if you add or remove tests.
- Unit tests run in Node; DOM/UI behaviour belongs in the smoke test or focused pure helpers. Avoid adding a full DOM test stack unless the benefit clearly justifies the dependency.

## Commits and pull requests

Use [Conventional Commits](https://www.conventionalcommits.org/) for messages, scoped to the area when useful:

```text
feat(physics): add one-way drop target behaviour
fix(input): rebaseline held triggers after controller capture
test(session): cover boss timeout relight delay
docs: clarify headless smoke options
chore(deps): bump vite to 8.4.5
```

- Keep commits focused and buildable where practical. Do not mix formatting-only churn with behaviour changes.
- Never commit `dist/`, `coverage/`, `node_modules/`, `*.log`, local env files or editor/tool scratch output.
- PR description: what changed and why, player-visible impact, how it was tested (commands and browsers), screenshots or short recordings for visual changes, and any balance/persistence migration notes.
- Keep pull requests small enough to review. Refactors that are not required for the fix should be separate PRs.

### Review checklist

- [ ] `npm run format:check`, `npm run verify` pass
- [ ] `npm run build && npm run smoke` passes against a fresh build
- [ ] New logic has unit tests; test counts in README updated if needed
- [ ] No new runtime dependencies; `npm audit` clean
- [ ] No unsafe DOM sinks, remote requests or CSP changes without security review
- [ ] Stored-data shape changes are validated and backward compatible (or version bumped)
- [ ] Accessibility: keyboard/controller reachable, focus visible, live status announced, reduced-motion respected
- [ ] Balance/rule changes reflected in `GAME_DESIGN.md`; structure changes in `ARCHITECTURE.md`
- [ ] `CHANGELOG.md` updated under `[Unreleased]` for user-visible changes

## Documentation and versioning

- Update the relevant docs in the same PR: `README.md` (player-facing usage), `GAME_DESIGN.md` (rules and numbers), `ARCHITECTURE.md` (module/flow changes), `SECURITY.md` (policy/validation changes) and `CHANGELOG.md`.
- The project follows [Semantic Versioning](https://semver.org/): MAJOR for incompatible saved-data or public-API changes, MINOR for backward-compatible features/content, PATCH for fixes and tuning.
- `package.json` and `package-lock.json` versions must match the git tag.

## Release process (maintainers)

1. Confirm `main` is green: `npm run format:check`, `npm run verify`, `npm run build && npm run smoke`, `npm audit`.
2. Update `CHANGELOG.md`: move `[Unreleased]` entries into the new version with today's date.
3. Bump the version in `package.json` and `package-lock.json` (`npm version --no-git-tag-version patch|minor|major` keeps both in sync; commit the result separately or as a `chore(release): vX.Y.Z` commit).
4. Tag the verified commit: `git tag -a vX.Y.Z -m "NETHERFORGE vX.Y.Z"`.
5. Deploy the contents of `dist/` to the static host over HTTPS with the headers from [SECURITY.md](SECURITY.md).
6. Smoke-test the deployed URL with `NF_URL=https://your-host/ npm run smoke`, then push the commit and tag.
7. Never move or reuse a published tag. If a release is broken, fix forward with a new patch version.

## Questions

If something in the codebase or rules is unclear, open a discussion/issue with the specific file or behaviour. Small documentation fixes are just as welcome as gameplay changes.
