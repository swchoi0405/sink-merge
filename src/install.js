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
  btn.addEventListener('click', async () => {
    if (deferred) {
      deferred.prompt();
      try { const r = await deferred.userChoice; if (r.outcome === 'accepted') show(false); } catch (e) {}
      deferred = null;
    } else {
      tip.hidden = !tip.hidden;
    }
  });
  tip.addEventListener('click', () => { tip.hidden = true; });
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
}
