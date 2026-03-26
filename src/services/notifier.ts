import { env } from "../config/env.js";
import type { LeadAnalysis, LeadPayload } from "../types/lead.js";

function buildMessage(payload: LeadPayload, analysis: LeadAnalysis): string {
  const lines = [
    `🔥 Лид: ${analysis.score}/100`,
    `📌 Источник: ${payload.sourceChat}`,
    payload.author ? `👤 Автор: ${payload.author}` : "",
    `💡 ${analysis.reason}`,
    "",
    "📝 Текст заказа:",
    payload.text,
    "",
    analysis.suggestedReply ? `✍️ Готовый ответ:\n${analysis.suggestedReply}` : "",
    payload.sourcePermalink ? `🔗 ${payload.sourcePermalink}` : ""
  ];

  return lines.filter(Boolean).join("\n");
}

export async function notifyOwner(payload: LeadPayload, analysis: LeadAnalysis): Promise<void> {
  const text = buildMessage(payload, analysis);
  const url = `https://api.telegram.org/bot${env.botToken}/sendMessage`;

  const response = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      chat_id: env.ownerChatId,
      text,
      parse_mode: "HTML",
      disable_web_page_preview: true
    })
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Telegram API error ${response.status}: ${body}`);
  }
}
