import type { Guide } from "@/lib/schema";
import { CALLBACK, GENERATED_AT, inferred, snippet, sourced, src, unverified } from "./_h";

const REVIEW = "https://developers.facebook.com/docs/instagram-platform/app-review";
const REVIEW2 = "https://developers.facebook.com/documentation/instagram-platform/app-review";
const OVERVIEW = "https://developers.facebook.com/documentation/instagram-platform/overview";
const LOGIN = "https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-instagram-login/business-login";
const ACCESSV = "https://developers.facebook.com/docs/development/release/access-verification/";
const MIGRATE = "https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-instagram-login/migration-guide";
const ONLY = "https://developers.secure.facebook.com/docs/instagram/instagram-only-api/overview";

export const instagram: Guide = {
  slug: "instagram",
  name: "Instagram",
  website: "instagram.com",
  category: "Social",
  oneLiner: "Same day for accounts you own. Anyone else's needs Meta App Review plus Business Verification: weeks, usually one rejection.",
  difficulty: { score: 4, label: "Very hard", why: "Three separate Meta gates, screencast-heavy reviews, and a login product mid-migration." },
  startHere: "Create a Meta app (Business type) at developers.facebook.com/apps with the Instagram use case, then under Instagram → API setup with Instagram login add Composio's callback as an OAuth redirect URI.",
  composio: {
    managed: "yes",
    toolkitSlug: "instagram",
    callbackUrl: CALLBACK,
    extraFields: [],
    note: "Spares you Meta App Review while you start.",
  },
  stages: [
    {
      key: "dev",
      title: "Dev-ready: your own professional accounts",
      summary: "Standard Access, no review: accounts with a role on your app only.",
      effortHours: [1, 2],
      waitDays: [0, 0],
      steps: [
        { title: "Create a Meta app with the Instagram use case", detail: "developers.facebook.com/apps → Create app → 'Manage messaging & content on Instagram'. You can connect a business portfolio now or later (App settings → Basic).", owner: "you", time: "10 min", evidence: sourced(["https://developers.facebook.com/docs/instagram-platform/create-an-instagram-app"], "Business portfolio can be connected later; use-case name inferred from Meta's docs navigation.") },
        { title: "Configure Business Login for Instagram", detail: "Instagram → API setup with Instagram login → 3. Set up Instagram business login → Business login settings: add the OAuth redirect URI and copy the Instagram App ID and App Secret.", owner: "you", time: "10 min", evidence: sourced([LOGIN]) },
        { title: "Use the current scope names", detail: "Request instagram_business_basic, instagram_business_content_publish, instagram_business_manage_comments, instagram_business_manage_messages. These replace the older business_* values.", owner: "agent", time: "5 min", evidence: sourced([LOGIN]) },
        { title: "Connect an account you manage", detail: "Instagram professional (Business or Creator) accounts only, with a role on the app. Personal accounts aren't supported by this API.", owner: "agent", time: "15 min", evidence: sourced([ONLY]) },
      ],
    },
    {
      key: "launch",
      title: "Launch-ready: accounts you don't own",
      summary: "Advanced Access: App Review + Business Verification.",
      effortHours: [8, 24],
      waitDays: [7, 45],
      steps: [
        { title: "Complete Business Verification", detail: "Verify your business portfolio (legal name, address, documents). Required for Advanced Access.", owner: "you", time: "1–2 h + wait", evidence: sourced([OVERVIEW, ONLY]) },
        { title: "Record screencasts and submit App Review", detail: "Instagram → API setup → Complete app review → choose permissions for Advanced Access → per permission, describe usage and upload a screencast of the full user flow. Reviewers must be able to test.", owner: "you", time: "4–8 h", evidence: sourced([REVIEW]) },
        { title: "Complete access verification if you're a Tech Provider", detail: "Apps claimed by an unverified Tech Provider business get an access-verification email when requesting Advanced Access for instagram_business_basic and similar. It's independent of App Review.", owner: "you", time: "1 h + wait", evidence: sourced([ACCESSV]) },
        { title: "Wait for Meta", detail: "Rejections with requests for clearer screencasts are common. Budget at least one resubmission.", owner: "provider", time: "1–6 weeks", evidence: unverified("Meta doesn't publish review SLAs; the range is an estimate.") },
      ],
    },
  ],
  requirements: [
    { item: "Authorize endpoint: www.instagram.com/oauth/authorize", stage: "dev", detail: "Live.", evidence: { level: "tested", sources: ["https://www.instagram.com/oauth/authorize"], note: "Probed live from the deployed app on 2026-12-04 with a dummy client_id." } },
    { item: "Instagram professional account", stage: "dev", detail: "Business or Creator accounts only.", evidence: sourced([ONLY]) },
    { item: "Business Verification", stage: "launch", detail: "Required for Advanced Access.", evidence: sourced([ONLY, OVERVIEW]) },
    { item: "App Review per permission", stage: "launch", detail: "Each Advanced Access permission is reviewed separately, with a screencast.", evidence: sourced([REVIEW]) },
    { item: "One login type per app", stage: "dev", detail: "An app uses Facebook Login or Instagram Login for Instagram, not both. New features ship on Unified Login.", evidence: sourced([REVIEW, MIGRATE]) },
  ],
  blockers: [
    {
      title: "App Review rejected: 'unable to verify use case'",
      symptom: "Rejection email citing screencast or test-access issues.",
      fix: "Re-record the screencast showing login → permission grant → the exact feature using each permission, with English captions. Provide working test credentials.",
      workaround: "Keep users on Composio-managed Instagram auth while you resubmit.",
      emailDraft: {
        to: "Meta App Review (reply in App Dashboard → App Review → Requests)",
        subject: "Resubmission: [App name] instagram_business_* permissions",
        body: "Hello App Review team,\n\nThanks for the feedback on submission [ID]. We've re-recorded the screencasts so each shows: (1) Instagram business login, (2) the permission grant, (3) the feature in [App name] that uses it ([feature per permission]).\n\nTest account: [username] / [password]. The test professional account is [handle].\n\nPlease let us know if anything else is needed.\n\n[Name]",
      },
      evidence: inferred("Typical rejection pattern; not from a cited Meta page."),
    },
    {
      title: "Access verification email for Tech Providers",
      symptom: "Email asking business admins to complete access verification after requesting Advanced Access.",
      fix: "A business admin completes access verification for the business. Once verified as a Tech Provider, apps it claims pass the check.",
      evidence: sourced([ACCESSV]),
    },
    {
      title: "Login product migration",
      symptom: "Docs push 'Unified Login' and new features don't appear on Instagram Login.",
      fix: "If you migrate, request Advanced Access for the instagram_* permissions (not instagram_business_*) unless you already hold them.",
      evidence: sourced([MIGRATE]),
    },
  ],
  scopes: [
    { scope: "instagram_business_basic", purpose: "Profile and media", sensitivity: "sensitive", note: "Advanced Access needs review" },
    { scope: "instagram_business_content_publish", purpose: "Publish posts", sensitivity: "sensitive" },
    { scope: "instagram_business_manage_comments", purpose: "Read/reply to comments", sensitivity: "sensitive" },
    { scope: "instagram_business_manage_messages", purpose: "DMs", sensitivity: "sensitive" },
  ],
  agentKit: {
    fields: [
      { label: "App type / use case", value: "Business · Manage messaging & content on Instagram" },
      { label: "OAuth redirect URI", value: CALLBACK },
      { label: "Scopes (starter)", value: "instagram_business_basic,instagram_business_content_publish" },
      { label: "Privacy policy URL", value: "https://[your-domain]/privacy" },
      { label: "Data deletion instructions URL", value: "https://[your-domain]/data-deletion", note: "Meta apps generally need one" },
    ],
    scopeJustification:
      "instagram_business_basic: [App] shows the connected professional account's profile and recent media so the AI assistant can reference the user's own posts. instagram_business_content_publish: users ask the assistant to schedule and publish posts they've approved in [App]; nothing is published without explicit confirmation.",
    composioSnippet: snippet("instagram", "INSTAGRAM"),
  },
  probes: [
    { check: "Authorize endpoint with a dummy client_id", url: "https://www.instagram.com/oauth/authorize", ok: true, at: "2026-12-04T15:59:08.000Z", result: "HTTP 200 (Instagram web page)." },
    { check: "Link is live", url: "https://developers.facebook.com/documentation/instagram-platform/app-review", ok: true, at: "2026-12-04T15:59:08.000Z", result: "HTTP 200" },
  ],
  liveChecks: [{ kind: "authorize_endpoint", url: "https://www.instagram.com/oauth/authorize" }, { kind: "url_live", url: REVIEW2 }],
  sources: [src(REVIEW, "Meta: App Review for Instagram API"), src(OVERVIEW, "Meta: Instagram Platform overview"), src(LOGIN, "Meta: Business Login for Instagram"), src(ACCESSV, "Meta: Access verification"), src(MIGRATE, "Meta: Migrate to Unified Login"), src(ONLY, "Meta: Instagram API with Instagram Login overview")],
  openQuestions: ["Review duration (no published SLA).", "Whether Composio's managed Instagram app uses Instagram Login or Facebook Login, which affects scopes."],
  meta: {
    origin: "curated",
    reviewed: true,
    generatedAt: GENERATED_AT,
    verification: {
      method: "Re-checked on 2026-12-04 against Meta's Instagram Platform docs (App Review, Business Login, access verification, Unified Login migration).",
      confirmed: ["Live endpoint checks run from the deployed app on 2026-12-04: all passed (see probes)", "Standard Access suffices for accounts you own/manage; Advanced Access needs App Review + Business Verification", "New scope names instagram_business_* replace business_*", "Access verification is independent of App Review", "One login type per app"],
      corrected: ["Added the Unified Login migration (docs updated June 2026). The first draft assumed Instagram Login was the end state."],
      unverified: ["Review timelines", "Data-deletion URL requirement for this specific use case"],
    },
  },
};
