const assert = require('node:assert/strict');

// These checks run in the standalone HTML documents. Tests replace clipboard
// writes with a local recorder, including the denied-permission case.
module.exports = async function checkMotion(page, id, root, touch = false) {
  const see = (selector) => root.locator(selector).first();
  const button = see('button');
  const activate = async (node) => (touch ? node.tap() : node.click());
  const state = (selector) => see(selector).waitFor({ state: 'attached' });
  const events = () => page.evaluate(() => window.recorded);
  const center = async (el) => {
    const b = await el.boundingBox();
    return [b.x + b.width / 2, b.y + b.height / 2];
  };
  await root.evaluate((start) => {
    window.recorded = [];
    for (const name of [
      'change',
      'toggle',
      'like',
      'confirm',
      'action',
      'select',
      'detail',
      'search',
      'filter',
      'dismiss'
    ]) {
      start.addEventListener('numen:' + name, (e) => recorded.push([name, e.detail]));
    }
  });
  if (id.startsWith('icon-')) {
    assert.ok(await button.getAttribute('aria-label'));
    await activate(button);
    if (id === 'icon-copy') {
      await state('button:not([aria-busy])');
      assert.equal(await page.evaluate(() => window.testCopy), 'Numen Components');
      assert.notEqual(await root.getAttribute('data-run'), null);
      await denied(button);
    } else if ((await button.getAttribute('aria-pressed')) !== null) {
      assert.equal(await button.getAttribute('aria-pressed'), 'true');
      await activate(button);
      assert.equal(await button.getAttribute('aria-pressed'), 'false');
      assert.deepEqual(await events(), [
        ['toggle', { value: true }],
        ['toggle', { value: false }]
      ]);
    } else {
      const msg = see('[role=status]');
      await page.waitForFunction(() => !!document.querySelector('[role=status]').textContent);
      assert.ok((await msg.textContent()).length);
      await page.waitForFunction(() => !document.querySelector('[data-run]'));
    }
    return;
  }
  async function denied(key) {
    await page.evaluate(() => {
      navigator.clipboard.writeText = async () => {
        throw new Error('test denial');
      };
    });
    await activate(key);
    await page.locator('[data-error]').waitFor();
    assert.equal(await root.getAttribute('data-run'), null);
    assert.equal(await root.getAttribute('data-copied'), null);
    assert.ok((await see('[role=status]').textContent()).length);
  }
  switch (id) {
    case 'toggle-squash': {
      const toggle = see('input');
      await activate(toggle);
      assert.equal(await toggle.isChecked(), true);
      await toggle.press('Space');
      assert.equal(await toggle.isChecked(), false);
      assert.deepEqual(await events(), [
        ['toggle', { value: true }],
        ['toggle', { value: false }]
      ]);
      break;
    }
    case 'hold-delete':
      await activate(button);
      assert.deepEqual(await events(), []);
      await page.mouse.move(...(await center(button)));
      await page.mouse.down();
      await page.waitForTimeout(140);
      await page.keyboard.press('Escape');
      await page.mouse.up();
      assert.equal(await root.getAttribute('data-hold'), null);
      await button.focus();
      await page.keyboard.down('Space');
      await page.locator('[data-hold=done]').waitFor();
      await page.keyboard.up('Space');
      assert.deepEqual(await events(), [['confirm', null]]);
      break;
    case 'magnetic-layers':
      await button.focus();
      await button.press('Enter');
      await page.locator('[data-pull]').waitFor();
      assert.ok(Math.abs(await root.evaluate((r) => +r.style.getPropertyValue('--x'))) > 0);
      break;
    case 'tab-glide':
      await activate(root.locator('button').last());
      assert.equal(await see('[aria-pressed=true]').textContent(), 'Ship');
      await root.locator('button').last().press('ArrowRight');
      assert.equal(await see('[aria-pressed=true]').textContent(), 'Design');
      assert.equal((await events()).length, 2);
      break;
    case 'skeleton-handoff':
      await activate(button);
      await state('[aria-busy=true]');
      await state('[aria-busy=false]');
      assert.equal(await see('[role=status]').textContent(), 'Report ready');
      break;
    case 'button-progress':
      await activate(button);
      await page.locator('[data-stage=running]').waitFor();
      await page.waitForFunction(() => parseInt(document.querySelector('b').textContent) > 10);
      await page.locator('[data-stage=done]').waitFor();
      assert.equal(await see('b').innerText(), '100%');
      break;
    case 'origin-menu': {
      await activate(button);
      assert.equal(await see('[role=menu]').evaluate((e) => e.inert), false);
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('Enter');
      assert.deepEqual(await events(), [['action', { action: 'Duplicate' }]]);
      const end = root.locator('[aria-haspopup]').last();
      await activate(end);
      await activate(see('[role=menuitem]'));
      assert.equal((await events()).at(-1)[1].action, 'Rename');
      await activate(button);
      await page.keyboard.press('Escape');
      assert.equal(await button.getAttribute('aria-expanded'), 'false');
      break;
    }
    case 'search-rail': {
      const key = see('[aria-expanded]'),
        field = see('input');
      await activate(key);
      await field.fill('  Ambient  ');
      await field.press('Enter');
      assert.equal(await key.getAttribute('aria-expanded'), 'false');
      assert.deepEqual(await events(), [['search', { query: 'Ambient' }]]);
      await activate(key);
      await field.press('Escape');
      assert.equal((await events()).length, 1);
      break;
    }
    case 'velocity-tilt': {
      const field = see('input');
      await field.press('End');
      assert.equal(await see('output').textContent(), '100%');
      await field.press('Home');
      assert.deepEqual(await events(), [
        ['change', { value: 100 }],
        ['change', { value: 0 }]
      ]);
      if (touch) {
        await field.tap({ position: { x: 120, y: 20 } });
        assert.equal((await events()).length, 3);
      }
      break;
    }
    case 'liquid-heart':
      await activate(button);
      assert.equal(await see('b').textContent(), '249');
      assert.equal(
        await see('clipPath').evaluate((p) => p.id),
        await see('.nu-cut').evaluate((c) => c.getAttribute('clip-path').slice(5, -1))
      );
      await activate(button);
      assert.equal(await see('b').textContent(), '248');
      break;
    case 'shared-card': {
      const second = root.locator('button').last();
      await activate(second);
      assert.equal(await second.getAttribute('aria-expanded'), 'true');
      assert.equal(await button.evaluate((b) => b.inert), true);
      if (touch) await activate(second);
      else await second.press('Escape');
      assert.equal(await button.evaluate((b) => b.inert), false);
      break;
    }
    case 'elastic-inbox':
      await activate(button);
      assert.ok(parseFloat(await root.evaluate((r) => r.style.getPropertyValue('--nu-y'))) > 0);
      await page.waitForFunction(
        () => parseFloat(document.querySelector('[data-numen]').style.getPropertyValue('--nu-y')) === 0
      );
      if (!touch) {
        const [x, y] = await center(button);
        await page.mouse.move(x, y);
        await page.mouse.down();
        await page.mouse.move(x, y + 144, { steps: 5 });
        await page.waitForTimeout(50);
        const travel = parseFloat(await root.evaluate((r) => r.style.getPropertyValue('--nu-y')));
        assert.ok(travel > 10 && travel < 75);
        await page.mouse.up();
        assert.equal(await root.getAttribute('data-held'), null);
      }
      break;
    case 'list-cascade':
      await activate(root.locator('button').last());
      assert.equal(await root.locator('li:not([hidden])').count(), 3);
      await activate(button);
      assert.equal(await root.locator('li:not([hidden])').count(), 6);
      break;
    case 'chapter-scrubber':
      await activate(root.locator('button').last());
      assert.equal(await see('output').textContent(), '2:46');
      await see('input').press('ArrowLeft');
      assert.equal(await see('output').textContent(), '2:45');
      assert.deepEqual(await events(), [
        ['change', { value: 166 }],
        ['change', { value: 165 }]
      ]);
      break;
    case 'directional-tabs':
      await activate(button);
      await button.press('End');
      assert.equal(await see('[aria-selected=true]').textContent(), 'Settings');
      await activate(see('input'));
      const saved = await see('input').isChecked();
      await activate(button);
      await activate(root.locator('[role=tab]').last());
      assert.equal(await see('input').isChecked(), saved);
      await page.waitForTimeout(470);
      assert.equal(await root.locator('[role=tabpanel]:visible').count(), 1);
      break;
    case 'toast-stack': {
      if (!touch) {
        const [x, y] = await center(see('.nu-item'));
        await page.mouse.move(x, y);
        await page.mouse.down();
        await page.mouse.move(x + 6, y);
        await page.mouse.up();
        assert.equal((await events()).length, 0);
        await page.mouse.down();
        await page.mouse.move(x - 119, y, { steps: 5 });
        await page.mouse.up();
      } else await activate(button);
      assert.equal((await events()).length, 1);
      for (let i = 1; i < 3; i++) await activate(root.locator('.nu-item button').nth(i));
      await activate(see('.nu-restore'));
      assert.equal(await root.locator('[data-out]').count(), 0);
      break;
    }
    case 'accordion-reveal':
      await activate(button);
      await activate(root.locator('button').nth(1));
      assert.equal(await root.locator('[aria-expanded=true]').count(), 1);
      await activate(root.locator('button').nth(1));
      assert.equal(await root.locator('[aria-expanded=true]').count(), 0);
      break;
    case 'copy-check':
      await activate(button);
      await page.locator('[data-copied]').waitFor();
      assert.equal(await page.evaluate(() => window.testCopy), 'npm run build');
      await denied(button);
      break;
    case 'parallax-header':
      await see('section').evaluate((s) => {
        s.scrollTop = 88;
      });
      await page.waitForFunction(
        () => document.querySelector('section').style.getPropertyValue('--nu-f') === '1'
      );
      assert.ok(await see('section').evaluate((s) => s.scrollHeight > s.clientHeight));
      break;
    case 'undo-ring':
      await activate(see('li button'));
      assert.equal(await root.locator('li:visible').count(), 2);
      await activate(see('.nu-bar button'));
      assert.equal(await root.locator('li:visible').count(), 3);
      await root.evaluate((r) => {
        r.dataset.seconds = '3';
      });
      await activate(see('li button'));
      await page.waitForSelector('.nu-bar[hidden]', { state: 'attached', timeout: 5200 });
      assert.equal(await root.locator('li:visible').count(), 2);
      await activate(see('.nu-title button'));
      assert.equal(await root.locator('li:visible').count(), 3);
      break;
    default:
      throw new Error('Missing motion test for ' + id);
  }
};
