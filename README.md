# 머지 (저장소 이름: sink-merge)

작을수록 무거운 머지 퍼즐 게임. 같은 단계 두 개가 닿으면 한 단계 큰 것으로 합쳐지고, 크기와 무게가 반비례해서 작고 무거운 것이 크고 가벼운 것 아래로 파고듭니다.

A merge puzzle where smaller is heavier: matching pieces merge into a bigger tier, and small heavy pieces dig under big light ones.

- 플레이: GitHub Pages (`main` / root) 의 `index.html`
- 기종별 미리보기: `preview.html` (iPhone, Galaxy, Z Flip7/Fold7 크기를 나란히)
- 테마 6종: 심해, 별, 빵, 과일, 공, 하늘 (BGM과 효과음도 테마마다 다름, Web Audio로 즉석 합성)

## 구조

- `index.html` 화면과 스타일
- `src/data.js` 단계 크기·무게, 난이도, 테마, BGM 설정
- `src/game.js` 물리(Matter.js), 그리기, 소리, 입력
- `vendor/matter.min.js` Matter.js 0.19.0 (MIT, `vendor/matter-LICENSE.txt`)

빌드 도구 없음 (vanilla JS + Canvas). 

## 테스트

```
npm test
```

Node 18 이상. 브라우저 없이 데이터 규칙(크기·무게 반비례, 테마 11단계, 사각파 미사용)과 페이지 구성을 검사합니다.

### 브라우저 테스트 (QA harness, `tests/`)

Playwright로 실제 게임을 열어 `window.__game` 훅으로 자동 조작합니다. `Math.random`을 seed로 고정해 매번 같은 판이 나옵니다. Playwright가 없으면 이 테스트들은 건너뜁니다.

```
npm install                        # playwright 설치 (처음 한 번)
npx playwright install chromium    # 브라우저 (처음 한 번)
npm test                           # 위 검사 + 브라우저 테스트 31개 (대상: ./index.html)
GAME_FILE=다른/게임.html npm test   # 다른 HTML 검사
npm run test:soak -- 20 4          # 자동 플레이 20판 + CPU 4배 느리게 한 프레임 측정
```

| 파일 | 확인하는 것 |
|---|---|
| `tests/merge.test.mjs` | 기본·동시(3개)·연쇄·최대 단계 합치기, 벽 밖 탈출, body 누수 |
| `tests/state.test.mjs` | 게임오버, 다시 하기, 투하 간격, 테마 6종 저장/복원, localStorage 막힘, 소리 끔 저장, 키보드, 최고 점수 저장 |
| `tests/layout-input.test.mjs` | 기기 10종 크기(세로·가로·Flip 커버·Fold), 터치 탭, 마우스 드래그, 회전 뒤 좌표 |
| `tests/audio.test.mjs` | 타이머 밀림 뒤 BGM 몰아치기, 화면 숨김 시 소리 정지 |
| `tests/soak.mjs` | 자동 플레이로 탈출·NaN·깊은 겹침·누수·step 시간·heap, 테마별 프레임 |

헤드리스 데스크톱 Chromium 결과입니다. 실제 폰의 FPS, 발열, 소리 지연은 측정 못 함.
