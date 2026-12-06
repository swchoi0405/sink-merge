# sink-merge (가제)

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
