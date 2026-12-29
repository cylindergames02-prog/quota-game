# Free models, textures and sounds used in the game

- **Poly Haven** (polyhaven.com), CC0: all textures, all ordinary junk (tools/items.json), the props of the warehouse, the furniture of the sluice room (tools/decor.json), and most of the scanned special finds (tools/finds.json).
- **Smithsonian Open Access** (3d.si.edu), CC0: megalodon tooth, Triceratops skeleton, a boot from "The Wiz", Apollo 11 command module hatch.
- **Khronos glTF Sample Assets**:
  - CC0: SciFi Helmet, Flight Helmet and Boom Box (Microsoft), Toy Car (Guido Odendahl, Eric Chadwick), Antique Camera (Maximillan Kamps)
  - CC BY 4.0: Sunglasses and Chronograph Watch (c) Eric Chadwick, Materials Variants Shoe (c) 2021 Shopify

All models were simplified and their textures packed into one atlas (tools/pack.mjs); the pistol was tinted gold. CC BY 4.0: https://creativecommons.org/licenses/by/4.0/

The other special finds are built in code (js/relics.js). They and many names refer to films and games owned by others: fine among friends, to be checked before any public release.

## The workers

- **Microsoft Rocketbox** (github.com/microsoft/Microsoft-Rocketbox), MIT License: the five workers (Construction_Male_02, 03, 04, 05, 08), simplified and repacked by tools/men.mjs. Copyright (c) 2020 Microsoft. The licence text is in LICENSE-ROCKETBOX.md.
- **Universal Animation Library** by Quaternius (quaternius.com), CC0: standing, walking, running, crouching, jumping and sitting (tools/moves.mjs). What the hands do is worked out in code (js/men.js).
- **CMU Graphics Lab Motion Capture Database** (mocap.cs.cmu.edu; as BVH by B. Hahne), free for all uses, only the data itself may not be resold: how the body moves while sweeping (143_28), tossing (124_12) and heaving (15_12), repacked by tools/acts.mjs. The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.

## Sounds

All sounds are recordings released under CC0 (free for any use, no credit required). `tools/sounds.json` names the file behind every take.

- **free-sfx-library** (github.com/Robj1925/free-sfx-library), which collects CC0 packs: "100 CC0 SFX", "100 CC0 SFX 2", "100 CC0 wood and metal SFX", "75 CC0 breaking, falling, hit SFX", "80 CC0 RPG SFX" and "40 CC0 water, splash, slime SFX" by rubberduck; "Retail Therapy", "Toolbox Rummaging", "Smol Mechanisms", "Fans and Drones" and small packs (Chairmat, Small Can, Organic Wooshes, Electromagnetic Sounds) by Ben Burnes and NazdyNate; ambience made for Red Eclipse; soundkit.
- **game-sound-effects** (npm): CC0 sounds by Kenney, from OpenGameArt and from Freesound.
- **SFX Kit** by Wyzowl (npm @fastmotion/sfx), CC0.
- **MechaGame** (github.com/Llayon/MechaGame, industrial-v1): CC0 Freesound recordings of hydraulics, debris and a step on metal.

## Voices

- The facility manager and the supervisor are nobody's real voices: both were made up and spoken by **Qwen3-TTS** (Alibaba, Apache License 2.0). The words were written for this game.

## Music and programmes

- "Please Hold" and "Unpaid Overtime" were written for this game; "Prelude for a Hole" is J. S. Bach's Prelude in C (BWV 846), in the public domain. All three are made from notes by `tools/songs.py` and played with the instruments of **FluidR3 GM** (c) 2000-2002, 2008 Frank Wen, MIT License.
- The three channels on the screens are drawn in code (`js/tv.js`).
- Songs and films added later (`assets/music.json`, `assets/tv.json`): this repository and the game's link are public, so only what may be shared freely belongs here. Note the source and licence of each one in this list.
