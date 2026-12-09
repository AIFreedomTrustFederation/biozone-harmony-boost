import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = (path) => fs.readFileSync(new URL(`../${path}`, import.meta.url));
const text = (path) => read(path).toString('utf8');
const manifest = JSON.parse(text('public/manifest.webmanifest'));

function pngSize(path) {
  const bytes = read(path);
  assert.equal(bytes.subarray(1, 4).toString('ascii'), 'PNG', `${path} must be a PNG`);
  return [bytes.readUInt32BE(16), bytes.readUInt32BE(20)];
}

test('manifest has what browsers require to install the app', () => {
  assert.equal(manifest.short_name, 'Biozoe');
  assert.ok(manifest.name.includes('Biozoe'));
  assert.equal(manifest.display, 'standalone');
  assert.match(manifest.theme_color, /^#[0-9A-Fa-f]{6}$/);
  assert.match(manifest.background_color, /^#[0-9A-Fa-f]{6}$/);
  assert.ok(manifest.id, 'a stable app id keeps installs recognisable across releases');
});

test('manifest URLs are relative, so the app works at its current and its permanent address', () => {
  assert.equal(manifest.start_url, './');
  assert.equal(manifest.scope, './');
  for (const icon of manifest.icons) assert.ok(!icon.src.startsWith('/'), `${icon.src} must be relative`);
  for (const shortcut of manifest.shortcuts) assert.ok(shortcut.url.startsWith('./'), `${shortcut.url} must be relative`);
});

test('every manifest icon exists at its declared size, including maskable 192 and 512', () => {
  const needed = new Set(['any:192x192', 'any:512x512', 'maskable:192x192', 'maskable:512x512']);
  for (const icon of manifest.icons) {
    assert.ok(fs.existsSync(new URL(`../public/${icon.src}`, import.meta.url)), `${icon.src} is missing`);
    if (icon.type === 'image/png') {
      const [w, h] = pngSize(`public/${icon.src}`);
      assert.equal(`${w}x${h}`, icon.sizes, `${icon.src} is ${w}x${h}`);
      needed.delete(`${icon.purpose}:${icon.sizes}`);
    }
  }
  assert.deepEqual([...needed], [], 'required icon sizes are missing');
});

test('shortcuts point at routes the app actually serves', () => {
  const app = text('src/App.tsx');
  const routes = text('src/features/mysterion/routes.ts');
  for (const shortcut of manifest.shortcuts) {
    const route = shortcut.url.slice(1);
    const served = app.includes(`path="${route}"`) || routes.includes(`"${route}"`);
    assert.ok(served, `${route} is not an app route`);
  }
});

test('coin shortcuts say they are concept previews, never live money', () => {
  for (const shortcut of manifest.shortcuts) {
    if (/coin|wallet|treasury|token/i.test(shortcut.name)) assert.match(shortcut.name, /preview|concept/i);
  }
  assert.match(manifest.description, /not live money/);
});

test('page head links the icons and theme colour', () => {
  const html = text('index.html');
  assert.match(html, /<meta name="theme-color" content="#[0-9A-Fa-f]{6}"/);
  assert.match(html, /rel="apple-touch-icon" href="\/icons\/apple-touch-icon\.png"/);
  assert.deepEqual(pngSize('public/icons/apple-touch-icon.png'), [180, 180]);
});

test('service worker carries a build token and only handles this app\'s own GET requests', () => {
  const sw = text('public/sw.js');
  assert.ok(sw.includes('"__BIOZOE_BUILD__"'), 'the build stamps this token so installed copies see updates');
  assert.match(sw, /request\.method !== "GET"\) return/);
  assert.match(sw, /url\.origin !== SCOPE\.origin/);
  assert.match(sw, /request\.mode === "navigate"/);
  assert.doesNotMatch(sw, /skipWaiting\(\);\s*\}\);\s*\n\s*self\.addEventListener\("activate"/, 'updates wait for the person to choose Reload');
  assert.doesNotMatch(sw, /https?:\/\//, 'no outside addresses in the service worker');
});

test('installing is switched on only at the permanent address (and locally)', async () => {
  const source = text('src/pwa/config.ts');
  assert.match(source, /CANONICAL_HOST = "biozoe\.aifreedomtrust\.com"/);
  assert.doesNotMatch(source, /github\.io/);
});
