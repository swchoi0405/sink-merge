# sink-merge (가제)

작을수록 무거운 머지 퍼즐 게임. 같은 열매 두 개가 닿으면 한 단계 큰 열매로 합쳐지고, 작은 열매는 바닥으로 가라앉고 큰 열매는 위로 떠오릅니다.

A merge puzzle where smaller is heavier: matching pieces merge into a bigger tier, small ones sink and big ones float.

- Stack: TypeScript + Matter.js (web) → Capacitor (mobile)
- Hosting: GitHub Pages
- Status: planning

## 테스트 (QA harness)

Playwright로 게임 HTML을 열어 `window.__game` 훅으로 자동 조작한다. CDN의 matter.js는 `node_modules` 사본으로 바꾸고 `Math.random`을 seed로 고정해 결과가 매번 같다.

```bash
npm install
npx playwright install chromium   # 처음 한 번
npm test                           # 기본 대상: ./index.html (없으면 건너뜀)
GAME_FILE=path/to/game.html npm test
npm run test:soak -- 20 4          # 자동 플레이 20판 + CPU 4배 느리게 한 프레임 측정
```

| 파일 | 확인하는 것 |
|---|---|
| `tests/merge.test.mjs` | 기본·동시(3개)·연쇄·최대 단계 합치기, 벽 밖 탈출, body 누수 |
| `tests/state.test.mjs` | 게임오버, 다시 하기, 투하 간격, 테마 6종 저장/복원, localStorage 막힘, 소리 끔 저장, 키보드, 최고 점수 저장 |
| `tests/layout-input.test.mjs` | 기기 10종 크기(세로·가로·Flip 커버·Fold), 터치 탭, 마우스 드래그, 회전 후 좌표 |
| `tests/audio.test.mjs` | 타이머 밀림 뒤 BGM 몰아치기, 화면 숨김 시 소리 정지 |
| `tests/soak.mjs` | 자동 플레이로 탈출·NaN·깊은 겹침·누수·step 시간·heap, 테마별 프레임 |

헤드리스 데스크톱 Chromium 결과다. 실제 폰의 FPS, 발열, 소리 지연은 측정 못 함.
