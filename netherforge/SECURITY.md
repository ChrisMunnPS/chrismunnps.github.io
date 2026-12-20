# Security Policy

NETHERFORGE: Rite of the Hollow Star is a static, offline-capable browser game. It has no server, no accounts, no network calls and no runtime dependencies. That keeps the attack surface small, but the project still treats stored data, player input and its build/supply chain as untrusted.

## Supported versions

| Version | Supported    |
| ------- | ------------ |
| 1.0.x   | Yes          |
| < 1.0   | Not released |

Security fixes ship as patch releases on the latest supported minor line.

## Reporting a vulnerability

Please report suspected vulnerabilities privately rather than opening a public issue with exploit details.

- Use the repository host's private vulnerability reporting / security advisory feature for this project, or contact the maintainer through the private channel listed on the hosting profile.
- Include the affected version or commit, browser and OS, reproduction steps or a proof of concept, and the impact you believe is possible.
- Do not attach real personal data. Storage payloads are local to the browser and can be described as text.

You can expect an acknowledgement within a few days, an assessment of severity and scope, and credit in the release notes if you would like it once a fix ships. Please allow reasonable time for a fix before public disclosure. This is a volunteer project; there is no bug bounty.

## Threat model

### In scope

| Asset / surface                | Risk considered                                                                             | Mitigation (current release)                                                                              |
| ------------------------------ | ------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `localStorage` settings        | Hand-edited or corrupted JSON, wrong types, huge payloads, prototype-pollution keys         | `readJson` 64 KiB cap + `sanitizeSettings` allow-list, type checks, finite clamps, fresh object           |
| `localStorage` high scores     | Forged/corrupt entries, markup or control characters in names, bloated lists                | `validateHighScores` inspects at most 20 raw rows, validates fields, `sanitizeName`, top-10 cap           |
| `localStorage` suspended run   | Tampered state (negative score, bogus balls/cycle, malformed arrays, out-of-range counters) | `sanitizeSavedRun` strict structural checks, clamps and fallbacks; invalid payloads are discarded         |
| Untrusted text rendered in DOM | Script/HTML injection through player initials or stored names                               | All dynamic text uses `textContent`; no HTML parsing APIs anywhere; names scrubbed as defence in depth    |
| Input events                   | Out-of-range gamepad indices, unexpected key strings, phantom presses after capture/menus   | Key-code regex, button-index bounds 0–31, capture guards and edge re-baselining                           |
| Third-party code               | Malicious or vulnerable packages, CDN compromise, remote assets                             | Zero runtime dependencies, no CDN/fonts/images/audio fetches, committed `package-lock.json`, `npm audit`  |
| Content injection / framing    | Inline script injection, plugin/object embedding, base-tag hijacking, third-party framing   | CSP meta tag, `base-uri 'self'`, `object-src 'none'`, `frame-ancestors 'none'` recommended as HTTP header |
| Data leakage                   | Referrer leakage, analytics, telemetry, remote requests                                     | No analytics or telemetry; `Referrer-Policy: no-referrer`; zero outbound requests at runtime              |

### Out of scope / accepted limitations

- **Local honour-system scores.** Settings, scores and suspended runs live in the player's own browser profile and can be edited with developer tools. This is a single-player offline arcade game with no backend to attest scores, so tampering is not considered a vulnerability. Validation exists to keep tampered or corrupted data from breaking the game or becoming an injection vector.
- **Shared-device privacy.** Anyone with access to the browser profile can read the locally stored initials and scores. There are no secrets, tokens or personal data stored by the game.
- **Physical input devices.** The game polls standard-mapping gamepads exposed by the browser; it cannot defend against a compromised OS, browser extension or malicious USB device.
- **Browser zero-days and compromised hosting.** Serve the built files from a trusted HTTPS origin with the headers below. Subresource Integrity is not needed for same-origin bundled assets but can be added by hosts that rewrite or mirror files.
- **Development server.** `npm run dev` / Vite's dev server is a local development tool, not a hardened production server. Publish only the static `dist/` output.

## Security controls in the codebase

### Content Security Policy

`index.html` ships this policy as a `<meta http-equiv="Content-Security-Policy">` so it travels with the static files. In the production build, `vite.config.ts` adds a per-build SHA-256 hash of the inlined module script:

```text
default-src 'self'; script-src 'self' 'sha256-<build hash>'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:;
media-src 'none'; font-src 'self'; connect-src 'self' ws: wss:; object-src 'none'; base-uri 'self'; form-action 'self'
```

The development `index.html` uses `script-src 'self' 'sha256-<redirect hash>'`: the extra hash authorises only the small static `dev-file-redirect` script that forwards `file://` visits to the built file, while `/src/main.ts` loads as an external same-origin module on the dev server.

Why each choice exists:

- `default-src 'self'` - everything must come from the same origin unless a narrower rule allows more.
- `script-src 'self' 'sha256-…'` - only the bundled module script is allowed; the production bundle is inline and matched by its exact content hash (computed by `singleFileBuild()`), while dev loads the external source module. The source `index.html` additionally authorises its small static `dev-file-redirect` script with its own fixed hash; the build strips that script and hash from `dist/index.html` and fails if the source hash goes stale. No `'unsafe-inline'`, `'unsafe-eval'`, event-handler attributes or third-party scripts are permitted.
- `style-src 'self' 'unsafe-inline'` - the production build inlines its one compiled stylesheet and a few static fallback rules; inline style is also used for dynamic DOM sizing/positioning and the `<noscript>` fallback. No user-supplied HTML reaches style parsing. This is the main concession in the policy and can be tightened further if CSS is externalised again and dynamic style writes are replaced with CSS custom properties or classes.
- `img-src 'self' data: blob:` — covers the data-URI favicon and canvas-generated blob/data needs; the game loads no remote images.
- `media-src 'none'` — there are no `<audio>`/`<video>` elements; audio is synthesised with Web Audio.
- `font-src 'self'` — no third-party or data-URI fonts are required.
- `connect-src 'self' ws: wss:` — allows Vite's dev HMR WebSocket while keeping the same policy usable in development. A production deployment that serves only `dist/` can tighten this to `connect-src 'self'` because the game makes no runtime network requests.
- `object-src 'none'`, `base-uri 'self'`, `form-action 'self'` — block plugins, base-tag hijacking and cross-origin form posts.

`frame-ancestors`, `sandbox` and `report-uri` are ignored when delivered in a `<meta>` tag. They must be sent as HTTP headers.

### DOM and content safety

- `src/ui/dom.ts` builds elements with `document.createElement`, `textContent` and `setAttribute`. There is no `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, `eval`, `new Function` or `srcdoc` in application code.
- Player-entered initials pass through `sanitizeName` (strip control characters and `< > & " '`, collapse whitespace, uppercase, 12-character limit, fallback `SEEKER`) and are displayed only via `textContent`. This is defence in depth; the DOM sink is safe even without it.
- Bootstrap failure in `src/main.ts` writes a fixed plain-text message with `textContent`.
- The source `index.html` loads `/src/main.ts` as an external same-origin module script, plus the tiny fixed `dev-file-redirect` inline script (hash-authorised) that only forwards `file://` visits to `./dist/index.html`. The production `dist/index.html` contains one inline module script (the Vite bundle) and one inline stylesheet, both generated at build time, with the script authorised by its SHA-256 CSP hash; the dev redirect script is stripped by the build. The favicon is an inline data-URI SVG with no script content. The static `#app` loading fallback is plain HTML, cleared by the UI shell on boot and visible only if scripts are blocked.

### Storage and data validation

- `readJson(storage, key, validate, maxBytes = 65536)` rejects missing keys, oversized strings, parse failures and validator failures, returning `null` instead of throwing. `writeJson` swallows quota/serialisation errors, logs a warning and returns `false`.
- `resolveStorage()` probes `window.localStorage` with a set/remove pair and falls back to a private in-memory store when storage is blocked (private browsing, sandboxed iframe, disabled storage).
- `sanitizeSettings(raw)` starts from `defaultSettings()` and copies only known fields: keyboard actions with key codes matching `/^[A-Za-z0-9]{1,24}$/` (deduplicated, at most 4), controller bindings as integers 0–31, deadzone clamped 0.05–0.6, trigger sensitivity clamped 0–1, audio volumes clamped 0–1 and booleans type-checked, graphics quality limited to `low | medium | high`, accessibility flags type-checked. Unknown properties are never copied, so `__proto__`, `constructor` and similar keys have no effect.
- `sanitizeSavedRun(raw)` requires `version === 1`, a finite non-negative score, integer `ballsLeft` 1–9, integer `cycle` 1–999 and three boolean arrays of length 3. Optional counters are clamped (`cinderCharges` 0–2, `bossDefeats` 0–9999, `bestCombo` 0–99999, `bonusBank` 0–9,999,999). Anything invalid returns `null`. On resume, any fully lit bank is relit so a crafted save cannot leave the game stuck.
- `validateHighScores(raw)` requires an array, inspects at most the first 20 raw rows, drops invalid entries, floors non-negative finite scores, sanitises names, normalises dates to `YYYY-MM-DD`, sorts by score then date and keeps the top 10.
- Storage keys are namespaced and versioned: `netherforge.settings.v1`, `netherforge.highscores.v1`, `netherforge.savedrun.v1`.
- **Roaming imps are simulation-only.** Imp activity (positions, timers, banished/fled flags) is derived from fixed table definitions and live play; it is never stored, so no crafted `localStorage` payload can inject imps, positions or bounties. The renderer only reads validated snapshots (`CreatureKind` is a closed two-value union from `MAIN_TABLE.creatures`).
- Clearing a suspended run writes JSON `null` rather than relying on `removeItem`, so a stale value cannot be resurrected by an older writer.

### Input handling

- Keyboard bindings are stored as DOM key codes limited to alphanumerics/space-free codes by the regex above; player initials are the only free-text input and are sanitised as described.
- Gamepad button indices in settings are integers 0–31; controller polling defensively checks `navigator.getGamepads()` availability and skips missing/invalid slots, undefined buttons and non-finite axis values.
- Binding capture enters an explicit modal state; `Esc` or controller `B` cancels, and after capture the held-button baselines are reseeded so the button that closed capture cannot trigger a gameplay or menu action.

### Supply chain and build

- **Runtime dependencies: none.** Everything shipped to the browser is first-party source compiled by Vite.
- **Dev dependencies only:** TypeScript, Vite, Vitest + v8 coverage, ESLint + typescript-eslint, Prettier, `playwright-core`, `@types/node`. They are not part of `dist/`.
- `package-lock.json` is committed so installs are reproducible (`npm ci`). `npm audit` reported zero known vulnerabilities at the 1.0.0, 1.0.1, 1.0.2, 1.1.0 and 1.1.1 releases; re-run it on every dependency update.
- The smoke test uses the locally installed Edge/Chrome through `playwright-core`; no browser binaries or remote content are downloaded at test time.
- Build output is static and self-contained: a single `dist/index.html` with the JS entry and CSS inlined and a CSP script hash added by `singleFileBuild()` in `vite.config.ts`; no `assets/` directory, no source maps in production (`sourcemap: false`), no `.env` files or secrets. The plugin fails the build if extra assets or unexpected tags would be left behind, and it escapes any `</script` sequence in the JS before inlining.

### Privacy

- No cookies, analytics, error reporting, accounts or network requests.
- Only the player's chosen settings, initials/scores and current suspended run are stored, in that browser's `localStorage`.
- `index.html` sets `<meta name="referrer" content="no-referrer" />`.

## Recommended production headers

Serve `dist/index.html` over HTTPS and send the headers below. Because the production bundle is inline, any HTTP `Content-Security-Policy` header is intersected with the meta policy. If the host cannot inject the build's per-build hash, send only `Content-Security-Policy: frame-ancestors 'none'` as the header and let the meta tag enforce the rest; otherwise copy the `'sha256-…'` value from the built `dist/index.html` into the header. **A header containing only `script-src 'self'` would block the inline script and must not be used with this build.** `frame-ancestors` and `sandbox` only work as headers.

```http
Content-Security-Policy: default-src 'self'; script-src 'self' 'sha256-BUILD_HASH'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'none'; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'
X-Content-Type-Options: nosniff
Referrer-Policy: no-referrer
Permissions-Policy: accelerometer=(), camera=(), display-capture=(), geolocation=(), gyroscope=(), microphone=(), midi=(), payment=(), usb=()
Cross-Origin-Opener-Policy: same-origin
X-Frame-Options: DENY
Strict-Transport-Security: max-age=31536000; includeSubDomains
```

Notes:

- Drop `X-Frame-Options` only if you prefer `frame-ancestors` alone; keeping both is harmless for current browsers.
- If you leave the meta tag in place as well, the browser enforces the intersection of the two policies. Making `connect-src 'self'` stricter on the server is compatible with production because there are no runtime WebSocket/fetch calls. Keep any `script-src` in the header at least as permissive as the meta hash, or omit `script-src` by sending only `frame-ancestors 'none'` in the header.
- Serve the single `dist/index.html` with `no-cache` or a short max-age so updates are picked up; there are no separate hashed assets to cache. Enabling gzip or Brotli is worthwhile: at the 1.1.1 release the file is about 219 kB raw and about 64 kB gzipped.
- Do not add `unsafe-eval` or weaken `script-src` to make tooling work on production; keep tooling on the local dev server.

## Security testing and verification

- **Unit tests** (`npm test`) cover corrupted/oversized/poisoned storage, prototype-pollution payloads, clamping, name sanitisation, leaderboard validation and saved-run validation alongside gameplay rules.
- **Browser smoke test** (`npm run build && npm run smoke`) loads the real production bundle over both `http://` and `file://` (directly and through the repository-root `index.html` forwarder) and fails on any `console.error`, uncaught page error, failed request or HTTP error response, while exercising settings, remapping, persistence, game over, high scores and responsive layout.
- **Static checks** (`npm run verify`) run strict TypeScript, ESLint (including `eqeqeq`, no unused symbols) and the full build.
- **Dependency check:** `npm audit` at release and after every dependency change.
- **Manual grep** before release for `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, `eval`, `new Function`, external URLs and network APIs, reviewing any match in application code.

## Hardening checklist for forks

If you add features, keep these invariants:

1. Do not introduce `innerHTML`-style sinks; extend `dom.ts` helpers instead.
2. Validate every new `localStorage` field in the relevant sanitizer, with type checks and bounds.
3. Do not add remote scripts, fonts, images, analytics or CDNs. Bundle new assets and keep runtime dependencies at zero where practical.
4. If you add `fetch`, WebSockets or external origins in production, update both the meta CSP and the documented header policy, and document why.
5. Treat names, saved runs and settings as hostile input in tests, including `__proto__`/`constructor` keys and giant strings.
6. Run `npm run verify`, `npm run build && npm run smoke`, `npm audit` and the manual grep before tagging a release.
