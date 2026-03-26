import Fastify from "fastify";
import { env } from "../config/env.js";
import { registerWebhook } from "./webhook.js";
import { registerRoutes } from "./routes.js";

export function buildServer() {
  const app = Fastify({ logger: true });

  registerRoutes(app);
  registerWebhook(app);

  void app.listen({ port: env.port, host: "0.0.0.0" });
  return app;
}
