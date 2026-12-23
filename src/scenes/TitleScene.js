import Phaser from 'phaser';
import { CORE_DETAILS } from '../data/starterCores.js';
import { by, touch, hint, HEAD } from '../render/screen.js';
import { hasSave, loadGame, newGame } from '../systems/save.js';

// The title is the one bright screen: pale rock, lava, and the three numens you choose from.
const GROUND = '#140a08';
const PALE = '#fbe9d2';
const SAND = '#dcc8af';
const HOT = '#ff8f2e';
const INK = '#16101c';
const DOT = 4; // px of the stage for one dot of the pictures
const ROCK_TOP = 520; // where the lava rock starts

// Title / start menu: Continue (if a save exists) or New Game. Keyboard + mouse.
export default class TitleScene extends Phaser.Scene {
  constructor() {
    super('Title');
  }

  create() {
    const { width, height } = this.scale;
    this.cameras.main.setBackgroundColor(GROUND);

    const picture = (x, y, key) => this.add.image(x, y, key).setScale(DOT);
    picture(width / 2, ROCK_TOP + DOT * 3, 'title-glow').setOrigin(0.5, 1);
    // PHASE9: the game becomes SCORIA — world name, then the phrase that translates it.
    picture(width / 2, 20, 'title-name').setOrigin(0.5, 0);
    picture(width / 2, ROCK_TOP, 'title-rock').setOrigin(0.5, 0);
    const [left, middle, right] = Object.keys(CORE_DETAILS);
    for (const [species, x] of [[left, 132], [right, 572], [middle, 690]]) {
      picture(x, ROCK_TOP + DOT * 2, `creature-${species}`).setOrigin(0.5, 43 / 48);
    }
    this.line = this.add.text(width / 2, 274, '', this.style(by(30, 36), SAND)).setOrigin(0.5);

    // This screen is bright and the rest of the game is not. A page that lights the game up on a
    // phone can tell them apart.
    this.game.canvas.dataset.screen = 'title';
    this.events.once('shutdown', () => delete this.game.canvas.dataset.screen);

    this.state = 'main';
    this.index = 0;
    this.optionTexts = [];
    this.keyG = this.add.graphics();
    this.buildMenu();

    if (!touch()) {
      const t = this.add
        .text(width / 2, height - 30, '↑/↓ select   ·   Enter confirm', {
          fontFamily: 'Consolas, monospace',
          fontSize: `${hint(17)}px`,
          color: PALE,
        })
        .setOrigin(0.5)
        .setDepth(2);
      this.add.rectangle(t.x, t.y, t.width + 28, t.height + 10, 0x140a08).setDepth(1);
    }

    this.keyUp = this.input.keyboard.addKey('UP');
    this.keyDown = this.input.keyboard.addKey('DOWN');
    this.keyW = this.input.keyboard.addKey('W');
    this.keyS = this.input.keyboard.addKey('S');
    this.keyEnter = this.input.keyboard.addKey('ENTER');
    this.keySpace = this.input.keyboard.addKey('SPACE');
    this.keyBack = this.input.keyboard.addKey('ESC');
  }

  style(size, color) {
    return { fontFamily: HEAD, fontSize: `${size}px`, color };
  }

  buildMenu() {
    for (const t of this.optionTexts) t.destroy();
    this.optionTexts = [];

    const asking = this.state === 'confirmNew';
    if (asking) {
      this.options = [
        { label: 'No — keep my save', act: () => this.toMain() },
        { label: 'Yes — erase and start over', act: () => this.doNew(), danger: true },
      ];
    } else {
      this.options = [];
      if (hasSave()) this.options.push({ label: 'Continue', act: () => this.continueGame() });
      this.options.push({ label: 'New Game', act: () => this.startNew() });
    }
    this.index = 0;
    this.line
      .setText(asking ? 'A saved world exists. Starting new will erase it.' : 'What the War Left')
      .setColor(asking ? HOT : SAND);

    this.options.forEach((opt, i) => {
      const t = this.add
        .text(this.scale.width / 2, asking ? 326 + i * 52 : 334 + i * by(54, 60), opt.label, {
          ...this.style(asking ? by(30, 34) : by(40, 46), PALE),
          padding: { x: 20, y: 4 },
        })
        .setOrigin(0.5)
        .setDepth(1)
        .setInteractive({ useHandCursor: true });
      t.on('pointerover', () => {
        this.index = i;
        this.renderSelection();
      });
      t.on('pointerdown', () => {
        this.index = i;
        this.confirm();
      });
      this.optionTexts.push(t);
    });
    this.renderSelection();
  }

  toMain() {
    this.state = 'main';
    this.buildMenu();
  }

  // The chosen line is a key like the page's own: a dark rim, light along the top, shade along
  // the bottom. So it can be told apart without its colour.
  renderSelection() {
    this.optionTexts.forEach((t, i) => {
      const sel = i === this.index;
      t.setColor(sel ? INK : this.options[i].danger ? HOT : PALE);
      if (!sel) return;
      const w = 2 * DOT * Math.round(t.width / 2 / DOT);
      const h = DOT * 12;
      const x = t.x - w / 2;
      const y = Math.round(t.y - h / 2 + 1);
      const g = this.keyG.clear();
      g.fillStyle(0x16101c).fillRect(x + DOT, y, w - 2 * DOT, h).fillRect(x, y + DOT, w, h - 2 * DOT);
      g.fillStyle(0xff5a1f).fillRect(x + DOT, y + DOT, w - 2 * DOT, h - 2 * DOT);
      g.fillStyle(0xffa084).fillRect(x + DOT, y + DOT, w - 2 * DOT, DOT);
      g.fillStyle(0xbe451e).fillRect(x + DOT, y + h - 2 * DOT, w - 2 * DOT, DOT);
    });
  }

  update() {
    if (Phaser.Input.Keyboard.JustDown(this.keyUp) || Phaser.Input.Keyboard.JustDown(this.keyW)) {
      this.index = (this.index - 1 + this.options.length) % this.options.length;
      this.renderSelection();
    } else if (
      Phaser.Input.Keyboard.JustDown(this.keyDown) ||
      Phaser.Input.Keyboard.JustDown(this.keyS)
    ) {
      this.index = (this.index + 1) % this.options.length;
      this.renderSelection();
    } else if (
      Phaser.Input.Keyboard.JustDown(this.keyEnter) ||
      Phaser.Input.Keyboard.JustDown(this.keySpace)
    ) {
      this.confirm();
    } else if (Phaser.Input.Keyboard.JustDown(this.keyBack) && this.state === 'confirmNew') {
      this.toMain();
    }
  }

  confirm() {
    this.options[this.index].act();
  }

  continueGame() {
    loadGame();
    this.scene.start('World');
  }

  startNew() {
    if (hasSave()) {
      this.state = 'confirmNew';
      this.buildMenu();
    } else {
      this.doNew();
    }
  }

  doNew() {
    newGame();
    this.scene.start('World');
  }
}
