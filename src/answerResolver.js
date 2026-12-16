/* @ts-self-types="./answerResolver.d.ts" */
/**
 * Two-Pass Multi-Candidate Collision-Safe Answer Resolver for Minecraft 1.21+ Trivia
 * Powering Minellion Games (https://minelliongames.com/)
 */

/**
 * Normalize a raw player query into lowercase alphanumeric tokens.
 *
 * @param {string} raw - Raw answer string.
 * @returns {string}
 */
export function normalizeQuery(raw) {
  return String(raw || "")
    .toLowerCase()
    .replace(/['"`]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/**
 * Compute bounded Levenshtein edit distance between two strings.
 *
 * @param {string} a - First string.
 * @param {string} b - Second string.
 * @returns {number}
 */
export function levenshtein(a, b) {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > 3) return 99;
  const m = a.length;
  const n = b.length;
  const dp = new Array(n + 1);
  for (let j = 0; j <= n; j++) dp[j] = j;
  for (let i = 1; i <= m; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const tmp = dp[j];
      dp[j] = a[i - 1] === b[j - 1] ? prev : 1 + Math.min(prev, dp[j], dp[j - 1]);
      prev = tmp;
    }
  }
  return dp[n];
}

/**
 * Generate normalized plural/singular/article query variants for an answer string.
 *
 * @param {string} raw - Raw player answer.
 * @returns {string[]}
 */
export function queryVariants(raw) {
  const base = normalizeQuery(raw);
  if (!base) return [];
  const out = [base];
  const stripped = base.replace(/^(the|a|an)\s+/, "").trim();
  if (stripped && stripped !== base) out.push(stripped);
  const extra = [];
  for (const v of out) {
    if (v === "endermen") extra.push("enderman");
    if (v === "wolves") extra.push("wolf");
    if (v.length > 4 && v.endsWith("ies")) extra.push(v.slice(0, -3) + "y");
    if (v.length > 4 && v.endsWith("es")) extra.push(v.slice(0, -2));
    if (v.length > 3 && v.endsWith("s")) extra.push(v.slice(0, -1));
  }
  return [...new Set(out.concat(extra))];
}

/**
 * Check whether an entity's tags satisfy a prompt's allOf/anyOf constraints.
 *
 * @param {{t?: string[]}} entity - Candidate entity.
 * @param {{allOf?: string[], anyOf?: string[]}} prompt - Prompt tag rules.
 * @returns {boolean}
 */
export function matchesPrompt(entity, prompt) {
  const tags = entity.t || [];
  if (prompt.allOf && !prompt.allOf.every((tag) => tags.includes(tag))) return false;
  if (prompt.anyOf && prompt.anyOf.length && !prompt.anyOf.some((tag) => tags.includes(tag))) return false;
  return true;
}

function pushBucket(map, key, entity) {
  if (!key) return;
  let arr = map.get(key);
  if (!arr) {
    arr = [];
    map.set(key, arr);
  }
  if (!arr.includes(entity)) arr.push(entity);
}

/**
 * Build a multi-candidate resolver.
 * When multiple entities share a shorthand alias or normalized name across categories
 * (for example, "fossil" referring to both a Structure and a Block), holding a non-matching
 * candidate as `mismatchCandidate` instead of aborting allows valid prompt candidates to win.
 *
 * @param {Array<{k: string, n: string, r?: number, t?: string[]}>} entities - Entity catalog.
 * @param {Record<string, string | string[]>} [aliases={}] - Optional shorthand alias map.
 * @returns {(raw: string, prompt?: object) => {status: string, distance?: number, entity: object | null}}
 */
export function createResolver(entities, aliases = {}) {
  const byKey = new Map();
  const byNorm = new Map();
  const indexed = entities.map((e) => {
    const _n = normalizeQuery(e.n);
    const copy = { ...e, _n };
    byKey.set(e.k, copy);
    pushBucket(byNorm, _n, copy);
    pushBucket(byNorm, normalizeQuery(e.k), copy);
    return copy;
  });

  const normAliases = new Map();
  for (const [aliasKey, targets] of Object.entries(aliases)) {
    const normAlias = normalizeQuery(aliasKey);
    const keyList = Array.isArray(targets) ? targets : [targets];
    for (const targetKey of keyList) {
      const target = byKey.get(targetKey);
      if (target) pushBucket(normAliases, normAlias, target);
    }
  }

  return function resolveAnswer(raw, prompt = {}) {
    const vars = queryVariants(raw);
    if (!vars.length) return { status: "empty", entity: null };

    let mismatchCandidate = null;
    for (const qv of vars) {
      const keyHit = byKey.get(qv);
      const candidates = [
        ...(byNorm.get(qv) || []),
        ...(normAliases.get(qv) || []),
        ...(keyHit ? [keyHit] : [])
      ];
      for (const cand of candidates) {
        if (matchesPrompt(cand, prompt)) return { status: "exact", entity: cand };
        if (!mismatchCandidate) mismatchCandidate = cand;
      }
    }

    const valid = indexed.filter((e) => matchesPrompt(e, prompt));
    for (const qv of vars) {
      const maxDist = qv.length >= 9 ? 2 : 1;
      let best = null;
      let bestDist = 99;
      for (const candidate of valid) {
        const d = levenshtein(qv, candidate._n);
        if (d <= maxDist && d < bestDist) {
          bestDist = d;
          best = candidate;
        }
      }
      if (best) return { status: "fuzzy", distance: bestDist, entity: best };
    }

    if (mismatchCandidate) return { status: "mismatch", entity: mismatchCandidate };
    return { status: "unknown", entity: null };
  };
}
