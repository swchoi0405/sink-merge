// 폰 브라우저 보정: 더블탭 확대, 아이폰 상단 상태 표시줄 띠
// Chromium 으로 iOS Safari 의 확대·흐림 자체는 재현 못 한다. 그래서 막는 장치가 제대로 걸려 있는지를 본다.
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { openGame, closeBrowser, hasGame } from './helpers.mjs';

after(closeBrowser);
const opt = { skip: !hasGame && 'GAME_FILE 없음' };

test('빠른 두 번째 탭은 기본 동작(확대)이 취소되고, 버튼이면 click 은 그대로 된다', opt, async () => {
  const g = await openGame({ viewport: { width: 402, height: 874 }, touch: true });
  const r = await g.page.evaluate(() => {
    const fire = (el, t) => { const e = new TouchEvent('touchend', { bubbles: true, cancelable: true }); Object.defineProperty(e, 'timeStamp', { value: t }); el.dispatchEvent(e); return e.defaultPrevented; };
    const h1 = document.querySelector('h1') || document.body;
    const slow = [fire(h1, 1000), fire(h1, 2000)];
    const fast = [fire(h1, 3000), fire(h1, 3200)];
    const snd = document.getElementById('snd'); let clicks = 0; snd.addEventListener('click', () => clicks++);
    const btn = [fire(snd, 5000), fire(snd, 5200)];
    const dbl = new MouseEvent('dblclick', { bubbles: true, cancelable: true }); h1.dispatchEvent(dbl);
    const ges = new Event('gesturestart', { bubbles: true, cancelable: true }); document.body.dispatchEvent(ges);
    return { slow, fast, btn, clicks, dbl: dbl.defaultPrevented, ges: ges.defaultPrevented };
  });
  assert.deepEqual(r.slow, [false, false], '느린 탭은 건드리지 않음');
  assert.deepEqual(r.fast, [false, true], '350ms 안의 두 번째 탭은 취소');
  assert.deepEqual(r.btn, [false, true]);
  assert.equal(r.clicks, 1, '두 번째 탭의 버튼 click 이 대신 불려야 함');
  assert.equal(r.dbl, true); assert.equal(r.ges, true);
  await g.close();
});

test('touch-action: 페이지는 manipulation 이하, 캔버스는 none', opt, async () => {
  const g = await openGame({ touch: true });
  const ta = await g.page.evaluate(() => ({ html: getComputedStyle(document.documentElement).touchAction, cv: getComputedStyle(document.getElementById('c')).touchAction }));
  assert.match(ta.html, /manipulation|none/); assert.equal(ta.cv, 'none');
  await g.close();
});

test('viewport: 확대 금지 + viewport-fit=cover, 홈 화면 앱 상태 표시줄은 불투명(흐림 밖)', opt, async () => {
  const g = await openGame();
  const m = await g.page.evaluate(() => ({ vp: document.querySelector('meta[name=viewport]').content,
    sb: document.querySelector('meta[name=apple-mobile-web-app-status-bar-style]')?.content }));
  assert.match(m.vp, /maximum-scale=1/); assert.match(m.vp, /user-scalable=no/); assert.match(m.vp, /viewport-fit=cover/);
  // black-translucent 면 iOS 26+ 홈 화면 앱에서 머리글이 시스템 흐림 아래로 들어간다 (사용자 아이폰에서 재현)
  assert.equal(m.sb, undefined, 'apple-mobile-web-app-status-bar-style 을 넣지 말 것');
  await g.close();
});

test('상단 띠: 맨 위 가장자리에 붙은 전체 폭 불투명 고정 요소, 테마마다 페이지 배경색과 같다', opt, async () => {
  const g = await openGame({ viewport: { width: 402, height: 874 }, touch: true });
  const ids = await g.page.$$eval('[data-t]', bs => [...new Set(bs.map(b => b.dataset.t))]);
  for (const id of ids.length ? ids : ['sea']) {
    await g.page.evaluate(id => window.__game.setTheme(id), id);
    const s = await g.page.evaluate(() => {
      // pointer-events:none 이라 elementFromPoint 로는 안 잡힌다: 맨 위에 붙은 fixed 요소를 찾는다
      const el = [...document.body.querySelectorAll('*')].find(e => { const c = getComputedStyle(e); return c.position === 'fixed' && e.getBoundingClientRect().top === 0 && +c.zIndex > 1000; }) || document.body; const cs = getComputedStyle(el); const r = el.getBoundingClientRect();
      return { pos: cs.position, top: r.top, w: r.width, h: r.height, bg: cs.backgroundColor, body: getComputedStyle(document.body).backgroundColor, pe: cs.pointerEvents };
    });
    assert.equal(s.pos, 'fixed', `${id}: 맨 위 요소가 고정 요소가 아님`);
    assert.ok(s.top === 0 && s.w >= 402, `${id}: ${JSON.stringify(s)}`); // 높이는 safe-area-inset-top (데스크톱 0, 아이폰 상태 표시줄 높이)
    assert.equal(s.bg, s.body, `${id}: 띠 색이 배경과 다름`);
    assert.ok(!/rgba\(.*, 0(\.\d+)?\)$/.test(s.bg), `${id}: 띠가 투명`);
    assert.equal(s.pe, 'none');
  }
  const css = await g.page.evaluate(() => [...document.querySelectorAll("style")].map(s => s.textContent).join("\n"));
  assert.match(css, /safe-top[^}]*height:\s*env\(safe-area-inset-top\)/);
  await g.close();
});

test('홈 화면 앱: html 배경이 테마 배경을 따라가고, 예전 설치본을 위한 상단 여백 규칙이 있다', opt, async () => {
  const g = await openGame();
  const ids = await g.page.$$eval('[data-t]', bs => [...new Set(bs.map(b => b.dataset.t))]);
  for (const id of ids) {
    await g.page.evaluate(id => window.__game.setTheme(id), id);
    await g.page.waitForTimeout(450); // body 배경 transition(0.4초) 끝난 뒤 비교
    const c = await g.page.evaluate(() => [getComputedStyle(document.documentElement).backgroundColor, getComputedStyle(document.body).backgroundColor]);
    assert.equal(c[0], c[1], `${id}: html 배경 ${c[0]} ≠ body ${c[1]}`);
  }
  const css = await g.page.evaluate(() => [...document.querySelectorAll('style')].map(s => s.textContent).join('\n'));
  assert.match(css, /@media \(display-mode:\s*standalone\)\{\.app\{padding-top:36px\}/);
  await g.close();
});

test('홈 화면 앱(?standalone=1 로 흉내): 머리글 위에 시스템 흐림(~25pt)을 피할 여백이 있다', opt, async () => {
  const g = await openGame({ viewport: { width: 402, height: 874 }, touch: true, query: '?standalone=1' });
  const top = await g.page.evaluate(() => Math.min(...[...document.querySelectorAll('.hud *')].filter(e => e.offsetParent).map(e => e.getBoundingClientRect().top)));
  assert.ok(top >= 34, `머리글 맨 위가 ${top}px (흐림 영역 안)`);
  await g.close();
});

test('테마를 손가락으로 고르고 닫으면 메뉴 버튼에 포커스 테두리가 남지 않고, 키보드 Escape 면 메뉴로 돌아간다', opt, async () => {
  // 테마 잠금이 생겨서 모든 테마를 연 상태로 확인 (포커스 동작만 보는 테스트)
  const g = await openGame({ viewport: { width: 402, height: 874 }, touch: true, storage: { 'merge-unlocked': JSON.stringify(['ball', 'sea', 'bread', 'cloud', 'fruit', 'star']) } });
  await g.page.tap('#menu');
  await g.page.locator('#themes button').nth(1).tap();
  assert.notEqual(await g.page.evaluate(() => document.activeElement.id), 'menu');
  await g.page.keyboard.press('Tab'); // 키보드 사용으로 전환
  await g.page.evaluate(() => document.getElementById('menu').click());
  await g.page.keyboard.press('Escape');
  assert.equal(await g.page.evaluate(() => document.activeElement.id), 'menu');
  await g.close();
});
