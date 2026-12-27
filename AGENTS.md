# 🤖 AGENTS.md — протокол работы ИИ-агентов в этом репозитории

## Шаг 0. Обязательное чтение
1. **`GAME_VISION.md`** — цели игры, механики-доноры, roadmap, константы баланса, текущее состояние.
2. Этот файл — технические правила.

## Карта проекта
- `public/games/pac-dragon/index.html` — ⭐ точка входа игры (Phaser 3.80.1 через CDN, vanilla JS). Логика разбита на модули в `public/games/pac-dragon/js/*.js`, подключаемые обычными `script`-тегами; порядок подключения важен (см. `GAME_VISION.md`).
- `public/games/pac-dragon/assets/ext/` — CC0-спрайты; `ASSETS_SOURCES.md` — источники и лицензии. У каждого внешнего ассета обязателен процедурный fallback.
- `public/games/pac-dragon/vendor/phaser.min.js` — локальная копия Phaser 3.80.1 (fallback, если CDN недоступен).
- `src/` — Astro-лендинг с кнопкой «Запустить игру». Игровой логики не содержит.
- `.github/workflows/deploy.yml` — автодеплой на GitHub Pages при push в `main`. Не трогать без крайней нужды.
- `main` — единственная рабочая ветка; остальные — эксперименты.

## Жёсткие правила
1. Игра остаётся vanilla JS без сборщика; при разрастании — модули в `public/games/pac-dragon/js/*.js` (обычные script-теги).
2. НЕ проводи игру через Vite/Astro-бандлер (исторический баг: зависание сборки Phaser). Основной источник Phaser 3.80.1 — CDN; локальный `vendor/phaser.min.js` используется только как fallback.
3. Графика — процедурная (make.graphics → generateTexture). Русский UI. Шрифты Orbitron / Rajdhani.
4. Переиспользуй системы цикла: SKY_KEYS, LIGHT_KEYS, starVisibility, arcPos.
5. После каждой фичи обновляй «Текущее состояние» в GAME_VISION.md.

## Команды
- Игра локально: `cd public/games/pac-dragon && python3 -m http.server 8080` → http://localhost:8080
- Лендинг (Astro): `npm install`; dev-сервер в фоне: `astro dev --background`
  (управление: `astro dev stop`, `astro dev status`, `astro dev logs`); сборка: `npm run build`.
- Деплой: commit + push в `main` (Actions выкатит Pages за ~1–2 мин).

## Чек-лист перед коммитом
- [ ] Нет ошибок в консоли браузера
- [ ] MenuScene ↔ MainScene ↔ MenuScene работают
- [ ] Полный цикл день/ночь (80 c) без визуальных артефактов
- [ ] 60 FPS (DevTools → Performance)
- [ ] Обновлён раздел «Текущее состояние» в GAME_VISION.md
- [ ] Коммит в стиле feat/fix/docs/chore(scope)

## Документация Astro (для работы с лендингом)
https://docs.astro.build — компоненты, страницы, стили, Tailwind.
