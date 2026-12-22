// 스크린샷 크게 보기 (앱 소개 페이지 공통)
// - .shot.has-img 안의 이미지를 누르면 화면 가득 크게 (shot-N.jpg → shot-N-large.jpg, 1080×1920)
// - 이전/다음 버튼, 휴대폰은 옆으로 밀어서 넘기기, 키보드 ← → Esc
// - 닫기: 닫기 버튼, 바깥 어두운 곳, 휴대폰 뒤로가기
(function () {
  var imgs = Array.prototype.slice.call(document.querySelectorAll('.shot.has-img img'));
  if (!imgs.length || !window.HTMLDialogElement) return;

  // 영어·일본어 페이지(<html lang="en|ja">)면 버튼 글자도 그 언어로
  var T = {
    en: { title: 'View screenshot', close: 'Close', prev: 'Prev', next: 'Next', view: 'View larger: ' },
    ja: { title: 'スクリーンショットを拡大', close: '閉じる', prev: '前へ', next: '次へ', view: '拡大表示：' }
  }[document.documentElement.lang] ||
    { title: '스크린샷 크게 보기', close: '닫기', prev: '이전', next: '다음', view: '크게 보기: ' };

  var dlg = document.createElement('dialog');
  dlg.className = 'viewer';
  dlg.setAttribute('aria-label', T.title);
  dlg.innerHTML =
    '<button type="button" class="v-close">' + T.close + ' <span aria-hidden="true">✕</span></button>' +
    '<img class="v-img" alt="">' +
    '<div class="v-nav">' +
    '<button type="button" class="v-prev"><span aria-hidden="true">‹</span> ' + T.prev + '</button>' +
    '<span class="v-count" aria-live="polite"></span>' +
    '<button type="button" class="v-next">' + T.next + ' <span aria-hidden="true">›</span></button>' +
    '</div>';
  document.body.appendChild(dlg);

  var big = dlg.querySelector('.v-img');
  var count = dlg.querySelector('.v-count');
  var prev = dlg.querySelector('.v-prev');
  var next = dlg.querySelector('.v-next');
  var cur = 0;

  function large(src) { return src.replace(/(\.\w+)$/, '-large$1'); }

  function show(i) {
    cur = (i + imgs.length) % imgs.length;
    var s = imgs[cur];
    big.src = large(s.getAttribute('src'));
    big.alt = s.alt;
    count.textContent = (cur + 1) + ' / ' + imgs.length;
    // 다음 장 미리 받기
    new Image().src = large(imgs[(cur + 1) % imgs.length].getAttribute('src'));
  }

  function open(i) {
    show(i);
    dlg.showModal();
    // 휴대폰 뒤로가기로 닫히게
    history.pushState({ viewer: true }, '');
  }

  // 닫기는 항상 뒤로가기를 거쳐서 (주소 기록이 남지 않게)
  function close() {
    if (history.state && history.state.viewer) history.back();
    else if (dlg.open) dlg.close();
  }
  window.addEventListener('popstate', function () { if (dlg.open) dlg.close(); });
  dlg.addEventListener('close', function () { imgs[cur].focus(); });
  dlg.addEventListener('cancel', function (e) { e.preventDefault(); close(); }); // Esc

  dlg.querySelector('.v-close').addEventListener('click', close);
  prev.addEventListener('click', function () { show(cur - 1); });
  next.addEventListener('click', function () { show(cur + 1); });
  // 이미지·버튼 밖(어두운 곳)을 누르면 닫기
  dlg.addEventListener('click', function (e) { if (e.target === dlg) close(); });
  dlg.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') show(cur - 1);
    else if (e.key === 'ArrowRight') show(cur + 1);
  });

  var sx = 0, sy = 0;
  dlg.addEventListener('touchstart', function (e) {
    if (e.touches.length !== 1) return;
    sx = e.touches[0].clientX; sy = e.touches[0].clientY;
  }, { passive: true });
  dlg.addEventListener('touchend', function (e) {
    var t = e.changedTouches[0];
    var dx = t.clientX - sx, dy = t.clientY - sy;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) show(cur + (dx < 0 ? 1 : -1));
  });

  imgs.forEach(function (img, i) {
    img.tabIndex = 0;
    img.setAttribute('role', 'button');
    img.setAttribute('aria-label', T.view + img.alt);
    img.addEventListener('click', function () { open(i); });
    img.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(i); }
    });
  });
})();
