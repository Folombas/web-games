import Phaser from 'phaser';

export class GameScene extends Phaser.Scene {
  private player!: Phaser.Physics.Arcade.Sprite;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private platforms!: Phaser.Physics.Arcade.StaticGroup;

  constructor() {
    super('GameScene');
  }

  create() {
    // 1. Создаем платформы
    this.platforms = this.physics.add.staticGroup();
    // Земля
    this.platforms.create(640, 700, 'platform').setScale(2).refreshBody();
    // Парящие платформы
    this.platforms.create(300, 500, 'platform').refreshBody();
    this.platforms.create(900, 400, 'platform').refreshBody();

    // 2. Создаем игрока
    this.player = this.physics.add.sprite(100, 600, 'player');
    this.player.setBounce(0.2);
    this.player.setCollideWorldBounds(true);
    this.player.setDragX(1000); // Торможение

    // 3. Коллизия игрока с платформами
    this.physics.add.collider(this.player, this.platforms);

    // 4. Управление
    this.cursors = this.input.keyboard!.createCursorKeys();
    
    // 5. Добавляем немного текста на экран
    this.add.text(20, 20, 'Chrono-Craft Prototype', { fontSize: '24px', color: '#ffffff', fontFamily: 'Arial' });
  }

  update() {
    // Логика движения
    if (this.cursors.left.isDown || this.input.keyboard!.addKey('A').isDown) {
      this.player.setVelocityX(-300);
    } else if (this.cursors.right.isDown || this.input.keyboard!.addKey('D').isDown) {
      this.player.setVelocityX(300);
    }

    // Логика прыжка
    if ((this.cursors.up.isDown || this.cursors.space.isDown || this.input.keyboard!.addKey('W').isDown) && this.player.body!.blocked.down) {
      this.player.setVelocityY(-600);
    }
  }
}
