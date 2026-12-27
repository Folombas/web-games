(function () {
  // Спелые яблоки на лиственных деревьях: появляются в конце лета и ранней осенью.
  // Сбор: +1 к счётчику, +10 очков, +5 здоровья (до 100), достижение «Садовник» на 10 яблок.
  const SEASON_LENGTH = 45000;

  function makeAppleTexture(scene) {
    if (scene.textures.exists('apple_ready')) return;
    if (scene.textures.exists('ext_apple')) {
      // Внешний спрайт (Phaser examples apple.png) используем как есть
      const img = scene.textures.get('ext_apple').getSourceImage();
      scene.textures.addImage('apple_ready', img);
      return;
    }
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    // Тень
    g.fillStyle(0x8B0000, 0.55); g.fillEllipse(16, 27, 24, 8);
    // Тело яблока
    g.fillStyle(0xD91F1F, 1); g.fillCircle(12, 17, 10); g.fillCircle(20, 17, 10);
    g.fillStyle(0xE53935, 1); g.fillCircle(16, 16, 10);
    g.fillStyle(0xFF6B6B, 0.85); g.fillEllipse(12, 12, 6, 4);
    g.fillStyle(0xFFFFFF, 0.75); g.fillCircle(11, 11, 2);
    // Черешок и листик
    g.fillStyle(0x5D3A1A, 1); g.fillRect(15, 3, 2, 6);
    g.fillStyle(0x43A047, 1); g.fillEllipse(21, 6, 9, 5);
    g.fillStyle(0x66BB6A, 1); g.fillEllipse(22, 5, 5, 3);
    g.generateTexture('apple_ready', 32, 32);
    g.destroy();
  }

  window.__mainSceneHooks = window.__mainSceneHooks || [];
  window.__mainSceneHooks.push(function (scene) {
    if (scene.__applesHooked) return;
    scene.__applesHooked = true;

    makeAppleTexture(scene);
    const tex = 'apple_ready';
    const W = scene.scale.width;
    const H = scene.scale.height;

    if (typeof scene.health !== 'number') scene.health = 100;
    scene.score = scene.score || 0;
    if (typeof scene.appleCount !== 'number') scene.appleCount = 0;

    if (!scene.applesText) {
      scene.applesText = scene.add.text(W - 20, 100, '', {
        fontFamily: 'Rajdhani',
        fontSize: '30px',
        color: '#FF6B6B',
        stroke: '#000',
        strokeThickness: 4
      }).setOrigin(1, 0).setDepth(1000);
    }
    function updateAppleHud() {
      if (scene.applesText) scene.applesText.setText('🍎 ' + scene.appleCount);
    }
    updateAppleHud();

    scene.apples = scene.add.group();
    scene.applesList = [];

    // Позиции яблок в локальных координатах кроны (в долях displayWidth/displayHeight)
    const appleSpots = [
      [-0.20, -0.60], [0.18, -0.68],
      [0.00, -0.82], [-0.04, -0.52]
    ];

    function seasonProgress() {
      const now = performance.now();
      const since = (typeof window.currentSeasonSince === 'number') ? window.currentSeasonSince : now;
      const p = (now - since) / SEASON_LENGTH;
      return Math.max(0, Math.min(1, p));
    }

    function shouldHaveApples() {
      const s = (typeof window.currentSeason === 'number') ? window.currentSeason : 0;
      if (s === 1) return seasonProgress() >= 0.55; // конец лета
      if (s === 2) return seasonProgress() <= 0.40; // ранняя осень
      return false;
    }

    function clearApples() {
      scene.applesList.forEach(function (a) {
        scene.tweens.killTweensOf(a);
        a.destroy();
      });
      scene.applesList = [];
    }

    function collectApple(apple) {
      if (!apple.active) return;
      const idx = scene.applesList.indexOf(apple);
      if (idx >= 0) scene.applesList.splice(idx, 1);
      scene.tweens.killTweensOf(apple);
      scene.appleCount = (scene.appleCount || 0) + 1;
      scene.score = (scene.score || 0) + 10;
      if (typeof scene.health === 'number') {
        scene.health = Math.min(100, scene.health + 5);
      }
      updateAppleHud();
      if (scene.uiText) {
        const hp = (typeof scene.health === 'number') ? scene.health : 100;
        const extra = (scene.__coinScore ? '  🪙 ' + scene.__coinScore : '');
        scene.uiText.setText('Здоровье: ' + hp + extra);
      }
      if (window.Achievements && scene.appleCount >= 10) {
        window.Achievements.unlock('apples-10');
      }
      // Звук подбора проигрывает audio.js при росте appleCount (не дублируем)
      // Небольшая всплывающая подсказка
      const t = scene.add.text(apple.x, apple.y - 18, '+5 ❤', {
        fontFamily: 'Rajdhani', fontSize: '20px', color: '#7CFF8A', stroke: '#000', strokeThickness: 3
      }).setOrigin(0.5).setDepth(1001);
      scene.tweens.add({
        targets: t, y: t.y - 32, alpha: 0, duration: 700, ease: 'Cubic.easeOut',
        onComplete: function () { t.destroy(); }
      });
      scene.tweens.add({
        targets: apple, scale: 1.5, alpha: 0, duration: 180,
        onComplete: function () { apple.destroy(); }
      });
    }

    function spawnApples() {
      if (!scene.trees || scene.applesList.length > 0) return;
      if (!shouldHaveApples()) return;
      scene.trees.forEach(function (tree) {
        if (tree.kind !== 'deciduous') return;
        const spr = tree.sprite;
        const w = spr.displayWidth;
        const h = spr.displayHeight;
        const count = 2; // 5 лиственных деревьев × 2 = 10 яблок (достижение «Садовник»)
        for (let i = 0; i < count; i++) {
          const local = appleSpots[(tree.variant * 2 + i) % appleSpots.length];
          const wx = tree.x + local[0] * w * tree.scale;
          const wy = tree.baseY + local[1] * h * tree.scale;
          const apple = scene.add.image(wx, wy, tex);
          apple.setDepth(5);
          apple.setDisplaySize(22, 22);
          apple._tree = tree;
          apple._baseY = wy;
          const delay = (i + tree.variant * 0.4) * 260;
          const baseScaleX = apple.scaleX, baseScaleY = apple.scaleY;
          apple.setScale(0.01, 0.01);
          scene.tweens.add({
            targets: apple,
            scaleX: baseScaleX, scaleY: baseScaleY,
            duration: 320, delay: delay, ease: 'Back.out'
          });
          scene.tweens.add({
            targets: apple,
            y: wy - 5,
            duration: 1100 + i * 120,
            delay: delay,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
          });
          scene.applesList.push(apple);
          scene.apples.add(apple);
        }
      });
    }

    function refreshApples() {
      if (shouldHaveApples()) spawnApples();
      else clearApples();
    }

    refreshApples();

    // Проверяем состояние каждые 1.5 c (переход «конец лета» / смена сезона)
    const timer = scene.time.addEvent({ delay: 1500, loop: true, callback: refreshApples });

    function onSeasonChange() {
      scene.time.delayedCall(700, refreshApples);
    }
    window.addEventListener('pd-season-change', onSeasonChange);

    // Сбор яблок: простая проверка дистанции (яблоки покачиваются твином)
    const origUpdate = scene.update ? scene.update.bind(scene) : null;
    scene.update = function (t, dt) {
      if (origUpdate) origUpdate(t, dt);
      if (!scene.player || !scene.applesList || !scene.applesList.length) return;
      const px = scene.player.x, py = scene.player.y;
      for (let i = scene.applesList.length - 1; i >= 0; i--) {
        const a = scene.applesList[i];
        if (!a || !a.active) continue;
        if (Math.abs(a.x - px) < 30 && Math.abs(a.y - py) < 34) {
          collectApple(a);
        }
      }
    };

    scene.events.once('shutdown', function () {
      window.removeEventListener('pd-season-change', onSeasonChange);
      if (timer) timer.remove();
      scene.__applesHooked = false;
      scene.applesList = [];
    });

    scene.refreshApples = refreshApples;
  });
})();
