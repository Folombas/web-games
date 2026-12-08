document.addEventListener('DOMContentLoaded', () => {
    const htmlEl = document.documentElement;
    
    // ==== 1. Логика темы ====
    const themeBtn = document.getElementById('theme-toggle');
    function updateTheme() {
        const isDark = htmlEl.getAttribute('data-theme') === 'dark';
        if (themeBtn) themeBtn.textContent = isDark ? '☀️' : '🌙';
    }
    
    updateTheme(); // Ставим иконку при загрузке

    if (themeBtn) {
        themeBtn.addEventListener('click', () => {
            const nextTheme = htmlEl.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
            htmlEl.setAttribute('data-theme', nextTheme);
            localStorage.setItem('wg-theme', nextTheme);
            updateTheme();
        });
    }

    // ==== 2. Логика поиска и фильтров ====
    const searchInput = document.getElementById('game-search');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const cards = document.querySelectorAll('.game-card');
    
    let activeFilter = 'all';

    function applyFilters() {
        const query = searchInput ? searchInput.value.toLowerCase().trim() : '';

        cards.forEach(card => {
            const title = card.querySelector('h2')?.textContent.toLowerCase() || '';
            const desc = card.querySelector('p')?.textContent.toLowerCase() || '';
            const cat = card.getAttribute('data-category') || 'all';

            const matchesSearch = title.includes(query) || desc.includes(query);
            const matchesFilter = activeFilter === 'all' || cat === activeFilter;

            if (matchesSearch && matchesFilter) {
                card.style.display = 'flex'; // Возвращаем flex для карточек
            } else {
                card.style.display = 'none';
            }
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
