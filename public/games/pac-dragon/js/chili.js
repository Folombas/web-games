(function () {
  function initChili(scene) {
    if (scene.chiliGroup) return;

    const W = scene.scale.width;
    const H = scene.scale.height;

    if (!scene.textures.exists('chili')) {
      const g = scene.make.graphics({ x: 0, y: 0, add: false });
      g.fillStyle(0xff0000, 1);
      g.fillEllipse(12, 16, 16, 24);
      g.fillStyle(0x00aa00, 1);
      g.fillRect(12, 2, 4, 8);
      g.generateTexture('chili', 24, 32);
      g.destroy();
    }

    if (!scene.textures.exists('flame')) {
      const fg = scene.make.graphics({ x: 0, y: 0, add: false });
      fg.fillStyle(0xffaa00, 1);
      fg.fillCircle(8, 8, 8);
      fg.generateTexture('flame', 16, 16);
      fg.destroy();
    }

    // Дополнительные платформы
    const platformData = [
      { x: W * 0.15, y: H - 450, w: 200, h: 32 },
      { x: W * 0.35, y: H - 350, w: 220, h: 32 },
      { x: W * 0.60, y: H - 250, w: 240, h: 32 },
      { x: W * 0.85, y: H - 450, w: 200, h: 32 },
      { x: W * 0.50, y: H - 550, w: 220, h: 32 }
    ];
    platformData.forEach(p => {
      scene.platforms.create(p.x, p.y, 'grass').setDisplaySize(p.w, p.h).refreshBody();
    });

    // Перчики на новых платформах и на земле
    scene.chiliGroup = scene.physics.add.staticGroup();
    const chiliPositions = [
      { x: W * 0.15, y: H - 490 },
      { x: W * 0.35, y: H - 390 },
      { x: W * 0.60, y: H - 290 },
      { x: W * 0.85, y: H - 490 },
      { x: W * 0.50, y: H - 590 },
      { x: W / 2, y: H - 100 }
    ];
    chiliPositions.forEach(pos => {
      const chili = scene.chiliGroup.create(pos.x, pos.y, 'chili');
      chili.setScale(0.8);
    });

    scene.chiliCount = 0;
    scene.chiliText = scene.add.text(W - 20, 60, '', {
      fontSize: '32px',
      color: '#ff0000',
      stroke: '#000',
      strokeThickness: 4
    }).setOrigin(1, 0).setDepth(1000);

    scene.updateChiliUI = function () {
      const count = scene.chiliCount;
      const maxIcons = 10;
      const icons = '🌶️'.repeat(Math.min(count, maxIcons));
      const extra = count > maxIcons ? ` +${count - maxIcons}` : '';
      scene.chiliText.setText(icons + extra);
    };
    scene.updateChiliUI();

    scene.physics.add.overlap(scene.player, scene.chiliGroup, (player, chili) => {
      chili.destroy();
      scene.chiliCount++;
      scene.updateChiliUI();
      if (window.Achievements) { window.Achievements.unlock('first-chili'); if (scene.chiliCount >= 5) window.Achievements.unlock('chili-5'); }
    });

    scene.input.keyboard.on('keydown-F', () => {
      if (scene.chiliCount <= 0) return;
      scene.chiliCount--;
      scene.updateChiliUI();
      if (window.Achievements) { window.__fireCount = (window.__fireCount || 0) + 1; if (window.__fireCount >= 3) window.Achievements.unlock('fire-3'); }

      const dir = scene.player.flipX ? -1 : 1;
      const px = scene.player.x + dir * 20;
      const py = scene.player.y;

      const emitter = scene.add.particles(px, py, 'flame', {
        speedX: { min: dir * 200, max: dir * 400 },
        speedY: { min: -50, max: 50 },
        lifespan: 400,
        quantity: 2,
        frequency: 50,
        scale: { start: 1.2, end: 0 },
        alpha: { start: 1, end: 0 },
        blendMode: 'ADD',
        tint: [0xff6600, 0xffcc00, 0xff0000]
      });
      scene.time.delayedCall(500, () => emitter.stop());
      scene.time.delayedCall(1000, () => emitter.destroy());
    });
  }

  window.initChiliScene = initChili;
})();
