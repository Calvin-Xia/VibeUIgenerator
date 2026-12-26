// Run against a local production server in isolated Edge contexts.
// Optional tooling lives outside the application dependency tree.
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || 'playwright');
const browser = await chromium.launch({ channel: 'msedge' });
const url = 'http://127.0.0.1:' + Number(process.env.PORT || 3000);
const slider = '[role=slider],input[type=range]';

async function sample(count) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  try {
    await page.goto(url);
    await page.locator(slider).first().waitFor();
    await page.waitForTimeout(350);
    await page.evaluate((n) => {
      const snapshot = JSON.parse(localStorage.getItem('vibeui-store'));
      snapshot.state.presets.saved = Array.from({ length: n }, (_, i) => ({
        id: 'sample-' + i,
        name: 'Sample ' + i,
        tokens: snapshot.state.tokens,
      }));
      localStorage.setItem('vibeui-store', JSON.stringify(snapshot));
    }, count);
    await page.reload();
    await page.locator(slider).first().waitFor();
    await page.waitForTimeout(600);
    return await page.evaluate(async (selector) => {
      const control = document.querySelector(selector);
      control.focus();
      const send = async (i) => {
        const key = i % 2 ? 'ArrowLeft' : 'ArrowRight';
        control.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, key, code: key }));
        await Promise.resolve();
      };
      await send(0);
      await send(1);
      const original = Storage.prototype.setItem;
      let writes = 0;
      Storage.prototype.setItem = function (key, value) {
        if (key === 'vibeui-store') writes++;
        return original.call(this, key, value);
      };
      const start = performance.now();
      for (let i = 0; i < 101; i++) await send(i);
      const input = performance.now() - start;
      await new Promise(requestAnimationFrame);
      const frame = performance.now() - start;
      const preview = [...document.querySelectorAll('button')].find(
        (b) => b.textContent === 'Click Me'
      );
      const font = preview.style.fontSize;
      await new Promise((resolve) => setTimeout(resolve, 350));
      const { state } = JSON.parse(localStorage.getItem('vibeui-store'));
      return {
        input,
        frame,
        writes,
        font,
        saved: state.presets.saved.length,
        size: state.tokens.theme.typography.fontSize,
      };
    }, slider);
  } finally {
    await page.close();
  }
}

try {
  for (const count of [0, 200]) {
    const rows = [];
    for (let i = 0; i < 5; i++) {
      const row = await sample(count);
      assert.deepEqual([row.font, row.size, row.saved], ['15px', 15, count]);
      rows.push(row);
    }
    const median = (key) => rows.map((row) => row[key]).sort((a, b) => a - b)[2];
    console.table(rows);
    console.log({
      count,
      inputMs: median('input'),
      frameMs: median('frame'),
      writes: median('writes'),
    });
  }
} finally {
  await browser.close();
}
