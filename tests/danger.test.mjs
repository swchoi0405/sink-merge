// 게임오버 판정: 아이템이 위험선을 "완전히" 넘어야(몸 전체가 선 위) 위험 타이머가 쌓인다
import test from 'node:test';
import assert from 'node:assert/strict';
import { openGame, closeBrowser, hasGame, place, dims } from './helpers.mjs';
const opt = { skip: !hasGame && 'Playwright 없음' };
test.after(closeBrowser);

async function holdAt(g, where) {
  const { W } = await dims(g.page);
  await place(g.page, []);
  return g.page.evaluate(([W, where]) => {
    const G = window.__game, t = 4, r = G.T[t].r;
    // straddle: 가운데가 선에 걸침 / above: 몸 전체가 선 위 / edge: 아랫부분이 선에 살짝(2px) 걸침
    const y = where === 'straddle' ? G.DANGER : where === 'above' ? G.DANGER - r * 1.6 : null;
    const b = G.makeBall(t, W / 2, y ?? G.DANGER - r);
    if (where === 'edge') Matter.Body.translate(b, { x: 0, y: G.DANGER + 2 - b.bounds.max.y });
    Matter.Body.setStatic(b, true);
    for (let i = 0; i < 60 * 8 && !G.over; i++) G.step();
    return G.over;
  }, [W, where]);
}

test('선에 걸쳐만 있으면 8초가 지나도 게임오버 아님', opt, async () => {
  const g = await openGame();
  assert.equal(await holdAt(g, 'straddle'), false);
  assert.equal(await holdAt(g, 'edge'), false, '아랫부분이 2px만 걸쳐도 아직 넘지 않은 것');
  await g.close();
});

test('몸 전체가 선 위에 있으면 유예 시간 뒤 게임오버', opt, async () => {
  const g = await openGame();
  assert.equal(await holdAt(g, 'above'), true);
  await g.close();
});
