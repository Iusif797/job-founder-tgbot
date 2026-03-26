import { env } from "../config/env.js";

if (env.nodeEnv === "production") {
  const { buildServer } = await import("./server.js");
  buildServer();
} else {
  const { startPolling } = await import("./polling.js");
  startPolling();
}
