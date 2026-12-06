// 화면 구성 검사: 한 줄 HUD, 테마 바텀시트, 하단 여백
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const game = fs.readFileSync(path.join(root, 'src/game.js'), 'utf8');

test('HUD 한 줄에 테마·점수·다음·설치·다시 시작·소리 버튼이 있다', () => {
  for (const id of ['menu', 'score', 'nx', 'inst', 'restart', 'snd']) assert.match(html, new RegExp(`id="${id}"`), id);
  assert.match(html, /id="sheet"[^>]*role="dialog"/, '테마는 바텀시트');
});

test('하단 진화 줄은 제스처 바 위로 12px 이상 띄운다', () => {
  assert.match(html, /\.app\{[^}]*padding:[^;}]* 12px\}/);
  assert.match(html, /env\(safe-area-inset-bottom\)/);
});

test('얼굴은 회전과 상관없이 똑바로, 유리 광택은 쓰지 않는다', () => {
  assert.match(game, /function ball\(g,t,r,alpha=1,ang=0,mood=''\)/);
  assert.ok(!/\/\/ 광택/.test(game));
});

test('다시 시작은 테마 창이 아니라 기본 화면(HUD)에 있다', () => {
  const hud = html.slice(html.indexOf('<header class="hud"'), html.indexOf('</header>'));
  assert.match(hud, /id="restart"/);
  const sheet = html.slice(html.indexOf('id="sheet"'));
  assert.ok(!/id="restart"/.test(sheet));
});
