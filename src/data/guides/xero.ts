import type { Guide } from "@/lib/schema";
import { CALLBACK, GENERATED_AT, inferred, snippet, sourced, src, unverified } from "./_h";

const PRICING = "https://developer.xero.com/pricing";
const FAQ = "https://developer.xero.com/faq/pricing-and-policy-updates";
const CHIFT = "https://docs.chift.eu/connectors/accounting/xero";
const NEWS = "https://www.accountingtoday.com/news/xero-shifts-to-tiered-pricing-model-for-developers";

export const xero: Guide = {
  slug: "xero",
  name: "Xero",
  website: "xero.com",
  category: "Accounting",
  oneLiner: "No review to start, but the free tier allows only 5 connected orgs. Past 50 you need a paid tier plus certification.",
  difficulty: { score: 3, label: "Hard", why: "Self-serve OAuth, but connection caps are tied to paid tiers (since March 2026)." },
  startHere: "Go to developer.xero.com/app/manage → New app → Web app, set the redirect URI to Composio's callback, and connect the Xero Demo Company first.",
  composio: {
    managed: "no",
    toolkitSlug: "xero",
    callbackUrl: CALLBACK,
    extraFields: [],
    note: "Your app's tier decides how many customers can connect.",
  },
  stages: [
    {
      key: "dev",
      title: "Dev-ready: up to 5 organisations, free",
      summary: "Free Starter tier: 5 orgs, 1,000 calls/org/day.",
      effortHours: [0.25, 1],
      waitDays: [0, 0],
      steps: [
        { title: "Create a Xero app", detail: "developer.xero.com → My Apps → New app → integration type Web app; set company/application URL and redirect URI = Composio's callback.", owner: "you", time: "10 min", url: "https://developer.xero.com/app/manage", evidence: inferred("Standard Xero developer flow; not re-read in this pass.") },
        { title: "Generate the client secret and create the Composio auth config", detail: "Copy Client ID, generate a secret, create the custom OAuth2 auth config. Add offline_access to get refresh tokens.", owner: "agent", time: "10 min", evidence: inferred("offline_access is standard for Xero OAuth 2.0; not re-cited.") },
        { title: "Connect the Demo Company and test", detail: "Use Xero's Demo Company for testing so you don't burn one of your 5 Starter connections on a test org.", owner: "agent", time: "15 min", evidence: unverified("Whether the Demo Company counts toward the March 2026 connection caps isn't stated on the pricing page (older docs excluded it from the 25-connection limit).") },
      ],
    },
    {
      key: "launch",
      title: "Launch-ready: more than 5 customers",
      summary: "Paid tiers raise the cap. Certification from Plus.",
      effortHours: [2, 40],
      waitDays: [0, 30],
      steps: [
        { title: "Upgrade to Core for up to 50 connections", detail: "$35 AUD/month, 10 GB egress included, 5,000 calls per org per day. No certification listed as a prerequisite.", owner: "you", time: "15 min", evidence: sourced([PRICING]) },
        { title: "Apply for App Certification before you need Plus", detail: "Plus (1,000 connections, $245 AUD/mo) requires App Certification. Xero recommends applying after onboarding about 10 beta customers, so start before you hit 50.", owner: "you", time: "1–3 days of prep", evidence: sourced([PRICING, CHIFT], "Certification prerequisite from Xero's pricing page; the '~10 customers' guidance via Chift's connector docs.") },
        { title: "Security assessment for Advanced/Enterprise", detail: "Advanced (10,000 connections, $1,445 AUD/mo) and Enterprise need an initial and annual security assessment, as do the Journals endpoint and bulk connections.", owner: "you", time: "weeks", evidence: sourced([PRICING]) },
        { title: "Wait for certification review", detail: "Xero reviews your app against certification checkpoints.", owner: "provider", time: "1–4 weeks", evidence: unverified("No published SLA found.") },
      ],
    },
  ],
  requirements: [
    { item: "Authorize endpoint: login.xero.com/identity/connect/authorize", stage: "dev", detail: "Live; unregistered clients are rejected immediately. OIDC discovery at identity.xero.com.", evidence: { level: "tested", sources: ["https://login.xero.com/identity/connect/authorize"], note: "Probed live from the deployed app on 2026-12-04 with a dummy client_id." } },
    { item: "Tier matching your connection count", stage: "launch", detail: "Starter 5 · Core 50 · Plus 1,000 · Advanced 10,000 · Enterprise unlimited. Apps can't share connection counts.", evidence: sourced([PRICING, FAQ]) },
    { item: "App Certification (Plus and above)", stage: "launch", detail: "Optional App Store listing at Plus/Advanced, required for Enterprise.", evidence: sourced([PRICING]) },
    { item: "Egress budget", stage: "launch", detail: "Data pulled above the included GB costs $2.40 AUD/GB. Agents that sync whole ledgers can hit this.", evidence: sourced([PRICING]) },
  ],
  blockers: [
    {
      title: "6th customer can't connect",
      symptom: "Connection fails or is refused once you're at the tier limit.",
      fix: "Upgrade to Core (50) in the developer portal, or disconnect inactive organisations via Manage Your Connections.",
      evidence: sourced([PRICING, FAQ], "Tier limits sourced; exact error behaviour unverified."),
    },
    {
      title: "Old guides say '25 connections until you're a partner'",
      symptom: "Third-party docs (and older Xero material) cite a 25-connection uncertified limit.",
      fix: "That model was replaced on 2 March 2026 by connection tiers. Plan with the current pricing page.",
      evidence: sourced([NEWS, PRICING]),
    },
    {
      title: "Certification stalls",
      symptom: "Waiting on Xero with no feedback.",
      fix: "Contact your Xero developer evangelist / partner team with your app ID and checkpoint status.",
      emailDraft: {
        to: "Xero App Partner team (via developer.xero.com → Contact)",
        subject: "App certification status: [App name] ([Client ID])",
        body: "Hi Xero Partner team,\n\nWe submitted [App name] for certification on [date] to move to the Plus tier. We currently have [N] active connections and expect [M] in the next quarter.\n\nWe've completed the certification checkpoints for [list], and our demo video is at [link]. Could you let us know the current status and anything outstanding?\n\nThanks,\n[Name]",
      },
      evidence: inferred("Contact route not confirmed."),
    },
  ],
  scopes: [
    { scope: "offline_access", purpose: "Refresh tokens", sensitivity: "basic" },
    { scope: "accounting.transactions", purpose: "Invoices, bills, payments", sensitivity: "sensitive", note: "Xero has been moving to granular scopes; check what's current for new apps" },
    { scope: "accounting.contacts", purpose: "Customers/suppliers", sensitivity: "sensitive" },
    { scope: "accounting.reports.read", purpose: "P&L, balance sheet", sensitivity: "sensitive" },
  ],
  agentKit: {
    fields: [
      { label: "Integration type", value: "Web app" },
      { label: "Redirect URI", value: CALLBACK },
      { label: "Company or application URL", value: "https://[your-domain]" },
      { label: "Starting tier", value: "Starter (5 connections) → Core when you sign customer #5" },
    ],
    composioSnippet: snippet("xero", "XERO"),
  },
  probes: [
    { check: "OIDC discovery document", url: "https://identity.xero.com/.well-known/openid-configuration", ok: true, at: "2026-12-04T15:59:08.000Z", result: "HTTP 200. authorization_endpoint=https://login.xero.com/identity/connect/authorize; token_endpoint=https://identity.xero.com/connect/token" },
    { check: "Authorize endpoint with a dummy client_id", url: "https://login.xero.com/identity/connect/authorize", ok: true, at: "2026-12-04T15:59:08.000Z", result: "HTTP 302 \u2192 login.xero.com/identity/error. Unregistered client rejected immediately." },
    { check: "Link is live", url: "https://developer.xero.com/pricing", ok: true, at: "2026-12-04T15:59:08.000Z", result: "HTTP 200; title \"Pricing \u2014 Xero Developer\"" },
  ],
  liveChecks: [{ kind: "oidc_discovery", url: "https://identity.xero.com" }, { kind: "authorize_endpoint", url: "https://login.xero.com/identity/connect/authorize" }, { kind: "url_live", url: PRICING }],
  sources: [src(PRICING, "Xero Developer: Partner plans & pricing"), src(FAQ, "Xero Developer: Pricing and policy updates FAQ"), src(CHIFT, "Chift: Xero connector docs (certification guidance)"), src(NEWS, "Accounting Today: Xero shifts to tiered pricing")],
  openQuestions: ["Does the Demo Company count toward connection caps under the 2026 tiers?", "Current granular-scope requirements for newly created apps.", "Certification review duration."],
  meta: {
    origin: "curated",
    reviewed: true,
    generatedAt: GENERATED_AT,
    verification: {
      method: "Re-checked on 2026-12-04 against Xero's developer pricing page and pricing FAQ, plus trade press on the March 2026 change.",
      confirmed: ["Live endpoint checks run from the deployed app on 2026-12-04: all passed (see probes)", "Tiers: Starter 5 (free), Core 50 ($35 AUD), Plus 1,000 ($245), Advanced 10,000 ($1,445), Enterprise unlimited", "Daily limits: 1,000/org on Starter, 5,000 on paid tiers", "Certification required from Plus; security assessment for Advanced/Enterprise", "Egress overage $2.40 AUD/GB"],
      corrected: ["The first plan said 'Xero: 25-connection cap until certified'. That's outdated since 2 March 2026: the free cap is now 5, and certification is only required from Plus (1,000)."],
      unverified: ["Demo Company counting", "Certification SLA", "Granular scope rules for new apps"],
    },
  },
};
