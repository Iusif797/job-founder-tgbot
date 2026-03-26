import type { FastifyInstance } from "fastify";
import { env } from "../config/env.js";
import { processMessage } from "../services/leadProcessor.js";
import { logger } from "../lib/logger.js";
import type { TelegramUpdate, TelegramMessage } from "../types/telegram.js";
import { handleOwnerCommand } from "../services/botCommands.js";
import { isScannerEnabled } from "../services/scannerState.js";

const API = `https://api.telegram.org/bot${env.botToken}`;

async function sendMessage(chatId: number, text: string): Promise<void> {
  await fetch(`${API}/sendMessage`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text })
  });
}

function extractPayload(msg: TelegramMessage) {
  if (!msg.text || msg.text.length < 15) return null;

  const chatId = String(msg.chat.id);
  const chatName = msg.chat.title ?? msg.chat.username ?? chatId;
  const authorParts = [msg.from?.first_name, msg.from?.last_name].filter(Boolean);
  const author = msg.from?.username
    ? `@${msg.from.username}`
    : authorParts.join(" ") || undefined;

  return {
    sourceChat: chatName,
    sourceMessageId: `${chatId}:${msg.message_id}`,
    author,
    text: msg.text
  };
}

export function registerWebhook(app: FastifyInstance): void {
  const path = env.webhookSecret ? `/webhook/${env.webhookSecret}` : "/webhook";

  app.post(path, async (request, reply) => {
    const update = request.body as TelegramUpdate;
    const msg = update.message ?? update.channel_post;

    if (!msg) {
      return reply.send({ ok: true });
    }

    const handledCommand = await handleOwnerCommand(msg, sendMessage);
    if (handledCommand) {
      return reply.send({ ok: true });
    }

    if (!isScannerEnabled()) {
      return reply.send({ ok: true });
    }

    const payload = extractPayload(msg);
    if (!payload) {
      return reply.send({ ok: true });
    }

    processMessage(payload).catch((error) => {
      logger.error({ error, chatId: msg.chat.id }, "process_failed");
    });

    return reply.send({ ok: true });
  });
}
