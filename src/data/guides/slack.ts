import type { Guide } from "@/lib/schema";
import { CALLBACK, GENERATED_AT, inferred, snippet, sourced, src } from "./_h";

const OAUTH = "https://docs.slack.dev/authentication/installing-with-oauth";
const DIST = "https://docs.slack.dev/app-management/distribution/";
const RL = "https://docs.slack.dev/changelog/2025/05/29/rate-limit-changes-for-non-marketplace-apps";
const RLDOC = "https://docs.slack.dev/apis/web-api/rate-limits";
const MKT = "https://docs.slack.dev/slack-marketplace/slack-marketplace-review-guide";
const MKTG = "https://docs.slack.dev/slack-marketplace/distributing-your-app-in-the-slack-marketplace";

export const slack: Guide = {
  slug: "slack",
  name: "Slack",
  website: "slack.com",
  category: "Communication",
  oneLiner: "Minutes to set up, no review to distribute. But unlisted apps can read message history only once a minute, so reading agents need Marketplace approval.",
  difficulty: { score: 3, label: "Hard", why: "OAuth is easy. The May 2025 rate limit on non-Marketplace apps is the real gate." },
  startHere: "Create the app at api.slack.com/apps → Create New App → From scratch, pick your dev workspace, then add Composio's callback under OAuth & Permissions → Redirect URLs.",
  composio: {
    managed: "yes",
    toolkitSlug: "slack",
    callbackUrl: CALLBACK,
    extraFields: [],
    note: "Unclear whether Composio's app is Marketplace-approved, which decides whether it avoids the rate limit.",
  },
  stages: [
    {
      key: "dev",
      title: "Dev-ready: works in your workspace",
      summary: "Your own workspace, no review.",
      effortHours: [0.25, 0.75],
      waitDays: [0, 0],
      steps: [
        { title: "Create the app", detail: "api.slack.com/apps → Create New App → From scratch → name + development workspace.", owner: "you", time: "3 min", url: "https://api.slack.com/apps", evidence: sourced([DIST], "Apps start in one workspace.") },
        { title: "Add Composio's redirect URL", detail: "OAuth & Permissions → Redirect URLs → add the Composio callback. It must be HTTPS and contain no '#'. The redirect_uri sent must match or be a subdirectory of a configured URL.", owner: "you", time: "2 min", evidence: sourced([OAUTH]) },
        { title: "Choose bot and user scopes", detail: "Add only the bot/user token scopes your agent's tools need (see Scopes). Scopes are additive: you can't remove one from an existing token without revoking it.", owner: "agent", time: "10 min", evidence: sourced([OAUTH], "Scopes are additive on tokens.") },
        { title: "Create the Composio auth config and install to your workspace", detail: "Copy Client ID / Client Secret from Basic Information into a custom OAuth2 auth config, then connect your own account. Tokens don't expire unless you enable token rotation.", owner: "agent", time: "5 min", evidence: sourced([OAUTH], "Slack OAuth tokens don't expire; rotation is optional.") },
      ],
    },
    {
      key: "launch",
      title: "Launch-ready: other workspaces can install it",
      summary: "Unlisted: instant but rate-limited. Marketplace: reviewed, full limits.",
      effortHours: [3, 12],
      waitDays: [0, 42],
      steps: [
        { title: "Make every URL HTTPS and activate public distribution", detail: "Manage Distribution → Share Your App with Other Workspaces → complete the checklist (remove hard-coded info, HTTPS everywhere, OAuth flow) → Activate Public Distribution. No review: other workspaces can install immediately.", owner: "you", time: "20 min", evidence: sourced([DIST]) },
        { title: "Check whether you hit the non-Marketplace rate limits", detail: "Commercially distributed apps not approved for the Marketplace and created after 29 May 2025 get conversations.history and conversations.replies at 1 request/minute, with max 15 objects per call. Fine for posting messages; crippling for agents that read or summarize channels.", owner: "agent", time: "15 min", evidence: sourced([RL, RLDOC]) },
        { title: "If you read messages at scale: submit to the Slack Marketplace", detail: "Work through the submission checklist (landing page, privacy policy, support page, scope justification, test account / free trial for reviewers), then Submit to Slack Marketplace. Apps that mainly export or back up message data are unsuitable.", owner: "you", time: "half a day", evidence: sourced([MKTG, MKT]) },
        { title: "Wait for review", detail: "Slack reviews against its guidelines and may ask for changes. Once published, the live app's config and scopes are locked: changes need re-review, so finalize scopes first.", owner: "provider", time: "weeks", evidence: sourced([MKT], "Locking after publish is sourced; the review duration is not published by Slack.") },
      ],
    },
  ],
  requirements: [
    { item: "Authorize endpoint: slack.com/oauth/v2/authorize", stage: "dev", detail: "Live. Slack also publishes OIDC discovery (openid, profile, email) for Sign in with Slack.", evidence: { level: "tested", sources: ["https://slack.com/oauth/v2/authorize"], note: "Probed live from the deployed app on 2026-12-04 with a dummy client_id." } },
    { item: "HTTPS for every app URL", stage: "launch", detail: "Redirect, events, interactivity and slash command URLs must be HTTPS before distribution.", evidence: sourced([OAUTH], "HTTPS redirect requirement sourced; the other URL types are from Slack's distribution checklist.") },
    { item: "Marketplace approval for full history-read limits", stage: "launch", detail: "Unlisted commercial apps: 1 req/min and 15 objects on conversations.history/replies. Internal customer-built apps aren't affected.", evidence: sourced([RL]) },
    { item: "Privacy policy, landing and support pages", stage: "launch", detail: "Required for a Marketplace listing.", evidence: sourced([MKTG]) },
    { item: "Workspace admin approval on the user's side", stage: "launch", detail: "Many workspaces require an admin to approve app installs, so your users may need to request it.", evidence: inferred("Common Slack workspace setting; not confirmed on a cited page in this pass.") },
  ],
  blockers: [
    {
      title: "Agent's channel reads are painfully slow or truncated",
      symptom: "ratelimited errors on conversations.history / conversations.replies, or only 15 messages returned per call.",
      fix: "Your app is unlisted and subject to the May 2025 limits. Get Marketplace approval, or design around it (events API for new messages, fewer history reads).",
      workaround: "Use Composio's managed Slack app while your Marketplace review is pending.",
      evidence: sourced([RL]),
    },
    {
      title: "bad_redirect_uri / invalid redirect",
      symptom: "Slack OAuth page errors before consent.",
      fix: "Register Composio's exact callback (HTTPS, no '#'). If several Redirect URLs are configured, the same redirect_uri must be used in the authorize and access steps.",
      evidence: sourced([OAUTH]),
    },
    {
      title: "unapproved_scope after listing",
      symptom: "Installs fail after you add a scope to a Marketplace-listed app.",
      fix: "The new scope is in review or was never submitted. Resubmit the scope change and wait for approval before requesting it.",
      emailDraft: {
        to: "Slack Marketplace team (reply on your submission thread, or feedback@slack.com)",
        subject: "[Your App] scope change review: [scope]",
        body: "Hi Slack Marketplace team,\n\nWe've submitted a scope update for [Your App] (App ID [A0XXXX]) adding [scope]. It's needed so [specific user-facing feature]. We don't store message content beyond [retention], and the feature is limited to channels the user explicitly selects.\n\nA test workspace and credentials for reviewers are in the submission. Is there anything else you need from us to complete the review?\n\nThanks,\n[Name]",
      },
      evidence: sourced([OAUTH], "unapproved_scope meaning is sourced; the contact address is unverified."),
    },
  ],
  scopes: [
    { scope: "chat:write", purpose: "Post messages as the bot", sensitivity: "basic" },
    { scope: "channels:read", purpose: "List public channels", sensitivity: "basic" },
    { scope: "channels:history", purpose: "Read public channel messages", sensitivity: "sensitive", note: "hits the non-Marketplace rate limit" },
    { scope: "users:read", purpose: "Resolve user names", sensitivity: "basic" },
    { scope: "im:history / groups:history", purpose: "Read DMs / private channels", sensitivity: "sensitive", note: "expect reviewer scrutiny" },
  ],
  agentKit: {
    fields: [
      { label: "App name", value: "[Your Product]" },
      { label: "Redirect URL", value: CALLBACK },
      { label: "Bot token scopes (starter)", value: "chat:write,channels:read,users:read" },
      { label: "Token rotation", value: "off (Slack tokens don't expire by default)", note: "turn on only if your security policy needs it" },
    ],
    scopeJustification:
      "[Your App] is an AI assistant that [task]. chat:write: post the assistant's replies in channels where it is invited. channels:read: let users pick which channel the assistant works in. channels:history: read recent messages only in channels the user explicitly connects, to [summarize/answer questions]; content is processed transiently and retained for [N days]. users:read: show names instead of IDs in summaries.",
    composioSnippet: snippet("slack", "SLACK"),
  },
  probes: [
    { check: "Authorize endpoint with a dummy client_id", url: "https://slack.com/oauth/v2/authorize", ok: true, at: "2026-12-04T15:59:08.000Z", result: "HTTP 200 (Slack sign-in page)." },
    { check: "OIDC discovery document", url: "https://slack.com/.well-known/openid-configuration", ok: true, at: "2026-12-04T15:59:08.000Z", result: "HTTP 200. authorization_endpoint=https://slack.com/openid/connect/authorize; scopes_supported=openid profile email" },
    { check: "Link is live", url: "https://docs.slack.dev/changelog/2025/05/29/rate-limit-changes-for-non-marketplace-apps", ok: true, at: "2026-12-04T15:59:08.000Z", result: "HTTP 200; title \"Rate limit changes for non-Marketplace apps\"" },
  ],
  liveChecks: [
    { kind: "authorize_endpoint", url: "https://slack.com/oauth/v2/authorize" },
    { kind: "oidc_discovery", url: "https://slack.com" },
    { kind: "url_live", url: RL },
  ],
  sources: [src(OAUTH, "Slack: Installing with OAuth"), src(DIST, "Slack: App lifecycle & distribution"), src(RL, "Slack changelog: rate limit changes for non-Marketplace apps (May 2025)"), src(RLDOC, "Slack: Web API rate limits"), src(MKTG, "Slack Marketplace: submission guidelines"), src(MKT, "Slack Marketplace review process")],
  openQuestions: ["Typical Marketplace review duration: Slack doesn't publish one; 0–6 weeks is our estimate.", "Whether Composio's managed Slack app is itself Marketplace-approved (determines whether managed auth avoids the rate limit)."],
  meta: {
    origin: "curated",
    reviewed: true,
    generatedAt: GENERATED_AT,
    verification: {
      method: "Claims re-checked on 2026-12-04 against docs.slack.dev (OAuth, distribution, rate-limit changelog, Marketplace guides). This is where the evidence changed the guidance most.",
      confirmed: ["Live endpoint checks run from the deployed app on 2026-12-04: all passed (see probes)", "HTTPS redirect requirement and subdirectory matching", "Unlisted distribution needs no review", "Since 29 May 2025: 1 req/min and 15 objects for non-Marketplace commercial apps on history/replies", "Marketplace-published config is locked until re-review"],
      corrected: ["The first draft rated Slack 'Easy' (instant OAuth). The rate-limit policy makes Marketplace review effectively mandatory for message-reading agents, so it was raised to 'Hard'.", "Marketplace entry once required 10 active installs (older changelog). Not repeated here because current guidelines didn't confirm it."],
      unverified: ["Marketplace review duration", "Whether Composio's managed app is Marketplace-listed"],
    },
  },
};
