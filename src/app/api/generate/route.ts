import { generateGuide, resolveQuery, type AgentEvent } from "@/lib/agent";
import { getGuide, hit, saveGuide } from "@/lib/store";

export const maxDuration = 300;

const PER_IP_PER_HOUR = Number(process.env.RATE_LIMIT_PER_HOUR || 6);
const DAILY_CAP = Number(process.env.MAX_DAILY_GENERATIONS || 60);

export async function POST(req: Request) {
  const { query, force } = (await req.json().catch(() => ({}))) as { query?: string; force?: boolean };
  const q = (query ?? "").trim().slice(0, 120);
  if (q.length < 2) return Response.json({ error: "Enter an app name or website." }, { status: 400 });

  const r = resolveQuery(q);
  const existing = await getGuide(r.slug);
  const enc = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const send = (e: AgentEvent) => controller.enqueue(enc.encode(`data: ${JSON.stringify(e)}\n\n`));
      const ping = setInterval(() => controller.enqueue(enc.encode(`: ping\n\n`)), 15000);
      try {
        if (existing && (!force || existing.meta.origin === "curated")) {
          send({ type: "status", message: `A ${existing.meta.origin === "curated" ? "verified" : "saved"} guide for ${existing.name} already exists. Opening it.` });
          send({ type: "done", slug: existing.slug });
          return;
        }
        if (!process.env.ANTHROPIC_API_KEY) {
          send({ type: "error", message: "Live generation isn't configured on this deployment (missing ANTHROPIC_API_KEY). Verified guides still work." });
          return;
        }
        const ip = (req.headers.get("x-forwarded-for") ?? "anon").split(",")[0].trim();
        const [ipCount, dayCount] = await Promise.all([hit(`ip:${ip}`, 3600), hit(`day:${new Date().toISOString().slice(0, 10)}`, 86400)]);
        if (ipCount > PER_IP_PER_HOUR || dayCount > DAILY_CAP) {
          send({ type: "error", message: "Generation limit reached for now (this demo runs on a personal API key). Try again later, or browse the existing guides." });
          return;
        }
        send({ type: "status", message: "Agent started: researching official docs, probing real endpoints, then writing and auditing the guide (usually 1–3 min)." });
        const guide = await generateGuide(q, send);
        await saveGuide(guide);
        send({ type: "done", slug: guide.slug });
      } catch (e) {
        const msg = (e as Error).message || "Agent failed";
        send({ type: "error", message: /credit balance|billing|overloaded|rate_limit/i.test(msg) ? "Live generation is temporarily unavailable (model API quota). Verified guides still work. Try again later." : msg });
      } finally {
        clearInterval(ping);
        controller.close();
      }
    },
  });
  return new Response(stream, { headers: { "content-type": "text/event-stream", "cache-control": "no-cache, no-transform", connection: "keep-alive" } });
}
