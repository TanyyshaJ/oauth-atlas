import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { GuideDraft, type Guide, type Probe, type Evidence } from "./schema";
import { runProbe, type ProbeKind } from "./probe";
import { COMPOSIO_CALLBACK_URL, COMPOSIO_SNAPSHOT_DATE, composioStatus } from "@/data/composio";
import { APPS, slugify } from "@/data/apps";

export type AgentEvent =
  | { type: "status"; message: string }
  | { type: "search"; query: string }
  | { type: "search_results"; query: string; results: { title: string; url: string }[] }
  | { type: "fetch"; url: string }
  | { type: "fetch_done"; url: string; ok: boolean; title?: string }
  | { type: "probe_start"; kind: string; url: string }
  | { type: "probe"; probe: Probe }
  | { type: "note"; text: string }
  | { type: "audit"; downgraded: number; notes: string[] }
  | { type: "done"; slug: string }
  | { type: "error"; message: string };

export const MODEL = process.env.ANTHROPIC_MODEL || "claude-sonnet-5-5";

/** Resolve free text ("notion", "https://www.notion.so") to a name + website + slug. */
export function resolveQuery(q: string) {
  const raw = q.trim();
  const looksUrl = /^(https?:\/\/)?([a-z0-9-]+\.)+[a-z]{2,}(\/\S*)?$/i.test(raw);
  const host = looksUrl ? new URL(raw.startsWith("http") ? raw : `https://${raw}`).hostname.replace(/^www\./, "") : null;
  const known = APPS.find(
    (a) => a.name.toLowerCase() === raw.toLowerCase() || a.slug === slugify(raw) || (host && (a.website === host || host.endsWith(a.website))),
  );
  if (known) return { name: known.name, website: known.website, slug: known.slug, known: true };
  const name = host ? host.split(".").slice(-2, -1)[0].replace(/^./, (c) => c.toUpperCase()) : raw;
  return { name, website: host ?? "", slug: slugify(host ? host.split(".").slice(-2, -1)[0] : raw), known: false };
}

const SYSTEM = `You are the research agent behind "OAuth Atlas", a library of setup guides that help developers building AI agents get a provider OAuth app created and approved, so their users can connect that app through Composio.

Context you must understand:
- A *provider OAuth app* is the client (client_id/secret, redirect URIs, scopes, branding) a developer registers with the provider (Google, Slack...). Their end users authorize that app; each authorization becomes a Composio *connected account*. Composio stores the app's credentials in an *auth config*.
- Composio offers *managed OAuth* (Composio's own app) for some toolkits. If managed is available, a developer can launch immediately on Composio's app and switch to their own app later (for branding on the consent screen, custom scopes, own rate-limit quota). If not, they must bring their own app before anyone can connect.
- Composio redirect URI to register with the provider: ${COMPOSIO_CALLBACK_URL} (note: some Composio docs show an /api/v3.1/ variant; tell developers to copy the exact callback their Composio dashboard displays).
- Composio toolkit docs live at https://docs.composio.dev/toolkits/<slug> (slug is usually the lowercase name without spaces, e.g. googlecalendar). Their FAQ often lists extra fields (subdomain, region) and gotchas.

The developer's real question: "When can my users connect, how much work is it, and what could block me?" So always split the journey into two stages:
1. dev  = "Dev-ready": the app works for the developer and a few test users (often minutes, sometimes needs a dev account, sandbox or paid tier).
2. launch = "Launch-ready": any external user can connect without warnings or caps (may need app review, security assessment, business verification, marketplace listing, partner program, paid tier, domain verification...).
Separate hands-on effort (hours) from calendar waiting on the provider (days). Be realistic; give ranges; if the provider publishes review times, use them.

Research procedure (be efficient: aim for 4-7 searches, 4-8 fetches total):
1. Find the provider's official docs for: creating/registering an OAuth app, the authorization endpoint, scopes, and any review/verification/approval or distribution policy. Prefer official developer docs over blogs. Also look for pricing or plan gates on API access, and limits on unapproved apps (user caps, test-mode restrictions, "unverified app" screens).
2. Fetch the Composio toolkit page for this app if it exists.
3. Use the probe_endpoint tool at least twice to observe reality: e.g. oidc_discovery on the issuer, authorize_endpoint on the real authorize URL (we send a dummy client_id and Composio's redirect URI; a provider error like invalid_client proves the endpoint is live and enforces registration), url_live on the developer console / app-registration page. Report probe findings honestly; a failed probe is evidence too.
4. Call submit_guide exactly once with the complete guide.

Evidence rules (critical; an auditor will check them and downgrade violations):
- "sourced": only when a URL you actually retrieved (search result or fetched page) states it. Put those URLs in evidence.sources.
- "tested": only for things observed by a probe_endpoint call in this run; include the probed URL in evidence.sources.
- "inferred": reasoned from patterns or adjacent evidence. Say why in note.
- "unverified": plausible but not confirmed; also add it to openQuestions.
Never invent URLs. Never claim something was tested if you did not probe it. It is better to say "unverified" than to sound confident.

Writing rules (BE TERSE: developers skim. oneLiner ≤ 25 words; difficulty.why ≤ 20 words; stage summary ≤ 12 words; step title ≤ 8 words and detail ≤ 2 short sentences; requirement detail ≤ 15 words; blocker symptom/fix/workaround ≤ 2 sentences each; no filler or repetition):
- Steps are concrete: exact console URL, menu path, field names, values to enter. Mark owner: "agent" when an agent can do or prepare it (drafting text, choosing scopes, filling values, generating code, checking links), "you" when it needs the developer's account, identity, payment, legal acceptance or judgment, "provider" when waiting on the provider.
- difficulty: 1 Easy (self-serve, minutes, no review) · 2 Moderate (some setup or a lightweight review) · 3 Hard (formal review or business verification, days–weeks) · 4–5 Very hard (security assessment, paid tiers, partner programs, long or opaque reviews).
- Blockers: the realistic ways developers get stuck (rejection reasons, error messages, caps). For each give symptom, fix, a workaround (mention Composio managed auth only if it is actually available), and when the fix involves contacting the provider, an emailDraft the developer can send as-is (placeholders in [brackets]).
- agentKit.fields: prefilled values for the provider's registration form (app name placeholder, redirect URI = Composio callback, homepage/privacy URL placeholders, recommended scopes...). scopeJustification: draft reviewer-facing text if the provider has a review. composioSnippet: short TypeScript using @composio/core that creates an auth config with use_custom_auth (OAUTH2, client_id/client_secret from env) and initiates a connection.
- Keep scopes minimal and say which trigger review.
- If the app does not support OAuth 2.0 at all, say so plainly in oneLiner and startHere, set difficulty from what is known, and explain the alternative (API key etc.).
- Today's date is ${new Date().toISOString().slice(0, 10)}. Mention when policies are recent or changing.`;

const probeTool: Anthropic.Tool = {
  name: "probe_endpoint",
  description:
    "Make a real, credential-free HTTP request to a provider endpoint and return what was observed. kinds: oidc_discovery (pass issuer base URL), authorize_endpoint (pass the provider's OAuth authorize URL; we add a dummy client_id, Composio's redirect_uri, response_type=code), url_live (any https URL such as the developer console or a doc page).",
  input_schema: {
    type: "object",
    properties: {
      kind: { type: "string", enum: ["oidc_discovery", "authorize_endpoint", "url_live"] },
      url: { type: "string" },
    },
    required: ["kind", "url"],
  },
};

function guideJsonSchema() {
  const s = z.toJSONSchema(GuideDraft, { target: "draft-7", io: "input" }) as Record<string, unknown>;
  delete s.$schema;
  return s as Anthropic.Tool.InputSchema;
}

const normUrl = (u: string) => {
  try {
    const x = new URL(u);
    return (x.hostname.replace(/^www\./, "") + x.pathname.replace(/\/$/, "")).toLowerCase();
  } catch {
    return u.toLowerCase();
  }
};

/**
 * Evidence auditor: deterministic, not an LLM. Downgrades any claim whose citation the agent
 * never actually retrieved, and any "tested" claim with no matching probe.
 */
export function auditGuide(draft: GuideDraft, seen: Set<string>, probes: Probe[]) {
  let downgraded = 0;
  const notes: string[] = [];
  const probed = new Set(probes.map((p) => normUrl(p.url.split("?")[0])));
  const fix = (ev: Evidence, where: string) => {
    const before = ev.sources.length;
    ev.sources = ev.sources.filter((s) => seen.has(normUrl(s)) || probed.has(normUrl(s.split("?")[0])));
    if (ev.sources.length < before) notes.push(`${where}: removed ${before - ev.sources.length} citation(s) the agent never retrieved`);
    if (ev.level === "tested" && !ev.sources.some((s) => probed.has(normUrl(s.split("?")[0])))) {
      ev.level = ev.sources.length ? "sourced" : "inferred";
      ev.note = `${ev.note ? ev.note + " " : ""}[auditor: no matching probe, downgraded from tested]`;
      downgraded++;
      notes.push(`${where}: "tested" without a matching probe → ${ev.level}`);
    } else if (ev.level === "sourced" && ev.sources.length === 0) {
      ev.level = "inferred";
      ev.note = `${ev.note ? ev.note + " " : ""}[auditor: cited source was not retrieved, downgraded from sourced]`;
      downgraded++;
      notes.push(`${where}: "sourced" without a retrieved source → inferred`);
    }
  };
  draft.stages.forEach((st) => st.steps.forEach((s, i) => fix(s.evidence, `${st.key} step ${i + 1}`)));
  draft.requirements.forEach((r, i) => fix(r.evidence, `requirement ${i + 1}`));
  draft.blockers.forEach((b, i) => fix(b.evidence, `blocker ${i + 1}`));
  draft.sources = draft.sources.filter((s) => seen.has(normUrl(s.url)) || probed.has(normUrl(s.url)));
  return { downgraded, notes };
}

export async function generateGuide(query: string, emit: (e: AgentEvent) => void): Promise<Guide> {
  const started = Date.now();
  if (!process.env.ANTHROPIC_API_KEY) throw new Error("ANTHROPIC_API_KEY is not configured on the server.");
  const client = new Anthropic();
  const r = resolveQuery(query);
  const cs = composioStatus(r.name === "X (Twitter)" ? "Twitter" : r.name);
  emit({ type: "status", message: `Resolved "${query}" → ${r.name}${r.website ? ` (${r.website})` : ""}. Composio managed OAuth: ${cs.managed}${cs.match ? ` (directory entry "${cs.match}")` : " (not found in directory snapshot; agent will check)"}.` });

  const seen = new Set<string>();
  const probes: Probe[] = [];
  const messages: Anthropic.MessageParam[] = [
    {
      role: "user",
      content: `Build the setup guide for: ${r.name}${r.website ? ` (website: ${r.website})` : ""}. User's original input: "${query}".
Composio directory snapshot (${COMPOSIO_SNAPSHOT_DATE}): managed OAuth = ${cs.managed}${cs.match ? ` (entry "${cs.match}")` : ""}. Set composio.managed accordingly unless you find newer evidence on the Composio toolkit page.`,
    },
  ];
  const tools: Anthropic.ToolUnion[] = [
    { type: "web_search_20250305", name: "web_search", max_uses: 8 },
    { type: "web_fetch_20250910", name: "web_fetch", max_uses: 10, max_content_tokens: 9000 },
    probeTool,
    { name: "submit_guide", description: "Submit the finished guide. Call once, at the end.", input_schema: guideJsonSchema() },
  ];

  for (let turn = 0; turn < 14; turn++) {
    const stream = client.messages.stream({ model: MODEL, max_tokens: 20000, system: SYSTEM, tools, messages });
    const pendingQueries = new Map<string, string>();
    stream.on("contentBlock", (b) => {
      if (b.type === "server_tool_use") {
        const inp = b.input as { query?: string; url?: string };
        if (b.name === "web_search" && inp.query) {
          pendingQueries.set(b.id, inp.query);
          emit({ type: "search", query: inp.query });
        }
        if (b.name === "web_fetch" && inp.url) emit({ type: "fetch", url: inp.url });
      } else if (b.type === "web_search_tool_result") {
        const results = Array.isArray(b.content) ? b.content.map((x) => ({ title: x.title, url: x.url })) : [];
        results.forEach((x) => seen.add(normUrl(x.url)));
        emit({ type: "search_results", query: pendingQueries.get(b.tool_use_id) ?? "", results: results.slice(0, 5) });
      } else if (b.type === "web_fetch_tool_result") {
        const c = b.content;
        if (c.type === "web_fetch_result") {
          seen.add(normUrl(c.url));
          emit({ type: "fetch_done", url: c.url, ok: true, title: c.content?.title ?? undefined });
        } else emit({ type: "fetch_done", url: "", ok: false, title: `fetch error: ${c.error_code}` });
      } else if (b.type === "text" && b.text.trim()) {
        emit({ type: "note", text: b.text.trim().slice(0, 400) });
      } else if (b.type === "tool_use" && b.name === "submit_guide") {
        emit({ type: "status", message: "Writing the guide…" });
      }
    });
    const msg = await stream.finalMessage();
    messages.push({ role: "assistant", content: msg.content });

    if (msg.stop_reason === "pause_turn") continue;
    if (msg.stop_reason === "max_tokens") throw new Error("The model ran out of output tokens while writing the guide.");

    const uses = msg.content.filter((b): b is Anthropic.ToolUseBlock => b.type === "tool_use");
    if (uses.length === 0) {
      messages.push({ role: "user", content: "Please call submit_guide now with the complete guide." });
      continue;
    }
    const results: Anthropic.ToolResultBlockParam[] = [];
    for (const u of uses) {
      if (u.name === "probe_endpoint") {
        const { kind, url } = u.input as { kind: ProbeKind; url: string };
        emit({ type: "probe_start", kind, url });
        const p = await runProbe(kind, url);
        probes.push(p);
        emit({ type: "probe", probe: p });
        results.push({ type: "tool_result", tool_use_id: u.id, content: JSON.stringify(p) });
      } else if (u.name === "submit_guide") {
        const parsed = GuideDraft.safeParse(u.input);
        if (!parsed.success) {
          emit({ type: "status", message: "Guide failed schema validation, asking the agent to fix it…" });
          results.push({ type: "tool_result", tool_use_id: u.id, is_error: true, content: `Schema errors, fix and resubmit: ${JSON.stringify(parsed.error.issues.slice(0, 15))}` });
          continue;
        }
        const draft = parsed.data;
        emit({ type: "status", message: "Auditing evidence: checking every citation was actually retrieved and every 'tested' claim has a probe…" });
        const audit = auditGuide(draft, seen, probes);
        emit({ type: "audit", ...audit });
        const now = new Date().toISOString();
        return {
          ...draft,
          slug: r.slug,
          probes,
          liveChecks: probes.filter((p) => p.ok).slice(0, 4).map((p) => ({ kind: (p.check.startsWith("OIDC") ? "oidc_discovery" : p.check.startsWith("Authorize") ? "authorize_endpoint" : "url_live") as ProbeKind, url: p.check.startsWith("Authorize") ? p.url.split("?")[0] : p.url })),
          sources: draft.sources.map((s) => ({ ...s, checkedAt: s.checkedAt ?? now.slice(0, 10) })),
          meta: { origin: "agent", reviewed: false, generatedAt: now, model: MODEL, durationSec: Math.round((Date.now() - started) / 1000), audit },
        };
      }
    }
    messages.push({ role: "user", content: results });
  }
  throw new Error("The agent did not finish within its step budget.");
}
