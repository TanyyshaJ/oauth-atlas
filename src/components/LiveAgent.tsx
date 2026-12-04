"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { AgentEvent } from "@/lib/agent";

type Line = { t: number; e: AgentEvent };

const host = (u: string) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return u; } };

function render(e: AgentEvent) {
  switch (e.type) {
    case "status": return { icon: "●", cls: "text-zinc-300", text: e.message };
    case "search": return { icon: "⌕", cls: "text-sky-300", text: `Searching: “${e.query}”` };
    case "search_results": return { icon: "↳", cls: "text-zinc-500", text: e.results.length ? e.results.map((r) => host(r.url)).join(" · ") : "no results" };
    case "fetch": return { icon: "⇣", cls: "text-sky-300", text: `Reading ${e.url}` };
    case "fetch_done": return { icon: e.ok ? "↳" : "✗", cls: e.ok ? "text-zinc-500" : "text-rose-300", text: e.ok ? `read: ${e.title ?? host(e.url)}` : e.title ?? "fetch failed" };
    case "probe_start": return { icon: "⚡", cls: "text-emerald-300", text: `Probing (${e.kind.replace("_", " ")}): ${e.url}` };
    case "probe": return { icon: e.probe.ok ? "✓" : "!", cls: e.probe.ok ? "text-emerald-300" : "text-amber-300", text: `${e.probe.check}: ${e.probe.result}` };
    case "note": return { icon: "✎", cls: "text-zinc-400 italic", text: e.text };
    case "audit": return { icon: "⚖", cls: "text-violet-300", text: `Evidence audit: ${e.downgraded} claim(s) downgraded${e.notes.length ? `: ${e.notes.slice(0, 4).join("; ")}` : " (all citations check out)"}` };
    case "done": return { icon: "✓", cls: "text-emerald-300", text: "Guide ready." };
    case "error": return { icon: "✗", cls: "text-rose-300", text: e.message };
  }
}

export default function LiveAgent({ query }: { query: string }) {
  const [lines, setLines] = useState<Line[]>([]);
  const [slug, setSlug] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const started = useRef(false);
  const t0 = useRef(Date.now());
  const [now, setNow] = useState(Date.now());
  const router = useRouter();
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (started.current || !query) return;
    started.current = true;
    (async () => {
      try {
        const res = await fetch("/api/generate", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ query }) });
        if (!res.ok || !res.body) {
          const j = await res.json().catch(() => ({}));
          throw new Error(j.error ?? `HTTP ${res.status}`);
        }
        const reader = res.body.getReader();
        const dec = new TextDecoder();
        let buf = "";
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          buf += dec.decode(value, { stream: true });
          const parts = buf.split("\n\n");
          buf = parts.pop() ?? "";
          for (const p of parts) {
            const line = p.split("\n").find((l) => l.startsWith("data: "));
            if (!line) continue;
            const e = JSON.parse(line.slice(6)) as AgentEvent;
            setLines((ls) => [...ls, { t: Date.now(), e }]);
            if (e.type === "done") { setSlug(e.slug); setTimeout(() => router.push(`/apps/${e.slug}`), 1800); }
            if (e.type === "error") setFailed(true);
          }
        }
      } catch (err) {
        setFailed(true);
        setLines((ls) => [...ls, { t: Date.now(), e: { type: "error", message: (err as Error).message } }]);
      }
    })();
  }, [query, router]);

  useEffect(() => {
    if (slug || failed) return;
    const i = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(i);
  }, [slug, failed]);
  useEffect(() => {
    end.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [lines.length]);

  const count = (k: AgentEvent["type"]) => lines.filter((l) => l.e.type === k).length;
  const running = !slug && !failed;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[["searches", count("search")], ["pages read", count("fetch_done")], ["endpoints probed", count("probe")], ["elapsed", `${Math.round((now - t0.current) / 1000)}s`]].map(([k, v]) => (
          <div key={k} className="card px-3 py-2"><div className="label">{k}</div><div className="font-mono text-lg">{v}</div></div>
        ))}
      </div>
      <div className="card overflow-hidden">
        <div className="flex items-center gap-2 border-b border-line px-4 py-2">
          <span className={`h-2 w-2 rounded-full ${running ? "animate-pulse bg-emerald-400" : failed ? "bg-rose-400" : "bg-zinc-500"}`} />
          <span className="label">agent log</span>
        </div>
        <div className="max-h-[60vh] space-y-1.5 overflow-y-auto p-4 font-mono text-[12.5px] leading-5">
          {lines.map((l, i) => {
            const r = render(l.e);
            return (
              <div key={i} className={`flex gap-3 ${r.cls}`}>
                <span className="w-10 shrink-0 text-zinc-600">{Math.round((l.t - t0.current) / 1000)}s</span>
                <span className="w-3 shrink-0">{r.icon}</span>
                <span className="break-words">{r.text}</span>
              </div>
            );
          })}
          {running && <div className="flex gap-3 text-zinc-600"><span className="w-10" /><span className="animate-pulse">▍</span></div>}
          <div ref={end} />
        </div>
      </div>
      {slug && <a href={`/apps/${slug}`} className="btn-primary">Open the guide →</a>}
    </div>
  );
}
