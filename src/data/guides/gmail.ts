import type { Guide } from "@/lib/schema";
import { CALLBACK, GENERATED_AT, inferred, snippet, sourced, src, unverified } from "./_h";

const AUD = "https://support.google.com/cloud/answer/15549945";
const OVR = "https://developers.google.com/identity/protocols/oauth2/production-readiness/overview";
const FAQ = "https://support.google.com/cloud/answer/13463817";
const RESTR = "https://developers.google.com/identity/protocols/oauth2/production-readiness/restricted-scope-verification";
const CASA = "https://support.google.com/cloud/answer/13465431";
const REQ = "https://support.google.com/cloud/answer/13464321";

export const gmail: Guide = {
  slug: "gmail",
  name: "Gmail",
  website: "gmail.com",
  category: "Email",
  oneLiner: "1 hour to test with 100 users. Reading mail means Google verification plus an annual security audit (CASA): 6+ weeks.",
  difficulty: { score: 5, label: "Very hard", why: "Restricted scopes trigger brand review, scope review and a yearly third-party security assessment." },
  startHere: "In Google Cloud Console create a project, enable the Gmail API, then configure Google Auth Platform → Branding and Audience (External, Testing) and add yourself as a test user.",
  composio: {
    managed: "yes",
    toolkitSlug: "gmail",
    callbackUrl: CALLBACK,
    extraFields: [],
    note: "For most teams this is the launch path while their own app is in review.",
  },
  stages: [
    {
      key: "dev",
      title: "Dev-ready: you + up to 100 test users",
      summary: "Self-serve Testing mode: 100 users max, tokens expire after 7 days.",
      effortHours: [0.5, 1.5],
      waitDays: [0, 0],
      steps: [
        { title: "Create a Cloud project and enable the Gmail API", detail: "console.cloud.google.com → new project → APIs & Services → Library → Gmail API → Enable.", owner: "you", time: "5 min", url: "https://console.cloud.google.com/apis/library/gmail.googleapis.com", evidence: inferred("Standard Cloud Console flow; not separately cited.") },
        { title: "Configure branding and audience", detail: "Google Auth Platform → Branding: app name, support email, logo (optional), homepage, privacy policy, authorized domain. Audience: User type External, Publishing status Testing. Add test users (hard cap 100).", owner: "you", time: "15 min", url: "https://console.cloud.google.com/auth/branding", evidence: sourced([AUD, OVR], "100 test user cap and Testing behaviour.") },
        { title: "Add scopes on the Data Access page", detail: "Add only the Gmail scopes you need. The console labels them non-sensitive / sensitive / restricted. That label decides your launch path.", owner: "agent", time: "10 min", evidence: sourced([RESTR]) },
        { title: "Create a Web application OAuth client", detail: "Clients → Create client → Web application → Authorized redirect URIs: Composio's callback. Copy client ID and secret.", owner: "you", time: "5 min", url: "https://console.cloud.google.com/auth/clients", evidence: inferred("Standard flow; redirect must match exactly as with any OAuth provider.") },
        { title: "Connect a test user through Composio", detail: "Create the custom auth config (Agent kit) and connect a listed test user. They'll see a 'testing / unverified' warning, and their authorization expires after 7 days, including the refresh token.", owner: "agent", time: "10 min", evidence: sourced([AUD], "7-day expiry of test-user authorizations.") },
      ],
    },
    {
      key: "launch",
      title: "Launch-ready: any Google user, no warning screen",
      summary: "Brand verification → scope verification → CASA (yearly).",
      effortHours: [20, 80],
      waitDays: [21, 70],
      steps: [
        { title: "Get your public surface in order", detail: "Verified domain (Search Console) for homepage, privacy policy and authorized domains. A privacy policy that explicitly says your use of Google user data follows the API Services User Data Policy including Limited Use, with restricted data addressed separately from other data.", owner: "you", time: "2–6 h", evidence: sourced([FAQ, REQ]) },
        { title: "Write scope justifications and record a demo video", detail: "For each sensitive/restricted scope explain the user-facing feature and why a narrower scope won't work. Reviewers typically ask for a demo video showing the OAuth flow and feature use.", owner: "agent", time: "2–4 h", evidence: unverified("The demo-video requirement is widely reported, but wasn't confirmed on the pages retrieved in this pass.") },
        { title: "Publish to production and submit for verification", detail: "Audience → Publish app, then Verification Center → Prepare for verification. Brand verification takes about 2–3 business days; restricted-scope verification about 6 weeks (Google's estimates). Reply directly to the verification team's emails to keep it moving.", owner: "you", time: "1 h", evidence: sourced([FAQ]) },
        { title: "Pass the CASA security assessment", detail: "The last step of restricted-scope review: an assessment by a Google-approved assessor against OWASP ASVS-based requirements, ending in a Letter of Validation. It's annual and tiered by risk (user count, scopes). The CASA accelerator can reuse existing certifications.", owner: "you", time: "1–4 weeks of work", evidence: sourced([CASA, RESTR]) },
        { title: "Wait for approval", detail: "If rejected for sensitive/restricted scopes, those scopes stop working for users until you reapply.", owner: "provider", time: "3–10 weeks", evidence: sourced([FAQ], "Rejection behaviour is sourced; 3–10 weeks combines Google's 6-week estimate with community reports of delays.") },
      ],
    },
  ],
  requirements: [
    { item: "Authorize endpoint: accounts.google.com/o/oauth2/v2/auth", stage: "dev", detail: "Live; a request without scope is rejected with 'Missing required parameter: scope'.", evidence: { level: "tested", sources: ["https://accounts.google.com/o/oauth2/v2/auth"], note: "Probed live from the deployed app on 2026-12-04 with a dummy client_id." } },
    { item: "Verified domain you own", stage: "launch", detail: "Domain ownership is checked during brand verification; homepage, privacy policy and authorized domains must be on it.", evidence: sourced([FAQ]) },
    { item: "Limited Use disclosure", stage: "launch", detail: "A public disclosure that your use of Google API data follows the User Data Policy, including Limited Use.", evidence: sourced([FAQ]) },
    { item: "Permitted application type for restricted Gmail scopes", stage: "launch", detail: "Only certain app types may use restricted Gmail scopes (see the Gmail API policy). An 'AI agent that reads your inbox' must fit one of them.", evidence: sourced([RESTR, REQ]) },
    { item: "Annual CASA security assessment", stage: "launch", detail: "Required if restricted data is accessed from or through your servers. Composio-routed traffic counts as server-side.", evidence: sourced([RESTR, CASA], "The Composio-routing interpretation is inferred.") },
    { item: "Test users can't stay on Testing long-term", stage: "dev", detail: "100-user cap and 7-day token expiry in Testing.", evidence: sourced([AUD]) },
  ],
  blockers: [
    {
      title: "Users see 'Google hasn't verified this app'",
      symptom: "Unverified-app warning, and new users capped once you're in production without verification.",
      fix: "Your request includes sensitive/restricted scopes that aren't approved yet. Finish verification, or drop to non-sensitive scopes (e.g. gmail.send is sensitive, not restricted).",
      workaround: "Run production traffic on Composio-managed Gmail auth until your own app is verified.",
      evidence: sourced([AUD, FAQ]),
    },
    {
      title: "Test users get logged out every week",
      symptom: "invalid_grant on refresh after ~7 days.",
      fix: "Expected in Testing mode: test-user authorizations and refresh tokens expire after 7 days. Move to production (and verification) for durable tokens.",
      evidence: sourced([AUD]),
    },
    {
      title: "Verification stalls or CASA invitation never arrives",
      symptom: "No status update for weeks; community threads report waiting on CASA instructions.",
      fix: "Reply on the latest verification email thread (Google's recommended channel) with your project ID and a concise status request.",
      emailDraft: {
        to: "Reply to the last email from the Google OAuth verification team (api-oauth-dev-verification@google.com)",
        subject: "Re: OAuth verification for project [PROJECT_ID]: status / CASA next steps",
        body: "Hello Google Trust & Safety team,\n\nOur project [PROJECT_ID] ([App name], [homepage]) has completed brand verification and the restricted-scope questionnaire for:\n- https://www.googleapis.com/auth/gmail.readonly: [feature]\n\nHomepage, privacy policy (with Limited Use disclosure) and demo video ([link]) are in place. Could you confirm whether the CASA assessment invitation has been sent and to which address, or whether anything else is needed from us?\n\nThank you,\n[Name], [role]",
      },
      evidence: sourced([FAQ], "'Reply to the last email' is Google's documented channel; the address is from a community thread (unverified)."),
    },
  ],
  scopes: [
    { scope: "https://www.googleapis.com/auth/gmail.send", purpose: "Send mail on the user's behalf", sensitivity: "sensitive" },
    { scope: "https://www.googleapis.com/auth/gmail.readonly", purpose: "Read messages and settings", sensitivity: "restricted", note: "triggers CASA" },
    { scope: "https://www.googleapis.com/auth/gmail.modify", purpose: "Read, label, archive", sensitivity: "restricted", note: "triggers CASA" },
    { scope: "openid email profile", purpose: "Identify the user", sensitivity: "basic" },
  ],
  agentKit: {
    fields: [
      { label: "OAuth client type", value: "Web application" },
      { label: "Authorized redirect URI", value: CALLBACK },
      { label: "User type / status (dev)", value: "External / Testing" },
      { label: "Privacy policy clause", value: "[Your App]'s use and transfer of information received from Google APIs to any other app will adhere to the Google API Services User Data Policy, including the Limited Use requirements.", note: "Google's standard Limited Use wording. Have counsel review it." },
    ],
    scopeJustification:
      "gmail.readonly: [Your App] lets users ask an AI assistant questions about their own email (e.g. 'what did the supplier say about delivery dates?'). The assistant must read message bodies the user asks about; gmail.metadata is insufficient because answers depend on content. Data is fetched on demand, not used for advertising or model training, retained for [N] days, and users can delete it at any time from [settings URL].",
    composioSnippet: snippet("gmail", "GOOGLE"),
  },
  probes: [
    { check: "OIDC discovery document", url: "https://accounts.google.com/.well-known/openid-configuration", ok: true, at: "2026-12-04T15:59:08.000Z", result: "HTTP 200. authorization_endpoint=https://accounts.google.com/o/oauth2/v2/auth; token_endpoint=https://oauth2.googleapis.com/token" },
    { check: "Authorize endpoint with a dummy client_id", url: "https://accounts.google.com/o/oauth2/v2/auth", ok: true, at: "2026-12-04T15:59:08.000Z", result: "HTTP 302 \u2192 accounts.google.com/signin/oauth/error: invalid_request, 'Missing required parameter: scope'. Rejected immediately." },
    { check: "Link is live", url: "https://developers.google.com/identity/protocols/oauth2/production-readiness/restricted-scope-verification", ok: true, at: "2026-12-04T15:59:08.000Z", result: "HTTP 200" },
  ],
  liveChecks: [
    { kind: "oidc_discovery", url: "https://accounts.google.com" },
    { kind: "authorize_endpoint", url: "https://accounts.google.com/o/oauth2/v2/auth" },
    { kind: "url_live", url: RESTR },
  ],
  sources: [src(AUD, "Google: Manage App Audience"), src(OVR, "Google: OAuth production readiness overview"), src(FAQ, "Google: OAuth verification FAQ"), src(RESTR, "Google: Restricted scope verification"), src(CASA, "Google: Security assessment (CASA)"), src(REQ, "Google: Verification requirements")],
  openQuestions: ["CASA cost depends on tier and assessor (not published by Google).", "Whether a demo video is still mandatory for every restricted-scope submission.", "Whether Composio-managed Gmail covers restricted scopes for your use case: check the toolkit page."],
  meta: {
    origin: "curated",
    reviewed: true,
    generatedAt: GENERATED_AT,
    verification: {
      method: "Re-checked on 2026-12-04 against Google's production-readiness docs, OAuth verification FAQ, audience and security-assessment help pages. Google's published durations are used as-is and labelled as estimates.",
      confirmed: ["Live endpoint checks run from the deployed app on 2026-12-04: all passed (see probes)", "100 test user hard cap in Testing", "7-day expiry of test-user authorizations including refresh tokens", "Durations: brand ~2–3 business days, sensitive ~10 business days, restricted ~6 weeks", "CASA is annual and based on OWASP ASVS, with AL1/AL2 assurance levels", "Recommended channel: reply to the last verification email"],
      corrected: ["Changed the launch wait from '2–4 weeks' to 3–10 weeks after reading Google's 6-week restricted estimate and community reports of stalled CASA invitations.", "'OAuth consent screen' renamed to Google Auth Platform (Branding / Audience / Data Access) in the current console; steps updated."],
      unverified: ["Demo video requirement", "CASA cost", "Exact Cloud Console menu labels (they change frequently)"],
    },
  },
};
