import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import { COMPOSIO_CALLBACK_URL } from "@/data/composio";
import type { Probe } from "./schema";

/**
 * "Attempt the setup" without credentials: the agent asks us to hit real provider endpoints
 * and we record exactly what came back. These observations become `tested` evidence.
 */
export type ProbeKind = "oidc_discovery" | "authorize_endpoint" | "url_live";

function isPrivate(ip: string) {
  if (ip.includes(":")) return ip === "::1" || ip.startsWith("fc") || ip.startsWith("fd") || ip.startsWith("fe80");
  const [a, b] = ip.split(".").map(Number);
  return a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127);
}

async function safeUrl(raw: string): Promise<URL> {
  const u = new URL(raw);
  if (u.protocol !== "https:") throw new Error("only https URLs are probed");
  if (isIP(u.hostname) || /localhost|\.local$|\.internal$/i.test(u.hostname)) throw new Error("host not allowed");
  const addrs = await lookup(u.hostname, { all: true });
  if (addrs.some((a) => isPrivate(a.address))) throw new Error("host resolves to a private address");
  return u;
}

async function get(u: URL, follow: boolean) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 9000);
  try {
    const res = await fetch(u, {
      redirect: follow ? "follow" : "manual",
      signal: ctl.signal,
      headers: { "user-agent": "OAuthAtlasProbe/1.0 (+setup-guide research; no credentials)" },
    });
    const text = (await res.text()).slice(0, 4000);
    return { res, text };
  } finally {
    clearTimeout(t);
  }
}

const squash = (s: string, n = 220) => s.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, n);

export async function runProbe(kind: ProbeKind, target: string): Promise<Probe> {
  const at = new Date().toISOString();
  try {
    if (kind === "oidc_discovery") {
      const base = target.replace(/\/$/, "");
      const u = await safeUrl(base.includes(".well-known") ? base : `${base}/.well-known/openid-configuration`);
      const { res, text } = await get(u, true);
      let json: Record<string, unknown> | null = null;
      try { json = JSON.parse(text); } catch { /* not json */ }
      const ok = res.ok && !!json?.authorization_endpoint;
      return {
        check: "OIDC discovery document",
        url: u.toString(),
        ok,
        at,
        result: ok
          ? `HTTP ${res.status}. authorization_endpoint=${json!.authorization_endpoint}; token_endpoint=${json!.token_endpoint}; scopes_supported=${Array.isArray(json!.scopes_supported) ? (json!.scopes_supported as string[]).slice(0, 12).join(" ") : "n/a"}`
          : `HTTP ${res.status}. No OIDC discovery document (provider may be plain OAuth 2.0). ${squash(text, 120)}`,
      };
    }
    if (kind === "authorize_endpoint") {
      const u = await safeUrl(target);
      u.searchParams.set("client_id", u.searchParams.get("client_id") ?? "oauth-atlas-probe-invalid-client");
      u.searchParams.set("redirect_uri", COMPOSIO_CALLBACK_URL);
      u.searchParams.set("response_type", "code");
      u.searchParams.set("state", "probe");
      const { res, text } = await get(u, false);
      const loc = res.headers.get("location") ?? "";
      const body = squash(text);
      const live = res.status < 500 && res.status !== 404;
      // Only count real rejections. The client_id merely appearing in a redirect URL is NOT validation.
      const clientErr = /invalid[_ ]client|unauthorized_client|unknown client|invalid_request|redirect_uri_mismatch|\/error\b|autherror|application.*not.*found/i.test(loc + " " + body);
      return {
        check: "Authorize endpoint with a dummy client_id",
        url: u.toString(),
        ok: live,
        at,
        result: `HTTP ${res.status}${loc ? ` → redirect to ${loc.slice(0, 160)}` : ""}. ${clientErr ? "Provider rejected the unregistered client/request immediately. " : loc ? "Not rejected up front (any client check happens later, e.g. after sign-in). " : ""}${body ? `Body: ${body}` : ""}`.trim(),
      };
    }
    const u = await safeUrl(target);
    const { res, text } = await get(u, true);
    const title = /<title[^>]*>([^<]*)<\/title>/i.exec(text)?.[1]?.trim();
    return {
      check: "Link is live",
      url: u.toString(),
      ok: res.ok || res.status === 401 || res.status === 403,
      at,
      result: `HTTP ${res.status}${res.redirected ? ` (redirected to ${res.url.slice(0, 120)})` : ""}${title ? `; title: "${title.slice(0, 100)}"` : ""}${res.status === 401 || res.status === 403 ? "; requires sign-in (expected for consoles)" : ""}`,
    };
  } catch (e) {
    return { check: kind, url: target, ok: false, at, result: `Probe failed: ${(e as Error).message}` };
  }
}
