import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';

const root = new URL('../', import.meta.url);
const read = (path) => fs.readFileSync(new URL(path, root));
const text = (path) => read(path).toString('utf8');
const fontDir = 'src/assets/fonts/';
const provenance = JSON.parse(text(`${fontDir}fonts.provenance.json`));
const fontsCss = text(`${fontDir}fonts.css`);
const external = /https?:\/\/|\/\/fonts\.|googleapis|gstatic/i;

function sourcesWithStyles() {
  const found = ['index.html'];
  const walk = (dir) => {
    for (const entry of fs.readdirSync(new URL(dir, root), { withFileTypes: true })) {
      const path = `${dir}${entry.name}`;
      if (entry.isDirectory()) walk(`${path}/`);
      else if (/\.(css|tsx?|html)$/.test(entry.name)) found.push(path);
    }
  };
  walk('src/');
  return found;
}

test('no page or stylesheet loads fonts from another site', () => {
  for (const path of sourcesWithStyles()) {
    assert.doesNotMatch(text(path), /fonts\.googleapis\.com|fonts\.gstatic\.com/, `${path} references Google Fonts`);
  }
  assert.match(text('src/index.css'), /@import '\.\/assets\/fonts\/fonts\.css';/);
});

test('every @font-face source is a bundled file with its recorded hash', () => {
  const urls = [...fontsCss.matchAll(/url\(([^)]+)\)/g)].map((m) => m[1]);
  assert.equal(urls.length, provenance.files.length);
  for (const url of urls) {
    assert.doesNotMatch(url, external, `${url} must be local`);
    const name = url.replace(/^\.\//, '');
    const entry = provenance.files.find((file) => file.file === name);
    assert.ok(entry, `${name} has no provenance entry`);
    const bytes = read(`${fontDir}${name}`);
    assert.equal(bytes.subarray(0, 4).toString('ascii'), 'wOF2', `${name} is not WOFF2`);
    assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'), entry.sha256, `${name} hash changed`);
  }
});

test('the same families stay available under the names the theme uses', () => {
  const tailwind = text('tailwind.config.ts');
  for (const family of ['Inter', 'Montserrat', 'Roboto Slab']) {
    assert.match(tailwind, new RegExp(`"${family}"`));
    assert.match(fontsCss, new RegExp(`font-family: '${family}';`));
    assert.match(fontsCss, new RegExp(`/\\* ${family} · latin \\*/`), `${family} needs a latin face`);
  }
  for (const block of fontsCss.split('@font-face').slice(1)) {
    assert.match(block, /font-display: swap;/);
    assert.match(block, /font-weight: 100 900;/);
  }
});

test('each family names its license, and the license text ships with the site', () => {
  const expected = { Inter: 'OFL-1.1', Montserrat: 'OFL-1.1', 'Roboto Slab': 'Apache-2.0' };
  for (const family of provenance.families) {
    assert.equal(family.license, expected[family.family]);
    assert.match(family.integrity, /^sha512-/);
    assert.match(family.tarball, /^https:\/\/registry\.npmjs\.org\/@fontsource-variable\//);
    const license = text(family.licenseFile);
    assert.match(license, family.license === 'OFL-1.1' ? /SIL Open Font License, Version 1\.1/ : /Apache License\s+Version 2\.0/);
  }
});

test('the built stylesheet, when present, carries no external font URL', (t) => {
  const assets = new URL('dist/assets/', root);
  if (!fs.existsSync(assets)) return t.skip('no build output; run npm run build first');
  const css = fs.readdirSync(assets).filter((name) => name.endsWith('.css'));
  assert.ok(css.length > 0);
  for (const name of css) {
    const body = fs.readFileSync(new URL(name, assets), 'utf8');
    assert.doesNotMatch(body, /googleapis|gstatic/, `${name} still loads Google Fonts`);
    for (const [, url] of body.matchAll(/url\(([^)]+)\)/g)) assert.doesNotMatch(url, /^["']?(https?:)?\/\//, `${name}: ${url}`);
  }
  assert.doesNotMatch(fs.readFileSync(new URL('dist/index.html', root), 'utf8'), /googleapis|gstatic/);
});
