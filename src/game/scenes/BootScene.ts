declare const Phaser: any;

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }
  create() {
    console.log('BootScene started');
    this.scene.start('PreloadScene');
  }
}
