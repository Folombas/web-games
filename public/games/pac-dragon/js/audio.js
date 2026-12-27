(function () {
  let ctx = null;
  let unlocked = false;
  let ambient = { season: -1, nodes: [], timers: [], master: null };

  function getCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') {
      try { ctx.resume(); } catch (e) {}
    }
    return ctx;
  }

  function tone(freq, type, dur, vol, slideTo, delay) {
    const c = getCtx();
    if (!c) return;
    const t0 = c.currentTime + (delay || 0);
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) {
      try { osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur); } catch (e) {}
    }
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol || 0.06, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g); g.connect(c.destination);
    osc.start(t0); osc.stop(t0 + dur + 0.05);
  }

  window.PDSfx = {
    jump()  { tone(520, 'square', 0.14, 0.05, 760); },
    pickup(){ tone(880, 'triangle', 0.12, 0.07, 1320); },
    fire()  {
      tone(180, 'sawtooth', 0.25, 0.06, 90);
      setTimeout(function () { tone(220, 'sawtooth', 0.2, 0.05, 100); }, 60);
    },
    hurt()  { tone(160, 'sawtooth', 0.3, 0.08, 80); },
    ach()   {
      tone(660, 'sine', 0.12, 0.08);
      setTimeout(function () { tone(880, 'sine', 0.12, 0.08); }, 100);
      setTimeout(function () { tone(1320, 'sine', 0.2, 0.08); }, 200);
    },
    // Колокольчики Санты
    bells() {
      const notes = [1318.5, 1568, 1760, 2093, 1760, 1568];
      notes.forEach(function (f, i) {
        tone(f, 'sine', 0.35, 0.06, null, i * 0.11);
        tone(f * 2.01, 'triangle', 0.18, 0.018, null, i * 0.11);
      });
    },
    // Короткий сигнал сезонной смены (необязательный)
    season() {
      tone(523, 'sine', 0.2, 0.05, 784);
      tone(784, 'sine', 0.28, 0.04, 1046, 0.14);
    }
  };

  // ===== Сезонный эмбиент =====
  let noiseBuffer = null;
  function getNoiseBuffer() {
    if (noiseBuffer || !ctx) return noiseBuffer;
    const len = Math.floor(ctx.sampleRate * 2);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      // немного «коричневого» шума для мягкости
      last = (last + 0.02 * white) / 1.02;
      data[i] = white * 0.6 + last * 2.4;
    }
    noiseBuffer = buf;
    return buf;
  }

  function ensureMaster() {
    if (!ctx) return null;
    if (!ambient.master) {
      ambient.master = ctx.createGain();
      ambient.master.gain.value = 0.75;
      ambient.master.connect(ctx.destination);
    }
    return ambient.master;
  }

  function addNoiseLoop(opts) {
    if (!ctx) return;
    const src = ctx.createBufferSource();
    src.buffer = getNoiseBuffer();
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = opts.type || 'lowpass';
    filter.frequency.value = opts.freq || 500;
    filter.Q.value = opts.q || 0.7;
    const gain = ctx.createGain();
    gain.gain.value = opts.vol || 0.02;
    src.connect(filter); filter.connect(gain); gain.connect(ensureMaster());
    let lfo = null, lfoGain = null;
    if (opts.lfoHz) {
      lfo = ctx.createOscillator();
      lfo.frequency.value = opts.lfoHz;
      lfoGain = ctx.createGain();
      lfoGain.gain.value = opts.lfoDepth || (opts.vol || 0.02) * 0.45;
      lfo.connect(lfoGain); lfoGain.connect(gain.gain);
      lfo.start();
    }
    src.start();
    ambient.nodes.push(src, filter, gain, lfo, lfoGain);
  }

  function addNoiseBurst(type, freq, q, vol, dur, when) {
    if (!ctx) return;
    const t0 = ctx.currentTime + (when || 0);
    const src = ctx.createBufferSource();
    src.buffer = getNoiseBuffer();
    const filter = ctx.createBiquadFilter();
    filter.type = type; filter.frequency.value = freq; filter.Q.value = q || 1;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.06);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter); filter.connect(g); g.connect(ensureMaster());
    src.start(t0, Math.random() * 1.2, dur + 0.1);
    src.stop(t0 + dur + 0.15);
  }

  function schedule(fn, minMs, maxMs) {
    let timerId = null;
    function tick() {
      try { fn(); } catch (e) {}
      timerId = setTimeout(tick, minMs + Math.random() * (maxMs - minMs));
      ambient.timers.push(timerId);
    }
    timerId = setTimeout(tick, minMs * 0.5 + Math.random() * (maxMs - minMs) * 0.5);
    ambient.timers.push(timerId);
  }

  function stopAmbientNodes() {
    ambient.timers.forEach(function (id) { clearTimeout(id); });
    ambient.timers = [];
    ambient.nodes.forEach(function (n) {
      if (!n) return;
      try { if (typeof n.stop === 'function') n.stop(); } catch (e) {}
      try { if (typeof n.disconnect === 'function') n.disconnect(); } catch (e) {}
    });
    ambient.nodes = [];
  }

  function startAmbientSeason(season) {
    if (!ctx || !unlocked) return;
    stopAmbientNodes();
    ambient.season = season;

    if (season === 0) {
      // Весна: лёгкий ветерок, птицы и капель
      addNoiseLoop({ type: 'lowpass', freq: 700, q: 0.5, vol: 0.012, lfoHz: 0.11, lfoDepth: 0.006 });
      schedule(function () {
        // Птичья трель
        const base = 1900 + Math.random() * 900;
        tone(base, 'sine', 0.09, 0.03, base * 1.35);
        tone(base * 1.35, 'sine', 0.1, 0.025, base * 0.95, 0.11);
        if (Math.random() < 0.5) tone(base * 1.1, 'sine', 0.08, 0.022, base * 1.5, 0.24);
      }, 3800, 8200);
      schedule(function () {
        // Капель
        const f = 1400 + Math.random() * 900;
        tone(f, 'sine', 0.12, 0.03, f * 0.65);
      }, 2600, 5600);
    } else if (season === 1) {
      // Лето: цикады и тёплый ветер
      addNoiseLoop({ type: 'highpass', freq: 4200, q: 0.8, vol: 0.008, lfoHz: 42, lfoDepth: 0.007 });
      addNoiseLoop({ type: 'lowpass', freq: 520, q: 0.5, vol: 0.016, lfoHz: 0.09, lfoDepth: 0.009 });
    } else if (season === 2) {
      // Осень: шорох листьев и порывы ветра
      addNoiseLoop({ type: 'bandpass', freq: 1500, q: 0.6, vol: 0.018, lfoHz: 0.42, lfoDepth: 0.012 });
      addNoiseLoop({ type: 'lowpass', freq: 340, q: 0.5, vol: 0.016, lfoHz: 0.13, lfoDepth: 0.009 });
      schedule(function () {
        addNoiseBurst('bandpass', 2200 + Math.random() * 900, 1.2, 0.03, 0.7);
        addNoiseBurst('bandpass', 1700 + Math.random() * 700, 1.0, 0.022, 0.9, 0.35);
      }, 3200, 6800);
    } else if (season === 3) {
      // Зима: вьюга (ветер) и редкие колокольчики
      addNoiseLoop({ type: 'lowpass', freq: 430, q: 0.7, vol: 0.032, lfoHz: 0.17, lfoDepth: 0.018 });
      addNoiseLoop({ type: 'bandpass', freq: 1150, q: 0.9, vol: 0.014, lfoHz: 0.31, lfoDepth: 0.01 });
      schedule(function () {
        // Мягкие колокольчики
        const pairs = [[1318.5, 1568], [1568, 2093], [1760, 2349], [1046.5, 1318.5]];
        const p = pairs[Math.floor(Math.random() * pairs.length)];
        tone(p[0], 'sine', 0.5, 0.028);
        tone(p[1], 'sine', 0.45, 0.02, null, 0.16);
      }, 6500, 11000);
    }
  }

  function unlockAudio() {
    if (unlocked) return;
    const c = getCtx();
    if (!c) return;
    unlocked = true;
    startAmbientSeason((typeof window.currentSeason === 'number') ? window.currentSeason : 0);
  }

  window.addEventListener('pointerdown', unlockAudio);
  window.addEventListener('keydown', unlockAudio);

  window.PDAmbient = {
    unlock: unlockAudio,
    setSeason: function (season) {
      if (!unlocked) { ambient.season = season; return; }
      if (!ctx) return;
      startAmbientSeason(season);
    },
    stop: function () { stopAmbientNodes(); ambient.season = -1; }
  };

  window.__mainSceneHooks = window.__mainSceneHooks || [];
  window.__mainSceneHooks.push(function (scene) {
    if (scene.__audioHooked) return;
    scene.__audioHooked = true;

    function onKey(code, fn) {
      scene.input.keyboard.on('keydown-' + code, fn);
    }
    onKey('SPACE', function () { window.PDSfx.jump(); });
    onKey('UP',    function () { window.PDSfx.jump(); });
    onKey('W',     function () { window.PDSfx.jump(); });
    onKey('F',     function () { window.PDSfx.fire(); });

    // При старте сцены синхронизируем сезон (если звук уже разблокирован)
    if (unlocked) window.PDAmbient.setSeason((typeof window.currentSeason === 'number') ? window.currentSeason : 0);

    function onSeasonChange(e) {
      const s = (e && typeof e.detail === 'number') ? e.detail : ((typeof window.currentSeason === 'number') ? window.currentSeason : 0);
      window.PDAmbient.setSeason(s);
    }
    window.addEventListener('pd-season-change', onSeasonChange);

    const origUpdate = scene.update ? scene.update.bind(scene) : null;
    if (origUpdate) {
      scene.update = function (t, dt) {
        origUpdate(t, dt);
        if (typeof scene.chiliCount === 'number') {
          if (scene.__lastChili === undefined) scene.__lastChili = scene.chiliCount;
          if (scene.chiliCount > scene.__lastChili) window.PDSfx.pickup();
          scene.__lastChili = scene.chiliCount;
        }
        if (typeof scene.appleCount === 'number') {
          if (scene.__lastApple === undefined) scene.__lastApple = scene.appleCount;
          if (scene.appleCount > scene.__lastApple) window.PDSfx.pickup();
          scene.__lastApple = scene.appleCount;
        }
      };
    }

    scene.events.once('shutdown', function () {
      window.removeEventListener('pd-season-change', onSeasonChange);
      window.PDAmbient.stop();
      scene.__audioHooked = false;
      scene.__lastChili = undefined;
      scene.__lastApple = undefined;
    });
  });
})();
