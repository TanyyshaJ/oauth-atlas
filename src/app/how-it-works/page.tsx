export const metadata = { title: "How it works · OAuth Atlas" };

const Card = ({ k, t, children }: { k: string; t: string; children: React.ReactNode }) => (
  <div className="card p-5"><div className="label mb-1">{k}</div><h3 className="mb-2 font-semibold">{t}</h3><div className="space-y-2 text-sm text-zinc-400">{children}</div></div>
);

export default function HowItWorks() {
  return (
    <div className="mx-auto max-w-5xl px-5 py-12">
      <div className="label mb-3">product notes</div>
      <h1 className="text-3xl font-semibold tracking-tight">How OAuth Atlas works, and why it&apos;s shaped this way</h1>

      <section className="mt-10 space-y-3">
        <h2 className="text-lg font-semibold">The problem</h2>
        <p className="max-w-3xl text-zinc-400">
          An agent builder wants their users to connect, say, Gmail. Composio&apos;s users authorize a <b className="text-zinc-200">provider OAuth app</b>, which is the client the developer (or Composio) registered with Google.
          Composio stores that app&apos;s credentials in an <b className="text-zinc-200">auth config</b>; each user&apos;s authorization becomes a <b className="text-zinc-200">connected account</b>.
          For about 140 toolkits Composio lends its own app (managed auth). For about 550 others, the developer must register their own. And teams moving to production often want their own app anyway (branding on the consent screen, custom scopes, own quota).
          Docs tell you how to <i>create</i> an app; they rarely tell you <b className="text-zinc-200">when your users will actually be able to connect</b>.
        </p>
      </section>

      <section className="mt-10 grid gap-3 md:grid-cols-2">
        <Card k="decision 1" t="Two milestones, not one long doc">
          <p><b className="text-zinc-200">Dev-ready</b> (works for you and test users) is usually minutes. <b className="text-zinc-200">Launch-ready</b> (anyone can connect) can be weeks. Providers blur these together; separating them answers &quot;can I demo today?&quot; and &quot;can I launch next week?&quot; independently.</p>
        </Card>
        <Card k="decision 2" t="Effort ≠ waiting">
          <p>&quot;2 hours of work + 3–6 weeks of review&quot; plans very differently from &quot;3 days of work&quot;. Each stage shows hands-on effort and provider wait on separate bars.</p>
        </Card>
        <Card k="decision 3" t="Composio-managed auth as the unblocker">
          <p>If Composio manages OAuth for the app, the guide says so up front: launch on Composio&apos;s app today and swap in your own after approval. That turns a blocker into a parallel track.</p>
        </Card>
        <Card k="decision 4" t="Evidence on every claim">
          <p>Each step, requirement and blocker is labelled <span className="text-emerald-300">tested</span>, <span className="text-sky-300">sourced</span>, <span className="text-amber-300">inferred</span> or <span className="text-rose-300">unverified</span>, with links. Developers can tell what to trust; reviewers can see where we&apos;re guessing.</p>
        </Card>
        <Card k="decision 5" t="Agent vs you, explicitly">
          <p>Every step is tagged 🤖 agent / 🧑 you / ⏳ provider. The agent doesn&apos;t just label: it prepares an <b className="text-zinc-200">agent kit</b> (prefilled form values, redirect URI, scope justification for reviewers, Composio code) and drafts the email to send when you&apos;re blocked.</p>
        </Card>
        <Card k="decision 6" t="Generate on demand, cache forever">
          <p>The library indexes 100 apps (bring-your-own-required first). A handful are human-verified; the rest are generated on first request and cached, so the long tail costs nothing until someone needs it.</p>
        </Card>
      </section>

      <section className="mt-10 space-y-3">
        <h2 className="text-lg font-semibold">The agent pipeline</h2>
        <div className="grid gap-2 font-mono text-xs sm:grid-cols-5">
          {[
            ["1 · resolve", "name/URL → app; check Composio managed-auth directory"],
            ["2 · research", "web search + fetch: official OAuth docs, review policy, pricing gates, Composio toolkit FAQ"],
            ["3 · probe", "hit real endpoints, no credentials: OIDC discovery, authorize URL with dummy client_id, console links"],
            ["4 · write", "structured guide (schema-validated): stages, blockers, email drafts, agent kit"],
            ["5 · audit", "deterministic: drop citations never retrieved, downgrade 'tested' without a probe"],
          ].map(([a, b]) => <div key={a} className="card p-3"><div className="mb-1 text-violet-300">{a}</div><div className="text-zinc-400">{b}</div></div>)}
        </div>
        <p className="max-w-3xl text-sm text-zinc-400">
          Why probes: the brief asks agents to <i>attempt</i> setup. Without the developer&apos;s accounts the most honest attempt is to touch the real endpoints and record the response. An authorize URL that answers &quot;invalid_client&quot; proves
          the endpoint is live and enforces registration. Why a deterministic auditor and not a second LLM: an LLM checker can hallucinate agreement; a set-membership check on retrieved URLs can&apos;t.
        </p>
      </section>

      <section className="mt-10 space-y-3">
        <h2 className="text-lg font-semibold">Scope and what&apos;s deliberately out</h2>
        <ul className="max-w-3xl list-disc space-y-1 pl-5 text-sm text-zinc-400">
          <li>OAuth 2.0 toolkits only: API-key apps have no approval path to explain.</li>
          <li>No automated account creation or review submission: these need the developer&apos;s identity, payment and legal acceptance. The agent goes right up to that line and hands over prefilled material.</li>
          <li>Guides decay. V2: scheduled re-checks, a &quot;this is wrong&quot; button feeding a review queue, and a browser agent that drives provider consoles with the developer watching.</li>
        </ul>
      </section>

      <section className="mt-10 space-y-3">
        <h2 className="text-lg font-semibold">How we&apos;d measure it</h2>
        <ul className="max-w-3xl list-disc space-y-1 pl-5 text-sm text-zinc-400">
          <li><b className="text-zinc-200">North star:</b> median time from opening a guide to the first active connected account on the developer&apos;s own auth config.</li>
          <li>Guide → auth-config-created conversion; drop-off by step and by blocker; share-link opens per guide.</li>
          <li>Trust: % of claims tested or sourced; &quot;wrong&quot; reports per 100 views; staleness (days since last check).</li>
          <li>Business: fewer &quot;how do I get approved&quot; support tickets; faster move from managed to own-app for paying teams.</li>
        </ul>
      </section>
    </div>
  );
}
