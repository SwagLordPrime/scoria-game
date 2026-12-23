// How the stage reaches the glass, and what the player is holding.

import Phaser from 'phaser';

const W = 800;
const H = 600;

// The page this game is played on has buttons for a phone. It says so before the game starts:
// window.SCORIA_TOUCH = true. A phone also shows the stage at about two thirds of its size, so
// anything a thumb or an eye has to find is bigger there. by(20, 26) is 20 with keys, 26 with
// thumbs.
export const touch = () => !!globalThis.SCORIA_TOUCH;
export const by = (keys, thumbs) => (touch() ? thumbs : keys);

// Headings use the page's pixel letters where it has them.
export const HEAD = '"Jersey 10", Consolas, monospace';

// The size a hint needs to be at least 16 pixels high on the screen, whatever size the stage has there.
let shown = 1; // px of the page for one px of the stage
export const hint = (size) => Math.max(size, Math.min(34, Math.ceil(16 / shown)));

// Writes words into a text that wraps at `width`. When the last line would be one lonely word,
// the lines are made a little shorter until it has company.
export function say(text, words, width) {
  const lines = (w) => {
    text.style.wordWrapWidth = w;
    return text.getWrappedText(words);
  };
  const lone = (l) => l.length > 1 && !l.at(-1).trim().includes(' ');
  const count = lines(width).length;
  let w = width;
  while (w > width * 0.6 && lone(lines(w))) w -= 10;
  if (lone(lines(w)) || lines(w).length > count) lines(width);
  if (text.text === words) text.updateText();
  else text.setText(words);
}

// The stage is 800 x 600 and the page stretches it to the room there is. Stretching a finished
// picture breaks thin letters, so the canvas gets one pixel for every pixel of the screen it
// covers, and the stage is drawn that much larger. The scenes never notice: they still work
// in 800 x 600. Without WebGL the canvas stays as it is.
export function sharpen(game) {
  const { canvas, renderer } = game;
  const gl = renderer.gl;
  const size = () => {
    const box = canvas.getBoundingClientRect(); // on its side when the page turns the game for a phone
    const at = window.devicePixelRatio || 1;
    shown = Math.max(box.width, box.height) / W || 1;
    return [Math.max(box.width, box.height) * at, Math.min(box.width, box.height) * at].map(Math.round);
  };
  size();
  if (!gl) return;

  // Letters are drawn larger than they are measured, so they have to be measured without
  // rounding, or the end of a long line falls off.
  const font = Phaser.GameObjects.TextStyle.prototype.syncFont;
  Phaser.GameObjects.TextStyle.prototype.syncFont = function syncFont(sheet, pen) {
    font.call(this, sheet, pen);
    pen.textRendering = 'geometricPrecision';
  };
  let kx = 1;
  let ky = 1;
  const make = Phaser.GameObjects.GameObjectFactory.prototype.text;
  Phaser.GameObjects.GameObjectFactory.prototype.text = function text(x, y, words, style) {
    return make.call(this, x, y, words, { ...style, resolution: kx });
  };

  const { viewport, scissor } = gl;
  const larger = (fn) => (x, y, w, h) =>
    fn.call(gl, Math.round(x * kx), Math.round(y * ky), Math.round(w * kx), Math.round(h * ky));
  gl.viewport = larger(viewport);
  gl.scissor = larger(scissor);
  // Phaser counts its clipping boxes from the bottom of the canvas, in its own pixels.
  Object.defineProperty(gl, 'drawingBufferHeight', { configurable: true, get: () => H });

  const fit = () => {
    const [w, h] = size();
    if (w < W / 2 || w > W * 5 || (w === canvas.width && h === canvas.height)) return;
    canvas.width = w;
    canvas.height = h;
    kx = w / W;
    ky = h / H;
    renderer.resize(W, H);
    for (const scene of game.scene.scenes) {
      for (const o of scene.children?.list ?? []) if (o.type === 'Text') o.setResolution(kx);
    }
  };
  fit();
  game.events.on(Phaser.Core.Events.PRE_STEP, fit);
}
