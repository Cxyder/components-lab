// Interaction contracts for the six offline examples. All counters and
// changes are observed from the exported markup, never from internal state.
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
module.exports = async function checkInputs(page) {
  const open = async (id) => {
    await page.goto(pathToFileURL(path.resolve(__dirname, '../dist/' + id + '.html')).href);
    await page.locator('[data-nu-ready]').waitFor();
  };
  const choices = () =>
    page.evaluate(() =>
      window.trace.filter(([name]) => name === 'change').map(([, item]) => item.value)
    );
  const number = () => page.locator('output').evaluate((e) => Number(e.value));
  const point = async (key) => {
    const box = await key.boundingBox();
    return [box.x + box.width / 2, box.y + box.height / 2];
  };
  await open('tactile-stepper');
  const plus = page.getByRole('button', { name: 'Increase' });
  await page.mouse.move(...(await point(plus)));
  await page.mouse.down();
  await page.waitForFunction(() => Number(document.querySelector('output').value) >= 4);
  await page.mouse.up();
  const released = await number();
  await page.waitForTimeout(210);
  assert.equal(await number(), released, 'a held stepper must stop on release');
  assert.deepEqual(
    await choices(),
    Array.from({ length: released - 1 }, (_, i) => i + 2)
  );
  await page.mouse.down();
  await page.mouse.move(8, 8);
  await page.mouse.up();
  assert.equal(await number(), released, 'moving away must cancel a tap');
  await page.mouse.move(...(await point(plus)));
  await page.mouse.down();
  await page.keyboard.press('Escape');
  await page.mouse.up();
  assert.equal(await number(), released, 'Escape must also suppress the follow-up click');
  await plus.focus();
  await page.keyboard.press('Space');
  assert.equal(await number(), released + 1);

  await open('scroll-picker');
  const dial = page.getByRole('spinbutton');
  await dial.focus();
  const [x, y] = await point(dial);
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y - 48, { steps: 5 });
  await page.keyboard.press('Escape');
  await page.mouse.up();
  await page.waitForTimeout(420);
  assert.equal(await dial.getAttribute('aria-valuenow'), '2');
  assert.deepEqual(await choices(), []);
  await dial.press('End');
  await page.waitForSelector('[aria-valuenow="20"]');
  assert.equal(
    await dial.evaluate((d) =>
      d.dispatchEvent(new WheelEvent('wheel', { deltaY: 74, cancelable: true }))
    ),
    true,
    'release scroll at upper limit'
  );
  await dial.press('ArrowLeft');
  await page.waitForSelector('[aria-valuenow="19"]');
  assert.deepEqual(await choices(), [20, 19]);

  for (const [id, max, initial] of [
    ['quick-presets', 12, 3],
    ['case-unit', 2, 24]
  ]) {
    await open(id);
    const keys = page.getByRole('button');
    const start = await point(keys.first());
    const end = await point(keys.last());
    await page.mouse.move(...start);
    await page.mouse.down();
    await page.mouse.move(...end, { steps: 7 });
    await page.mouse.up();
    assert.equal(await keys.last().getAttribute('aria-pressed'), 'true');
    assert.deepEqual(await choices(), [max], 'one commit per drag for ' + id);
    await page.keyboard.press('Home');
    await page.keyboard.press('ArrowRight');
    const stream = await choices();
    assert.deepEqual(stream, id === 'case-unit' ? [max, initial, max] : [max, 1, initial]);
    await page.mouse.move(...end);
    await page.mouse.down();
    await page.mouse.move(...start, { steps: 6 });
    await page.keyboard.press('Escape');
    await page.mouse.up();
    assert.deepEqual(await choices(), stream, 'cancel drag for ' + id);
    assert.equal(await page.locator('[data-panning]').count(), 0);
  }
  await open('direct-entry');
  const field = page.getByRole('textbox');
  await field.fill('0');
  await field.press('Enter');
  assert.equal(await field.getAttribute('aria-invalid'), 'true');
  assert.deepEqual(await choices(), []);
  await field.fill('047');
  await field.press('Enter');
  assert.equal(await field.inputValue(), '47');
  assert.deepEqual(await choices(), [47]);
  await field.fill('');
  await field.press('Escape');
  assert.equal(await field.inputValue(), '47');
  assert.deepEqual(await choices(), [47]);
  await field.fill('123');
  await field.evaluate((e) => e.setSelectionRange(1, 2));
  await page.locator('[data-key="4"]').click();
  assert.equal(await field.inputValue(), '143');
  await page.locator('[data-key="check"]').click();
  assert.deepEqual(await choices(), [47, 143]);

  await open('stock-selector');
  const range = page.getByRole('slider');
  await range.press('Home');
  assert.equal(await number(), 1);
  await range.press('End');
  assert.equal(await number(), 8);
  await range.press('End');
  await range.press('ArrowLeft');
  assert.equal(await number(), 7);
  assert.deepEqual(await choices(), [1, 8, 7]);
  assert.equal(await page.locator('i[data-filled]').count(), 7);
  assert.equal(await page.locator('i[data-current]').count(), 1);
  assert.equal(await range.getAttribute('aria-valuetext'), '7 of 8');
  const box = await range.boundingBox();
  await page.mouse.move(box.x + (box.width * 6.5) / 8, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x - 16, box.y - 20, { steps: 6 });
  await page.mouse.up();
  assert.equal(await page.locator('[data-sliding]').count(), 0, 'release outside the stock selector');
  assert.equal(await number(), 1);
  assert.deepEqual(await choices(), [1, 8, 7, 1]);
  await range.evaluate((el) => {
    el.dispatchEvent(new PointerEvent('pointerdown', { isPrimary: true, pointerId: 22 }));
    el.value = '6';
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new PointerEvent('pointercancel', { isPrimary: true, pointerId: 22 }));
  });
  assert.equal(await number(), 1, 'interrupted changes leave the last committed quantity');
  assert.deepEqual(await choices(), [1, 8, 7, 1]);
};
