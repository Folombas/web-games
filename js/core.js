/* Общие игровые утилиты: рандом, числа/рекорды в localStorage, свайпы. */

export function randomInt(n) {
  return Math.floor(Math.random() * n);
}

export function loadNumber(key, fallback) {
  const raw = localStorage.getItem(key);
  if (raw === null || raw === '') return fallback;
  const v = Number(raw);
  return Number.isFinite(v) ? v : fallback;
}

export function loadBest(key) {
  return loadNumber(key, 0);
}

export function saveBest(key, value) {
  localStorage.setItem(key, String(value));
}

/* Свайпы на window: вызывает handler(dx, dy) при жесте длиннее 24px. */
export function onSwipe(handler) {
  let start = null;
  window.addEventListener('touchstart', (e) => {
    start = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  }, { passive: true });
  window.addEventListener('touchmove', (e) => {
    if (!start) return;
    const dx = e.touches[0].clientX - start.x;
    const dy = e.touches[0].clientY - start.y;
    if (Math.abs(dx) < 24 && Math.abs(dy) < 24) return;
    handler(dx, dy);
    start = null;
  }, { passive: true });
}


/* Автопауза: cb вызывается, когда вкладка теряет фокус или скрывается. */
export function onAutoPause(cb) {
  window.addEventListener('blur', cb);
  document.addEventListener('visibilitychange', () => { if (document.hidden) cb(); });
}

/* JSON-настройки в localStorage с защитой от битых данных и недоступности. */
export function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch (e) {
    return fallback;
  }
}

export function saveJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    /* localStorage недоступен — продолжаем без сохранения. */
  }
}

// Фильтрация игр по поисковому запросу
document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.getElementById('game-search');
    if (!searchInput) return;

    const gameCards = document.querySelectorAll('.game-card');

    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase().trim();
        gameCards.forEach(card => {
            const title = card.querySelector('h2')?.textContent.toLowerCase() || '';
            const desc = card.querySelector('p')?.textContent.toLowerCase() || '';
            const matches = title.includes(query) || desc.includes(query);
            card.style.display = matches ? '' : 'none';
        });
    });
});
