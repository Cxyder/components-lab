// Load each exported file into a fresh, isolated document. There is no
// dependency on the showcase website. Copy never touches the OS clipboard.
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const pw = require('playwright');

async function run(engine, items) {
  const browser = await pw[engine].launch();
  const page = await browser.newPage({ viewport: { width: 360, height: 640 } });
  const errors = [],
    requests = [];
  let id;
  page.setDefaultTimeout(4100);
  page.on('pageerror', (err) => errors.push(id + ' ' + err.message));
  page.on('request', (req) => {
    if (!req.url().startsWith('file:')) requests.push(req.url());
  });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (text) => {
          window.testCopy = text;
        }
      }
    });
    window.trace = [];
    for (const name of [
      'change',
      'confirm',
      'unlock',
      'search',
      'share',
      'reaction',
      'theme',
      'play'
    ]) {
      document.addEventListener('numen:' + name, (e) => window.trace.push([name, e.detail]));
    }
  });
  try {
    for (const item of items) {
      id = item.id;
      await page.goto(pathToFileURL(path.resolve(__dirname, '../dist/' + id + '.html')).href);
      const root = page.locator('[data-numen]'),
        btn = root.locator('button').first();
      const text = async (selector) => (await root.locator(selector).first().textContent()).trim();
      const has = async (selector) => root.locator(selector).first().waitFor({ state: 'visible' });
      const key = async (selector) => root.locator(selector).first().click();
      const output = async (expected) =>
        assert.equal(await page.locator('output').evaluate((e) => e.value.trim()), String(expected));
      const attr = async (name) => root.getAttribute(name);
      const latest = async () => page.evaluate(() => window.trace.at(-1));
      assert.equal(await attr('data-nu-ready'), '');
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
      if (item.kind === 'navbar') {
        await require('./navbars.cjs')(page, id, root);
      } else if (item.series === 'motion') {
        await require('./motion-examples.cjs')(page, id, root);
      } else if (item.gesture === 'hover') {
        await btn.hover();
        assert.equal(await attr('data-hot'), '');
        await page.mouse.move(8, 8);
        assert.equal(await attr('data-hot'), null);
        await btn.click();
        assert.equal(await attr('data-hot'), '');
        if (id === 'text-roll') {
          const box = await btn.boundingBox();
          await page.mouse.move(box.x + box.width + 22, box.y);
          await page.mouse.move(box.x + box.width - 10, box.y + box.height / 2);
          assert.equal(await attr('data-reverse'), '');
        }
        if (id === 'tooltip') {
          await btn.focus();
          await page.keyboard.press('Escape');
          assert.equal(await attr('data-hot'), null);
        }
      } else if (item.gesture === 'move') {
        await btn.hover();
        await btn.hover({ position: { x: 12, y: 13 } });
        const active = { tilt: 'data-tilt', magnetic: 'data-pull', spotlight: 'data-light' }[id];
        await page.locator('[data-numen][' + active + ']').waitFor();
        await page.mouse.move(8, 8);
        await page.locator('[data-numen][' + active + ']').waitFor({ state: 'detached' });
      } else {
        if (item.kind === 'button' && !['hold-to-confirm', 'slide-to-unlock'].includes(id))
          await btn.click();
        switch (id) {
          case 'press-down':
          case 'jelly':
          case 'ripple':
          case 'echo-ring':
          case 'error-shake':
          case 'like-burst':
          case 'add-to-cart':
          case 'send':
          case 'delete':
          case 'bell-ring':
          case 'confetti': {
            const changed = await page.evaluate(() => document.getAnimations().length > 0);
            assert.ok(changed, id);
            if (id === 'like-burst') {
              assert.equal(await text('span'), '129');
              await btn.click();
              assert.equal(await text('span'), '128');
            }
            if (id === 'ripple') {
              const position = await btn.evaluate((b) => {
                b.parentElement.style.scale = '.72';
                const r = b.getBoundingClientRect();
                b.dispatchEvent(
                  new MouseEvent('click', {
                    detail: 1,
                    clientX: r.left + 0.23 * r.width,
                    clientY: r.top + 0.67 * r.height
                  })
                );
                const i = b.querySelector('i');
                return [parseFloat(i.style.left), parseFloat(i.style.top)];
              });
              assert.ok(Math.abs(position[0] - 23) < 2 && Math.abs(position[1] - 67) < 4);
            }
            if (id === 'error-shake') assert.equal(await text('span'), 'Nope');
            if (id === 'confetti') assert.equal(await root.locator('i').count(), 27);
            break;
          }
          case 'flip':
            assert.equal(await btn.getAttribute('aria-pressed'), 'true');
            break;
          case 'load-to-check':
          case 'download':
            assert.equal(await btn.getAttribute('aria-busy'), 'true');
            await has('button[aria-busy=false]');
            break;
          case 'hold-to-confirm':
            await btn.hover();
            await page.mouse.down();
            await page.mouse.move(8, 8);
            await page.mouse.up();
            assert.equal(await attr('data-hold'), null);
            assert.equal(await latest(), undefined);
            await btn.focus();
            await page.keyboard.down('Space');
            await page.keyboard.up('Space');
            assert.equal(await attr('data-hold'), null);
            await page.keyboard.down('Enter');
            await page.waitForFunction(() => window.trace.some(([k]) => k === 'confirm'));
            await page.keyboard.up('Enter');
            assert.equal(await attr('data-hold'), 'confirmed');
            break;
          case 'slide-to-unlock': {
            const track = root.locator('input');
            await track.click({ position: { x: 12, y: 24 } });
            assert.equal(await attr('data-drag'), null);
            assert.equal(await track.inputValue(), '0');
            await track.press('ArrowRight');
            assert.equal(await track.inputValue(), '25');
            await track.press('End');
            assert.equal(await attr('data-open'), '');
            assert.equal((await latest())[0], 'unlock');
            break;
          }
          case 'copied':
            assert.equal(await page.evaluate(() => window.testCopy), 'Numen UI');
            assert.equal(await text('span'), 'Copied');
            await page.evaluate(() => {
              navigator.clipboard.writeText = async () => {
                throw new Error('Denied');
              };
            });
            await btn.click();
            assert.equal(await text('span'), 'Retry');
            assert.equal(await attr('data-copied'), null);
            break;
          case 'day-night':
            assert.equal(await btn.getAttribute('aria-checked'), 'true');
            break;
          case 'play-pause':
            assert.equal(await btn.getAttribute('aria-pressed'), 'true');
            break;
          case 'stepper':
            await key('[aria-label=Increase]');
            await output(2);
            await key('[aria-label=Decrease]');
            await key('[aria-label=Decrease]');
            await has('.nu-add');
            break;
          case 'share-split':
            await key('[aria-label=Link]');
            assert.deepEqual(await latest(), ['share', { channel: 'Link' }]);
            break;
          case 'reactions':
            await key('[aria-label=Star]');
            assert.deepEqual(await latest(), ['reaction', { reaction: 'Star' }]);
            await btn.focus();
            await page.keyboard.press('ArrowDown');
            await page.keyboard.press('ArrowRight');
            assert.equal(
              await page.evaluate(() => document.activeElement.getAttribute('aria-label')),
              'Smile'
            );
            await page.keyboard.press('Escape');
            assert.equal(await btn.getAttribute('aria-expanded'), 'false');
            break;
          case 'search-expand': {
            const field = root.locator('input');
            await field.fill('cats');
            await field.press('Enter');
            assert.deepEqual(await latest(), ['search', { query: 'cats' }]);
            break;
          }
          case 'tactile-stepper':
            await key('[aria-label=Increase]');
            await output(2);
            assert.equal((await latest())[1].value, 2);
            await key('[aria-label=Decrease]');
            await output(1);
            assert.ok(await btn.isDisabled());
            await root.evaluate((el) => {
              for (let i = 0; i < 110; i++) el.querySelector('[aria-label=Increase]').click();
            });
            await output(99);
            assert.ok(await root.locator('[aria-label=Increase]').isDisabled());
            assert.ok((await root.locator('.nu-drum > span').count()) <= 1);
            break;
          case 'scroll-picker': {
            const dial = root.locator('[role=spinbutton]');
            await dial.press('ArrowUp');
            await has('[aria-valuenow="3"]');
            await dial.press('Home');
            await has('[aria-valuenow="1"]');
            assert.equal(
              await dial.evaluate((d) =>
                d.dispatchEvent(new WheelEvent('wheel', { deltaY: -90, cancelable: true }))
              ),
              true
            );
            break;
          }
          case 'quick-presets':
            await root.locator('button').last().click();
            assert.equal(await text('small'), '12 units selected');
            break;
          case 'direct-entry': {
            const field = root.locator('input');
            await field.click();
            await key('[data-key="4"]');
            await key('[data-key=check]');
            assert.equal(await field.inputValue(), '4');
            await field.click();
            await field.fill('52');
            await field.press('Escape');
            assert.equal(await field.inputValue(), '4');
            break;
          }
          case 'stock-selector':
            await root.locator('input').press('End');
            await output(8);
            break;
          case 'case-unit':
            await root.locator('button').last().click();
            await output(2);
            await btn.click();
            await output(24);
            break;
          default:
            throw new Error('Missing test for ' + id);
        }
      }
      assert.deepEqual(errors, []);
      assert.deepEqual(requests, []);
    }
    id = 'input gestures';
    await require('./input-gestures.cjs')(page);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const name of [
      'confetti',
      'like-burst',
      'tilt',
      'magnetic',
      'spotlight',
      'tactile-stepper',
      'icon-menu'
    ]) {
      id = name;
      await page.goto(pathToFileURL(path.resolve(__dirname, '../dist/' + id + '.html')).href);
      const root = page.locator('[data-numen]');
      const button = root.locator('button').last();
      await button.hover();
      await button.click();
      if (id === 'like-burst') assert.equal(await root.locator('i b').count(), 0);
      if (id === 'confetti') assert.equal(await root.locator('i').count(), 0);
      assert.equal(
        await root.evaluate((e) => e.matches('[data-tilt],[data-pull],[data-light]')),
        false
      );
      assert.equal(
        await page.evaluate(() =>
          document.getAnimations().some((a) => a.effect.getComputedTiming().activeDuration > 1)
        ),
        false
      );
    }
    assert.deepEqual(errors, []);
    assert.deepEqual(requests, []);
    // A real tap and a mouse click follow different event paths in WebKit.
    if (engine !== 'firefox') {
      const mobile = await browser.newPage({
        viewport: { width: 320, height: 640 },
        hasTouch: true,
        isMobile: true
      });
      mobile.on('pageerror', (err) => errors.push(err.message));
      mobile.on('request', (req) => {
        if (!req.url().startsWith('file:')) requests.push(req.url());
      });
      const open = async (name) => {
        id = name;
        await mobile.goto(pathToFileURL(path.resolve(__dirname, '../dist/' + id + '.html')).href);
      };
      const tap = (selector) => mobile.locator(selector).first().tap({ timeout: 4200 });
      await mobile.addInitScript(() =>
        Object.defineProperty(navigator, 'clipboard', {
          value: {
            writeText: async (text) => {
              window.testCopy = text;
            }
          }
        })
      );
      for (const item of items.filter((it) => it.kind === 'navbar')) {
        await open(item.id);
        await require('./navbars.cjs')(mobile, item.id, mobile.locator('[data-numen]'), true);
      }
      for (const name of [
        'toggle-squash',
        'origin-menu',
        'search-rail',
        'velocity-tilt',
        'shared-card',
        'chapter-scrubber',
        'toast-stack',
        'copy-check',
        'icon-copy',
        'icon-menu'
      ]) {
        await open(name);
        await require('./motion-examples.cjs')(mobile, name, mobile.locator('[data-numen]'), true);
      }
      await open('direct-entry');
      await tap('input');
      for (const digit of ['4', '8', 'erase', '2', 'check']) await tap('[data-key="' + digit + '"]');
      assert.equal(await mobile.locator('input').inputValue(), '42');
      await open('tactile-stepper');
      await tap('[aria-label="Increase"]');
      assert.equal(await mobile.locator('output').textContent(), '2');
      await open('quick-presets');
      await tap('.nu-track button:last-child');
      assert.equal(await mobile.locator('small').textContent(), '12 units selected');
      await open('case-unit');
      await tap('.nu-track button:last-child');
      assert.equal(await mobile.locator('output').textContent(), '2');
      await open('scroll-picker');
      await mobile.getByRole('spinbutton').tap({ position: { x: 82, y: 85 } });
      await mobile.waitForSelector('[aria-valuenow="3"]', { timeout: 3000 });
      await open('stock-selector');
      await mobile.evaluate(() => {
        window.quantities = [];
        document.addEventListener('numen:change', (e) => window.quantities.push(e.detail.value));
      });
      const range = mobile.getByRole('slider');
      for (const x of [11, 11, 211]) await range.tap({ position: { x, y: 22 } });
      assert.equal(await mobile.locator('output').textContent(), '8');
      assert.deepEqual(
        await mobile.evaluate(() => window.quantities),
        [1, 8],
        'one commit per changed tap'
      );
      await open('share-split');
      await tap('button');
      await tap('[aria-label=Link]');
      assert.equal(await mobile.locator('.nu-key').innerText(), 'Link');
      await open('reactions');
      await tap('button');
      await tap('[aria-label=Star]');
      assert.equal(await mobile.locator('.nu-key').getAttribute('aria-label'), 'Reaction: Star');
      await mobile.close();
      assert.deepEqual(errors, []);
      assert.deepEqual(requests, []);
    }
    console.log(engine, items.length, 'standalone controls passed');
  } catch (e) {
    throw new Error(engine + ' / ' + id + ' / ' + e.message + ' ' + errors.join('; '), { cause: e });
  } finally {
    await browser.close();
  }
}
(async () => {
  const { collection } = await import('../dist/collection.mjs');
  const engines = process.argv.slice(2);
  for (const engine of engines.length ? engines : ['chromium', 'firefox', 'webkit'])
    await run(engine, collection);
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
