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
    console.log('GameScene started');
    // Меняем цвет фона на фиолетово-синий, чтобы точно увидеть работу
    this.cameras.main.setBackgroundColor('#2e1a47');

    this.platforms = this.physics.add.staticGroup();
    this.platforms.create(640, 700, 'platform').setScale(2).refreshBody();
    this.platforms.create(300, 500, 'platform').refreshBody();
    this.platforms.create(900, 400, 'platform').refreshBody();

    this.player = this.physics.add.sprite(100, 600, 'player');
    this.player.setBounce(0.2);
    this.player.setCollideWorldBounds(true);
    this.player.setDragX(1000);

    this.physics.add.collider(this.player, this.platforms);

    this.keyA = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.A);
    this.keyD = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.D);
    this.keyW = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.W);
    this.keySpace = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);

    this.add.text(20, 20, 'Chrono-Craft Prototype', { fontSize: '24px', color: '#ffffff' });
  }

  update() {
    if (this.keyA.isDown) {
      this.player.setVelocityX(-300);
    } else if (this.keyD.isDown) {
      this.player.setVelocityX(300);
    }

    if ((this.keyW.isDown || this.keySpace.isDown) && this.player.body!.blocked.down) {
      this.player.setVelocityY(-600);
    }
  }
}
