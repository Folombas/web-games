(function () {
  let ctx = null;
  function getCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, type, dur, vol, slideTo) {
    const c = getCtx();
    if (!c) return;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, c.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, c.currentTime + dur);
    g.gain.setValueAtTime(vol || 0.06, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
    osc.connect(g); g.connect(c.destination);
    osc.start(); osc.stop(c.currentTime + dur);
  }

  window.PDSfx = {
    jump()  { tone(520, 'square', 0.14, 0.05, 760); },
    pickup(){ tone(880, 'triangle', 0.12, 0.07, 1320); },
    fire()  {
      tone(180, 'sawtooth', 0.25, 0.06, 90);
      setTimeout(function () { tone(220, 'sawtooth', 0.2, 0.05, 100); }, 60);
    },
    hurt()  { tone(160, 'sawtooth', 0.3, 0.08, 80); },
    ach()   {
      tone(660, 'sine', 0.12, 0.08);
      setTimeout(function () { tone(880, 'sine', 0.12, 0.08); }, 100);
      setTimeout(function () { tone(1320, 'sine', 0.2, 0.08); }, 200);
    }
  };

  window.__mainSceneHooks = window.__mainSceneHooks || [];
  window.__mainSceneHooks.push(function (scene) {
    if (scene.__audioHooked) return;
    scene.__audioHooked = true;

    scene.input.keyboard.on('keydown-SPACE', function () { window.PDSfx.jump(); });
    scene.input.keyboard.on('keydown-UP',    function () { window.PDSfx.jump(); });
    scene.input.keyboard.on('keydown-W',     function () { window.PDSfx.jump(); });
    scene.input.keyboard.on('keydown-F',     function () { window.PDSfx.fire(); });

    const origUpdate = scene.update ? scene.update.bind(scene) : null;
    if (origUpdate) {
      scene.update = function (t, dt) {
        origUpdate(t, dt);
        if (typeof scene.chiliCount === 'number') {
          if (scene.__lastChili === undefined) scene.__lastChili = scene.chiliCount;
          if (scene.chiliCount > scene.__lastChili) window.PDSfx.pickup();
          scene.__lastChili = scene.chiliCount;
        }
        if (typeof scene.appleCount === 'number') {
          if (scene.__lastApple === undefined) scene.__lastApple = scene.appleCount;
          if (scene.appleCount > scene.__lastApple) window.PDSfx.pickup();
          scene.__lastApple = scene.appleCount;
        }
      };
    }
  });
})();
