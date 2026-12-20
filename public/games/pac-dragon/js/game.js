
        window.onload = function() {
            console.log('Скрипт загружен!');

            // ===== Константы мирового цикла (день + ночь) =====
            const CYCLE_DURATION = 80000; // 80 секунд: 40 сек день + 40 сек ночь

            // Ключевые кадры цвета неба: [t, r, g, b], t от 0 до 1
            const SKY_KEYS = [
                [0.00, 255, 140,   0],  // рассвет
                [0.10, 135, 206, 235],  // утро
                [0.40, 135, 206, 235],  // день
                [0.50, 255, 120,  50],  // закат
                [0.57,  44,  42,  94],  // сумерки (фиолетовые)
                [0.66,  11,  16,  38],  // ночь
                [0.86,   8,  11,  30],  // глубокая ночь
                [0.94,  44,  42,  94],  // предрассветные сумерки
                [1.00, 255, 140,   0]   // снова рассвет
            ];

            // Ключевые кадры освещённости мира: 1 = день, 0 = глубокая ночь
            const LIGHT_KEYS = [
                [0.00, 0.35], [0.10, 1], [0.40, 1], [0.50, 0.35],
                [0.58, 0.08], [0.66, 0], [0.88, 0], [0.95, 0.15], [1.00, 0.35]
            ];

            function lerp(a, b, p) { return a + (b - a) * p; }

            function sampleSky(t) {
                for (let i = 0; i < SKY_KEYS.length - 1; i++) {
                    const a = SKY_KEYS[i], b = SKY_KEYS[i + 1];
                    if (t >= a[0] && t <= b[0]) {
                        const p = (t - a[0]) / ((b[0] - a[0]) || 1);
                        return {
                            r: Math.round(lerp(a[1], b[1], p)),
                            g: Math.round(lerp(a[2], b[2], p)),
                            b: Math.round(lerp(a[3], b[3], p))
                        };
                    }
                }
                return { r: 135, g: 206, b: 235 };
            }

            function sampleLight(t) {
                for (let i = 0; i < LIGHT_KEYS.length - 1; i++) {
                    const a = LIGHT_KEYS[i], b = LIGHT_KEYS[i + 1];
                    if (t >= a[0] && t <= b[0]) {
                        const p = (t - a[0]) / ((b[0] - a[0]) || 1);
                        return lerp(a[1], b[1], p);
                    }
                }
                return 1;
            }

            // Звёзды видны только в ночной половине цикла, с плавным появлением/исчезновением
            function starVisibility(t) {
                if (t < 0.5) return 0;
                if (t < 0.6) return (t - 0.5) / 0.1;
                if (t < 0.92) return 1;
                return Math.max(0, (1 - t) / 0.08);
            }

            class MenuScene extends Phaser.Scene {
                constructor() { super('MenuScene'); }
                create() {
                    const cx = this.scale.width / 2;
                    const cy = this.scale.height / 2;

                    this.cameras.main.setBackgroundColor('#0b0f19');
                    const title = this.add.text(cx, cy - 200, 'PAC-DRAGON', {
                        fontFamily: 'Orbitron', fontSize: '80px', color: '#D0BCFF', stroke: '#381E72', strokeThickness: 8,
                        shadow: { offsetX: 0, offsetY: 10, color: '#000', blur: 20, stroke: true, fill: true }
                    }).setOrigin(0.5);

                    this.tweens.add({ targets: title, y: cy - 220, duration: 2000, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

                    this.createButton(cx, cy, 'ИГРАТЬ', () => this.scene.start('MainScene'));
                    this.createButton(cx, cy + 80, 'НАСТРОЙКИ', () => this.showInfo('НАСТРОЙКИ (В разработке)'));
                    this.createButton(cx, cy + 160, 'ДОСТИЖЕНИЯ', () => this.showInfo('ДОСТИЖЕНИЯ (В разработке)'));
                }
                createButton(x, y, text, onClick) {
                    const bg = this.add.graphics();
                    bg.fillStyle(0x4F378B, 1); bg.fillRoundedRect(-150, -25, 300, 50, 10);
                    const btnText = this.add.text(0, 0, text, { fontFamily: 'Rajdhani', fontSize: '32px', fontStyle: 'bold', color: '#ffffff' }).setOrigin(0.5);
                    const container = this.add.container(x, y, [bg, btnText]);
                    container.setSize(300, 50);
                    container.setInteractive(new Phaser.Geom.Rectangle(-150, -25, 300, 50), Phaser.Geom.Rectangle.Contains);
                    container.on('pointerover', () => { this.tweens.add({ targets: container, scale: 1.1, duration: 200 }); bg.clear(); bg.fillStyle(0x6750A4, 1); bg.fillRoundedRect(-150, -25, 300, 50, 10); });
                    container.on('pointerout', () => { this.tweens.add({ targets: container, scale: 1, duration: 200 }); bg.clear(); bg.fillStyle(0x4F378B, 1); bg.fillRoundedRect(-150, -25, 300, 50, 10); });
                    container.on('pointerdown', onClick);
                }
                showInfo(text) {
                    const cx = this.scale.width / 2; const cy = this.scale.height / 2;
                    const overlay = this.add.graphics().fillStyle(0x000000, 0.9).fillRect(0, 0, this.scale.width, this.scale.height);
                    overlay.setInteractive(new Phaser.Geom.Rectangle(0, 0, this.scale.width, this.scale.height), Phaser.Geom.Rectangle.Contains);
                    const t = this.add.text(cx, cy - 50, text, { fontFamily: 'Rajdhani', fontSize: '40px', color: '#fff', align: 'center' }).setOrigin(0.5);
                    const closeBtn = this.add.text(cx, cy + 100, '[ НАЗАД ]', { fontFamily: 'Rajdhani', fontSize: '32px', color: '#D0BCFF' }).setOrigin(0.5).setInteractive({ useHandCursor: true });
                    closeBtn.on('pointerdown', () => { overlay.destroy(); t.destroy(); closeBtn.destroy(); });
                }
            }

            class MainScene extends Phaser.Scene {
                constructor() { super('MainScene'); }

                create() {
                    const W = this.scale.width;
                    const H = this.scale.height;

                    // 1. Генерация текстур
                    const g = this.make.graphics({x:0, y:0, add:false});
                    g.fillStyle(0x228B22); g.fillRect(0, 0, 400, 32); g.generateTexture('grass', 400, 32); g.clear();
                    g.fillStyle(0xFFD700);
                    g.slice(24, 24, 20, Phaser.Math.DegToRad(45), Phaser.Math.DegToRad(315), false);
                    g.fillPath();
                    g.fillStyle(0x000000);
                    g.fillCircle(32, 12, 5);
                    g.generateTexture('player', 48, 48);
                    g.clear();
                    g.fillStyle(0xFFD700);
                    g.slice(24, 24, 20, Phaser.Math.DegToRad(15), Phaser.Math.DegToRad(345), false);
                    g.fillPath();
                    g.fillStyle(0x000000);
                    g.fillCircle(32, 12, 5);
                    g.generateTexture('player_closed', 48, 48);
                    g.clear();
                    g.fillStyle(0xff0000); g.fillCircle(15, 15, 15); g.generateTexture('apple', 30, 30); g.clear();
                    g.fillStyle(0xFFFFFF, 0.9); g.fillCircle(30, 30, 30); g.fillCircle(70, 20, 40); g.fillCircle(110, 30, 30); g.generateTexture('cloud', 140, 60); g.clear();
                    g.fillStyle(0x8B4513); g.fillRect(30, 50, 20, 100); g.fillStyle(0x228B22); g.fillCircle(40, 50, 40); g.generateTexture('tree', 80, 150); // Еда по сезонам
                    g.fillStyle(0xFFFFFF);
                    for (let i = 0; i < 6; i++) {
                        const a = i * Math.PI / 3;
                        g.fillCircle(16 + Math.cos(a) * 9, 16 + Math.sin(a) * 9, 5);
                    }
                    g.fillStyle(0xFFD700);
                    g.fillCircle(16, 16, 5);
                    g.generateTexture('food_spring', 32, 32);
                    g.clear();
                    g.fillStyle(0x8B4513);
                    g.fillRoundedRect(3, 4, 26, 15, 7);
                    g.fillStyle(0xFFF8DC);
                    g.fillRect(12, 18, 8, 11);
                    g.fillStyle(0xFFFFFF, 0.8);
                    g.fillCircle(10, 10, 2);
                    g.fillCircle(22, 8, 2);
                    g.generateTexture('food_summer', 32, 32);
                    g.clear();
                    g.fillStyle(0xFF8C42);
                    g.fillTriangle(16, 2, 2, 16, 16, 14);
                    g.fillTriangle(16, 2, 30, 16, 16, 14);
                    g.fillTriangle(16, 30, 2, 18, 16, 20);
                    g.fillTriangle(16, 30, 30, 18, 16, 20);
                    g.fillStyle(0xD2691E);
                    g.fillRect(15, 14, 2, 16);
                    g.generateTexture('food_autumn', 32, 32);
                    g.clear();
                    g.lineStyle(2, 0xFFFFFF);
                    for (let i = 0; i < 6; i++) {
                        const a = i * Math.PI / 3;
                        g.beginPath();
                        g.moveTo(16, 16);
                        g.lineTo(16 + Math.cos(a) * 14, 16 + Math.sin(a) * 14);
                        g.strokePath();
                    }
                    g.fillStyle(0xFFFFFF);
                    g.fillCircle(16, 16, 3);
                    g.generateTexture('food_winter', 32, 32);
                    g.clear();
                    g.destroy();

                    // Текстура солнца с мягким свечением
                    const sunG = this.make.graphics({x:0, y:0, add:false});
                    sunG.fillStyle(0xFFFF00, 0.3); sunG.fillCircle(60, 60, 60);
                    sunG.fillStyle(0xFFFF00, 1); sunG.fillCircle(60, 60, 40);
                    sunG.generateTexture('sun', 120, 120); sunG.destroy();

                    // Луна: свечение + диск + кратеры
                    const moonG = this.make.graphics({x:0, y:0, add:false});
                    moonG.fillStyle(0xBFD7FF, 0.15); moonG.fillCircle(70, 70, 66);
                    moonG.fillStyle(0xE8F1FF, 0.22); moonG.fillCircle(70, 70, 52);
                    moonG.fillStyle(0xF5F3CE, 1); moonG.fillCircle(70, 70, 38);
                    moonG.fillStyle(0xC9C6AE, 0.55);
                    moonG.fillCircle(58, 60, 7); moonG.fillCircle(82, 78, 5);
                    moonG.fillCircle(76, 52, 4); moonG.fillCircle(60, 84, 4); moonG.fillCircle(88, 62, 3);
                    moonG.generateTexture('moon', 140, 140); moonG.destroy();

                    // Звёзды: маленькая (искра) и большая (четырёхлучевая)
                    const st = this.make.graphics({x:0, y:0, add:false});
                    st.fillStyle(0xFFFFFF, 0.25); st.fillCircle(8, 8, 7);
                    st.fillStyle(0xFFFFFF, 0.95);
                    st.fillRect(7.2, 0.5, 1.6, 15); st.fillRect(0.5, 7.2, 15, 1.6);
                    st.fillCircle(8, 8, 2.6);
                    st.generateTexture('star', 16, 16); st.clear();
                    st.fillStyle(0xFFFFFF, 0.3); st.fillCircle(12, 12, 11);
                    st.fillStyle(0xFFF7D6, 1);
                    st.fillRect(11, 0.5, 2, 23); st.fillRect(0.5, 11, 23, 2);
                    st.fillCircle(12, 12, 3.5);
                    st.generateTexture('starBig', 24, 24); st.destroy();

                    // Падающая звезда: градиентный хвост + яркая голова
                    const mt = this.make.graphics({x:0, y:0, add:false});
                    mt.fillGradientStyle(0xFFFFFF, 0xFFFFFF, 0xFFFFFF, 0xFFFFFF, 0, 1, 0, 1);
                    mt.fillRect(0, 6, 148, 4);
                    mt.fillStyle(0xBFD7FF, 0.5); mt.fillCircle(150, 8, 7);
                    mt.fillStyle(0xFFFFFF, 1); mt.fillCircle(150, 8, 4);
                    mt.generateTexture('meteor', 160, 16); mt.destroy();

                    this.cameras.main.setBackgroundColor('#87CEEB');

                    // 2. Звёздное небо (создаём ДО платформ и облаков: звёзды на заднем плане)
                    this.starField = this.add.container(0, 0);
                    this.starField.setAlpha(0);
                    const starTints = [0xFFFFFF, 0xCFE0FF, 0xFFE9C4, 0xD8CCFF];
                    for (let i = 0; i < 110; i++) {
                        const s = this.add.image(Math.random() * W, 10 + Math.random() * (H * 0.62), 'star');
                        s.setScale(0.25 + Math.random() * 0.55);
                        s.setTint(starTints[Math.floor(Math.random() * starTints.length)]);
                        s.setAlpha(0.5 + Math.random() * 0.5);
                        this.starField.add(s);
                        this.tweens.add({ targets: s, alpha: 0.1 + Math.random() * 0.25, duration: 700 + Math.random() * 2200, yoyo: true, repeat: -1, delay: Math.random() * 2500, ease: 'Sine.easeInOut' });
                    }
                    for (let i = 0; i < 12; i++) {
                        const s = this.add.image(Math.random() * W, 15 + Math.random() * (H * 0.5), 'starBig');
                        const sc = 0.6 + Math.random() * 0.5;
                        s.setScale(sc);
                        s.setTint(starTints[Math.floor(Math.random() * starTints.length)]);
                        this.starField.add(s);
                        this.tweens.add({ targets: s, alpha: 0.35, scale: sc * 0.75, duration: 1200 + Math.random() * 1800, yoyo: true, repeat: -1, delay: Math.random() * 2000, ease: 'Sine.easeInOut' });
                    }

                    // 3. Земля и платформы (аккуратные)
                    this.platforms = this.physics.add.staticGroup();
                    this.platforms.create(W/2, H - 20, 'grass').setDisplaySize(W, 40).refreshBody();
                    this.platforms.create(W/4, H - 200, 'grass').setDisplaySize(300, 32).refreshBody();
                    this.platforms.create(W*0.75, H - 300, 'grass').setDisplaySize(300, 32).refreshBody();

                    this.tree = this.add.image(120, H - 40, 'tree').setOrigin(0.5, 1);

                    // 4. Игрок
                    this.player = this.physics.add.sprite(100, H - 100, 'player');
        this.player._mouthTimer = 0;
        this.player._mouthState = false;
                    this.player.setBounce(0.1).setCollideWorldBounds(true).setDragX(1000);
                    this.physics.add.collider(this.player, this.platforms);

                    // 5. Облака (плывут)
                    this.clouds = [];
                    for (let i = 0; i < 4; i++) {
                        let c = this.add.image(Math.random() * W, Math.random() * (H/3) + 50, 'cloud').setScale(0.5 + Math.random()).setAlpha(0.7);
                        this.clouds.push(c);
                        this.tweens.add({
                            targets: c,
                            x: W + 200,
                            duration: 30000 + Math.random() * 20000,
                            repeat: -1,
                            onRepeat: () => { c.x = -200; c.y = Math.random() * (H/3) + 50; }
                        });
                    }

                    // 6. Тени (аккуратные, только у игрока и дерева)
                    this.playerShadow = this.add.ellipse(this.player.x, H - 38, 30, 10, 0x000000, 0.3);
                    this.treeShadow = this.add.ellipse(120, H - 38, 40, 12, 0x000000, 0.3);

                    // 7. Солнце, луна и полный цикл дня/ночи
                    this.sun = this.add.image(-100, H, 'sun');
                    this.moon = this.add.image(-100, H, 'moon').setAlpha(0);
                    this.dayCount = 1;
                    this.starVis = 0;
                    this.cycleText = this.add.text(W / 2, 20, '☀️ День 1', { fontFamily: 'Rajdhani', fontSize: '28px', color: '#fff', stroke: '#000', strokeThickness: 4 }).setOrigin(0.5, 0);
                    this.tintables = [...this.clouds, this.tree, this.player, ...this.platforms.getChildren()];

                    // Оба светила движутся по одинаковой полукруглой дуге
                    const arcPos = (p) => ({
                        x: -100 + (W + 200) * p,
                        y: H - 80 - Math.sin(p * Math.PI) * (H - 200)
                    });

                    this.tweens.addCounter({
                        from: 0, to: 1,
                        duration: CYCLE_DURATION, // 40 сек день + 40 сек ночь
                        repeat: -1,
                        onRepeat: () => { this.dayCount++; },
                        onUpdate: (tween) => {
                            const t = tween.getValue();
                            const isDay = t < 0.5;
                            const p = isDay ? t * 2 : (t - 0.5) * 2; // фаза светила 0..1
                            const pos = arcPos(p);
                            const active = isDay ? this.sun : this.moon;
                            const idle = isDay ? this.moon : this.sun;
                            active.setPosition(pos.x, pos.y);
                            active.setAlpha(Math.min(1, Math.sin(p * Math.PI) * 5)); // мягкое появление у горизонта
                            idle.setAlpha(0);
                            idle.setPosition(-100, H);

                            // Цвет неба по ключевым кадрам (рассвет -> день -> закат -> ночь -> рассвет)
                            const sky = sampleSky(t);
                            this.cameras.main.setBackgroundColor(Phaser.Display.Color.GetColor(sky.r, sky.g, sky.b));

                            // Освещённость и видимость звёзд
                            const light = sampleLight(t);
                            this.starVis = starVisibility(t);
                            this.starField.setAlpha(this.starVis);

                            // Ночной тинт мира: облака, дерево, игрок и платформы темнеют
                            const tint = Phaser.Display.Color.GetColor(
                                Math.round(lerp(95, 255, light)),
                                Math.round(lerp(105, 255, light)),
                                Math.round(lerp(150, 255, light))
                            );
                            for (const obj of this.tintables) { obj.setTint(tint); }

                            // Тени: днём от солнца, ночью слабые лунные
                            const shadowOffset = (pos.x - W / 2) * 0.1;
                            this.playerShadow.x = this.player.x + shadowOffset;
                            this.treeShadow.x = 120 + shadowOffset;
                            const shAlpha = 0.05 + 0.25 * light;
                            this.playerShadow.setFillStyle(0x000000, shAlpha);
                            this.treeShadow.setFillStyle(0x000000, shAlpha);

                            // Индикатор времени суток
                            const label = (isDay ? '☀️ День ' : '🌙 Ночь ') + this.dayCount;
                            if (this.cycleText.text !== label) { this.cycleText.setText(label); }
                        }
                    });

                    // Падающие звёзды (только глубокой ночью, случайно)
                    this.time.addEvent({
                        delay: 7000,
                        loop: true,
                        callback: () => { if (this.starVis > 0.6 && Math.random() < 0.7) { this.spawnMeteor(); } }
                    });

                    // 8. Интерфейс
                    this.add.text(20, 20, 'Здоровье: 100', { fontFamily: 'Rajdhani', fontSize: '32px', color: '#fff', stroke: '#000', strokeThickness: 4 });
                    this.add.text(W - 120, 20, 'В МЕНЮ', { fontFamily: 'Rajdhani', fontSize: '24px', color: '#fff', backgroundColor: '#000', padding: { x: 10, y: 5 } })
                        .setInteractive({ useHandCursor: true }).on('pointerdown', () => this.scene.start('MenuScene'));

                    // 9. Управление
                    this.cursors = this.input.keyboard.createCursorKeys();
                    this.keyA = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A);
                    this.keyD = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D);
                    this.keyW = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W);
                    this.keyS = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S);
                
        if (window.initChiliScene) window.initChiliScene(this);
}

                spawnMeteor() {
                    const W = this.scale.width, H = this.scale.height;
                    const x0 = W * (0.2 + Math.random() * 0.6);
                    const y0 = 30 + Math.random() * H * 0.25;
                    const dir = Math.random() < 0.5 ? -1 : 1;
                    const dist = 260 + Math.random() * 260;
                    const ang = Phaser.Math.DegToRad(20 + Math.random() * 20);
                    const dx = Math.cos(ang) * dist * dir;
                    const dy = Math.sin(ang) * dist;
                    const m = this.add.image(x0, y0, 'meteor').setOrigin(1, 0.5);
                    m.setRotation(Math.atan2(dy, dx));
                    m.setAlpha(0.9);
                    this.tweens.add({
                        targets: m,
                        x: x0 + dx,
                        y: y0 + dy,
                        alpha: 0,
                        duration: 800 + Math.random() * 500,
                        ease: 'Cubic.easeOut',
                        onComplete: () => m.destroy()
                    });
                }

        
        createFood() {
            if (this.foodGroup) this.foodGroup.clear(true, true);
            const season = (typeof window.currentSeason === 'number') ? window.currentSeason : 0;
            const names = ['food_spring', 'food_summer', 'food_autumn', 'food_winter'];
            const tex = names[season % 4];
            this.foodGroup = this.physics.add.group();
            const W = this.scale.width, H = this.scale.height;
            const positions = [
                [W*0.2, H - 90], [W*0.45, H - 90], [W*0.7, H - 90], [W*0.9, H - 90],
                [W/4, H - 240], [W*0.75, H - 340]
            ];
            positions.forEach(([x, y]) => {
                const f = this.foodGroup.create(x, y, tex);
                f.setScale(0.9);
                f.body.setAllowGravity(false);
                this.tweens.add({ targets: f, y: y - 6, duration: 1000, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
            });
            if (this.player) {
                this.physics.add.overlap(this.player, this.foodGroup, (p, f) => {
                    f.destroy();
                    this.score = (this.score || 0) + 10;
                    if (this.scoreText) this.scoreText.setText('Очки: ' + this.score);
                });
            }
        }

        update() {
                    if (this.cursors.left.isDown || this.keyA.isDown) { this.player.setVelocityX(-300); this.player.setFlipX(true); }
                    else if (this.cursors.right.isDown || this.keyD.isDown) { this.player.setVelocityX(300); this.player.setFlipX(false); }
                    else { this.player.setVelocityX(0); }

                    if ((this.cursors.up.isDown || this.cursors.space.isDown || this.keyW.isDown) && this.player.body.blocked.down) {
                        this.player.setVelocityY(-600);
                    }
                
        if (this.player.y > this.scale.height + 100) {
            this.player.setPosition(100, this.scale.height - 140);
            this.player.setVelocity(0, 0);
        }

        if (this.player && this.player._mouthTimer !== undefined) {
            this.player._mouthTimer += this.game.loop.delta;
            if (this.player._mouthTimer > 140) {
                this.player._mouthTimer = 0;
                this.player._mouthState = !this.player._mouthState;
                this.player.setTexture(this.player._mouthState ? 'player_closed' : 'player');
            }
        }
}
            }

            new Phaser.Game({
                type: Phaser.AUTO,
                width: window.innerWidth,
                height: window.innerHeight,
                parent: 'game-container',
                backgroundColor: '#87CEEB',
                scale: {
                    mode: Phaser.Scale.RESIZE,
                    autoCenter: Phaser.Scale.CENTER_BOTH
                },
                physics: { default: 'arcade', arcade: { gravity: { y: 1000 }, debug: false } },
                scene: [MenuScene, MainScene]
            });
        };
    