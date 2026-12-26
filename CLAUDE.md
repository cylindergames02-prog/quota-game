# Quota

First-person co-op incremental game for 1 to 5 players in the browser (Three.js, Rapier). Workers in a run-down warehouse open crates, carry the junk through a safety gate, throw it into a round sluice and press the red button. The quota is 1,000,000 items. README.md describes the files, the tools and how to run and test.

## Working with the owner
- Talk to the owner in Hungarian, briefly. Everything inside the game is in English, money in dollars.
- Do not push to GitHub, open pull requests or change prices unless the owner asks.
- Commit each new mechanic separately.

## Decisions that stand
- It is a computer game. Relatively realistic look, dark and dry humour, a slightly suspicious mood. No laser. No conveyor belt that brings crates; the only belt is the upgrade that takes junk to the sluice: flat on the floor, no rim, arrows on it like in Factorio, one can walk over it anywhere, very slow at first, only for sale once the sluice holds 300. Then: wider, one in each side aisle (they turn into the main one), glued so that nothing slides off, and a robot arm that presses the red button when the sluice is full and talks on a monitor. The belts carry people along (into the sluice, if they do not step off); non-slip soles stop that, a mere convenience that must not lead to other upgrades.
- Junk thrown in from afar pays no more than any other.
- The warehouse holds exactly 1,000,000 things and nothing new is ever delivered: the point is to empty it. Every piece counts exactly once, no upgrade may count more than was really thrown in. What gets lost comes back (`js/books.js`); at the millionth the hall is empty. After changing the junk, the packs or the stacking run `node tests/books.mjs`.
- "Creative counting" is a mere convenience: it shows the numbers better (they pop up, add up, roll, per minute, time left).
- Whatever stands about and is not stock (barrels, signs, the sofa) can be lifted (F), thrown and pushed: `js/props.js`, listed in `LOOSE` in `js/world.js` (the numbers are used in saved games: only add, never renumber). It is no junk: the sluice gives it back through the pipe, the press spits it out, nobody is paid for it.
- The belt takes one layer of loose junk, the rest slides off. Large amounts go only as cubes from the junk press (`js/press.js`) at the far end of the belt: bigger cubes, a wider throat that eats whole crates, and one more press at each side belt.
- The cranes help, they do not take over: together they bring about 40% of the million. One slow crane with one crate at a time at first; a faster motor, a bigger claw and two more cranes are upgrades of their own. Each brings its load to the press with the least to do. They never touch the colossal crates and the containers, and the players have the loading fork of the cart to keep up with them.
- The claw is a real thing: it swings on its rope, its arms close exactly around the crates it takes, it carries the crates themselves the way they stood on the pile, never through another pile, and they fall into the press when it opens.
- Working together has to feel smooth: somebody up on a pile throws crates down, the others catch them. A thrown crate that lands hard breaks open (if the crowbar is good enough for it) and its junk scatters, unless somebody holds their arms up (F) or the cart stands there; nothing gets lost. Edges can be climbed, C lends a hand, E passes junk from basket to basket, G points (this one, over here, twice: watch out), R puts up a slide, X drives a crane by hand (the trainee first), E holds on to its claw. None of it has to be bought except the crane.
- "Big armful": one grab takes 1, 2, 4, 8, 16, 32 pieces, those next to the first one. The press eats small crates, wood and all, from the first day; "wider throat" adds the bigger kinds (`throat` in `js/tree.js`).
- Leaf blower after the broom, hook pole after the stronger back. No dynamite, no cannon.
- The quota takes about 3 hours alone and about 2.5 hours in a team (`DEAR` and `TEAM` in `js/tree.js`; the share of time really worked in `tools/balance.mjs` was set after the robot players). This is part 1 of 3.
- Players are paid only when the sluice is opened. Crates may not pass the gate, only their contents.
- A crate with other crates on top cannot be opened, it has to be freed first (`above` in `js/stock.js`); containers can. One press opens a crate; its lid vanishes after a few seconds; an empty crate burns away. At the start only small crates can be opened.
- Upgrades are a tech tree on one compact chalkboard: some open only after another has reached a level (quick sweeping needs a level 3 broom). What an upgrade does and costs stands in a bubble that floats next to the box one looks at (`bubble` in `js/game.js`), never in a fixed corner. The basket holds 12 to 100. Every player in the team raises the prices. Up to a quarter of an hour between two purchases is fine, the whole quota should take about 3 hours alone, 2.5 in a team: check with `node tools/balance.mjs`.
- The cart has to be bought; the broom is there from the start. Names of junk are not shown. Stamina shows only while running.
- Real recordings for all sounds, free 3D models for the most valuable finds. Note every new source in CREDITS.md and use only free licences.
- The office telephone gives advice, never tasks or rewards: kind and cynical at first, furious when players keep doing it wrong, idle or stare at the telephone (then the receiver is slammed down). Tone: bored, dark, like the posters.
- The announcer sounds like an old loudspeaker system: he picks up a receiver, speaks, hangs up. The owner records the lines of `js/lines.js` and `js/small.js`; never renumber them, only add at the end of a group, then add the group to `tools/when.json` and run `node tools/lines.mjs`. He comments on every small thing the players do, in the spirit of The Stanley Parable: `js/watch.js` watches for them.

## Things that cost time before
- Run: `node server.mjs`, then http://localhost:8080. Check syntax with `node --input-type=module --check < js/game.js`.
- Tests need `npm i`, `npm i -D playwright` and `npx playwright install chromium`. Run at most two browser tests at once.
- Never call Rapier's `sleep()` on a body inside a heap: it loses its contacts and falls through. Use `soothe()` and `rouse()` in `js/game.js`.
- The baked light (`assets/bake.*`) fits exactly this level. After moving anything fixed, bake again (README).
- `put()`, `box()` and `sign()` in `js/world.js` work only before `buildStatics()`. Never `.clone()` a material made by `lit()` or `plain()`.
- Anything new that is built in `js/world.js` goes inside `aside(seed, ...)`, otherwise the order of the random numbers shifts and the stock is no longer exactly 1,000,000 (`node tests/books.mjs`). Things that move by themselves (fan, needles) are in `LIVE`, called once a frame through `liven()`. After moving a fixed thing or a lamp the light map has to be made again (`tools/dump.mjs`, `tools/bake.cpp`, `tools/text.mjs`).
- Between two browsers a single message may only be 16 KB: `line` in `js/net.js` cuts long ones up. After changing anything that players send each other, run the net tests with `WEB=1 LAG=6` too. What depends on a colleague reacting in time (catching) is decided by the computer that moves the thing.
- `assets/*.bin` is not in git; the game reads the `.b64.json` files, made with `node tools/text.mjs`.
