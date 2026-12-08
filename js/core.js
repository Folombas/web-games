document.addEventListener('DOMContentLoaded', () => {
    // 1. ЛОГИКА ТЕМЫ
    const themeBtn = document.getElementById('theme-toggle');
    const htmlEl = document.documentElement;

    function updateThemeUI() {
        const isDark = htmlEl.getAttribute('data-theme') === 'dark';
        if (themeBtn) themeBtn.textContent = isDark ? '☀️' : '🌙';
        
        // Обновляем цвет адресной строки в браузере
        const meta = document.querySelector('meta[name="theme-color"]') || document.createElement('meta');
        meta.name = 'theme-color';
        meta.content = isDark ? '#141218' : '#FEF7FF';
        document.head.appendChild(meta);
    }

    // Инициализация темы
    const savedTheme = localStorage.getItem('wg-theme') || (window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
    htmlEl.setAttribute('data-theme', savedTheme);
    updateThemeUI();

    if (themeBtn) {
        themeBtn.addEventListener('click', () => {
            const current = htmlEl.getAttribute('data-theme');
            const next = current === 'dark' ? 'light' : 'dark';
            htmlEl.setAttribute('data-theme', next);
            localStorage.setItem('wg-theme', next);
            updateThemeUI();
        });
    }

    // 2. ЛОГИКА ПОИСКА И ФИЛЬТРОВ
    const searchInput = document.getElementById('game-search');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const cards = document.querySelectorAll('.game-card');
    let activeFilter = 'all';

    if (cards.length === 0) return;

    function applyFilters() {
        const query = searchInput ? searchInput.value.toLowerCase().trim() : '';

        cards.forEach(card => {
            const title = card.querySelector('h2')?.textContent.toLowerCase() || '';
            const desc = card.querySelector('p')?.textContent.toLowerCase() || '';
            const cat = card.getAttribute('data-category') || 'all';

            const matchesSearch = title.includes(query) || desc.includes(query);
            const matchesFilter = activeFilter === 'all' || cat === activeFilter;

            card.style.display = (matchesSearch && matchesFilter) ? 'block' : 'none';
        });
    }

    if (searchInput) searchInput.addEventListener('input', applyFilters);

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            activeFilter = btn.getAttribute('data-filter');
            applyFilters();
        });
    });
});
