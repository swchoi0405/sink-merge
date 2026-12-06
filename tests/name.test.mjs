// 앱 이름은 "머지": 페이지 제목, 설치 이름(manifest), 홈 화면 이름이 같다
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const man = JSON.parse(fs.readFileSync(new URL('../manifest.webmanifest', import.meta.url), 'utf8'));
test('앱 이름이 머지로 통일', () => {
  assert.match(html, /<title>머지<\/title>/);
  assert.match(html, /apple-mobile-web-app-title" content="머지"/);
  assert.equal(man.name, '머지');
  assert.equal(man.short_name, '머지');
  assert.doesNotMatch(html, /Sink &amp; Rise|떠오르는/);
});
