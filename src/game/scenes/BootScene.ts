import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }
  preload() {
    // Здесь мы могли бы загрузить логотип загрузки
  }
  create() {
    this.scene.start('PreloadScene');
  }
}
