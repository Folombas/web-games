(function () {
  // Сезонные эффекты (Phaser particles + сугробы). Синхронизировано с window.currentSeason:
  // 0 весна — лепестки; 1 лето — пыльца и солнечные блики;
  // 2 осень — жёлто-оранжевые кленовые листья; 3 зима — снег, метель под углом и сугробы.
  window.__mainSceneHooks = window.__mainSceneHooks || [];
  window.__mainSceneHooks.push(function (scene) {
    if (scene.__seasonVisHooked) return;
    scene.__seasonVisHooked = true;

    const W = scene.scale.width;
    const H = scene.scale.height;

    // ===== Текстуры =====
    if (!scene.textures.exists('snowcap')) {
      const g = scene.make.graphics({ x: 0, y: 0, add: false });
      g.fillStyle(0xFFFFFF, 0.95); g.fillEllipse(50, 8, 100, 16);
      g.generateTexture('snowcap', 100, 20); g.destroy();
    }
    if (!scene.textures.exists('snowdrift')) {
      const g = scene.make.graphics({ x: 0, y: 0, add: false });
      g.fillStyle(0xE3F1FF, 0.95); g.fillEllipse(70, 24, 138, 26);
      g.fillStyle(0xFFFFFF, 1); g.fillEllipse(66, 20, 120, 24);
      g.fillStyle(0xFFFFFF, 1); g.fillCircle(36, 20, 15); g.fillCircle(98, 21, 13);
      g.fillStyle(0xC9E2FF, 0.55); g.fillEllipse(70, 27, 124, 8);
      g.generateTexture('snowdrift', 140, 32); g.destroy();
    }
    if (!scene.textures.exists('maple_leaf')) {
      const g = scene.make.graphics({ x: 0, y: 0, add: false });
      // Пятилопастный кленовый лист
      g.fillStyle(0xFFB300, 1);
      g.fillTriangle(16, 2, 10, 16, 16, 20);   // верхняя лопасть
      g.fillTriangle(16, 2, 22, 16, 16, 20);
      g.fillTriangle(2, 10, 14, 12, 12, 22);   // левая
      g.fillTriangle(30, 10, 18, 12, 20, 22);  // правая
      g.fillTriangle(5, 24, 16, 16, 16, 28);   // нижние
      g.fillTriangle(27, 24, 16, 16, 16, 28);
      g.fillStyle(0xFF7A00, 0.9);
      g.fillTriangle(16, 6, 13, 15, 16, 18);
      g.fillTriangle(16, 6, 19, 15, 16, 18);
      g.fillStyle(0x8D4E14, 1); g.fillRect(15, 20, 2, 9);
      g.generateTexture('maple_leaf', 32, 32); g.destroy();
    }
    if (!scene.textures.exists('petal')) {
      const g = scene.make.graphics({ x: 0, y: 0, add: false });
      g.fillStyle(0xFFB7C5, 1); g.fillEllipse(8, 8, 14, 8);
      g.fillStyle(0xFFFFFF, 0.75); g.fillEllipse(6, 6, 8, 4);
      g.generateTexture('petal', 16, 16); g.destroy();
    }
    if (!scene.textures.exists('pollen')) {
      const g = scene.make.graphics({ x: 0, y: 0, add: false });
      g.fillStyle(0xFFF59D, 0.35); g.fillCircle(8, 8, 8);
      g.fillStyle(0xFFE066, 0.95); g.fillCircle(8, 8, 3.2);
      g.generateTexture('pollen', 16, 16); g.destroy();
    }
    if (!scene.textures.exists('sun_glint')) {
      const g = scene.make.graphics({ x: 0, y: 0, add: false });
      g.fillStyle(0xFFFFFF, 0.35); g.fillCircle(16, 16, 9);
      g.fillStyle(0xFFFDE7, 1);
      g.fillRect(14.7, 1, 2.6, 30); g.fillRect(1, 14.7, 30, 2.6);
      g.fillCircle(16, 16, 4);
      g.generateTexture('sun_glint', 32, 32); g.destroy();
    }
    if (!scene.textures.exists('snow_streak')) {
      const g = scene.make.graphics({ x: 0, y: 0, add: false });
      g.fillStyle(0xFFFFFF, 0.85); g.fillRoundedRect(0, 3, 34, 3, 2);
      g.generateTexture('snow_streak', 36, 9); g.destroy();
    }

    const snowTex = scene.textures.exists('ext_snowflake') ? 'ext_snowflake' : 'snowcap';
    const snowScale = scene.textures.exists('ext_snowflake') ? { start: 0.11, end: 0.05 } : { start: 0.5, end: 0.25 };

    // ===== Эмиттеры =====
    scene.seasonEmitters = {};

    // Зима: снежинки (по диагонали, с порывами ветра)
    scene.seasonEmitters.winter = scene.add.particles(0, 0, snowTex, {
      x: { min: -80, max: W + 120 }, y: { min: -40, max: 0 },
      lifespan: 7000,
      speedX: { min: 55, max: 150 }, speedY: { min: 70, max: 160 },
      rotate: { min: 0, max: 360 },
      frequency: 70, quantity: 2,
      scale: snowScale,
      alpha: { start: 0.95, end: 0.45 }
    }).setDepth(500);

    // Зима: быстрые снежные полосы метели
    scene.seasonEmitters.blizzard = scene.add.particles(0, 0, 'snow_streak', {
      x: { min: -120, max: W - 100 }, y: { min: -20, max: 40 },
      lifespan: 1600,
      speedX: { min: 230, max: 420 }, speedY: { min: 110, max: 220 },
      rotate: 22,
      frequency: 140, quantity: 2,
      scaleX: { start: 1.1, end: 0.6 }, scaleY: { start: 1, end: 0.5 },
      alpha: { start: 0.55, end: 0 }
    }).setDepth(501);

    // Осень: жёлтые кленовые листья
    scene.seasonEmitters.autumn = scene.add.particles(0, 0, 'maple_leaf', {
      x: { min: -40, max: W }, y: { min: -40, max: 0 },
      lifespan: 7000,
      speedY: { min: 55, max: 130 }, speedX: { min: 20, max: 90 },
      rotate: { min: 0, max: 360 },
      frequency: 130, quantity: 2,
      tint: [0xFFB300, 0xFF8C42, 0xFFD54F, 0xE76F51],
      scale: { start: 0.72, end: 0.42 },
      alpha: { start: 0.95, end: 0.35 }
    }).setDepth(500);

    // Весна: лепестки яблонь
    scene.seasonEmitters.spring = scene.add.particles(0, 0, 'petal', {
      x: { min: -30, max: W }, y: { min: -30, max: 0 },
      lifespan: 6500,
      speedY: { min: 28, max: 75 }, speedX: { min: -35, max: 45 },
      rotate: { min: 0, max: 360 },
      frequency: 180, quantity: 1,
      tint: [0xFFFFFF, 0xFFC2D9, 0xFF9EC2],
      scale: { start: 0.95, end: 0.45 },
      alpha: { start: 0.9, end: 0.25 }
    }).setDepth(500);

    // Лето: пыльца
    scene.seasonEmitters.summer = scene.add.particles(0, 0, 'pollen', {
      x: { min: 0, max: W }, y: { min: H * 0.15, max: H - 60 },
      lifespan: 5000,
      speedX: { min: -18, max: 18 }, speedY: { min: -22, max: 12 },
      frequency: 240, quantity: 1,
      blendMode: 'ADD',
      scale: { start: 0.9, end: 0.35 },
      alpha: { start: 0.75, end: 0.05 }
    }).setDepth(498);

    // Лето: солнечные блики
    scene.seasonEmitters.glint = scene.add.particles(0, 0, 'sun_glint', {
      x: { min: 40, max: W - 40 }, y: { min: 60, max: H * 0.55 },
      lifespan: 1300,
      speedX: 0, speedY: 0,
      frequency: 650, quantity: 1,
      scale: { start: 0.2, end: 0.95 },
      alpha: { start: 0, end: 0 },
      blendMode: 'ADD'
    }).setDepth(499);

    Object.keys(scene.seasonEmitters).forEach(function (k) { scene.seasonEmitters[k].stop(); });

    // ===== Сугробы: на земле, статичных и движущихся платформах =====
    scene.snowdrifts = scene.add.group();

    function addDrift(x, y, width, scaleY, follow) {
      const d = scene.add.image(x, y, 'snowdrift').setOrigin(0.5, 1).setDepth(5);
      d.setDisplaySize(width, 22 * scaleY);
      d._baseW = width;
      d._scaleY = scaleY;
      d._follow = follow || null;
      d.setVisible(false);
      scene.snowdrifts.add(d);
      return d;
    }

    const groundTop = H - 40;
    // Сугробы вдоль земли
    for (let x = 40; x < W; x += 150) {
      addDrift(x + (Math.random() * 30 - 15), groundTop + 4, 110 + Math.random() * 50, 0.8 + Math.random() * 0.4, null);
    }

    // Сугробы на статичных платформах
    if (scene.platforms) {
      scene.platforms.children.each(function (p) {
        if (p.body && p.body.top < 0) return;
        const top = p.y - p.displayHeight / 2;
        if (p.displayWidth > W * 0.8) return; // земля уже покрыта отдельными сугробами
        addDrift(p.x, top + 4, p.displayWidth + 14, 0.85, null);
      });
    }

    // Сугробы на движущихся платформах (следуют за платформой)
    if (scene.movingPlatforms) {
      scene.movingPlatforms.forEach(function (p) {
        const d = addDrift(p.x, p.y - p.displayHeight / 2 + 4, p.displayWidth + 12, 0.8, p);
        d._offsetTop = 4;
      });
    }

    // ===== Переключение сезона =====
    function apply() {
      const s = ((typeof window.currentSeason === 'number' ? window.currentSeason : 0) % 4 + 4) % 4;
      const names = ['spring', 'summer', 'autumn', 'winter'];
      const active = names[s];

      scene.seasonEmitters.spring[active === 'spring' ? 'start' : 'stop']();
      scene.seasonEmitters.autumn[active === 'autumn' ? 'start' : 'stop']();
      scene.seasonEmitters.winter[active === 'winter' ? 'start' : 'stop']();
      scene.seasonEmitters.blizzard[active === 'winter' ? 'start' : 'stop']();
      scene.seasonEmitters.summer[active === 'summer' ? 'start' : 'stop']();
      scene.seasonEmitters.glint[active === 'summer' ? 'start' : 'stop']();

      scene.snowdrifts.children.each(function (d) {
        d.setVisible(active === 'winter');
      });
      scene.__seasonVisActive = active;
    }

    apply();

    // Порывы метели зимой
    function gust() {
      if (scene.__seasonVisActive !== 'winter') return;
      const em = scene.seasonEmitters.blizzard;
      if (!em) return;
      em.explode(14, -20 + Math.random() * W * 0.25, 10 + Math.random() * 60);
    }
    const gustTimer = scene.time.addEvent({ delay: 4200, loop: true, callback: gust });

    function onSeasonChange() { apply(); }
    window.addEventListener('pd-season-change', onSeasonChange);
    const poll = scene.time.addEvent({
      delay: 700, loop: true,
      callback: function () {
        const s = ['spring', 'summer', 'autumn', 'winter'][((typeof window.currentSeason === 'number' ? window.currentSeason : 0) % 4 + 4) % 4];
        if (s !== scene.__seasonVisActive) apply();
      }
    });

    // Движение сугробов на движущихся платформах
    const origUpdate = scene.update ? scene.update.bind(scene) : null;
    scene.update = function (t, dt) {
      if (origUpdate) origUpdate(t, dt);
      if (!scene.snowdrifts) return;
      scene.snowdrifts.children.each(function (d) {
        if (!d.visible || !d._follow || !d._follow.active) return;
        const p = d._follow;
        d.x = p.x;
        d.y = p.y - p.displayHeight / 2 + (d._offsetTop || 4);
      });
    };

    scene.events.once('shutdown', function () {
      window.removeEventListener('pd-season-change', onSeasonChange);
      if (gustTimer) gustTimer.remove();
      if (poll) poll.remove();
      scene.__seasonVisHooked = false;
    });
  });
})();
