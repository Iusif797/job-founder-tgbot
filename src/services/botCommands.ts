import { env } from "../config/env.js";
import { isScannerEnabled, setScannerEnabled } from "./scannerState.js";
import type { TelegramMessage } from "../types/telegram.js";

type SendMessage = (chatId: number, text: string) => Promise<void>;

function getHelpText(): string {
  const status = isScannerEnabled() ? "включен" : "выключен";
  return [
    `Статус сканера: ${status}`,
    "",
    "Команды:",
    "/scan_on — включить сканер",
    "/scan_off — выключить сканер",
    "/scan_status — проверить статус"
  ].join("\n");
}

function isOwnerPrivateMessage(msg: TelegramMessage): boolean {
  return msg.chat.type === "private" && String(msg.from?.id ?? "") === env.ownerChatId;
}

export async function handleOwnerCommand(msg: TelegramMessage, sendMessage: SendMessage): Promise<boolean> {
  if (!isOwnerPrivateMessage(msg) || !msg.text) {
    return false;
  }

  const command = msg.text.trim().toLowerCase();
  if (command === "/start" || command === "/help") {
    await sendMessage(msg.chat.id, getHelpText());
    return true;
  }

  if (command === "/scan_on") {
    setScannerEnabled(true);
    await sendMessage(msg.chat.id, getHelpText());
    return true;
  }

  if (command === "/scan_off") {
    setScannerEnabled(false);
    await sendMessage(msg.chat.id, getHelpText());
    return true;
  }

  if (command === "/scan_status") {
    await sendMessage(msg.chat.id, getHelpText());
    return true;
  }

  return false;
}
