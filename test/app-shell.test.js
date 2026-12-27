import test from 'node:test';
import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';

test('le manifeste PWA référence des icônes existantes', async () => {
  const manifestUrl = new URL('../manifest.webmanifest', import.meta.url);
  const manifest = JSON.parse(await readFile(manifestUrl, 'utf8'));
  assert.equal(manifest.lang, 'fr');
  assert.equal(manifest.display, 'standalone');
  assert.equal(manifest.start_url, './');
  assert.ok(manifest.icons.length > 0);

  for (const icon of manifest.icons) {
    await access(new URL(`../${icon.src}`, import.meta.url));
  }
});

test('tous les fichiers de la coquille hors ligne existent', async () => {
  const source = await readFile(new URL('../sw.js', import.meta.url), 'utf8');
  const shellMatch = source.match(/const APP_SHELL = \[([\s\S]*?)\];/);
  assert.ok(shellMatch);
  const paths = [...shellMatch[1].matchAll(/'([^']+)'/g)].map((match) => match[1]);
  assert.ok(paths.length >= 7);

  for (const path of paths) {
    await access(new URL(`../${path}`, import.meta.url));
  }
});

test('la page est mobile-first et charge le point d’entrée local', async () => {
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /<html lang="fr">/);
  assert.match(html, /name="viewport"/);
  assert.match(html, /src="\.\/src\/app\.js"/);
  assert.match(html, /href="\.\/manifest\.webmanifest"/);
});
