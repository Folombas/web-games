import Phaser from 'phaser';

export class PreloadScene extends Phaser.Scene {
  constructor() {
    super('PreloadScene');
  }
  create() {
    // Создаем текстуру игрока (синий квадрат)
    const pGraphics = this.add.graphics();
    pGraphics.fillStyle(0x3b82f6, 1);
    pGraphics.fillRect(0, 0, 32, 48);
    pGraphics.generateTexture('player', 32, 48);
    pGraphics.destroy(); // Обязательно удаляем графику после генерации

    // Создаем текстуру платформы
    const plGraphics = this.add.graphics();
    plGraphics.fillStyle(0x475569, 1);
    plGraphics.fillRect(0, 0, 400, 32);
    plGraphics.generateTexture('platform', 400, 32);
    plGraphics.destroy();

    // Переходим в игру
    this.scene.start('GameScene');
  }
}
