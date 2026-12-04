"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { AppEntry } from "@/data/apps";
import { ManagedBadge } from "./bits";

export function CopyButton({ text, label = "Copy", className = "btn" }: { text: string | (() => string); label?: string; className?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className={className}
      onClick={async () => {
        try { await navigator.clipboard.writeText(typeof text === "function" ? text() : text); } catch { /* clipboard blocked */ }
        setDone(true);
        setTimeout(() => setDone(false), 1400);
      }}
    >
      {done ? "Copied ✓" : label}
    </button>
  );
}

export function ShareBar({ slug }: { slug: string }) {
  const [md, setMd] = useState<string | null>(null);
  useEffect(() => {
    fetch(`/api/guides/${slug}/markdown`).then((r) => r.text()).then(setMd).catch(() => {});
  }, [slug]);
  return (
    <div className="no-print flex flex-wrap gap-2">
      <CopyButton text={() => window.location.href.split("#")[0]} label="Copy link" />
      {md && <CopyButton text={md} label="Copy as Markdown" />}
      <a className="btn" href={`/api/guides/${slug}/markdown`} download={`${slug}-oauth-setup.md`}>Download .md</a>
      <button className="btn" onClick={() => window.print()}>Print / PDF</button>
    </div>
  );
}

type ProbeResult = { check: string; url: string; ok: boolean; result: string; at: string };

/** Lets anyone re-run the guide's endpoint checks live: evidence you can reproduce, not just read. */
export function LiveChecks({ slug, count }: { slug: string; count: number }) {
  const [state, setState] = useState<"idle" | "running" | "done" | "error">("idle");
  const [probes, setProbes] = useState<ProbeResult[]>([]);
  const [err, setErr] = useState("");
  if (!count) return null;
  return (
    <div className="card mb-3 p-4">
      <div className="mb-2 flex flex-wrap items-center gap-3">
        <span className="label">re-check live</span>
        <span className="text-xs text-muted">Run this guide&apos;s {count} endpoint check(s) against the provider right now, without credentials.</span>
        <button
          className="btn ml-auto"
          disabled={state === "running"}
          onClick={async () => {
            setState("running");
            setErr("");
            try {
              const r = await fetch("/api/recheck", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ slug }) });
              const j = await r.json();
              if (!r.ok) throw new Error(j.error ?? `HTTP ${r.status}`);
              setProbes(j.probes);
              setState("done");
            } catch (e) {
              setErr((e as Error).message);
              setState("error");
            }
          }}
        >
          {state === "running" ? "Checking…" : "Run checks now ⚡"}
        </button>
      </div>
      {err && <p className="text-sm text-rose-300">{err}</p>}
      {probes.length > 0 && (
        <ul className="space-y-2 text-sm">
          {probes.map((p, i) => (
            <li key={i} className="flex gap-2">
              <span className={p.ok ? "text-emerald-300" : "text-amber-300"}>{p.ok ? "✓" : "!"}</span>
              <div className="min-w-0"><span className="font-medium">{p.check}</span> <code className="break-all text-xs text-muted">{p.url.split("?")[0]}</code><div className="text-zinc-400">{p.result}</div><div className="text-xs text-zinc-600">{p.at}</div></div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

const subscribe = (cb: () => void) => {
  window.addEventListener("atlas-progress", cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener("atlas-progress", cb);
    window.removeEventListener("storage", cb);
  };
};
const isDone = (id: string) => { try { return localStorage.getItem(`atlas:${id}`) === "1"; } catch { return false; } };

/** Progress checkbox persisted per guide in localStorage so developers can work through it over days. */
export function StepCheck({ id }: { id: string }) {
  const on = useSyncExternalStore(subscribe, () => isDone(id), () => false);
  return (
    <input
      type="checkbox"
      aria-label="Mark step done"
      checked={on}
      onChange={(e) => {
        try { localStorage.setItem(`atlas:${id}`, e.target.checked ? "1" : "0"); } catch {}
        window.dispatchEvent(new Event("atlas-progress"));
      }}
      className="mt-1 h-4 w-4 shrink-0 accent-violet-400"
    />
  );
}

export function Progress({ ids }: { ids: string[] }) {
  const n = useSyncExternalStore(subscribe, () => ids.filter(isDone).length, () => 0);
  return (
    <div className="flex items-center gap-2 text-xs text-muted">
      <div className="h-1.5 w-28 rounded bg-zinc-800"><div className="h-1.5 rounded bg-violet-400" style={{ width: `${(n / Math.max(1, ids.length)) * 100}%` }} /></div>
      {n}/{ids.length} steps done
    </div>
  );
}

export function GenerateBox({ apps, existing, autoFocus = false }: { apps: AppEntry[]; existing: Record<string, string>; autoFocus?: boolean }) {
  const [q, setQ] = useState("");
  const router = useRouter();
  const go = (e: React.FormEvent) => {
    e.preventDefault();
    const v = q.trim();
    if (!v) return;
    const hit = apps.find((a) => a.name.toLowerCase() === v.toLowerCase() || a.slug === v.toLowerCase());
    if (hit && existing[hit.slug]) router.push(`/apps/${hit.slug}`);
    else router.push(`/generate?q=${encodeURIComponent(v)}`);
  };
  return (
    <form onSubmit={go} className="flex w-full max-w-2xl gap-2 rounded-xl border border-line bg-panel p-1.5 focus-within:border-zinc-500">
      <input
        autoFocus={autoFocus}
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="App name or website: e.g. Calendly, pipedrive.com, Mercury…"
        className="flex-1 bg-transparent px-3 text-sm outline-none placeholder:text-zinc-500"
      />
      <button className="btn-primary" type="submit">Get guide →</button>
    </form>
  );
}

const Tab = ({ on, children, onClick }: { on: boolean; children: React.ReactNode; onClick: () => void }) => (
  <button onClick={onClick} className={`rounded-md px-2.5 py-1 text-xs ${on ? "bg-zinc-800 text-white" : "text-zinc-400 hover:text-white"}`}>{children}</button>
);

type Row = AppEntry & { status: "curated" | "agent" | "none" };

export function Library({ apps, existing }: { apps: AppEntry[]; existing: Record<string, "curated" | "agent"> }) {
  const [q, setQ] = useState("");
  const [managed, setManaged] = useState<"all" | "yes" | "no">("all");
  const [status, setStatus] = useState<"all" | "ready">("all");
  const rows: Row[] = useMemo(() => apps.map((a) => ({ ...a, status: existing[a.slug] ?? "none" })), [apps, existing]);
  const shown = rows
    .filter((r) => (q ? (r.name + r.category).toLowerCase().includes(q.toLowerCase()) : true))
    .filter((r) => (managed === "all" ? true : r.managed === managed))
    .filter((r) => (status === "all" ? true : r.status !== "none"))
    .sort((a, b) => (a.status === "curated" ? -1 : 0) - (b.status === "curated" ? -1 : 0));
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter 100 apps…" className="w-56 rounded-lg border border-line bg-panel px-3 py-1.5 text-sm outline-none focus:border-zinc-500" />
        <div className="flex rounded-lg border border-line p-0.5">
          <Tab on={managed === "all"} onClick={() => setManaged("all")}>All</Tab>
          <Tab on={managed === "no"} onClick={() => setManaged("no")}>Bring your own app</Tab>
          <Tab on={managed === "yes"} onClick={() => setManaged("yes")}>Composio-managed</Tab>
        </div>
        <div className="flex rounded-lg border border-line p-0.5">
          <Tab on={status === "all"} onClick={() => setStatus("all")}>Any status</Tab>
          <Tab on={status === "ready"} onClick={() => setStatus("ready")}>Guide ready</Tab>
        </div>
        <span className="ml-auto text-xs text-muted">{shown.length} apps</span>
      </div>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {shown.map((r) => (
          <Link
            key={r.slug}
            href={r.status === "none" ? `/generate?q=${encodeURIComponent(r.name)}` : `/apps/${r.slug}`}
            className="card group flex flex-col gap-2 p-3 hover:border-zinc-500"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-medium">{r.name}</span>
              {r.status === "curated" && <span className="chip border-emerald-500/40 text-emerald-300">verified</span>}
              {r.status === "agent" && <span className="chip border-violet-500/40 text-violet-300">agent</span>}
              {r.status === "none" && <span className="chip border-zinc-700 text-zinc-500 group-hover:text-zinc-200">generate ↗</span>}
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-muted">{r.category}</span>
              <ManagedBadge m={r.managed} />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
