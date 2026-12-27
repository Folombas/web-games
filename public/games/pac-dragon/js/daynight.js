(function () {
  // Расширение цикла дня/ночи из game.js: используем scene.cycleT / lightLevel / sunPos / moonPos,
  // добавляем градиентное свечение горизонта на рассвете/закате, гало солнца и луны,
  // лёгкую ночную дымку поверх новых объектов и определение фазы суток для HUD.
  function lerp(a, b, p) { return a + (b - a) * p; }

  function smoothPulse(t, start, peakStart, peakEnd, end) {
    if (t <= start || t >= end) return 0;
    if (t < peakStart) return (t - start) / (peakStart - start);
    if (t <= peakEnd) return 1;
    return 1 - (t - peakEnd) / (end - peakEnd);
  }

  function makeGlowTexture(scene, key, size, innerColor, outerAlpha) {
    if (scene.textures.exists(key)) return;
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    const c = size / 2;
    for (let r = c; r > 0; r -= 4) {
      const a = outerAlpha * Math.pow(1 - r / c, 2);
      g.fillStyle(innerColor, a);
      g.fillCircle(c, c, r);
    }
    g.generateTexture(key, size, size);
    g.destroy();
  }

  function makeHorizonTexture(scene) {
    if (scene.textures.exists('horizon_glow')) return;
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    const h = 160;
    // Градиент: сверху прозрачно, к горизонту — насыщенный тёплый свет
    for (let y = 0; y < h; y += 2) {
      const p = y / h;
      const a = Math.pow(p, 2.2) * 0.9;
      g.fillStyle(0xFFFFFF, a);
      g.fillRect(0, y, 32, 2);
    }
    g.generateTexture('horizon_glow', 32, h);
    g.destroy();
  }

  window.__mainSceneHooks = window.__mainSceneHooks || [];
  window.__mainSceneHooks.push(function (scene) {
    if (scene.__dayNightHooked) return;
    scene.__dayNightHooked = true;

    const W = scene.scale.width;
    const H = scene.scale.height;

    makeGlowTexture(scene, 'sun_halo', 220, 0xFFE066, 0.55);
    makeGlowTexture(scene, 'moon_halo', 200, 0xBFD7FF, 0.5);
    makeHorizonTexture(scene);

    // Свечение горизонта (за звёздами и мировыми объектами)
    const horizon = scene.add.image(W / 2, H * 0.42, 'horizon_glow')
      .setOrigin(0.5, 0)
      .setDisplaySize(W, H * 0.58)
      .setDepth(-20)
      .setAlpha(0);
    horizon.setBlendMode(Phaser.BlendModes.ADD);

    // Гало солнца и луны (за самими светилами, но перед фоном)
    const sunHalo = scene.add.image(-200, -200, 'sun_halo').setDepth(-15).setAlpha(0);
    const moonHalo = scene.add.image(-200, -200, 'moon_halo').setDepth(-15).setAlpha(0);
    sunHalo.setBlendMode(Phaser.BlendModes.ADD);
    moonHalo.setBlendMode(Phaser.BlendModes.ADD);

    // Ночная дымка поверх мира (под частицами и HUD)
    const nightVeil = scene.add.rectangle(W / 2, H / 2, W, H, 0x0A1030, 1)
      .setDepth(480)
      .setAlpha(0);
    nightVeil.setScrollFactor(0);

    scene.dayNight = {
      horizon: horizon,
      sunHalo: sunHalo,
      moonHalo: moonHalo,
      nightVeil: nightVeil,
      phase: 'day'
    };

    // Определение фазы суток по cycleT
    function getDayPhase(t) {
      if (t === undefined) t = (typeof scene.cycleT === 'number') ? scene.cycleT : 0;
      if (t < 0.10) return 'dawn';      // рассвет
      if (t < 0.42) return 'day';       // день
      if (t < 0.58) return 'sunset';    // закат
      return 'night';                   // ночь
    }
    scene.getDayPhase = function () { return getDayPhase(scene.cycleT); };
    scene.getDayPhaseRu = function () {
      const map = { dawn: 'Рассвет', day: 'День', sunset: 'Закат', night: 'Ночь' };
      return map[getDayPhase(scene.cycleT)];
    };

    function updateCycle() {
      const t = (typeof scene.cycleT === 'number') ? scene.cycleT : 0;
      const light = (typeof scene.lightLevel === 'number') ? scene.lightLevel : 1;

      // Свечение горизонта: рассвет и закат
      const dawn = smoothPulse(t, 0.0, 0.03, 0.07, 0.16);
      const sunset = smoothPulse(t, 0.40, 0.48, 0.52, 0.62);
      const glow = Math.max(dawn, sunset);
      if (glow > 0.01) {
        const color = sunset > dawn ? 0xFF5B2E : 0xFF9A4D;
        horizon.setTint(color);
        horizon.setAlpha(glow * 0.62);
      } else {
        horizon.setAlpha(0);
      }

      // Гало солнца
      if (scene.sun && scene.sun.alpha > 0.02) {
        sunHalo.setPosition(scene.sun.x, scene.sun.y);
        sunHalo.setAlpha(scene.sun.alpha * 0.5);
        const pulse = 1 + Math.sin(scene.time.now * 0.0018) * 0.04;
        sunHalo.setScale(0.9 * pulse);
      } else {
        sunHalo.setAlpha(0);
      }

      // Гало луны движется вместе с луной по дуге
      if (scene.moon && scene.moon.alpha > 0.02) {
        moonHalo.setPosition(scene.moon.x, scene.moon.y);
        moonHalo.setAlpha(scene.moon.alpha * 0.55);
        const pulse = 1 + Math.sin(scene.time.now * 0.0013) * 0.05;
        moonHalo.setScale(0.95 * pulse);
      } else {
        moonHalo.setAlpha(0);
      }

      // Ночная дымка: плавно нарастает при свете < 0.6
      const veil = Math.max(0, 1 - light / 0.65) * 0.26;
      nightVeil.setAlpha(veil);

      scene.dayNight.phase = getDayPhase(t);
    }

    const origUpdate = scene.update ? scene.update.bind(scene) : null;
    scene.update = function (t, dt) {
      if (origUpdate) origUpdate(t, dt);
      updateCycle();
    };

    // Применяем сразу, чтобы не ждать первого кадра
    updateCycle();

    scene.events.once('shutdown', function () {
      scene.__dayNightHooked = false;
    });
  });
})();
