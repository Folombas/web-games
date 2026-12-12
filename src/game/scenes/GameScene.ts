import Phaser from 'phaser';

export class GameScene extends Phaser.Scene {
  private player!: Phaser.Physics.Arcade.Sprite;
  private platforms!: Phaser.Physics.Arcade.StaticGroup;
  private keyA!: Phaser.Input.Keyboard.Key;
  private keyD!: Phaser.Input.Keyboard.Key;
  private keyW!: Phaser.Input.Keyboard.Key;
  private keySpace!: Phaser.Input.Keyboard.Key;

  constructor() {
    super('GameScene');
  }

  create() {
    // Явно задаем цвет фона сцены, чтобы точно увидеть, что она запустилась
    this.cameras.main.setBackgroundColor('#1a1a2e');

    // 1. Создаем платформы
    this.platforms = this.physics.add.staticGroup();
    this.platforms.create(640, 700, 'platform').setScale(2).refreshBody();
    this.platforms.create(300, 500, 'platform').refreshBody();
    this.platforms.create(900, 400, 'platform').refreshBody();

    // 2. Создаем игрока
    this.player = this.physics.add.sprite(100, 600, 'player');
    this.player.setBounce(0.2);
    this.player.setCollideWorldBounds(true);
    this.player.setDragX(1000);

    // 3. Коллизия
    this.physics.add.collider(this.player, this.platforms);

    // 4. Управление (привязываем клавиши ОДИН РАЗ при создании)
    this.keyA = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.A);
    this.keyD = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.D);
    this.keyW = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.W);
    this.keySpace = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);

    // 5. Текст на экран
    this.add.text(20, 20, 'Chrono-Craft Prototype', { fontSize: '24px', color: '#ffffff' });
  }

  update() {
    // Логика движения
    if (this.keyA.isDown) {
      this.player.setVelocityX(-300);
    } else if (this.keyD.isDown) {
      this.player.setVelocityX(300);
    }

    // Логика прыжка
    if ((this.keyW.isDown || this.keySpace.isDown) && this.player.body!.blocked.down) {
      this.player.setVelocityY(-600);
    }
  }
}
