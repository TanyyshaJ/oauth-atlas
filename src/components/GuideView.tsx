import type { Guide } from "@/lib/schema";
import { EvidenceChip, OwnerChip, DifficultyDots, ManagedBadge, TimeBar, EV_HELP } from "./bits";
import { CopyButton, ShareBar, StepCheck, Progress, LiveChecks } from "./client";

const Section = ({ id, title, kicker, children }: { id: string; title: string; kicker?: string; children: React.ReactNode }) => (
  <section id={id} className="scroll-mt-20">
    <div className="mb-3 flex items-baseline gap-3">
      <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
      {kicker && <span className="text-xs text-muted">{kicker}</span>}
    </div>
    {children}
  </section>
);

export default function GuideView({ g }: { g: Guide }) {
  const stepIds = g.stages.flatMap((s) => s.steps.map((_, i) => `${g.slug}:${s.key}:${i}`));
  const counts = { tested: 0, sourced: 0, inferred: 0, unverified: 0 };
  [...g.stages.flatMap((s) => s.steps.map((x) => x.evidence)), ...g.requirements.map((r) => r.evidence), ...g.blockers.map((b) => b.evidence)].forEach((e) => counts[e.level]++);
  const ownerCount = { agent: 0, you: 0, provider: 0 };
  g.stages.forEach((s) => s.steps.forEach((x) => ownerCount[x.owner]++));
  const dev = g.stages.find((s) => s.key === "dev");
  const launch = g.stages.find((s) => s.key === "launch");
  const toc = [
    ["verdict", "Verdict"], ...g.stages.map((s) => [s.key, s.key === "dev" ? "Dev-ready steps" : "Launch-ready steps"]),
    ["requirements", "Requirements"], ["blockers", "Blockers"], ["scopes", "Scopes"], ["agent-kit", "Agent kit"], ["evidence", "Evidence"],
  ];

  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-5 py-10 lg:grid-cols-[1fr_200px]">
      <div className="min-w-0 space-y-12">
        {/* Header */}
        <header className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="label">{g.category}</span>
            {g.meta.origin === "curated" ? (
              <span className="chip border-emerald-500/40 bg-emerald-500/10 text-emerald-300">human-verified · {g.meta.generatedAt.slice(0, 10)}</span>
            ) : (
              <span className="chip border-violet-500/40 bg-violet-500/10 text-violet-300">agent-generated · not human-reviewed · {g.meta.generatedAt.slice(0, 10)}</span>
            )}
            <ManagedBadge m={g.composio.managed} />
          </div>
          <h1 className="text-3xl font-semibold tracking-tight">{g.name} OAuth app: setup &amp; approval guide</h1>
          <p className="max-w-3xl text-lg text-zinc-300">{g.oneLiner}</p>
          <ShareBar slug={g.slug} />
        </header>

        {/* Verdict */}
        <Section id="verdict" title="At a glance">
          <div className="grid gap-3 md:grid-cols-3">
            <div className="card p-4">
              <div className="label mb-2">difficulty</div>
              <DifficultyDots score={g.difficulty.score} label={g.difficulty.label} />
              <p className="mt-3 text-sm text-zinc-400">{g.difficulty.why}</p>
            </div>
            {[dev, launch].map((s) => s && (
              <div key={s.key} className="card p-4">
                <div className="label mb-1">{s.key === "dev" ? "1 · dev-ready" : "2 · launch-ready"}</div>
                <div className="mb-3 text-sm text-zinc-300">{s.key === "dev" ? "Works for you + test users" : "Any user can connect"}</div>
                <TimeBar effortHours={s.effortHours} waitDays={s.waitDays} />
              </div>
            ))}
          </div>
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            <div className="card border-violet-500/30 p-4">
              <div className="label mb-1 text-violet-300">start here</div>
              <p className="text-sm">{g.startHere}</p>
            </div>
            <div className={`card p-4 ${g.composio.managed === "yes" ? "border-emerald-500/30" : ""}`}>
              <div className="label mb-1">with composio</div>
              <p className="text-sm">
                {g.composio.managed === "yes" ? <b className="text-emerald-300">Managed auth available. </b> : g.composio.managed === "no" ? <b className="text-amber-300">No managed app. </b> : null}
                {g.composio.note}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                <span className="text-muted">Redirect URI</span>
                <code className="rounded bg-zinc-900 px-1.5 py-0.5">{g.composio.callbackUrl}</code>
                <CopyButton text={g.composio.callbackUrl} className="text-xs text-sky-300 hover:underline" />
              </div>
              {g.composio.extraFields.length > 0 && <div className="mt-1 text-xs text-muted">Extra fields: {g.composio.extraFields.join(", ")}</div>}
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-xs text-muted">
            <span>Who does what: <b className="text-violet-300">{ownerCount.agent}</b> agent · <b className="text-zinc-200">{ownerCount.you}</b> you · <b className="text-orange-300">{ownerCount.provider}</b> waiting on provider</span>
            <span>Evidence: <b className="text-emerald-300">{counts.tested}</b> tested · <b className="text-sky-300">{counts.sourced}</b> sourced · <b className="text-amber-300">{counts.inferred}</b> inferred · <b className="text-rose-300">{counts.unverified}</b> unverified</span>
          </div>
        </Section>

        {/* Stages */}
        {g.stages.map((s, si) => (
          <Section key={s.key} id={s.key} title={`${si + 1}. ${s.title}`}>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <p className="max-w-3xl text-sm text-zinc-400">{s.summary}</p>
              {si === 0 && <Progress ids={stepIds} />}
            </div>
            <ol className="space-y-2">
              {s.steps.map((st, i) => (
                <li key={i} className="card flex gap-3 p-4">
                  <StepCheck id={`${g.slug}:${s.key}:${i}`} />
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium">{st.title}</span>
                      <OwnerChip o={st.owner} />
                      {st.time && <span className="chip border-zinc-700 text-zinc-400">{st.time}</span>}
                      <EvidenceChip e={st.evidence} />
                    </div>
                    <p className="whitespace-pre-line text-sm text-zinc-300">{st.detail}</p>
                    {st.url && <a href={st.url} target="_blank" rel="noreferrer" className="inline-block text-xs text-sky-300 hover:underline">{st.url} ↗</a>}
                  </div>
                </li>
              ))}
            </ol>
          </Section>
        ))}

        <Section id="requirements" title="Requirements & nuances" kicker="what you need to have in place">
          <div className="card divide-y divide-line">
            {g.requirements.map((r, i) => (
              <div key={i} className="flex flex-col gap-1 p-4 sm:flex-row sm:gap-4">
                <span className={`chip h-fit ${r.stage === "dev" ? "border-violet-500/30 text-violet-300" : "border-orange-500/30 text-orange-300"}`}>{r.stage === "dev" ? "dev-ready" : "launch"}</span>
                <div className="flex-1 space-y-1">
                  <div className="font-medium">{r.item}</div>
                  <p className="text-sm text-zinc-400">{r.detail}</p>
                </div>
                <div><EvidenceChip e={r.evidence} /></div>
              </div>
            ))}
          </div>
        </Section>

        <Section id="blockers" title="When you hit a blocker" kicker="symptom → fix → how to keep moving">
          <div className="space-y-2">
            {g.blockers.map((b, i) => (
              <details key={i} className="card group p-4" open={i === 0}>
                <summary className="flex cursor-pointer list-none items-center gap-2">
                  <span className="text-zinc-500 transition group-open:rotate-90">▸</span>
                  <span className="font-medium">{b.title}</span>
                  <span className="ml-auto"><EvidenceChip e={b.evidence} /></span>
                </summary>
                <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-[110px_1fr]">
                  <dt className="label pt-0.5">symptom</dt><dd className="text-zinc-300">{b.symptom}</dd>
                  <dt className="label pt-0.5">fix</dt><dd className="whitespace-pre-line text-zinc-300">{b.fix}</dd>
                  {b.workaround && <><dt className="label pt-0.5">keep moving</dt><dd className="text-zinc-300">{b.workaround}</dd></>}
                </dl>
                {b.emailDraft && (
                  <div className="mt-3 rounded-lg border border-line bg-bg p-3">
                    <div className="mb-2 flex flex-wrap items-center gap-2 text-xs">
                      <span className="label">🤖 drafted email</span>
                      <span className="text-muted">to: {b.emailDraft.to}</span>
                      <span className="ml-auto"><CopyButton text={`Subject: ${b.emailDraft.subject}\n\n${b.emailDraft.body}`} label="Copy email" className="text-xs text-sky-300 hover:underline" /></span>
                    </div>
                    <div className="text-sm font-medium">{b.emailDraft.subject}</div>
                    <pre className="mt-1 whitespace-pre-wrap font-sans text-sm text-zinc-400">{b.emailDraft.body}</pre>
                  </div>
                )}
              </details>
            ))}
          </div>
        </Section>

        {g.scopes.length > 0 && (
          <Section id="scopes" title="Scopes" kicker="request the minimum: sensitive and restricted scopes drive review time">
            <div className="card overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="border-b border-line text-left"><th className="label p-3">scope</th><th className="label p-3">why</th><th className="label p-3">sensitivity</th></tr></thead>
                <tbody>
                  {g.scopes.map((s) => (
                    <tr key={s.scope} className="border-b border-line last:border-0">
                      <td className="p-3 font-mono text-xs">{s.scope}</td>
                      <td className="p-3 text-zinc-300">{s.purpose}{s.note && <span className="text-muted"> · {s.note}</span>}</td>
                      <td className="p-3"><span className={`chip ${s.sensitivity === "restricted" ? "border-rose-500/40 text-rose-300" : s.sensitivity === "sensitive" ? "border-amber-500/40 text-amber-300" : "border-zinc-700 text-zinc-400"}`}>{s.sensitivity}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Section>
        )}

        <Section id="agent-kit" title="Agent kit" kicker="what an agent already prepared for you: paste, don't type">
          <div className="card divide-y divide-line">
            {g.agentKit.fields.map((f) => (
              <div key={f.label} className="grid gap-1 p-3 sm:grid-cols-[200px_1fr_auto] sm:items-center">
                <span className="text-sm text-zinc-400">{f.label}</span>
                <span className="min-w-0"><code className="break-all text-sm">{f.value}</code>{f.note && <span className="block text-xs text-muted">{f.note}</span>}</span>
                <CopyButton text={f.value} className="text-xs text-sky-300 hover:underline" />
              </div>
            ))}
          </div>
          {g.agentKit.scopeJustification && (
            <div className="card mt-3 p-4">
              <div className="mb-2 flex items-center"><span className="label">scope justification for the reviewer</span><span className="ml-auto"><CopyButton text={g.agentKit.scopeJustification} className="text-xs text-sky-300 hover:underline" /></span></div>
              <p className="whitespace-pre-line text-sm text-zinc-300">{g.agentKit.scopeJustification}</p>
            </div>
          )}
          <div className="card mt-3 overflow-hidden">
            <div className="flex items-center border-b border-line px-4 py-2"><span className="label">composio · custom auth config</span><span className="ml-auto"><CopyButton text={g.agentKit.composioSnippet} className="text-xs text-sky-300 hover:underline" /></span></div>
            <pre className="overflow-x-auto p-4 font-mono text-xs leading-5 text-zinc-300">{g.agentKit.composioSnippet}</pre>
          </div>
        </Section>

        <Section id="evidence" title="Evidence: what we tested, what sources say, what's uncertain">
          <div className="mb-3 grid gap-2 text-xs sm:grid-cols-4">
            {(Object.keys(EV_HELP) as (keyof typeof EV_HELP)[]).map((k) => (
              <div key={k} className="card p-3"><EvidenceChip e={{ level: k, sources: [] }} /><p className="mt-1 text-muted">{EV_HELP[k]}</p></div>
            ))}
          </div>
          {g.meta.verification && (
            <div className="card mb-3 p-4">
              <div className="label mb-2">human verification log</div>
              <p className="mb-3 text-sm text-zinc-400">{g.meta.verification.method}</p>
              <div className="grid gap-4 md:grid-cols-3">
                {([["confirmed", "text-emerald-300"], ["corrected", "text-amber-300"], ["unverified", "text-rose-300"]] as const).map(([k, c]) => (
                  <div key={k}><div className={`mb-1 text-xs font-medium uppercase ${c}`}>{k}</div><ul className="list-disc space-y-1 pl-4 text-sm text-zinc-300">{g.meta.verification![k].map((x, i) => <li key={i}>{x}</li>)}</ul></div>
                ))}
              </div>
            </div>
          )}
          <LiveChecks slug={g.slug} count={g.liveChecks.length} />
          {g.probes.length > 0 && (
            <div className="card mb-3 p-4">
              <div className="label mb-2">endpoint probes (run without credentials)</div>
              <ul className="space-y-2 text-sm">
                {g.probes.map((p, i) => (
                  <li key={i} className="flex gap-2">
                    <span className={p.ok ? "text-emerald-300" : "text-amber-300"}>{p.ok ? "✓" : "!"}</span>
                    <div className="min-w-0"><span className="font-medium">{p.check}</span> <code className="break-all text-xs text-muted">{p.url.split("?")[0]}</code><div className="text-zinc-400">{p.result}</div></div>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {g.meta.audit && (
            <div className="card mb-3 p-4 text-sm">
              <div className="label mb-1">evidence auditor</div>
              <p className="text-zinc-400">{g.meta.audit.downgraded} claim(s) downgraded automatically. {g.meta.audit.notes.slice(0, 6).join(" · ")}</p>
            </div>
          )}
          {g.openQuestions.length > 0 && (
            <div className="card mb-3 p-4">
              <div className="label mb-2">open questions</div>
              <ul className="list-disc space-y-1 pl-4 text-sm text-zinc-300">{g.openQuestions.map((q, i) => <li key={i}>{q}</li>)}</ul>
            </div>
          )}
          <div className="card p-4">
            <div className="label mb-2">sources</div>
            <ul className="space-y-1 text-sm">
              {g.sources.map((s) => (
                <li key={s.url} className="truncate"><a href={s.url} target="_blank" rel="noreferrer" className="text-sky-300 hover:underline">{s.title}</a> <span className="text-xs text-muted">{s.checkedAt && `checked ${s.checkedAt}`}</span></li>
              ))}
            </ul>
            {g.meta.model && <p className="mt-3 text-xs text-muted">Generated by {g.meta.model}{g.meta.durationSec ? ` in ${g.meta.durationSec}s` : ""}.</p>}
          </div>
        </Section>
      </div>

      <aside className="no-print hidden lg:block">
        <nav className="sticky top-20 space-y-1 text-sm">
          <div className="label mb-2">on this page</div>
          {toc.map(([id, t]) => <a key={id} href={`#${id}`} className="block text-zinc-400 hover:text-white">{t}</a>)}
        </nav>
      </aside>
    </div>
  );
}
