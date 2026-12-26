(function () {
  window.__mainSceneHooks = window.__mainSceneHooks || [];
  window.__mainSceneHooks.push(function (scene) {
    if (scene.__fireHooked) return;
    scene.__fireHooked = true;

    let lastFire = 0;

    scene.input.keyboard.on('keydown-F', function () {
      if (scene.time.now - lastFire < 400) return;
      if (!scene.chiliCount || scene.chiliCount <= 0) return;
      lastFire = scene.time.now;

      const dir = scene.player.flipX ? -1 : 1;
      const px = scene.player.x + dir * 30;
      const py = scene.player.y;

      // Визуальный конус пламени
      if (scene.textures.exists('flame')) {
        const burst = scene.add.particles(px, py, 'flame', {
          speedX: { min: dir * 260, max: dir * 520 },
          speedY: { min: -120, max: 120 },
          lifespan: 550,
          quantity: 6,
          frequency: 30,
          scale: { start: 1.6, end: 0 },
          alpha: { start: 1, end: 0 },
          blendMode: 'ADD',
          tint: [0xff5500, 0xffaa00, 0xffdd00, 0xff2200]
        });
        burst.setDepth(900);
        scene.time.delayedCall(450, function () { burst.stop(); });
        scene.time.delayedCall(1100, function () { burst.destroy(); });
      }

      // Вспышка на камере
      if (scene.cameras && scene.cameras.main) {
        scene.cameras.main.flash(120, 255, 140, 0, false);
      }

      // Звук
      if (window.PDSfx && window.PDSfx.fire) window.PDSfx.fire();

      // Урон врагам в конусе
      if (scene.spiders) {
        scene.spiders.children.each(function (sp) {
          if (!sp.active || sp._dead) return;
          const dx = sp.x - px;
          const dy = sp.y - py;
          const inFront = (dir > 0 && dx > -20 && dx < 260) || (dir < 0 && dx < 20 && dx > -260);
          const closeY = Math.abs(dy) < 110;
          if (inFront && closeY) {
            sp._dead = true;
            sp.setTint(0xff5500);
            scene.tweens.add({
              targets: sp,
              alpha: 0, scale: 0.2, angle: 360,
              duration: 350,
              onComplete: function () { sp.destroy(); }
            });
            if (window.PDSfx && window.PDSfx.pickup) window.PDSfx.pickup();
          }
        });
      }
    });
  });
})();
