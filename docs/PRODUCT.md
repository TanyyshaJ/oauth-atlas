# OAuth Atlas: product write-up

*Take-home, APM Integrations @ Composio · Tanisha Jain · Dec 2026*

## 1. What I learned about the problem

**The object.** A *provider OAuth app* is the client (client ID/secret, redirect URIs, scopes, branding) registered with Google, Slack and so on. In Composio, it lives inside an **auth config**. Each end user who authorizes it becomes a **connected account**. So one provider app sits behind every connection a developer's users make, and if it isn't approved, none of them can connect (or they hit warnings and caps).

**Composio's position.** Composio lends its own OAuth app for 139 toolkits (*managed auth*); 548 require *bring your own app* (directory snapshot, 4 Dec 2026). Even for managed toolkits, production teams move to their own app for consent-screen branding, custom scopes and a dedicated quota. Composio's docs say plainly that "getting OAuth approvals takes time."

**The real question developers ask** isn't "how do I create an OAuth app." It's:

> "When can my users connect, how much work is it, and what could stop me?"

Provider docs answer the *how*. They rarely say *how long*, and they mix two very different milestones together:

| Milestone | Meaning | Typical |
|---|---|---|
| **Dev-ready** | Works for me and a few test users | minutes to an hour, self-serve |
| **Launch-ready** | Any user can connect without warnings or caps | from zero to many weeks: review, security assessment, business verification, paid tiers, partner programs |

Verifying 8 providers showed the blockers are not just "app review". They come in **five kinds**:
1. **Formal review**: Meta App Review, Slack Marketplace, Shopify App Store.
2. **Security assessment**: Google restricted scopes → annual CASA.
3. **Identity/business verification**: Meta Business Verification, Google brand/domain.
4. **Commercial gates**: X pay-per-use credits, Xero connection tiers.
5. **Policy limits on unapproved apps**: Slack's 1 req/min on history for non-Marketplace apps, Google's 100 test users and 7-day tokens.

The guide format is built around making these visible early.

## 2. Users

| Persona | Job to be done | What they need from us |
|---|---|---|
| Agent builder shipping a prototype | "Get Gmail working for my demo this week" | Dev-ready path, and whether Composio-managed auth covers it |
| Startup going to production | "Plan our launch: what's the critical path?" | Effort vs wait, blockers, requirements to prepare in parallel, cost gates |
| Composio solutions/support | "Answer 'how do I get approved?' once" | A shareable, trustworthy link per app |

## 3. Product decisions

1. **Two milestones, not one doc.** Each guide has Dev-ready and Launch-ready stages with separate steps and estimates.
2. **Effort separated from waiting.** "2 h of work + 3–10 weeks of review" plans very differently from "3 days of work".
3. **Composio managed auth as a parallel track.** If it exists, ship on it today and swap later. If it doesn't, say clearly: "no user can connect until your app exists".
4. **Agent vs you, made concrete.** Every step is tagged 🤖/🧑/⏳. The agent produces the *materials* (prefilled form values, scope justifications for reviewers, Composio code, emails to providers for blockers), since emailing providers is part of the problem as stated.
5. **Evidence is a first-class UI element.** Each claim is labelled tested / sourced / inferred / unverified, with open questions listed. A deterministic auditor downgrades agent claims whose sources weren't actually retrieved.
6. **Library of 100 = index + on-demand generation + cache.** Order: BYO-required first (highest pain), then high-demand managed toolkits. 8 guides hand-verified; the rest generate on first click.
7. **Scope cuts.** OAuth2 only. No automated account creation or review submission: these need the developer's identity, payment and legal consent. The agent stops at that line and hands over.

## 4. How agents are used (and where they aren't trusted)

- **Research agent**: search and fetch of official docs + the Composio toolkit page.
- **Attempt**: credential-free probes of the real endpoints (OIDC discovery; authorize URL with a dummy client + Composio's callback, where `invalid_client` proves the endpoint is live and enforces registration; console links). Probes are re-runnable by anyone from the guide.
- **Writer**: schema-validated structured output, so the UI can render difficulty, bars, tags and evidence consistently.
- **Auditor**: deliberately *not* an LLM.
- **Human verification** for curated guides, logged at `/verification`. It changed several conclusions:
  - Slack: Easy → Hard, because of the non-Marketplace rate limits.
  - Xero: "25 connections" → 5/50/1,000 tiers.
  - X: $200 Basic → pay-per-use.
  - Composio: two callback paths in its own docs.

## 5. Metrics

- **North star:** median time from opening a guide to the first *active* connected account on the developer's own auth config.
- **Funnel:** guide view → auth config created → first connection → launch-ready (verification complete), with drop-off by step and by blocker.
- **Trust:** % of claims tested or sourced; "this is wrong" reports per 100 views; days since last check.
- **Business:** fewer "how do I get approved" tickets; faster move from managed to own-app for paying teams; share-link opens.

## 6. Where it would live in Composio

- A "Setup guide" link on **Create Auth Config → custom credentials** and on every toolkit page.
- The connected-account error states (`redirect_uri_mismatch`, `unapproved scope`) deep-link to the relevant blocker.
- Composio's own app registrations are the best possible source of "tested" evidence. With them, the internal version could mark steps as tested by Composio.

## 7. Roadmap

1. Scheduled re-checks + staleness badges; "report incorrect" → review queue.
2. A browser agent that drives the provider console with the developer watching (fills forms, the human clicks submit).
3. Approval tracker: the developer logs submission date, and we aggregate real review durations across users (turning "unverified" wait times into data).
4. Per-toolkit scope minimizer: map the Composio tools a developer enables to the minimum provider scopes, since scope choice drives review difficulty.
