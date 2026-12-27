(function () {
  // Сезонные деревья: весна — цветение, лето — зелёная крона (яблоки добавляет apples.js),
  // осень — жёлто-оранжевая листва, зима — голые ветви со снегом + заснеженные ели.
  // Внешние спрайты — Kenney Foliage Pack (CC0), fallback — процедурные текстуры.

  function makeProceduralTree(scene, key, kind) {
    if (scene.textures.exists(key)) return;
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    const W = 96, H = 150;
    const cx = W / 2;

    // Ствол
    g.fillStyle(0x6B4423, 1);
    g.fillRect(cx - 5, 80, 10, 68);
    g.fillStyle(0x5A3A1E, 1);
    g.fillRect(cx - 5, 80, 3, 68);
    g.fillStyle(0x7A5230, 1);
    g.fillRect(cx + 2, 88, 2, 60);

    if (kind === 'winter') {
      // Голые ветви
      g.lineStyle(5, 0x5A3A1E, 1);
      g.beginPath(); g.moveTo(cx, 92); g.lineTo(cx - 26, 58); g.strokePath();
      g.beginPath(); g.moveTo(cx, 86); g.lineTo(cx + 28, 52); g.strokePath();
      g.beginPath(); g.moveTo(cx - 12, 74); g.lineTo(cx - 30, 74); g.strokePath();
      g.beginPath(); g.moveTo(cx + 14, 68); g.lineTo(cx + 32, 72); g.strokePath();
      g.lineStyle(3, 0x5A3A1E, 1);
      g.beginPath(); g.moveTo(cx - 22, 62); g.lineTo(cx - 32, 44); g.strokePath();
      g.beginPath(); g.moveTo(cx + 24, 58); g.lineTo(cx + 36, 42); g.strokePath();
      // Снежные шапки на ветвях
      g.fillStyle(0xFFFFFF, 0.95);
      g.fillEllipse(cx - 28, 44, 20, 8);
      g.fillEllipse(cx + 30, 42, 22, 8);
      g.fillEllipse(cx - 4, 62, 30, 10);
      g.fillEllipse(cx + 10, 78, 18, 7);
      g.generateTexture(key, W, H);
      g.destroy();
      return;
    }

    let base, light, dark, highlight;
    if (kind === 'autumn') {
      base = 0xD9741A; light = 0xF2A63B; dark = 0xB85C12; highlight = 0xFFD27A;
    } else if (kind === 'spring') {
      base = 0x2E9B3A; light = 0x4CC35A; dark = 0x237A2D; highlight = 0x9EF0A0;
    } else {
      base = 0x2E8B22; light = 0x3CB043; dark = 0x1E6B1E; highlight = 0x7BE08A;
    }

    g.fillStyle(dark, 1); g.fillCircle(cx - 20, 70, 28); g.fillCircle(cx + 20, 70, 28); g.fillCircle(cx, 92, 26);
    g.fillStyle(base, 1); g.fillCircle(cx, 58, 32); g.fillCircle(cx - 24, 62, 22); g.fillCircle(cx + 24, 62, 22);
    g.fillStyle(light, 1); g.fillCircle(cx - 8, 48, 20); g.fillCircle(cx + 12, 54, 16);
    g.fillStyle(highlight, 0.6); g.fillCircle(cx - 14, 38, 9);

    if (kind === 'spring' || kind === 'summer') {
      // Цветение весной / мелкие блики летом
      g.fillStyle(kind === 'spring' ? 0xFFC2D4 : 0xE8FFE8, kind === 'spring' ? 0.95 : 0.35);
      const pts = [[-24, 48], [-8, 36], [10, 42], [26, 56], [-30, 68], [0, 66], [18, 72], [-14, 82], [30, 40]];
      pts.forEach(function (p) {
        g.fillCircle(cx + p[0], p[1], kind === 'spring' ? 4 : 3);
      });
      if (kind === 'spring') {
        g.fillStyle(0xFFFFFF, 0.9);
        [[-18, 44], [4, 34], [22, 50], [-6, 70], [24, 68], [-28, 60]].forEach(function (p) {
          g.fillCircle(cx + p[0], p[1], 2);
        });
      }
    }
    g.generateTexture(key, W, H);
    g.destroy();
  }

  function makePine(scene, key, snowy) {
    if (scene.textures.exists(key)) return;
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    const cx = 50;
    g.fillStyle(0x6B4423, 1); g.fillRect(cx - 5, 118, 10, 38);
    for (let i = 0; i < 4; i++) {
      const y = 34 + i * 28;
      const half = 16 + i * 8;
      g.fillStyle(i % 2 ? 0x1E6B36 : 0x247A3E, 1);
      g.fillTriangle(cx, y - 26, cx - half, y + 18, cx + half, y + 18);
      if (snowy) {
        g.fillStyle(0xFFFFFF, 0.95);
        g.fillTriangle(cx, y - 26, cx - half * 0.52, y + 1, cx + half * 0.52, y + 1);
        g.fillEllipse(cx - half * 0.45, y + 15, half * 0.7, 7);
        g.fillEllipse(cx + half * 0.45, y + 15, half * 0.7, 7);
      }
    }
    g.generateTexture(key, 100, 160);
    g.destroy();
  }

  function makeOverlays(scene) {
    // Розовые/белые цветы для весенней кроны
    if (!scene.textures.exists('tree_blossom')) {
      const g = scene.make.graphics({ x: 0, y: 0, add: false });
      const clusters = [
        [30, 34], [58, 22], [86, 36], [44, 54], [74, 56], [60, 74],
        [22, 60], [96, 64], [48, 84], [80, 86], [64, 44]
      ];
      clusters.forEach(function (p, i) {
        const col = i % 3 === 0 ? 0xFFFFFF : (i % 3 === 1 ? 0xFFC2D9 : 0xFF9EC2);
        g.fillStyle(col, 0.95);
        for (let k = 0; k < 5; k++) {
          const a = (k / 5) * Math.PI * 2;
          g.fillCircle(p[0] + Math.cos(a) * 4.5, p[1] + Math.sin(a) * 4.5, 3.4);
        }
        g.fillStyle(0xFFF3B0, 1);
        g.fillCircle(p[0], p[1], 2.4);
      });
      g.generateTexture('tree_blossom', 120, 104);
      g.destroy();
    }

    // Снег на голых ветвях
    if (!scene.textures.exists('tree_snowcap')) {
      const g = scene.make.graphics({ x: 0, y: 0, add: false });
      g.fillStyle(0xFFFFFF, 0.96);
      g.fillEllipse(30, 54, 26, 10);
      g.fillEllipse(64, 42, 24, 9);
      g.fillEllipse(46, 72, 30, 10);
      g.fillEllipse(72, 64, 18, 8);
      g.fillEllipse(50, 20, 26, 9);
      g.fillStyle(0xE8F4FF, 0.9);
      g.fillEllipse(34, 58, 18, 5);
      g.fillEllipse(68, 46, 16, 5);
      g.generateTexture('tree_snowcap', 96, 98);
      g.destroy();
    }
  }

  window.__mainSceneHooks = window.__mainSceneHooks || [];
  window.__mainSceneHooks.push(function (scene) {
    if (scene.__treesHooked) return;
    scene.__treesHooked = true;

    const W = scene.scale.width;
    const H = scene.scale.height;
    const groundY = H - 40;

    // Прячем одиночное дерево из game.js — его заменит сезонная группа
    if (scene.tree) scene.tree.setVisible(false);
    if (scene.treeShadow) scene.treeShadow.setVisible(false);

    const hasExtGreen = scene.textures.exists('ext_tree_green_1');
    const hasExtOrange = scene.textures.exists('ext_tree_orange_1');
    const hasExtBare = scene.textures.exists('ext_tree_bare_1');
    const hasExtPine = scene.textures.exists('ext_tree_pine_snow_1');

    if (!hasExtGreen) {
      makeProceduralTree(scene, 'tree_spring', 'spring');
      makeProceduralTree(scene, 'tree_summer', 'summer');
    }
    if (!hasExtOrange) makeProceduralTree(scene, 'tree_autumn', 'autumn');
    if (!hasExtBare) makeProceduralTree(scene, 'tree_winter', 'winter');
    makePine(scene, 'tree_pine_green', false);
    makePine(scene, 'tree_pine_snow', true);
    makeOverlays(scene);

    // Деревья: 5 лиственных (яблони) + 2 ели
    const layout = [
      { x: W * 0.07, scale: 0.62, kind: 'deciduous', variant: 0 },
      { x: W * 0.22, scale: 0.54, kind: 'deciduous', variant: 1 },
      { x: W * 0.40, scale: 0.66, kind: 'deciduous', variant: 0 },
      { x: W * 0.58, scale: 0.58, kind: 'deciduous', variant: 1 },
      { x: W * 0.76, scale: 0.64, kind: 'deciduous', variant: 0 },
      { x: W * 0.91, scale: 0.52, kind: 'deciduous', variant: 1 },
      { x: W * 0.31, scale: 0.52, kind: 'pine', variant: 0 },
      { x: W * 0.67, scale: 0.46, kind: 'pine', variant: 1 }
    ];

    scene.trees = [];
    scene.treesGroup = scene.add.group();

    layout.forEach(function (item) {
      const container = scene.add.container(item.x, groundY).setDepth(3);
      const spr = scene.add.image(0, 0, 'tree_summer').setOrigin(0.5, 1);
      const blossom = scene.add.image(0, 0, 'tree_blossom').setOrigin(0.5, 0.5).setVisible(false);
      const snowcap = scene.add.image(0, 0, 'tree_snowcap').setOrigin(0.5, 0.5).setVisible(false);
      container.add([spr, blossom, snowcap]);
      container.setScale(item.scale);

      const tree = {
        container: container,
        sprite: spr,
        blossom: blossom,
        snowcap: snowcap,
        kind: item.kind,
        variant: item.variant,
        x: item.x,
        baseY: groundY,
        scale: item.scale,
        _season: -1
      };
      scene.trees.push(tree);
      scene.treesGroup.add(container);
      if (Array.isArray(scene.tintables)) {
        scene.tintables.push(spr);
        if (item.kind === 'deciduous') scene.tintables.push(blossom, snowcap);
      }
    });

    function setDeciduous(tree, season) {
      const v = tree.variant;
      const extGreen = v === 0 ? 'ext_tree_green_1' : 'ext_tree_green_2';
      const extOrange = v === 0 ? 'ext_tree_orange_1' : 'ext_tree_orange_2';
      const extBare = v === 0 ? 'ext_tree_bare_1' : 'ext_tree_bare_2';
      const has = scene.textures.exists.bind(scene.textures);

      tree.blossom.setVisible(false);
      tree.snowcap.setVisible(false);

      if (season === 0) { // весна
        if (has(extGreen)) { tree.sprite.setTexture(extGreen); }
        else { tree.sprite.setTexture('tree_spring'); }
        tree.sprite.setOrigin(0.5, 1);
        tree.blossom.setVisible(true);
        tree.blossom.setPosition(0, -tree.sprite.displayHeight * 0.70);
        tree.blossom.setDisplaySize(tree.sprite.displayWidth * 0.92, tree.sprite.displayHeight * 0.48);
      } else if (season === 1) { // лето
        if (has(extGreen)) { tree.sprite.setTexture(extGreen); }
        else { tree.sprite.setTexture('tree_summer'); }
        tree.sprite.setOrigin(0.5, 1);
      } else if (season === 2) { // осень
        if (has(extOrange)) { tree.sprite.setTexture(extOrange); }
        else { tree.sprite.setTexture('tree_autumn'); }
        tree.sprite.setOrigin(0.5, 1);
      } else { // зима
        if (has(extBare)) { tree.sprite.setTexture(extBare); }
        else { tree.sprite.setTexture('tree_winter'); }
        tree.sprite.setOrigin(0.5, 1);
        tree.snowcap.setVisible(true);
        tree.snowcap.setPosition(0, -tree.sprite.displayHeight * 0.56);
        tree.snowcap.setDisplaySize(tree.sprite.displayWidth * 1.15, tree.sprite.displayHeight * 0.55);
      }
    }

    function setPine(tree, season) {
      if (season === 3 && hasExtPine) {
        tree.sprite.setTexture(tree.variant === 0 ? 'ext_tree_pine_snow_1' : 'ext_tree_pine_snow_2');
      } else {
        tree.sprite.setTexture(season === 3 ? 'tree_pine_snow' : 'tree_pine_green');
      }
      tree.sprite.setOrigin(0.5, 1);
    }

    function seasonName(season) {
      return ['spring', 'summer', 'autumn', 'winter'][season % 4];
    }

    function applySeason(season, animate) {
      season = ((season % 4) + 4) % 4;
      scene.trees.forEach(function (tree) {
        if (tree._season === season) return;
        const prev = tree._season;
        tree._season = season;

        function swap() {
          if (tree.kind === 'deciduous') setDeciduous(tree, season);
          else setPine(tree, season);
        }

        if (!animate || prev === -1) {
          swap();
          tree.container.setAlpha(1);
          return;
        }
        scene.tweens.killTweensOf(tree.container);
        scene.tweens.add({
          targets: tree.container,
          alpha: 0.15,
          duration: 280,
          ease: 'Sine.easeIn',
          onComplete: function () {
            swap();
            scene.tweens.add({
              targets: tree.container,
              alpha: 1,
              duration: 520,
              ease: 'Sine.easeOut'
            });
          }
        });
      });
      scene.__treeSeason = season;
      if (scene.treesInfoText) {
        scene.treesInfoText.setText(seasonName(season));
      }
    }

    const initial = (typeof window.currentSeason === 'number') ? window.currentSeason : 0;
    applySeason(initial, false);

    function onSeasonChange(e) {
      const s = (e && typeof e.detail === 'number') ? e.detail : ((typeof window.currentSeason === 'number') ? window.currentSeason : 0);
      applySeason(s, true);
    }
    window.addEventListener('pd-season-change', onSeasonChange);

    // Резервная проверка на случай, если событие не дошло
    const seasonPoll = scene.time.addEvent({
      delay: 500,
      loop: true,
      callback: function () {
        const s = (typeof window.currentSeason === 'number') ? window.currentSeason : 0;
        if (s !== scene.__treeSeason) applySeason(s, true);
      }
    });

    scene.events.once('shutdown', function () {
      window.removeEventListener('pd-season-change', onSeasonChange);
      if (seasonPoll) seasonPoll.remove();
      scene.__treesHooked = false;
    });

    scene.applyTreeSeason = applySeason;
  });
})();
