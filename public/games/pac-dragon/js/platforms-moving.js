(function () {
  window.__mainSceneHooks = window.__mainSceneHooks || [];
  window.__mainSceneHooks.push(function (scene) {
    if (scene.__movingHooked) return;
    scene.__movingHooked = true;

    const W = scene.scale.width;
    const H = scene.scale.height;
    const texKey = scene.textures.exists('grass') ? 'grass' : 'plat';

    scene.movingPlatforms = [];

    function addPlatform(x, y, width, height, range, axis, speed) {
      const p = scene.physics.add.image(x, y, texKey);
      p.setImmovable(true);
      p.body.allowGravity = false;
      p.setDisplaySize(width, height);
      p._start = axis === 'x' ? x : y;
      p._range = range;
      p._axis = axis;
      p._speed = speed;
      p._dir = 1;
      if (axis === 'x') p.body.setVelocityX(speed);
      else p.body.setVelocityY(speed);
      p.setDepth(4);
      scene.movingPlatforms.push(p);
      if (scene.player) scene.physics.add.collider(scene.player, p);
      return p;
    }

    // Горизонтальные на разных высотах
    addPlatform(W * 0.35, H - 260, 180, 32, 160, 'x', 80);
    addPlatform(W * 0.72, H - 420, 200, 32, 140, 'x', 90);

    // Вертикальные на разных высотах
    addPlatform(W * 0.50, H - 300, 180, 32, 140, 'y', 70);
    addPlatform(W * 0.85, H - 220, 160, 32, 160, 'y', 60);

    const origUpdate = scene.update ? scene.update.bind(scene) : null;
    scene.update = function (t, dt) {
      if (origUpdate) origUpdate(t, dt);
      if (!scene.movingPlatforms) return;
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
      });
    };
  });
})();
