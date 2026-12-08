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

// Утилиты для локальных рекордов
window.GameRecords = {
    getKey: (gameId) => `web-games-record-${gameId}`,
    
    get: (gameId) => {
        const val = localStorage.getItem(GameRecords.getKey(gameId));
        return val ? JSON.parse(val) : null;
    },
    
    set: (gameId, score, label = 'Счёт') => {
        const current = GameRecords.get(gameId);
        if (!current || score > current.score) {
            const record = { score, label, date: new Date().toISOString() };
            localStorage.setItem(GameRecords.getKey(gameId), JSON.stringify(record));
            return true; // новый рекорд
        }
        return false;
    }
};

// Отображение рекордов на карточках в лобби
document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.game-card').forEach(card => {
        const gameId = card.dataset.gameId;
        if (!gameId) return;
        
        const record = GameRecords.get(gameId);
        if (record) {
            const badge = document.createElement('div');
            badge.className = 'record-badge';
            badge.innerHTML = `🏆 ${record.label}: <strong>${record.score}</strong>`;
            card.appendChild(badge);
        }
    });
});

// Логика переключения темы
document.addEventListener('DOMContentLoaded', () => {
    const btn = document.getElementById('theme-toggle');
    if (!btn) return;

    const updateIcon = () => {
        const current = document.documentElement.getAttribute('data-theme');
        btn.textContent = current === 'dark' ? '☀️' : '🌙';
    };
    updateIcon();

    btn.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme');
        const next = current === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', next);
        localStorage.setItem('wg-theme', next);
        updateIcon();
    });
});

// Логика фильтрации (работает вместе с поиском)
document.addEventListener('DOMContentLoaded', () => {
    const filterBtns = document.querySelectorAll('.filter-btn');
    const gameCards = document.querySelectorAll('.game-card');
    const searchInput = document.getElementById('game-search');

    if (filterBtns.length === 0) return;

    let activeFilter = 'all';

    function applyFilters() {
        const query = searchInput ? searchInput.value.toLowerCase().trim() : '';
        
        gameCards.forEach(card => {
            const title = card.querySelector('h2')?.textContent.toLowerCase() || '';
            const desc = card.querySelector('p')?.textContent.toLowerCase() || '';
            const cat = card.getAttribute('data-category') || 'all';
            
            const matchesSearch = title.includes(query) || desc.includes(query);
            const matchesFilter = activeFilter === 'all' || cat === activeFilter;
            
            card.style.display = (matchesSearch && matchesFilter) ? '' : 'none';
        });
    }

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            activeFilter = btn.getAttribute('data-filter');
            applyFilters();
        });
    });

    if (searchInput) {
        searchInput.addEventListener('input', applyFilters);
    }
});

// Обновление цвета адресной строки (Theme Color) при смене темы
document.addEventListener('DOMContentLoaded', () => {
    function updateMetaThemeColor() {
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        const color = isDark ? '#141218' : '#FEF7FF';
        let meta = document.querySelector('meta[name="theme-color"]');
        if (!meta) {
            meta = document.createElement('meta');
            meta.name = 'theme-color';
            document.head.appendChild(meta);
        }
        meta.content = color;
    }
    
    // Вызываем при загрузке
    updateMetaThemeColor();
    
    // Слушаем клик по кнопке темы, чтобы обновить цвет
    const themeBtn = document.getElementById('theme-toggle');
    if (themeBtn) {
        themeBtn.addEventListener('click', () => {
            setTimeout(updateMetaThemeColor, 50);
        });
    }
});
