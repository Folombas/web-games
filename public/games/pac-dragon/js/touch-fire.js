(function () {
  function send(type, code) {
    const e = new KeyboardEvent(type, { bubbles: true });
    Object.defineProperty(e, 'keyCode', { get: function () { return code; } });
    Object.defineProperty(e, 'which',   { get: function () { return code; } });
    window.dispatchEvent(e);
  }

  function addFire() {
    if (!matchMedia('(pointer: coarse)').matches) return;
    if (document.getElementById('pd-fire-btn')) return;

    const btn = document.createElement('button');
    btn.id = 'pd-fire-btn';
    btn.textContent = '🔥';
    btn.setAttribute('aria-label', 'Огонь');
    btn.style.cssText =
      'position:fixed;bottom:110px;right:20px;z-index:10000;' +
      'width:74px;height:74px;border-radius:50%;border:2px solid rgba(255,255,255,0.5);' +
      'background:rgba(255,80,0,0.65);color:#fff;font-size:32px;' +
      'user-select:none;touch-action:none;box-shadow:0 4px 14px rgba(255,80,0,0.4);';

    btn.addEventListener('pointerdown', function (e) { e.preventDefault(); send('keydown', 70); });
    ['pointerup', 'pointercancel', 'pointerleave', 'pointerout'].forEach(function (ev) {
      btn.addEventListener(ev, function () { send('keyup', 70); });
    });

    document.body.appendChild(btn);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', addFire);
  } else {
    addFire();
  }
})();
