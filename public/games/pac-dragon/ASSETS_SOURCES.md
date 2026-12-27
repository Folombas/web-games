# Источники ассетов и вдохновения

Все спрайты в Pac-Dragon (кроме UI-кнопок) **генерируются процедурно** через Phaser `Graphics`, чтобы не зависеть от внешних CDN и лицензий.

## Внешние спрайты в `assets/ext/`

Все файлы ниже — **CC0 (Public Domain)**, скачаны с OpenGameArt (зеркала Kenney и др.) и используются как основной декор; при ошибке загрузки каждый модуль рисует процедурный fallback.

| Файл | Что это | Источник | Лицензия |
|------|---------|----------|----------|
| `tree_green_1.png`, `tree_green_2.png` | лиственные деревья (зелёные) | [Kenney Foliage Pack](https://kenney.nl/assets/foliage-pack) через [OpenGameArt](https://opengameart.org/content/foliage-pack-100x) (`kenney_foliagePack.zip`, `foliagePack_007/010.png`) | CC0 1.0 |
| `tree_orange_1.png`, `tree_orange_2.png` | осенние деревья | Kenney Foliage Pack (`foliagePack_013/015.png`) | CC0 1.0 |
| `tree_bare_1.png`, `tree_bare_2.png` | голые ветви (зима) | Kenney Foliage Pack (`foliagePack_022/033.png`) | CC0 1.0 |
| `tree_pine_snow_1.png`, `tree_pine_snow_2.png` | заснеженные ели | Kenney Foliage Pack (`foliagePack_027/030.png`) | CC0 1.0 |
| `bush_1.png`, `bush_2.png` | кусты | Kenney Foliage Pack (`foliagePack_050/051.png`) | CC0 1.0 |
| `flower_blue.png`, `flower_red.png`, `flower_purple.png` | цветы | Kenney Foliage Pack (`foliagePack_001/062/003.png`) | CC0 1.0 |
| `grass_tuft.png` | пучок травы | Kenney Foliage Pack (`foliagePack_019.png`) | CC0 1.0 |
| `platform_grass.png`, `platform_snow.png` | травяная и снежная платформы (композит из `grassLeft/Mid/Mid/Right` и `snowLeft/Mid/Mid/Right`) | [Kenney Platformer Art Deluxe](https://kenney.nl/assets/platformer-art-deluxe) через [OpenGameArt](https://opengameart.org/content/platformer-art-deluxe) (`platformerGraphicsDeluxe_Updated.zip`) | CC0 1.0 |
| `snowman.png` | снеговик с морковкой | [Winter Platformer Game Tileset](https://opengameart.org/content/winter-platformer-game-tileset) (`WinterTileset.zip`, `png/Object/SnowMan.png`) | CC0 1.0 |
| `snowflake.png` | снежинка для частиц | [Snow Flake](https://opengameart.org/content/snow-flake) (`snowflake.png`) | CC0 1.0 |
| `apple_ext.png` | яблоко | Phaser 3 Examples (`public/assets/sprites/apple.png`, jsDelivr CDN) | свободный пример Phaser |
| `santa_frame0..3.png` | 4 кадра упряжки оленей с санями Санты (вырезаны из `Sprite_Sheet.png`, 48×20) | [Holiday Expansion Set](https://opengameart.org/content/holiday-expansion-set), автор [ansimuz](https://opengameart.org/users/ansimuz) | CC0 1.0 |
| `santa_sheet.png` | исходный лист `Sprite_Sheet.png` | Holiday Expansion Set | CC0 1.0 |

Процедурные fallback-текстуры (создаются в `decor.js`, `trees.js`, `apples.js`, `platforms-moving.js`, `snowman.js`, `santa.js`, `seasons-visual.js`, `daynight.js`, `hud.js`): `tree_spring/summer/autumn/winter`, `tree_blossom`, `tree_snowcap`, `apple_ready`, `grass_platform`, `snowman_fallback`, `snowman_broom`, `santa_fallback_0..3`, `santa_spark`, `snowcap`, `snowdrift`, `maple_leaf`, `petal`, `pollen`, `sun_glint`, `snow_streak`, `sun_halo`, `moon_halo`, `horizon_glow`, `hud_panel`.

## Phaser 3.80.1
- Основной источник — CDN: `https://cdn.jsdelivr.net/npm/phaser@3.80.1/dist/phaser.min.js` (MIT).
- Локальный fallback: `vendor/phaser.min.js` — та же сборка 3.80.1, подключается только если CDN недоступен (офлайн-режим).

## Бесплатные ассеты (CC0 / CC-BY)

- **Kenney.nl** — https://kenney.nl/assets — 2D- и 3D-ассеты, CC0 (Public Domain).
- **OpenGameArt.org** — https://opengameart.org — большая коллекция CC0/CC-BY. Отсюда взят `Buttons_4.zip` (CC0) для UI-кнопок (`assets/ui/Buttons/`).
- **Game-icons.net** — https://game-icons.net — иконки под CC-BY 3.0.
- **Pixabay / Freepik** — осторожно: проверять лицензию на коммерческое использование.

## Open-source 2D-игры на Phaser

- **Phaser examples** — https://phaser.io/examples — официальные примеры.
- **Phaser 3 template / awesome-phaser** — https://github.com/Raiper34/awesome-phaser — коллекция открытых проектов.
- **Kenney games** — https://kenney.nl/assets/category:2D — готовые игры с исходниками.
- **Super Mario clone (Phaser)** — https://github.com/meth-meth-method/super-mario — платформер, механики coyote time, jump buffer, враги.
- **Phaser-Kyro** — https://github.com/cedarcantab/phaser-kyro — примеры на Phaser 3.

## Взятые механики

- **Coyote time / jump buffer** — из платформеров (Super Mario, Celeste).
- **Патрулирующие враги с коллизией платформ** — из классических платформеров.
- **Огненная отрыжка** — уникальная механика Pac-Dragon.
- **Достижения через `localStorage`** — из инди-игр.
