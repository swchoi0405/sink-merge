// 소리: 탭이 멈췄다 돌아올 때 밀린 음이 한꺼번에 터지지 않는지, 숨기면 멈추는지
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { openGame, closeBrowser, hasGame } from './helpers.mjs';

after(closeBrowser);
const opt = { skip: !hasGame && 'GAME_FILE 없음' };

test('타이머가 1.5초 밀려도 BGM 음이 과거 시각에 몰려 예약되지 않는다', opt, async () => {
  const g = await openGame();
  await g.page.evaluate(() => { window.__late = 0; const o = OscillatorNode.prototype.start;
    OscillatorNode.prototype.start = function (t) { if (t < this.context.currentTime - 0.05) window.__late++; return o.call(this, t); }; });
  await g.page.mouse.click(200, 400);
  await g.page.waitForTimeout(800);
  await g.page.evaluate(() => { window.__late = 0; const t = performance.now(); while (performance.now() - t < 1500); });
  await g.page.waitForTimeout(200);
  assert.equal(await g.page.evaluate(() => window.__late), 0, '밀린 음이 한꺼번에 재생됨');
  await g.close();
});

test('화면이 숨겨지면 AudioContext가 멈춘다', opt, async () => {
  const g = await openGame({ init: () => { const C = window.AudioContext; window.AudioContext = class extends C { constructor(...a) { super(...a); window.__ac = this; } }; } });
  await g.page.mouse.click(200, 400);
  await g.page.waitForTimeout(300);
  assert.equal(await g.page.evaluate(() => window.__ac?.state), 'running', '소리가 시작되지 않음');
  await g.page.evaluate(() => { Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true });
    Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
  await g.page.waitForTimeout(200);
  assert.notEqual(await g.page.evaluate(() => window.__ac.state), 'running', '숨김 상태에서도 소리가 계속 남');
  await g.close();
});
