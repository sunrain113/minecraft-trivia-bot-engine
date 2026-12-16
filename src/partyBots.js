/* @ts-self-types="./partyBots.d.ts" */
/**
 * Zero-LLM Multiplayer Trivia Bot Persona Engine
 * Powering Creeper Party AI Ring on https://minelliongames.com/creeper-party
 *
 * Designed to feel unmistakably human without WebSockets or LLM API calls:
 * - 5 distinct Minecraft-archetype personas with category specialties & weak spots
 * - Dynamic fuse-panic adrenaline (faster typing & riskier picks as the timer shrinks)
 * - Low-heart clutch XP hunting (seeks high-rarity answers when down to 1 heart)
 * - 35% second-wind recovery on late panic stumbles
 * - 2-stage live typing preview generator ("typing: Soul..." -> "Soul Campfire")
 */

/** @type {Array<object>} */
export const BOT_PERSONAS = [
  {
    name: "RedstoneBot",
    archetype: "Methodical Engineer",
    strongCats: ["blocks", "items"],
    weakCats: ["biomes"],
    thinkBaseMs: 1450,
    wpm: 58,
    rarityBias: 0.62,
    baseSkill: 0.89,
    panicResistance: 0.78,
    quips: {
      pass: ["Clean circuit.", "Zero tick delay.", "Clock synced."],
      deep: ["Calibrated signal.", "Comparator locked."],
      clutch: ["Repeater saved it!", "Fuse nearly shorted!"],
      boom: ["Short-circuited...", "Redstone dust washed out."]
    }
  },
  {
    name: "WardenAI",
    archetype: "Deep Dark Lore Hunter",
    strongCats: ["mobs", "structures"],
    weakCats: ["enchantments"],
    thinkBaseMs: 1750,
    wpm: 50,
    rarityBias: 0.82,
    baseSkill: 0.91,
    panicResistance: 0.72,
    quips: {
      pass: ["Heard that coming.", "Echoes never lie."],
      deep: ["Straight from Y-52.", "Ancient City classic."],
      clutch: ["Sniffed it out last second.", "Sculk sensed it."],
      boom: ["Lost the scent...", "Darkness closed in."]
    }
  },
  {
    name: "BlazeCore",
    archetype: "Speedrunner",
    strongCats: ["items", "mobs"],
    weakCats: ["blocks"],
    thinkBaseMs: 920,
    wpm: 72,
    rarityBias: 0.44,
    baseSkill: 0.85,
    panicResistance: 0.65,
    quips: {
      pass: ["Sub-2 split!", "Fast pass, catch!"],
      deep: ["PB pace right there.", "Nether tech pays off."],
      clutch: ["Clutch water bucket!", "Beat the fuse!"],
      boom: ["Bad RNG seed...", "Clipped the lava."]
    }
  },
  {
    name: "EndermanAI",
    archetype: "Cryptic Wildcard",
    strongCats: ["biomes", "enchantments"],
    weakCats: ["structures"],
    thinkBaseMs: 1620,
    wpm: 54,
    rarityBias: 0.76,
    baseSkill: 0.87,
    panicResistance: 0.74,
    quips: {
      pass: ["Teleported past it.", "Don't look directly."],
      deep: ["Pulled from End Barrens.", "Void-tier pick."],
      clutch: ["Warped out just in time.", "Blinked before boom."],
      boom: ["Rained on my fuse...", "Pearl missed."]
    }
  },
  {
    name: "GolemBot",
    archetype: "Steady Tank",
    strongCats: ["blocks", "structures"],
    weakCats: ["enchantments"],
    thinkBaseMs: 1320,
    wpm: 46,
    rarityBias: 0.38,
    baseSkill: 0.88,
    panicResistance: 0.86,
    quips: {
      pass: ["Holding the village.", "Solid iron."],
      deep: ["Unexpectedly heavy.", "Forged deep."],
      clutch: ["Stood my ground.", "Still standing."],
      boom: ["Iron cracked...", "Need an ingot."]
    }
  }
];

function pickRandom(list, rng) {
  return list[Math.floor(rng() * list.length)];
}

/**
 * Generate a 2-stage live typing preview string from the chosen answer.
 *
 * @param {string} answerName - Final chosen entity display name.
 * @returns {string[]}
 */
export function buildTypingPreviews(answerName) {
  const clean = String(answerName || "").trim();
  if (clean.length <= 4) return [clean.slice(0, 2) + "...", clean];
  const cut1 = Math.max(3, Math.min(clean.length - 2, Math.floor(clean.length * 0.42)));
  const cut2 = Math.max(cut1 + 1, Math.min(clean.length - 1, Math.floor(clean.length * 0.78)));
  return [clean.slice(0, cut1) + "...", clean.slice(0, cut2) + "...", clean];
}

/**
 * Decide a single bot turn given the prompt, remaining valid entities, fuse length, and bot state.
 *
 * @param {object} options - Bot turn input parameters.
 * @returns {{outcome: string, reason?: string, recovered?: boolean, clutchMode?: boolean, entity: object | null, thinkMs: number, totalMs: number, previews: string[], quip: string}}
 */
export function simulateBotTurn({
  persona,
  prompt,
  availableEntities,
  fuseMs = 15000,
  hearts = 2,
  round = 1,
  rng = Math.random
}) {
  const cat = prompt.cat || "general";
  const isStrong = persona.strongCats.includes(cat);
  const isWeak = persona.weakCats.includes(cat);
  const panicFactor = Math.max(0, Math.min(1, (14000 - fuseMs) / 9000));
  const clutchMode = hearts <= 1;

  // Effective success probability balances category affinity, round fatigue, and fuse panic.
  let passChance = persona.baseSkill;
  if (isStrong) passChance += 0.06;
  if (isWeak) passChance -= 0.09;
  passChance -= Math.min(0.18, (round - 1) * 0.012);
  passChance -= panicFactor * (1 - persona.panicResistance) * 0.22;
  if (clutchMode) passChance += 0.03; // adrenaline focus on last heart
  passChance = Math.max(0.18, Math.min(0.96, passChance));

  if (!availableEntities.length) {
    return {
      outcome: "boom",
      reason: "pool_exhausted",
      entity: null,
      thinkMs: fuseMs,
      totalMs: fuseMs,
      previews: [],
      quip: pickRandom(persona.quips.boom, rng)
    };
  }

  let succeeded = rng() < passChance;
  let recovered = false;

  // 35% second-wind panic recovery so bots occasionally clutch on the brink of detonation.
  if (!succeeded && rng() < 0.35) {
    succeeded = true;
    recovered = true;
  }

  // Choose answer rarity band based on persona preference + clutch XP hunt.
  const sorted = [...availableEntities].sort((a, b) => (a.r || 50) - (b.r || 50));
  let targetNorm = persona.rarityBias + (isStrong ? 0.14 : 0) - (isWeak ? 0.18 : 0);
  if (clutchMode) targetNorm += 0.15; // hunt high-rarity XP when on 1 heart
  if (recovered) targetNorm -= 0.25; // grab any safe familiar answer during panic recovery
  targetNorm = Math.max(0.05, Math.min(0.98, targetNorm + (rng() - 0.5) * 0.28));

  const chosen = sorted[Math.min(sorted.length - 1, Math.floor(targetNorm * sorted.length))];

  // Timing model: adrenaline speeds up typing as the fuse shrinks.
  const speedBoost = 1 - panicFactor * 0.32;
  const thinkMs = Math.round(persona.thinkBaseMs * speedBoost * (0.78 + rng() * 0.44));
  const charsPerSec = (persona.wpm * 5) / 60;
  const typeMs = Math.round((chosen.n.length / Math.max(2.5, charsPerSec)) * 1000 * speedBoost);
  const recoveryDelayMs = recovered ? Math.round(fuseMs * (0.28 + rng() * 0.18)) : 0;
  let totalMs = thinkMs + typeMs + recoveryDelayMs;

  if (!succeeded || totalMs >= fuseMs - 250) {
    return {
      outcome: "boom",
      reason: succeeded ? "fuse_expired" : "blanked",
      entity: null,
      thinkMs: Math.min(thinkMs, fuseMs),
      totalMs: fuseMs,
      previews: chosen ? [chosen.n.slice(0, 3) + "..."] : [],
      quip: pickRandom(persona.quips.boom, rng)
    };
  }

  const quipPool = recovered
    ? persona.quips.clutch
    : (chosen.r || 50) >= 75
      ? persona.quips.deep
      : persona.quips.pass;

  return {
    outcome: "pass",
    recovered,
    clutchMode,
    entity: chosen,
    thinkMs,
    totalMs,
    previews: buildTypingPreviews(chosen.n),
    quip: pickRandom(quipPool, rng)
  };
}
