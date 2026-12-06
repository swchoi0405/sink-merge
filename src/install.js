// 설치 버튼: Android/데스크톱 Chrome 은 beforeinstallprompt 로 바로 설치,
// iPhone/iPad 는 Safari 공유 메뉴의 "홈 화면에 추가" 안내를 띄운다. 이미 설치된 앱 화면에서는 숨긴다.
{
  const btn = document.getElementById('inst'), tip = document.getElementById('insttip');
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let deferred = null;
  const show = on => { btn.hidden = !on; };
  if (!standalone && ios) show(true);
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; if (!standalone) show(true); });
  addEventListener('appinstalled', () => { deferred = null; show(false); tip.hidden = true; });
  btn.addEventListener('click', () => {
    if (deferred) {
      const d = deferred; deferred = null;
      d.prompt();
      // 설치했든 취소했든 이 이벤트는 다시 못 쓴다. Chrome 이 다음 beforeinstallprompt 를 보낼 때까지 버튼을 숨긴다
      // (예전엔 취소 뒤 버튼이 남아 다음 클릭에 iPhone 용 Safari 안내가 떴음)
      show(false);
    } else if (ios) {
      tip.hidden = !tip.hidden;
    } else {
      show(false);
    }
  });
  tip.addEventListener('click', () => { tip.hidden = true; });
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
}
