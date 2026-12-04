import { getGuide, hit } from "@/lib/store";
import { runProbe } from "@/lib/probe";

export const maxDuration = 60;

/** Re-run a guide's endpoint checks right now. Only URLs stored in the guide are probed (no arbitrary URLs). */
export async function POST(req: Request) {
  const { slug } = (await req.json().catch(() => ({}))) as { slug?: string };
  const g = slug ? await getGuide(slug) : null;
  if (!g) return Response.json({ error: "Unknown guide" }, { status: 404 });
  const ip = (req.headers.get("x-forwarded-for") ?? "anon").split(",")[0].trim();
  if ((await hit(`recheck:${ip}`, 3600)) > 30) return Response.json({ error: "Too many re-checks, try later." }, { status: 429 });
  const probes = await Promise.all(g.liveChecks.slice(0, 6).map((c) => runProbe(c.kind, c.url)));
  return Response.json({ probes });
}
