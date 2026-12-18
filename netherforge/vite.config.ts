import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

/**
 * Inlines the production JS entry and CSS bundle into `dist/index.html`.
 *
 * The result is one self-contained HTML file: it works when served over HTTP
 * from any path, and also when opened directly from disk (`file://`), where
 * browsers refuse to load external ES modules and stylesheets because of
 * CORS. A SHA-256 hash for the inline module script is added to the CSP meta
 * tag so no `'unsafe-inline'` concession is needed for scripts.
 */
function singleFileBuild(): Plugin {
  let outDir = '';
  return {
    name: 'netherforge-single-file',
    apply: 'build',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      const htmlPath = join(outDir, 'index.html');
      if (!existsSync(htmlPath)) {
        throw new Error(`single-file build: ${htmlPath} was not generated`);
      }

      const scriptTag =
        /<script type="module" crossorigin src="\.\/(assets\/[^"]+\.js)"><\/script>/;
      const styleTag = /<link rel="stylesheet" crossorigin href="\.\/(assets\/[^"]+\.css)">/;
      let html = readFileSync(htmlPath, 'utf8');
      const scriptMatch = scriptTag.exec(html);
      const styleMatch = styleTag.exec(html);
      const scriptRel = scriptMatch?.[1];
      const styleRel = styleMatch?.[1];
      if (!scriptMatch || !styleMatch || !scriptRel || !styleRel) {
        throw new Error('single-file build: could not find the Vite entry script/style tags');
      }

      const assetsDir = join(outDir, 'assets');
      const expected = new Set([
        scriptRel.replace(/^assets\//, ''),
        styleRel.replace(/^assets\//, ''),
      ]);
      const extras = readdirSync(assetsDir).filter((file) => !expected.has(file));
      if (extras.length > 0) {
        throw new Error(
          `single-file build: extra assets must be inlined or removed first (${extras.join(', ')})`,
        );
      }

      // A literal `</script` would close the inline element early; `<\/script`
      // is equivalent inside JS strings, templates and regular expressions.
      const scriptSource = readFileSync(join(outDir, scriptRel), 'utf8').replace(
        /<\/script/gi,
        '<\\/script',
      );
      const styleSource = readFileSync(join(outDir, styleRel), 'utf8');
      if (/<\/style/i.test(styleSource)) {
        throw new Error(
          'single-file build: CSS contains a closing style tag and cannot be inlined',
        );
      }

      // Strip the dev-only file:// redirect (and its CSP hash) so the built
      // file never forwards anywhere, even if it is copied or renamed.
      const redirectTag = /[ \t]*<script\s+id="dev-file-redirect"\s*>([\s\S]*?)<\/script>\r?\n?/;
      const redirectMatch = redirectTag.exec(html);
      const redirectSource = redirectMatch?.[1];
      if (!redirectMatch || redirectSource === undefined) {
        throw new Error('single-file build: could not find the dev file:// redirect script');
      }
      const redirectToken = `'sha256-${createHash('sha256').update(redirectSource).digest('base64')}'`;
      if (!html.includes(` ${redirectToken}`)) {
        throw new Error(
          'single-file build: the CSP hash for the dev file:// redirect script in index.html is stale',
        );
      }
      html = html.replace(` ${redirectToken}`, '');
      html = html.replace(redirectMatch[0], '');

      const cspMarker = "script-src 'self'";
      if (!html.includes(cspMarker)) {
        throw new Error(`single-file build: expected ${cspMarker} in the CSP meta tag`);
      }
      const hash = createHash('sha256').update(scriptSource).digest('base64');
      html = html.replace(cspMarker, `${cspMarker} 'sha256-${hash}'`);
      html = html.replace(scriptMatch[0], () => `<script type="module">${scriptSource}</script>`);
      html = html.replace(styleMatch[0], () => `<style>${styleSource}</style>`);

      if (html.includes('./assets/')) {
        throw new Error('single-file build: index.html still references external assets');
      }

      writeFileSync(htmlPath, html, 'utf8');
      rmSync(assetsDir, { recursive: true, force: true });
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [singleFileBuild()],
  server: {
    port: 5173,
    strictPort: false,
  },
  preview: {
    port: 4173,
  },
  build: {
    target: 'es2022',
    sourcemap: false,
    cssMinify: true,
    reportCompressedSize: true,
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    coverage: {
      reporter: ['text', 'html'],
      include: ['src/**/*.ts'],
    },
  },
});
