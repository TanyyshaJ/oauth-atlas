import type { Evidence } from "@/lib/schema";
import { COMPOSIO_CALLBACK_URL } from "@/data/composio";

export const CHECKED = "2026-12-04";
export const GENERATED_AT = "2026-12-04T15:00:00.000Z";

export const sourced = (sources: string[], note?: string): Evidence => ({ level: "sourced", sources, note });
export const inferred = (note: string, sources: string[] = []): Evidence => ({ level: "inferred", sources, note });
export const unverified = (note: string, sources: string[] = []): Evidence => ({ level: "unverified", sources, note });

export const CALLBACK = COMPOSIO_CALLBACK_URL;
export const CALLBACK_NOTE =
  "Copy the exact callback URI your Composio dashboard shows when you create the auth config: Composio's docs show both an /api/v3/ and an /api/v3.1/ variant, and the provider must have an exact match.";

export function snippet(toolkit: string, env: string) {
  return `import { Composio } from "@composio/core";

const composio = new Composio({ apiKey: process.env.COMPOSIO_API_KEY });

// 1. Register YOUR provider OAuth app with Composio (once)
const authConfig = await composio.authConfigs.create("${toolkit}", {
  type: "use_custom_auth",
  authScheme: "OAUTH2",
  name: "${toolkit} (own app)",
  credentials: {
    client_id: process.env.${env}_CLIENT_ID!,
    client_secret: process.env.${env}_CLIENT_SECRET!,
  },
});

// 2. Connect an end user through your app's consent screen
const req = await composio.connectedAccounts.initiate("user_123", authConfig.id);
console.log("Send the user to:", req.redirectUrl);
await req.waitForConnection();`;
}

export const src = (url: string, title: string) => ({ url, title, checkedAt: CHECKED });
