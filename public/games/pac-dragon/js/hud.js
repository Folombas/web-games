(function () {
  // HUD: сезон с иконкой, день, время суток (утро/день/вечер/ночь),
  // здоровье, монеты и очки. Счётчики перцев (chili.js) и яблок (apples.js)
  // остаются справа и не перекрываются.
  window.__mainSceneHooks = window.__mainSceneHooks || [];
  window.__mainSceneHooks.push(function (scene) {
    if (scene.__hudHooked) return;
    scene.__hudHooked = true;

    const W = scene.scale.width;
    const H = scene.scale.height;

    // Округлянная панель
    if (!scene.textures.exists('hud_panel')) {
      const g = scene.make.graphics({ x: 0, y: 0, add: false });
      g.fillStyle(0x0b1020, 0.42);
      g.fillRoundedRect(0, 0, 240, 48, 14);
      g.lineStyle(2, 0xffffff, 0.16);
      g.strokeRoundedRect(1, 1, 238, 46, 14);
      g.generateTexture('hud_panel', 240, 48);
      g.destroy();
    }

    // Прячем старый текст цикла — его заменит панель HUD
    if (scene.cycleText) scene.cycleText.setVisible(false);

    // Левая панель: здоровье / монеты / очки
    const leftPanel = scene.add.image(20, 16, 'hud_panel').setOrigin(0, 0).setDepth(990).setDisplaySize(430, 48);
    if (scene.uiText) {
      scene.uiText
        .setPosition(34, 28)
        .setOrigin(0, 0)
        .setDepth(991)
        .setFontSize(24)
        .setStroke('#000', 3);
    }

    // Центральная панель: сезон + день + время суток
    const centerPanel = scene.add.image(W / 2, 14, 'hud_panel').setOrigin(0.5, 0).setDepth(990).setDisplaySize(390, 50);
    const seasonText = scene.add.text(W / 2, 39, '', {
      fontFamily: 'Rajdhani', fontSize: '22px', color: '#FFFFFF', stroke: '#000', strokeThickness: 3
    }).setOrigin(0.5).setDepth(991);

    // Стилизуем правые счётчики (перцы/яблоки), не меняя их логику
    if (scene.chiliText) scene.chiliText.setPosition(W - 20, 62).setFontSize(28).setDepth(991);
    if (scene.applesText) scene.applesText.setPosition(W - 20, 100).setFontSize(26).setDepth(991);

    const SEASONS = [
      { icon: '🌸', name: 'Весна' },
      { icon: '☀️', name: 'Лето' },
      { icon: '🍂', name: 'Осень' },
      { icon: '❄️', name: 'Зима' }
    ];

    function timeLabel() {
      let phase = 'day';
      if (typeof scene.getDayPhase === 'function') phase = scene.getDayPhase();
      else if (typeof scene.cycleT === 'number') {
        const t = scene.cycleT;
        phase = t < 0.10 ? 'dawn' : (t < 0.42 ? 'day' : (t < 0.58 ? 'sunset' : 'night'));
      }
      if (phase === 'dawn') return '🌅 Утро';
      if (phase === 'sunset') return '🌇 Вечер';
      if (phase === 'night') return '🌙 Ночь';
      return '☀️ День';
    }

    let lastSeason = '', lastCenter = '', lastLeft = '';
    const statsText = scene.uiText;

    function refresh() {
      const season = ((typeof window.currentSeason === 'number') ? window.currentSeason : 0) % 4;
      const sd = SEASONS[(season + 4) % 4];
      const day = scene.dayCount || 1;
      const center = sd.icon + ' ' + sd.name + '   •   📅 День ' + day + '   •   ' + timeLabel();
      if (center !== lastCenter) {
        seasonText.setText(center);
        lastCenter = center;
      }
      // Подгоняем ширину центральной панели под текст
      const w = Math.max(360, seasonText.width + 44);
      centerPanel.setDisplaySize(w, 50);
      centerPanel.x = W / 2;
      seasonText.x = W / 2;

      const hp = (typeof scene.health === 'number') ? Math.max(0, Math.round(scene.health)) : 100;
      const coins = scene.__coinScore || 0;
      const score = scene.score || 0;
      const left = '❤️ ' + hp + '   🪙 ' + coins + '   ⭐ ' + score;
      if (statsText && left !== lastLeft) {
        statsText.setText(left);
        lastLeft = left;
      }
      if (statsText) {
        leftPanel.setDisplaySize(Math.max(300, statsText.width + 36), 48);
      }
    }

    refresh();
    const timer = scene.time.addEvent({ delay: 150, loop: true, callback: refresh });

    function layout() {
      const nw = scene.scale.width;
      centerPanel.x = nw / 2;
      seasonText.x = nw / 2;
      if (scene.chiliText) scene.chiliText.setPosition(nw - 20, 62);
      if (scene.applesText) scene.applesText.setPosition(nw - 20, 100);
      refresh();
    }
    scene.scale.on('resize', layout);

    scene.hudRefresh = refresh;
    scene.events.once('shutdown', function () {
      scene.scale.off('resize', layout);
      if (timer) timer.remove();
      scene.__hudHooked = false;
    });
  });
})();
