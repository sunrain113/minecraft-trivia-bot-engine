/* @ts-self-types="./strataScorer.d.ts" */
/**
 * Deterministic PRNG + Minecraft Strata Rarity Scorer
 * Used in Minellion Games (https://minelliongames.com/)
 */

/**
 * Create a deterministic Mulberry32 PRNG function from a 32-bit integer seed.
 *
 * @param {number} seed - Integer seed.
 * @returns {() => number} Uniform [0, 1) generator.
 */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Compute an unsigned 32-bit FNV-1a hash of a string.
 *
 * @param {string} str - Input string.
 * @returns {number} Unsigned 32-bit hash integer.
 */
export function hashString(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Convert an entity's baseline rarity rating (1..100) into an estimated pick %.
 * Lower pick % = deeper, rarer answer.
 *
 * @param {number} rarity - Entity rarity score between 1 and 100.
 * @returns {number} Estimated pick percentage.
 */
export function calcPickPct(rarity) {
  const r = Math.max(1, Math.min(100, Number(rarity) || 50));
  if (r >= 90) return Math.max(0.2, +((100 - r) * 0.1).toFixed(1));
  if (r >= 75) return +(1.2 + (89 - r) * 0.27).toFixed(1);
  if (r >= 52) return +(5.2 + (74 - r) * 0.3).toFixed(1);
  if (r >= 30) return +(12.2 + (51 - r) * 0.6).toFixed(1);
  return +(25.5 + (29 - r) * 1.4).toFixed(1);
}

/**
 * Map pick percentage to excavation depth in blocks (0..30) and strata tier.
 *
 * @param {number} pickPct - Pick percentage.
 * @returns {{blocks: number, tier: string}}
 */
export function scorePickPct(pickPct) {
  const p = Math.max(0.1, Number(pickPct) || 50);
  if (p <= 1.5) return { blocks: Math.min(30, Math.round(26 + (1.5 - p) * 2.8)), tier: "One in a Minellion" };
  if (p <= 6.0) return { blocks: Math.round(20 + ((6.0 - p) / 4.5) * 5), tier: "Bedrock Rare" };
  if (p <= 15.0) return { blocks: Math.round(13 + ((15.0 - p) / 9.0) * 6), tier: "Deepslate" };
  if (p <= 30.0) return { blocks: Math.round(7 + ((30.0 - p) / 15.0) * 5), tier: "Cave" };
  return { blocks: Math.max(2, Math.round(6 - Math.min(4, (p - 30) / 15))), tier: "Common" };
}

/**
 * Convert cumulative excavation blocks (0..210) into Minecraft Y-level (Y+64 -> Y-64)
 * and Pickaxe Rank.
 *
 * @param {number} totalBlocks - Cumulative excavation blocks across rounds.
 * @returns {{totalBlocks: number, yLevel: number, reachedBedrock: boolean, rank: string}}
 */
export function evaluateRun(totalBlocks) {
  const blocks = Math.max(0, Math.round(totalBlocks));
  const yLevel = Math.max(-64, 64 - blocks);
  let rank = "Wooden Pickaxe";
  if (blocks >= 165) rank = "Netherite Pickaxe";
  else if (blocks >= 135) rank = "Diamond Pickaxe";
  else if (blocks >= 100) rank = "Iron Pickaxe";
  else if (blocks >= 60) rank = "Stone Pickaxe";
  return { totalBlocks: blocks, yLevel, reachedBedrock: yLevel <= -64, rank };
}
