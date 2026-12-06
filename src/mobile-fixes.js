// 폰 브라우저 보정 (게임 로직과 무관, 다른 파일에 의존하지 않음)
(() => {
  /* 1) 더블탭 확대 막기
     iOS Safari 는 iOS 10부터 viewport 의 user-scalable=no / maximum-scale 을 무시한다.
     body 의 touch-action 도 버튼·글자 위 더블탭 확대를 다 막지 못해서, 두 번째 탭의 기본 동작(확대)을 직접 취소한다.
     버튼이었으면 click 은 대신 불러 준다. 캔버스 조작은 pointer 이벤트라 영향 없음. */
  let lastEnd = 0;
  document.addEventListener('touchend', e => {
    const now = e.timeStamp;
    if (now - lastEnd < 350 && e.cancelable) {
      e.preventDefault();
      const b = e.target.closest && e.target.closest('button,[role=button],a');
      if (b && !b.disabled) b.click();
    }
    lastEnd = now;
  }, { passive: false });
  document.addEventListener('dblclick', e => e.preventDefault(), { passive: false });
  // iOS 핀치(gesture*) 확대 막기
  for (const t of ['gesturestart', 'gesturechange', 'gestureend']) document.addEventListener(t, e => e.preventDefault(), { passive: false });

  /* 2) 그래도 확대됐다면 원래 배율로 되돌리기
     viewport meta 를 다시 써 주면 iOS 가 배율을 1로 다시 맞춘다 (실기기 확인 못 함) */
  const meta = document.querySelector('meta[name=viewport]');
  const vv = window.visualViewport;
  if (meta && vv) {
    const base = meta.content;
    let t = 0;
    vv.addEventListener('resize', () => {
      if (vv.scale <= 1.01) return;
      clearTimeout(t);
      t = setTimeout(() => { meta.content = base + ',x=1'; requestAnimationFrame(() => { meta.content = base; }); }, 150);
    });
  }

  /* 3) html 배경색 = 테마 배경색 (홈 화면 앱의 상태 표시줄 색, 화면 밖 여백 색이 이 값을 따름) */
  // body 배경은 0.4초 동안 바뀌므로(transition) 중간 색이 아니라 목표 색(inline style)을 쓰고, 끝날 때 한 번 더 맞춘다
  const syncBg = () => { document.documentElement.style.backgroundColor = document.body.style.backgroundColor || getComputedStyle(document.body).backgroundColor; };
  syncBg();
  new MutationObserver(syncBg).observe(document.body, { attributes: true, attributeFilter: ['style', 'class'] });
  document.body.addEventListener('transitionend', e => { if (e.target === document.body) syncBg(); });
})();
