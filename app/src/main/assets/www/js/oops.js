/* Jin buttons ka function abhi nahi hai un par "Oops!" popup. Function ban jaye to us ka data-k WORKS me likh den. */
(function () {
  'use strict';
  var WORKS = ['fav', 'nexora', 'bank', 'wallet', 'payoneer', 'mtag'];
  var app = document.querySelector('.app'); if (!app) return;
  var base = document.getElementById('rhErrLayer'); if (!base) return;
  var layer = base.cloneNode(true);                       // app ka apna Oops card
  layer.id = 'oopsLayer'; layer.hidden = true;
  layer.querySelectorAll('[id]').forEach(function (e) { e.id = 'oops-' + e.id; });
  layer.querySelector('.net-card').setAttribute('aria-labelledby', 'oops-rhErrT');
  layer.querySelector('.net-card').setAttribute('aria-describedby', 'oops-rhErrP');
  app.appendChild(layer);
  function close() { layer.hidden = true; }
  layer.querySelector('.net-btn').addEventListener('click', close);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  ['mtLayer', 'bpLayer', 'lpLayer', 'fnLayer', 'tvLayer', 'mkLayer'].forEach(function (id) {
    document.querySelectorAll('#' + id + ' .mt-item').forEach(function (b) {
      if (WORKS.indexOf(b.getAttribute('data-k')) > -1) return;
      b.setAttribute('data-dead', '1');
      b.addEventListener('click', function () {
        layer.hidden = false;
        try { window.nxSound && window.nxSound.play('error'); } catch (e) {}
      });
    });
  });
})();
