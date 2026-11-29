import test from "node:test";
import assert from "node:assert/strict";
import {
  BOT_PERSONAS,
  buildTypingPreviews,
  calcPickPct,
  createResolver,
  evaluateRun,
  mulberry32,
  scorePickPct,
  simulateBotTurn
} from "../src/index.js";

test("strata scoring rewards rarer picks with deeper excavation toward Y-64 Bedrock", () => {
  const common = scorePickPct(calcPickPct(8));
  const rare = scorePickPct(calcPickPct(94));
  assert.equal(common.tier, "Common");
  assert.equal(rare.tier, "One in a Minellion");
  assert.ok(rare.blocks > common.blocks);

  const run = evaluateRun(168);
  assert.equal(run.yLevel, -64);
  assert.equal(run.reachedBedrock, true);
  assert.equal(run.rank, "Netherite Pickaxe");
});

test("two-pass resolver handles collision-safe armor trim aliases and typo recovery", () => {
  const entities = [
    { k: "vex", n: "Vex", c: "mobs", r: 62, t: ["mob", "hostile"] },
    { k: "vex-armor-trim", n: "Vex Armor Trim", c: "items", r: 88, t: ["item", "trim"] },
    { k: "sentry-armor-trim", n: "Sentry Armor Trim", c: "items", r: 48, t: ["item", "trim"] },
    { k: "sculk-shrieker", n: "Sculk Shrieker", c: "blocks", r: 62, t: ["block", "modern-blk"] }
  ];
  const aliases = {
    sentry: "sentry-armor-trim",
    "vex trim": "vex-armor-trim"
  };

  const resolve = createResolver(entities, aliases);
  const trimPrompt = { id: "itm-trim", allOf: ["item", "trim"] };
  const mobPrompt = { id: "mob-hostile", allOf: ["mob", "hostile"] };
  const modernBlockPrompt = { id: "blk-modern", allOf: ["block", "modern-blk"] };

  assert.equal(resolve("sentry", trimPrompt).entity.k, "sentry-armor-trim");
  assert.equal(resolve("vex trim", trimPrompt).entity.k, "vex-armor-trim");
  assert.equal(resolve("vex", mobPrompt).entity.k, "vex");
  assert.equal(resolve("vex", trimPrompt).status, "mismatch");
  assert.equal(resolve("sculk shreiker", modernBlockPrompt).status, "fuzzy");
  assert.equal(resolve("sculk shreiker", modernBlockPrompt).entity.k, "sculk-shrieker");
});

test("zero-LLM party bot personas produce valid turns and 2-stage typing previews", () => {
  const rng = mulberry32(42);
  const pool = [
    { k: "sculk", n: "Sculk", r: 42 },
    { k: "crafter", n: "Crafter", r: 68 },
    { k: "heavy-core", n: "Heavy Core", r: 85 },
    { k: "calibrated-sculk-sensor", n: "Calibrated Sculk Sensor", r: 91 }
  ];
  const prompt = { id: "blk-modern", cat: "blocks" };

  for (const persona of BOT_PERSONAS) {
    const turn = simulateBotTurn({ persona, prompt, availableEntities: pool, fuseMs: 15000, hearts: 2, round: 1, rng });
    assert.ok(["pass", "boom"].includes(turn.outcome));
    assert.ok(typeof turn.quip === "string" && turn.quip.length > 0);
    if (turn.outcome === "pass") {
      assert.ok(turn.totalMs < 15000);
      assert.ok(turn.previews.length >= 2);
    }
  }

  const previews = buildTypingPreviews("Soul Campfire");
  assert.deepEqual(previews, ["Soul ...", "Soul Campf...", "Soul Campfire"]);
});
