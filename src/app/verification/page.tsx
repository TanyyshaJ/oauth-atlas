import Link from "next/link";
import { CURATED } from "@/data/guides";

export const metadata = { title: "Verification log · OAuth Atlas" };

export default function Verification() {
  const all = CURATED.flatMap((g) => [...g.stages.flatMap((s) => s.steps.map((x) => x.evidence)), ...g.requirements.map((r) => r.evidence), ...g.blockers.map((b) => b.evidence)]);
  const c = (l: string) => all.filter((e) => e.level === l).length;
  const tot = (k: "confirmed" | "corrected" | "unverified") => CURATED.reduce((n, g) => n + (g.meta.verification?.[k].length ?? 0), 0);
  return (
    <div className="mx-auto max-w-5xl px-5 py-12">
      <h1 className="text-3xl font-semibold tracking-tight">What we checked</h1>
      <p className="mt-2 text-zinc-400">Each curated guide, claim by claim, against the provider&apos;s own docs.</p>

      <div className="mt-6 grid gap-3 sm:grid-cols-4">
        {[["claims", all.length, ""], ["tested / sourced", `${c("tested")} / ${c("sourced")}`, "text-emerald-300"], ["inferred / unverified", `${c("inferred")} / ${c("unverified")}`, "text-amber-300"], ["corrections", tot("corrected"), "text-violet-300"]].map(([k, v, cl]) => (
          <div key={k as string} className="card p-4"><div className="label">{k}</div><div className={`mt-1 font-mono text-2xl ${cl}`}>{v}</div></div>
        ))}
      </div>

      <div className="card mt-6 p-5 text-sm text-zinc-300">
        <div className="label mb-2">method</div>
        <ol className="list-decimal space-y-1 pl-5">
          <li>Draft from provider docs + Composio&apos;s toolkit pages.</li>
          <li>Re-open every cited page; check each number, limit and field.</li>
          <li>Can&apos;t confirm it → label it inferred/unverified, don&apos;t delete it.</li>
          <li>Attach endpoint checks anyone can re-run (guide → Evidence).</li>
        </ol>
        <p className="mt-2 text-muted">Not done: creating apps or submitting reviews. That needs the developer&apos;s own identity.</p>
      </div>

      <div className="card mt-6 p-5">
        <div className="label mb-2 text-amber-300">biggest corrections</div>
        <ul className="space-y-1 text-sm text-zinc-300">
          <li><b>Xero:</b> &quot;25 connections until certified&quot; is outdated. Free tier is now 5 (since Mar 2026).</li>
          <li><b>X:</b> the $200/mo tier is gone. Pay-per-use credits only.</li>
          <li><b>Slack:</b> Easy → Hard. Unlisted apps get 1 req/min on message history.</li>
          <li><b>Composio:</b> its docs show two different callback URLs (v3 vs v3.1).</li>
          <li><b>Our own probe:</b> it marked GitHub/Notion as &quot;rejecting unregistered apps&quot; just because the client_id appeared in a redirect URL. Caught by reading raw results; fixed.</li>
        </ul>
      </div>

      <div className="mt-6 space-y-3">
        {CURATED.map((g) => g.meta.verification && (
          <details key={g.slug} className="card group p-5">
            <summary className="flex cursor-pointer list-none flex-wrap items-center gap-3">
              <span className="text-zinc-500 transition group-open:rotate-90">▸</span>
              <span className="text-lg font-semibold">{g.name}</span>
              <span className="chip border-emerald-500/30 text-emerald-300">{g.meta.verification.confirmed.length} confirmed</span>
              <span className="chip border-amber-500/30 text-amber-300">{g.meta.verification.corrected.length} corrected</span>
              <span className="chip border-rose-500/30 text-rose-300">{g.meta.verification.unverified.length} unverified</span>
              <Link href={`/apps/${g.slug}`} className="ml-auto text-sm text-muted hover:text-white">guide →</Link>
            </summary>
            <div className="mt-4 grid gap-4 md:grid-cols-3">
              {([["confirmed", "text-emerald-300"], ["corrected", "text-amber-300"], ["unverified", "text-rose-300"]] as const).map(([k, cl]) => (
                <div key={k}><div className={`mb-1 text-xs font-medium uppercase ${cl}`}>{k}</div><ul className="list-disc space-y-1 pl-4 text-sm text-zinc-300">{g.meta.verification![k].map((x, i) => <li key={i}>{x}</li>)}</ul></div>
              ))}
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}
