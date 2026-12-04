import type { Guide } from "@/lib/schema";
import { github } from "./github";
import { notion } from "./notion";
import { slack } from "./slack";
import { shopify } from "./shopify";
import { xero } from "./xero";
import { x } from "./x";
import { instagram } from "./instagram";
import { gmail } from "./gmail";

/** Human-verified guides, chosen to cover different kinds of setup challenge. */
export const CURATED: Guide[] = [github, notion, slack, shopify, xero, x, instagram, gmail];
