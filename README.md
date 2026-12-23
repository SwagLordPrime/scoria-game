<p align="center"><a href="https://swaglordprime.github.io/scoria/"><picture><source media="(max-width: 600px)" srcset="screenshots/banner-phone.png"><img src="screenshots/banner.png" width="100%" alt="SCORIA, in letters of pale rock that stand in lava. Under them two of its creatures fight: Warkiln spits a ball of fire at Voltwraith. It opens the newer version of the game."></picture></a></p>

**The first version of my monster-collecting game.** It's finished, and its fights are turn-based.

A newer version [plays in your browser](https://swaglordprime.github.io/scoria/), nothing to install. Its fights run in real time, on ground that burns, floods and carries lightning. Its code is private for now. This version is the one you can read, test and [run yourself](#run-it-yourself).

You're a fighter for hire in the ruins after a war. Collect monsters, fight for pay, try not to go broke. I decided what the game is. AI agents wrote the code.

[Play the newer version](https://swaglordprime.github.io/scoria/) · [Case study](CASE_STUDY.md) · [All my builds](https://swaglordprime.github.io)

<a href="#run-it-yourself"><picture><source media="(max-width: 600px)" srcset="screenshots/proof-phone.png"><img src="screenshots/proof.png" width="100%" alt="SCORIA 10 of 10"></picture></a>

Ten simulations play by the game's rules without the game. All ten pass, re-run December 23, 2026.

<p align="center"><img src="screenshots/scoria.gif" width="830" alt="Fifteen seconds of this version: a fight with the Barrow-King, a walk into tall grass, fighting and binding a moth, then an evolution."></p>

## What's in it

<picture><source media="(max-width: 600px)" srcset="screenshots/creatures-phone.png"><img src="screenshots/creatures.png" width="100%" alt="The 20 creatures by name, on shelves of lava rock. Lines that evolve: Slagling, Forgewrought, Warkiln. Marrowling, Ossclad, Bonemarch. Staticur, Voltwraith. Sporemote, Mycelegion. Ashcap, Mycolith. On their own: Mireling, Fenmoth, Sistern, Ashwhelp, Snarebriar, Fenlight, Borck, Murkmaw."></picture>

- **20 creatures**, shown as the game draws them. The two fighting at the top were redrawn, bigger, for my website. The Barrow-King can't be bound, and one of the 20, Mycelegion, can't be met yet.
- **Turn-based fights** with 34 moves, nine status effects and evolution.
- **Work for pay:** seven contracts, five duels, four tiers of loot, and a currency called gilt.
- **Saves** on every map change and every rest at a hearth.
- **No image files.** The game draws every tile and creature in code. There's no sound.

<picture><source media="(max-width: 600px)" srcset="screenshots/maps-phone.png"><img src="screenshots/maps.png" width="100%" alt="All seven maps, each with its name: The Emberfall Tavern, Emberfall, Sable's Workshop, Fell-Grass Route, The Ashen Wastes, The Hollow, The Deep Hollow."></picture>

## Run it yourself

The ten simulations need Git and Node 18 or newer, and no install. On Windows, use Git Bash. They take about a minute, and each one ends with `ALL CHECKS PASS`.

```bash
git clone https://github.com/SwagLordPrime/scoria-game
cd scoria-game
for f in scripts/sim-*.mjs; do node $f | tail -1; done
```

The game itself needs Node 22.12 or newer. The last line prints the address to open.

```bash
npm install
npm run dev
```

Arrow keys or WASD to move, Space or Enter to talk and pick, Esc for the menu. First, walk up to a core on the table and pick one.

## How it was made

The game was decided in writing, and the writing is here.

| Folder | What's in it |
| :-- | :-- |
| [`design/`](design) | The world, the creatures, the names and the art rules. My calls are marked. Agents may read it, not change it |
| [`plans/`](plans) | Thirteen plans, from phase 3 on. Claude drafts one, I say yes or no, and only then is code written |
| [`src/`](src) | The game, 7,500 lines. Claude Code wrote it with Phaser 3 |
| [`scripts/`](scripts) | The ten simulations, 5,000 lines |
| [`reports/`](reports) | What got built, what got skipped and what went wrong, phases 11 to 14 |

## What went wrong

Winning a duel paid nothing. Every test passed. Playing it caught it. The [case study](CASE_STUDY.md) has that story, two more bugs, and what this version can't do.

## About this copy

It's a snapshot without the private history. A packaged build, a handoff note, editor settings and a few lines about other private projects are left out. The game code is the same apart from names in comments and a few fixes from December 2026, mostly to the screen. [`ROADMAP.md`](ROADMAP.md) is the first long-range plan, kept as a record. Nothing past phase 14 is here, so the newer version isn't either.
