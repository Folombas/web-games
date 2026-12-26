(function () {
  window.__mainSceneHooks = window.__mainSceneHooks || [];
  window.__mainSceneHooks.push(function (scene) {
    if (scene.__pauseHooked) return;
    scene.__pauseHooked = true;

    let paused = false;
    let overlay = [];

    function clearOverlay() {
      overlay.forEach(function (o) { if (o && o.destroy) o.destroy(); });
      overlay = [];
    }

    function build() {
      const W = scene.scale.width;
      const H = scene.scale.height;
      const cx = W / 2;
      const cy = H / 2;

      const dim = scene.add.rectangle(cx, cy, W, H, 0x000000, 0.72)
        .setScrollFactor(0).setDepth(9998).setInteractive();
      overlay.push(dim);

      const panel = scene.add.rectangle(cx, cy, 460, 380, 0x211F26, 1)
        .setStrokeStyle(2, 0xD0BCFF, 1)
        .setScrollFactor(0).setDepth(9999);
      overlay.push(panel);

      const title = scene.add.text(cx, cy - 130, 'ПАУЗА', {
        fontFamily: 'Orbitron', fontSize: '48px', color: '#D0BCFF'
      }).setOrigin(0.5).setScrollFactor(0).setDepth(10000);
      overlay.push(title);

      function makeBtn(label, y, onClick, primary) {
        const bg = scene.add.rectangle(cx, y, 320, 54, primary ? 0xD0BCFF : 0x4F378B, 1)
          .setScrollFactor(0).setDepth(10000).setInteractive({ useHandCursor: true });
        const txt = scene.add.text(cx, y, label, {
          fontFamily: 'Rajdhani', fontSize: '24px',
          color: primary ? '#381E72' : '#FFFFFF'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(10001);
        bg.on('pointerover', function () { bg.setFillStyle(primary ? 0xEADDFF : 0x6750A4); });
        bg.on('pointerout',  function () { bg.setFillStyle(primary ? 0xD0BCFF : 0x4F378B); });
        bg.on('pointerdown', onClick);
        overlay.push(bg, txt);
      }

      makeBtn('▶ ПРОДОЛЖИТЬ', cy - 40, function () { toggle(); }, true);
      makeBtn('↩ В МЕНЮ',     cy + 30, function () { scene.scene.start('MenuScene'); }, false);
      makeBtn('⚙ НАСТРОЙКИ',  cy + 100, function () {
        const note = scene.add.text(cx, cy + 150, 'Настройки в разработке', {
          fontFamily: 'Rajdhani', fontSize: '18px', color: '#CAC4D0'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(10001);
        overlay.push(note);
        scene.time.delayedCall(1600, function () { if (note && note.destroy) note.destroy(); });
      }, false);

      const hint = scene.add.text(cx, cy + 160, 'Esc / P — продолжить', {
        fontFamily: 'Rajdhani', fontSize: '16px', color: '#CAC4D0'
      }).setOrigin(0.5).setScrollFactor(0).setDepth(10000);
      overlay.push(hint);
    }

    function toggle() {
      paused = !paused;
      if (paused) {
        scene.physics.pause();
        if (scene.tweens && scene.tweens.pauseAll) scene.tweens.pauseAll();
        build();
      } else {
        scene.physics.resume();
        if (scene.tweens && scene.tweens.resumeAll) scene.tweens.resumeAll();
        clearOverlay();
      }
    }

    scene.input.keyboard.on('keydown-ESC', toggle);
    scene.input.keyboard.on('keydown-P', toggle);
  });
})();
