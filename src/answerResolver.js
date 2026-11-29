/**
 * Two-Pass Alias + Typo Answer Resolver for Minecraft 1.21+ Trivia
 * Powering Minellion Games (https://minelliongames.com/)
 */

export function normalizeQuery(raw) {
  return String(raw || "")
    .toLowerCase()
    .replace(/['"`]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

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

export function queryVariants(raw) {
  const base = normalizeQuery(raw);
  if (!base) return [];
  const out = [base];
  const stripped = base.replace(/^(the|a|an)\s+/, "").trim();
  if (stripped && stripped !== base) out.push(stripped);
  const extra = [];
  for (const v of out) {
    if (v.length > 4 && v.endsWith("es")) extra.push(v.slice(0, -2));
    if (v.length > 3 && v.endsWith("s")) extra.push(v.slice(0, -1));
  }
  return [...new Set(out.concat(extra))];
}

export function matchesPrompt(entity, prompt) {
  const tags = entity.t || [];
  if (prompt.allOf && !prompt.allOf.every((tag) => tags.includes(tag))) return false;
  if (prompt.anyOf && prompt.anyOf.length && !prompt.anyOf.some((tag) => tags.includes(tag))) return false;
  return true;
}

export function createResolver(entities, aliases = {}) {
  const byKey = new Map();
  const byNorm = new Map();
  const indexed = entities.map((e) => {
    const _n = normalizeQuery(e.n);
    const copy = { ...e, _n };
    byKey.set(e.k, copy);
    byNorm.set(_n, copy);
    byNorm.set(normalizeQuery(e.k), copy);
    return copy;
  });

  const normAliases = new Map();
  for (const [aliasKey, targetKey] of Object.entries(aliases)) {
    const target = byKey.get(targetKey);
    if (target) normAliases.set(normalizeQuery(aliasKey), target);
  }

  return function resolveAnswer(raw, prompt) {
    const vars = queryVariants(raw);
    if (!vars.length) return { status: "empty", entity: null };

    let mismatchCandidate = null;
    for (const qv of vars) {
      const cand = normAliases.get(qv) || byNorm.get(qv) || byKey.get(qv);
      if (cand) {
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
