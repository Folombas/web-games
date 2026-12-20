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

    scene.chiliGroup = scene.physics.add.staticGroup();
    const positions = [
      { x: W / 4, y: H - 240 },
      { x: W * 0.75, y: H - 340 },
      { x: W / 2, y: H - 100 }
    ];
    positions.forEach(pos => {
      const chili = scene.chiliGroup.create(pos.x, pos.y, 'chili');
      chili.setScale(0.8);
    });

    scene.chiliCount = 0;

    scene.physics.add.overlap(scene.player, scene.chiliGroup, (player, chili) => {
      chili.destroy();
      scene.chiliCount++;
      if (scene.updateChiliUI) scene.updateChiliUI();
    });
  }

  window.initChiliScene = initChili;
})();
