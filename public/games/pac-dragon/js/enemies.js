(function () {
  function makeSpiderTexture(scene) {
    if (scene.textures.exists('spider')) return;
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0x1a1a1a, 1);
    g.fillEllipse(20, 22, 28, 22);
    g.fillStyle(0x2a2a2a, 1);
    g.fillCircle(20, 14, 9);
    g.fillStyle(0xff2b2b, 1);
    g.fillCircle(16, 12, 2);
    g.fillCircle(24, 12, 2);
    g.lineStyle(2, 0x1a1a1a, 1);
    for (let i = 0; i < 4; i++) {
      const y = 16 + i * 4;
      g.beginPath(); g.moveTo(8, y); g.lineTo(2, y - 3); g.strokePath();
      g.beginPath(); g.moveTo(32, y); g.lineTo(38, y - 3); g.strokePath();
    }
    g.generateTexture('spider', 40, 40);
    g.destroy();
  }

  window.__mainSceneHooks = window.__mainSceneHooks || [];
  window.__mainSceneHooks.push(function (scene) {
    if (scene.__spidersHooked) return;
    scene.__spidersHooked = true;

    makeSpiderTexture(scene);

    const W = scene.scale.width;
    const H = scene.scale.height;

    scene.spiders = scene.physics.add.group();
    const spawnPoints = [
      { x: W * 0.25, y: H - 120 },
      { x: W * 0.65, y: H - 120 },
      { x: W * 0.85, y: H - 260 }
    ];

    spawnPoints.forEach(function (pt) {
      const sp = scene.spiders.create(pt.x, pt.y, 'spider');
      sp.setCollideWorldBounds(true);
      sp.setVelocityX(Phaser.Math.Between(0, 1) ? 60 : -60);
      sp.setBounce(0, 0);
      sp.setDepth(50);
      sp._hp = 1;
      sp._dirTimer = 0;

      if (scene.platforms) scene.physics.add.collider(sp, scene.platforms);

      scene.tweens.add({
        targets: sp,
        scaleY: { from: 1, to: 0.85 },
        duration: 300,
        yoyo: true,
        repeat: -1
      });
    });

    // Урон игроку при касании паука
    if (scene.player && scene.spiders) {
      scene.physics.add.overlap(scene.player, scene.spiders, function (player, spider) {
        if (spider._dead) return;
        if (scene.__invulnUntil && scene.time.now < scene.__invulnUntil) return;
        scene.__invulnUntil = scene.time.now + 1200;

        if (typeof scene.health === 'number') {
          scene.health = Math.max(0, scene.health - 15);
          if (scene.uiText) scene.uiText.setText('Здоровье: ' + scene.health);
        }
        if (scene.player.setTint) {
          scene.player.setTint(0xff0000);
          scene.time.delayedCall(300, function () { scene.player.clearTint(); });
        }
        if (window.PDSfx && window.PDSfx.hurt) window.PDSfx.hurt();
      });
    }

    // Логика движения пауков
    const origUpdate = scene.update ? scene.update.bind(scene) : null;
    scene.update = function (t, dt) {
      if (origUpdate) origUpdate(t, dt);
      if (!scene.spiders) return;
      scene.spiders.children.each(function (sp) {
        if (!sp.active || sp._dead) return;
        if (sp.body.blocked.left) sp.setVelocityX(60);
        else if (sp.body.blocked.right) sp.setVelocityX(-60);
        else if (sp.body.velocity.x === 0) sp.setVelocityX(60);
      });
    };
  });
})();
