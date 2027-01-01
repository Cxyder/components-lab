const assert = require('node:assert/strict');

module.exports = async function checkNavbar(page, id, root, touch = false) {
  const links = root.getByRole('link');
  const track = root.locator('.nu-links');
  const labels = ['Home', 'Work', 'About', 'Contact'];
  if (id === 'floating-dock') labels.push('Saved', 'Stars');
  const n = labels.length;
  await root.evaluate((r) => {
    window.navEvents = [];
    r.addEventListener('numen:navigate', (e) => window.navEvents.push(e.detail));
  });
  const committed = async () => root.locator('a[aria-current="page"]').getAttribute('href');
  const lit = async () => root.locator('a[data-lit]').getAttribute('href');
  const events = async () => page.evaluate(() => window.navEvents);
  const activate = async (index) => (touch ? links.nth(index).tap() : links.nth(index).click());
  const geometry = async (index) => {
    const rect = await links.nth(index).boundingBox();
    assert.ok(rect.width >= 36 && rect.height >= 40, id + ' target size');
    return rect;
  };
  assert.equal(await links.count(), n);
  for (let i = 0; i < n; i++) {
    await geometry(i);
    assert.equal(await root.getByRole('link', { name: labels[i], exact: true }).count(), 1);
  }
  const url = page.url();
  assert.equal(await committed(), '#home');
  if (!touch) {
    await links.nth(1).hover();
    assert.equal(await lit(), '#work');
    assert.equal(await committed(), '#home');
    assert.deepEqual(await events(), []);
    if (id === 'magnetic-underline') {
      await links.nth(1).hover({ position: { x: 6, y: 20 } });
      await page.waitForFunction(
        () => parseFloat(document.querySelector('.nu-links').style.getPropertyValue('--nu-shift')) < 0
      );
    }
    if (id === 'floating-dock') {
      await page.waitForFunction(
        () => Number(document.querySelectorAll('a')[1].style.getPropertyValue('--nu-near')) > 0.9
      );
      const proximity = await links.evaluateAll((as) =>
        as.map((a) => Number(a.style.getPropertyValue('--nu-near')))
      );
      assert(proximity[0] > 0 && proximity[1] > proximity[0] && proximity[4] === 0);
      // Leaving used to remove the scale variable before the key could settle.
      const heights = await track.evaluate(async (rail) => {
        const key = rail.querySelectorAll('a')[1];
        const height = () => Number(key.style.getPropertyValue('--nu-near'));
        const before = height();
        rail.dispatchEvent(new PointerEvent('pointerleave', { pointerType: 'mouse' }));
        const immediate = height();
        const samples = [];
        for (let i = 0; i < 80; i++) {
          await new Promise(requestAnimationFrame);
          samples.push(height());
          if (height() === 0) break;
        }
        return { before, immediate, samples };
      });
      assert.equal(heights.before, heights.immediate, 'no snap on exit');
      assert.ok(
        heights.samples.some((x) => x > 0.1 && x < 0.85),
        'animated return'
      );
      assert.equal(heights.samples.at(-1), 0);
      const palette = await links.evaluateAll((items) =>
        items.map((item) => getComputedStyle(item).getPropertyValue('--nu-tile-ink'))
      );
      assert.notEqual(palette[0], palette[1]);
      assert.deepEqual(palette, [
        ...palette.slice(0, 2),
        ...palette.slice(0, 2),
        ...palette.slice(0, 2)
      ]);
    }
    if (id === 'liquid-navigation') {
      const shape = root.locator('.nu-fluid');
      assert.equal(await shape.locator('span').count(), 4);
      await page.waitForFunction(() =>
        document.querySelector('.nu-fluid').style.clipPath.startsWith('path(')
      );
      const before = await shape.evaluate((e) => e.style.clipPath);
      await links.last().hover();
      await page.waitForFunction(
        (path) => document.querySelector('.nu-fluid').style.clipPath !== path,
        before
      );
      for (const i of [1, 3, 0, 2]) await links.nth(i).hover();
      await page.waitForTimeout(720);
      const end = await shape.evaluate((e) => e.style.clipPath);
      await page.waitForTimeout(65);
      assert.equal(await shape.evaluate((e) => e.style.clipPath), end, 'settled');
      const third = links.nth(2);
      await third.hover({ position: { x: 8, y: 17 } });
      await page.waitForFunction(
        (path) => document.querySelector('.nu-fluid').style.clipPath !== path,
        end
      );
      assert.equal(await lit(), '#about', 'follows a pointer inside the same link');
      assert.equal(await committed(), '#home');
    }
    await page.mouse.move(2, 2);
    assert.equal(await lit(), '#home');
    assert.equal(await track.getAttribute('data-preview'), null);
  }
  await activate(1);
  assert.equal(page.url(), url, 'demo should leave the address alone');
  assert.equal(await committed(), '#work');
  assert.equal(await lit(), '#work');
  assert.deepEqual(await events(), [{ index: 1, label: 'Work', href: '#work' }]);
  if (touch) {
    if (id === 'floating-dock') {
      assert.notEqual(await track.getAttribute('data-preview'), null);
      await page.waitForSelector('.nu-links:not([data-preview])');
    }
    await activate(n - 1);
    assert.equal(await committed(), '#' + labels[n - 1].toLowerCase());
    assert.equal((await events()).length, 2);
    return;
  }
  await page.mouse.move(2, 2);
  await links.nth(1).press('ArrowRight');
  assert.equal(await lit(), '#about');
  assert.equal(await committed(), '#work');
  await page.keyboard.press('End');
  assert.equal(await lit(), '#' + labels[n - 1].toLowerCase());
  await page.keyboard.press('Escape');
  assert.equal(await lit(), '#work');
  await page.keyboard.press('Home');
  await page.keyboard.press('Enter');
  assert.equal(await committed(), '#home');
  assert.equal((await events()).length, 2);
  await page.keyboard.press('ArrowLeft');
  assert.equal(await lit(), '#' + labels[n - 1].toLowerCase());
  await page.keyboard.press('Enter');
  assert.equal((await events()).length, 3);
  await root.evaluate((node) =>
    node.addEventListener('numen:navigate', (e) => e.preventDefault(), { once: true })
  );
  await links.first().press('Enter');
  assert.equal(await committed(), '#' + labels[n - 1].toLowerCase(), 'host cancellation');
  await page.evaluate(() => {
    const section = document.createElement('section');
    section.id = 'about';
    document.body.append(section);
  });
  await links.nth(2).press('Enter');
  await page.waitForURL(/#about$/);
  assert.equal(await committed(), '#about');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  try {
    await links.nth(1).press('Enter');
    assert.equal(await lit(), '#work');
    await page.waitForTimeout(80);
    assert.equal(
      await root.evaluate(
        (r) =>
          r
            .getAnimations({ subtree: true })
            .filter((a) => a.playState === 'running' && a.effect.getComputedTiming().activeDuration > 1)
            .length
      ),
      0,
      id + ' reduced motion'
    );
  } finally {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
  }
};
