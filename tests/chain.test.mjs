// 진화 줄의 '?' 공개 상태는 테마마다 따로 기억한다
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { openGame, closeBrowser, hasGame } from './helpers.mjs';

after(closeBrowser);
const opt = { skip: !hasGame && 'GAME_FILE 없음' };
const shown = page => page.evaluate(() => [...document.querySelectorAll('#chain canvas')].filter(c => c.title !== '???').length);

test('별 테마에서 큰 단계를 만들어도 다른 테마의 진화 줄은 열리지 않는다', opt, async () => {
  const g = await openGame();
  await g.page.evaluate(() => { const gm = window.__game; gm.setTheme('star'); gm.reset(); gm.makeBall(9, 200, 300); gm.step(); });
  await g.page.waitForTimeout(100);
  assert.equal(await shown(g.page), 10, '별: 0~9단계 공개');
  await g.page.evaluate(() => window.__game.setTheme('fruit'));
  await g.page.waitForTimeout(100);
  assert.ok(await shown(g.page) <= 5, '과일: 별에서 연 단계가 보이면 안 됨');
  // 새로고침 뒤에도 테마별로 남는다
  await g.page.reload();
  await g.page.waitForTimeout(200);
  await g.page.evaluate(() => window.__game.setTheme('star'));
  await g.page.waitForTimeout(100);
  assert.equal(await shown(g.page), 10, '별: 새로고침 뒤에도 기억');
  await g.close();
});

test('저장된 공개 기록이 망가져 있어도 게임이 뜬다', opt, async () => {
  const g = await openGame({ storage: { 'merge-seen': '{"__proto__":{"x":1},"sea":"9","fruit":3' } });
  assert.ok(await shown(g.page) >= 1);
  await g.close();
});
