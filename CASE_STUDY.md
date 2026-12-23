# Case study: SCORIA

I wanted to make a real game that I could finish, without being a programmer. SCORIA is that game: a dark monster-collecting RPG that runs in a browser. This is how its first version got made. It's seven maps long, and its fights are turn-based.

<table>
<tr><th align="left">My part</th><td>The world, the creatures, the rules, what counts as done, and a yes or no on every plan</td></tr>
<tr><th align="left">The agents' part</th><td>Claude drafted the plans with me. Claude Code wrote all of the code</td></tr>
<tr><th align="left">Built with</th><td>Phaser 3, Vite and plain JavaScript, with Node scripts for the checks</td></tr>
<tr><th align="left">State</th><td>This version is finished: phases 0 to 14. A <a href="https://swaglordprime.github.io/scoria/">newer one</a>, with fights in real time, is being built. Its code is private for now</td></tr>
</table>

## The problem

An AI agent will write you a game. The trouble is drift. Each session forgets what the last one decided, numbers get "rebalanced" by accident, and features get half-built and declared done.

The code got written. Keeping a long project true to itself, when nobody working on it remembers yesterday, was the hard part.

## The rules

1. **The design docs win.** The build agents can read [`design/`](design) but not change it. My decisions are marked in there, so nobody argues them twice.
2. **No code before a plan.** From phase 3 on, each plan ([`plans/`](plans)) names the goal, the files the agent must not touch, and the checks the phase has to pass. I approve it first.
3. **A script decides what "done" means.** Every phase from 6 on has to pass a simulation that runs its rules without the game. Phase 14's runs the economy for 3,000 laps, to check that contracts pay enough without making money pointless.
4. **The boss's numbers are locked.** Raise the Barrow-King's attack by one point and seven of the ten simulations fail.
5. **When the plan runs out, stop.** The agent writes the question down instead of guessing.

## What went wrong

### The duel that paid nothing

Win a duel, and the game said the purse was yours: 30 gilt. Then it handed over nothing.

Duels were built in phase 12, before the game had money. Phase 13 added money, and paid out the wins that were already on record, so its simulation saw duel purses arriving and passed. A duel won in normal play still paid zero. Neither phase's tests could see the gap between them.

A live run in the browser caught it in phase 14. The fix came with a check that fails if it ever comes back. The [phase 14 report](reports/P14_REPORT.md) has the details.

### The screen that only worked empty

The contracts screen crashed the moment it had a contract to show. The one test that touched it asked for an empty list, got one, and passed. Now the simulation fills the list first.

### The second door

You can't bind the Barrow-King, and the Bind button says so. But the Item menu lists cores too, and nobody had told it. Throw one from there and the boss fight could freeze. In a duel, you could walk off with your rival's creature.

Every simulation missed it. It was found and fixed in December 2026, after this version was finished. The bag now gives the same refusal the button does.

<p><img src="screenshots/boss-refusal.png" width="830" alt="The boss fight after the fix. A core was just thrown from the Item menu, and the game answers: No core can bind the Barrow-King. It is far beyond binding."></p>

## What it can't do

- **The simulations can't open the game.** They run the rules, not the screens. Two of the three bugs above lived in the screens.
- **Mycelegion can't be met yet.** It evolves at level 17. This build stops at 15, on purpose.
- **The fights are menus.** You pick a move, then they pick one. That was the plan for this version. In the [newer one](https://swaglordprime.github.io/scoria/) they run in real time.
- **There's no sound**, and the text is small on a phone.

## What I took from it

- The simulations passed and the game was still broken. Someone has to play it, or an agent has to drive it in a browser, before it counts as done.
- Every agent starts with no memory of yesterday. [`ROADMAP.md`](ROADMAP.md) says why each big call was made, so none of them has to work it out again.

[Play the newer version](https://swaglordprime.github.io/scoria/) · [Run this one yourself](README.md#run-it-yourself) · [All my builds](https://swaglordprime.github.io)
