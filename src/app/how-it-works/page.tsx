export const metadata = { title: "How it works · OAuth Atlas" };

const decisions: [string, string][] = [
  ["Two milestones", "Dev-ready (works for you) is minutes. Launch-ready (works for everyone) can be weeks. Separated."],
  ["Effort ≠ waiting", "2 h of work + 6 weeks of review plans differently from 3 days of work. Separate bars."],
  ["Composio as the unblocker", "If Composio manages the app, ship on it today and swap later."],
  ["Evidence on every claim", "Tested, sourced, inferred or unverified, with links. Trust is visible."],
  ["Agent vs you", "Every step is tagged. The agent pre-fills forms, scope justifications, code and provider emails."],
  ["100 apps, on demand", "No-managed-app toolkits first. Missing guides generate on click, then cache."],
];

const pipeline: [string, string][] = [
  ["resolve", "app + Composio managed status"],
  ["research", "official docs, policy, pricing"],
  ["probe", "real endpoints, dummy client"],
  ["write", "schema-validated guide"],
  ["audit", "drop unretrieved citations"],
];

export default function HowItWorks() {
  return (
    <div className="mx-auto max-w-5xl px-5 py-12">
      <h1 className="text-3xl font-semibold tracking-tight">How it works</h1>

      <section className="mt-6 card p-5">
        <div className="label mb-2">the problem</div>
        <p className="text-zinc-300">
          Your users connect through a <b>provider OAuth app</b> (stored in a Composio <b>auth config</b>; each user becomes a <b>connected account</b>).
          ~140 toolkits can use Composio&apos;s app; ~550 need your own. Docs explain <i>how</i> to create one, but not <b>when your users can actually connect</b>.
        </p>
      </section>

      <section className="mt-8">
        <h2 className="mb-3 text-lg font-semibold">Decisions</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {decisions.map(([t, d]) => <div key={t} className="card p-4"><div className="mb-1 font-medium">{t}</div><p className="text-sm text-zinc-400">{d}</p></div>)}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="mb-3 text-lg font-semibold">Agent pipeline</h2>
        <div className="flex flex-wrap items-stretch gap-2 font-mono text-xs">
          {pipeline.map(([a, b], i) => (
            <div key={a} className="flex items-center gap-2">
              <div className="card px-3 py-2"><div className="text-violet-300">{a}</div><div className="text-zinc-400">{b}</div></div>
              {i < pipeline.length - 1 && <span className="text-zinc-600">→</span>}
            </div>
          ))}
        </div>
        <p className="mt-3 text-sm text-zinc-400">The auditor is code, not an LLM: it can&apos;t hallucinate agreement.</p>
      </section>

      <section className="mt-8 grid gap-3 md:grid-cols-2">
        <div className="card p-5">
          <div className="label mb-2">out of scope</div>
          <ul className="list-disc space-y-1 pl-4 text-sm text-zinc-400">
            <li>API-key apps (no approval path)</li>
            <li>Creating accounts or submitting reviews: needs your identity</li>
          </ul>
        </div>
        <div className="card p-5">
          <div className="label mb-2">metrics</div>
          <ul className="list-disc space-y-1 pl-4 text-sm text-zinc-400">
            <li><b className="text-zinc-200">North star:</b> time from guide → first live connection on your own app</li>
            <li>Guide → auth config conversion; drop-off by blocker</li>
            <li>% claims tested/sourced; &quot;wrong&quot; reports</li>
          </ul>
        </div>
      </section>
    </div>
  );
}
