export class PreloadScene extends Phaser.Scene {
  constructor() {
    super('PreloadScene');
  }
  create() {
    console.log('PreloadScene started');
    const pG = this.make.graphics({ x: 0, y: 0 });
    pG.fillStyle(0x3b82f6, 1);
    pG.fillRect(0, 0, 32, 48);
    pG.generateTexture('player', 32, 48);
    pG.destroy();

    const plG = this.make.graphics({ x: 0, y: 0 });
    plG.fillStyle(0x475569, 1);
    plG.fillRect(0, 0, 400, 32);
    plG.generateTexture('platform', 400, 32);
    plG.destroy();

    this.scene.start('GameScene');
  }
}
