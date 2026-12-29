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
  const { collection, scriptFor } = await import('../dist/collection.mjs');
  for (const item of collection) {
    const text = await readFile(new URL('../dist/' + item.id + '.html', import.meta.url), 'utf8');
    assert.ok(text.includes(item.html));
    assert.ok(text.includes(item.css));
    assert.ok(text.includes(scriptFor(item)), item.id);
    assert.equal(typeof item.mount, 'function');
  }
});
