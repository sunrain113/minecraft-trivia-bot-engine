# minecraft-trivia-bot-engine (`v1.2.0`)

> **[📘 Read the Docs](https://minecraft-trivia-bot-engine.readthedocs.io/en/latest/)** · **[🏛️ Zenodo DOI `10.5281/zenodo.25320161`](https://zenodo.org/records/25320161)** · **[🗄️ Internet Archive](https://archive.org/details/minecraft-trivia-bot-engine-v1.2.1)** · **[📑 Figshare DOI `10.6084/m9.figshare.35358772`](https://figshare.com/articles/code/minecraft-trivia-bot-engine_v1_2_1_Zero-LLM_Finite-State_Trivia_Bot_Scheduler_and_Collision-Safe_Multi-Candidate_Entity_Matcher/35358772)** · **[📦 JSR Package](https://jsr.io/@sunrain113/minecraft-trivia-bot-engine)** · **[🤗 Hugging Face Space](https://huggingface.co/spaces/jacksong113/minecraft-trivia-bot-sandbox)** · **[🧊 Neocities Mirror](https://jacksong113.neocities.org/minellion)** · **[🏔️ Codeberg Pages](https://jacksong.codeberg.page/minecraft-trivia-bot-engine/)** · **[🧰 SourceForge](https://sourceforge.net/projects/minecraft-trivia-bot-engine/)** · **[🌐 GitHub Pages Sandbox](https://sunrain113.github.io/minecraft-trivia-bot-engine/)** · **[🎮 Play Minellion Games](https://minelliongames.com/)** · **[🗂️ Carrd](https://jacksong113.carrd.co/)** · **[🔗 Beacons](https://beacons.ai/jacksong113)** <!-- TIER2_TOP_BAR -->

Zero-dependency vanilla ESM toolkit behind **[Minellion Games](https://minelliongames.com/)** — an independent, free, zero-login browser Minecraft Java 26.4 / Bedrock 26.70 reverse-trivia game spanning **848 curated entities**, **114 prompts**, and **309 aliases**.

This repository open-sources four lightweight client-side systems designed for instant-load browser games (zero runtime UI frameworks, zero WebSocket servers, zero LLM API latency):

1. **Zero-LLM Multiplayer Trivia Bot Persona Engine (`src/partyBots.js`)** — Powering the Solo vs. AI Ring mode on **[Creeper Party](https://minelliongames.com/creeper-party)** with 5 distinct Minecraft-archetype bots (`RedstoneBot`, `WardenAI`, `BlazeCore`, `EndermanAI`, `GolemBot`), category specialties, fuse-panic adrenaline, low-heart clutch XP hunting, 35% second-wind panic recovery, and 2-stage live typing previews (`typing: Soul...`).
2. **Multi-Candidate Collision-Safe Answer Resolver (`src/answerResolver.js`)** — Upgraded in `v1.1.0` to index candidate buckets per alias/normalized name, holding non-matching prompt candidates (`mismatchCandidate`) instead of aborting early so ambiguous shorthand like `fossil` cleanly resolves `Nether Fossil` for structure prompts and `Bone Block` for block prompts, alongside bounded Levenshtein typo recovery.
3. **Zero-False-Positive Leaderboard Nickname Guard (`src/nickValidator.js`)** — Added in `v1.1.0` to protect **[Live Global Leaderboards](https://minelliongames.com/leaderboard)** against URL spam, zero-width character spoofing, and leetspeak profanity while staying 100% false-positive-free for real Minecraft handles (`Warden`, `Wither`, `Nether`, `Fossil`, `Blaze`, `Creeper`, `Shulker`, `Enderman`).
4. **Minecraft Strata Rarity Scorer (`src/strataScorer.js`)** — Maps entity pick percentages to excavation depth (`Y+64` Surface down to `Y-64` Bedrock) and 5 Pickaxe ranks, used across the Daily Dig and **[Unlimited Practice](https://minelliongames.com/unlimited)**.

> **Live Game, Interactive Sandbox & Companion Builds:**
> - Play the full **848-entity** game free (no sign-up, desktop & mobile): **[minelliongames.com](https://minelliongames.com/)**
> - Try the static browser sandbox (`docs/index.html`): **[sunrain113.github.io/minecraft-trivia-bot-engine](https://sunrain113.github.io/minecraft-trivia-bot-engine/)**
> - Battle the 5 AI bots: **[Creeper Party](https://minelliongames.com/creeper-party)** · Endless drills: **[Minellion Unlimited](https://minelliongames.com/unlimited)**
> - Strategy & comparison guides: **[Minecraft Krillion](https://minelliongames.com/minecraft-krillion)** · **[Rarity Guide](https://minelliongames.com/rarity-guide)** · **[Today's Answers](https://minelliongames.com/minellion-answers)** · **[How to Play](https://minelliongames.com/how-to-play-minellion)** · **[Games Like Minellion](https://minelliongames.com/games-like-minellion)**
> - Zero-iframe Chromebook & quiet-classroom entry: **[Minellion Unblocked](https://minelliongames.com/unblocked)**
> - Standalone portals & devlogs: **[itch.io](https://sunrain113.itch.io/minellion-games)** ([v34 Deep Freeze Devlog](https://sunrain113.itch.io/minellion-games/devlog/1858148/v34-update-minecraft-deep-freeze-java-264-bedrock-2670-entities-848-entity-lexicon-minecraft-krillion-sleeper-picks)) · **[Game Jolt](https://gamejolt.com/games/minellion-games/1125209)** · **[iDev.Games](https://idev.games/game/minellion-games)**
> - Micro-demos & technical write-ups: **[CodePen](https://codepen.io/Jack-Song/pen/emWoqQV)** · **[JSFiddle](https://jsfiddle.net/rub4zpks/1/)** · **[GitHub Gist](https://gist.github.com/sunrain113/a1d49103b50431dd4a5789dba636d072)** · **[DEV.to](https://dev.to/jack_song_638b02c614b3d97/packaging-an-848-entity-minecraft-reverse-trivia-game-into-40-187-kb-zero-api-html5-bundles-257f)** · **[Hashnode](https://minigamedaily.hashnode.dev/packaging-an-848-entity-minecraft-reverse-trivia-game-into-40-187-kb-zero-api-html5-bundles)**
>
> *(Independent fan-made browser project — not affiliated with Mojang AB, Microsoft, or minellion.io.)*

---

## What's New in `v1.2.0`

- **Deep Freeze 848-Entity & 309-Alias Lexicon (`data/catalog-stats.json`, `test/engine.test.mjs`):** Synced catalog totals to **848 entities** (`109` mobs, `323` blocks, `282` items, `134` world entries across **114 prompts** and **309 aliases**) and added Deep Freeze unit tests covering `Chiseled Soulshale`, `Music Disc Flurry`, `Frostbite`, and `Brittle Ice`.
- **Expanded Static Sandbox (`docs/index.html`):** Added Deep Freeze test entities/aliases and expanded direct documentation links covering all core play modes and guides.

## Highlights from `v1.1.0`

- **Multi-candidate resolver bucket fix (`src/answerResolver.js`):** When scaling from 538 to **829 entities**, multiple valid entries began sharing shorthand aliases or plural forms across categories. `createResolver` now stores candidate arrays per normalized form/alias and defers returning `status: "mismatch"` until every exact/alias candidate has been checked against `matchesPrompt(cand, prompt)`.
- **Family-friendly public nickname validator (`src/nickValidator.js`):** Strips zero-width/control characters, blocks URLs/handles and obfuscated profanity, and includes unit tests verifying zero false positives across Minecraft mob/biome/block names.
- **Static interactive sandbox (`docs/index.html`):** Client-side playground for testing collision-safe answers, bot fuse timing, and nickname checks in any modern browser.

---

## Why Zero-LLM Game AI for Browser Trivia?

When we upgraded our hot-potato multiplayer mode ([Creeper Party](https://minelliongames.com/creeper-party)) to support instant solo play against an AI ring, calling an external LLM API per turn created three dealbreakers for a 10–15 second fuse game:
- **Latency spikes:** 1.5–4s API round trips break tight bomb-fuse animations on mobile networks.
- **Hallucinated entities:** General LLMs invent non-existent Minecraft blocks or ignore tag constraints.
- **Cost & rate limits:** Free, account-less browser games shouldn't stall behind API quotas.

Instead, we built a deterministic-friendly local persona engine driven directly by our structured JSON catalog:

| Bot Persona | Archetype | Strong Categories | Weak Categories | Thinking Pace | Rarity Bias |
| :--- | :--- | :--- | :--- | :---: | :---: |
| **`RedstoneBot`** | Methodical Engineer | Blocks, Items | Biomes | Steady (58 WPM) | Medium-High (`0.62`) |
| **`WardenAI`** | Deep Dark Lore Hunter | Mobs, Structures | Enchantments | Deliberate (50 WPM) | Very Deep (`0.82`) |
| **`BlazeCore`** | Speedrunner | Items, Mobs | Blocks | Fast (72 WPM) | Pragmatic (`0.44`) |
| **`EndermanAI`** | Cryptic Wildcard | Biomes, Enchantments | Structures | Unpredictable (54 WPM) | Deep (`0.76`) |
| **`GolemBot`** | Steady Tank | Blocks, Structures | Enchantments | Tanky (46 WPM) | Safe (`0.38`) |

Each turn dynamically combines:
- **Category affinity** (`+6%` on specialty prompts, `-9%` on weak spots)
- **Fuse-panic adrenaline** (short fuses speed up bot typing by up to 32% while slightly increasing fumble risk)
- **Low-heart clutch mode** (bots on 1 heart lean into rarer picks for higher XP)
- **35% second-wind recovery** (occasional dramatic last-second clutches with a safe fallback answer and custom reactive quip)
- **2-stage typing previews** (`"Soul ..."` → `"Soul Campf..."` → `"Soul Campfire"`) so the ring feels alive.

---

## Quick Start

Requires **Node.js 18+** (zero `npm install` dependencies):

```bash
git clone https://github.com/sunrain113/minecraft-trivia-bot-engine.git
cd minecraft-trivia-bot-engine

# Run unit tests

> **[📘 Read the Docs](https://minecraft-trivia-bot-engine.readthedocs.io/en/latest/)** · **[🏛️ Zenodo DOI `10.5281/zenodo.25320161`](https://zenodo.org/records/25320161)** · **[🗄️ Internet Archive](https://archive.org/details/minecraft-trivia-bot-engine-v1.2.1)** · **[📑 Figshare DOI `10.6084/m9.figshare.35358772`](https://figshare.com/articles/code/minecraft-trivia-bot-engine_v1_2_1_Zero-LLM_Finite-State_Trivia_Bot_Scheduler_and_Collision-Safe_Multi-Candidate_Entity_Matcher/35358772)** · **[📦 JSR Package](https://jsr.io/@sunrain113/minecraft-trivia-bot-engine)** · **[🤗 Hugging Face Space](https://huggingface.co/spaces/jacksong113/minecraft-trivia-bot-sandbox)** · **[🧊 Neocities Mirror](https://jacksong113.neocities.org/minellion)** · **[🏔️ Codeberg Pages](https://jacksong.codeberg.page/minecraft-trivia-bot-engine/)** · **[🧰 SourceForge](https://sourceforge.net/projects/minecraft-trivia-bot-engine/)** · **[🌐 GitHub Pages Sandbox](https://sunrain113.github.io/minecraft-trivia-bot-engine/)** · **[🎮 Play Minellion Games](https://minelliongames.com/)** · **[🗂️ Carrd](https://jacksong113.carrd.co/)** · **[🔗 Beacons](https://beacons.ai/jacksong113)** <!-- TIER2_TOP_BAR -->
npm test

# Run 500-turn Monte Carlo persona benchmark

> **[📘 Read the Docs](https://minecraft-trivia-bot-engine.readthedocs.io/en/latest/)** · **[🏛️ Zenodo DOI `10.5281/zenodo.25320161`](https://zenodo.org/records/25320161)** · **[🗄️ Internet Archive](https://archive.org/details/minecraft-trivia-bot-engine-v1.2.1)** · **[📑 Figshare DOI `10.6084/m9.figshare.35358772`](https://figshare.com/articles/code/minecraft-trivia-bot-engine_v1_2_1_Zero-LLM_Finite-State_Trivia_Bot_Scheduler_and_Collision-Safe_Multi-Candidate_Entity_Matcher/35358772)** · **[📦 JSR Package](https://jsr.io/@sunrain113/minecraft-trivia-bot-engine)** · **[🤗 Hugging Face Space](https://huggingface.co/spaces/jacksong113/minecraft-trivia-bot-sandbox)** · **[🧊 Neocities Mirror](https://jacksong113.neocities.org/minellion)** · **[🏔️ Codeberg Pages](https://jacksong.codeberg.page/minecraft-trivia-bot-engine/)** · **[🧰 SourceForge](https://sourceforge.net/projects/minecraft-trivia-bot-engine/)** · **[🌐 GitHub Pages Sandbox](https://sunrain113.github.io/minecraft-trivia-bot-engine/)** · **[🎮 Play Minellion Games](https://minelliongames.com/)** · **[🗂️ Carrd](https://jacksong113.carrd.co/)** · **[🔗 Beacons](https://beacons.ai/jacksong113)** <!-- TIER2_TOP_BAR -->
npm run benchmark
```

### Usage Example

```js
import {
  BOT_PERSONAS,
  createResolver,
  simulateBotTurn,
  calcPickPct,
  scorePickPct,
  validatePublicText
} from "./src/index.js";

// 1. Resolve a player's hurried answer with multi-candidate collision safety
const resolve = createResolver(
  [
    { k: "bone-block", n: "Bone Block", c: "blocks", r: 54, t: ["block"] },
    { k: "nether-fossil", n: "Nether Fossil", c: "structures", r: 84, t: ["structure"] },
    { k: "vex-armor-trim", n: "Vex Armor Trim", c: "items", r: 88, t: ["item", "trim"] }
  ],
  {
    fossil: ["bone-block", "nether-fossil"],
    "vex trim": "vex-armor-trim"
  }
);

console.log(resolve("fossil", { allOf: ["structure"] }));
// => { status: "exact", entity: { k: "nether-fossil", ... } }

// 2. Validate leaderboard nicknames without Minecraft false positives
console.log(validatePublicText("Warden")); // => ""
console.log(validatePublicText("play.spam.gg")); // => "Error: Links and domain names..."

// 3. Score excavation depth & simulate a WardenAI turn
console.log(scorePickPct(calcPickPct(88)));
console.log(
  simulateBotTurn({
    persona: BOT_PERSONAS[1],
    prompt: { id: "blk-modern", cat: "blocks" },
    availableEntities: [{ k: "sculk-shrieker", n: "Sculk Shrieker", r: 62 }],
    fuseMs: 10000,
    hearts: 1
  })
);
```

---

## Real Telemetry Lesson (`data/catalog-stats.json`)

After launching [Minellion Games](https://minelliongames.com/) and collecting the first **1,622+ real player answer submissions**, live prompt hit-rate telemetry exposed three subtle catalog blind spots that synthetic testing missed (since expanded to **848 entities** across **114 prompts** and **309 aliases** in the live game):

1. **`blk-modern` (1.19–1.21 blocks) had a `0%` hit rate on day 2**: Players naturally typed `Sculk`, `Mud`, `Cherry Planks`, `Decorated Pot`, and `Eyeblossom` — we expanded the pool from `22 → 50` blocks.
2. **`itm-unstackable` (max stack size 1) sat at `28.3%` (`13/46`)**: Players typed everyday unstackables like `Diamond Helmet`, `Boat`, `Bed`, `Minecart`, `Milk Bucket`, `Potion`, and `Enchanted Book` — we expanded the pool from `53 → 92` items.
3. **`itm-trim` missed 50% of inputs because players skip `"Armor Trim"`**: We added collision-safe aliases for all 18 Smithing Templates (`sentry`, `silence`, `flow`, `bolt`, `vex trim`, `ward trim`) while deliberately keeping bare `vex` mapped to the hostile mob and `ward` free from disc conflicts.

See [`data/catalog-stats.json`](https://github.com/sunrain113/minecraft-trivia-bot-engine/blob/main/data/catalog-stats.json) for the baseline dataset summary.

---

<!-- TIER2_MIRRORS_START -->
## Documentation, Permanent DOI & Interactive Mirrors

- **Technical Documentation (Read the Docs):** [minecraft-trivia-bot-engine.readthedocs.io/en/latest/](https://minecraft-trivia-bot-engine.readthedocs.io/en/latest/)
- **Citable Software Archive (CERN Zenodo):** [Record `25320161` — DOI `10.5281/zenodo.25320161`](https://zenodo.org/records/25320161)
- **Internet Archive Release Snapshot (1.2.1):** [archive.org/details/minecraft-trivia-bot-engine-v1.2.1](https://archive.org/details/minecraft-trivia-bot-engine-v1.2.1)
- **Citable Code Archive (Figshare):** [Record `35358772` — DOI `10.6084/m9.figshare.35358772`](https://figshare.com/articles/code/minecraft-trivia-bot-engine_v1_2_1_Zero-LLM_Finite-State_Trivia_Bot_Scheduler_and_Collision-Safe_Multi-Candidate_Entity_Matcher/35358772)
- **JSR Registry (`@sunrain113/minecraft-trivia-bot-engine`):** [jsr.io/@sunrain113/minecraft-trivia-bot-engine](https://jsr.io/@sunrain113/minecraft-trivia-bot-engine)
- **Hugging Face Static Space (5-Bot & 848-Entity Solver):** [huggingface.co/spaces/jacksong113/minecraft-trivia-bot-sandbox](https://huggingface.co/spaces/jacksong113/minecraft-trivia-bot-sandbox) ([Direct Static App](https://jacksong113-minecraft-trivia-bot-sandbox.static.hf.space/index.html))
- **Neocities Static Mirror:** [jacksong113.neocities.org/minellion](https://jacksong113.neocities.org/minellion)
- **GitHub Pages Interactive Resolver & Bot Playground:** [sunrain113.github.io/minecraft-trivia-bot-engine/](https://sunrain113.github.io/minecraft-trivia-bot-engine/)
- **Codeberg Mirror & Codeberg Pages:** [Codeberg Repository](https://codeberg.org/jacksong/minecraft-trivia-bot-engine) · [Codeberg Pages Static Sandbox](https://jacksong.codeberg.page/minecraft-trivia-bot-engine/)
- **Open-Source Index & Architecture Log:** [SourceForge](https://sourceforge.net/projects/minecraft-trivia-bot-engine/) · [Black Duck Open Hub](https://openhub.net/p/minecraft-trivia-bot-engine) · [Hackaday.io Zero-LLM State-Machine Project](https://hackaday.io/project/207807-zero-llm-state-machine-bot-engine-for-trivia)
- **Runnable Micro-Demos & Standalone Builds:** [GitHub Gist](https://gist.github.com/sunrain113/a1d49103b50431dd4a5789dba636d072) · [CodePen](https://codepen.io/Jack-Song/pen/emWoqQV) · [JSFiddle](https://jsfiddle.net/rub4zpks/1/) · [itch.io](https://sunrain113.itch.io/minellion-games) · [Game Jolt](https://gamejolt.com/games/minellion-games/1125209) · [iDev.Games](https://idev.games/game/minellion-games)
- **Project Hubs:** [Carrd Portfolio](https://jacksong113.carrd.co/) · [Beacons Hub](https://beacons.ai/jacksong113)

*Disclosure: Minellion Games is an independent fan project, not affiliated with minellion.io, HydroMC, Mojang, or Microsoft.*

### Citation (BibTeX)

``bibtex
@software{song_2026_minecraft_trivia_bot_engine,
  author       = {Song, Jack},
  title        = {Zero-LLM Trivia Bot Engine & Multi-Candidate Entity Resolver (Vanilla JS)},
  year         = 2026,
  publisher    = {Zenodo},
  version      = {v1.2.1},
  doi          = {10.5281/zenodo.25320161},
  url          = {https://zenodo.org/records/25320161}
}
``
<!-- TIER2_MIRRORS_END -->

## License

MIT © 2026 [Minellion Games](https://minelliongames.com/)
