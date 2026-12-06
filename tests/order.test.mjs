import test from 'node:test';
import assert from 'node:assert/strict';
import { openGame, closeBrowser, hasGame } from './helpers.mjs';
test.after(closeBrowser);
test('테마 카드는 목표 점수 낮은 순서', { skip: !hasGame }, async () => {
  const g = await openGame();
  const r = await g.page.evaluate(() => ({ ids: [...document.querySelectorAll('#themes .tcard')].map(b => b.dataset.t), tg: PROGRESS.target, order: PROGRESS.order }));
  const sc = r.ids.map(k => r.tg[k]);
  assert.deepEqual(sc, [...sc].sort((a, b) => a - b));
  assert.deepEqual(r.ids, r.order);
  await g.close();
});
