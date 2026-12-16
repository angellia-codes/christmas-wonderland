// Server only: REDIS_URL is a non-public env var, so this never works in the browser.
import { createClient } from "redis";

const url = process.env.REDIS_URL;

export const redisConfigured = Boolean(url);

const connect = () =>
  createClient({ url })
    .on("error", (e) => console.error("[redis]", e))
    .connect();

// One connection per server instance, reused across requests (and across dev hot reloads).
const g = globalThis as unknown as { cwRedis?: ReturnType<typeof connect> };

function client() {
  if (!url) throw new Error("Redis is not configured (REDIS_URL).");
  const pending = (g.cwRedis ??= connect().catch((e) => {
    g.cwRedis = undefined; // Let the next request retry the connection.
    throw e;
  }));
  return pending;
}

/** Run Redis commands, pipelined in one round trip. Returns each command's result, in order. */
export async function redis(...commands: string[][]): Promise<unknown[]> {
  const c = await client();
  return Promise.all(commands.map((args) => c.sendCommand(args)));
}

/** UTC day key, e.g. 2026-12-16. */
export const today = () => new Date().toISOString().slice(0, 10);
