import "dotenv/config";

const required = ["BOT_TOKEN", "OWNER_CHAT_ID"] as const;

for (const key of required) {
  if (!process.env[key]) {
    throw new Error(`Missing env: ${key}`);
  }
}

export const env = {
  nodeEnv: process.env.NODE_ENV ?? "development",
  port: Number(process.env.PORT ?? 10000),
  databaseUrl: process.env.DATABASE_URL ?? "",
  botToken: process.env.BOT_TOKEN!,
  ownerChatId: process.env.OWNER_CHAT_ID!,
  openAiApiKey: process.env.OPENAI_API_KEY ?? "",
  openAiModel: process.env.OPENAI_MODEL ?? "gpt-4.1-mini",
  webhookSecret: process.env.WEBHOOK_SECRET ?? "",
  minLeadScore: Number(process.env.MIN_LEAD_SCORE ?? 60)
};
