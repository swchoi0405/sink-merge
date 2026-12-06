// PWA 검사: manifest, 아이콘 크기, service worker 규칙
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f));
const pngSize = buf => [buf.readUInt32BE(16), buf.readUInt32BE(20)];

test('manifest 가 설치에 필요한 값을 가진다', () => {
  const m = JSON.parse(read('manifest.webmanifest'));
  assert.ok(m.name && m.short_name);
  assert.strictEqual(m.display, 'standalone');
  assert.strictEqual(m.start_url, './');
  const sizes = m.icons.map(i => i.sizes);
  assert.ok(sizes.includes('192x192') && sizes.includes('512x512'));
  assert.ok(m.icons.some(i => i.purpose === 'maskable'));
  for (const i of m.icons) {
    const [w, h] = pngSize(read(i.src));
    assert.strictEqual(`${w}x${h}`, i.sizes, i.src);
  }
});

test('index.html 이 manifest 와 iPhone 아이콘을 연결한다', () => {
  const html = read('index.html').toString();
  assert.match(html, /rel="manifest" href="manifest.webmanifest"/);
  const m = html.match(/rel="apple-touch-icon" href="([^"]+)"/);
  assert.ok(m);
  assert.deepStrictEqual(pngSize(read(m[1])), [180, 180]);
  assert.match(html, /id="inst"[^>]*hidden/, '설치 버튼은 처음엔 숨김');
});

test('service worker: network-first, no-cache, 자기 접두사 캐시만 정리', () => {
  const sw = read('sw.js').toString();
  assert.match(sw, /cache: 'no-cache'/);
  assert.match(sw, /k\.startsWith\(PREFIX\) && k !== CACHE/);
  const core = eval(sw.match(/const CORE = (\[[\s\S]*?\]);/)[1]);
  for (const f of core) if (f !== './') assert.ok(fs.existsSync(path.join(root, f)), f);
});
