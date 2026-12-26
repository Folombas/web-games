window.__mainSceneHooks = window.__mainSceneHooks || [];
window.__onMainSceneReady = function (scene) {
  window.__mainSceneHooks.forEach(function (fn) {
    try { fn(scene); } catch (e) { console.error('[hook]', e); }
  });
};
