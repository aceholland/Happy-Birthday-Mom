import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));

test('deployment output contains the HTML, every local entry asset and its module imports', async () => {
  const build = spawnSync(process.execPath, ['scripts/build.mjs'], { cwd: root, encoding: 'utf8' });
  assert.equal(build.status, 0, build.stderr || build.stdout);

  const output = path.join(root, 'dist');
  const html = await readFile(path.join(output, 'index.html'), 'utf8');
  const entryAssets = [...html.matchAll(/(?:src|href)=["'](\.\/[^"']+)["']/g)].map((match) => match[1]);
  assert.ok(entryAssets.length > 0, 'The deployed HTML must load the application assets.');
  const checked = new Set();
  async function checkAsset(filename) {
    if (checked.has(filename)) return;
    checked.add(filename);
    assert.ok((await stat(filename)).isFile(), `Missing deployment asset: ${filename}`);
    if (!filename.endsWith('.js')) return;
    const source = await readFile(filename, 'utf8');
    for (const [, specifier] of source.matchAll(/\bfrom\s+['"]([^'"]+)['"]/g)) {
      if (specifier.startsWith('.')) await checkAsset(path.resolve(path.dirname(filename), specifier));
    }
  }
  for (const asset of entryAssets) await checkAsset(path.resolve(output, asset));
  assert.ok(checked.has(path.join(output, 'src', 'main.js')), 'The app entry must be deployed.');
  assert.ok(checked.has(path.join(output, 'src', 'App.js')), 'The app modules must be deployed.');

  const config = JSON.parse(await readFile(path.join(root, 'vercel.json'), 'utf8'));
  assert.equal(path.resolve(root, config.outputDirectory), output, 'Vercel must serve the built site.');
});
