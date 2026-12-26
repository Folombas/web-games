(function () {
  function showToast(title, desc, icon) {
    const div = document.createElement('div');
    div.style.cssText =
      'position:fixed;top:20px;left:50%;transform:translateX(-50%) translateY(-140%);' +
      'z-index:10001;padding:16px 24px;border-radius:16px;' +
      'background:linear-gradient(135deg,#4F378B,#381E72);color:#fff;' +
      'font-family:Rajdhani,sans-serif;font-size:18px;' +
      'box-shadow:0 8px 30px rgba(0,0,0,0.45);' +
      'display:flex;align-items:center;gap:12px;min-width:260px;max-width:420px;' +
      'opacity:0;transition:transform 0.5s cubic-bezier(0.2,0.9,0.3,1), opacity 0.4s;';

    const iconEl = document.createElement('span');
    iconEl.textContent = icon || '🏆';
    iconEl.style.cssText = 'font-size:34px;';

    const wrap = document.createElement('div');
    wrap.style.cssText = 'display:flex;flex-direction:column;';

    const t = document.createElement('div');
    t.textContent = 'Достижение: ' + (title || '');
    t.style.cssText = 'font-weight:bold;font-size:17px;';

    const d = document.createElement('div');
    d.textContent = desc || '';
    d.style.cssText = 'font-size:13px;opacity:0.85;';

    wrap.appendChild(t);
    wrap.appendChild(d);
    div.appendChild(iconEl);
    div.appendChild(wrap);
    document.body.appendChild(div);

    requestAnimationFrame(function () {
      div.style.transform = 'translateX(-50%) translateY(20px)';
      div.style.opacity = '1';
    });

    if (window.PDSfx && window.PDSfx.ach) window.PDSfx.ach();

    setTimeout(function () {
      div.style.transform = 'translateX(-50%) translateY(-140%)';
      div.style.opacity = '0';
      setTimeout(function () { div.remove(); }, 600);
    }, 3500);
  }

  function patch() {
    if (!window.Achievements) { setTimeout(patch, 100); return; }
    if (window.Achievements.__toastPatched) return;
    window.Achievements.__toastPatched = true;

    const orig = window.Achievements.unlock;
    window.Achievements.unlock = function (id) {
      const res = orig.apply(this, arguments);
      if (res === true) {
        const a = (window.Achievements.list || []).find(function (x) { return x.id === id; });
        if (a) showToast(a.title, a.desc, a.icon);
      }
      return res;
    };
  }
  patch();
})();
