// 공용 테스트 도우미: Playwright로 게임 HTML을 열고 window.__game 훅으로 조작한다.
// - GAME_FILE 환경변수: 테스트할 HTML (기본 ./index.html)
// - 게임 HTML이 있는 폴더의 파일(src/*.js 등)을 그대로 내준다. CDN의 matter.js는 vendor 사본으로,
//   웹폰트는 빈 응답으로 바꿔 오프라인에서도 같게 돈다.
// - Math.random을 seed로 고정해 같은 입력이면 같은 판이 나온다.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const GAME_FILE = path.resolve(root, process.env.GAME_FILE || 'index.html');
const GAME_DIR = path.dirname(GAME_FILE);
const MATTER = fs.readFileSync(path.join(root, 'vendor/matter.min.js'));
let pw = null;
try { pw = createRequire(import.meta.url)('playwright'); } catch { console.log('# playwright 없음: 브라우저 테스트 건너뜀 (npm install)'); }
export const hasGame = !!pw && fs.existsSync(GAME_FILE);
const TYPES = { '.html': 'text/html', '.js': 'application/javascript', '.mjs': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml' };
export const ORIGIN = 'http://game.test';

let browser;
export async function getBrowser() {
  browser ??= await pw.chromium.launch({ args: ['--enable-precise-memory-info', '--js-flags=--expose-gc', '--autoplay-policy=no-user-gesture-required'] });
  return browser;
}
export async function closeBrowser() { await browser?.close(); browser = undefined; }

const seedScript = seed => `(() => { let s = ${seed >>> 0} || 1;
  Math.random = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; })();`;

/** 게임 페이지를 연다. opts: seed, viewport, touch, storage({key:val}), noStorage, query, init(페이지 스크립트보다 먼저 실행할 함수) */
export async function openGame(opts = {}) {
  const b = await getBrowser();
  const ctx = await b.newContext({
    viewport: opts.viewport || { width: 402, height: 874 },
    hasTouch: !!opts.touch, isMobile: !!opts.touch, deviceScaleFactor: opts.dpr || 1,
    ...(opts.userAgent ? { userAgent: opts.userAgent } : {}),
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await ctx.route('**/*', route => {
    const u = route.request().url();
    if (u.startsWith(ORIGIN + '/')) {
      const rel = decodeURIComponent(new URL(u).pathname).replace(/^\/+/, '') || 'index.html';
      const f = rel === 'index.html' ? GAME_FILE : path.join(GAME_DIR, rel);
      if (!f.startsWith(GAME_DIR) || !fs.existsSync(f)) return route.fulfill({ status: 404, body: '' });
      return route.fulfill({ body: fs.readFileSync(f), contentType: TYPES[path.extname(f)] || 'application/octet-stream' });
    }
    if (/matter(\.min)?\.js/.test(u)) return route.fulfill({ body: MATTER, contentType: 'application/javascript' });
    if (/fonts\.(googleapis|gstatic)/.test(u)) return route.fulfill({ body: '', contentType: 'text/css' });
    return route.abort();
  });
  await page.addInitScript(seedScript(opts.seed ?? 1));
  if (opts.init) await page.addInitScript(opts.init);
  if (opts.noStorage) await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('denied', 'SecurityError'); } });
  });
  if (opts.storage) await page.addInitScript(s => { for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v); }, opts.storage);
  await page.goto(ORIGIN + '/index.html' + (opts.query || ''));
  await page.waitForFunction(() => window.__game);
  return { page, ctx, errors, close: () => ctx.close() };
}

/** 시뮬레이션을 n 스텝(1/60초) 직접 진행 */
export const steps = (page, n) => page.evaluate(n => { for (let i = 0; i < n; i++) window.__game.step(); }, n);

/** 화면 위 공 목록 */
export const balls = page => page.evaluate(() => window.__game.balls.map(b => ({
  t: b.tier, x: b.position.x, y: b.position.y, vx: b.velocity.x, vy: b.velocity.y })));

/** 판을 비우고 지정한 공만 놓는다 [[tier,x,y],...] */
export const place = (page, list) => page.evaluate(list => {
  const g = window.__game; g.reset();
  for (const [t, x, y] of list) g.makeBall(t, x, y);
}, list);

/** 상자 크기 {W,H}: 벽 body 위치로 계산 (게임 쪽 상수가 바뀌어도 테스트가 따라감) */
export const dims = page => page.evaluate(() => {
  const st = Matter.Composite.allBodies(window.__game.engine.world).filter(b => b.isStatic);
  const floor = st.reduce((a, b) => (b.position.y > a.position.y ? b : a));
  const right = st.reduce((a, b) => (b.position.x > a.position.x ? b : a));
  return { W: Math.round(right.position.x - 40), H: Math.round(floor.position.y - 40) };
});
