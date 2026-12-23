import Phaser from 'phaser';
import { generateAllTextures } from '../render/textures.js';
import { drawTitle } from '../render/title.js';
import { sharpen } from '../render/screen.js';

// Generates every placeholder texture once, then hands off to the Title screen.
export default class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  create() {
    sharpen(this.game);
    generateAllTextures(this);
    drawTitle(this);
    this.scene.start('Title');
  }
}
