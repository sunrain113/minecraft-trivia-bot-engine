import { BOT_PERSONAS, simulateBotTurn, mulberry32 } from "../src/index.js";

const SAMPLE_PROMPTS = [
  { id: "blk-modern", cat: "blocks", q: "Name a Minecraft block added in updates 1.19–1.21" },
  { id: "itm-unstackable", cat: "items", q: "Name a Minecraft item that cannot stack" },
  { id: "mob-hostile", cat: "mobs", q: "Name a hostile Minecraft mob" },
  { id: "bio-rare", cat: "biomes", q: "Name a rare Minecraft biome" },
  { id: "enc-treasure", cat: "enchantments", q: "Name a Treasure Enchantment" },
  { id: "str-guarded", cat: "structures", q: "Name a guarded Minecraft structure" }
];

const SAMPLE_POOL = [
  { k: "sculk", n: "Sculk", r: 42 },
  { k: "mud", n: "Mud", r: 34 },
  { k: "cherry-planks", n: "Cherry Planks", r: 36 },
  { k: "decorated-pot", n: "Decorated Pot", r: 59 },
  { k: "sculk-shrieker", n: "Sculk Shrieker", r: 62 },
  { k: "crafter", n: "Crafter", r: 68 },
  { k: "copper-bulb", n: "Copper Bulb", r: 75 },
  { k: "chiseled-tuff", n: "Chiseled Tuff", r: 81 },
  { k: "heavy-core", n: "Heavy Core", r: 85 },
  { k: "eyeblossom", n: "Eyeblossom", r: 86 },
  { k: "calibrated-sculk-sensor", n: "Calibrated Sculk Sensor", r: 91 },
  { k: "waxed-copper-bulb", n: "Waxed Copper Bulb", r: 93 }
];

const rng = mulberry32(20261129);
const ROUNDS = 500;

console.log("=== Creeper Party Zero-LLM AI Persona Benchmark (500 turns each) ===\n");
console.log("Persona       | Archetype              | Pass % | Clutch % | Avg Time | Avg Rarity");
console.log("--------------|------------------------|--------|----------|----------|-----------");

for (const persona of BOT_PERSONAS) {
  let passes = 0;
  let clutches = 0;
  let timeSum = 0;
  let raritySum = 0;

  for (let i = 0; i < ROUNDS; i++) {
    const prompt = SAMPLE_PROMPTS[i % SAMPLE_PROMPTS.length];
    const fuseMs = Math.max(6500, 15000 - (i % 10) * 800);
    const hearts = i % 3 === 0 ? 1 : 2;
    const res = simulateBotTurn({
      persona,
      prompt,
      availableEntities: SAMPLE_POOL,
      fuseMs,
      hearts,
      round: (i % 12) + 1,
      rng
    });
    if (res.outcome === "pass") {
      passes++;
      if (res.recovered) clutches++;
      timeSum += res.totalMs;
      raritySum += res.entity.r;
    }
  }

  const passPct = ((passes / ROUNDS) * 100).toFixed(1).padStart(5) + "%";
  const clutchPct = ((clutches / Math.max(1, passes)) * 100).toFixed(1).padStart(7) + "%";
  const avgMs = Math.round(timeSum / Math.max(1, passes)).toString().padStart(6) + "ms";
  const avgR = (raritySum / Math.max(1, passes)).toFixed(1).padStart(9);
  console.log(
    `${persona.name.padEnd(13)} | ${persona.archetype.padEnd(22)} | ${passPct} | ${clutchPct} | ${avgMs} | ${avgR}`
  );
}
