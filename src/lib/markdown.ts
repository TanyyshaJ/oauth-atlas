import type { Guide, Evidence } from "./schema";

export const EVIDENCE_LABEL: Record<Evidence["level"], string> = {
  tested: "✅ Tested",
  sourced: "📄 Sourced",
  inferred: "🤔 Inferred",
  unverified: "❓ Unverified",
};
export const OWNER_LABEL = { agent: "🤖 Agent can do", you: "🧑 You", provider: "⏳ Provider" } as const;

export const fmtRange = ([a, b]: [number, number], unit: "h" | "d") => {
  const u = (n: number) => (unit === "h" ? (n < 1 ? `${Math.round(n * 60)} min` : `${n} h`) : n === 0 ? "none" : `${n} d`);
  if (a === b) return u(a);
  if (unit === "h" && b < 1) return `${Math.round(a * 60)}–${Math.round(b * 60)} min`;
  if (unit === "d" && a === 0) return `0–${b} d`;
  return `${unit === "h" && a < 1 ? `${Math.round(a * 60)} min` : a}–${u(b)}`;
};

const ev = (e: Evidence) => `${EVIDENCE_LABEL[e.level]}${e.sources.length ? ` ([source](${e.sources[0]}))` : ""}${e.note ? ` — ${e.note}` : ""}`;

export function guideToMarkdown(g: Guide, baseUrl = ""): string {
  const L: string[] = [];
  L.push(`# ${g.name}: OAuth app setup guide`, "");
  L.push(`> ${g.oneLiner}`, "");
  L.push(`**Difficulty:** ${g.difficulty.label} (${g.difficulty.score}/5). ${g.difficulty.why}`, "");
  for (const s of g.stages) L.push(`- **${s.title}:** ${fmtRange(s.effortHours, "h")} hands-on · wait ${fmtRange(s.waitDays, "d")}`);
  L.push("", `**Start here:** ${g.startHere}`, "");
  L.push(`**Composio:** managed OAuth ${g.composio.managed === "yes" ? "available" : g.composio.managed === "no" ? "not available (bring your own app)" : "unknown"}. Redirect URI: \`${g.composio.callbackUrl}\`. ${g.composio.note}`, "");
  for (const s of g.stages) {
    L.push(`## ${s.title}`, "", s.summary, "");
    s.steps.forEach((st, i) => {
      L.push(`${i + 1}. [ ] **${st.title}** · ${OWNER_LABEL[st.owner]}${st.time ? ` · ${st.time}` : ""}`);
      L.push(`   ${st.detail}${st.url ? ` ([link](${st.url}))` : ""}`);
      L.push(`   _${ev(st.evidence)}_`);
    });
    L.push("");
  }
  L.push("## Requirements", "");
  for (const r of g.requirements) L.push(`- **${r.item}** (${r.stage === "dev" ? "Dev-ready" : "Launch-ready"}): ${r.detail} _${ev(r.evidence)}_`);
  L.push("", "## Blockers and how to get unblocked", "");
  for (const b of g.blockers) {
    L.push(`### ${b.title}`, `- **Symptom:** ${b.symptom}`, `- **Fix:** ${b.fix}`);
    if (b.workaround) L.push(`- **Keep moving:** ${b.workaround}`);
    L.push(`- _${ev(b.evidence)}_`);
    if (b.emailDraft) L.push("", `<details><summary>Email draft to ${b.emailDraft.to}</summary>`, "", `**Subject:** ${b.emailDraft.subject}`, "", "```", b.emailDraft.body, "```", "</details>");
    L.push("");
  }
  if (g.scopes.length) {
    L.push("## Scopes", "", "| Scope | Purpose | Sensitivity |", "|---|---|---|");
    for (const s of g.scopes) L.push(`| \`${s.scope}\` | ${s.purpose}${s.note ? ` (${s.note})` : ""} | ${s.sensitivity} |`);
    L.push("");
  }
  L.push("## Agent kit", "");
  for (const f of g.agentKit.fields) L.push(`- **${f.label}:** \`${f.value}\`${f.note ? ` (${f.note})` : ""}`);
  if (g.agentKit.scopeJustification) L.push("", "**Scope justification draft:**", "", "> " + g.agentKit.scopeJustification.replace(/\n/g, "\n> "));
  L.push("", "```ts", g.agentKit.composioSnippet, "```", "");
  if (g.probes.length) {
    L.push("## What the agent tested", "");
    for (const p of g.probes) L.push(`- ${p.ok ? "✅" : "⚠️"} **${p.check}** \`${p.url.split("?")[0]}\`: ${p.result}`);
    L.push("");
  }
  if (g.openQuestions.length) L.push("## Open questions", "", ...g.openQuestions.map((q) => `- ${q}`), "");
  L.push("## Sources", "", ...g.sources.map((s) => `- [${s.title}](${s.url})${s.checkedAt ? ` (checked ${s.checkedAt})` : ""}`), "");
  L.push(`---`, `_${g.meta.origin === "curated" ? "Human-verified guide" : `Agent-generated guide (${g.meta.model}), not human-reviewed`}. Generated ${g.meta.generatedAt.slice(0, 10)}.${baseUrl ? ` Live version: ${baseUrl}/apps/${g.slug}` : ""}_`);
  return L.join("\n");
}
