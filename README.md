<h1><img src="screenshots/banner.png" width="100%" alt="SCORIA: What the War Left. A big black cat lies on the name. Next to it, an orange handheld shows a crowned skull over lava."></h1>

**A dark creature-collector RPG that runs in your browser.** You're a merc in the ruins after a war. Weaken a war-grafted creature, throw a core to catch it, fight for pay, try not to go broke.

I decided what it is. AI agents wrote the code. It's a finished turn-based prototype. **[Play it in your browser](https://swaglordprime.github.io/scoria/)**, nothing to install.

<img src="screenshots/scoria.gif" width="100%" alt="Fifteen seconds of SCORIA: a fight with the Barrow-King, a walk into tall grass, fighting and binding a moth, then an evolution.">

[Play it](https://swaglordprime.github.io/scoria/) · [Case study](CASE_STUDY.md) · [My other builds](https://swaglordprime.github.io)

## Run it yourself

You need Git and Node 22.12 or newer.

```bash
git clone https://github.com/SwagLordPrime/scoria-game
cd scoria-game
npm install
npm run dev      # prints the address to open
```

Arrow keys or WASD to move, Space or Enter to talk and pick, Esc for the menu. First, walk up to a core on the table and pick one. `npm run build` writes a static copy to `dist/` that any web host can serve.

Or skip the game and watch its rules get checked. This one needs no install and no browser, and Node 18 is new enough:

```bash
node scripts/sim-phase14.mjs   # prints every check, then ALL CHECKS PASS
```

## What's in it

<img src="screenshots/creatures.png" width="100%" alt="The whole cast on small patches of grass. Three-step lines: Slagling, Forgewrought, Warkiln and Marrowling, Ossclad, Bonemarch. Two-step lines: Staticur and Voltwraith, Sporemote and Mycelegion, Ashcap and Mycolith. On their own: Mireling, Fenmoth, Sistern, Ashwhelp, Snarebriar, Fenlight, Borck and Murkmaw. And the Barrow-King, bigger than them all.">

- **20 creatures** and the Barrow-King, who can't be bound. Mycelegion is drawn and ready, but it evolves at level 17 and this build stops at 15.
- **Turn-based fights** with 34 moves, nine status effects, evolution, and weaken-then-bind catching.
- **Merc work.** Seven contracts on a notice board, five duels against rival fighters, four tiers of loot, and a currency called gilt.
- **Seven maps**, from the tavern where you start to the cave under the cave.
- **Saves** on every map change and every rest at a hearth. Older saves still open.
- **No image files.** Every tile and creature is drawn in code. There's no sound.

<img src="screenshots/maps.png" width="100%" alt="All seven maps: Emberfall, Fell-Grass Route, the Ashen Wastes, the Emberfall Tavern, Sable's Workshop, the Hollow and the Deep Hollow.">

## How it was made

<table>
<tr><th align="left">I set</th><td>The world, the creatures, the rules, and a yes or no on every plan</td></tr>
<tr><th align="left">Agents wrote</th><td>Thirteen plans, 7,200 lines of game, 5,000 lines of simulations</td></tr>
<tr><th align="left">Checked by</th><td>Ten simulations. All pass, re-run on this public copy on 2026-12-22 with Node 22</td></tr>
</table>

The project is decided in writing, and the writing is in this repo.

<details>
<summary><b>The five steps, and when each one started</b></summary>

1. **Design.** The world bible, roster, names and art rules live in [`design/`](design). I worked them out in chat with Claude, and my calls are marked. The build agents can read them but not change them.
2. **Plan.** From phase 3 on, no code gets written before a plan ([`plans/`](plans)) that says what to build, what not to touch, and what would prove it works. Claude drafts it. I approve it.
3. **Build.** Claude Code builds the phase against its plan.
4. **Prove.** From phase 6 on, it also has to pass a simulation ([`scripts/`](scripts)), which runs the rules without the game. After phase 14, a run through the whole game in a browser caught what a simulation can't see.
5. **Report.** From phase 12 on, the agent writes down what it built, what it skipped and what it got wrong ([`reports/`](reports)). When a plan runs out, it writes down the question instead of guessing.

</details>

## What went wrong

- **Winning a duel paid nothing.** Every simulation passed. A live run in the browser caught it.
- **The contracts screen crashed as soon as it had a contract to show.** Its test had only ever looked at an empty list.
- **Throwing a core from the Item menu could freeze the boss fight.** The Bind button already refused. The bag didn't. Found and fixed in December 2026.

The [case study](CASE_STUDY.md) has the longer story and what the prototype can't do.

## About this copy

This is a snapshot without the private history. It leaves out a packaged build, a handoff note, editor settings, and a few lines about other private projects and my PC. The game code is the same apart from names in comments and a few fixes from December 2026, mostly to the screen: the Item menu, small maps now centred and larger, and text clear of the health bars and the tavern wall. The first five simulations now end with an error when a check fails, and the build tool is up to date. [`ROADMAP.md`](ROADMAP.md) is the original long-range plan, kept as a record. Nothing past phase 14 is here.
