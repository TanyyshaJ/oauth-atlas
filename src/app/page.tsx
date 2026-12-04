import Link from "next/link";
import { connection } from "next/server";
import { APPS } from "@/data/apps";
import { CURATED } from "@/data/guides";
import { listGuideSlugs, recentAgentGuides } from "@/lib/store";
import { GenerateBox, Library } from "@/components/client";
import { DifficultyDots, ManagedBadge } from "@/components/bits";
import { fmtRange } from "@/lib/markdown";

export default async function Home() {
  await connection();
  const existing = await listGuideSlugs();
  const recent = await recentAgentGuides(8);
  const featured = [...CURATED].sort((a, b) => a.difficulty.score - b.difficulty.score);

  return (
    <div>
      <section className="grid-bg border-b border-line">
        <div className="mx-auto max-w-6xl px-5 pb-14 pt-16">
          <div className="label mb-4">provider oauth apps · setup &amp; approval</div>
          <h1 className="max-w-3xl text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
            Know how long until your users can connect, <span className="text-zinc-500">and what could block you.</span>
          </h1>
          <p className="mt-5 max-w-2xl text-zinc-400">
            OAuth app setup &amp; approval guides: your effort vs the provider&apos;s wait, what blocks you, and what an agent can do for you.
          </p>
          <div className="mt-8"><GenerateBox apps={APPS} existing={existing} /></div>
          <p className="mt-3 text-xs text-muted">Any app works. If there&apos;s no guide yet, an agent writes one live (1–3 min).</p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-12">
        <div className="mb-4 flex items-baseline justify-between">
          <h2 className="text-lg font-semibold">Verified guides</h2>
          <Link href="/verification" className="text-sm text-muted hover:text-white">How we verified →</Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((g) => {
            const dev = g.stages.find((s) => s.key === "dev");
            const launch = g.stages.find((s) => s.key === "launch");
            return (
              <Link key={g.slug} href={`/apps/${g.slug}`} className="card flex flex-col gap-3 p-4 hover:border-zinc-500">
                <div className="flex items-center justify-between"><span className="font-semibold">{g.name}</span><ManagedBadge m={g.composio.managed} /></div>
                <DifficultyDots score={g.difficulty.score} label={g.difficulty.label} />
                <p className="line-clamp-2 text-sm text-zinc-400">{g.oneLiner}</p>
                <div className="mt-auto grid grid-cols-2 gap-2 border-t border-line pt-3 text-xs">
                  {dev && <div><div className="label">dev-ready</div><div className="font-mono">{fmtRange(dev.effortHours, "h")}</div></div>}
                  {launch && <div><div className="label">launch wait</div><div className="font-mono">{fmtRange(launch.waitDays, "d")}</div></div>}
                </div>
              </Link>
            );
          })}
        </div>
        {recent.length > 0 && (
          <div className="mt-6 flex flex-wrap items-center gap-2 text-sm">
            <span className="label">recently generated</span>
            {recent.map((r) => <Link key={r.slug} href={`/apps/${r.slug}`} className="chip border-violet-500/30 text-violet-300 hover:border-violet-400">{r.name}</Link>)}
          </div>
        )}
      </section>

      <section id="library" className="mx-auto max-w-6xl scroll-mt-16 px-5 pb-16">
        <h2 className="mb-1 text-lg font-semibold">The 100-app library</h2>
        <p className="mb-5 text-sm text-zinc-400">Apps with no Composio-managed OAuth come first: you can&apos;t launch without your own app. Missing guides generate on click.</p>
        <Library apps={APPS} existing={existing} />
      </section>
    </div>
  );
}
