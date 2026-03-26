import { env } from "../config/env.js";

let client: import("@prisma/client").PrismaClient | null = null;

export function getPrisma() {
  if (!env.databaseUrl) return null;

  if (!client) {
    const { PrismaClient } = require("@prisma/client");
    client = new PrismaClient() as import("@prisma/client").PrismaClient;
  }

  return client;
}
