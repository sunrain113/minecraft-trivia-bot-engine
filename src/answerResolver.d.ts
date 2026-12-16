export interface TriviaEntity {
  k: string;
  n: string;
  r?: number;
  t?: string[];
  [key: string]: unknown;
}

export interface TriviaPrompt {
  cat?: string;
  allOf?: string[];
  anyOf?: string[];
}

export interface ResolveResult {
  status: "exact" | "fuzzy" | "mismatch" | "unknown" | "empty";
  distance?: number;
  entity: TriviaEntity | null;
}

export function normalizeQuery(raw: string): string;
export function levenshtein(a: string, b: string): number;
export function queryVariants(raw: string): string[];
export function matchesPrompt(entity: TriviaEntity, prompt: TriviaPrompt): boolean;
export function createResolver(
  entities: TriviaEntity[],
  aliases?: Record<string, string | string[]>,
): (raw: string, prompt?: TriviaPrompt) => ResolveResult;
