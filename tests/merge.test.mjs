// 합치기 규칙: 기본, 동시(3개), 연쇄, 최대 단계
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { openGame, closeBrowser, hasGame, steps, balls, place, dims } from './helpers.mjs';

after(closeBrowser);
const opt = { skip: !hasGame && 'GAME_FILE 없음' };

test('같은 단계 두 개가 닿으면 한 단계 위 하나가 된다', opt, async () => {
  const g = await openGame();
  const T = await g.page.evaluate(() => window.__game.T.map(d => d.r));
  const { H } = await dims(g.page);
  await place(g.page, [[0, 200, H - 40], [0, 200 + T[0] * 2 - 1, H - 40]]);
  await steps(g.page, 30);
  const bs = await balls(g.page);
  assert.deepEqual(bs.map(b => b.t), [1]);
  assert.ok(await g.page.evaluate(() => window.__game.score) > 0);
  assert.deepEqual(g.errors, []); await g.close();
});

test('세 개가 동시에 닿아도 하나만 합쳐지고 하나는 남는다 (중복 합치기 없음)', opt, async () => {
  const g = await openGame();
  const { H } = await dims(g.page);
  await place(g.page, [[0, 180, H - 40], [0, 211, H - 40], [0, 242, H - 40]]);
  await steps(g.page, 40);
  const ts = (await balls(g.page)).map(b => b.t).sort();
  assert.deepEqual(ts, [0, 1]);
  await g.close();
});

test('연쇄 합치기: 0+0 → 1, 이어서 1+1 → 2', opt, async () => {
  const g = await openGame();
  const { H } = await dims(g.page);
  await place(g.page, [[1, 200, H - 22], [0, 185, H - 80], [0, 216, H - 80]]);
  await steps(g.page, 120);
  const ts = (await balls(g.page)).map(b => b.t);
  assert.deepEqual(ts, [2]);
  await g.close();
});

test('최대 단계 두 개가 합쳐지면 사라지고 보너스 점수', opt, async () => {
  const g = await openGame();
  const top = await g.page.evaluate(() => window.__game.T.length - 1);
  const { H } = await dims(g.page);
  await place(g.page, [[top, 110, H - 120], [top, 310, H - 120]]);
  await steps(g.page, 90);
  assert.equal((await balls(g.page)).length, 0);
  assert.ok(await g.page.evaluate(() => window.__game.score) >= 200);
  const bodies = await g.page.evaluate(() => Matter.Composite.allBodies(window.__game.engine.world).length);
  assert.equal(bodies, 3, '벽 3개만 남아야 함 (공 body 누수 없음)');
  await g.close();
});

test('합쳐진 공이 벽에 붙어 생겨도 상자 밖으로 빠지지 않는다', opt, async () => {
  const g = await openGame();
  const T = await g.page.evaluate(() => window.__game.T.map(d => d.r));
  const { W, H } = await dims(g.page);
  // 벽 쪽 구석에서 큰 단계 두 개를 합쳐 반지름이 커지며 벽과 겹치게 만든다
  for (const t of [6, 8, 9]) {
    await place(g.page, [[t, T[t] + 1, H - T[t] - 1], [t, T[t] * 3 - 1, H - T[t] - 1]]);
    await steps(g.page, 180);
    // 아이템 모양이 원이 아닐 수 있으므로 몸체 경계 상자로 확인
    const bb = await g.page.evaluate(() => window.__game.balls.map(b => b.bounds));
    for (const q of bb) {
      assert.ok(q.min.x > -6 && q.max.x < W + 6 && q.max.y < H + 6, `tier ${t}: 공이 벽 밖 (${q.min.x.toFixed(1)}~${q.max.x.toFixed(1)}, 바닥 ${q.max.y.toFixed(1)})`);
    }
  }
  await g.close();
});
