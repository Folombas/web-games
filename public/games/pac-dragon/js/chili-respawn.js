(function () {
  window.__mainSceneHooks = window.__mainSceneHooks || [];
  window.__mainSceneHooks.push(function (scene) {
    if (scene.__respawnHooked) return;
    if (!scene.chiliGroup) return;
    scene.__respawnHooked = true;

    function spawnChili() {
      if (!scene.chiliGroup) return;
      const active = scene.chiliGroup.countActive(true);
      if (active >= 6) return;

      const W = scene.scale.width;
      const H = scene.scale.height;
      const x = 100 + Math.random() * (W - 200);
      const y = H - 150 - Math.random() * 300;

      const c = scene.chiliGroup.create(x, y, 'chili');
      c.setScale(0.8);
      c.setAlpha(0);
      scene.tweens.add({
        targets: c, alpha: 1, scale: 0.8,
        duration: 400, ease: 'Back.out'
      });
    }

    scene.time.addEvent({ delay: 12000, loop: true, callback: spawnChili });
  });
})();
