import type { Evidence, Owner } from "@/lib/schema";
import { fmtRange } from "@/lib/markdown";

const EV_STYLE: Record<Evidence["level"], string> = {
  tested: "border-emerald-500/40 bg-emerald-500/10 text-emerald-300",
  sourced: "border-sky-500/40 bg-sky-500/10 text-sky-300",
  inferred: "border-amber-500/40 bg-amber-500/10 text-amber-300",
  unverified: "border-rose-500/40 bg-rose-500/10 text-rose-300",
};
const EV_TEXT: Record<Evidence["level"], string> = { tested: "✓ tested", sourced: "sourced", inferred: "inferred", unverified: "? unverified" };
export const EV_HELP: Record<Evidence["level"], string> = {
  tested: "Observed directly: an automated probe or a hands-on setup attempt",
  sourced: "Stated by an official/primary source that was actually retrieved",
  inferred: "Reasoned from related evidence or common provider patterns",
  unverified: "Could not be confirmed; treat as an open question",
};

export function EvidenceChip({ e }: { e: Evidence }) {
  return (
    <details className="group inline-block align-middle">
      <summary className={`chip cursor-pointer list-none ${EV_STYLE[e.level]}`} title={EV_HELP[e.level]}>
        {EV_TEXT[e.level]}
        {e.sources.length > 0 && <span className="opacity-60">·{e.sources.length}</span>}
      </summary>
      <div className="mt-1 max-w-md rounded-md border border-line bg-bg p-2 text-xs text-zinc-300">
        <div className="text-muted">{EV_HELP[e.level]}</div>
        {e.note && <div className="mt-1">{e.note}</div>}
        {e.sources.map((s) => (
          <a key={s} href={s} target="_blank" rel="noreferrer" className="mt-1 block truncate text-sky-300 hover:underline">{s}</a>
        ))}
      </div>
    </details>
  );
}

const OWNER_STYLE: Record<Owner, string> = {
  agent: "border-violet-500/40 bg-violet-500/10 text-violet-300",
  you: "border-zinc-500/40 bg-zinc-500/10 text-zinc-200",
  provider: "border-orange-500/40 bg-orange-500/10 text-orange-300",
};
const OWNER_TEXT: Record<Owner, string> = { agent: "🤖 agent can do", you: "🧑 you", provider: "⏳ provider" };
export const OwnerChip = ({ o }: { o: Owner }) => <span className={`chip ${OWNER_STYLE[o]}`}>{OWNER_TEXT[o]}</span>;

export function DifficultyDots({ score, label }: { score: number; label: string }) {
  const color = score <= 1 ? "bg-emerald-400" : score === 2 ? "bg-lime-400" : score === 3 ? "bg-amber-400" : "bg-rose-400";
  return (
    <span className="inline-flex items-center gap-2">
      <span className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((i) => <span key={i} className={`h-2 w-3 rounded-sm ${i <= score ? color : "bg-zinc-800"}`} />)}
      </span>
      <span className="text-sm">{label}</span>
    </span>
  );
}

export function ManagedBadge({ m }: { m: "yes" | "no" | "unknown" }) {
  if (m === "yes") return <span className="chip border-emerald-500/30 text-emerald-300">Composio-managed ✓</span>;
  if (m === "no") return <span className="chip border-amber-500/30 text-amber-300">Bring your own app</span>;
  return <span className="chip border-zinc-600 text-zinc-400">Composio: unknown</span>;
}

/** Log-ish scale so "20 minutes" and "6 weeks" are both visible on one bar. */
export function TimeBar({ effortHours, waitDays }: { effortHours: [number, number]; waitDays: [number, number] }) {
  const scale = (h: number) => Math.min(100, (Math.log10(1 + h) / Math.log10(1 + 24 * 60)) * 100);
  const effMax = scale(effortHours[1]);
  const waitMax = scale(waitDays[1] * 24);
  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-2 text-xs">
        <span className="w-16 text-muted">effort</span>
        <div className="h-2 flex-1 rounded bg-zinc-900"><div className="h-2 rounded bg-violet-400" style={{ width: `${Math.max(3, effMax)}%` }} /></div>
        <span className="w-24 text-right font-mono">{fmtRange(effortHours, "h")}</span>
      </div>
      <div className="flex items-center gap-2 text-xs">
        <span className="w-16 text-muted">waiting</span>
        <div className="h-2 flex-1 rounded bg-zinc-900"><div className={`h-2 rounded ${waitDays[1] ? "bg-orange-400" : ""}`} style={{ width: `${waitDays[1] ? Math.max(3, waitMax) : 0}%` }} /></div>
        <span className="w-24 text-right font-mono">{fmtRange(waitDays, "d")}</span>
      </div>
    </div>
  );
}
