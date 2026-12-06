// 페이지 구성 검사: 스크립트 경로, 폰 레이아웃 기본값, 기종별 미리보기
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const preview = fs.readFileSync(path.join(root, 'preview.html'), 'utf8');

test('index.html 이 부르는 로컬 스크립트가 모두 있다', () => {
  const srcs = [...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]);
  assert.ok(srcs.length >= 3);
  for (const s of srcs) {
    assert.ok(!/^https?:/.test(s), `외부 스크립트 없음: ${s}`);
    assert.ok(fs.existsSync(path.join(root, s)), s);
  }
});

test('폰 레이아웃 기본값: viewport-fit=cover, safe-area, touch 클래스', () => {
  assert.match(html, /viewport-fit=cover/);
  assert.match(html, /env\(safe-area-inset-bottom\)/);
  assert.match(html, /touch=1/);
});

test('미리보기에 주요 기종 크기가 있다', () => {
  for (const s of ['402,874', '440,956', '360,780', '412,891']) assert.ok(preview.includes(s), s);
  assert.match(preview, /index\.html\?touch=1/);
});
