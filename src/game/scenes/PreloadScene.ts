import Phaser from 'phaser';

export class PreloadScene extends Phaser.Scene {
  constructor() {
    super('PreloadScene');
  }
  create() {
    console.log('PreloadScene started');
    
    // Генерация текстур
    const pGraphics = this.make.graphics({ x: 0, y: 0 });
    pGraphics.fillStyle(0x3b82f6, 1);
    pGraphics.fillRect(0, 0, 32, 48);
    pGraphics.generateTexture('player', 32, 48);
    pGraphics.destroy();

    const plGraphics = this.make.graphics({ x: 0, y: 0 });
    plGraphics.fillStyle(0x475569, 1);
    plGraphics.fillRect(0, 0, 400, 32);
    plGraphics.generateTexture('platform', 400, 32);
    plGraphics.destroy();

    this.scene.start('GameScene');
  }
}
