// 진화 줄의 "?" 공개 상태: 테마마다 따로, 새 판이면 처음부터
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
  await g.close();
});

test('다시 하기(새 판)를 누르면 모든 테마의 공개 기록이 처음부터', opt, async () => {
  const g = await openGame();
  await g.page.evaluate(() => { const gm = window.__game; gm.setTheme('star'); gm.makeBall(9, 200, 300); gm.step(); gm.setTheme('fruit'); gm.makeBall(7, 200, 300); gm.step(); });
  await g.page.waitForTimeout(100);
  assert.equal(await shown(g.page), 8, '과일: 0~7단계 공개');
  await g.page.evaluate(() => window.__game.reset());
  await g.page.waitForTimeout(100);
  assert.ok(await shown(g.page) <= 1, '과일: 새 판이면 다시 숨김');
  await g.page.evaluate(() => window.__game.setTheme('star'));
  await g.page.waitForTimeout(100);
  assert.ok(await shown(g.page) <= 1, '별: 새 판이면 다시 숨김');
  await g.close();
});

test('기본 화면의 다시 시작: 한 번 누르면 확인만, 두 번 누르면 판·점수·공개 기록이 처음부터', opt, async () => {
  const g = await openGame({ viewport: { width: 360, height: 780 }, touch: true });
  await g.page.evaluate(() => { const gm = window.__game; gm.setTheme('fruit'); gm.makeBall(7, 200, 300); gm.makeBall(2, 100, 300); for (let i = 0; i < 30; i++) gm.step(); });
  await g.page.waitForTimeout(100);
  const before = await g.page.evaluate(() => window.__game.balls.length);
  assert.ok(before >= 2);
  await g.page.tap('#restart');
  assert.equal(await g.page.evaluate(() => window.__game.balls.length), before, '한 번 누르면 아직 그대로');
  assert.equal(await g.page.isVisible('#askTip'), true, '확인 말풍선');
  await g.page.tap('#restart');
  await g.page.waitForTimeout(100);
  assert.equal(await g.page.evaluate(() => window.__game.balls.length), 0, '판이 비어야 함');
  assert.equal(await g.page.textContent('#score'), '0');
  assert.ok(await shown(g.page) <= 1, '진화 줄도 처음부터');
  assert.equal(await g.page.isVisible('#askTip'), false, '말풍선이 닫힘');
  await g.close();
});

test('다시 시작 확인은 3초가 지나면 취소된다', opt, async () => {
  const g = await openGame({ touch: true });
  await g.page.evaluate(() => { window.__game.makeBall(5, 200, 300); });
  await g.page.tap('#restart');
  await g.page.waitForTimeout(3300);
  assert.equal(await g.page.isVisible('#askTip'), false);
  await g.page.tap('#restart');
  assert.ok(await g.page.evaluate(() => window.__game.balls.length) >= 1, '3초 뒤 첫 탭은 다시 확인만');
  await g.close();
});
