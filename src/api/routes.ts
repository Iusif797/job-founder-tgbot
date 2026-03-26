import type { FastifyInstance } from "fastify";
import { getPrisma } from "../db/prisma.js";

export function registerRoutes(app: FastifyInstance): void {
  app.get("/health", async () => ({ ok: true }));

  app.get("/leads", async () => {
    const db = getPrisma();
    if (!db) return { leads: [], message: "Database not connected" };

    const leads = await db.lead.findMany({
      orderBy: { createdAt: "desc" },
      take: 50
    });
    return { leads };
  });
}
