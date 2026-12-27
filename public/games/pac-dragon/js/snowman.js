(function () {
  // Зимний снеговик: внешний CC0-спрайт (Winter Tileset) + процедурная метла,
  // fallback — полностью процедурный снеговик с морковкой и метлой.
  // Появляется зимой на земле и на платформе, при касании даёт бонус.

  function makeFallback(scene) {
    if (!scene.textures.exists('snowman_fallback')) {
      const g = scene.make.graphics({ x: 0, y: 0, add: false });
      // Тень
      g.fillStyle(0xBFD7FF, 0.5); g.fillEllipse(60, 190, 100, 18);
      // Нижний, средний и верхний снежные комы
      g.fillStyle(0xFFFFFF, 1); g.fillCircle(60, 152, 40);
      g.fillStyle(0xEAF4FF, 0.8); g.fillEllipse(46, 162, 38, 18);
      g.fillStyle(0xFFFFFF, 1); g.fillCircle(60, 102, 29);
      g.fillStyle(0xEAF4FF, 0.7); g.fillEllipse(49, 110, 26, 13);
      g.fillStyle(0xFFFFFF, 1); g.fillCircle(60, 58, 23);
      // Глаза-угольки, улыбка, пуговицы
      g.fillStyle(0x222222, 1); g.fillCircle(52, 54, 3); g.fillCircle(68, 54, 3);
      g.fillCircle(60, 100, 3.5); g.fillCircle(60, 124, 3.5); g.fillCircle(60, 148, 3.5);
      g.fillCircle(55, 64, 2); g.fillCircle(60, 67, 2); g.fillCircle(65, 64, 2);
      // Морковка-нос
      g.fillStyle(0xFF7A1A, 1); g.fillTriangle(60, 58, 96, 64, 60, 68);
      g.fillStyle(0xE05A00, 1); g.fillTriangle(60, 64, 90, 65, 60, 68);
      // Красный шарф
      g.fillStyle(0xD32F2F, 1); g.fillRoundedRect(39, 78, 42, 10, 4);
      g.fillRoundedRect(68, 84, 10, 26, 4);
      // Шляпа-цилиндр
      g.fillStyle(0x263238, 1); g.fillRect(40, 26, 40, 5); g.fillRect(48, 0, 24, 28);
      g.fillStyle(0xD32F2F, 1); g.fillRect(48, 19, 24, 6);
      // Ручки-веточки
      g.lineStyle(4, 0x6B4423, 1);
      g.beginPath(); g.moveTo(34, 100); g.lineTo(8, 82); g.strokePath();
      g.beginPath(); g.moveTo(86, 100); g.lineTo(112, 84); g.strokePath();
      g.generateTexture('snowman_fallback', 120, 200);
      g.destroy();
    }

    if (!scene.textures.exists('snowman_broom')) {
      const b = scene.make.graphics({ x: 0, y: 0, add: false });
      // Палка
      b.fillStyle(0x8D6E63, 1); b.fillRoundedRect(36, 0, 7, 96, 3);
      b.fillStyle(0x6D4C41, 1); b.fillRect(36, 0, 2, 96);
      // Метёлка из прутьев
      b.fillStyle(0xC9A227, 1);
      b.fillTriangle(16, 92, 62, 92, 39, 126);
      b.fillStyle(0xE0B93A, 1);
      for (let i = 0; i < 5; i++) {
        const x = 22 + i * 8;
        b.fillTriangle(x, 93, x + 4, 93, 39 + (i - 2) * 3, 124);
      }
      b.fillStyle(0x9C7A1C, 1); b.fillRect(16, 90, 46, 5);
      b.generateTexture('snowman_broom', 80, 130);
      b.destroy();
    }
  }

  window.__mainSceneHooks = window.__mainSceneHooks || [];
  window.__mainSceneHooks.push(function (scene) {
    if (scene.__snowmanHooked) return;
    scene.__snowmanHooked = true;

    const W = scene.scale.width;
    const H = scene.scale.height;
    const groundY = H - 40;

    makeFallback(scene);
    const useExt = scene.textures.exists('ext_snowman');
    const manTex = useExt ? 'ext_snowman' : 'snowman_fallback';
    if (typeof scene.health !== 'number') scene.health = 100;
    scene.score = scene.score || 0;

    scene.snowmen = [];

    function addSnowman(x, baseY, scale, key) {
      const c = scene.add.container(x, baseY).setDepth(3);
      const body = scene.add.image(0, 0, manTex).setOrigin(0.5, 1);
      const broom = scene.add.image(0, 0, 'snowman_broom').setOrigin(0.5, 1);
      if (useExt) {
        body.setDisplaySize(193 * scale, 210 * scale);
        // Метла справа, прислонена к снеговику
        broom.setDisplaySize(62 * scale, 102 * scale);
        broom.setPosition(52 * scale, -6 * scale);
        broom.setAngle(16);
      } else {
        body.setDisplaySize(120 * scale, 200 * scale);
        broom.setDisplaySize(64 * scale, 104 * scale);
        broom.setPosition(54 * scale, 0);
        broom.setAngle(14);
      }
      c.add([body, broom]);
      const sm = { container: c, body: body, broom: broom, x: x, baseY: baseY, scale: scale, key: key, _bonus: false };
      scene.snowmen.push(sm);
      return sm;
    }

    // На земле (между деревьями) и на статичной платформе слева
    addSnowman(W * 0.48, groundY, 0.52, 'ground');
    addSnowman(W * 0.25, H - 216, 0.36, 'platform');

    scene.snowmanGroup = scene.add.group();

    function isWinter() {
      return ((typeof window.currentSeason === 'number' ? window.currentSeason : 0) % 4) === 3;
    }

    function applySeason(animate) {
      const winter = isWinter();
      scene.snowmanGroup.children.each(function (sm) {
        const c = sm.container;
        if (winter) {
          c.setVisible(true);
          if (animate) {
            c.setAlpha(0);
            scene.tweens.add({ targets: c, alpha: 1, duration: 600, ease: 'Sine.easeOut' });
          } else {
            c.setAlpha(1);
          }
        } else {
          c.setVisible(false);
          sm._bonus = false;
        }
      });
      scene.__snowmanWinter = winter;
    }

    // Регистрируем в группе для удобной итерации
    scene.snowmen.forEach(function (sm) { scene.snowmanGroup.add(sm.container); });
    // У снеговиков отдельная плавная «дышащая» анимация
    scene.snowmen.forEach(function (sm, i) {
      scene.tweens.add({
        targets: sm.container,
        scaleY: { from: 1, to: 1.025 },
        duration: 1400 + i * 200,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
    });

    applySeason(false);

    function onSeasonChange() { applySeason(true); }
    window.addEventListener('pd-season-change', onSeasonChange);
    const poll = scene.time.addEvent({
      delay: 500, loop: true,
      callback: function () { if (isWinter() !== scene.__snowmanWinter) applySeason(true); }
    });

    function giveBonus(sm) {
      if (sm._bonus) return;
      sm._bonus = true;
      scene.score = (scene.score || 0) + 10;
      if (typeof scene.health === 'number') scene.health = Math.min(100, scene.health + 5);
      if (scene.uiText) {
        const hp = (typeof scene.health === 'number') ? scene.health : 100;
        scene.uiText.setText('Здоровье: ' + hp);
      }
      if (window.PDSfx && window.PDSfx.pickup) window.PDSfx.pickup();
      const t = scene.add.text(sm.x, sm.baseY - 150 * sm.scale, '+10 ❄', {
        fontFamily: 'Rajdhani', fontSize: '24px', color: '#B3E5FC', stroke: '#000', strokeThickness: 3
      }).setOrigin(0.5).setDepth(1001);
      scene.tweens.add({
        targets: t, y: t.y - 34, alpha: 0, duration: 900, ease: 'Cubic.easeOut',
        onComplete: function () { t.destroy(); }
      });
    }

    const origUpdate = scene.update ? scene.update.bind(scene) : null;
    scene.update = function (t, dt) {
      if (origUpdate) origUpdate(t, dt);
      if (!isWinter() || !scene.player || !scene.snowmen) return;
      const px = scene.player.x, py = scene.player.y;
      scene.snowmen.forEach(function (sm) {
        if (sm._bonus || !sm.container.visible) return;
        const top = sm.baseY - (useExt ? 210 : 200) * sm.scale;
        const cx = sm.x;
        if (Math.abs(px - cx) < 38 && py > top - 20 && py < sm.baseY + 10) {
          giveBonus(sm);
        }
      });
    };

    scene.events.once('shutdown', function () {
      window.removeEventListener('pd-season-change', onSeasonChange);
      if (poll) poll.remove();
      scene.__snowmanHooked = false;
      scene.snowmen = [];
    });
  });
})();
