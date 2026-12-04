import { z } from "zod";

/**
 * Evidence is attached to every claim so a developer can see *how we know*.
 * - tested:     an automated probe or a hands-on setup attempt observed it
 * - sourced:    an official/primary source we actually retrieved says it
 * - inferred:   reasoned from related evidence or general provider patterns
 * - unverified: we could not confirm it; treat as an open question
 */
export const EvidenceLevel = z.enum(["tested", "sourced", "inferred", "unverified"]);
export type EvidenceLevel = z.infer<typeof EvidenceLevel>;

export const Evidence = z.object({
  level: EvidenceLevel,
  sources: z.array(z.string()).default([]).describe("URLs that support the claim. Must be URLs you actually retrieved."),
  note: z.string().optional().describe("Short note: what exactly was observed or why it is uncertain."),
});
export type Evidence = z.infer<typeof Evidence>;

export const Owner = z.enum(["agent", "you", "provider"]);
export type Owner = z.infer<typeof Owner>;

export const Step = z.object({
  title: z.string().describe("Imperative, short. e.g. 'Create the OAuth app in the developer console'"),
  detail: z.string().describe("What to do, concretely, including exact menu paths and field values where known."),
  owner: Owner.describe("agent = an agent can do/prepare it for you; you = needs your identity, account, legal consent or judgment; provider = waiting on the provider"),
  time: z.string().optional().describe("e.g. '10 min', '1–3 days'"),
  url: z.string().optional().describe("Direct link to the console page or doc for this step"),
  evidence: Evidence,
});
export type Step = z.infer<typeof Step>;

export const Range = z.tuple([z.number(), z.number()]);

export const Stage = z.object({
  key: z.enum(["dev", "launch"]),
  title: z.string().describe("dev: 'Dev-ready: works for you and test users'. launch: 'Launch-ready: any user can connect'"),
  summary: z.string(),
  effortHours: Range.describe("Hands-on work in hours [min,max]"),
  waitDays: Range.describe("Calendar days waiting on the provider [min,max]; [0,0] if none"),
  steps: z.array(Step),
});
export type Stage = z.infer<typeof Stage>;

export const Requirement = z.object({
  item: z.string().describe("e.g. 'Public privacy policy URL on a domain you own'"),
  stage: z.enum(["dev", "launch"]),
  detail: z.string(),
  evidence: Evidence,
});

export const EmailDraft = z.object({
  to: z.string().describe("Where to send it: an address, a support form URL, or a team name"),
  subject: z.string(),
  body: z.string(),
});

export const Blocker = z.object({
  title: z.string(),
  symptom: z.string().describe("How the developer will recognise it (error message, rejection email, UI state)"),
  fix: z.string(),
  workaround: z.string().optional().describe("How to keep moving while blocked, e.g. use Composio-managed auth meanwhile"),
  emailDraft: EmailDraft.optional(),
  evidence: Evidence,
});
export type Blocker = z.infer<typeof Blocker>;

export const Scope = z.object({
  scope: z.string(),
  purpose: z.string(),
  sensitivity: z.enum(["basic", "sensitive", "restricted", "unknown"]),
  note: z.string().optional(),
});

export const Probe = z.object({
  check: z.string(),
  url: z.string(),
  ok: z.boolean(),
  result: z.string(),
  at: z.string(),
});
export type Probe = z.infer<typeof Probe>;

export const Guide = z.object({
  slug: z.string(),
  name: z.string(),
  website: z.string(),
  category: z.string(),
  oneLiner: z.string().describe("One sentence verdict a developer can act on."),
  difficulty: z.object({
    score: z.number().int().min(1).max(5),
    label: z.enum(["Easy", "Moderate", "Hard", "Very hard"]),
    why: z.string(),
  }),
  startHere: z.string().describe("The single first action to take, with link."),
  composio: z.object({
    managed: z.enum(["yes", "no", "unknown"]).describe("Is Composio-managed OAuth available for this toolkit?"),
    toolkitSlug: z.string().optional(),
    callbackUrl: z.string(),
    extraFields: z.array(z.string()).default([]).describe("Fields Composio asks for besides client id/secret, e.g. subdomain"),
    note: z.string(),
  }),
  stages: z.array(Stage),
  requirements: z.array(Requirement),
  blockers: z.array(Blocker),
  scopes: z.array(Scope),
  agentKit: z.object({
    fields: z.array(z.object({ label: z.string(), value: z.string(), note: z.string().optional() })).describe("Prefilled values for the provider's app-registration form"),
    scopeJustification: z.string().optional().describe("Draft text for the provider's review form explaining why each scope is needed"),
    composioSnippet: z.string(),
  }),
  probes: z.array(Probe).default([]),
  liveChecks: z
    .array(z.object({ kind: z.enum(["oidc_discovery", "authorize_endpoint", "url_live"]), url: z.string() }))
    .default([])
    .describe("Endpoint checks anyone can re-run from the guide page"),
  sources: z.array(z.object({ url: z.string(), title: z.string(), checkedAt: z.string().optional() })),
  openQuestions: z.array(z.string()).default([]),
  meta: z.object({
    origin: z.enum(["curated", "agent"]),
    reviewed: z.boolean(),
    generatedAt: z.string(),
    model: z.string().optional(),
    durationSec: z.number().optional(),
    audit: z
      .object({ downgraded: z.number(), notes: z.array(z.string()) })
      .optional()
      .describe("Filled by the evidence auditor, not by the model"),
    verification: z
      .object({
        method: z.string(),
        confirmed: z.array(z.string()),
        corrected: z.array(z.string()),
        unverified: z.array(z.string()),
      })
      .optional(),
  }),
});
export type Guide = z.infer<typeof Guide>;

/** Schema the model fills in (meta/probes/slug are added server-side). */
export const GuideDraft = Guide.omit({ meta: true, probes: true, slug: true, liveChecks: true });
export type GuideDraft = z.infer<typeof GuideDraft>;
