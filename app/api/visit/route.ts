import { redis, redisConfigured, today } from "@/lib/redis";

const KINDS = new Set(["visit", "name"]);

/** Count a visit or a name entry. Receives an anonymous id only; names never reach the server. */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return new Response("Bad JSON", { status: 400 });
  }
  const { id, kind } = (body ?? {}) as { id?: unknown; kind?: unknown };
  if (typeof id !== "string" || !/^[\w-]{1,64}$/.test(id) || typeof kind !== "string" || !KINDS.has(kind)) {
    return new Response("Bad request", { status: 400 });
  }
  if (!redisConfigured) return new Response(null, { status: 204 }); // Local dev without Redis: no-op.

  try {
    if (kind === "visit") {
      await redis(["INCR", "cw:visits"], ["INCR", `cw:visits:${today()}`], ["PFADD", "cw:visitors", id]);
    } else {
      await redis(["INCR", "cw:names"]);
    }
  } catch (e) {
    console.error("[visit]", e);
    return new Response(null, { status: 502 });
  }
  return new Response(null, { status: 204 });
}
