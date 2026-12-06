// 나오는 공 순서 규칙: 첫 공은 가장 작은 단계, 다음 공은 바로 전 공보다 최대 한 단계 위까지만
// 예) 111 22 2222 3 4444 121 은 되고, 1432 나 1324 처럼 건너뛰면 안 된다
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { openGame, closeBrowser, hasGame } from './helpers.mjs';

after(closeBrowser);
const opt = { skip: !hasGame && 'GAME_FILE 없음' };

// 판을 여러 번 새로 시작하면서, 떨어뜨리는 공 단계 순서를 모은다
async function sequences(page, games, drops) {
  return page.evaluate(([games, drops]) => {
    const g = window.__game, out = [];
    for (let k = 0; k < games; k++) {
      g.reset(); const s = [];
      for (let i = 0; i < drops; i++) {
        for (let w = 0; w < 60 && !g.hold; w++) g.step();
        if (!g.hold || g.over) break;
        s.push(g.hold.t); g.setAim(40 + (i * 97) % 340); g.drop(); g.step();
      }
      out.push(s);
    }
    return out;
  }, [games, drops]);
}

test('첫 공은 늘 가장 작은 단계', opt, async () => {
  const g = await openGame({ seed: 7 });
  const seqs = await sequences(g.page, 60, 1);
  assert.ok(seqs.every(s => s[0] === 0), JSON.stringify(seqs.map(s => s[0])));
  await g.close();
});

test('다음 공은 바로 전 공보다 한 단계 넘게 커지지 않는다', opt, async () => {
  const g = await openGame({ seed: 11 });
  const seqs = await sequences(g.page, 20, 40);
  let checked = 0;
  for (const s of seqs) for (let i = 1; i < s.length; i++) { assert.ok(s[i] <= s[i - 1] + 1, `${s.join('')} @${i}`); checked++; }
  assert.ok(checked > 300, `검사한 쌍 ${checked}`);
  // 규칙 안에서는 여전히 랜덤: 같은 단계 반복, 한 단계 오르기, 내려가기가 모두 나온다
  const all = seqs.flatMap(s => s.slice(1).map((t, i) => Math.sign(t - s[i])));
  for (const d of [-1, 0, 1]) assert.ok(all.includes(d), `변화 ${d}`);
  await g.close();
});

test('아래 단계 줄: 시작하면 가장 작은 단계만 보인다', opt, async () => {
  const g = await openGame({ seed: 3 });
  await g.page.evaluate(() => { window.__game.reset(); for (let i = 0; i < 3; i++) window.__game.step(); });
  await g.page.waitForTimeout(100);
  const titles = await g.page.$$eval('#chain canvas', cs => cs.map(c => c.title));
  assert.equal(titles.filter(t => t !== '???').length, 1, titles.join(','));
  await g.close();
});
