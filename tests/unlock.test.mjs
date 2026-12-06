// 테마 진행: 처음엔 첫 테마만 열림, 목표 점수나 마지막 단계로 깨면 다음 테마가 열리고 저장된다
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { openGame, closeBrowser, hasGame } from './helpers.mjs';
const opt = { skip: !hasGame && 'playwright 없음' };
after(closeBrowser);

test('처음엔 공 테마만 열려 있고, 잠긴 테마는 조건 문구가 있다', opt, async () => {
  const g = await openGame();
  const r = await g.page.evaluate(() => { const G = window.__game; return { list: G.unlockedList(), sea: G.isUnlocked('sea'), next: G.nextLocked(), hint: G.unlockHint('sea'), theme: document.querySelector('.tcard[aria-pressed=true]')?.dataset.t }; });
  assert.deepEqual(r.list, ['ball']);
  assert.equal(r.sea, false);
  assert.equal(r.next, 'sea');
  assert.match(r.hint, /공 테마에서 .+ 만들기 또는 6,000점/);
  assert.equal(r.theme, 'ball');
  assert.deepEqual(g.errors, []);
  await g.close();
});

test('저장된 테마가 잠겨 있으면 첫 테마로 시작한다', opt, async () => {
  const g = await openGame({ storage: { 'merge-theme': 'star' } });
  const t = await g.page.evaluate(() => document.querySelector('.tcard[aria-pressed=true]')?.dataset.t);
  assert.equal(t, 'ball');
  await g.close();
});

test('목표 점수를 넘기면 깨지고 다음 테마가 열리며 저장된다', opt, async () => {
  const g = await openGame();
  const r = await g.page.evaluate(() => { const G = window.__game; let ev = null; addEventListener('theme-cleared', e => ev = e.detail);
    G.addScore(5999); const before = G.unlockedList(); G.addScore(1);
    return { before, after: G.unlockedList(), cleared: G.cleared, ev, saved: localStorage.getItem('merge-unlocked'), shown: document.getElementById('clear').classList.contains('on') }; });
  assert.deepEqual(r.before, ['ball']);
  assert.deepEqual(r.after, ['ball', 'sea']);
  assert.deepEqual(r.cleared, ['ball']);
  assert.deepEqual(r.ev, { cleared: 'ball', next: 'sea' });
  assert.equal(r.saved, '["ball","sea"]');
  assert.ok(r.shown);
  await g.close();
});

test('잠긴 테마 카드를 눌러도 바뀌지 않는다', opt, async () => {
  const g = await openGame();
  const t = await g.page.evaluate(() => { document.querySelector('.tcard[data-t="star"]').click(); return document.querySelector('.tcard[aria-pressed=true]')?.dataset.t; });
  assert.equal(t, 'ball');
  await g.close();
});
