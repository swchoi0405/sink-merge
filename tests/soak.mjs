// 자동 플레이 소크 테스트: 여러 판을 빠르게 돌려 물리 이상, 누수, 성능을 잰다.
// 사용: GAME_FILE=... node tests/soak.mjs [판 수=20] [CPU 느리게 배수=4]
import { openGame, closeBrowser, hasGame, GAME_FILE, dims } from './helpers.mjs';

const GAMES = +(process.argv[2] || 20), THROTTLE = +(process.argv[3] || 4);
if (!hasGame) { console.log('GAME_FILE 없음:', GAME_FILE); process.exit(0); }

export async function soak(page, games, policy = 'random') {
  const { W, H } = await dims(page);
  return page.evaluate(({ games, policy, W, H }) => {
    const g = window.__game, out = [];
    const { Composite } = Matter;
    for (let k = 0; k < games; k++) {
      g.reset();
      let t = 0, drops = 0, maxN = 0, maxTier = 0, escaped = 0, nan = 0, stepMax = 0, stepSum = 0, deep = 0, leak = 0;
      while (!g.over && t < 60 * 60 * 8) {
        if (g.hold) { g.setAim(policy === 'left' ? 30 : 20 + Math.random() * (W - 40)); g.drop(); drops++; }
        const s0 = performance.now(); g.step(); const dt = performance.now() - s0;
        stepMax = Math.max(stepMax, dt); stepSum += dt; t++;
        const bs = g.balls; maxN = Math.max(maxN, bs.length);
        if (t % 30 === 0) {
          for (const b of bs) {
            const r = g.T[b.tier].r, p = b.position;
            maxTier = Math.max(maxTier, b.tier);
            if (!isFinite(p.x) || !isFinite(p.y)) nan++;
            else if (p.x < -r || p.x > W + r || p.y > H + r) escaped++;
          }
          // 서로 깊이 파고든 쌍 (반지름 합의 40% 이상 겹침)
          for (let i = 0; i < bs.length; i++) for (let j = i + 1; j < bs.length; j++) {
            const a = bs[i], b = bs[j], d = Math.hypot(a.position.x - b.position.x, a.position.y - b.position.y), rs = g.T[a.tier].r + g.T[b.tier].r;
            if (d < rs * 0.6) deep++;
          }
          if (Composite.allBodies(g.engine.world).length !== bs.length + 3) leak++;
        }
      }
      out.push({ simSec: +(t / 60).toFixed(1), drops, maxN, maxTier, score: g.score, escaped, nan, deep, leak,
        stepAvgMs: +(stepSum / t).toFixed(3), stepMaxMs: +stepMax.toFixed(2), over: g.over });
    }
    return out;
  }, { games, policy, W, H });
}

const g = await openGame({ seed: 12345 });
const heap0 = await g.page.evaluate(() => performance.memory.usedJSHeapSize);
const res = await soak(g.page, GAMES);
await g.page.evaluate(() => window.gc?.());
const heap1 = await g.page.evaluate(() => performance.memory.usedJSHeapSize);
console.table(res);
const sum = k => res.reduce((a, r) => a + r[k], 0);
console.log(JSON.stringify({ games: GAMES, avgSimSec: +(sum('simSec') / GAMES).toFixed(1), avgScore: Math.round(sum('score') / GAMES),
  maxTier: Math.max(...res.map(r => r.maxTier)), escaped: sum('escaped'), nan: sum('nan'), deepOverlapSamples: sum('deep'), leakSamples: sum('leak'),
  stepMaxMs: Math.max(...res.map(r => r.stepMaxMs)), heapMB: [+(heap0 / 1e6).toFixed(1), +(heap1 / 1e6).toFixed(1)] }));

// 실제 그리기 포함 프레임 시간 (CPU 느리게 하여 중급 폰 흉내. 실기기 값 아님)
const cdp = await g.ctx.newCDPSession(g.page);
await cdp.send('Emulation.setCPUThrottlingRate', { rate: THROTTLE });
for (const theme of ['sea', 'star', 'bread', 'fruit', 'ball', 'cloud']) {
  await g.page.evaluate(th => { const G = window.__game; G.setTheme(th); G.reset();
    for (let i = 0; i < 40; i++) G.makeBall(i % 8, 30 + (i * 53) % 360, 580 - Math.floor(i / 7) * 60); }, theme);
  const f = await g.page.evaluate(() => new Promise(res => { const ts = []; const tick = n => { ts.push(n); if (ts.length < 121) requestAnimationFrame(tick); else {
    const d = ts.slice(1).map((v, i) => v - ts[i]).sort((a, b) => a - b); res({ fpsAvg: +(1000 / (d.reduce((a, b) => a + b) / d.length)).toFixed(1), p95ms: +d[Math.floor(d.length * .95)].toFixed(1) }); } }; requestAnimationFrame(tick); }));
  console.log('frame', theme, `cpu x${THROTTLE}`, JSON.stringify(f));
}
await g.close(); await closeBrowser();
