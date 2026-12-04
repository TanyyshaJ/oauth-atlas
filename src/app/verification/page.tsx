import Link from "next/link";
import { CURATED } from "@/data/guides";

export const metadata = { title: "Verification log · OAuth Atlas" };

export default function Verification() {
  const all = CURATED.flatMap((g) => [...g.stages.flatMap((s) => s.steps.map((x) => x.evidence)), ...g.requirements.map((r) => r.evidence), ...g.blockers.map((b) => b.evidence)]);
  const c = (l: string) => all.filter((e) => e.level === l).length;
  const tot = (k: "confirmed" | "corrected" | "unverified") => CURATED.reduce((n, g) => n + (g.meta.verification?.[k].length ?? 0), 0);
  return (
    <div className="mx-auto max-w-5xl px-5 py-12">
      <div className="label mb-3">verification</div>
      <h1 className="text-3xl font-semibold tracking-tight">What we checked, corrected, and couldn&apos;t verify</h1>
      <p className="mt-3 max-w-3xl text-zinc-400">
        A wrong setup guide is worse than none: it costs a developer days in a review queue. So every curated guide was checked claim by claim against the provider&apos;s own
        documentation, and the result is logged below. Agent-generated guides go through an automatic evidence audit instead, and are labelled as not human-reviewed.
      </p>

      <div className="mt-8 grid gap-3 sm:grid-cols-4">
        {[["claims labelled", all.length, ""], ["tested / sourced", `${c("tested")} / ${c("sourced")}`, "text-emerald-300"], ["inferred / unverified", `${c("inferred")} / ${c("unverified")}`, "text-amber-300"], ["corrections made", tot("corrected"), "text-violet-300"]].map(([k, v, cl]) => (
          <div key={k as string} className="card p-4"><div className="label">{k}</div><div className={`mt-1 font-mono text-2xl ${cl}`}>{v}</div></div>
        ))}
      </div>

      <div className="card mt-8 p-5 text-sm text-zinc-300">
        <div className="label mb-2">method</div>
        <ol className="list-decimal space-y-1 pl-5">
          <li>Draft each guide from provider docs, Composio&apos;s toolkit page and the managed-auth directory.</li>
          <li>Re-open every cited page and check the specific claim (numbers, limits, review times, required fields) against it.</li>
          <li>Attach live endpoint checks (OIDC discovery, authorize URL with a dummy client, console/doc URLs) to every guide. Anyone can re-run them from the guide&apos;s Evidence section (&quot;Run checks now&quot;) and see the provider&apos;s actual response.</li>
          <li>Where a claim couldn&apos;t be confirmed, downgrade it to inferred/unverified and list it as an open question rather than delete it: knowing what&apos;s uncertain is itself useful.</li>
        </ol>
        <p className="mt-3 text-muted">Not done: creating real apps in provider consoles or submitting for review. Those need the developer&apos;s own accounts, identity and legal acceptance, which is exactly the &quot;you take over&quot; line in each guide.</p>
      </div>

      <div className="mt-8 space-y-4">
        {CURATED.map((g) => g.meta.verification && (
          <div key={g.slug} className="card p-5">
            <div className="mb-2 flex items-center gap-3">
              <Link href={`/apps/${g.slug}`} className="text-lg font-semibold hover:underline">{g.name}</Link>
              <span className="text-xs text-muted">checked {g.meta.generatedAt.slice(0, 10)}</span>
            </div>
            <p className="mb-4 text-sm text-zinc-400">{g.meta.verification.method}</p>
            <div className="grid gap-4 md:grid-cols-3">
              {([["confirmed", "text-emerald-300"], ["corrected", "text-amber-300"], ["unverified", "text-rose-300"]] as const).map(([k, cl]) => (
                <div key={k}><div className={`mb-1 text-xs font-medium uppercase ${cl}`}>{k}</div><ul className="list-disc space-y-1 pl-4 text-sm text-zinc-300">{g.meta.verification![k].map((x, i) => <li key={i}>{x}</li>)}</ul></div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
