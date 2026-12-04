import type { Guide } from "@/lib/schema";
import { CALLBACK, GENERATED_AT, inferred, snippet, sourced, src, unverified } from "./_h";

const PUB = "https://developers.notion.com/guides/connections-and-tokens/public-integrations/overview";
const AUTH = "https://developers.notion.com/docs/authorization";
const SCOPED = "https://developers.notion.com/guides/connections-and-tokens/oauth-integrations/overview";
const CMP = "https://composio.dev/auth/notion";
const PORTAL = "https://app.notion.com/developers/connections";

export const notion: Guide = {
  slug: "notion",
  name: "Notion",
  website: "notion.so",
  category: "Productivity",
  oneLiner: "No review. Any workspace can connect as soon as the app exists. One catch: installation scope can't be changed later.",
  difficulty: { score: 1, label: "Easy", why: "Works as soon as credentials and the redirect URI are set. Review is only for a Marketplace listing." },
  startHere: "Open Notion's Developer portal → Public connections → Create new connection, choose installation scope 'Any workspace', and add Composio's callback as a redirect URI.",
  composio: {
    managed: "yes",
    toolkitSlug: "notion",
    callbackUrl: CALLBACK,
    extraFields: [],
    note: "",
  },
  stages: [
    {
      key: "dev",
      title: "Dev-ready: you can authorize your workspace",
      summary: "Works as soon as it's created.",
      effortHours: [0.25, 0.5],
      waitDays: [0, 0],
      steps: [
        { title: "Create a public connection", detail: "Developer portal → Build → Public connections → Create new connection. Enter the connection name, development workspace and redirect URI(s). Notion's portal also asks for company name, website, privacy policy, terms and support email for public connections.", owner: "you", time: "10 min", url: PORTAL, evidence: sourced([PUB, CMP], "Organisation fields per Composio's Notion guide; Notion's own page lists name/workspace/redirect.") },
        { title: "Pick installation scope carefully", detail: "'Any workspace' makes it Marketplace-eligible. 'Selected workspaces' can't be listed. Scope can't be changed after creation: you'd have to create a new connection.", owner: "you", time: "1 min", evidence: sourced([PUB, SCOPED]) },
        { title: "Register Composio's redirect URI exactly", detail: "HTTPS, exact match, no trailing slash, no fragments or wildcards.", owner: "agent", time: "2 min", evidence: sourced([CMP]) },
        { title: "Create the Composio auth config and connect", detail: "Users choose which pages to share in Notion's page picker. Each user in a workspace authorizes individually.", owner: "agent", time: "5 min", evidence: sourced([PUB]) },
      ],
    },
    {
      key: "launch",
      title: "Launch-ready: any workspace can connect",
      summary: "Already true. Marketplace listing is optional (security review).",
      effortHours: [0.5, 8],
      waitDays: [0, 21],
      steps: [
        { title: "Teach users the page picker", detail: "Your agent only sees pages the user shares during authorization. Add onboarding copy telling them which pages/databases to select.", owner: "agent", time: "30 min", evidence: sourced([PUB]) },
        { title: "Optional: list on the Notion Marketplace", detail: "Public connections must pass a Notion security review before listing. Listing details are managed in the Listings section.", owner: "you", time: "half a day", evidence: sourced([PUB, AUTH]) },
        { title: "Wait for Marketplace review (only if listing)", detail: "Review duration isn't published.", owner: "provider", time: "1–3 weeks", evidence: unverified("Estimate only.") },
      ],
    },
  ],
  requirements: [
    { item: "Authorize endpoint: api.notion.com/v1/oauth/authorize", stage: "dev", detail: "Live; forwards to Notion's install page. A wrong client_id isn't caught up front.", evidence: { level: "tested", sources: ["https://api.notion.com/v1/oauth/authorize"], note: "Probed live from the deployed app on 2026-12-04 with a dummy client_id." } },
    { item: "Installation scope = Any workspace", stage: "dev", detail: "Needed for multi-customer use and Marketplace eligibility; immutable.", evidence: sourced([PUB, SCOPED]) },
    { item: "Public-facing org details", stage: "dev", detail: "Company name, website, privacy policy, terms, support email.", evidence: sourced([CMP]) },
    { item: "Security review (Marketplace only)", stage: "launch", detail: "Not needed to use OAuth.", evidence: sourced([PUB, AUTH]) },
  ],
  blockers: [
    {
      title: "Agent can't find the user's pages",
      symptom: "API returns empty search results or object_not_found.",
      fix: "The user didn't share those pages in the picker. Have them re-run the connection or add the connection to the page from Notion's ••• → Connections menu.",
      evidence: inferred("Behaviour follows from the page-picker model; error name not re-verified.", [PUB]),
    },
    {
      title: "Created the connection with the wrong installation scope",
      symptom: "Can't list on Marketplace / other workspaces can't install.",
      fix: "Create a new public connection with 'Any workspace' and migrate users. Scope can't be edited.",
      evidence: sourced([PUB, SCOPED]),
    },
  ],
  scopes: [{ scope: "(capabilities)", purpose: "Notion uses capabilities (read/update/insert content, read user info) set on the connection instead of OAuth scope strings", sensitivity: "unknown", note: "set them in the portal" }],
  agentKit: {
    fields: [
      { label: "Installation scope", value: "Any workspace" },
      { label: "Redirect URI", value: CALLBACK },
      { label: "Website / Privacy / Terms", value: "https://[your-domain] · /privacy · /terms" },
      { label: "Support email", value: "support@[your-domain]" },
    ],
    composioSnippet: snippet("notion", "NOTION"),
  },
  probes: [
    { check: "Authorize endpoint with a dummy client_id", url: "https://api.notion.com/v1/oauth/authorize", ok: true, at: "2026-12-04T15:59:08.000Z", result: "HTTP 302 \u2192 app.notion.com/install-integration. Unregistered client_id not rejected up front." },
    { check: "Link is live", url: "https://developers.notion.com/guides/connections-and-tokens/public-integrations/overview", ok: true, at: "2026-12-04T15:59:08.000Z", result: "HTTP 200; title \"Create a public Notion integration\"" },
  ],
  liveChecks: [{ kind: "authorize_endpoint", url: "https://api.notion.com/v1/oauth/authorize" }, { kind: "url_live", url: PUB }],
  sources: [src(PUB, "Notion: Public integrations overview"), src(AUTH, "Notion: Authorization"), src(SCOPED, "Notion: OAuth integrations (installation scope)"), src(CMP, "Composio: Create Notion OAuth credentials")],
  openQuestions: ["Exact capability names in the current portal.", "Marketplace security review duration."],
  meta: {
    origin: "curated",
    reviewed: true,
    generatedAt: GENERATED_AT,
    verification: {
      method: "Re-checked on 2026-12-04 against developers.notion.com (public integrations, authorization, OAuth integrations) and Composio's Notion setup page.",
      confirmed: ["Live endpoint checks run from the deployed app on 2026-12-04: all passed (see probes)", "OAuth works with no review once credentials + redirect URI are set", "Installation scope is immutable; Any workspace = Marketplace-eligible", "Marketplace listing requires a Notion security review", "Each user authorizes individually and selects pages"],
      corrected: ["Notion renamed 'integrations' to 'connections' in the Developer portal (app.notion.com/developers), and older notion.so/my-integrations steps were updated."],
      unverified: ["Required org fields come from Composio's page, not Notion's", "Marketplace review time"],
    },
  },
};
