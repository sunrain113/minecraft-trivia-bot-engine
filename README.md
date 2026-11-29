# minecraft-trivia-bot-engine

Zero-dependency vanilla ESM toolkit behind **[Minellion Games](https://minelliongames.com/)** — an independent, free, zero-login browser Minecraft 1.21+ reverse-trivia game.

This repository open-sources three lightweight client-side systems designed for instant-load browser games (zero runtime UI frameworks, zero WebSocket servers, zero LLM API latency):

1. **Zero-LLM Multiplayer Trivia Bot Persona Engine (`src/partyBots.js`)** — Powering the Solo vs. AI Ring mode on **[Creeper Party](https://minelliongames.com/creeper-party)** with 5 distinct Minecraft-archetype bots (`RedstoneBot`, `WardenAI`, `BlazeCore`, `EndermanAI`, `GolemBot`), category specialties, fuse-panic adrenaline, low-heart clutch XP hunting, 35% second-wind panic recovery, and 2-stage live typing previews (`typing: Soul...`).
2. **Two-Pass Collision-Safe Answer Resolver (`src/answerResolver.js`)** — Normalizes player shorthand, strips articles/plurals, resolves armor trim & item aliases without cross-category collisions (e.g., keeping `vex` mapped to the hostile mob while `vex trim` maps to `Vex Armor Trim`), and applies bounded Levenshtein typo recovery under a 25-second clock.
3. **Minecraft Strata Rarity Scorer (`src/strataScorer.js`)** — Maps entity pick percentages to excavation depth (`Y+64` Surface down to `Y-64` Bedrock) and 5 Pickaxe ranks, used across the Daily Dig and **[Live Global Leaderboards](https://minelliongames.com/leaderboard)**.

> **Live Demo:** Play the full 538-entity 1.21+ game free (no sign-up, desktop & mobile) at **[minelliongames.com](https://minelliongames.com/)**, battle the 5 AI bots in **[Creeper Party](https://minelliongames.com/creeper-party)**, or browse the **[Minecraft 1.21+ Rarity Guide](https://minelliongames.com/rarity-guide)**.
>
> *(Independent fan-made browser project — not affiliated with Mojang, Microsoft, or minellion.io.)*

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
npm test

# Run 500-turn Monte Carlo persona benchmark
npm run benchmark
```

### Usage Example

```js
import {
  BOT_PERSONAS,
  createResolver,
  simulateBotTurn,
  calcPickPct,
  scorePickPct
} from "./src/index.js";

// 1. Resolve a player's hurried answer with typo tolerance
const resolve = createResolver(
  [
    { k: "sculk-shrieker", n: "Sculk Shrieker", c: "blocks", r: 62, t: ["block", "modern-blk"] },
    { k: "vex-armor-trim", n: "Vex Armor Trim", c: "items", r: 88, t: ["item", "trim"] }
  ],
  { "vex trim": "vex-armor-trim" }
);

console.log(resolve("sculk shreiker", { allOf: ["block", "modern-blk"] }));
// => { status: "fuzzy", distance: 2, entity: { k: "sculk-shrieker", ... } }

// 2. Score excavation depth
console.log(scorePickPct(calcPickPct(88)));
// => { blocks: 25, tier: "Bedrock Rare" }

// 3. Simulate a WardenAI turn under a 10-second fuse
const turn = simulateBotTurn({
  persona: BOT_PERSONAS[1],
  prompt: { id: "blk-modern", cat: "blocks" },
  availableEntities: [{ k: "sculk-shrieker", n: "Sculk Shrieker", r: 62 }],
  fuseMs: 10000,
  hearts: 1
});
console.log(turn);
```

---

## Real Telemetry Lesson (`data/catalog-stats.json`)

After launching [Minellion Games](https://minelliongames.com/) and collecting the first **1,622+ real player answer submissions**, live prompt hit-rate telemetry exposed three subtle catalog blind spots that synthetic testing missed:

1. **`blk-modern` (1.19–1.21 blocks) had a `0%` hit rate on day 2**: Players naturally typed `Sculk`, `Mud`, `Cherry Planks`, `Decorated Pot`, and `Eyeblossom` — we expanded the pool from `22 → 50` blocks.
2. **`itm-unstackable` (max stack size 1) sat at `28.3%` (`13/46`)**: Players typed everyday unstackables like `Diamond Helmet`, `Boat`, `Bed`, `Minecart`, `Milk Bucket`, `Potion`, and `Enchanted Book` — we expanded the pool from `53 → 92` items.
3. **`itm-trim` missed 50% of inputs because players skip `"Armor Trim"`**: We added collision-safe aliases for all 18 Smithing Templates (`sentry`, `silence`, `flow`, `bolt`, `vex trim`, `ward trim`) while deliberately keeping bare `vex` mapped to the hostile mob and `ward` free from disc conflicts.

See [`data/catalog-stats.json`](./data/catalog-stats.json) for the full 538-entity / 100-prompt / 115-alias summary.

---

## License

MIT © 2026 [Minellion Games](https://minelliongames.com/)
