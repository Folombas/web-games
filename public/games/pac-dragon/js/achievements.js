(function () {
  const STORAGE_KEY = 'pac-dragon-achievements';
  const ACHIEVEMENTS = [
    { id: 'first-chili', title: 'Первый перец', desc: 'Съешь первый перец чили', icon: '🌶️' },
    { id: 'chili-5', title: 'Любитель острого', desc: 'Съешь 5 перцев', icon: '🔥' },
    { id: 'fire-3', title: 'Дракон-новичок', desc: 'Выпусти огонь 3 раза', icon: '🐉' },
    { id: 'apples-10', title: 'Садовник', desc: 'Собери 10 яблок', icon: '🍎' },
    { id: 'day-3', title: 'Путешественник', desc: 'Проживи 3 игровых дня', icon: '📅' }
  ];
  function load() { try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); } catch (e) { return {}; } }
  function save(state) { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
  function unlock(id) { const s = load(); if (s[id]) return false; s[id] = true; save(s); return true; }
  function isUnlocked(id) { return !!load()[id]; }
  function getUnlocked() { return load(); }
  window.Achievements = { list: ACHIEVEMENTS, unlock, isUnlocked, getUnlocked };
})();
