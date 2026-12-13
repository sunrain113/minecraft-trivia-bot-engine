import test from "node:test";
import assert from "node:assert/strict";
import {
  BOT_PERSONAS,
  buildTypingPreviews,
  calcPickPct,
  createResolver,
  evaluateRun,
  isCleanNickname,
  mulberry32,
  sanitizePublicInput,
  scorePickPct,
  simulateBotTurn,
  validatePublicText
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

test("multi-candidate collision guard holds prompt mismatch until matching entity resolves", () => {
  const entities = [
    { k: "bone-block", n: "Bone Block", c: "blocks", r: 54, t: ["block"] },
    { k: "nether-fossil", n: "Nether Fossil", c: "structures", r: 84, t: ["structure"] },
    { k: "warped-nylium", n: "Warped Nylium", c: "blocks", r: 66, t: ["block", "nether"] }
  ];
  const aliases = {
    fossil: ["bone-block", "nether-fossil"],
    fossils: ["bone-block", "nether-fossil"],
    nylium: ["warped-nylium"]
  };

  const resolve = createResolver(entities, aliases);
  const structurePrompt = { id: "str-overworld", allOf: ["structure"] };
  const blockPrompt = { id: "blk-all", allOf: ["block"] };
  const mobPrompt = { id: "mob-all", allOf: ["mob"] };

  // When asked for a Structure, "fossil" skips Bone Block mismatch and resolves Nether Fossil.
  const hitStructure = resolve("fossil", structurePrompt);
  assert.equal(hitStructure.status, "exact");
  assert.equal(hitStructure.entity.k, "nether-fossil");

  // Plural "fossils" still resolves Bone Block for a Block prompt.
  const hitBlock = resolve("fossils", blockPrompt);
  assert.equal(hitBlock.status, "exact");
  assert.equal(hitBlock.entity.k, "bone-block");

  // Unrelated prompt still surfaces mismatch cleanly.
  const missMob = resolve("nylium", mobPrompt);
  assert.equal(missMob.status, "mismatch");
  assert.equal(missMob.entity.k, "warped-nylium");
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

test("public nickname validator blocks URLs, leetspeak slurs, and spoofs without Minecraft false positives", () => {
  const safeMinecraftHandles = [
    "Warden",
    "Wither",
    "Nether",
    "Fossil",
    "Blaze",
    "Creeper",
    "Shulker",
    "Enderman",
    "RedstoneBot",
    "Nylium",
    "ClassyMiner",
    "Compass",
    "GrassBlock",
    "ScunthorpeFan"
  ];

  for (const handle of safeMinecraftHandles) {
    assert.equal(validatePublicText(handle), "", `False positive on safe handle: ${handle}`);
    assert.equal(isCleanNickname(handle), true);
  }

  // Zero-width characters are stripped cleanly
  assert.equal(sanitizePublicInput("War\u200Bden"), "Warden");

  // Links, handles, masked profanity, and leetspeak are rejected
  assert.notEqual(validatePublicText("play.spam.gg"), "");
  assert.notEqual(validatePublicText("https://bad.example"), "");
  assert.notEqual(validatePublicText("f*ck_u"), "");
  assert.notEqual(validatePublicText("sh1t_miner"), "");
  assert.notEqual(validatePublicText("a"), "");
  assert.notEqual(validatePublicText("X".repeat(25)), "");
});

test("deep freeze entities and shorthand aliases resolve cleanly across blocks, mobs, and items", () => {
  const entities = [
    { k: "chiseled-soulshale", n: "Chiseled Soulshale", c: "blocks", r: 96, t: ["block", "rare-block", "modern-blk"] },
    { k: "music-disc-flurry", n: "Music Disc Flurry", c: "items", r: 93, t: ["item", "disc", "modern-item"] },
    { k: "frostbite", n: "Frostbite", c: "mobs", r: 91, t: ["mob", "hostile", "cold-mob", "modern-mob"] },
    { k: "brittle-ice", n: "Brittle Ice", c: "blocks", r: 91, t: ["block", "silk-touch-blk", "modern-blk"] }
  ];
  const aliases = {
    soulshale: "chiseled-soulshale",
    flurry: "music-disc-flurry",
    "frostbite zombie": "frostbite",
    "frozen zombie": "frostbite"
  };

  const resolve = createResolver(entities, aliases);
  const blockPrompt = { id: "blk-modern", allOf: ["block", "modern-blk"] };
  const mobPrompt = { id: "mob-cold", allOf: ["mob", "cold-mob"] };
  const itemPrompt = { id: "itm-disc", allOf: ["item", "disc"] };

  assert.equal(resolve("chiseled soulshale", blockPrompt).entity.k, "chiseled-soulshale");
  assert.equal(resolve("soulshale", blockPrompt).entity.k, "chiseled-soulshale");
  assert.equal(resolve("flurry", itemPrompt).entity.k, "music-disc-flurry");
  assert.equal(resolve("frostbite", mobPrompt).entity.k, "frostbite");
  assert.equal(resolve("frozen zombie", mobPrompt).entity.k, "frostbite");
  assert.equal(resolve("brittle ice", blockPrompt).entity.k, "brittle-ice");
  assert.equal(resolve("flurry", blockPrompt).status, "mismatch");
});
