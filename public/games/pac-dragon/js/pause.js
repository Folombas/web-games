(function () {
  window.__mainSceneHooks = window.__mainSceneHooks || [];
  window.__mainSceneHooks.push(function (scene) {
    if (scene.__pauseHooked) return;
    scene.__pauseHooked = true;

    let paused = false;
    let overlay = [];

    function makeOverlay() {
      const W = scene.scale.width;
      const H = scene.scale.height;
      const rect = scene.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.65)
        .setScrollFactor(0).setDepth(9998);
      const title = scene.add.text(W / 2, H / 2 - 60, 'ПАУЗА', {
        fontFamily: 'Orbitron', fontSize: '64px', color: '#D0BCFF',
        stroke: '#381E72', strokeThickness: 8
      }).setOrigin(0.5).setScrollFactor(0).setDepth(9999);

      const hint = scene.add.text(W / 2, H / 2 + 20, 'Нажмите Esc или P, чтобы продолжить', {
        fontFamily: 'Rajdhani', fontSize: '24px', color: '#ffffff'
      }).setOrigin(0.5).setScrollFactor(0).setDepth(9999);

      const btn = scene.add.text(W / 2, H / 2 + 90, '↩ В МЕНЮ', {
        fontFamily: 'Rajdhani', fontSize: '28px', color: '#ffffff',
        backgroundColor: '#4F378B', padding: { x: 20, y: 10 }
      }).setOrigin(0.5).setScrollFactor(0).setDepth(9999)
        .setInteractive({ useHandCursor: true });
      btn.on('pointerdown', function () { scene.scene.start('MenuScene'); });

      overlay = [rect, title, hint, btn];
    }

    function toggle() {
      paused = !paused;
      if (paused) {
        scene.physics.pause();
        if (scene.tweens && scene.tweens.pauseAll) scene.tweens.pauseAll();
        makeOverlay();
      } else {
        scene.physics.resume();
        if (scene.tweens && scene.tweens.resumeAll) scene.tweens.resumeAll();
        overlay.forEach(function (o) { if (o && o.destroy) o.destroy(); });
        overlay = [];
      }
    }

    scene.input.keyboard.on('keydown-ESC', toggle);
    scene.input.keyboard.on('keydown-P', toggle);
  });
})();
