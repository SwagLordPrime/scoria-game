// The title screen's pictures: the name in pale rock that stands in lava, the ground the
// starters stand on, and the light behind them. Drawn once at Boot, like every other texture,
// and all on the same grid: one dot is four pixels of the stage.

const INKS = {
  k: '#16101c', b: '#6a2312', r: '#b8390f', o: '#ff5a1f', O: '#ff8f2e', y: '#ffc74a', w: '#fff1bf',
  s: '#b7a18b', S: '#dcc8af', c: '#eedcc4', C: '#fbe9d2',
};

// One string for each row of pixels: a letter for the colour, then how many of it. A dot is a gap.
const NAME = [
  '.3k14.6k14.6k15.5k17.19k8',
  '.2kC14k.4kC14k.4kC15k.3kC17k.2k8.6k2C8k',
  '.kCs3c2s4C6k.3kcsS8sc3Ck.2kC6sc6sS2Ck.2kSs3c5sc7k.kC8k.4kC2c6scCk',
  '.kc4s5C8k.kCs2S8c5Ck.kC6sc6sS3k.2kSsc7sc7k.kc4sc3k.4kc8sc2k',
  'kCc7sC9k.kC2s2S6sc6k2C7sc7S3Ck.kSsc7sc7Ck2c4sc3k.3kCc8sc2Ck',
  'kc8sC9k2C4sS6sc6k2sC6c8S4k.kSsc8sc6sk2c4sc3k.3ksc8sc3k',
  'kc8sC9k2C5sS5sc6k2sC5sc8sS3k.kSc9sc6sk2c8k.2kCsc7sc4Ck',
  'kc8sC9k2C6sS4sc6k2sC5sc8sS3k.ksc9sc6sk2c5s2ck.2kcsc7sc5k',
  'kc8sC9k2C6s2S2s2c6k2s3C3sc7s3S2k.ksc9s8k2c4s4k.2ks4c5sc5k',
  'kc9C9k2C7s7c4k2c3s4c5s2C3s2k.ksc9sc6sk2s5C3k.2kCsS2s4csc5k',
  'kc8s3C7k2C5s2C3sC3s4k2c6sc4s2C6k.ks2c6w3c6sk2S2s2C4k.2ks2S6s3c4Ck',
  'kc6w5s4Cs2k2C4sw5sC6sk2c7w6C6k.kCsc4w2y3wc5sk2S3sC4k.kCsS5w3s7k',
  'kc3s3y5C4sc2k2s2Cs2y5w2C5sk2c7y6C5sk.kC2s4y2o3yc5sk2S3sC4k.kCsS5y3sc5sk',
  'ks4c2o5C4sc2k2c2sC2o5y2C5sk2c7o6C5sk.kC3sc2o2r3oc5Sk2S3sC4k.kCsS5o3wc6Ck',
  'ksc5r5C4sc2k2c2sC2r5o2C5sk2c7r6C5sk.kC3sc2r2k3rc4sSk2S3sC4k.kCS5wr3yc7k',
  'ksc5k5C4sc2k2c2sC2k5r2C6k2c7k6C6k.kC3sc2k2.3kc4sSk2S3sC4k.ksS5yk3oc7k',
  'ksc5k.3kC4scwk2c2sC3k.3k2C6k2c7k.4kC4sCk.kC3sc2k.4kc4sSk2S3sC4k.ksS5ok.krc7k',
  'ksc5k.3kw6yk2c2sC3k.4kC6k2c7k.4kC4sCk.kC3sc2k.4ksc3sSk2S3s2C3k.ksS5rk.2kc7k',
  'ksc5k.3ky6ok2c2sC3k.4kC6k2c6wk.4ksC3sCk.kC3sc2k.4ksc3sSk2S3s4Ck.kS5wk.3kc7k',
  'ksc5k.3ko6rk2c2sC3k.4kw6k2c5syk.3kC2s5k.kC3sc2k.4ksc2s2Sk2Ss2cs4k2CsS4yk.3kc7k',
  'ksc5Ck4r6k.kc2s2C2k.4ky6k2sc2s3ok.3kC4sS2k.ks5ck.4ks6k2sc4s2ck2csS4ok.3kc5s2k',
  'ks7C9k.2kcs5k.4ko6k2cs2C3rk.3kC4sS2k.kS2sc2sk6sc4sk2c5s2ck2c2sS3rk.3kwc2s3Ck',
  'ksS7sS7Ck.ksc3sck.4kr6k2cs2C3k.4kC4sS2k.kS2sc3C6c6k2c5s2ck2c3sS2k.4kys2C4k',
  'ksS7sS8k.kc5sk.5k6.kcs2C3k.4kC4sS2k.kSsc7s2c7k2c5s2ck2c3s3k.4koC6k',
  'ksS7sS8Ck2c5sk.12kcsC4k.4kC4sS2k.kSsc8sc7k2c8k2c4s2k.4krsC5k',
  'ksS16sk2c5sk.12kcsC4k.4kC4sS2k.kSsc8sc7k2c8k2c4sck.5ksC5k',
  'ksS8br7bk2c5sk.12kcsC4k.4kC4sr2k.kbc9sc6wk2sc5sck2c4sck.5ksC5k',
  'kbo8bo7sk2c6k.12kcsC4k.4kC4so2k.ksc9sc5wyk2sc5sck2c4sck.5kcsC4k',
  'kwsbo6bo6bsk2c5sk.12kcsC4k.4kC5bok.ks2c13wyok2sc5sck2c2s3ck7cs3C2k',
  'kywsbo5bo5bsck2sc4bk.12kcsC4k.4kC5bok.kb3s3c9Cork2sc5s2k2s5cC6ksc3s2k',
  'koyw8bo4sc2k2cs2csok.12kcsC4k.4ksC4b2k.kbo4b2s3c6rk.kc4s2c2k2c4sc7Cc6k',
  'kroy8w2bosc3k2c2s2bok.7k4.kcs5k.4kob2s2o2k.kbo5wb4sc4Ck.ks5c3k2c5s2c5bo6k',
  '.kro8y2obc4k2c3so2k.6ko2bCk2sb2o3k.4ko4bo2k.kb2o4yw3obsc4k.kbo2bo4k2o4bs4b3o7k',
  '.2kr8o4sc3k2c4o2k.5ko4bk2o6k.4ko4bO2k.kOrbo4y3wo2bo4k2o4bo3k2o4bC6bo7k',
  '.k10r2o2bo3k2o4O2k.5ko5k2O6k.4kO4rO2k.kO2ro3ro3yo3b2o2k2o4bo3k2o4sC6sbo6k',
  'ko5bok.2k2o2bo3k2o4rOk.4ko6k2O6k.4kO4rO2k.kO3r2Okr3owO3rb2k2o5bo2k2o4C8so6k',
  'ko4bo2k.3kobr2o2k2o4rOk.4ko6k2O6k.4kO3rsrOk.kO3r3k4ryO4rok2o5bo2k2o3bo9bo4bk',
  'kO4rO2k.3kOrO2bok2o4rOk.4kO6k2rO5k.4kO2rbobOk.kO4r2k.3koO6k2O6bok2o3bo9brOrbok',
  'krO2r2O2k.3krO4rk2O4rOk.4kO5rk2rO5k.4kOrbo3rk.kO4r2k.3krO6k2O6rOk2Or3o10b2o3k',
  'kr2bobrOk.3kO6k2O4r2k.4kO4rOk2r3O3k.4kro5bk.kO4r2k.4kO3r2Ok2O6r2k2rO3rO2w4O3rO4k',
  'kr2O4rk4rO6k2r4O3k5O2r2O2k2rO2r3k6O7k.ky4oOk.4kOr5k2O7rk2O4rO2y4wO2rO4k',
  'koO6r2OrO7k2O3rO8r3O3k2rO5roy2oO8k.kr4y2k.4krO4rk2O7ok2y5rOo4yOrO5k',
  'koO7r2O8k2O4rO8rO4k2oy6o3O9k.kO4oyk.4kO6k2O4r3yk2y5o2r4oOrO5k',
  'kyO8ry7ok2O4rO8rO4k2oy7orO9k.kO4oyk.4kO6k2r5Oryk2y5oyk4rOrO5k',
  'kyO8ry7rk2O4ry8rO4k2y8oO9rk.kO4oyk.4ky6k2rO6ok2y4oy2k.3kr2O5k',
  'kyrO7ry7Ok2O4ry8oy4k2y8oO9rk.kO4ryk.4ky6k2O7rk2y4oy2k.3koO6k',
  'kyrO7ry6oyk2y5oy7oy4k2y8oO9yk.ky4oyk.4ky6k2O7rk2y4oy2k.3kyoy5k',
  'kyoy7oy6oyk2y5o2y6oy4k2wy5o4y7oyk.ky5ok.3koy6k2O8k2y7k.3kyo6k',
  'kwoy7o7ywk2wy4o6y2oy3wk2ywy3o2y3oy6owk.ky5ok.3ko7k2y8k2y3oy3k.3ko2y5k',
  'kyoy7o2y5oyk2y4oy5o7yk2oy2o2y5o2y4owyk.ky5ok.3ky5o2k2y8k2o4y3k.3ko2y5k',
  'ko4y4oy7wok2owy2oy8oy2wok2rowy8o5wyok.ky5ok.3kwy5ok2o2y5wk2y3oy3k.3ky2oy3wk',
  'krw15yrk2ryw14yrk.kryw13york.kw6k.3kyw6k2w7yk2w7k.3kw6yk',
  '.ky15ok.2koy14ok.3koy13ork.2ky6k.3koy6k2y7ok2y7k.3ky6ok',
  '.ko15rk.2kro14rk.3kro13rk.3ko6k.3kro6k2o7rk2o7k.3ko6rk',
  '.kr15k.4kr14k.5kr13k.4kr6k.4kr6k2r7k.kr7k.3kr6k',
  '.2k15.6k14.7k13.6k6.6k6.2k7.3k7.5k6',
];
const NAME_W = 113;

function drawName(scene) {
  const tex = scene.textures.createCanvas('title-name', NAME_W, NAME.length);
  const g = tex.context;
  NAME.forEach((row, y) => {
    let x = 0;
    for (const [, ink, count] of row.matchAll(/([a-zA-Z.])(\d*)/g)) {
      const run = Number(count || 1);
      if (ink !== '.') {
        g.fillStyle = INKS[ink];
        g.fillRect(x, y, run, 1);
      }
      x += run;
    }
  });
  tex.refresh();
}

// Dark plates of rock with lava in the cracks, hotter further down. Every pixel belongs to the
// nearest of a grid of shaken points; where two points are about as near, there is a crack.
const ROCK_W = 200;
const ROCK_H = 20;
const CELL_W = 13;
const CELL_H = 10;

function drawRock(scene) {
  const tex = scene.textures.createCanvas('title-rock', ROCK_W, ROCK_H);
  const g = tex.context;
  let s = 11;
  const rnd = () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  const points = new Map();
  const point = (cx, cy) => points.get(cx + cy * 1000);
  for (let cy = -2; cy < ROCK_H / CELL_H + 2; cy++) {
    for (let cx = -2; cx < ROCK_W / CELL_W + 2; cx++) {
      points.set(cx + cy * 1000, { x: (cx + rnd()) * CELL_W, y: (cy + rnd()) * CELL_H, pale: rnd() < 0.3 });
    }
  }
  for (let x = 0; x < ROCK_W; x++) {
    const surface = Math.round(1.6 + 1.1 * Math.sin(x / 17) + 0.8 * Math.sin(x / 6.1));
    for (let y = surface; y < ROCK_H; y++) {
      let near = null;
      let d1 = Infinity;
      let d2 = Infinity;
      const cx = Math.floor(x / CELL_W);
      const cy = Math.floor(y / CELL_H);
      for (let j = -2; j <= 2; j++) {
        for (let i = -2; i <= 2; i++) {
          const p = point(cx + i, cy + j);
          if (!p) continue;
          const d = Math.hypot(p.x - x, p.y - y);
          if (d < d1) { d2 = d1; d1 = d; near = p; } else if (d < d2) d2 = d;
        }
      }
      const crack = d2 - d1 < 1 && y > surface + 1;
      g.fillStyle = y === surface ? '#93604a'
        : crack ? (y < 13 ? INKS.o : INKS.O)
        : near.pale ? '#452920' : '#2d1813';
      g.fillRect(x, y, 1, 1);
    }
  }
  tex.refresh();
}

const GLOW_W = 200;
const GLOW_H = 100;

function drawGlow(scene) {
  const tex = scene.textures.createCanvas('title-glow', GLOW_W, GLOW_H);
  const g = tex.context;
  for (const [radius, ink] of [[96, '#2a100b'], [62, '#571510']]) {
    g.fillStyle = ink;
    for (let y = 0; y < GLOW_H; y++) {
      const up = GLOW_H - y;
      if (up > radius) continue;
      const half = Math.round(Math.sqrt(radius * radius - up * up));
      g.fillRect(GLOW_W / 2 - half, y, half * 2, 1);
    }
  }
  tex.refresh();
}

export function drawTitle(scene) {
  drawName(scene);
  drawRock(scene);
  drawGlow(scene);
}
