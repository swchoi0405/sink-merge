// 공 그림 캐시(sprite)가 직접 그린 것과 같아 보이는지, 그리고 더 빠른지
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { openGame, closeBrowser, hasGame, place, dims } from './helpers.mjs';

after(closeBrowser);
const opt = { skip: !hasGame && 'GAME_FILE 없음' };

async function snap(g, noSprite) {
  await g.page.evaluate(v => { window.NO_SPRITE = v; }, noSprite);
  await g.page.clock.runFor(50); // 프레임 몇 장
  // 공 원판 안쪽(테두리 3px 제외) 픽셀만 모은다. 배경 기포는 매 프레임 움직여서 비교에서 뺀다
  return g.page.evaluate(() => {
    const c = document.getElementById('c'), k = c.width / 420 * 0 + c.width / (parseFloat(c.style.width) || c.width) * (parseFloat(c.style.width) / window.__W);
    const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, out = [];
    for (const b of window.__game.balls) {
      const R = window.__game.T[b.tier].r * k - 3, cx = b.position.x * k, cy = b.position.y * k;
      for (let y = Math.ceil(cy - R); y < cy + R; y++) for (let x = Math.ceil(cx - R); x < cx + R; x++)
        if ((x - cx) ** 2 + (y - cy) ** 2 < R * R) { const i = (y * c.width + x) * 4; out.push(d[i], d[i + 1], d[i + 2]); }
    }
    return out;
  });
}
// 크게 다른 픽셀 비율(%): 한 채널이라도 60 넘게 다르면. 가장자리 안티에일리어싱 차이(작은 값)는 무시된다
const diff = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 3) if (Math.abs(a[i] - b[i]) > 60 || Math.abs(a[i + 1] - b[i + 1]) > 60 || Math.abs(a[i + 2] - b[i + 2]) > 60) n++; return n / (a.length / 3) * 100; };

test('캐시 그림 = 직접 그림 (테마 6종, 회전·크기 여러 개)', opt, async () => {
  const g = await openGame({ viewport: { width: 402, height: 874 }, dpr: 2 });
  await g.page.clock.install({ time: 0 });
  await g.page.clock.pauseAt(1000);
  const { W, H } = await dims(g.page);
  await g.page.evaluate(W => { window.__W = W; }, W);
  const ids = await g.page.$$eval('[data-t]', bs => [...new Set(bs.map(b => b.dataset.t))]);
  for (const id of ids) {
    await g.page.evaluate(({ id, H }) => { const G = window.__game; G.setTheme(id); G.reset();
      const { Body } = Matter; let i = 0;
      for (const t of [0, 2, 4, 5, 6, 8]) { const b = G.makeBall(t, 70 + (i % 3) * 140, H - 90 - Math.floor(i / 3) * 200); Body.setStatic(b, true); Body.setAngle(b, i * 0.9); i++; }
    }, { id, H });
    const base1 = await snap(g, true), base2 = await snap(g, true), fast = await snap(g, false);
    const noise = diff(base1, base2), d = diff(base1, fast);
    // 민감도 확인: 공 하나를 0.3rad 더 돌리면 차이가 확실히 커야 함
    await g.page.evaluate(() => { const b = window.__game.balls[1]; Matter.Body.setAngle(b, b.angle + 0.3); });
    const rot = diff(base1, await snap(g, true));
    await g.page.evaluate(() => { const b = window.__game.balls[1]; Matter.Body.setAngle(b, b.angle - 0.3); });
    if (process.env.VERBOSE) console.log(id, { noise: +noise.toFixed(3), cache: +d.toFixed(3), rotated: +rot.toFixed(3), px: base1.length / 3 });
    assert.ok(base1.length > 10000, '비교할 픽셀이 너무 적음');
    if (id === 'sea') assert.ok(rot > d * 5, `${id}: 검사가 둔함 (회전 ${rot.toFixed(2)} vs 캐시 ${d.toFixed(2)})`);
    assert.ok(d < 0.3, `${id}: 캐시 그림이 직접 그린 것과 다름 (크게 다른 픽셀 ${d.toFixed(2)}%)`);
  }
  assert.deepEqual(g.errors, []); await g.close();
});
