# OAuth Atlas

**Know how long until your users can connect, and what could block you.**

Setup and approval guides for provider OAuth apps, built for developers whose AI agents connect users' apps through [Composio](https://composio.dev). Take-home for Composio's APM, Integrations role.

- **Live:** https://oauth-atlas-ten.vercel.app
- **Product write-up:** [`docs/PRODUCT.md`](docs/PRODUCT.md) (problem, decisions, metrics, roadmap)

## What it does

| Need (from the brief) | Where |
|---|---|
| Look up an app, get a guide to use and share | Library of 100 apps → `/apps/[slug]`; copy link, copy/download Markdown, print to PDF |
| Where to start, what next | "Start here" card + **Dev-ready → Launch-ready** steps with a saved progress checklist |
| Difficulty, effort, approval wait | Difficulty 1–5 + time bars that separate **hands-on effort** from **waiting on the provider** |
| Requirements & nuances | Requirements list per stage, scope sensitivity table, Composio-specific fields |
| What to do at a blocker | Symptom → fix → "keep moving" workaround → **drafted email to the provider** |
| What an agent does vs you | Every step tagged 🤖 agent / 🧑 you / ⏳ provider + an **Agent kit** (prefilled form values, scope justification, Composio code) |
| Live generation for any app | Type a name or URL → research agent streams its work → saved guide with a permanent link |
| Tested vs sourced vs uncertain | Every claim labelled ✅ tested / 📄 sourced / 🤔 inferred / ❓ unverified with links; open questions; `/verification` log |

**Curated, human-verified guides** (chosen for different setup challenges): GitHub (no review), Notion (no review, one irreversible choice), Slack (instant, but non-Marketplace rate limits), Shopify (distribution choice + protected customer data), Xero (2026 connection tiers + certification), X (pay-per-use credits), Instagram (App Review + Business Verification), Gmail (restricted scopes + CASA).

## How the agent works

`src/lib/agent.ts`: one Claude conversation with four tools:

1. **web_search / web_fetch** (Anthropic server tools): official OAuth docs, review policy, pricing gates, the Composio toolkit page.
2. **probe_endpoint** (ours, `src/lib/probe.ts`): credential-free requests to real endpoints: OIDC discovery, the authorize URL with a dummy `client_id` + Composio's redirect URI, console/doc links. Results become **tested** evidence. SSRF-guarded (https only, no private IPs).
3. **submit_guide**: structured output validated with zod (`src/lib/schema.ts`); invalid output is sent back for repair.
4. **Evidence auditor** (deterministic, not an LLM): drops citations the agent never retrieved, and downgrades `tested` without a matching probe and `sourced` without a retrieved source.

Events stream to the browser over SSE (`/api/generate`). Guides are stored in Upstash Redis (or memory if not configured) and cached. Anyone can re-run a guide's endpoint checks from its Evidence section (`/api/recheck`, which only probes URLs stored in the guide).

## Run locally

```bash
npm install
cp .env.example .env.local   # add ANTHROPIC_API_KEY
npm run dev                  # http://localhost:3000
```

Curated guides work without any key. Live generation needs `ANTHROPIC_API_KEY`.

## Deploy (Vercel)

1. Import this repo in Vercel (framework auto-detected).
2. Environment variables: `ANTHROPIC_API_KEY` (required), optionally `ANTHROPIC_MODEL` (default `claude-sonnet-5-5`), `RATE_LIMIT_PER_HOUR` (6), `MAX_DAILY_GENERATIONS` (60), `NEXT_PUBLIC_REPO_URL`.
3. **Storage → Upstash for Redis** (free) → connect to the project. It injects `KV_REST_API_URL` / `KV_REST_API_TOKEN`. Without it, generated guides live in memory and vanish on cold starts.
4. Deploy. `/api/generate` sets `maxDuration = 300`.

No credentials are committed; `.env*` is git-ignored.

## Key decisions

- **Two milestones (Dev-ready vs Launch-ready)** rather than one long doc: the brief's core question is "hour vs weeks", and providers almost always split there.
- **Effort ≠ waiting**, shown on separate bars.
- **Composio managed auth as the unblocker**: guides say up front whether you can launch on Composio's app while yours is in review.
- **Evidence on every claim + a deterministic auditor**: an LLM checker can hallucinate agreement; a set-membership check on retrieved URLs can't.
- **Probes as the "attempt"**: without the developer's accounts, the honest attempt is to touch real endpoints and record responses. Account creation and review submission stay with the human (identity, payment, legal acceptance).
- **Library of 100, generated on demand**: bring-your-own-app-required toolkits first (from Composio's managed-auth directory, snapshot 2026-12-04), then high-demand managed apps.

## What we learned while verifying (highlights)

- **Xero**: the widely-cited "25 connections until certified" is outdated. Since 2 March 2026 the free tier allows 5 connections; certification starts at Plus (1,000).
- **X**: the $200/mo Basic tier is gone. The API is pay-per-use with prepaid credits.
- **Slack**: since May 2025, unlisted commercial apps get 1 req/min (15 objects) on `conversations.history`/`replies`, so we re-rated it Easy → Hard for agents that read messages.
- **Our own probe** initially over-claimed ("provider rejected the client") when the client_id merely appeared in a redirect URL; fixed after reading raw results.
- **Composio docs** show two callback paths (`/api/v3/…` and `/api/v3.1/…`); guides tell developers to copy the one their dashboard shows.

Full log: `/verification`.

## Limitations

- `Tested` evidence is limited to credential-free endpoint probes (21 run on 2026-12-04, all passing). No real app was registered in a provider console.
- No automated app creation or review submission (out of scope by design; V2 idea: browser agent with the developer watching).
- Agent-generated guides aren't human-reviewed and can be wrong; they're labelled as such, and the auditor only checks *that* a source was retrieved, not that it says what's claimed.
- Review durations are rarely published; ranges are estimates and labelled.
- The Composio managed/BYO list is a snapshot; the agent re-checks the toolkit page.
- Rate limiting is per-IP + a daily cap, on a personal API key.
