import type { Guide } from "@/lib/schema";
import { CALLBACK, GENERATED_AT, inferred, snippet, sourced, src, unverified } from "./_h";

const PRICING = "https://docs.x.com/x-api/getting-started/pricing";
const USAGE = "https://docs.x.com/x-api/fundamentals/post-cap";
const OVERVIEW = "https://docs.x.com/overview";
const OAUTH2 = "https://docs.x.com/fundamentals/authentication/oauth-2-0/authorization-code";
const NEWS = "https://gigazine.net/gsc_news/en/20260209-x-api-pay-per-use";

export const x: Guide = {
  slug: "x-twitter",
  name: "X (Twitter)",
  website: "x.com",
  category: "Social",
  oneLiner: "No review queue. The gate is money: pay-per-use credits, no free tier.",
  difficulty: { score: 3, label: "Hard", why: "Quick setup. Prepaid credits, read caps and frequent pricing changes are the blockers." },
  startHere: "Sign in at console.x.com, create a project and app, buy a small amount of credits, then set up User authentication (OAuth 2.0) with Composio's callback.",
  composio: {
    managed: "no",
    toolkitSlug: "twitter",
    callbackUrl: CALLBACK,
    extraFields: [],
    note: "You also pay X directly for usage.",
  },
  stages: [
    {
      key: "dev",
      title: "Dev-ready: you can call the API as yourself",
      summary: "Self-serve, but needs prepaid credits.",
      effortHours: [0.5, 1],
      waitDays: [0, 0],
      steps: [
        { title: "Create a developer account, project and app", detail: "console.x.com → accept the developer terms → create a project and an app.", owner: "you", time: "10 min", url: "https://console.x.com", evidence: inferred("Console flow based on X docs navigation; exact screens not verified.") },
        { title: "Add a payment method and buy credits", detail: "Credits are prepaid and deducted per request. Different endpoints cost different amounts. Set a spending limit. New accounts may get promotional credits.", owner: "you", time: "5 min", evidence: sourced([PRICING, OVERVIEW]) },
        { title: "Enable OAuth 2.0 user authentication", detail: "App settings → enable OAuth 2.0, type Web App or Automated App (confidential client, gets a client secret), Callback URI = Composio's callback (exact-match validation), Website URL = your site. The OAuth 2.0 Client ID is under Keys and Tokens. Don't confuse it with the v1 API key.", owner: "you", time: "5 min", evidence: sourced([OAUTH2]) },
        { title: "Connect your own account via Composio", detail: "Request offline.access: without it there's no refresh token, and access tokens last 2 hours. Authorization codes expire 30 seconds after issue.", owner: "agent", time: "10 min", evidence: sourced([OAUTH2]) },
      ],
    },
    {
      key: "launch",
      title: "Launch-ready: your users can connect",
      summary: "No review. Budget usage and watch caps.",
      effortHours: [2, 6],
      waitDays: [0, 0],
      steps: [
        { title: "Model your cost per user", detail: "Estimate reads and writes per active user per month against per-endpoint prices in the console. Usage is tracked per app.", owner: "agent", time: "1–2 h", evidence: sourced([USAGE]) },
        { title: "Set spending limits and auto-recharge deliberately", detail: "If credits run out, your users' agents stop working. Decide between auto-recharge and a hard cap.", owner: "you", time: "15 min", evidence: sourced([PRICING]) },
        { title: "Plan for Enterprise if you need high volume", detail: "Pay-per-use has a monthly post-read cap. Above it, X points you to Enterprise (sales-led, unpublished pricing).", owner: "you", time: "—", evidence: unverified("The cap (reported as 3M post reads/month) comes from third-party summaries; check the console.") },
      ],
    },
  ],
  requirements: [
    { item: "Authorize endpoint: x.com/i/oauth2/authorize", stage: "dev", detail: "Live; serves the 'Authorize app' page.", evidence: { level: "tested", sources: ["https://x.com/i/oauth2/authorize"], note: "Probed live from the deployed app on 2026-12-04 with a dummy client_id." } },
    { item: "Payment method + prepaid credits", stage: "dev", detail: "Legacy free access moved to pay-per-use in 2026; only 'public utility' apps keep free scaled access.", evidence: sourced([PRICING, NEWS], "Free-access change from X's Feb 2026 announcement as reported by Gigazine.") },
    { item: "OAuth 2.0 with PKCE", stage: "dev", detail: "Authorization code flow with PKCE (S256 or plain); callback URLs use exact-match validation.", evidence: sourced([OAUTH2]) },
    { item: "Website URL and callback", stage: "dev", detail: "Required in user-authentication settings.", evidence: inferred("Required fields per common setup; not verified on page.") },
  ],
  blockers: [
    {
      title: "Calls fail with credit / usage errors",
      symptom: "402/429-style errors or 'usage cap exceeded' once credits run out.",
      fix: "Top up credits or raise spending limits in the console; add per-user quotas in your agent.",
      evidence: inferred("Exact error codes not verified.", [USAGE]),
    },
    {
      title: "Pricing changed under you",
      symptom: "Costs jump, or a plan you relied on is retired (Basic/Pro were migrated to pay-per-use in 2026).",
      fix: "Re-check the pricing page quarterly; keep X usage behind a feature flag.",
      emailDraft: {
        to: "X Developer Platform support (developer.x.com support form)",
        subject: "Pricing / access question for app [App ID]",
        body: "Hello X Developer team,\n\nOur app [App ID] provides [use case] to [N] users via OAuth 2.0. We expect about [reads]/month reads and [writes]/month writes. Could you confirm (1) which per-endpoint prices apply, (2) the monthly read cap on pay-per-use, and (3) whether [use case] qualifies for any public-utility or startup programme?\n\nThanks,\n[Name]",
      },
      evidence: sourced([NEWS, PRICING]),
    },
  ],
  scopes: [
    { scope: "tweet.read users.read", purpose: "Read posts and profile", sensitivity: "basic" },
    { scope: "tweet.write", purpose: "Post on the user's behalf", sensitivity: "sensitive" },
    { scope: "offline.access", purpose: "Refresh token for long-lived connections", sensitivity: "basic" },
    { scope: "dm.read dm.write", purpose: "Direct messages", sensitivity: "sensitive" },
  ],
  agentKit: {
    fields: [
      { label: "App type", value: "Web App, Automated App or Bot (confidential client)" },
      { label: "Callback URI", value: CALLBACK },
      { label: "Website URL", value: "https://[your-domain]" },
      { label: "Scopes", value: "tweet.read users.read offline.access" },
    ],
    composioSnippet: snippet("twitter", "X"),
  },
  probes: [
    { check: "Authorize endpoint with a dummy client_id", url: "https://x.com/i/oauth2/authorize", ok: true, at: "2026-12-04T15:59:08.000Z", result: "HTTP 200; \"Authorize app / X\" page." },
    { check: "Link is live", url: "https://docs.x.com/x-api/getting-started/pricing", ok: true, at: "2026-12-04T15:59:08.000Z", result: "HTTP 200; title \"X API pay-per-usage pricing and credits\"" },
  ],
  liveChecks: [{ kind: "authorize_endpoint", url: "https://x.com/i/oauth2/authorize" }, { kind: "url_live", url: PRICING }],
  sources: [src(PRICING, "X API: pay-per-usage pricing and credits"), src(USAGE, "X API: usage and billing"), src(OVERVIEW, "X Developer Platform overview"), src(OAUTH2, "X: OAuth 2.0 authorization code flow with PKCE"), src(NEWS, "Gigazine: X announces pay-as-you-go API pricing (Feb 2026)")],
  openQuestions: ["Exact monthly read cap on pay-per-use.", "Whether X requires any use-case review for DM scopes."],
  meta: {
    origin: "curated",
    reviewed: true,
    generatedAt: GENERATED_AT,
    verification: {
      method: "Re-checked on 2026-12-04 against docs.x.com pricing/usage pages and contemporaneous reporting of the Feb 2026 change.",
      confirmed: ["Live endpoint checks run from the deployed app on 2026-12-04: all passed (see probes)", "X API is pay-per-usage with prepaid credits, no subscriptions", "Per-endpoint pricing visible in the Developer Console", "Legacy free users moved to pay-per-use (one-time voucher), per X's Feb 2026 announcement"],
      corrected: ["The original plan said 'X: paid tier ($200/mo Basic)'. That's outdated: Basic/Pro flat tiers were replaced by pay-per-use in 2026."],
      unverified: ["Monthly read cap figure", "Exact console labels", "Error codes when credits run out"],
    },
  },
};
