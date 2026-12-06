// 게임 진행 상태: 게임오버, 다시 하기, 투하 간격, localStorage, 테마/소리 저장
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { openGame, closeBrowser, hasGame, steps, balls, place } from './helpers.mjs';

after(closeBrowser);
const opt = { skip: !hasGame && 'GAME_FILE 없음' };

async function fillToTop(page) {
  // 위험선을 완전히 넘은 곳(몸 전체가 선 위)에 공 하나를 고정한다. 쌓아 올리는 방식은 같은 단계끼리 합쳐져 아이템 크기에 따라
  // 결과가 달라져서(크기를 바꿀 때마다 깨짐) 고정 공으로 바꿨다. 쌓여서 넘치는 흐름은 tests/danger.test.mjs 와 soak 가 본다.
  await page.evaluate(() => { const g = window.__game; g.reset();
    const b = g.makeBall(5, 210, g.DANGER - g.T[5].r * 1.6); Matter.Body.setStatic(b, true); });
  // 유예 시간(투하 직후 1.5초 + 위험 1.2~2.2초) 뒤 게임오버. 최대 20초(시뮬레이션) 진행
  return page.evaluate(() => { const g = window.__game; for (let i = 0; i < 60 * 20 && !g.over; i++) g.step(); return g.over; });
}

test('위험선 위에 오래 있으면 게임오버, 최고 점수 저장', opt, async () => {
  const g = await openGame();
  assert.equal(await fillToTop(g.page), true);
  assert.equal(await g.page.locator('#ov').evaluate(e => e.classList.contains('on')), true);
  const best = await g.page.evaluate(() => localStorage.getItem('sinkrise-best'));
  const score = await g.page.evaluate(() => window.__game.score);
  if (score > 0) assert.equal(+best, score);
  await g.close();
});

test('게임오버 뒤 다시 하기: 판이 비고 바로 떨어뜨릴 수 있다', opt, async () => {
  const g = await openGame();
  assert.equal(await fillToTop(g.page), true);
  await g.page.click('#again');
  const s = await g.page.evaluate(() => ({ n: window.__game.balls.length, over: window.__game.over, hold: !!window.__game.hold, score: window.__game.score,
    bodies: Matter.Composite.allBodies(window.__game.engine.world).length }));
  assert.deepEqual(s, { n: 0, over: false, hold: true, score: 0, bodies: 3 });
  await g.page.evaluate(() => { window.__game.setAim(210); window.__game.drop(); });
  assert.equal((await balls(g.page)).length, 1);
  await g.close();
});

test('투하 간격: 연타해도 250ms 안에는 하나만 떨어진다', opt, async () => {
  const g = await openGame();
  await place(g.page, []);
  await g.page.evaluate(() => { const g = window.__game; for (let i = 0; i < 10; i++) { g.setAim(60 + i * 30); g.drop(); } });
  assert.equal((await balls(g.page)).length, 1);
  await steps(g.page, 20);
  await g.page.evaluate(() => window.__game.drop());
  assert.equal((await balls(g.page)).length, 2);
  await g.close();
});

test('테마 6종 모두 그려지고 저장되며, 새로고침 뒤 복원된다', opt, async () => {
  // 테마 잠금이 생겨서, 복원 확인은 모든 테마를 연 상태로 한다
  const g = await openGame({ storage: { 'merge-unlocked': JSON.stringify(['ball', 'sea', 'bread', 'cloud', 'fruit', 'star']) } });
  const ids = await g.page.$$eval('#themes button, [data-t]', bs => [...new Set(bs.map(b => b.dataset.t).filter(Boolean))]);
  assert.ok(ids.length >= 6, `테마 버튼 ${ids.length}개`);
  await place(g.page, [[0, 100, 500], [3, 200, 500], [7, 320, 450], [10, 210, 200]]);
  for (const id of ids) {
    await g.page.evaluate(id => window.__game.setTheme(id), id);
    await g.page.waitForTimeout(80); // 몇 프레임 그리기
    assert.equal(await g.page.evaluate(() => localStorage.getItem('merge-theme')), id);
  }
  await g.page.evaluate(() => window.__game.setTheme('fruit'));
  await g.page.reload(); await g.page.waitForFunction(() => window.__game);
  assert.equal(await g.page.evaluate(() => localStorage.getItem('merge-theme')), 'fruit');
  assert.deepEqual(g.errors, []); await g.close();
});

test('게임 도중 테마를 바꿔도 공·점수가 유지된다', opt, async () => {
  const g = await openGame();
  await place(g.page, [[2, 100, 500], [5, 300, 450]]);
  await g.page.evaluate(() => window.__game.makeBall(0, 200, 100));
  const before = (await balls(g.page)).map(b => b.t);
  await g.page.evaluate(() => window.__game.setTheme('star'));
  await steps(g.page, 5);
  assert.deepEqual((await balls(g.page)).map(b => b.t), before);
  await g.close();
});

test('잘못된 저장 테마 값이면 기본 테마로', opt, async () => {
  const g = await openGame({ storage: { 'merge-theme': '__proto__' } });
  await g.page.waitForTimeout(100);
  assert.deepEqual(g.errors, []); await g.close();
});

test('localStorage 접근이 막혀도(사생활 모드 등) 게임이 뜬다', opt, async () => {
  const g = await openGame({ noStorage: true });
  await g.page.evaluate(() => { window.__game.setAim(200); window.__game.drop(); });
  await g.page.waitForTimeout(100);
  assert.deepEqual(g.errors, []); await g.close();
});

test('소리 끔이 저장되고 새로고침 뒤에도 꺼져 있다', opt, async () => {
  const g = await openGame();
  const btn = g.page.locator('#snd');
  await btn.click();
  assert.equal(await g.page.evaluate(() => localStorage.getItem('merge-sound')), 'off');
  assert.equal(await btn.getAttribute('aria-pressed'), 'false');
  await g.page.reload(); await g.page.waitForFunction(() => window.__game);
  assert.equal(await g.page.locator('#snd').getAttribute('aria-pressed'), 'false');
  assert.deepEqual(g.errors, []); await g.close();
});

test('게임오버 화면에서 스페이스/엔터로 다시 하기가 눌린다 (키보드 포커스)', opt, async () => {
  for (const key of ['Enter', 'Space']) {
    const g = await openGame({ viewport: { width: 1280, height: 800 } });
    assert.equal(await fillToTop(g.page), true);
    await g.page.waitForTimeout(50);
    await g.page.keyboard.press(key);
    assert.equal(await g.page.evaluate(() => window.__game.over), false, `${key}로 다시 하기 안 됨`);
    await g.close();
  }
});

test('게임 도중 페이지를 떠나도 최고 점수가 남는다', opt, async () => {
  const g = await openGame();
  await place(g.page, [[5, 100, 480], [5, 209, 480]]);
  await steps(g.page, 30);
  const score = await g.page.evaluate(() => window.__game.score);
  assert.ok(score > 0);
  await g.page.evaluate(() => { dispatchEvent(new PageTransitionEvent('pagehide')); document.dispatchEvent(new Event('visibilitychange')); });
  assert.equal(+(await g.page.evaluate(() => localStorage.getItem('sinkrise-best'))), score, '최고 점수가 게임오버 때만 저장됨');
  await g.close();
});

test('잠금이 거의 끝날 때 누른 탭은 버리지 않고, 풀리자마자 그 자리에 떨어진다', opt, async () => {
  const g = await openGame();
  await place(g.page, []);
  await g.page.evaluate(() => { const G = window.__game; G.setAim(100); G.drop(); });
  await steps(g.page, 9); // 250ms 잠금 중 150ms 지남 → 100ms 남음
  await g.page.evaluate(() => { const G = window.__game; G.setAim(320); G.drop(); G.setAim(200); });
  assert.equal((await balls(g.page)).length, 1, '잠금 중엔 아직 안 떨어짐');
  await steps(g.page, 8);
  const bs = await balls(g.page);
  assert.equal(bs.length, 2, '잠금이 풀리면 예약된 탭이 떨어져야 함');
  assert.ok(Math.abs(bs[1].x - 320) < 30, `예약한 위치(320)에 떨어져야 함: ${bs[1].x}`);
  await g.close();
});

test('다시 하기를 누르면 예약된 탭이 남지 않는다', opt, async () => {
  const g = await openGame();
  await place(g.page, []);
  await g.page.evaluate(() => { const G = window.__game; G.drop(); });
  await steps(g.page, 10);
  await g.page.evaluate(() => { const G = window.__game; G.drop(); G.reset(); });
  await steps(g.page, 20);
  assert.equal((await balls(g.page)).length, 0);
  await g.close();
});
