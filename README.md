# Quota: part 1, single-player prototype

- `index.html`: page and interface. `js/core.js`: settings, loading, materials, lighting. `js/world.js`: the building. `js/stock.js`: crates and containers (models, stacking, falling, restocking). `js/game.js`: gameplay.
- Junk list with names and sizes: `tools/items.json`. Packs of ten: `tools/bales.mjs`. Container filling: `node tools/cram.mjs <seed> <out>` for seeds 1-3, joined into `assets/cram.json`; after changing the junk list run both again. Tuning (top of `js/core.js`): crate sizes, weights, contents `TYPES`, seconds until restocking `RESTOCK`, upgrades and prices `UP`, sluice depth `DEPTHS`, announcer lines `LINES`.
- Run: `npx serve .`, then open the printed address.
- Tests: `npm i`, then `node tests/play.mjs a` (also `b`, `c`, `d`, `e`, `f`, `phone`); pictures: `tests/catalog.mjs assets out` (all junk), `tests/look.mjs`, `tests/open.mjs`.
- After moving anything fixed in the level, redo the light: `node tools/dump.mjs /tmp/scene`, build `tools/bake.cpp` (command in the file), `bake /tmp/scene assets 200 1100`, `node tools/text.mjs assets/bake.bin`.
- Models and textures: polyhaven.com (CC0), packed by `tools/pack.mjs` and `tools/textures.py`, `tools/planks.py`. Fonts: Google Fonts (OFL).
