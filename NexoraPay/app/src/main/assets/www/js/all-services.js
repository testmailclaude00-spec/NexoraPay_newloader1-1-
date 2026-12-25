/* "More" page: Nexora ke tamam menu options ek jagah. Items maujooda sheets se copy hote hain,
   aur dabane par asal button hi chalta hai. */
(function () {
  'use strict';
  var GROUPS = [['mtLayer', 'Money Transfer'], ['bpLayer', 'Bill Payment'], ['lpLayer', 'Load & Packages'],
    ['fnLayer', 'Banking & Finance'], ['tvLayer', 'Travel'], ['mkLayer', 'Marketplace']];
  var app = document.querySelector('.app'); if (!app) return;
  var page = document.createElement('div');
  page.id = 'apPage'; page.className = 'ap'; page.hidden = true;
  page.innerHTML = '<button type="button" class="ap-back"><svg viewBox="0 0 40 14" aria-hidden="true"><path d="M3 3l17 8 17-8"/></svg>Close</button>' +
    '<input class="ap-find" type="search" placeholder="Search" aria-label="Search"><div class="ap-body"></div>';
  app.appendChild(page);
  var body = page.querySelector('.ap-body'), find = page.querySelector('.ap-find');

  var timer = null, y0 = null, dy = 0;
  function close() {
    if (page.hidden) return;
    page.classList.remove('show'); page.style.transform = ''; app.classList.remove('ap-open');
    clearTimeout(timer); timer = setTimeout(function () { page.hidden = true; }, 300);
  }
  function filter() {
    var q = find.value.trim().toLowerCase();
    body.querySelectorAll('section').forEach(function (s) {
      var any = false;
      s.querySelectorAll('.mt-item').forEach(function (b) { b.hidden = b.textContent.toLowerCase().indexOf(q) < 0; if (!b.hidden) any = true; });
      s.hidden = !any;
    });
  }
  function open() {
    body.textContent = '';
    GROUPS.forEach(function (g) {
      var items = document.querySelectorAll('#' + g[0] + ' .mt-item:not([data-k="fav"])');
      if (!items.length) return;
      var s = document.createElement('section'), h = document.createElement('h3'), grid = document.createElement('div');
      h.textContent = g[1]; grid.className = 'ap-grid';
      items.forEach(function (orig) {
        var c = orig.cloneNode(true);
        c.querySelectorAll('br').forEach(function (br) { br.replaceWith(' '); });
        c.addEventListener('click', function () { if (!orig.dataset.dead) close(); orig.click(); });   // Oops popup More ke upar hi aaye
        grid.appendChild(c);
      });
      s.appendChild(h); s.appendChild(grid); body.appendChild(s);
    });
    find.value = ''; clearTimeout(timer);
    app.classList.add('ap-open');
    page.hidden = false; body.scrollTop = 0; void page.offsetWidth; page.classList.add('show');
  }

  document.querySelectorAll('#svcPager .service').forEach(function (t) {
    var l = t.querySelector('.label');
    if (l && !t.id && l.textContent.trim() === 'More') { t.addEventListener('click', open); t.setAttribute('role', 'button'); }
  });
  new MutationObserver(function () { if (app.classList.contains('logged-out')) close(); }).observe(app, { attributes: true, attributeFilter: ['class'] });
  page.querySelector('.ap-back').addEventListener('click', close);
  find.addEventListener('input', filter);
  var nav = app.querySelector('.bottom-nav'); if (nav) nav.addEventListener('click', close);
  /* shutter: upar wale hisse ko neeche kheench kar band karen */
  var grip = page.querySelector('.ap-back');
  grip.addEventListener('pointerdown', function (e) { y0 = e.clientY; dy = 0; grip.setPointerCapture(e.pointerId); page.style.transition = 'none'; });
  grip.addEventListener('pointermove', function (e) { if (y0 === null) return; dy = Math.max(0, e.clientY - y0); page.style.transform = 'translateY(' + dy + 'px)'; });
  function drop() { if (y0 === null) return; y0 = null; page.style.transition = ''; if (dy > 90) close(); else page.style.transform = ''; }
  grip.addEventListener('pointerup', drop); grip.addEventListener('pointercancel', drop);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
})();
