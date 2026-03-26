import { env } from "../config/env.js";
import { analyzeLead } from "./leadClassifier.js";
import { saveLead } from "./leadRepository.js";
import { notifyOwner } from "./notifier.js";
import { logger } from "../lib/logger.js";
import type { LeadPayload } from "../types/lead.js";

async function classifyWithAI(text: string) {
  if (!env.openAiApiKey) {
    return { score: 100, shouldNotify: true, reason: "AI не подключен — тестовый режим", suggestedReply: "" };
  }
  return analyzeLead(text);
}

export async function processMessage(payload: LeadPayload): Promise<void> {
  const analysis = await classifyWithAI(payload.text);

  if (env.databaseUrl) {
    await saveLead(payload, analysis);
  }

  if (!analysis.shouldNotify || analysis.score < env.minLeadScore) {
    return;
  }

  await notifyOwner(payload, analysis);
  logger.info({ score: analysis.score, chat: payload.sourceChat }, "lead_sent");
}
