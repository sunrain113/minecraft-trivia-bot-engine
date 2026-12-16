import type { TriviaEntity, TriviaPrompt } from "./answerResolver.d.ts";

export interface BotPersona {
  name: string;
  archetype: string;
  strongCats: string[];
  weakCats: string[];
  thinkBaseMs: number;
  wpm: number;
  rarityBias: number;
  baseSkill: number;
  panicResistance: number;
  quips: {
    pass: string[];
    deep: string[];
    clutch: string[];
    boom: string[];
  };
}

export interface SimulateBotTurnOptions {
  persona: BotPersona;
  prompt: TriviaPrompt;
  availableEntities: TriviaEntity[];
  fuseMs?: number;
  hearts?: number;
  round?: number;
  rng?: () => number;
}

export interface BotTurnResult {
  outcome: "pass" | "boom";
  reason?: string;
  recovered?: boolean;
  clutchMode?: boolean;
  entity: TriviaEntity | null;
  thinkMs: number;
  totalMs: number;
  previews: string[];
  quip: string;
}

export const BOT_PERSONAS: BotPersona[];
export function buildTypingPreviews(answerName: string): string[];
export function simulateBotTurn(opts: SimulateBotTurnOptions): BotTurnResult;
