// PHASE5 tuning sim. Reuses the REAL game modules (combat math, type wheel, per-stat
// scaling, XP curve) so what we tune here is exactly what ships. Replicates
// BattleScene's turn resolution: player-acts-first-by-Spd, enemy picks max-damage move,
// Lifedrain heals a fraction of boss damage (escalating <=50% HP), swap costs a turn,
// faint -> send next. No Phaser, no DOM — these modules are pure.
//
// Run:  node scripts/sim-phase5.mjs
//
// Purposes:
//   (A) XP pacing — how many wild wins to take the starter from Lv5 to the cap.
//   (B) Barrow-King re-tune — sweep boss stats vs level-capped teams; report win/loss.
//   (C) The plan's own acceptance list (PHASE5_BUILD_PLAN §5) as pass or fail. Added
//       2026-12-22: until then this script only printed tables. Two items on that list
//       live on the screen and need the browser: handing the XP to every standing team
//       member, and the XP bar with its messages.

import { SPECIES, makeCreature, gainCreatureXp, rollEncounter } from '../src/data/creatures.js';
import { computeDamage, playerActsFirst, chooseEnemyMove } from '../src/systems/combat.js';
import {
  statAtLevel, xpToNext, xpForDefeat, levelCapFromFlags, GROWTH, XP_CURVE_A, BASE_XP, BASE_LEVEL_CAP,
} from '../src/systems/progression.js';
import { makeBoss } from '../src/data/bosses.js';
import { getMap } from '../src/data/maps/index.js';

let failures = 0;
function check(label, cond) {
  console.log(`  ${cond ? 'PASS' : 'FAIL'}  ${label}`);
  if (!cond) failures++;
}

// ---- Boss instance from parameters (mirrors makeBoss shape) -----------------
function makeBossParams({ hp, atk, def, spd = 4, drain = { above: 0.33, below: 0.43, threshold: 0.5 } }) {
  return {
    species: 'BarrowKing', name: 'The Barrow-King', type: 'Cinder', role: 'Bruiser',
    level: 18, maxHp: hp, hp, atk, def, spd,
    moves: [
      { name: 'Marrow Drain', type: 'Cinder', power: 7 },
      { name: 'Grave Sunder', type: 'Neutral', power: 6 },
    ],
    isBoss: true, drain: { ...drain },
  };
}

// ---- A player that plays the wheel: best available move each turn, no mid-fight swaps
//      (swapping vs a drain boss just donates a free healing hit), faint -> next alive. ---
function bestMove(attacker, defender) {
  let best = attacker.moves[0], bestDmg = -1;
  for (const m of attacker.moves) {
    const d = computeDamage(attacker, m, defender);
    if (d > bestDmg) { best = m; bestDmg = d; }
  }
  return best;
}

// Simulate one boss battle. team = array of fresh creature instances (full HP).
// Returns { win, turns, survivorHp, survivorMax, survivorName, aliveLeft, teamHpLeft }.
// trace=true prints a blow-by-blow (drain + frenzy visible), mirroring BattleScene.
function simBattle(team, boss, trace = false) {
  const enemy = { ...boss, hp: boss.maxHp };
  let active = team[0];
  let turns = 0;
  let frenzy = false;
  let frenzyStrikes = 0; // how often the King struck and drank after dropping below half
  const alive = () => team.filter((c) => c.hp > 0).length;
  const teamHpLeft = () => team.reduce((s, c) => s + Math.max(0, c.hp), 0);
  const say = (m) => { if (trace) console.log('    ' + m); };

  const noteFrenzy = () => {
    if (!frenzy && enemy.hp <= enemy.maxHp * enemy.drain.threshold) {
      frenzy = true; say('*** feeding frenzy — the King drops below half ***');
    }
  };
  const enemyStrike = () => {
    const em = chooseEnemyMove(enemy, active);
    const d = computeDamage(enemy, em, active);
    active.hp = Math.max(0, active.hp - d);
    noteFrenzy();
    let healed = 0;
    if (d > 0) {
      const belowHalf = enemy.hp <= enemy.maxHp * enemy.drain.threshold;
      healed = Math.floor((belowHalf ? enemy.drain.below : enemy.drain.above) * d);
      if (belowHalf && healed > 0) frenzyStrikes++;
      enemy.hp = Math.min(enemy.maxHp, enemy.hp + healed);
    }
    say(`King ${em.name} -> ${active.name} -${d}${healed ? ` (drains +${healed})` : ''}   [King ${enemy.hp}/${enemy.maxHp}, ${active.name} ${active.hp}/${active.maxHp}]`);
  };
  const playerAttack = (move) => {
    const d = computeDamage(active, move, enemy);
    enemy.hp = Math.max(0, enemy.hp - d);
    noteFrenzy();
    say(`${active.name} ${move.name} -> King -${d}   [King ${enemy.hp}/${enemy.maxHp}]`);
  };

  while (true) {
    turns++;
    if (turns > 500) return { win: false, turns, survivorHp: 0, aliveLeft: alive(), teamHpLeft: 0, note: 'stall' };
    const move = bestMove(active, enemy);

    if (playerActsFirst(active, enemy)) {
      playerAttack(move);
      if (enemy.hp <= 0) break;
      enemyStrike();
    } else {
      enemyStrike();
      if (active.hp > 0) { playerAttack(move); if (enemy.hp <= 0) break; }
    }

    if (active.hp <= 0) {
      say(`${active.name} faints.`);
      const idx = team.findIndex((c) => c.hp > 0);
      if (idx < 0) return { win: false, turns, survivorHp: 0, aliveLeft: 0, teamHpLeft: 0 };
      active = team[idx];
      say(`-> send out ${active.name}`);
    }
  }
  return {
    win: true, turns,
    survivorHp: active.hp, survivorMax: active.maxHp, survivorName: active.name,
    aliveLeft: alive(), teamHpLeft: teamHpLeft(), frenzyStrikes,
  };
}

function team(specsAtLevel) {
  return specsAtLevel.map(([s, l]) => makeCreature(s, l));
}

// ---- (A) XP pacing ----------------------------------------------------------
function pacingReport() {
  console.log('\n=== (A) XP PACING ===');
  console.log(`GROWTH=${GROWTH}  XP_CURVE_A=${XP_CURVE_A}  BASE_XP=${BASE_XP}  base cap=${BASE_LEVEL_CAP}`);
  console.log('\nxpToNext(L) and cumulative XP from Lv5:');
  let cum = 0;
  for (let L = 5; L <= 14; L++) {
    cum += xpToNext(L);
    console.log(`  Lv${L}->${L + 1}: ${String(xpToNext(L)).padStart(4)}   cumulative from 5: ${String(cum).padStart(5)}`);
  }
  // Battles-to-cap: shared XP, so count battles (party levels together). A "typical" grind
  // mixes route (~Lv4) and cave (~Lv5-6) wilds. Model a single lead creature 5 -> cap 10.
  for (const enemyLv of [4, 5, 6]) {
    const per = xpForDefeat(enemyLv);
    const c = makeCreature('Slagling', 5);
    let battles = 0;
    while (c.level < BASE_LEVEL_CAP && battles < 999) { gainCreatureXp(c, per, BASE_LEVEL_CAP); battles++; }
    console.log(`  vs Lv${enemyLv} wilds (${per} XP each): ${battles} wins to reach cap ${BASE_LEVEL_CAP}`);
  }
  // Boss XP as a milestone chunk.
  console.log(`  Barrow-King (Lv18) grants ${xpForDefeat(18)} XP on defeat (milestone bump).`);

  // Stat feel at key levels for each species.
  console.log('\nScaled stats (base -> Lv10 cap -> Lv15 cap):');
  for (const key of Object.keys(SPECIES)) {
    const s = SPECIES[key];
    const at = (L) => `${statAtLevel(s.hp, L)}/${statAtLevel(s.atk, L)}/${statAtLevel(s.def, L)}/${statAtLevel(s.spd, L)}`;
    console.log(`  ${key.padEnd(10)} base ${s.hp}/${s.atk}/${s.def}/${s.spd}  ->L10 ${at(10)}  ->L15 ${at(15)}`);
  }
}

// ---- (B) Boss tuning --------------------------------------------------------
// Combat is deterministic bar RNG tie-breaks, so a few hundred trials fully characterize
// an outcome; we report win%, survivor HP, and TOTAL team HP left (a better "tense" metric
// than survivor HP alone, since a fresh cleanup creature can finish untouched).
const TRIALS = 1500;

function evalBoss(boss, makeTeam) {
  let wins = 0, sumSurv = 0, worstSurv = Infinity, sumTeam = 0, worstTeam = Infinity,
      sumTurns = 0, sumAlive = 0, teamSize = 0, teamMax = 0, bestTeam = 0, leastFrenzy = Infinity;
  for (let i = 0; i < TRIALS; i++) {
    const t = makeTeam();
    teamSize = t.length;
    teamMax = t.reduce((s, c) => s + c.maxHp, 0);
    const r = simBattle(t, boss);
    if (r.win) {
      wins++; sumSurv += r.survivorHp; sumTurns += r.turns; sumAlive += r.aliveLeft; sumTeam += r.teamHpLeft;
      worstSurv = Math.min(worstSurv, r.survivorHp); worstTeam = Math.min(worstTeam, r.teamHpLeft);
      bestTeam = Math.max(bestTeam, r.teamHpLeft); leastFrenzy = Math.min(leastFrenzy, r.frenzyStrikes);
    }
  }
  const wr = (wins / TRIALS) * 100;
  return {
    wr, teamSize,
    avgSurv: wins ? +(sumSurv / wins).toFixed(1) : '-',
    worstSurv: wins ? worstSurv : '-',
    avgTeam: wins ? +(sumTeam / wins).toFixed(1) : '-',
    worstTeam: wins ? worstTeam : '-',
    avgTurns: wins ? +(sumTurns / wins).toFixed(1) : '-',
    avgAlive: wins ? +(sumAlive / wins).toFixed(2) : '-',
    mostLeft: wins ? bestTeam / teamMax : 1, // the easiest win, as a share of the team's HP
    leastFrenzy: wins ? leastFrenzy : 0,
  };
}

// Teams. Bloom/Gale tested in BOTH lead orders — a real player might lead either, and the
// deterministic outcome can differ, so a robust boss must land the intent for both.
const TEAMS = (lvl) => ({
  'Ember-only (Slagling x1)': () => team([['Slagling', lvl]]),
  'Ember-only (Slagling x3)': () => team([['Slagling', lvl], ['Slagling', lvl], ['Slagling', lvl]]),
  'Bloom/Gale lead Mireling': () => team([['Mireling', lvl], ['Fenmoth', lvl]]),
  'Bloom/Gale lead Fenmoth': () => team([['Fenmoth', lvl], ['Mireling', lvl]]),
  'Diverse 4-team': () => team([['Mireling', lvl], ['Fenmoth', lvl], ['Marrowling', lvl], ['Sistern', lvl]]),
});

function row(label, r) {
  console.log(
    `  ${label.padEnd(26)} win ${String(r.wr.toFixed(1)).padStart(5)}%  ` +
    `survivorHP ${String(r.avgSurv).padStart(5)} (worst ${String(r.worstSurv).padStart(3)})  ` +
    `teamHPleft ${String(r.avgTeam).padStart(5)} (worst ${String(r.worstTeam).padStart(3)})  ` +
    `turns ${String(r.avgTurns).padStart(4)}  aliveLeft ${r.avgAlive}/${r.teamSize}`
  );
}

function sweep() {
  console.log('\n=== (B) BARROW-KING SWEEP (canonical Bloom/Gale 2-team at cap Lv10) ===');
  console.log('  target: Ember-only loses 100%, both Bloom/Gale lead orders win 100%, finish LOW\n');
  for (const def of [10, 11, 12]) {
    for (const hp of [100, 110, 120, 130]) {
      for (const atk of [11, 12, 13, 14, 15]) {
        const boss = makeBossParams({ hp, atk, def });
        const T = TEAMS(10);
        const ember = evalBoss(boss, T['Ember-only (Slagling x1)']);
        const bgM = evalBoss(boss, T['Bloom/Gale lead Mireling']);
        const bgF = evalBoss(boss, T['Bloom/Gale lead Fenmoth']);
        const bothWin = bgM.wr >= 99.9 && bgF.wr >= 99.9;
        const worstTeam = Math.min(bgM.worstTeam, bgF.worstTeam);
        const flag = ember.wr === 0 && bothWin ? ' <== candidate' : '';
        if (ember.wr === 0 && (bothWin || (bgM.wr > 0 && bgF.wr > 0)))
          console.log(
            `  HP${hp} Atk${atk} Def${def} | ember ${ember.wr.toFixed(0)}% | ` +
            `BG(Mire) ${bgM.wr.toFixed(0)}% teamHP ${bgM.avgTeam}/${'?'} | ` +
            `BG(Fen) ${bgF.wr.toFixed(0)}% teamHP ${bgF.avgTeam} | worstTeamHP ${worstTeam}${flag}`
          );
      }
    }
  }
}

function detail(boss) {
  console.log('\n=== (B) CANDIDATE — full win/loss table ===');
  console.log(`  Boss: HP${boss.maxHp} Atk${boss.atk} Def${boss.def} Spd${boss.spd}  moves 7/6  drain ${boss.drain.above}/${boss.drain.below}`);
  for (const lvl of [8, 10]) {
    console.log(`\n  -- player teams at Lv${lvl} (pre-boss cap = 10) --`);
    const T = TEAMS(lvl);
    for (const label of Object.keys(T)) row(label, evalBoss(boss, T[label]));
  }
}

function traceOne(boss, lvl = 10) {
  console.log(`\n=== (B) TRACE — Bloom/Gale (lead Mireling) vs candidate at Lv${lvl} ===`);
  simBattle(team([['Mireling', lvl], ['Fenmoth', lvl]]), boss, true);
}

// ---- (C) The plan's acceptance list, as pass or fail --------------------------
function levelRules() {
  console.log('\n=== (C1) LEVELS, XP AND THE CAP (plan §2.1 to §2.3) ===');
  const wins = [4, 5, 6].map((enemyLv) => {
    const c = makeCreature('Slagling', 5);
    let n = 0;
    while (c.level < BASE_LEVEL_CAP && n < 999) { gainCreatureXp(c, xpForDefeat(enemyLv), BASE_LEVEL_CAP); n++; }
    return n;
  });
  check(`Lv5 to the first cap takes a fair stretch of play: ${wins.join(', ')} wins vs Lv4, 5, 6 wilds (15 to 25)`,
    wins.every((n) => n >= 15 && n <= 25));
  check(`the Barrow-King pays XP, more than any wild before him: ${xpForDefeat(18)} vs ${xpForDefeat(6)}`,
    xpForDefeat(18) > xpForDefeat(6) && xpForDefeat(6) > 0);

  const STATS = ['maxHp', 'atk', 'def', 'spd'];
  const flat = Object.keys(SPECIES).filter((key) => {
    const [lo, hi] = [makeCreature(key, 5), makeCreature(key, BASE_LEVEL_CAP)];
    return !STATS.every((st) => hi[st] > lo[st]);
  });
  check(`all ${Object.keys(SPECIES).length} creatures gain HP, Atk, Def and Spd between Lv5 and Lv${BASE_LEVEL_CAP}${flat.length ? `: not ${flat.join(', ')}` : ''}`,
    flat.length === 0);

  const hurt = makeCreature('Mireling', 5);
  hurt.hp -= 11;
  const before = hurt.maxHp;
  gainCreatureXp(hurt, xpToNext(5), BASE_LEVEL_CAP);
  check(`a level grows the HP pool without healing: ${before} to ${hurt.maxHp} max, still 11 down`,
    hurt.level === 6 && hurt.maxHp > before && hurt.maxHp - hurt.hp === 11);

  const total = xpToNext(5) + xpToNext(6) + xpToNext(7) + 40;
  const once = makeCreature('Fenmoth', 5);
  const gain = gainCreatureXp(once, total, BASE_LEVEL_CAP);
  const bits = makeCreature('Fenmoth', 5);
  for (let i = 0; i < total; i++) gainCreatureXp(bits, 1, BASE_LEVEL_CAP);
  const same = (a, b) => ['level', 'xp', 'hp', ...STATS].every((k) => a[k] === b[k]);
  check(`one award can carry three levels, and ends where ${total} single points end (Lv${once.level}, ${once.xp} XP over)`,
    gain.levels === 3 && once.level === 8 && once.xp === 40 && same(once, bits));

  const capped = makeCreature('Sistern', 5);
  const hit = gainCreatureXp(capped, 1e6, BASE_LEVEL_CAP);
  const again = gainCreatureXp(capped, 1e6, BASE_LEVEL_CAP);
  check(`no award goes past the cap: a million XP stops at Lv${capped.level}, twice`,
    capped.level === BASE_LEVEL_CAP && hit.hitCap && again.levels === 0 && capped.xp === 0);
  check(`the cap is ${levelCapFromFlags({})}, and ${levelCapFromFlags({ barrowKingDefeated: true })} once the Barrow-King falls`,
    levelCapFromFlags({}) === 10 && levelCapFromFlags({ barrowKingDefeated: true }) === 15);
}

// The same creature, at the same level, against what each map really rolls.
function wildsRules() {
  console.log('\n=== (C2) THE CAVE IS A STEP UP FROM THE ROUTE (plan §2.4) ===');
  const FIGHTS = 3000;
  const against = (mapId, level) => {
    let lost = 0, won = 0;
    for (let i = 0; i < FIGHTS; i++) {
      const wild = rollEncounter(getMap(mapId).encounters.table, Math.random, mapId);
      const me = makeCreature('Slagling', level);
      const strike = (from, to, move) => { to.hp = Math.max(0, to.hp - computeDamage(from, move, to)); };
      while (me.hp > 0 && wild.hp > 0) {
        const mine = () => strike(me, wild, bestMove(me, wild));
        const its = () => strike(wild, me, chooseEnemyMove(wild, me));
        const order = playerActsFirst(me, wild) ? [mine, its] : [its, mine];
        order[0]();
        if (me.hp > 0 && wild.hp > 0) order[1]();
      }
      lost += (me.maxHp - me.hp) / me.maxHp;
      if (me.hp > 0) won++;
    }
    return { lost: lost / FIGHTS, won: won / FIGHTS };
  };
  const pc = (n) => `${Math.round(n * 100)}%`;
  for (const level of [5, 6, 7]) {
    const r = against('route', level), c = against('cave', level);
    check(`Slagling Lv${level}: a cave fight costs ${pc(c.lost)} of its HP, a route fight ${pc(r.lost)} (at least a fifth more), and it wins ${pc(c.won)} vs ${pc(r.won)}`,
      c.lost >= r.lost * 1.2 && c.won < r.won);
  }
}

async function saveRules() {
  console.log('\n=== (C3) LEVELS SURVIVE A RELOAD AND A NEW GAME CLEARS THEM (plan §4) ===');
  const store = new Map();
  globalThis.localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
  };
  const { saveGame, loadGame, newGame } = await import('../src/systems/save.js');
  const { GameState } = await import('../src/systems/state.js');
  newGame();
  const c = makeCreature('Mireling', 5);
  gainCreatureXp(c, xpToNext(5) + xpToNext(6) + 31, 15);
  c.hp -= 9;
  GameState.party = [c];
  GameState.flags.barrowKingDefeated = true;
  saveGame();
  GameState.party = [];
  GameState.levelCap = 0;
  loadGame();
  const back = GameState.party[0];
  check(`Lv${c.level} with ${c.xp} XP and ${c.hp}/${c.maxHp} HP comes back the same, and the cap is still ${GameState.levelCap}`,
    ['species', 'level', 'xp', 'hp', 'maxHp', 'atk', 'def', 'spd'].every((k) => back[k] === c[k]) &&
    back.level === 7 && back.xp === 31 && GameState.levelCap === 15);
  newGame();
  check(`a New Game starts with nobody on the team and the cap back at ${GameState.levelCap}`,
    GameState.party.length === 0 && GameState.levelCap === 10 && !GameState.flags.barrowKingDefeated);
}

// Ember-only loses, Bloom and Gale win tensely: this phase's own numbers, then the King
// as he stands in the game now (phase 6 raised his Atk by two).
function kingRules() {
  console.log('\n=== (C4) THE BARROW-KING, TEAMS AT THE CAP (plan §3) ===');
  const T = TEAMS(BASE_LEVEL_CAP);
  for (const [who, boss] of [['as this phase left him', CANDIDATE], ['as he is in the game now', makeBoss('BarrowKing')]]) {
    const tag = `the King ${who} (HP${boss.maxHp} Atk${boss.atk} Def${boss.def})`;
    const one = evalBoss(boss, T['Ember-only (Slagling x1)']), three = evalBoss(boss, T['Ember-only (Slagling x3)']);
    check(`${tag} beats Ember-only every time: ${one.wr}% and ${three.wr}% wins for one Slagling and for three`,
      one.wr === 0 && three.wr === 0);
    for (const lead of ['Mireling', 'Fenmoth']) {
      const r = evalBoss(boss, T[`Bloom/Gale lead ${lead}`]);
      check(`... loses to Bloom and Gale led by ${lead}, tensely: ${r.wr}% wins, at most ${Math.round(r.mostLeft * 100)}% of the team's HP left (under half), after ${r.leastFrenzy} blows in his frenzy (3 or more)`,
        r.wr === 100 && r.mostLeft < 0.5 && r.leastFrenzy >= 3);
    }
  }
}

pacingReport();
if (process.argv.includes('--sweep')) sweep();
// Finalists — want: Ember-only loses at every level; Bloom/Gale (either lead) wins at both
// Lv8 (under cap, "type beats levels") and Lv10, finishing LOW; frenzy visible on the
// fragile finisher. Compare a few before locking.
for (const p of [
  { hp: 100, atk: 12, def: 11 },
  { hp: 105, atk: 13, def: 12 },
  { hp: 108, atk: 13, def: 12 },
]) {
  detail(makeBossParams(p));
}
const CANDIDATE = makeBossParams({ hp: 105, atk: 13, def: 12 });
traceOne(CANDIDATE, 10);
traceOne(CANDIDATE, 8);

levelRules();
wildsRules();
await saveRules();
kingRules();
console.log(failures ? `\n*** ${failures} TOTAL FAILURE(S) ***` : '\nALL CHECKS PASS');
process.exit(failures ? 1 : 0);
