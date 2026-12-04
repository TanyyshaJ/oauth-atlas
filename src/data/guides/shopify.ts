import type { Guide } from "@/lib/schema";
import { CALLBACK, CALLBACK_NOTE, GENERATED_AT, inferred, snippet, sourced, src, unverified } from "./_h";

const DISTM = "https://shopify.dev/docs/apps/distribution/select-distribution-method";
const DIST = "https://shopify.dev/docs/apps/launch/distribution";
const MAKING = "https://help.shopify.com/partners/build-integrate/making-apps";
const CMPS = "https://docs.composio.dev/toolkits/shopify";
const REVIEW = "https://shopify.dev/docs/apps/launch/app-store-review";
const PCD = "https://shopify.dev/docs/apps/launch/protected-customer-data";

export const shopify: Guide = {
  slug: "shopify",
  name: "Shopify",
  website: "shopify.com",
  category: "E-commerce",
  oneLiner: "No Composio-managed app, so you must build one in Shopify's Dev Dashboard. Your first decision is distribution: custom distribution (one store or one Plus org, no review) is same-day; public distribution means App Store review plus a separate protected-customer-data approval.",
  difficulty: { score: 3, label: "Hard", why: "Self-serve for a single merchant, but serving many merchants requires public distribution, which goes through Shopify app review with no published SLA. Reading customer names, emails or addresses needs a separate protected-customer-data request." },
  startHere: "Decide: are your users one merchant (or one Plus org), or many? Then create the app in the Shopify Dev Dashboard with the matching distribution method. You can't change it later for admin-created apps.",
  composio: {
    managed: "no",
    toolkitSlug: "shopify",
    callbackUrl: CALLBACK,
    extraFields: ["Store subdomain: the permanent *.myshopify.com name (e.g. 'acme'), not a custom domain"],
    note: "Composio-managed OAuth isn't available for Shopify, so no user can connect until your app exists. Composio's FAQ notes its default config may be 'under review or expired'. " + CALLBACK_NOTE,
  },
  stages: [
    {
      key: "dev",
      title: "Dev-ready: installed on a dev store",
      summary: "Dev stores and the Dev Dashboard are free. You can install and test on any plan.",
      effortHours: [0.5, 2],
      waitDays: [0, 0],
      steps: [
        { title: "Create the app in the Dev Dashboard", detail: "Dev Dashboard (it replaced the Partner Dashboard for app management) → Create app. Set the App URL and select access scopes.", owner: "you", time: "10 min", url: "https://dev.shopify.com/dashboard", evidence: sourced([MAKING, CMPS]) },
        { title: "Set the redirect URL to Composio's callback", detail: "Must exactly match the auth config's oauth_redirect_uri.", owner: "you", time: "2 min", evidence: sourced([CMPS]) },
        { title: "Release a version and copy credentials", detail: "Release the app version, then copy Client ID and Client Secret from Settings.", owner: "you", time: "5 min", evidence: sourced([CMPS]) },
        { title: "Create a dev store and connect it", detail: "Create a dev store from the Dev Dashboard. In Composio, create the auth config, click Connect Account, enter the subdomain (e.g. 'acme' for acme.myshopify.com), install, and confirm the account is Active.", owner: "agent", time: "15 min", evidence: sourced([MAKING, CMPS]) },
      ],
    },
    {
      key: "launch",
      title: "Launch-ready: merchants can install",
      summary: "Pick a distribution method in the production app. Custom distribution means no review. Public distribution means App Store review.",
      effortHours: [1, 40],
      waitDays: [0, 30],
      steps: [
        { title: "Option A: custom distribution (one merchant or one Plus org)", detail: "Choose Custom distribution, generate an install link for the store. No app review, but no Billing API. Most agency/client builds use this.", owner: "you", time: "15 min", evidence: sourced([DISTM, DIST]) },
        { title: "Option B: public distribution (many merchants)", detail: "Choose Public distribution, build the App Store listing, and meet app requirements (embedded apps need session-token auth, a GDPR webhooks setup and so on), then submit for review.", owner: "you", time: "1–5 days", url: REVIEW, evidence: sourced([DISTM], "That public distribution goes through review is sourced. The requirement examples (session tokens, GDPR webhooks) are from general knowledge and weren't re-read in this pass.") },
        { title: "Request protected customer data access (if you read PII)", detail: "Dev Dashboard → Apps → your app → Settings → Access requests → Protected customer data: pick the fields (name, address, email, phone = Level 2), give reasons, fill Data protection details, Save. Dev/test-only apps can use the data right after saving. Public apps need review for both levels; custom apps get Levels 1 and 2 without review.", owner: "you", time: "1–2 h", evidence: sourced([PCD]) },
        { title: "Wait for review", detail: "Shopify doesn't publish review times and has told developers that wait times rise when volume is high.", owner: "provider", time: "days–weeks", evidence: unverified("No official SLA; 1–30 days is our estimate.") },
      ],
    },
  ],
  requirements: [
    { item: "Permanent myshopify.com subdomain for each store", stage: "dev", detail: "Composio asks for it at connect time. Find it under Settings → Domains.", evidence: sourced([CMPS]) },
    { item: "Distribution choice fits your users", stage: "launch", detail: "Custom = single store / one Plus org. Public = many merchants plus review.", evidence: sourced([DISTM]) },
    { item: "Protected customer data approval", stage: "launch", detail: "Needed for PII fields on orders/customers.", evidence: sourced([PCD]) },
    { item: "Scopes match on both sides", stage: "dev", detail: "Select the same scopes on the Shopify app and the Composio config; remove unused ones from both.", evidence: sourced([CMPS]) },
  ],
  blockers: [
    {
      title: "403 on order updates or missing customer fields",
      symptom: "Orders API returns 403, or customer email/name come back null.",
      fix: "Reconnect with the needed order scopes (e.g. read_all_orders for older orders) and request protected customer data access.",
      evidence: sourced([CMPS, PCD]),
    },
    {
      title: "You picked custom distribution but now need many merchants",
      symptom: "Install link only works for one store/org.",
      fix: "Create a separate production app with public distribution. Distribution can't be changed for admin-created custom apps.",
      evidence: sourced([DISTM]),
    },
    {
      title: "App review is taking too long",
      symptom: "Submission sits in review with no update.",
      fix: "Make sure the reviewer can test end to end (demo store, credentials, screencast). Then contact Partner Support from the Dev Dashboard.",
      workaround: "Serve pilot merchants with custom-distribution apps (one per merchant) while public review is pending.",
      emailDraft: {
        to: "Shopify Partner Support (Dev Dashboard → Support)",
        subject: "App review status: [App name] ([app id])",
        body: "Hi Shopify App Review team,\n\nWe submitted [App name] for public distribution on [date]. It uses [scopes] to [feature]; protected customer data access was requested for [fields] because [reason].\n\nThe reviewer test store is [store].myshopify.com with staff credentials in the submission notes, and there's a 2-minute screencast at [link].\n\nIs there anything blocking the review we can address?\n\nThanks,\n[Name]",
      },
      evidence: inferred("Workaround is our recommendation; support route is the standard partner channel."),
    },
  ],
  scopes: [
    { scope: "read_products / write_products", purpose: "Catalogue management", sensitivity: "basic" },
    { scope: "read_orders", purpose: "Orders from the last 60 days", sensitivity: "basic", note: "read_all_orders for older orders" },
    { scope: "read_customers", purpose: "Customer records", sensitivity: "sensitive", note: "PII needs protected customer data approval" },
    { scope: "read_inventory", purpose: "Stock levels", sensitivity: "basic" },
  ],
  agentKit: {
    fields: [
      { label: "App URL", value: "https://[your-domain]/shopify" },
      { label: "Allowed redirection URL", value: CALLBACK },
      { label: "Distribution (single merchant)", value: "Custom distribution" },
      { label: "Distribution (many merchants)", value: "Public distribution → App Store review" },
      { label: "Composio connect field", value: "[store-subdomain] (from https://[store-subdomain].myshopify.com)" },
    ],
    scopeJustification: "read_customers: [Your App]'s AI assistant answers merchant questions like 'who are my top repeat customers this month'. It needs customer name and email to show results; data is read on demand, not stored beyond [N] days, and never shared with third parties.",
    composioSnippet: snippet("shopify", "SHOPIFY"),
  },
  probes: [],
  liveChecks: [{ kind: "url_live", url: DISTM }, { kind: "url_live", url: CMPS }],
  sources: [src(DISTM, "Shopify: Select a distribution method"), src(DIST, "Shopify: About app distribution"), src(MAKING, "Shopify Help: Building apps (Dev Dashboard)"), src(CMPS, "Composio: Shopify toolkit"), src(PCD, "Shopify: Protected customer data")],
  openQuestions: ["App Store review duration (no official SLA).", "Whether Composio's OAuth flow fits Shopify's session-token requirement for embedded public apps: only an issue if you also build an embedded admin UI."],
  meta: {
    origin: "curated",
    reviewed: true,
    generatedAt: GENERATED_AT,
    verification: {
      method: "Re-checked on 2026-12-04 against shopify.dev distribution docs, Shopify Help (Dev Dashboard) and Composio's Shopify toolkit FAQ. The Shopify authorize endpoint is per-store ({shop}.myshopify.com/admin/oauth/authorize), so it can't be probed generically.",
      confirmed: ["Dev Dashboard replaces Partner Dashboard for app management", "Custom distribution: single store or one Plus org, no review, no Billing API", "Public distribution goes through app review", "Composio needs the permanent myshopify subdomain; managed OAuth not available", "Protected customer data: Level 1 vs Level 2 fields, review needed for public apps only, request path in Dev Dashboard"],
      corrected: ["The earlier mental model of an 'unlisted public app with no review' (still repeated in third-party blogs) was dropped: Shopify's current docs only offer public (reviewed) or custom distribution."],
      unverified: ["Review wait times", "Exact App Store review checklist (review page not re-read in this pass)"],
    },
  },
};
