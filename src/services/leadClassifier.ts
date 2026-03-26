import OpenAI from "openai";
import { env } from "../config/env.js";
import type { LeadAnalysis } from "../types/lead.js";

const openai = new OpenAI({ apiKey: env.openAiApiKey });

const SYSTEM_PROMPT = [
  "You are a freelance lead classifier for a web/mobile developer.",
  "Analyze Telegram messages and determine if they contain a real order/request.",
  "A good lead: someone looking for a website, landing page, web app, mobile app, Telegram bot, or design.",
  "Return ONLY valid JSON with keys:",
  '  score (number 0-100),',
  '  shouldNotify (boolean),',
  '  reason (string, brief in Russian),',
  '  suggestedReply (string, friendly pitch in Russian, 2-3 sentences).',
  "If no real order intent, set shouldNotify=false and score<40."
].join("\n");

function fallback(): LeadAnalysis {
  return { score: 0, shouldNotify: false, reason: "Parse error", suggestedReply: "" };
}

export async function analyzeLead(text: string): Promise<LeadAnalysis> {
  const response = await openai.chat.completions.create({
    model: env.openAiModel,
    temperature: 0.3,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: text }
    ]
  });

  const raw = response.choices[0]?.message?.content?.trim() ?? "";
  if (!raw) return fallback();

  try {
    const cleaned = raw.replace(/```json\n?/g, "").replace(/```/g, "").trim();
    const parsed = JSON.parse(cleaned) as LeadAnalysis;
    return {
      score: Math.max(0, Math.min(100, Number(parsed.score ?? 0))),
      shouldNotify: Boolean(parsed.shouldNotify),
      reason: String(parsed.reason ?? ""),
      suggestedReply: String(parsed.suggestedReply ?? "")
    };
  } catch {
    return fallback();
  }
}
