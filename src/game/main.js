import { GameConfig } from './config.js';

console.log('main.js loaded!');

window.addEventListener('load', () => {
  console.log('Initializing Phaser...');
  new Phaser.Game(GameConfig);
});
