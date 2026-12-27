(function () {
  // Движущиеся платформы с травяной лужайкой (внешний CC0-спрайт Kenney,
  // fallback — процедурная текстура grass_platform). 3 горизонтальные + 2 вертикальные
  // на разных высотах; игрок переносится вместе с платформой и не соскальзывает.

  function makeFallbackTexture(scene) {
    if (scene.textures.exists('grass_platform')) return;
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    // Земляная основа
    g.fillStyle(0x8B5A2B, 1);
    g.fillRoundedRect(4, 22, 272, 44, 12);
    g.fillStyle(0xA9713A, 1);
    g.fillRoundedRect(6, 24, 268, 26, 10);
    // Зигзаг-узор как у платформ Kenney
    g.fillStyle(0x7A4E25, 0.55);
    for (let i = 0; i < 8; i++) {
      const x = 10 + i * 34;
      g.fillTriangle(x, 42, x + 17, 56, x + 34, 42);
    }
    // Травяная шапка
    g.fillStyle(0x2F8F1F, 1);
    g.fillRoundedRect(0, 10, 280, 24, 12);
    g.fillStyle(0x4CAF2E, 1);
    g.fillRoundedRect(0, 6, 280, 22, 12);
    g.fillStyle(0x6FD84A, 0.9);
    g.fillRoundedRect(4, 8, 272, 9, 8);
    // Травинки и блики
    g.fillStyle(0x7FE65A, 1);
    for (let i = 0; i < 22; i++) {
      const x = 8 + i * 12.2;
      const h = 6 + ((i * 7) % 5);
      g.fillTriangle(x, 8, x + 4, 8 - h, x + 8, 8);
    }
    g.fillStyle(0xB6F58E, 0.8);
    for (let i = 0; i < 9; i++) {
      g.fillCircle(18 + i * 30, 12, 2.2);
    }
    // Маленькие цветочки
    g.fillStyle(0xFFF176, 1); g.fillCircle(56, 10, 2.4); g.fillCircle(190, 11, 2.4);
    g.fillStyle(0xFFFFFF, 1); g.fillCircle(120, 9, 2.2); g.fillCircle(244, 10, 2.2);
    g.generateTexture('grass_platform', 280, 70);
    g.destroy();
  }

  window.__mainSceneHooks = window.__mainSceneHooks || [];
  window.__mainSceneHooks.push(function (scene) {
    if (scene.__movingHooked) return;
    scene.__movingHooked = true;

    const W = scene.scale.width;
    const H = scene.scale.height;

    makeFallbackTexture(scene);

    function currentTex() {
      const s = (typeof window.currentSeason === 'number') ? window.currentSeason : 0;
      if (s === 3 && scene.textures.exists('ext_platform_snow')) return 'ext_platform_snow';
      if (scene.textures.exists('ext_platform_grass')) return 'ext_platform_grass';
      return 'grass_platform';
    }

    const texKey = currentTex();
    scene.movingPlatforms = [];

    function addPlatform(x, y, width, height, range, axis, speed) {
      const p = scene.physics.add.image(x, y, texKey);
      p.setImmovable(true);
      p.body.allowGravity = false;
      p.setDisplaySize(width, height);
      p.body.setSize(width, height, true);
      p.setDepth(4);
      p._w = width;
      p._h = height;
      p._start = axis === 'x' ? x : y;
      p._range = range;
      p._axis = axis;
      p._speed = speed;
      p._dir = 1;
      p._prevX = x;
      p._prevY = y;
      if (axis === 'x') p.body.setVelocityX(speed);
      else p.body.setVelocityY(speed);
      scene.movingPlatforms.push(p);
      if (scene.player) scene.physics.add.collider(scene.player, p);
      return p;
    }

    // Горизонтальные платформы (разные высоты, не пересекают статичные платформы и землю)
    addPlatform(W * 0.50, H - 140, 170, 30, 100, 'x', 75);
    addPlatform(W * 0.52, H - 400, 160, 30, 110, 'x', 80);
    addPlatform(W * 0.76, H - 185, 160, 30, 90, 'x', 70);

    // Вертикальные платформы (у левого и правого края, ход ограничен по высоте)
    addPlatform(W * 0.05, H - 280, 120, 30, 70, 'y', 55);
    addPlatform(W * 0.95, H - 170, 120, 30, 90, 'y', 50);

    function refreshTexture() {
      const key = currentTex();
      scene.movingPlatforms.forEach(function (p) {
        if (!p.active) return;
        if (p.texture.key !== key) {
          p.setTexture(key);
          p.setDisplaySize(p._w, p._h);
          p.body.setSize(p._w, p._h, true);
        }
      });
    }
    refreshTexture();
    function onSeasonChange() { refreshTexture(); }
    window.addEventListener('pd-season-change', onSeasonChange);

    const origUpdate = scene.update ? scene.update.bind(scene) : null;
    scene.update = function (t, dt) {
      if (origUpdate) origUpdate(t, dt);
      if (!scene.movingPlatforms) return;
      const delta = Math.min(dt || 16.7, 50) / 1000;
      const player = scene.player;

      scene.movingPlatforms.forEach(function (p) {
        if (!p.active) return;
        const cur = p._axis === 'x' ? p.x : p.y;
        if (cur >= p._start + p._range) {
          p._dir = -1;
          if (p._axis === 'x') p.body.setVelocityX(-p._speed);
          else p.body.setVelocityY(-p._speed);
        } else if (cur <= p._start - p._range) {
          p._dir = 1;
          if (p._axis === 'x') p.body.setVelocityX(p._speed);
          else p.body.setVelocityY(p._speed);
        }

        // Перенос игрока, стоящего на платформе
        if (player && player.body && player.active) {
          const dx = p.x - p._prevX;
          const dy = p.y - p._prevY;
          const onTop = Math.abs(player.body.bottom - p.body.top) <= 10
            && player.x >= p.body.left - 8
            && player.x <= p.body.right + 8
            && player.body.velocity.y >= -20;
          if (onTop && (dx !== 0 || dy !== 0)) {
            player.x += dx;
            player.y += dy;
            // Не даём «утонуть» в платформе при движении вверх
            if (p._axis === 'y' && dy < 0) {
              const overlap = player.body.bottom - p.body.top;
              if (overlap > 2) player.y -= overlap;
            }
          }
        }
        p._prevX = p.x;
        p._prevY = p.y;
      });
    };

    scene.events.once('shutdown', function () {
      window.removeEventListener('pd-season-change', onSeasonChange);
      scene.__movingHooked = false;
      scene.movingPlatforms = [];
    });
  });
})();
