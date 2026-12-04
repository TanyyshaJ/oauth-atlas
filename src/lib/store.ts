import { Redis } from "@upstash/redis";
import type { Guide } from "./schema";
import { CURATED } from "@/data/guides";

/**
 * Guide storage. Curated (human-verified) guides ship in the repo and always win.
 * Agent-generated guides go to Upstash Redis when configured (Vercel marketplace sets
 * KV_REST_API_URL / KV_REST_API_TOKEN or UPSTASH_REDIS_REST_URL / _TOKEN), otherwise to memory.
 */
const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
const redis = url && token ? new Redis({ url, token }) : null;

type Mem = { guides: Map<string, Guide>; counters: Map<string, { n: number; exp: number }> };
const g = globalThis as unknown as { __atlas?: Mem };
const mem: Mem = (g.__atlas ??= { guides: new Map(), counters: new Map() });

export const storageMode = redis ? "redis" : "memory";

export async function getGuide(slug: string): Promise<Guide | null> {
  const curated = CURATED.find((c) => c.slug === slug);
  if (curated) return curated;
  if (redis) return (await redis.get<Guide>(`guide:${slug}`)) ?? null;
  return mem.guides.get(slug) ?? null;
}

export async function saveGuide(guide: Guide) {
  if (CURATED.some((c) => c.slug === guide.slug)) return; // never overwrite curated
  if (redis) {
    await redis.set(`guide:${guide.slug}`, guide);
    await redis.zadd("guides:recent", { score: Date.now(), member: guide.slug });
  } else mem.guides.set(guide.slug, guide);
}

/** Slugs of every guide that exists, with origin. */
export async function listGuideSlugs(): Promise<Record<string, "curated" | "agent">> {
  const out: Record<string, "curated" | "agent"> = {};
  if (redis) {
    const slugs = await redis.zrange<string[]>("guides:recent", 0, -1);
    for (const s of slugs) out[s] = "agent";
  } else for (const s of mem.guides.keys()) out[s] = "agent";
  for (const c of CURATED) out[c.slug] = "curated";
  return out;
}

export async function recentAgentGuides(n = 12): Promise<{ slug: string; name: string; generatedAt: string }[]> {
  let slugs: string[] = [];
  if (redis) slugs = await redis.zrange<string[]>("guides:recent", 0, n - 1, { rev: true });
  else slugs = [...mem.guides.keys()].reverse().slice(0, n);
  const out = [];
  for (const s of slugs) {
    const gd = await getGuide(s);
    if (gd) out.push({ slug: s, name: gd.name, generatedAt: gd.meta.generatedAt });
  }
  return out;
}

/** Fixed-window counter used for rate limiting. Returns the count after increment. */
export async function hit(key: string, windowSec: number): Promise<number> {
  if (redis) {
    const n = await redis.incr(`rl:${key}`);
    if (n === 1) await redis.expire(`rl:${key}`, windowSec);
    return n;
  }
  const now = Date.now();
  const c = mem.counters.get(key);
  if (!c || c.exp < now) {
    mem.counters.set(key, { n: 1, exp: now + windowSec * 1000 });
    return 1;
  }
  c.n++;
  return c.n;
}
