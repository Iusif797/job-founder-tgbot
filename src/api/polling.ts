import { env } from "../config/env.js";
import { processMessage } from "../services/leadProcessor.js";
import { logger } from "../lib/logger.js";
import type { TelegramUpdate, TelegramMessage } from "../types/telegram.js";
import { handleOwnerCommand } from "../services/botCommands.js";
import { isScannerEnabled } from "../services/scannerState.js";

const API = `https://api.telegram.org/bot${env.botToken}`;

async function callTelegram<T>(method: string, body?: Record<string, unknown>): Promise<T> {
  const response = await fetch(`${API}/${method}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: body ? JSON.stringify(body) : undefined
  });

  const data = (await response.json()) as { ok: boolean; result: T };
  if (!data.ok) throw new Error(`Telegram API error: ${method}`);
  return data.result;
}

function extractPayload(msg: TelegramMessage) {
  if (!msg.text || msg.text.length < 10) return null;

  const chatId = String(msg.chat.id);
  const chatName = msg.chat.title ?? msg.chat.username ?? chatId;
  const author = msg.from?.username
    ? `@${msg.from.username}`
    : [msg.from?.first_name, msg.from?.last_name].filter(Boolean).join(" ") || undefined;

  return {
    sourceChat: chatName,
    sourceMessageId: `${chatId}:${msg.message_id}`,
    author,
    text: msg.text
  };
}

export async function startPolling(): Promise<void> {
  await callTelegram("deleteWebhook");
  logger.info("Polling started");

  let offset = 0;

  while (true) {
    try {
      const updates = await callTelegram<TelegramUpdate[]>("getUpdates", {
        offset,
        timeout: 30,
        allowed_updates: ["message", "channel_post"]
      });

      for (const update of updates) {
        offset = update.update_id + 1;
        const msg = update.message ?? update.channel_post;
        if (!msg) continue;

        const handledCommand = await handleOwnerCommand(msg, async (chatId, text) => {
          await callTelegram("sendMessage", {
            chat_id: chatId,
            text
          });
        });
        if (handledCommand) {
          continue;
        }

        if (!isScannerEnabled()) {
          continue;
        }

        const payload = extractPayload(msg);
        if (!payload) continue;

        processMessage(payload).catch((error) => {
          logger.error({ error, chat: msg.chat.id }, "process_failed");
        });
      }
    } catch (error) {
      logger.error({ error }, "polling_error");
      await new Promise((resolve) => setTimeout(resolve, 3000));
    }
  }
}
