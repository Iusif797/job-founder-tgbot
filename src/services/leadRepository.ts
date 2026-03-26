import { getPrisma } from "../db/prisma.js";
import type { LeadAnalysis, LeadPayload } from "../types/lead.js";

export async function saveLead(payload: LeadPayload, analysis: LeadAnalysis): Promise<void> {
  const db = getPrisma();
  if (!db) return;

  await db.lead.upsert({
    where: {
      sourceChat_sourceMessageId: {
        sourceChat: payload.sourceChat,
        sourceMessageId: payload.sourceMessageId
      }
    },
    update: {
      sourcePermalink: payload.sourcePermalink,
      author: payload.author,
      text: payload.text,
      score: analysis.score,
      shouldNotify: analysis.shouldNotify,
      reason: analysis.reason,
      suggestedReply: analysis.suggestedReply
    },
    create: {
      sourceChat: payload.sourceChat,
      sourceMessageId: payload.sourceMessageId,
      sourcePermalink: payload.sourcePermalink,
      author: payload.author,
      text: payload.text,
      score: analysis.score,
      shouldNotify: analysis.shouldNotify,
      reason: analysis.reason,
      suggestedReply: analysis.suggestedReply
    }
  });
}
