import { kv } from "@vercel/kv";

const hasKV = Boolean(process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN);

// In-memory fallback for local dev or if KV is not configured.
// NOTE: This will NOT persist across serverless invocations on Vercel.
const mem = globalThis.__ADAM_ANGLER_MEM__ || { catches: [] };
globalThis.__ADAM_ANGLER_MEM__ = mem;

const KEY = "adamangler:catches";

export async function listCatches() {
  if (hasKV) {
    const items = (await kv.get(KEY)) || [];
    return Array.isArray(items) ? items : [];
  }
  return mem.catches;
}

export async function addCatch(item) {
  const id = item.id || crypto.randomUUID();
  const saved = { ...item, id };
  if (hasKV) {
    const items = (await listCatches()) || [];
    const next = [saved, ...items];
    await kv.set(KEY, next);
  } else {
    mem.catches = [saved, ...mem.catches];
  }
  return saved;
}

export async function deleteCatch(id) {
  if (hasKV) {
    const items = await listCatches();
    const next = items.filter((c) => c.id !== id);
    await kv.set(KEY, next);
    return true;
  }
  mem.catches = mem.catches.filter((c) => c.id !== id);
  return true;
}
