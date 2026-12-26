(function () {
  window.__mainSceneHooks = window.__mainSceneHooks || [];
  window.__mainSceneHooks.push(function (scene) {
    if (scene.__decorHooked) return;
    scene.__decorHooked = true;

    const W = scene.scale.width;
    const H = scene.scale.height;

    // Дерево: ствол + многослойная крона с бликами
    if (!scene.textures.exists('tree_hd')) {
      const g = scene.make.graphics({ x: 0, y: 0, add: false });
      g.fillStyle(0x6B4423, 1); g.fillRect(35, 80, 10, 55);
      g.fillStyle(0x5A3A1E, 1); g.fillRect(35, 80, 3, 55);
      g.fillStyle(0x1E6B1E, 1); g.fillCircle(40, 75, 35);
      g.fillStyle(0x2E8B22, 1); g.fillCircle(28, 65, 22); g.fillCircle(52, 65, 22);
      g.fillStyle(0x3CB043, 1); g.fillCircle(40, 55, 20); g.fillCircle(28, 50, 14); g.fillCircle(52, 50, 14);
      g.fillStyle(0x6EE07E, 0.6); g.fillCircle(34, 46, 9);
      g.generateTexture('tree_hd', 80, 140); g.destroy();
    }

    // Облако: крупнее и с тенью
    if (!scene.textures.exists('cloud_hd')) {
      const g = scene.make.graphics({ x: 0, y: 0, add: false });
      g.fillStyle(0xFFFFFF, 0.95);
      g.fillCircle(30, 40, 24); g.fillCircle(60, 28, 30); g.fillCircle(95, 36, 24); g.fillCircle(74, 46, 18);
      g.fillStyle(0xE8F4FF, 0.55); g.fillCircle(60, 38, 18);
      g.generateTexture('cloud_hd', 130, 70); g.destroy();
    }

    // Куст
    if (!scene.textures.exists('bush_hd')) {
      const g = scene.make.graphics({ x: 0, y: 0, add: false });
      g.fillStyle(0x1E6B1E, 1); g.fillCircle(20, 30, 18); g.fillCircle(45, 30, 22); g.fillCircle(70, 30, 18);
      g.fillStyle(0x2E8B22, 1); g.fillCircle(35, 22, 14); g.fillCircle(58, 22, 14);
      g.generateTexture('bush_hd', 90, 50); g.destroy();
    }

    // Цветок
    if (!scene.textures.exists('flower_hd')) {
      const g = scene.make.graphics({ x: 0, y: 0, add: false });
      g.fillStyle(0x2E8B22, 1); g.fillRect(8, 16, 2, 12);
      g.fillStyle(0xFFD700, 1); g.fillCircle(5, 14, 4); g.fillCircle(13, 14, 4); g.fillCircle(9, 10, 4); g.fillCircle(9, 18, 4);
      g.fillStyle(0xFF6B6B, 1); g.fillCircle(9, 14, 3);
      g.generateTexture('flower_hd', 18, 28); g.destroy();
    }

    // Декор на сцене
    [60, 380, 820, 1180].forEach(function (x, i) {
      scene.add.image(x, H - 40, 'tree_hd').setOrigin(0.5, 1).setDepth(3).setScale(0.9 + (i % 3) * 0.08);
    });
    [180, 560, 980, 1340].forEach(function (x) {
      scene.add.image(x, H - 38, 'bush_hd').setOrigin(0.5, 1).setDepth(2).setScale(0.9);
    });
    for (let i = 0; i < 28; i++) {
      const fx = 40 + Math.random() * (W - 80);
      scene.add.image(fx, H - 42, 'flower_hd').setDepth(2).setScale(0.7 + Math.random() * 0.5);
    }
    for (let i = 0; i < 3; i++) {
      const cx = Math.random() * W;
      const cy = 80 + Math.random() * 150;
      const c = scene.add.image(cx, cy, 'cloud_hd').setAlpha(0.85).setDepth(1);
      scene.tweens.add({ targets: c, x: cx + 120, duration: 14000 + Math.random() * 8000, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    }

    // Если внешние ассеты с GitHub CDN успешно скачались — добавляем как доп. декор
    if (scene.textures.exists('mushroom2')) {
      scene.add.image(W * 0.45, H - 44, 'mushroom2').setOrigin(0.5, 1).setDepth(2).setScale(1.5);
    }
  });
})();
