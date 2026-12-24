// 앱에서 연 공지사항·개인정보처리방침 (주소 끝에 ?app=1)
// - "← ○○ 소개로" 버튼을 숨김 (style.css의 html.in-app). 앱으로는 화면 위 닫기(X)로 돌아감
// - 공지사항 ↔ 방침, 언어를 바꿔도 계속 숨겨지게 그 링크에도 ?app=1을 붙임
// - 왼쪽 위 로고는 모양만 두고 눌리지 않게 함 (홈페이지로 빠져 헷갈리지 않게)
// - ?app=1이 없는 주소는 평소처럼 버튼이 보임
// 버튼이 잠깐 보였다 사라지지 않게 <head>에서 defer 없이 부름
(function () {
  if (new URLSearchParams(location.search).get('app') !== '1') return;
  document.documentElement.classList.add('in-app');
  document.addEventListener('DOMContentLoaded', function () {
    var brand = document.querySelector('a.brand');
    if (brand) brand.removeAttribute('href');
    document.querySelectorAll('a[href]').forEach(function (a) {
      if (a.origin !== location.origin || !/\/(notice|privacy)\/$/.test(a.pathname)) return;
      var url = new URL(a.href);
      url.searchParams.set('app', '1');
      a.href = url.href;
    });
  });
})();
