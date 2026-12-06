// 기기 크기별 배치와 터치/마우스 입력
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { openGame, closeBrowser, hasGame, balls, place, dims } from './helpers.mjs';

after(closeBrowser);
const opt = { skip: !hasGame && 'GAME_FILE 없음' };

// CSS px 크기 (공개 사양 기준, 폴더블은 추정치)
export const DEVICES = {
  'iPhone 17': [402, 874], 'iPhone Air': [420, 912], 'iPhone 17 Pro Max': [440, 956],
  'Galaxy S25': [360, 780], 'Galaxy S25 Ultra': [412, 891], '3버튼 내비': [360, 732],
  'Z Flip7 커버': [360, 380], 'Z Fold7 펼침': [904, 1040], '가로 iPhone': [874, 402], '가로 Galaxy': [780, 360],
};

for (const [name, [w, h]] of Object.entries(DEVICES)) {
  test(`배치: ${name} ${w}x${h}`, opt, async () => {
    const g = await openGame({ viewport: { width: w, height: h }, touch: true });
    await g.page.waitForTimeout(150);
    const m = await g.page.evaluate(() => {
      const r = e => { const b = e.getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom, w: b.width, h: b.height }; };
      const vis = e => e && getComputedStyle(e).display !== 'none' && e.offsetParent !== null;
      return { cv: r(document.getElementById('c')), snd: vis(document.getElementById('snd')) ? r(document.getElementById('snd')) : null,
        sw: document.documentElement.scrollWidth, sh: document.documentElement.scrollHeight };
    });
    assert.ok(m.cv.w >= 150, `보드 너비 ${m.cv.w}px`);
    assert.ok(m.cv.l >= -1 && m.cv.r <= w + 1 && m.cv.t >= -1 && m.cv.b <= h + 1, `보드가 화면 밖 ${JSON.stringify(m.cv)}`);
    const { W, H } = await dims(g.page);
    assert.ok(Math.abs(m.cv.h / m.cv.w - H / W) < 0.02, '보드 비율 유지');
    if (m.snd) assert.ok(m.snd.b <= h && m.snd.r <= w, '소리 버튼이 화면 밖');
    assert.ok(m.sw <= w + 1 && m.sh <= h + 1, `스크롤 생김 ${m.sw}x${m.sh}`);
    assert.deepEqual(g.errors, []); await g.close();
  });
}

test('터치: 탭한 위치에 떨어진다', opt, async () => {
  const g = await openGame({ viewport: { width: 360, height: 780 }, touch: true });
  await place(g.page, []);
  const { W } = await dims(g.page);
  const box = await g.page.locator('#c').boundingBox();
  await g.page.touchscreen.tap(box.x + box.width * 0.25, box.y + box.height * 0.5);
  const bs = await balls(g.page);
  assert.equal(bs.length, 1);
  assert.ok(Math.abs(bs[0].x - W * 0.25) < 25, `x=${bs[0].x}`);
  await g.close();
});

test('마우스: 누르고 끌다가 놓으면 놓은 위치에 떨어진다', opt, async () => {
  const g = await openGame({ viewport: { width: 1280, height: 800 } });
  await place(g.page, []);
  const { W } = await dims(g.page);
  const box = await g.page.locator('#c').boundingBox();
  await g.page.mouse.move(box.x + 30, box.y + 100);
  await g.page.mouse.down();
  await g.page.mouse.move(box.x + box.width * 0.8, box.y + 100, { steps: 5 });
  await g.page.mouse.up();
  const bs = await balls(g.page);
  assert.equal(bs.length, 1);
  assert.ok(Math.abs(bs[0].x - W * 0.8) < 30, `x=${bs[0].x}`);
  await g.close();
});

test('키보드: 화살표로 옮기고 스페이스로 떨어뜨린다', opt, async () => {
  const g = await openGame({ viewport: { width: 1280, height: 800 } });
  await place(g.page, []);
  for (let i = 0; i < 5; i++) await g.page.keyboard.press('ArrowLeft');
  await g.page.keyboard.press('Space');
  assert.equal((await balls(g.page)).length, 1);
  await g.close();
});

test('창 크기가 바뀌면(회전) 보드가 다시 맞춰지고 입력 좌표도 맞다', opt, async () => {
  const g = await openGame({ viewport: { width: 402, height: 874 }, touch: true });
  await g.page.setViewportSize({ width: 874, height: 402 });
  await g.page.waitForTimeout(200);
  await place(g.page, []);
  const { W } = await dims(g.page);
  const box = await g.page.locator('#c').boundingBox();
  assert.ok(box.y + box.height <= 402 + 1, '가로에서 보드가 화면 밖');
  await g.page.touchscreen.tap(box.x + box.width * 0.75, box.y + box.height * 0.5);
  const bs = await balls(g.page);
  assert.ok(bs.length === 1 && Math.abs(bs[0].x - W * 0.75) < 25, JSON.stringify(bs));
  await g.close();
});

test('멀티터치: 두 번째 손가락은 조준을 뺏거나 공을 떨어뜨리지 않는다', opt, async () => {
  const g = await openGame({ viewport: { width: 360, height: 780 }, touch: true });
  await place(g.page, []);
  const { W } = await dims(g.page);
  const box = await g.page.locator('#c').boundingBox();
  const at = f => ({ x: box.x + box.width * f, y: box.y + box.height * 0.4 });
  const cdp = await g.ctx.newCDPSession(g.page);
  const tp = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([id, f]) => ({ id, ...at(f) })) });
  await tp('touchStart', [[1, 0.2]]);              // 첫 손가락: 왼쪽
  await tp('touchStart', [[1, 0.2], [2, 0.8]]);    // 두 번째 손가락: 오른쪽
  await tp('touchMove', [[1, 0.2], [2, 0.9]]);
  await tp('touchEnd', [[2, 0.9]]);                // 두 번째 손가락 뗌 → 떨어지면 안 됨 (CDP touchEnd 는 떼는 점을 넘김)
  assert.equal((await balls(g.page)).length, 0, '두 번째 손가락을 떼자 떨어짐');
  await tp('touchMove', [[1, 0.3]]);
  await tp('touchEnd', [[1, 0.3]]);                 // 첫 손가락 뗌 → 첫 손가락 위치에 떨어짐
  const bs = await balls(g.page);
  assert.equal(bs.length, 1);
  assert.ok(Math.abs(bs[0].x - W * 0.3) < 25, `첫 손가락 위치(${W * 0.3})에 떨어져야 함: ${bs[0].x}`);
  await g.close();
});
