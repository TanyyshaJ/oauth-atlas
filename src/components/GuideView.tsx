import type { Guide } from "@/lib/schema";
import { EvidenceChip, OwnerChip, DifficultyDots, ManagedBadge, TimeBar } from "./bits";
import { CopyButton, ShareBar, StepCheck, Progress, LiveChecks } from "./client";
import { CALLBACK_NOTE } from "@/data/guides/_h";

const Section = ({ id, title, kicker, children }: { id: string; title: string; kicker?: string; children: React.ReactNode }) => (
  <section id={id} className="scroll-mt-20">
    <div className="mb-3 flex flex-wrap items-baseline gap-x-3">
      <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
      {kicker && <span className="text-xs text-muted">{kicker}</span>}
    </div>
    {children}
  </section>
);

const Fold = ({ title, count, children }: { title: string; count?: number; children: React.ReactNode }) => (
  <details className="card group mb-2 p-4">
    <summary className="flex cursor-pointer list-none items-center gap-2 text-sm">
      <span className="text-zinc-500 transition group-open:rotate-90">▸</span>
      <span className="font-medium">{title}</span>
      {count !== undefined && <span className="text-muted">({count})</span>}
    </summary>
    <div className="mt-3 text-sm">{children}</div>
  </details>
);

export default function GuideView({ g }: { g: Guide }) {
  const stepIds = g.stages.flatMap((s) => s.steps.map((_, i) => `${g.slug}:${s.key}:${i}`));
  const counts = { tested: 0, sourced: 0, inferred: 0, unverified: 0 };
  [...g.stages.flatMap((s) => s.steps.map((x) => x.evidence)), ...g.requirements.map((r) => r.evidence), ...g.blockers.map((b) => b.evidence)].forEach((e) => counts[e.level]++);
  const own = { agent: 0, you: 0, provider: 0 };
  g.stages.forEach((s) => s.steps.forEach((x) => own[x.owner]++));
  const toc = [["verdict", "At a glance"], ...g.stages.map((s) => [s.key, s.key === "dev" ? "Dev-ready" : "Launch-ready"]), ["requirements", "Requirements"], ["blockers", "Blockers"], ["agent-kit", "Agent kit"], ["evidence", "Evidence"]];
  const v = g.meta.verification;

  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-5 py-10 lg:grid-cols-[1fr_160px]">
      <div className="min-w-0 space-y-12">
        <header className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="label">{g.category}</span>
            {g.meta.origin === "curated" ? (
              <span className="chip border-emerald-500/40 bg-emerald-500/10 text-emerald-300">human-verified · {g.meta.generatedAt.slice(0, 10)}</span>
            ) : (
              <span className="chip border-violet-500/40 bg-violet-500/10 text-violet-300">agent-generated · not reviewed · {g.meta.generatedAt.slice(0, 10)}</span>
            )}
            <ManagedBadge m={g.composio.managed} />
          </div>
          <h1 className="text-3xl font-semibold tracking-tight">{g.name} OAuth app setup</h1>
          <p className="max-w-3xl text-lg text-zinc-300">{g.oneLiner}</p>
          <ShareBar slug={g.slug} />
        </header>

        <Section id="verdict" title="At a glance">
          <div className="grid gap-3 md:grid-cols-3">
            <div className="card p-4">
              <div className="label mb-2">difficulty</div>
              <DifficultyDots score={g.difficulty.score} label={g.difficulty.label} />
              <p className="mt-2 text-sm text-zinc-400">{g.difficulty.why}</p>
            </div>
            {g.stages.map((s) => (
              <div key={s.key} className="card p-4">
                <div className="label mb-3">{s.key === "dev" ? "1 · works for you" : "2 · works for everyone"}</div>
                <TimeBar effortHours={s.effortHours} waitDays={s.waitDays} />
              </div>
            ))}
          </div>
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            <div className="card border-violet-500/30 p-4">
              <div className="label mb-1 text-violet-300">start here</div>
              <p className="text-sm">{g.startHere}</p>
            </div>
            <div className={`card p-4 ${g.composio.managed === "yes" ? "border-emerald-500/30" : g.composio.managed === "no" ? "border-amber-500/30" : ""}`}>
              <div className="label mb-1">with composio</div>
              <p className="text-sm">
                {g.composio.managed === "yes" && <b className="text-emerald-300">Ship on Composio&apos;s app today, switch to yours later. </b>}
                {g.composio.managed === "no" && <b className="text-amber-300">No managed app: users can&apos;t connect until yours exists. </b>}
                <span className="text-zinc-400">{g.composio.note}</span>
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                <code className="rounded bg-zinc-900 px-1.5 py-0.5">{g.composio.callbackUrl}</code>
                <CopyButton text={g.composio.callbackUrl} className="text-sky-300 hover:underline" />
              </div>
              <p className="mt-1 text-xs text-muted">{CALLBACK_NOTE}{g.composio.extraFields.length > 0 && ` Also needs: ${g.composio.extraFields.join(", ")}.`}</p>
            </div>
          </div>
          <p className="mt-3 text-xs text-muted">
            Steps: <b className="text-violet-300">{own.agent}</b> agent · <b className="text-zinc-200">{own.you}</b> you · <b className="text-orange-300">{own.provider}</b> waiting  ·  Claims:{" "}
            <b className="text-emerald-300">{counts.tested}</b> tested · <b className="text-sky-300">{counts.sourced}</b> sourced · <b className="text-amber-300">{counts.inferred}</b> inferred · <b className="text-rose-300">{counts.unverified}</b> unverified
          </p>
        </Section>

        {g.stages.map((s, si) => (
          <Section key={s.key} id={s.key} title={`${si + 1}. ${s.key === "dev" ? "Dev-ready" : "Launch-ready"}`} kicker={s.summary}>
            {si === 0 && <div className="mb-2"><Progress ids={stepIds} /></div>}
            <ol className="space-y-2">
              {s.steps.map((st, i) => (
                <li key={i} className="card flex gap-3 px-4 py-3">
                  <StepCheck id={`${g.slug}:${s.key}:${i}`} />
                  <details className="group min-w-0 flex-1">
                    <summary className="flex cursor-pointer list-none flex-wrap items-center gap-2">
                      <span className="font-medium">{st.title}</span>
                      <OwnerChip o={st.owner} />
                      {st.time && <span className="chip border-zinc-700 text-zinc-400">{st.time}</span>}
                      <span className="ml-auto text-xs text-zinc-500 group-open:hidden">how ▸</span>
                    </summary>
                    <div className="mt-2 space-y-2">
                      <p className="whitespace-pre-line text-sm text-zinc-300">{st.detail}</p>
                      <div className="flex flex-wrap items-center gap-3">
                        <EvidenceChip e={st.evidence} />
                        {st.url && <a href={st.url} target="_blank" rel="noreferrer" className="text-xs text-sky-300 hover:underline">open ↗</a>}
                      </div>
                    </div>
                  </details>
                </li>
              ))}
            </ol>
          </Section>
        ))}

        <Section id="requirements" title="Requirements">
          <div className="card divide-y divide-line">
            {g.requirements.map((r, i) => (
              <div key={i} className="flex flex-wrap items-start gap-x-3 gap-y-1 px-4 py-3">
                <span className={`chip mt-0.5 ${r.stage === "dev" ? "border-violet-500/30 text-violet-300" : "border-orange-500/30 text-orange-300"}`}>{r.stage === "dev" ? "dev" : "launch"}</span>
                <div className="min-w-0 flex-1 text-sm">
                  <span className="font-medium text-zinc-100">{r.item}</span>
                  <span className="text-zinc-400"> · {r.detail}</span>
                </div>
                <EvidenceChip e={r.evidence} />
              </div>
            ))}
          </div>
        </Section>

        <Section id="blockers" title="Blockers" kicker="symptom → fix → meanwhile">
          <div className="space-y-2">
            {g.blockers.map((b, i) => (
              <details key={i} className="card group p-4">
                <summary className="flex cursor-pointer list-none flex-wrap items-center gap-2">
                  <span className="text-zinc-500 transition group-open:rotate-90">▸</span>
                  <span className="font-medium">{b.title}</span>
                  {b.emailDraft && <span className="chip border-violet-500/30 text-violet-300">✉ email drafted</span>}
                </summary>
                <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-[90px_1fr]">
                  <dt className="label pt-0.5">symptom</dt><dd className="text-zinc-300">{b.symptom}</dd>
                  <dt className="label pt-0.5">fix</dt><dd className="text-zinc-300">{b.fix}</dd>
                  {b.workaround && <><dt className="label pt-0.5">meanwhile</dt><dd className="text-zinc-300">{b.workaround}</dd></>}
                </dl>
                <div className="mt-2"><EvidenceChip e={b.evidence} /></div>
                {b.emailDraft && (
                  <div className="mt-3 rounded-lg border border-line bg-bg p-3">
                    <div className="mb-1 flex flex-wrap items-center gap-2 text-xs">
                      <span className="text-muted">to: {b.emailDraft.to}</span>
                      <span className="ml-auto"><CopyButton text={`Subject: ${b.emailDraft.subject}\n\n${b.emailDraft.body}`} label="Copy email" className="text-sky-300 hover:underline" /></span>
                    </div>
                    <div className="text-sm font-medium">{b.emailDraft.subject}</div>
                    <pre className="mt-1 whitespace-pre-wrap font-sans text-sm text-zinc-400">{b.emailDraft.body}</pre>
                  </div>
                )}
              </details>
            ))}
          </div>
        </Section>

        <Section id="agent-kit" title="Agent kit" kicker="pre-filled: paste, don't type">
          <div className="card divide-y divide-line">
            {g.agentKit.fields.map((f) => (
              <div key={f.label} className="grid gap-1 px-4 py-2.5 sm:grid-cols-[180px_1fr_auto] sm:items-center">
                <span className="text-sm text-zinc-400">{f.label}</span>
                <code className="min-w-0 break-all text-sm" title={f.note}>{f.value}</code>
                <CopyButton text={f.value} className="text-xs text-sky-300 hover:underline" />
              </div>
            ))}
          </div>
          {g.scopes.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              <span className="label mr-1">scopes</span>
              {g.scopes.map((s) => (
                <span key={s.scope} title={`${s.purpose}${s.note ? ` · ${s.note}` : ""}`} className={`chip ${s.sensitivity === "restricted" ? "border-rose-500/40 text-rose-300" : s.sensitivity === "sensitive" ? "border-amber-500/40 text-amber-300" : "border-zinc-700 text-zinc-400"}`}>
                  {s.scope.replace("https://www.googleapis.com/auth/", "")} · {s.sensitivity}
                </span>
              ))}
            </div>
          )}
          <div className="mt-3">
            {g.agentKit.scopeJustification && (
              <Fold title="Scope justification for reviewers">
                <p className="whitespace-pre-line text-zinc-300">{g.agentKit.scopeJustification}</p>
                <div className="mt-2"><CopyButton text={g.agentKit.scopeJustification} className="text-xs text-sky-300 hover:underline" /></div>
              </Fold>
            )}
            <Fold title="Composio code">
              <pre className="overflow-x-auto font-mono text-xs leading-5 text-zinc-300">{g.agentKit.composioSnippet}</pre>
              <div className="mt-2"><CopyButton text={g.agentKit.composioSnippet} className="text-xs text-sky-300 hover:underline" /></div>
            </Fold>
          </div>
        </Section>

        <Section id="evidence" title="Evidence" kicker="tested = observed · sourced = official doc · inferred = reasoned · unverified = open question">
          <LiveChecks slug={g.slug} count={g.liveChecks.length} />
          {v && (
            <Fold title="Human check: confirmed / corrected / unverified" count={v.confirmed.length + v.corrected.length + v.unverified.length}>
              <p className="mb-3 text-zinc-400">{v.method}</p>
              <div className="grid gap-4 md:grid-cols-3">
                {([["confirmed", "text-emerald-300"], ["corrected", "text-amber-300"], ["unverified", "text-rose-300"]] as const).map(([k, c]) => (
                  <div key={k}><div className={`mb-1 text-xs font-medium uppercase ${c}`}>{k}</div><ul className="list-disc space-y-1 pl-4 text-zinc-300">{v[k].map((x, i) => <li key={i}>{x}</li>)}</ul></div>
                ))}
              </div>
            </Fold>
          )}
          {g.probes.length > 0 && (
            <Fold title="Endpoint probes from generation" count={g.probes.length}>
              <ul className="space-y-2">
                {g.probes.map((p, i) => (
                  <li key={i} className="flex gap-2"><span className={p.ok ? "text-emerald-300" : "text-amber-300"}>{p.ok ? "✓" : "!"}</span><div className="min-w-0"><span className="font-medium">{p.check}</span> <code className="break-all text-xs text-muted">{p.url.split("?")[0]}</code><div className="text-zinc-400">{p.result}</div></div></li>
                ))}
              </ul>
            </Fold>
          )}
          {g.meta.audit && (
            <Fold title={`Auditor: ${g.meta.audit.downgraded} claim(s) downgraded`}>
              <ul className="list-disc space-y-1 pl-4 text-zinc-400">{g.meta.audit.notes.map((n, i) => <li key={i}>{n}</li>)}</ul>
            </Fold>
          )}
          {g.openQuestions.length > 0 && (
            <Fold title="Open questions" count={g.openQuestions.length}>
              <ul className="list-disc space-y-1 pl-4 text-zinc-300">{g.openQuestions.map((q, i) => <li key={i}>{q}</li>)}</ul>
            </Fold>
          )}
          <Fold title="Sources" count={g.sources.length}>
            <ul className="space-y-1">
              {g.sources.map((s) => <li key={s.url} className="truncate"><a href={s.url} target="_blank" rel="noreferrer" className="text-sky-300 hover:underline">{s.title}</a> <span className="text-xs text-muted">{s.checkedAt}</span></li>)}
            </ul>
            {g.meta.model && <p className="mt-2 text-xs text-muted">Generated by {g.meta.model}{g.meta.durationSec ? ` in ${g.meta.durationSec}s` : ""}.</p>}
          </Fold>
        </Section>
      </div>

      <aside className="no-print hidden lg:block">
        <nav className="sticky top-20 space-y-1 text-sm">
          {toc.map(([id, t]) => <a key={id} href={`#${id}`} className="block text-zinc-400 hover:text-white">{t}</a>)}
        </nav>
      </aside>
    </div>
  );
}
