import Phaser from 'phaser';
import { GameConfig } from './config';

console.log('main.ts loaded successfully');

window.addEventListener('load', () => {
  console.log('Window loaded, initializing Phaser...');
  try {
    new Phaser.Game(GameConfig);
    console.log('Phaser initialized!');
  } catch (e) {
    console.error('Error initializing Phaser:', e);
  }
});
