// 히든 미션: 마지막(11번째) 단계 두 개를 합치면 테마마다 축하 (배너·배지 저장). 점수·테마 깨기는 그대로
import test from 'node:test';
import assert from 'node:assert/strict';
import { openGame, closeBrowser, hasGame, steps, dims, place } from './helpers.mjs';
const opt = { skip: !hasGame && 'Playwright 없음' };
test.after(closeBrowser);
const ALL = ['ball', 'sea', 'bread', 'cloud', 'fruit', 'star'];
const allOpen = { 'merge-unlocked': JSON.stringify(ALL) };

test('마지막 단계 두 개를 합치면 히든 미션 배너와 ★ 배지, 테마마다', opt, async () => {
  const g = await openGame({ storage: allOpen });
  for (const id of ALL) {
    await g.page.evaluate(id => window.__game.setTheme(id), id);
    const { H } = await dims(g.page);
    const r = await g.page.evaluate(async H => {
      const G = window.__game, top = G.T.length - 1, R = G.T[top].r;
      G.reset(); const s0 = G.score;
      G.makeBall(top, 130, H - R); G.makeBall(top, 130 + R * 1.9, H - R);
      for (let i = 0; i < 90 && G.balls.length > 0; i++) G.step();
      return { left: G.balls.length, dscore: G.score - s0, on: document.getElementById('egg').classList.contains('on'),
        name: document.getElementById('eggn').textContent, line: document.getElementById('eggl').textContent, eggs: G.eggs };
    }, H);
    assert.equal(r.left, 0, `${id}: 두 개가 합쳐져 사라져야 함`);
    assert.ok(r.dscore >= 200, `${id}: 점수 +200은 그대로 (${r.dscore})`);
    assert.equal(r.on, true, `${id}: 배너가 떠야 함`);
    assert.ok(r.name.length > 0 && /처음 발견/.test(r.line), `${id}: ${r.name} / ${r.line}`);
    assert.equal(r.eggs[id], 1);
  }
  const saved = await g.page.evaluate(() => JSON.parse(localStorage.getItem('merge-egg')));
  assert.deepEqual(Object.keys(saved).sort(), [...ALL].sort());
  // 두 번째부터는 "처음 발견" 문구 없이 축하만
  await g.page.evaluate(() => window.__game.setTheme('ball'));
  const { H } = await dims(g.page);
  const line = await g.page.evaluate(H => { const G = window.__game, top = G.T.length - 1, R = G.T[top].r; G.reset();
    G.makeBall(top, 130, H - R); G.makeBall(top, 130 + R * 1.9, H - R); for (let i = 0; i < 90 && G.balls.length; i++) G.step();
    return document.getElementById('eggl').textContent; }, H);
  assert.doesNotMatch(line, /처음 발견/);
  await g.close();
});

test('배지는 테마 카드에 보이고, 다시 열어도 저장되어 있다', opt, async () => {
  const g = await openGame({ storage: { ...allOpen, 'merge-egg': JSON.stringify({ sea: 1 }) } });
  await g.page.click('#menu');
  const badges = await g.page.$$eval('#themes .tcard', cs => cs.map(c => [c.dataset.t, !!c.querySelector('.eggb')]));
  assert.deepEqual(badges.filter(b => b[1]).map(b => b[0]), ['sea']);
  await g.close();
});

test('일반 합치기(10단계 두 개 전 단계)는 히든 미션이 아니고, 테마 깨기도 그대로', opt, async () => {
  const g = await openGame({ storage: allOpen });
  const { H } = await dims(g.page);
  const r = await g.page.evaluate(H => { const G = window.__game, t = G.T.length - 2, R = G.T[t].r; G.setTheme('ball'); G.reset();
    G.makeBall(t, 130, H - R); G.makeBall(t, 130 + R * 1.9, H - R); for (let i = 0; i < 90 && G.balls.length > 1; i++) G.step();
    return { egg: document.getElementById('egg').classList.contains('on'), eggs: G.eggs, cleared: G.cleared, maxTier: G.maxTier }; }, H);
  assert.equal(r.egg, false); assert.deepEqual(r.eggs, {});
  assert.equal(r.maxTier, 10); assert.deepEqual(r.cleared, ['ball'], '11번째를 만들면 원래대로 테마 깨기');
  await g.close();
});

test('손상된 저장값이 있어도 열린다', opt, async () => {
  const g = await openGame({ storage: { 'merge-egg': '{"__proto__":1,"zzz":1,"sea":"x"}' } });
  assert.deepEqual(await g.page.evaluate(() => window.__game.eggs), {});
  assert.deepEqual(g.errors, []);
  await g.close();
});
