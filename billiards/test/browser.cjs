// Optional end-to-end test. Uses a fresh browser context with no external requests.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');

test('complete nine drills, play a free shot and reload offline', async t => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 1366, height: 800 } });
  const issues = [];
  const url = 'http://localhost/websites/billiards/';
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'));
  page.on('pageerror', e => issues.push(e.message));
  await page.route('**/*', route => {
    if (route.request().url() === url) {
      return route.fulfill({ contentType: 'text/html; charset=utf-8', body: html });
    }
    issues.push(route.request().url());
    return route.abort();
  });
  await page.context().setOffline(true);
  await page.goto(url);

  const click = id => page.locator('#' + id).click({ timeout: 5000 });
  const passed = () => page.evaluate(() => report.pass);
  async function move(x, y) {
    const { left, top } = await page.evaluate(([x, y]) => {
      const box = document.getElementById('scene').getBoundingClientRect();
      return {
        left: box.left + (x + TableArt.PAD) * box.width / TableArt.W,
        top: box.top + (y + TableArt.PAD) * box.height / TableArt.H
      };
    }, [x, y]);
    await page.mouse.move(left, top, { steps: 3 });
  }
  async function aim(x, y) {
    await move(x, y);
    await page.mouse.down();
    await page.mouse.up();
  }
  async function shoot() {
    await click('fire');
    await click('stop'); // Skip playback, keeping the simulated result.
    assert.equal(await page.evaluate(() => mode), 'result');
  }

  await click('demo');
  await click('stop');
  assert.equal(await page.evaluate(() => tries.length), 0);
  for (let n = 0; n < 10; n++) {
    await move(250, 250);
    await page.mouse.down();
    await move(134, n < 2 ? 280 : 250);
    await move(250, 250);
    await page.mouse.up();
  }
  assert.equal(await passed(), true);
  await click('next');
  await shoot();
  assert.equal(await passed(), false);
  await click('retry');
  await aim(610, 250);
  await click('fire');
  await page.locator('#replay').waitFor({ timeout: 6500 });
  assert.equal(await passed(), true);
  await click('replay');
  await click('stop');
  assert.equal(await page.evaluate(() => records[2].attempts), 2);

  for (let level = 3; level <= 9; level++) {
    await click('next');
    assert.equal(await page.evaluate(() => L), level);
    for (let n = 0; n < (level === 7 ? 10 : 3); n++) {
      if (n) await click('continue');
      if (level === 8) await aim(...[[814, 83], [814, 417], [840, 250]][n]);
      await shoot();
    }
    assert.equal(await passed(), true, 'drill ' + level);
  }
  await click('free');
  await aim(610, 250);
  await shoot();
  await click('keep');
  assert.equal(await page.evaluate(() => mode), 'ready');
  await page.reload();
  assert.equal(await page.evaluate(() => doneCount()), 9);
  assert.deepEqual(issues, []);
});
