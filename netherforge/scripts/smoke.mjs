import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';
import { preview } from 'vite';

/**
 * End-to-end smoke test for the production build.
 *
 * Usage:
 *   npm run build && npm run smoke
 *   NF_URL=http://localhost:4173/ npm run smoke   (use an already running server)
 *
 * By default the script starts its own `vite preview` server, so it never
 * depends on (or collides with) a manually started preview process.
 */

const BROWSER_CANDIDATES = [
  process.env.NF_BROWSER,
  process.env.NF_EDGE,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/usr/bin/microsoft-edge',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].filter((candidate) => typeof candidate === 'string');

const keys = {
  settings: 'netherforge.settings.v1',
  highScores: 'netherforge.highscores.v1',
  savedRun: 'netherforge.savedrun.v1',
};

const stepResults = [];
let failures = 0;

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function step(name, fn) {
  try {
    await fn();
    stepResults.push(`ok - ${name}`);
    console.log(`ok - ${name}`);
  } catch (error) {
    failures += 1;
    const detail = error instanceof Error ? error.message : String(error);
    stepResults.push(`FAIL - ${name}: ${detail}`);
    console.error(`FAIL - ${name}: ${detail}`);
  }
}

function findBrowser() {
  for (const candidate of BROWSER_CANDIDATES) {
    if (existsSync(candidate)) return candidate;
  }
  throw new Error(
    'No Chromium-based browser found. Set NF_BROWSER (or NF_EDGE) to an Edge/Chrome executable.',
  );
}

let previewServer = null;
let baseUrl = process.env.NF_URL || null;
if (!baseUrl) {
  if (!existsSync('dist/index.html')) {
    console.error('smoke: dist/index.html is missing. Run "npm run build" first.');
    process.exit(1);
  }
  previewServer = await preview({
    logLevel: 'error',
    preview: { host: '127.0.0.1', port: 4173, strictPort: false },
  });
  baseUrl = previewServer.resolvedUrls?.local?.[0] ?? null;
  if (!baseUrl) {
    console.error('smoke: vite preview did not report a local URL.');
    await previewServer.close();
    process.exit(1);
  }
}

const browser = await chromium.launch({
  executablePath: findBrowser(),
  headless: process.env.NF_HEADED !== '1',
});

/** Collects console errors, uncaught exceptions, failed requests and HTTP errors. */
function monitor(page, label) {
  const issues = [];
  page.on('console', (message) => {
    if (message.type() === 'error') issues.push(`[${label}] console.error: ${message.text()}`);
  });
  page.on('pageerror', (error) => issues.push(`[${label}] pageerror: ${error.message}`));
  page.on('requestfailed', (request) => {
    issues.push(
      `[${label}] requestfailed: ${request.url()} (${request.failure()?.errorText ?? 'unknown'})`,
    );
  });
  page.on('response', (response) => {
    if (response.status() >= 400)
      issues.push(`[${label}] HTTP ${response.status()}: ${response.url()}`);
  });
  return issues;
}

/** Fake standard-mapping gamepad injected before any application code runs. */
async function installFakePad(page) {
  await page.addInitScript(() => {
    const pad = {
      id: 'Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e Product: 02fd)',
      index: 0,
      connected: true,
      mapping: 'standard',
      timestamp: 1,
      buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0, touched: false })),
      axes: [0, 0, 0, 0],
    };
    window.__nfPad = pad;
    navigator.getGamepads = () => [pad, null, null, null];
  });
}

const getStorage = (page, key) =>
  page.evaluate((storageKey) => {
    const raw = localStorage.getItem(storageKey);
    return raw === null ? null : JSON.parse(raw);
  }, key);

const waitForGame = (page) =>
  page.waitForFunction(() => document.querySelector('#screens .overlay') === null, undefined, {
    timeout: 5000,
  });

const waitForOverlay = (page, cls) =>
  page.waitForSelector(`.overlay.${cls}`, { state: 'visible', timeout: 5000 });

async function padHold(page, index, value, ms) {
  await page.evaluate(
    ([buttonIndex, buttonValue]) => {
      const button = window.__nfPad.buttons[buttonIndex];
      button.pressed = buttonValue > 0.5;
      button.value = buttonValue;
    },
    [index, value],
  );
  await page.waitForTimeout(ms);
  await page.evaluate((buttonIndex) => {
    const button = window.__nfPad.buttons[buttonIndex];
    button.pressed = false;
    button.value = 0;
  }, index);
  await page.waitForTimeout(140);
}

try {
  // ------------------------------------------------------------- desktop flow
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  const issues = monitor(page, 'desktop');
  await installFakePad(page);

  await step('menu renders with a visible cabinet canvas', async () => {
    await page.goto(baseUrl, { waitUntil: 'load' });
    await waitForOverlay(page, 'overlay-menu');
    await page.waitForTimeout(250);
    const info = await page.evaluate(() => {
      const canvas = document.querySelector('#game-canvas');
      const rect = canvas?.getBoundingClientRect();
      const start = document.querySelector('.overlay-menu [data-autofocus]');
      return {
        logo: document.querySelector('.overlay-menu .logo')?.textContent ?? '',
        tagline: document.querySelector('.overlay-menu .tagline')?.textContent ?? '',
        start: start?.textContent?.trim() ?? '',
        focus: document.activeElement?.textContent?.trim() ?? '',
        canvas: rect ? { width: rect.width, height: rect.height } : null,
      };
    });
    assert(info.logo.includes('NETHER') && info.logo.includes('FORGE'), 'logo text missing');
    assert(info.tagline.includes('HOLLOW STAR'), 'tagline missing');
    assert(info.start === 'START RITE', 'START RITE button missing');
    assert(info.focus === 'START RITE', 'START RITE is not focused on load');
    assert(
      info.canvas && info.canvas.width >= 300 && info.canvas.height >= 500,
      'canvas is too small',
    );
  });

  await step('Enter starts the game and Space charges + launches a ball', async () => {
    await page.keyboard.press('Enter');
    await waitForGame(page);
    await page.keyboard.down('Space');
    await page.waitForTimeout(700);
    await page.keyboard.up('Space');
    await page.waitForTimeout(1300);
    const run = await getStorage(page, keys.savedRun);
    assert(run && run.version === 1, 'saved run was not written after launch');
    assert(run.ballsLeft === 3, 'launch should not consume a ball');
    assert(run.score >= 0 && Number.isFinite(run.score), 'saved run score is invalid');
  });

  await step('flippers and nudges are accepted without errors', async () => {
    for (const code of ['ArrowLeft', 'ArrowRight', 'KeyA', 'KeyD']) {
      await page.keyboard.down(code);
      await page.waitForTimeout(90);
      await page.keyboard.up(code);
    }
    await page.keyboard.press('KeyZ');
    await page.waitForTimeout(60);
    await page.keyboard.press('KeyX');
    await page.waitForTimeout(350);
  });

  await step('P pauses, Esc resumes and the suspended run is persisted', async () => {
    await page.keyboard.press('KeyP');
    await waitForOverlay(page, 'overlay-pause');
    const title = (await page.locator('.overlay-pause .screen-title').textContent())?.trim();
    assert(title === 'PAUSED', `unexpected pause title: ${title}`);
    const run = await getStorage(page, keys.savedRun);
    assert(run && run.ballsLeft === 3, 'paused run was not saved');
    await page.keyboard.press('Escape');
    await waitForGame(page);
  });

  await step('settings tabs render and a keyboard binding can be remapped', async () => {
    await page.keyboard.press('KeyP');
    await waitForOverlay(page, 'overlay-pause');
    await page
      .locator('.overlay-pause')
      .getByRole('button', { name: 'SETTINGS', exact: true })
      .click();
    await waitForOverlay(page, 'overlay-settings');
    for (const tab of ['audio', 'video', 'access', 'keys']) {
      await page.click(`#settings-tab-${tab}`);
      await page.waitForTimeout(70);
      const activeInfo = await page.evaluate((tabId) => {
        const el = document.getElementById(tabId);
        return {
          selected: el !== null && el.hasAttribute('aria-selected'),
          active: el?.classList.contains('is-active') ?? false,
        };
      }, `settings-tab-${tab}`);
      assert(activeInfo.selected && activeInfo.active, `${tab} tab did not activate`);
      assert((await page.locator('.settings-panel').count()) === 1, `${tab} panel missing`);
    }
    const launchRow = page
      .locator('.bind-list .bind-row')
      .filter({ hasText: 'Launch Plunger' })
      .first();
    await launchRow.locator('.bind-key').first().click();
    await page.waitForSelector('.capture-bar:not(.hidden)');
    await page.keyboard.press('KeyL');
    await page.waitForFunction(() =>
      document
        .querySelector('.settings-message')
        ?.textContent?.includes('Bound Launch Plunger to L'),
    );
    const settings = await getStorage(page, keys.settings);
    assert(settings?.keyboard?.launch?.includes('KeyL'), 'keyboard launch binding was not saved');
    assert(!settings.keyboard.launch.includes('Space'), 'old Space binding was not moved');
  });

  await step('controller remap, live test monitor and conflict rejection work', async () => {
    await page.click('#settings-tab-controller');
    await page.waitForFunction(
      () =>
        document.querySelector('.pad-name')?.textContent?.includes('Connected: Xbox Controller'),
      undefined,
      { timeout: 4000 },
    );

    // Push triggers and stick to check the live monitor.
    await page.evaluate(() => {
      const pad = window.__nfPad;
      pad.buttons[6].pressed = true;
      pad.buttons[6].value = 0.8;
      pad.buttons[7].pressed = false;
      pad.buttons[7].value = 0.45;
      pad.axes[0] = 0.7;
      pad.axes[1] = -0.6;
    });
    await page.waitForTimeout(250);
    const monitor = await page.evaluate(() => ({
      lt: parseFloat(document.querySelector('.pad-fill-lt')?.style.width ?? '0'),
      ltText: document.querySelector('.pad-meter')?.textContent ?? '',
      lx: parseFloat(document.querySelector('.pad-fill-lx')?.style.width ?? '0'),
      ly: parseFloat(document.querySelector('.pad-fill-ly')?.style.width ?? '0'),
    }));
    assert(monitor.lt > 50, `LT monitor did not respond (${monitor.lt})`);
    assert(monitor.lx > 40 && monitor.ly > 30, 'stick monitor did not respond');
    await page.evaluate(() => {
      const pad = window.__nfPad;
      pad.buttons[6].pressed = false;
      pad.buttons[6].value = 0;
      pad.buttons[7].value = 0;
      pad.axes[0] = 0;
      pad.axes[1] = 0;
    });
    await page.waitForTimeout(200);

    // Remap controller Launch Plunger from A to X.
    const launchRow = page
      .locator('.bind-list-pad .bind-row')
      .filter({ hasText: 'Launch Plunger' })
      .first();
    await launchRow.locator('.bind-key').first().click();
    await page.waitForSelector('.capture-bar:not(.hidden)');
    await padHold(page, 2, 1, 100);
    await page.waitForFunction(() =>
      document
        .querySelector('.settings-message')
        ?.textContent?.includes('Bound Launch Plunger to X'),
    );
    let settings = await getStorage(page, keys.settings);
    assert(settings?.controller?.launch === 2, 'controller launch binding did not move to X');

    // X is now taken, so binding Right Flipper to X must be rejected.
    const rightRow = page
      .locator('.bind-list-pad .bind-row')
      .filter({ hasText: 'Right Flipper' })
      .first();
    await rightRow.locator('.bind-key').first().click();
    await page.waitForSelector('.capture-bar:not(.hidden)');
    await padHold(page, 2, 1, 100);
    await page.waitForFunction(() =>
      document
        .querySelector('.settings-message')
        ?.textContent?.includes('X already controls Launch Plunger'),
    );
    settings = await getStorage(page, keys.settings);
    assert(settings.controller.rightFlipper === 7, 'conflicting binding changed Right Flipper');
    assert(
      await page.locator('.capture-bar').evaluate((el) => el.classList.contains('hidden')),
      'capture bar stayed open after conflict',
    );
  });

  await step('back to pause, main menu, and reload restores settings + saved run', async () => {
    await page.locator('.btn-done').click();
    await waitForOverlay(page, 'overlay-pause');
    await page
      .locator('.overlay-pause')
      .getByRole('button', { name: 'MAIN MENU', exact: true })
      .click();
    await waitForOverlay(page, 'overlay-menu');
    assert(await page.locator('.btn-continue').isVisible(), 'CONTINUE RITE button missing');

    await page.reload({ waitUntil: 'load' });
    await waitForOverlay(page, 'overlay-menu');
    assert(await page.locator('.btn-continue').isVisible(), 'continue option lost after reload');
    const settings = await getStorage(page, keys.settings);
    assert(settings?.keyboard?.launch?.includes('KeyL'), 'keyboard remap lost after reload');
    assert(settings?.controller?.launch === 2, 'controller remap lost after reload');
    const run = await getStorage(page, keys.savedRun);
    assert(run && run.ballsLeft === 3, 'saved run lost after reload');

    await page.locator('.btn-continue').click();
    await waitForGame(page);
  });

  await step(
    'remapped KeyL launch scores, tilt loses every ball and reaches game over',
    async () => {
      await page.waitForTimeout(200);
      // 0.65 / 1.05 ~= 620 ms + frame latency lands inside the gold skill-shot window.
      await page.keyboard.down('KeyL');
      await page.waitForTimeout(670);
      await page.keyboard.up('KeyL');
      await page.waitForTimeout(2800);

      await page.keyboard.press('KeyP');
      await waitForOverlay(page, 'overlay-pause');
      const scoredRun = await getStorage(page, keys.savedRun);
      assert(
        scoredRun && scoredRun.score > 0,
        `expected a scoring launch, got ${scoredRun?.score}`,
      );
      await page.keyboard.press('Escape');
      await waitForGame(page);

      // Four nudges inside the cooldown window tilt the table; tilt drains bypass ball save.
      const tiltCombo = ['KeyX', 'KeyZ', 'KeyX', 'ArrowDown'];
      for (let ball = 0; ball < 4; ball += 1) {
        if (await page.locator('.overlay-gameover').count()) break;
        for (const key of tiltCombo) {
          await page.keyboard.press(key);
          await page.waitForTimeout(280);
        }
        await page.waitForTimeout(1350);
      }
      await waitForOverlay(page, 'overlay-gameover');
    },
  );

  await step('game over clears the saved run and saves a high score', async () => {
    const finals = await page.evaluate(() => {
      const rawRun = localStorage.getItem('netherforge.savedrun.v1');
      return {
        title: document.querySelector('.overlay-gameover .go-title')?.textContent?.trim() ?? '',
        score: document.querySelector('.overlay-gameover .go-score')?.textContent?.trim() ?? '',
        savedRunCleared: rawRun === null || rawRun === 'null',
        hasForm: Boolean(document.querySelector('#initials-input')),
      };
    });
    assert(finals.title === 'GAME OVER', 'GAME OVER title missing');
    assert(finals.savedRunCleared, 'saved run should be cleared on game over');
    assert(finals.hasForm, 'qualifying score did not show the initials form');
    assert(finals.score !== '0', 'final score should be positive');

    await page.fill('#initials-input', 'Smoke Ace');
    await page.locator('.btn-carve').click();
    await page.waitForFunction(() => {
      const saved = document.querySelector('.go-saved');
      return saved !== null && !saved.classList.contains('hidden');
    });
    const confirmation = (await page.locator('.go-saved').textContent()) ?? '';
    assert(
      confirmation.includes('SMOKE ACE') && confirmation.includes('#1'),
      'rank confirmation missing',
    );
    const scores = await getStorage(page, keys.highScores);
    assert(Array.isArray(scores) && scores.length === 1, 'high score was not persisted');
    assert(scores[0].name === 'SMOKE ACE' && scores[0].score > 0, 'stored high score is wrong');
    const tableText = (await page.locator('.overlay-gameover .go-table').textContent()) ?? '';
    assert(tableText.includes('SMOKE ACE'), 'game-over table does not list the new score');
  });

  await step('high score survives a return to the menu and opens from HIGH SCORES', async () => {
    await page
      .locator('.overlay-gameover .go-actions')
      .getByRole('button', { name: 'MAIN MENU', exact: true })
      .click();
    await waitForOverlay(page, 'overlay-menu');
    assert((await page.locator('.btn-continue').count()) === 0, 'continue offered after game over');
    await page
      .locator('.overlay-menu')
      .getByRole('button', { name: 'HIGH SCORES', exact: true })
      .click();
    await page.waitForSelector('.score-table');
    const text = (await page.locator('.score-table').textContent()) ?? '';
    assert(
      text.includes('SMOKE ACE') && text.includes('#'),
      'high score table is missing the entry',
    );
    await page.locator('.overlay-page .overlay-actions button').click();
    await waitForOverlay(page, 'overlay-menu');
  });

  await step(
    'desktop session produced no console errors, page errors or failed requests',
    async () => {
      assert(issues.length === 0, issues.join(' | '));
    },
  );

  await context.close();

  // -------------------------------------------------------------- mobile flow
  const mobileContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    hasTouch: true,
    isMobile: true,
  });
  const mobile = await mobileContext.newPage();
  const mobileIssues = monitor(mobile, 'mobile');

  await step('mobile menu and game fit a 390px viewport without horizontal scroll', async () => {
    await mobile.goto(baseUrl, { waitUntil: 'load' });
    await waitForOverlay(mobile, 'overlay-menu');
    await mobile.waitForTimeout(300);
    const menu = await mobile.evaluate(() => {
      const rect = document.querySelector('#game-canvas')?.getBoundingClientRect();
      const compact = document.querySelector('.compact-top');
      return {
        overflow: document.documentElement.scrollWidth - window.innerWidth,
        canvas: rect ? { width: rect.width, height: rect.height } : null,
        compactDisplay: compact ? getComputedStyle(compact).display : 'missing',
      };
    });
    assert(menu.overflow <= 1, `menu overflows horizontally by ${menu.overflow}px`);
    assert(
      menu.canvas && menu.canvas.width > 250 && menu.canvas.height > 400,
      'mobile canvas too small',
    );
    assert(
      menu.compactDisplay !== 'none' && menu.compactDisplay !== 'missing',
      'compact HUD not shown',
    );

    await mobile.locator('.overlay-menu .btn-primary').first().tap();
    await waitForGame(mobile);
    await mobile.waitForTimeout(350);
    const inGame = await mobile.evaluate(() => ({
      overflow: document.documentElement.scrollWidth - window.innerWidth,
      activeOverlay: document.querySelector('#screens .overlay') !== null,
    }));
    assert(inGame.overflow <= 1, `game overflows horizontally by ${inGame.overflow}px`);
    assert(!inGame.activeOverlay, 'overlay still visible after tapping start');
  });

  await step('mobile pause + settings remain usable without overflow', async () => {
    await mobile.keyboard.press('KeyP');
    await waitForOverlay(mobile, 'overlay-pause');
    await mobile
      .locator('.overlay-pause')
      .getByRole('button', { name: 'SETTINGS', exact: true })
      .tap();
    await waitForOverlay(mobile, 'overlay-settings');
    await mobile.tap('#settings-tab-controller');
    await mobile.waitForTimeout(150);
    assert((await mobile.locator('.pad-name').count()) === 1, 'controller panel missing on mobile');
    const overflow = await mobile.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    assert(overflow <= 1, `settings overflow horizontally by ${overflow}px`);
  });

  await step(
    'mobile session produced no console errors, page errors or failed requests',
    async () => {
      assert(mobileIssues.length === 0, mobileIssues.join(' | '));
    },
  );

  await mobileContext.close();

  // ------------------------------------------------------------ layout matrix
  await step('menu layout fits rails, logo and viewport at key sizes', async () => {
    const sizes = [
      [1440, 900],
      [1280, 720],
      [1240, 1200],
      [1000, 700],
      [820, 1180],
      [390, 844],
    ];
    for (const [width, height] of sizes) {
      const layoutContext = await browser.newContext({ viewport: { width, height } });
      const layoutPage = await layoutContext.newPage();
      const layoutIssues = monitor(layoutPage, `layout ${width}x${height}`);
      await layoutPage.goto(baseUrl, { waitUntil: 'load' });
      await waitForOverlay(layoutPage, 'overlay-menu');
      await layoutPage.waitForTimeout(200);
      const metrics = await layoutPage.evaluate(() => {
        const visible = (el) => {
          if (!el) return false;
          const cs = getComputedStyle(el);
          const r = el.getBoundingClientRect();
          return cs.display !== 'none' && cs.visibility !== 'hidden' && r.width > 0 && r.height > 0;
        };
        const stage = document.querySelector('.stage');
        const stageRect = stage?.getBoundingClientRect();
        const card = document.querySelector('.overlay-menu .overlay-card');
        const logo = document.querySelector('.overlay-menu .logo');
        const range = document.createRange();
        if (logo) range.selectNodeContents(logo);
        const cardStyle = card ? getComputedStyle(card) : null;
        const contentWidth =
          card && cardStyle
            ? card.clientWidth -
              parseFloat(cardStyle.paddingLeft) -
              parseFloat(cardStyle.paddingRight)
            : 0;
        const rails = [...document.querySelectorAll('.rail')].filter(visible).map((rail) => ({
          name: rail.className,
          overflowX: rail.scrollWidth - rail.clientWidth,
        }));
        const clipped =
          card && stageRect
            ? [...card.querySelectorAll('*')].filter(visible).filter((el) => {
                const r = el.getBoundingClientRect();
                return r.left < stageRect.left - 0.5 || r.right > stageRect.right + 0.5;
              }).length
            : 0;
        return {
          overflowX: document.documentElement.scrollWidth - window.innerWidth,
          rails,
          clipped,
          logoFits: logo ? range.getBoundingClientRect().width <= contentWidth + 0.5 : false,
          canvasWidth: document.querySelector('#game-canvas')?.getBoundingClientRect().width ?? 0,
        };
      });
      await layoutContext.close();
      const badRail = metrics.rails.find((rail) => rail.overflowX > 1);
      assert(
        metrics.overflowX <= 1,
        `${width}x${height}: page overflows horizontally by ${metrics.overflowX}px`,
      );
      assert(
        !badRail,
        `${width}x${height}: ${badRail?.name ?? 'rail'} overflows by ${badRail?.overflowX}px`,
      );
      assert(
        metrics.clipped === 0,
        `${width}x${height}: ${metrics.clipped} menu element(s) are clipped`,
      );
      assert(metrics.logoFits, `${width}x${height}: logo does not fit inside the menu card`);
      assert(
        metrics.canvasWidth >= 250,
        `${width}x${height}: canvas is too narrow (${metrics.canvasWidth}px)`,
      );
      assert(layoutIssues.length === 0, layoutIssues.join(' | '));
    }
  });

  // ---------------------------------------------------------- file:// launch
  await step('standalone dist/index.html opens and plays directly from disk', async () => {
    const fileUrl = pathToFileURL(resolve('dist/index.html')).href;
    const fileContext = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const filePage = await fileContext.newPage();
    const fileIssues = monitor(filePage, 'file');
    await filePage.goto(fileUrl, { waitUntil: 'load' });
    await waitForOverlay(filePage, 'overlay-menu');
    const csp = await filePage.evaluate(
      () =>
        document
          .querySelector('meta[http-equiv="Content-Security-Policy"]')
          ?.getAttribute('content') ?? '',
    );
    assert(csp.includes("'sha256-"), 'single-file build is missing its CSP script hash');
    await filePage.locator('.overlay-menu .btn-primary').first().click();
    await waitForGame(filePage);
    await filePage.keyboard.down('Space');
    await filePage.waitForTimeout(650);
    await filePage.keyboard.up('Space');
    await filePage.waitForTimeout(1500);
    const result = await filePage.evaluate(() => {
      const canvas = document.querySelector('#game-canvas');
      const ctx = canvas?.getContext('2d');
      let lit = 0;
      if (canvas && ctx) {
        const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        for (let i = 0; i < pixels.length; i += 4 * 97) {
          if ((pixels[i] ?? 0) + (pixels[i + 1] ?? 0) + (pixels[i + 2] ?? 0) > 60) lit += 1;
        }
      }
      const rawRun = localStorage.getItem('netherforge.savedrun.v1');
      return {
        overlayGone: document.querySelector('#screens .overlay') === null,
        fallbackGone: document.querySelector('.boot-fallback') === null,
        lit,
        savedRun: rawRun !== null && rawRun !== 'null',
      };
    });
    await fileContext.close();
    assert(result.overlayGone, 'game did not start from file://');
    assert(result.fallbackGone, 'loading fallback was not cleared');
    assert(result.lit > 200, `playfield canvas looks blank (${result.lit} lit samples)`);
    assert(result.savedRun, 'standalone build could not persist progress');
    assert(fileIssues.length === 0, fileIssues.join(' | '));
  });

  await step('repository-root index.html forwards to the built game over file://', async () => {
    const rootFileUrl = pathToFileURL(resolve('index.html')).href;
    const rootContext = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const rootPage = await rootContext.newPage();
    const rootIssues = monitor(rootPage, 'root-file');
    await rootPage.goto(rootFileUrl, { waitUntil: 'load' });
    await rootPage.waitForFunction(
      () => window.location.pathname.endsWith('/dist/index.html'),
      undefined,
      {
        timeout: 5000,
      },
    );
    await waitForOverlay(rootPage, 'overlay-menu');
    const info = await rootPage.evaluate(() => ({
      overlay: document.querySelector('.overlay')?.className ?? null,
      fallback: document.querySelector('.boot-fallback') !== null,
      csp:
        document
          .querySelector('meta[http-equiv="Content-Security-Policy"]')
          ?.getAttribute('content') ?? '',
    }));
    await rootContext.close();
    assert(info.overlay?.includes('overlay-menu'), 'root file:// entry did not reach the menu');
    assert(!info.fallback, 'root file:// redirect left the loading fallback visible');
    assert(info.csp.includes("'sha256-"), 'redirected page is missing the build CSP hash');
    assert(rootIssues.length === 0, rootIssues.join(' | '));
  });
} catch (error) {
  failures += 1;
  console.error(
    `smoke error: ${error instanceof Error ? (error.stack ?? error.message) : String(error)}`,
  );
} finally {
  await browser.close();
  if (previewServer) await previewServer.close();
}

console.log('');
console.log(`smoke: ${stepResults.length - failures}/${stepResults.length} steps passed`);
if (failures > 0) {
  console.error(`smoke: ${failures} step(s) failed`);
  process.exit(1);
}
console.log(`smoke: all checks passed against ${baseUrl}`);
