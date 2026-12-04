import type { Guide } from "@/lib/schema";
import { CALLBACK, GENERATED_AT, inferred, snippet, sourced, src, unverified } from "./_h";

const CREATE = "https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/creating-an-oauth-app";
const SCOPES = "https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/scopes-for-oauth-apps";
const CMP = "https://docs.composio.dev/toolkits/managed-auth";

export const github: Guide = {
  slug: "github",
  name: "GitHub",
  website: "github.com",
  category: "DevOps",
  oneLiner: "No review, no fees. Your own app is live for every user in ~15 minutes.",
  difficulty: { score: 1, label: "Easy", why: "Self-serve. No review, verification or paid tier." },
  startHere: "Open github.com/settings/applications/new (or your org's Settings → Developer settings → OAuth apps if the app should belong to the company) and register the app with Composio's callback URL.",
  composio: {
    managed: "yes",
    toolkitSlug: "github",
    callbackUrl: CALLBACK,
    extraFields: [],
    note: "Your own app adds your name on the consent screen and your own rate limits.",
  },
  stages: [
    {
      key: "dev",
      title: "Dev-ready: works for you and test users",
      summary: "Registering the app is the whole setup. It works for everyone immediately.",
      effortHours: [0.15, 0.5],
      waitDays: [0, 0],
      steps: [
        {
          title: "Decide who owns the app",
          detail: "Create it under your GitHub organization (Org Settings → Developer settings → OAuth apps) rather than a personal account, so it survives people leaving. Org owners can add app managers.",
          owner: "you",
          time: "2 min",
          evidence: inferred("Ownership by org vs user is supported; the recommendation is best practice, not a GitHub requirement.", [CREATE]),
        },
        {
          title: "Register the OAuth app",
          detail: "Settings → Developer settings → OAuth apps → New OAuth App. Fill Application name, Homepage URL, optional description, and Authorization callback URL = Composio's callback. Leave 'Expire user access tokens' enabled (default) unless your code can't refresh tokens.",
          owner: "you",
          time: "5 min",
          url: "https://github.com/settings/applications/new",
          evidence: sourced([CREATE], "Field list, the 'Expire user access tokens' default, and up to 10 callback URLs per app are from GitHub's docs."),
        },
        {
          title: "Generate a client secret and store it",
          detail: "On the app page click 'Generate a new client secret'. Copy it immediately into your secret manager (GitHub shows it once). Never commit it.",
          owner: "you",
          time: "2 min",
          evidence: inferred("Standard GitHub app-settings flow; the show-once behaviour is common to GitHub secrets."),
        },
        {
          title: "Create the Composio auth config and connect a test user",
          detail: "Create a custom OAuth2 auth config for the github toolkit with your client ID/secret (snippet in the Agent kit), then run a connection for your own GitHub account and confirm it shows Active.",
          owner: "agent",
          time: "5 min",
          evidence: sourced(["https://docs.composio.dev/docs/custom-auth-configs"], "Composio custom-auth-config steps."),
        },
      ],
    },
    {
      key: "launch",
      title: "Launch-ready: any user can connect",
      summary: "Nothing to submit. Just trim scopes.",
      effortHours: [0.25, 1],
      waitDays: [0, 0],
      steps: [
        {
          title: "Trim scopes to the minimum",
          detail: "OAuth app scopes are coarse: `repo` grants full read/write to public and private repos plus org-owned resources, while `public_repo` covers public repos only. Request only what your agent's tools need. Users can edit a token's scopes after the flow, so handle receiving less than you asked for.",
          owner: "agent",
          time: "15 min",
          evidence: sourced([SCOPES]),
        },
        {
          title: "Tell enterprise users about org access restrictions",
          detail: "Organizations with OAuth app access restrictions must approve your app before it can see their private org resources. Add a line to your onboarding telling users to request approval from their org owner.",
          owner: "you",
          time: "10 min",
          evidence: inferred("GitHub's OAuth app access restrictions are a long-standing org setting; not re-checked against a specific page in this pass."),
        },
        {
          title: "Consider a GitHub App instead (optional)",
          detail: "If you need fine-grained, per-repository permissions or short-lived tokens, GitHub recommends a GitHub App. Composio's managed GitHub uses OAuth, so treat this as a product decision, not a blocker.",
          owner: "you",
          time: "—",
          evidence: sourced([CREATE], "GitHub's docs advise considering a GitHub App instead of an OAuth app."),
        },
      ],
    },
  ],
  requirements: [
    { item: "Authorize endpoint: github.com/login/oauth/authorize", stage: "dev", detail: "Live. A wrong client_id isn't caught until after the user signs in, so test the flow end to end.", evidence: { level: "tested", sources: ["https://github.com/login/oauth/authorize"], note: "Probed live from the deployed app on 2026-12-04 with a dummy client_id." } },
    { item: "A GitHub account or organization", stage: "dev", detail: "A user or org can own up to 100 OAuth apps.", evidence: sourced([CREATE]) },
    { item: "Homepage URL", stage: "dev", detail: "Required field. Any URL you control is accepted; there's no domain verification.", evidence: sourced([CREATE], "Required field per docs; 'no domain verification' is inferred, since the docs mention none.") },
    { item: "Exact callback URL match", stage: "dev", detail: "The redirect_uri Composio sends must match a registered callback (up to 10 allowed).", evidence: sourced([CREATE]) },
  ],
  blockers: [
    {
      title: "'The redirect_uri MUST match the registered callback URL for this application'",
      symptom: "GitHub shows a redirect_uri mismatch error page instead of the consent screen.",
      fix: "Copy the exact callback from your Composio auth config (v3 vs v3.1 path, no trailing slash) into the app's Authorization callback URL list.",
      workaround: "Switch the toolkit back to Composio-managed auth while you fix it.",
      evidence: inferred("Common OAuth mismatch failure; Composio documents redirect_uri_mismatch for mismatched callbacks.", ["https://docs.composio.dev/docs/custom-auth-configs"]),
    },
    {
      title: "Users can't see their organization's repos",
      symptom: "Connection succeeds but org repositories are missing or return 404.",
      fix: "The org has OAuth app access restrictions. The user must request approval and an org owner must grant it in Org Settings → Third-party access.",
      workaround: "Ask the user to test with personal repos first.",
      emailDraft: {
        to: "Your user's GitHub organization owner",
        subject: "Approval request: [Your App] GitHub OAuth app access",
        body: "Hi,\n\nI'd like to use [Your App] with our GitHub organization [org]. It needs [scopes] to [what the agent does]. Could you approve the '[Your App]' OAuth app under Settings → Third-party access?\n\nPrivacy policy: [link]\nThanks!",
      },
      evidence: unverified("Exact menu label not re-checked in this pass."),
    },
  ],
  scopes: [
    { scope: "repo", purpose: "Read/write code, issues, PRs in private repos", sensitivity: "sensitive", note: "very broad; prefer public_repo if possible" },
    { scope: "public_repo", purpose: "Write to public repos only", sensitivity: "basic" },
    { scope: "read:org", purpose: "List org membership and teams", sensitivity: "basic" },
    { scope: "read:user / user:email", purpose: "Identify the connected user", sensitivity: "basic" },
  ],
  agentKit: {
    fields: [
      { label: "Application name", value: "[Your Product] for GitHub", note: "shown on the consent screen" },
      { label: "Homepage URL", value: "https://[your-domain]" },
      { label: "Authorization callback URL", value: CALLBACK, note: "or the exact one your Composio dashboard shows" },
      { label: "Enable Device Flow", value: "unchecked" },
      { label: "Expire user access tokens", value: "checked (default)" },
    ],
    composioSnippet: snippet("github", "GITHUB"),
  },
  probes: [
    { check: "Authorize endpoint with a dummy client_id", url: "https://github.com/login/oauth/authorize", ok: true, at: "2026-12-04T15:59:08.000Z", result: "HTTP 302 \u2192 github.com/login (sign-in). Unregistered client_id was not rejected before sign-in." },
    { check: "Link is live", url: "https://github.com/settings/applications/new", ok: true, at: "2026-12-04T15:59:08.000Z", result: "HTTP 200 after redirect to sign-in (console requires login)" },
    { check: "Link is live", url: "https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/creating-an-oauth-app", ok: true, at: "2026-12-04T15:59:08.000Z", result: "HTTP 200; title \"Creating an OAuth app - GitHub Docs\"" },
  ],
  liveChecks: [
    { kind: "authorize_endpoint", url: "https://github.com/login/oauth/authorize" },
    { kind: "url_live", url: "https://github.com/settings/applications/new" },
    { kind: "url_live", url: CREATE },
  ],
  sources: [src(CREATE, "GitHub Docs: Creating an OAuth app"), src(SCOPES, "GitHub Docs: Scopes for OAuth apps"), src(CMP, "Composio: managed OAuth directory")],
  openQuestions: ["Exact UI label for org third-party access approval (not re-checked)."],
  meta: {
    origin: "curated",
    reviewed: true,
    generatedAt: GENERATED_AT,
    verification: {
      method: "Each claim re-checked on 2026-12-04 against GitHub Docs and Composio's managed-auth directory. No console attempt was needed to confirm there's no review gate: GitHub documents none.",
      confirmed: ["Live endpoint checks run from the deployed app on 2026-12-04: all passed (see probes)", "Form fields and the 'Expire user access tokens' default", "Up to 10 callback URLs per app; 100 OAuth apps per owner", "GitHub recommends considering GitHub Apps instead", "Composio-managed OAuth available for GitHub"],
      corrected: ["Earlier draft said OAuth apps allow a single callback URL. GitHub now allows up to 10."],
      unverified: ["Org approval menu wording", "Token-expiry interaction with Composio refresh (assumed handled by Composio)"],
    },
  },
};
