(function () {
  // Внешние CC0-ассеты (см. ASSETS_SOURCES.md). Пути относительные от index.html,
  // поэтому работают и локально, и на GitHub Pages с base /web-games/.
  var ASSETS = [
    { key: 'ext_tree_green_1', file: 'tree_green_1.png' },
    { key: 'ext_tree_green_2', file: 'tree_green_2.png' },
    { key: 'ext_tree_orange_1', file: 'tree_orange_1.png' },
    { key: 'ext_tree_orange_2', file: 'tree_orange_2.png' },
    { key: 'ext_tree_bare_1', file: 'tree_bare_1.png' },
    { key: 'ext_tree_bare_2', file: 'tree_bare_2.png' },
    { key: 'ext_tree_pine_snow_1', file: 'tree_pine_snow_1.png' },
    { key: 'ext_tree_pine_snow_2', file: 'tree_pine_snow_2.png' },
    { key: 'ext_bush_1', file: 'bush_1.png' },
    { key: 'ext_bush_2', file: 'bush_2.png' },
    { key: 'ext_flower_blue', file: 'flower_blue.png' },
    { key: 'ext_flower_red', file: 'flower_red.png' },
    { key: 'ext_flower_purple', file: 'flower_purple.png' },
    { key: 'ext_grass_tuft', file: 'grass_tuft.png' },
    { key: 'ext_platform_grass', file: 'platform_grass.png' },
    { key: 'ext_platform_snow', file: 'platform_snow.png' },
    { key: 'ext_snowman', file: 'snowman.png' },
    { key: 'ext_snowflake', file: 'snowflake.png' },
    { key: 'ext_apple', file: 'apple_ext.png' },
    { key: 'ext_santa_0', file: 'santa_frame0.png' },
    { key: 'ext_santa_1', file: 'santa_frame1.png' },
    { key: 'ext_santa_2', file: 'santa_frame2.png' },
    { key: 'ext_santa_3', file: 'santa_frame3.png' }
  ];

  var images = {};
  var failures = 0;

  function makeUrl(file) {
    try {
      return new URL('assets/ext/' + file, document.baseURI).href;
    } catch (e) {
      return 'assets/ext/' + file;
    }
  }

  window.PDAssets = {
    keys: ASSETS.map(function (a) { return a.key; }),
    has: function (key) { return !!images[key]; },
    available: function () { return Object.keys(images).length; },
    failures: function () { return failures; },
    register: function (scene) {
      Object.keys(images).forEach(function (key) {
        if (!scene.textures.exists(key)) {
          try {
            scene.textures.addImage(key, images[key]);
          } catch (e) {
            console.warn('[assets] не удалось зарегистрировать ' + key + ', используется процедурный fallback', e);
          }
        }
      });
    }
  };

  // Регистрируем внешние текстуры первым хуком, чтобы остальные модули
  // могли сразу проверять scene.textures.exists('ext_...').
  window.__mainSceneHooks = window.__mainSceneHooks || [];
  window.__mainSceneHooks.push(function (scene) {
    if (scene.__pdAssetsRegistered) return;
    scene.__pdAssetsRegistered = true;
    window.PDAssets.register(scene);
  });

  // Оборачиваем window.onload из game.js: сначала грузим картинки, затем
  // запускаем игру. При ошибке/таймауте игра всё равно стартует на fallback-текстурах.
  var originalOnload = window.onload;
  var started = false;

  function startGame() {
    if (started) return;
    started = true;
    if (typeof originalOnload === 'function') {
      try {
        originalOnload();
      } catch (e) {
        console.error('[assets] ошибка запуска игры', e);
      }
    }
  }

  window.onload = function () {
    var remaining = ASSETS.length;
    var done = false;
    function finishBatch() {
      if (done) return;
      done = true;
      clearTimeout(timer);
      startGame();
    }

    var timer = setTimeout(function () {
      console.warn('[assets] таймаут загрузки внешних ассетов (' + remaining + ' не загружено) — процедурный fallback');
      failures += remaining;
      finishBatch();
    }, 4000);

    if (!remaining) {
      finishBatch();
      return;
    }

    ASSETS.forEach(function (a) {
      var img = new Image();
      img.onload = function () {
        if (img.naturalWidth > 0 && img.naturalHeight > 0) images[a.key] = img;
        else { failures++; console.warn('[assets] пустой файл ' + a.file + ' — fallback'); }
        remaining--;
        if (remaining === 0) finishBatch();
      };
      img.onerror = function () {
        failures++;
        console.warn('[assets] не загружен ' + a.file + ' — используется процедурный fallback');
        remaining--;
        if (remaining === 0) finishBatch();
      };
      img.src = makeUrl(a.file);
    });
  };
})();
