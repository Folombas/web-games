(function () {
  window.__mainSceneHooks = window.__mainSceneHooks || [];
  window.__mainSceneHooks.push(function (scene) {
    if (scene.__mechHooked) return;
    scene.__mechHooked = true;

    const W = scene.scale.width;
    const H = scene.scale.height;

    // Двойной прыжок
    scene.__doubleJumpUsed = false;
    scene.input.keyboard.on('keydown-SPACE', function () {
      if (!scene.player || !scene.player.body) return;
      if (scene.player.body.blocked.down) {
        scene.__doubleJumpUsed = false;
      } else if (!scene.__doubleJumpUsed) {
        scene.__doubleJumpUsed = true;
        scene.player.setVelocityY(-600);
        if (window.PDSfx && window.PDSfx.jump) window.PDSfx.jump();
      }
    });

    // Рывок (Shift)
    scene.__dashCooldown = 0;
    scene.input.keyboard.on('keydown-SHIFT', function () {
      if (!scene.player || !scene.player.body) return;
      if (scene.time.now < scene.__dashCooldown) return;
      scene.__dashCooldown = scene.time.now + 1500;
      const dir = scene.player.flipX ? -1 : 1;
      scene.player.setVelocityX(dir * 800);
      scene.player.setAlpha(0.6);
      scene.time.delayedCall(250, function () {
        if (scene.player) {
          scene.player.setAlpha(1);
          scene.player.setVelocityX(scene.player.body.velocity.x * 0.3);
        }
      });
    });

    // Монеты
    if (!scene.textures.exists('coin')) {
      const g = scene.make.graphics({ x: 0, y: 0, add: false });
      g.fillStyle(0xFFD700, 1); g.fillCircle(14, 14, 12);
      g.fillStyle(0xFFEB3B, 1); g.fillCircle(14, 14, 8);
      g.fillStyle(0xFFC107, 1); g.fillRect(13, 8, 2, 12);
      g.generateTexture('coin', 28, 28); g.destroy();
    }

    scene.coins = scene.physics.add.group();
    const positions = [
      [W * 0.20, H - 200], [W * 0.30, H - 350], [W * 0.50, H - 150],
      [W * 0.70, H - 280], [W * 0.85, H - 380], [W * 0.15, H - 400]
    ];
    positions.forEach(function (pos) {
      const c = scene.coins.create(pos[0], pos[1], 'coin');
      c.body.setAllowGravity(false);
    });

    if (scene.player) {
      scene.physics.add.overlap(scene.player, scene.coins, function (p, c) {
        c.destroy();
        scene.__coinScore = (scene.__coinScore || 0) + 1;
        if (scene.uiText) {
          const hp = (typeof scene.health === 'number') ? scene.health : 100;
          scene.uiText.setText('Здоровье: ' + hp + '  🪙 ' + scene.__coinScore);
        }
        if (window.PDSfx && window.PDSfx.pickup) window.PDSfx.pickup();
      });
    }
  });
})();
