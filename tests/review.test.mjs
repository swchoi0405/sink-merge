// 외부 리뷰(커밋 69cfeb4 기준)에서 나온 4개 버그 + 테마 창 일시정지 회귀 테스트
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { openGame, closeBrowser, hasGame, steps, balls, place, dims } from './helpers.mjs';

after(closeBrowser);
const opt = { skip: !hasGame && 'GAME_FILE 없음' };

/* ---------- 1. 멀티터치 ---------- */
async function touchRig(g) {
  const box = await g.page.locator('#c').boundingBox();
  const at = f => ({ x: box.x + box.width * f, y: box.y + box.height * 0.4 });
  const cdp = await g.ctx.newCDPSession(g.page);
  // CDP: touchStart/Move 는 현재 닿아 있는 점 전부, touchEnd/Cancel 은 떼는 점을 넘긴다
  return (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([id, f]) => ({ id, ...at(f) })) });
}

test('1a. 두 번째 손가락을 떼도 안 떨어지고, 첫 손가락을 떼면 그 위치에 하나만', opt, async () => {
  const g = await openGame({ viewport: { width: 360, height: 780 }, touch: true });
  await place(g.page, []);
  const { W } = await dims(g.page);
  const tp = await touchRig(g);
  await tp('touchStart', [[1, 0.25]]);
  await tp('touchStart', [[1, 0.25], [2, 0.85]]);
  await tp('touchMove', [[1, 0.25], [2, 0.9]]);
  await tp('touchEnd', [[2, 0.9]]);
  assert.equal((await balls(g.page)).length, 0, '두 번째 손가락을 떼자 떨어짐');
  await tp('touchEnd', [[1, 0.25]]);
  const bs = await balls(g.page);
  assert.equal(bs.length, 1);
  assert.ok(Math.abs(bs[0].x - W * 0.25) < 25, `x=${bs[0].x}`);
  await g.close();
});

test('1b. 첫 터치가 취소되면 투하 없이, 다음 터치는 정상으로 받는다', opt, async () => {
  const g = await openGame({ viewport: { width: 360, height: 780 }, touch: true });
  await place(g.page, []);
  const { W } = await dims(g.page);
  const tp = await touchRig(g);
  await tp('touchStart', [[1, 0.3]]);
  await tp('touchCancel', []);
  assert.equal((await balls(g.page)).length, 0, '취소했는데 떨어짐');
  await tp('touchStart', [[2, 0.7]]);
  await tp('touchEnd', [[2, 0.7]]);
  const bs = await balls(g.page);
  assert.equal(bs.length, 1, '취소 뒤 다음 터치가 먹지 않음');
  assert.ok(Math.abs(bs[0].x - W * 0.7) < 25, `x=${bs[0].x}`);
  await g.close();
});

/* ---------- 2. 설치 버튼 ---------- */
const fakePrompt = () => {
  window.__prompted = 0;
  window.__fireBIP = outcome => { const e = new Event('beforeinstallprompt', { cancelable: true });
    e.prompt = () => { window.__prompted++; return Promise.resolve(); };
    e.userChoice = Promise.resolve({ outcome, platform: 'web' }); dispatchEvent(e); };
};

test('2a. Chrome: 설치를 취소하면 같은 버튼에서 Safari 안내가 나오지 않는다', opt, async () => {
  const g = await openGame({ init: fakePrompt });
  await g.page.evaluate(() => window.__fireBIP('dismissed'));
  const inst = g.page.locator('#inst');
  assert.equal(await inst.isVisible(), true, '설치 이벤트 뒤 버튼이 안 보임');
  await inst.click();
  await g.page.waitForTimeout(50);
  assert.equal(await g.page.evaluate(() => window.__prompted), 1);
  if (await inst.isVisible()) { await inst.click(); await g.page.waitForTimeout(50); }
  const tip = await g.page.evaluate(() => document.getElementById('insttip').hidden === false && document.getElementById('insttip').textContent);
  assert.ok(!tip || !/Safari/.test(tip), `Chrome 에서 Safari 안내가 뜸: ${tip}`);
  // 다음 설치 이벤트가 오면 다시 설치 가능
  await g.page.evaluate(() => window.__fireBIP('accepted'));
  assert.equal(await inst.isVisible(), true, '다음 설치 이벤트 뒤에도 버튼이 안 보임');
  await inst.click(); await g.page.waitForTimeout(50);
  assert.equal(await g.page.evaluate(() => window.__prompted), 2);
  await g.close();
});

test('2b. iPhone Safari: 설치 버튼은 홈 화면 추가 안내를 그대로 보여준다', opt, async () => {
  const g = await openGame({ touch: true, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Mobile/15E148 Safari/604.1' });
  await g.page.locator('#inst').click();
  const tip = await g.page.evaluate(() => !document.getElementById('insttip').hidden && document.getElementById('insttip').textContent);
  assert.match(String(tip), /홈 화면에 추가/);
  await g.close();
});

/* ---------- 3. 신기록 문구 ---------- */
async function playMergeAndEnd(g, bump = false) {
  const { W, H } = await dims(g.page);
  await place(g.page, [[5, 100, H - 60], [5, 209, H - 60]]);
  await steps(g.page, 30);
  if (bump) await g.page.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange'));
    Object.defineProperty(document, 'hidden', { value: false, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
  // 위험선을 완전히 넘은(몸 전체가 선 위) 고정된 공 하나로 게임오버 (합쳐지지 않게 다른 단계)
  await g.page.evaluate(W => { const G = window.__game, b = G.makeBall(1, W / 2, G.DANGER - G.T[1].r * 1.6); /* 몸 전체가 위험선 위 */ Matter.Body.setStatic(b, true); }, W);
  await g.page.evaluate(() => { const G = window.__game; for (let i = 0; i < 60 * 10 && !G.over; i++) G.step(); });
  return g.page.evaluate(() => ({ over: window.__game.over, score: window.__game.score, fb: document.getElementById('fb').textContent }));
}

test('3a. 최고 점수와 동점이면 신기록이 아니다', opt, async () => {
  const g0 = await openGame({ seed: 5 });
  const r0 = await playMergeAndEnd(g0); await g0.close();
  assert.ok(r0.over && r0.score > 0);
  const g = await openGame({ seed: 5, storage: { 'sinkrise-best': String(r0.score) } });
  const r = await playMergeAndEnd(g);
  assert.equal(r.score, r0.score, '같은 판이 재현되지 않음');
  assert.doesNotMatch(r.fb, /새 최고/, `동점인데 신기록: ${r.fb}`);
  await g.close();
});

test('3b. 기록을 깬 뒤 탭을 다녀와도(중간 저장) 신기록 문구가 유지된다', opt, async () => {
  const g0 = await openGame({ seed: 5 });
  const r0 = await playMergeAndEnd(g0); await g0.close();
  const g = await openGame({ seed: 5, storage: { 'sinkrise-best': String(r0.score - 1) } });
  const r = await playMergeAndEnd(g, true);
  assert.match(r.fb, /새 최고/, `기록을 깼는데 문구 없음: ${r.fb}`);
  await g.close();
});

/* ---------- 4. 테마 창 포커스 ---------- */
test('4. 테마 창: Tab/Shift+Tab 이 창 안에서만 돌고, Escape 로 닫으면 메뉴 버튼으로', opt, async () => {
  const g = await openGame({ viewport: { width: 1280, height: 800 } });
  await g.page.click('#menu');
  const inSheet = () => g.page.evaluate(() => document.getElementById('sheet').contains(document.activeElement));
  assert.equal(await inSheet(), true, '열었는데 포커스가 창 밖');
  // 첫 항목으로 가서 Shift+Tab
  await g.page.evaluate(() => document.querySelector('#sheet button, #sheet [tabindex]').focus());
  await g.page.keyboard.press('Shift+Tab');
  assert.equal(await inSheet(), true, 'Shift+Tab 으로 창 밖에 포커스');
  const n = await g.page.evaluate(() => document.querySelectorAll('#sheet button').length);
  for (let i = 0; i < n + 2; i++) { await g.page.keyboard.press('Tab'); assert.equal(await inSheet(), true, `Tab ${i + 1}번째에 창 밖`); }
  await g.page.keyboard.press('Escape');
  assert.equal(await g.page.evaluate(() => document.getElementById('sheet').classList.contains('on')), false);
  assert.equal(await g.page.evaluate(() => document.activeElement.id), 'menu');
  await g.close();
});

/* ---------- 5. 테마 창이 열려 있는 동안 일시정지 ---------- */
test('5. 테마 창이 열려 있으면 물리·위험 타이머가 멈추고, 닫으면 멈춘 곳부터 이어진다', opt, async () => {
  const g = await openGame({ viewport: { width: 402, height: 874 } });
  await g.page.clock.install({ time: 0 });
  await g.page.clock.pauseAt(1000);
  const { W } = await dims(g.page);
  await place(g.page, []);
  await g.page.evaluate(W => { const G = window.__game, b = G.makeBall(1, W - 100, G.DANGER - G.T[1].r * 1.6); /* 몸 전체가 위험선 위 */ Matter.Body.setStatic(b, true); }, W);
  await g.page.clock.runFor(2000); // 위험 타이머가 쌓이기 시작
  // 창을 열기 직전에 공중에 공 하나 (닫은 뒤 계속 떨어지는지 보려고. 일찍 놓으면 바닥에 닿아 멈춰서 검사가 흔들림)
  await g.page.evaluate(() => { window.__game.makeBall(3, 120, 150); });
  await g.page.click('#menu');
  const before = await g.page.evaluate(() => window.__game.balls.map(b => [b.position.x, b.position.y]));
  await g.page.clock.runFor(8000); // 열어 둔 채 8초
  const during = await g.page.evaluate(() => ({ p: window.__game.balls.map(b => [b.position.x, b.position.y]), over: window.__game.over }));
  assert.equal(during.over, false, '테마 고르는 동안 게임이 끝남');
  assert.deepEqual(during.p, before, '테마 창이 열린 동안 공이 움직임');
  await g.page.keyboard.press('Escape');
  await g.page.clock.runFor(200);
  const after1 = await g.page.evaluate(() => window.__game.balls.at(-1).position.y);
  assert.ok(after1 > before.at(-1)[1] + 1, `닫은 뒤 다시 움직이지 않음 (${before.at(-1)[1]} → ${after1})`);
  await g.page.clock.runFor(6000);
  assert.equal(await g.page.evaluate(() => window.__game.over), true, '닫은 뒤 위험 타이머가 이어지지 않음');
  await g.close();
});
