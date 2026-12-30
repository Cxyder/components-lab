import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { components } from '../src/index.mjs';
import { build } from '../scripts/build.mjs';

test('The catalogue has 36 buttons, six selectors and unique stable identifiers', () => {
  assert.equal(components.filter((c) => c.kind === 'button').length, 36);
  assert.equal(components.filter((c) => c.kind === 'input').length, 6);
  assert.equal(new Set(components.map((c) => c.id)).size, 42);
  for (const item of components) {
    assert.ok(item.name && item.tip && item.group);
    assert.ok(item.html.includes(item.scope.slice(1, -1)));
    assert.ok(item.css.includes('prefers-reduced-motion'));
    assert.doesNotMatch(item.css, /\bNU_|@import|url\(/i);
    assert.doesNotMatch(item.mount, /\b(fetch|eval|import|XMLHttpRequest)\s*\(/);
    assert.doesNotMatch(item.html, /<(iframe|link|script)|\bon\w+\s*=|https?:/i);
    for (const a of item.html.matchAll(/<button[^>]*>/g)) assert.match(a[0], /type="button"/);
  }
});

test('Published code and downloaded examples use identical markup, styles and behaviour', async () => {
  assert.equal(await build(), components.length);
  const { collection, scriptFor, parts, fileFor, license } = await import('../dist/collection.mjs');
  const notice = (await readFile(new URL('../LICENSE', import.meta.url), 'utf8')).trim();
  assert.equal(license, notice);
  assert.match(notice, /^MIT License\n\nCopyright \(c\) 2026 Tommaso Marrocco\n/);
  for (const item of collection) {
    const text = await readFile(new URL('../dist/' + item.id + '.html', import.meta.url), 'utf8');
    assert.equal(text, fileFor(item), item.id);
    const { Tutto, HTML, CSS, JS } = parts(item);
    assert.ok(HTML.startsWith(item.html) && CSS.startsWith(item.css) && JS.startsWith(scriptFor(item)));
    for (const fragment of [Tutto, HTML, CSS, JS, text]) {
      assert.equal(fragment.split(notice).length, 2, item.id + ' must contain one complete MIT notice');
    }
    for (const fragment of [HTML, Tutto]) assert.ok(fragment.endsWith('<!--\n' + notice + '\n-->'));
    for (const fragment of [CSS, JS]) assert.ok(fragment.endsWith('/*!\n' + notice + '\n*/'));
    assert.ok(text.includes(item.html));
    assert.ok(text.includes(item.css));
    assert.ok(text.includes(scriptFor(item)), item.id);
    assert.equal(typeof item.mount, 'function');
  }
});

test('The installable skill includes the exact downloadable file for each control', async () => {
  const { readdir } = await import('node:fs/promises');
  const { indexFor } = await import('../scripts/sync-skill.mjs');
  const { collection, fileFor, license } = await import('../dist/collection.mjs');
  const home = new URL('../skills/numen-components/', import.meta.url);
  const local = (path) => readFile(new URL(path, home), 'utf8');
  assert.match(await local('SKILL.md'), /^---\r?\nname: numen-components\r?\ndescription: /);
  assert.match(await local('agents/openai.yaml'), /\$numen-components/);
  assert.equal((await local('LICENSE')).trim(), license);
  for (const name of ['SKILL.md', 'references/catalog.md', 'references/integration.md']) {
    const text = await local(name);
    assert.doesNotMatch(text, /\bTODO\b/);
    for (const [, url] of text.matchAll(/\]\(([^)]+)\)/g)) {
      const dest = new URL(url, new URL(name, home));
      assert.ok(dest.href.startsWith(home.href));
      assert.ok((await readFile(dest)).length > 0);
    }
  }
  assert.equal(
    await local('references/catalog.md'),
    indexFor(collection),
    'Update skill index with npm run sync:skill'
  );
  const inventory = await readdir(new URL('assets/components/', home));
  assert.deepEqual(inventory.sort(), collection.map((item) => item.id + '.html').sort());
  for (const item of collection) {
    assert.equal(
      await local('assets/components/' + item.id + '.html'),
      fileFor(item),
      'Update ' + item.id + ' with npm run sync:skill'
    );
    for (const k of item.parameters || []) {
      const suffix = k.unit === '%' ? '' : k.unit;
      if (k.attribute) {
        assert.ok(item.html.includes('data-' + k.key + '="' + k.value + '"'), item.id);
        assert.ok(item.mount.toString().includes('dataset.' + k.key), item.id + ' must use ' + k.key);
      } else {
        assert.ok(item.css.includes('--nu-' + k.key + ': ' + k.value + suffix + ';'), item.id);
        assert.ok(
          (item.css + item.mount).includes('var(--nu-' + k.key + ')'),
          item.id + ' must use ' + k.key
        );
      }
    }
  }
});
