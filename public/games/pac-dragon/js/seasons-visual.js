(function () {
  window.__mainSceneHooks = window.__mainSceneHooks || [];
  window.__mainSceneHooks.push(function (scene) {
    if (scene.__seasonVisHooked) return;
    scene.__seasonVisHooked = true;

    const W = scene.scale.width;
    const H = scene.scale.height;

    // Текстуры
    if (!scene.textures.exists('snowcap')) {
      const g = scene.make.graphics({ x: 0, y: 0, add: false });
      g.fillStyle(0xFFFFFF, 0.95); g.fillEllipse(50, 8, 100, 16);
      g.generateTexture('snowcap', 100, 20); g.destroy();
    }
    if (!scene.textures.exists('maple_leaf')) {
      const g = scene.make.graphics({ x: 0, y: 0, add: false });
      g.fillStyle(0xFF8C42, 1);
      g.fillTriangle(12, 2, 2, 12, 12, 10); g.fillTriangle(12, 2, 22, 12, 12, 10);
      g.fillTriangle(12, 22, 2, 12, 12, 14); g.fillTriangle(12, 22, 22, 12, 12, 14);
      g.fillStyle(0xD2691E, 1); g.fillRect(11, 10, 2, 10);
      g.generateTexture('maple_leaf', 24, 24); g.destroy();
    }
    if (!scene.textures.exists('petal')) {
      const g = scene.make.graphics({ x: 0, y: 0, add: false });
      g.fillStyle(0xFFB7C5, 1); g.fillEllipse(8, 8, 14, 8);
      g.generateTexture('petal', 16, 16); g.destroy();
    }

    // Эмиттеры
    scene.seasonEmitters = {};
    scene.seasonEmitters.winter = scene.add.particles(0, 0, 'snowcap', {
      x: { min: 0, max: W }, y: { min: -30, max: 0 },
      lifespan: 6000, speedY: { min: 60, max: 140 }, speedX: { min: -20, max: 20 },
      frequency: 160, quantity: 2, scale: { start: 0.7, end: 0.4 }, alpha: { start: 0.95, end: 0.5 }
    }).setDepth(500);
    scene.seasonEmitters.autumn = scene.add.particles(0, 0, 'maple_leaf', {
      x: { min: 0, max: W }, y: { min: -30, max: 0 },
      lifespan: 6000, speedY: { min: 70, max: 150 }, speedX: { min: 20, max: 80 },
      rotate: { min: 0, max: 360 }, frequency: 220, quantity: 2,
      scale: { start: 0.8, end: 0.5 }, alpha: { start: 0.95, end: 0.4 }
    }).setDepth(500);
    scene.seasonEmitters.spring = scene.add.particles(0, 0, 'petal', {
      x: { min: 0, max: W }, y: { min: -30, max: 0 },
      lifespan: 6000, speedY: { min: 30, max: 80 }, speedX: { min: -30, max: 30 },
      rotate: { min: 0, max: 360 }, frequency: 260, quantity: 1,
      scale: { start: 1, end: 0.5 }, alpha: { start: 0.9, end: 0.3 }
    }).setDepth(500);
    Object.values(scene.seasonEmitters).forEach(function (e) { e.stop(); });

    // Сугробы на платформах
    scene.snowcaps = scene.add.group();
    if (scene.platforms) {
      scene.platforms.children.each(function (p) {
        const sc = scene.add.image(p.x, p.y - 16, 'snowcap')
          .setDisplaySize(p.displayWidth, 14).setDepth(3).setVisible(false);
        scene.snowcaps.add(sc);
      });
    }

    function apply() {
      const s = (typeof window.currentSeason === 'number') ? window.currentSeason : 0;
      const names = ['spring', 'summer', 'autumn', 'winter'];
      const active = names[s % 4];
      Object.keys(scene.seasonEmitters).forEach(function (k) {
        if (k === active && active !== 'summer') scene.seasonEmitters[k].start();
        else scene.seasonEmitters[k].stop();
      });
      scene.snowcaps.children.each(function (sc) { sc.setVisible(active === 'winter'); });
    }

    apply();
    scene.time.addEvent({ delay: 1000, loop: true, callback: apply });
  });
})();
