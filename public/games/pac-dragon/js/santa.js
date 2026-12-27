(function () {
  // Санта на санях с упряжкой оленей (зимняя ночь).
  // Внешние CC0-кадры ext_santa_0..3 (Holiday Expansion Set), fallback — процедурные кадры.
  // Пролетает по небу раз за зимнюю ночь, с мерцающими огнями и искристым следом.

  function makeFallbackFrames(scene) {
    if (scene.textures.exists('santa_fallback_0')) return;
    for (let f = 0; f < 4; f++) {
      const g = scene.make.graphics({ x: 0, y: 0, add: false });
      const legA = (f % 2 === 0) ? 4 : -3;
      const legB = (f % 2 === 0) ? -3 : 4;
      const bob = (f % 2 === 0) ? 0 : 1;

      // Упряжка: два оленя справа
      [0, 28].forEach(function (ox, idx) {
        const rx = 98 + ox;
        const ry = 26 + (idx ? 3 : 0) + bob;
        // Тело
        g.fillStyle(0x8D5524, 1); g.fillEllipse(rx + 14, ry, 34, 15);
        g.fillStyle(0xA66A33, 1); g.fillEllipse(rx + 12, ry - 3, 26, 8);
        // Голова и шея
        g.fillStyle(0x8D5524, 1); g.fillRect(rx + 26, ry - 10, 7, 12);
        g.fillCircle(rx + 32, ry - 11, 6);
        g.fillStyle(0x5D3A1A, 1); g.fillCircle(rx + 37, ry - 10, 2.2); // нос
        g.fillStyle(0xF5F5F5, 1); g.fillCircle(rx + 33, ry - 13, 1.5); // глаз
        // Рога
        g.lineStyle(2, 0x5D3A1A, 1);
        g.beginPath(); g.moveTo(rx + 30, ry - 16); g.lineTo(rx + 27, ry - 25); g.strokePath();
        g.beginPath(); g.moveTo(rx + 29, ry - 21); g.lineTo(rx + 22, ry - 24); g.strokePath();
        g.beginPath(); g.moveTo(rx + 33, ry - 16); g.lineTo(rx + 37, ry - 24); g.strokePath();
        // Ноги (2 пары, попеременно)
        g.fillStyle(0x6D411C, 1);
        g.fillRect(rx + 4 + legA * 0.4, ry + 5, 4, 13 - legA * 0.5);
        g.fillRect(rx + 20 - legA * 0.4, ry + 5, 4, 13 + legA * 0.5);
        // Упряжь
        g.lineStyle(2, 0xC62828, 1);
        g.beginPath(); g.moveTo(rx + 26, ry + 1); g.lineTo(rx + 14, ry + 2); g.strokePath();
      });
      // Постромки
      g.lineStyle(2, 0x3E2723, 1);
      g.beginPath(); g.moveTo(58, 34); g.lineTo(96, 30); g.strokePath();
      g.beginPath(); g.moveTo(96, 30); g.lineTo(126, 33); g.strokePath();

      // Сани
      g.fillStyle(0x8B0000, 1); g.fillRoundedRect(12, 30, 50, 20, 6);
      g.fillStyle(0xC62828, 1); g.fillRoundedRect(14, 27, 46, 18, 6);
      g.fillStyle(0xFFC107, 1); g.fillRoundedRect(10, 46, 56, 5, 2); // полозья
      g.fillStyle(0xFFB300, 1); g.fillRect(22, 46, 4, 9); g.fillRect(50, 46, 4, 9);
      g.fillStyle(0xFFD54F, 1); g.fillRoundedRect(44, 16, 16, 18, 5); // мешок
      g.fillStyle(0xC62828, 1); g.fillRect(46, 24, 12, 4);

      // Санта
      g.fillStyle(0xD32F2F, 1); g.fillRoundedRect(20, 16, 20, 20, 7); // шуба
      g.fillStyle(0xFFFFFF, 1); g.fillRect(22, 30, 16, 4); // опушка
      g.fillStyle(0xFFCC99, 1); g.fillCircle(30, 12, 7); // лицо
      g.fillStyle(0xFFFFFF, 1); g.fillEllipse(30, 17, 14, 7); // борода
      g.fillStyle(0xD32F2F, 1); g.fillTriangle(20, 8, 40, 8, 32, 0); // шапка
      g.fillStyle(0xFFFFFF, 1); g.fillRect(19, 6, 22, 5); g.fillCircle(32, 0, 3);
      g.fillStyle(0x000000, 1); g.fillCircle(27, 11, 1.2); g.fillCircle(33, 11, 1.2);
      g.fillStyle(0x8B0000, 1); g.fillRect(20, 24, 8, 3); // рукавицы

      g.generateTexture('santa_fallback_' + f, 160, 64);
      g.destroy();
    }

    if (!scene.textures.exists('santa_spark')) {
      const s = scene.make.graphics({ x: 0, y: 0, add: false });
      s.fillStyle(0xFFF3B0, 0.4); s.fillCircle(8, 8, 7);
      s.fillStyle(0xFFFFFF, 1); s.fillCircle(8, 8, 3);
      s.generateTexture('santa_spark', 16, 16);
      s.destroy();
    }
  }

  window.__mainSceneHooks = window.__mainSceneHooks || [];
  window.__mainSceneHooks.push(function (scene) {
    if (scene.__santaHooked) return;
    scene.__santaHooked = true;

    const W = scene.scale.width;
    const H = scene.scale.height;
    makeFallbackFrames(scene);

    const hasExt = scene.textures.exists('ext_santa_0')
      && scene.textures.exists('ext_santa_1')
      && scene.textures.exists('ext_santa_2')
      && scene.textures.exists('ext_santa_3');
    const frameKeys = hasExt
      ? ['ext_santa_0', 'ext_santa_1', 'ext_santa_2', 'ext_santa_3']
      : ['santa_fallback_0', 'santa_fallback_1', 'santa_fallback_2', 'santa_fallback_3'];
    const baseScale = hasExt ? 2.9 : 1.05;

    scene.santaActive = null; // { container, sprites, lights, emitter, vx, baseY, frame, t }
    scene.__santaNightDone = -1;
    scene.__santaPending = false;

    function isWinter() {
      return (((typeof window.currentSeason === 'number') ? window.currentSeason : 0) % 4 + 4) % 4 === 3;
    }
    function isNight() {
      if (typeof scene.isDayPhase === 'boolean') return !scene.isDayPhase;
      if (typeof scene.cycleT === 'number') return scene.cycleT >= 0.5;
      return false;
    }

    function spawnSanta() {
      if (scene.santaActive) return;
      const dir = Math.random() < 0.5 ? 1 : -1;
      const startX = dir > 0 ? -160 : W + 160;
      const baseY = H * (0.14 + Math.random() * 0.14);
      const scale = baseScale * Math.max(0.85, Math.min(1.15, W / 1280));

      const container = scene.add.container(startX, baseY).setDepth(495);
      const body = scene.add.image(0, 0, frameKeys[0]).setOrigin(0.5, 0.5);
      if (dir < 0) body.setFlipX(true);
      container.add(body);
      container.setScale(scale);

      // Мерцающие огоньки упряжки (в локальных координатах кадра)
      const lightColors = [0xFF3B30, 0xFFD60A, 0x34C759, 0x64D2FF, 0xFF9F0A];
      const lightPos = hasExt
        ? [[-16, 0], [-8, 2], [10, -1], [18, 1], [22, 2]]
        : [[-34, 2], [-22, 4], [26, 0], [54, 2], [82, 3]];
      const lights = [];
      lightPos.forEach(function (p, i) {
        const col = lightColors[i % lightColors.length];
        const halo = scene.add.circle(p[0] * (dir < 0 ? -1 : 1), p[1], hasExt ? 2.4 : 5, col, 0.28);
        const core = scene.add.circle(p[0] * (dir < 0 ? -1 : 1), p[1], hasExt ? 1.1 : 2.2, col, 1);
        halo.setBlendMode(Phaser.BlendModes.ADD);
        container.add([halo, core]);
        lights.push({ halo: halo, core: core, phase: Math.random() * Math.PI * 2 });
      });

      // Искристый след
      const emitter = scene.add.particles(0, 0, 'santa_spark', {
        lifespan: 1400,
        speedX: { min: -35, max: 35 },
        speedY: { min: 10, max: 55 },
        frequency: 55,
        quantity: 1,
        scale: { start: 0.85, end: 0.05 },
        alpha: { start: 0.95, end: 0 },
        tint: [0xFFF59D, 0xFFD166, 0xFFFFFF, 0xFF6B6B, 0x80E5FF],
        blendMode: 'ADD'
      }).setDepth(494);
      emitter.startFollow(container, dir > 0 ? -28 * scale : 28 * scale, 10 * scale);

      scene.santaActive = {
        container: container,
        body: body,
        lights: lights,
        emitter: emitter,
        vx: dir * (150 + Math.random() * 40) * Math.max(0.85, Math.min(1.1, W / 1280)),
        baseY: baseY,
        dir: dir,
        frame: 0,
        frameTimer: 0,
        age: 0
      };
      if (window.PDSfx && window.PDSfx.bells) window.PDSfx.bells();
    }

    function removeSanta() {
      const s = scene.santaActive;
      if (!s) return;
      if (s.emitter) {
        s.emitter.stop();
        const em = s.emitter;
        scene.time.delayedCall(1500, function () { if (em && em.destroy) em.destroy(); });
      }
      if (s.container) s.container.destroy();
      scene.santaActive = null;
    }

    function maybeSpawn() {
      if (!isWinter() || !isNight()) return;
      if (scene.santaActive || scene.__santaPending) return;
      const nightKey = scene.dayCount || 1;
      if (scene.__santaNightDone === nightKey) return;
      scene.__santaNightDone = nightKey;
      scene.__santaPending = true;
      const delay = 1800 + Math.random() * 3000;
      scene.time.delayedCall(delay, function () {
        scene.__santaPending = false;
        if (isWinter() && isNight() && !scene.santaActive) spawnSanta();
      });
    }

    scene.spawnSanta = spawnSanta;
    scene.removeSanta = removeSanta;

    const origUpdate = scene.update ? scene.update.bind(scene) : null;
    scene.update = function (t, dt) {
      if (origUpdate) origUpdate(t, dt);
      const delta = Math.min(dt || 16.7, 50);
      maybeSpawn();

      // Если наступил день или сменился сезон — Санта улетает
      if (scene.santaActive && (!isWinter() || !isNight())) {
        removeSanta();
        return;
      }
      const s = scene.santaActive;
      if (!s) return;
      if (scene.physics && scene.physics.world && scene.physics.world.isPaused) return;

      s.age += delta;
      s.container.x += s.vx * (delta / 1000);
      const bob = Math.sin(s.age * 0.0022) * Math.min(24, H * 0.03);
      s.container.y = s.baseY + bob;
      s.container.rotation = Math.sin(s.age * 0.0018) * 0.05 * s.dir;

      // Смена кадра «бега» оленей
      s.frameTimer += delta;
      if (s.frameTimer > 130) {
        s.frameTimer = 0;
        s.frame = (s.frame + 1) % frameKeys.length;
        s.body.setTexture(frameKeys[s.frame]);
        if (s.dir < 0) s.body.setFlipX(true);
      }

      // Мерцание огней
      s.lights.forEach(function (l) {
        const pulse = 0.55 + 0.45 * Math.sin(s.age * 0.008 + l.phase);
        l.core.setAlpha(0.45 + 0.55 * pulse);
        l.halo.setAlpha(0.1 + 0.5 * pulse * pulse);
        l.halo.setScale(0.8 + 0.5 * pulse);
      });

      // Долетел до края — убираем
      if ((s.dir > 0 && s.container.x > W + 220) || (s.dir < 0 && s.container.x < -220)) {
        removeSanta();
      }
    };

    scene.events.once('shutdown', function () {
      removeSanta();
      scene.__santaHooked = false;
      scene.__santaPending = false;
    });
  });
})();
