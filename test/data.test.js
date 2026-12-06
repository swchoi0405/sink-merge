// 게임 데이터 규칙 검사: 브라우저 없이 node --test 로 실행
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const dataSrc = fs.readFileSync(path.join(root, 'src/data.js'), 'utf8');
const gameSrc = fs.readFileSync(path.join(root, 'src/game.js'), 'utf8');
const D = vm.runInNewContext(dataSrc + ';({W,H,MASS_P,DIFF,T,THEMES,MUS})');

test('단계는 11개이고 클수록 반지름이 커진다', () => {
  assert.strictEqual(D.T.length, 11);
  for (let i = 1; i < D.T.length; i++) assert.ok(D.T[i].r > D.T[i - 1].r, `tier ${i}`);
});

test('작을수록 무겁다: 질량은 크기에 반비례해서 단계마다 줄어든다', () => {
  const m = D.T.map(d => Math.pow(D.T[0].r / d.r, D.MASS_P));
  for (let i = 1; i < m.length; i++) assert.ok(m[i] < m[i - 1], `tier ${i}`);
  assert.strictEqual(D.MASS_P, 1);
});

test('가장 큰 단계도 상자 안에 들어간다', () => {
  const big = D.T[D.T.length - 1].r * 2;
  assert.ok(big < D.W, `지름 ${big} < 폭 ${D.W}`);
  assert.ok(big < D.H, `지름 ${big} < 높이 ${D.H}`);
});

test('난이도 값이 유효하다', () => {
  assert.ok(D.DIFF.weights.every(w => w > 0));
  assert.ok(D.DIFF.minCap < D.DIFF.weights.length);
  assert.ok(D.DIFF.dangerMs >= 1000, '위험선 유예가 너무 짧으면 억울한 게임오버가 생김');
});

test('모든 테마가 11단계 이름과 색, BGM을 가진다', () => {
  const ids = Object.keys(D.THEMES);
  assert.deepStrictEqual(ids.sort(), ['ball', 'bread', 'cloud', 'fruit', 'sea', 'star']);
  for (const id of ids) {
    const th = D.THEMES[id];
    assert.ok(th.label && th.title && th.over, id);
    assert.ok(!th.label.includes('→'), `${id} 이름은 한 단어`);
    assert.strictEqual(th.tiers.length, 11, id);
    for (const [n, c] of th.tiers) {
      assert.ok(n.length > 0, id);
      assert.match(c, /^#[0-9a-f]{6}$/i, `${id} ${n}`);
    }
    assert.ok(D.MUS[id], `${id} BGM`);
    assert.ok(gameSrc.includes(` ${D.MUS[id].style}(m,i,bar,ch,t,sp)`), `${id} style ${D.MUS[id].style}`);
  }
});

test('귀를 찌르는 사각파(square) 소리를 쓰지 않는다', () => {
  assert.ok(!/'square'/.test(gameSrc + dataSrc));
});
