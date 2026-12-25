/* ===========================================================================
   Admin 17: "my nexora personal data" - Connect
   Nexora -> Android Intent -> "my nexora personal data connect" app (separate APK,
   same phone). No internet, WiFi or server. Native side: "NexoraSms" in MainActivity.
   Use from any Nexora flow:   NexoraSms.send(savedCode, savedSender, "text")
                          or:  NexoraConnect.send("text")
   =========================================================================== */
(function () {
  'use strict';

  var CFG_KEY = 'nxSms_v1', OLD_KEY = 'nxConnect_v1';
  var DEFAULT_SENDER = 'Nexora';
  var APP = 'my nexora personal data connect app';

  function jget(k) { try { return JSON.parse(localStorage.getItem(k)) || null; } catch (e) { return null; } }
  function normCode(c) { return String(c == null ? '' : c).trim(); }
  function normSender(s) { return String(s == null ? '' : s).trim(); }

  var saved = jget(CFG_KEY), old = jget(OLD_KEY) || {};
  var cfg = {
    code: normCode(saved && saved.code),
    sender: normSender(saved ? saved.sender : old.sender)      // purana sender name rehne den
  };

  /* NexoraSms.send(savedCode, savedSender, "text") ke liye hamesha taaza saved values */
  Object.defineProperty(window, 'savedCode', { get: function () { return cfg.code; } });
  Object.defineProperty(window, 'savedSender', { get: function () { return cfg.sender || DEFAULT_SENDER; } });

  function bridge() { return window.NexoraSms || null; }
  function installed() { try { return !!(bridge() && bridge().isInstalled()); } catch (e) { return false; } }

  function send(text, sender) {
    text = String(text == null ? '' : text);
    if (!text.trim()) return { ok: false, error: 'Message khali hai' };
    if (!/^\d{4}$/.test(cfg.code)) return { ok: false, error: 'Pehle 4 digit code save karen' };
    if (!bridge()) return { ok: false, error: 'Ye sirf installed Nexora APK me chalta hai' };
    if (!installed()) return { ok: false, error: APP + ' nahi mili' };
    try { bridge().send(cfg.code, normSender(sender) || window.savedSender, text); }
    catch (e) { return { ok: false, error: 'Message nahi gaya' }; }
    return { ok: true };
  }

  /* ---------- admin UI ---------- */
  function $(id) { return document.getElementById(id); }
  function mount() {
    var root = $('ncSec'); if (!root) return;
    var key = $('ncKey'), from = $('ncSender'), msg = $('ncTestMsg'), res = $('ncRes');
    var box = root.querySelector('.nc-status');

    function status() {
      var on = installed();
      box.className = 'nc-status ' + (on ? 'on' : 'off');
      $('ncStatusTxt').textContent = APP + (on ? ' installed hai' : ' nahi mili');
      $('ncStatusSub').textContent = bridge() ? '' : 'Status sirf installed Nexora APK me check hota hai';
    }
    function show(ok, text) { res.className = 'nc-res ' + (ok ? 'ok' : 'bad'); res.textContent = text; }
    function save() {
      var code = normCode(key.value);
      if (!/^\d{4}$/.test(code)) { show(false, 'Code 4 digit ka hona chahiye'); return false; }
      cfg.code = code; cfg.sender = normSender(from.value);
      key.value = cfg.code; from.value = cfg.sender;
      try { localStorage.setItem(CFG_KEY, JSON.stringify(cfg)); } catch (e) { show(false, 'Save nahi hua'); return false; }
      return true;
    }
    function test(text, label) {
      if (!save()) return;
      status();
      var r = send(text);
      // Intent ka jawab wapas nahi aata, is liye "bhej diya" kehte hain, "pahunch gaya" nahi
      show(r.ok, r.ok ? label + ' bhej diya (sender: ' + window.savedSender + '). Doosri app me notification check karen.' : r.error);
    }

    key.value = cfg.code; from.value = cfg.sender;
    $('ncSave').addEventListener('click', function () { if (save()) show(true, 'Save ho gaya'); });
    $('ncTest').addEventListener('click', function () { test(msg.value.trim() ? msg.value : 'Test message from Nexora', 'Message'); });
    $('ncRand').addEventListener('click', function () {
      var a = new Uint32Array(1); window.crypto.getRandomValues(a);
      var n = String(a[0] % 1000000); while (n.length < 6) n = '0' + n;
      test(n, 'Code ' + n);
    });
    root.querySelector('.tb-sh').addEventListener('click', status);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) status(); });
    status();
  }

  window.NexoraConnect = { send: send, isInstalled: installed };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
