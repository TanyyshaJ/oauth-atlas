/**
 * Snapshot of Composio's managed OAuth directory
 * Source: https://docs.composio.dev/toolkits/managed-auth (retrieved 2026-12-04)
 * At that time: 139 toolkits with Composio-managed OAuth, 548 "bring your own OAuth app".
 * MCP-only entries are omitted from the BYO list below.
 */
export const COMPOSIO_SNAPSHOT_DATE = "2026-12-04";
export const COMPOSIO_CALLBACK_URL = "https://backend.composio.dev/api/v3/toolkits/auth/callback";
export const COMPOSIO_DIRECTORY_URL = "https://docs.composio.dev/toolkits/managed-auth";

export const MANAGED = `AIRCALL, Airtable, Apaleo, Asana, Attio, Basecamp, Bitbucket, Blackbaud, Boldsign, Box, Cal, Calendly, Canva, Capsule CRM, ClickUp, Confluence, Contentful, Crowdin, Dart, Daytona, Dialpad, Discord, Discord Bot, Dropbox, Dub, Dynamics 365, Eventbrite, Excel, Exist, Facebook, Fathom, Figma, Freeagent, FreshBooks, GitHub, GitLab, Gmail, Gong, Google Ads, Google AdSense, Google Analytics, Google BigQuery, Google Business Profile, Google Calendar, Google Classroom, Google Docs, Google Drive, Google Maps, Google Meet, Google Photos, Google Search Console, Google Sheets, Google Slides, Google Super, Google Tasks, Gorgias, Greenhouse, Gumroad, Harvest, HubSpot, Hugging Face, Instagram, Intercom, Jira, Kit, Linear, LinkedIn, Linkhut, Mailchimp, Meta Ads, Microsoft 365, Microsoft Bookings, Microsoft Fabric, Microsoft OneNote, Microsoft Planner, Microsoft Power Bi, Microsoft PowerPoint, Microsoft Teams, Microsoft To Do, Microsoft Word, Miro, Monday, Moneybird, Mural, NotebookLM, Notion, Omnisend, OneDrive, Outlook, PagerDuty, Pinterest, Pinterest Ads, Prisma, Productboard, Pushbullet, QuickBooks, Reddit, Reddit Ads, Resend, Roam, Salesforce, Sentry, Servicem8, SharePoint, Shippo, Slack, Slackbot, Splitwise, Square, Stack Exchange, Stripe, Supabase, Ticketmaster, Ticktick, TikTok Ads, Timely, Todoist, Trello, Twitch, Typeform, WakaTime, Webex, WhatsApp, Wrike, Yandex, YNAB, YouTube, Zendesk, Zeplin, Zoho, Zoho Bigin, Zoho Books, Zoho Desk, Zoho Inventory, Zoho Invoice, Zoho Mail, Zoho Sign, Zoho WorkDrive, Zoom`
  .split(",")
  .map((s) => s.trim());

export const BYO = `Acuity Scheduling, AdRoll, Affinity, Aha!, Ahrefs, Aikido Security, Alpaca, Anaplan, AWeber, Azure Blob Storage, Azure DevOps, Azure Monitor Activity Log, BambooHR, Beeminder, bexio, BigCommerce, Bitly, Bitwarden, Blackboard, Borneo, Brevo, Brex, Buddy.Works, Buffer, Canvas, Carta, CleverReach, ClickFunnels 2.0, Clio Manage, Clockify, Cloud 66, Clover, Commerce Layer, Constant Contact, Contacts+, Coupa, Cradl AI, CrowdStrike Falcon, D2L Brightspace, Databricks, Datadog, dbt Cloud, Deel, Deputy, DevCycle, DigitalOcean, Disqus, DocuSign, Dribbble, Dropbox Sign, Dynatrace, eBay, Egnyte, Elead, Epic Games, Follow Up Boss, Frame.io V4, freee, Freshsales, Front, Gagelist, GetResponse, Google Admin, Google Apps Script, Google Chat, Google Cloud Console, Google Cloud Logging, Google Data Studio, Google Drive Activity, Google Keep, Google Merchant Center, Google Site Verification, Google Tag Manager, Googlecontacts, Googleforms, GoTo Training, Gusto, HaloPSA, Help Scout, HighLevel Agency, HighLevel Location, Imply Polaris, Infisical, Ironclad, Jibble, Jira Service Management, Jobber, Judge.me, Kajabi, Kick, Kintone REST, Klaviyo, Kommo, Kroger, Lark, LaunchDarkly, Lawmatics, Lever, Lightspeed Retail X-Series, Linkedin Ads, Linode, LiveChat, Lodgify, MailUp, Matterport, MeisterTask, Microsoft 365 Copilot, Microsoft Advertising, Microsoft Defender, Microsoft Entra ID, Microsoft Intune, Microsoft Purview, Microsoft Sentinel, Microsoft Viva Engage, Money Forward, MongoDB, Navan, Neo4J, Neon, Netsuite, Nmbrs, OpenTable, ORCID, Parma, Paypal, PayPal Zettle, Personio, Pinecone, PingOne, Pipedrive, PlanetScale, Podio, Polar, Printful, Procore Core, Product Hunt, Quire, Railway, Ramp, Razorpay, RD Station Marketing, Rebrandly, Recruitee, Reloadly, Rillet, Roblox, Sage Intacct, Salesforce Data 360, Salesforce Service Cloud, SavvyCal, Scheduleonce, Sendloop, SendPulse, ServiceNow, ServiceTitan, SharePoint Graph, Shopify, Signeasy, SignNow, Site24x7, Smartsheet, Smokeball, Snapchat, Snowflake, Snyk, Sophos Central, SoundCloud, Spotify, Spreaker, Sprout Social, Squarespace, Storyblok, SurveyMonkey, Tally, Teamleader Focus, Threads, TIDAL, Tiktok, Tipalti, Toneden, Twilio, Twitter, Universe, Unsplash, Vercel, Vibe, Vimeo, Webflow, Whop, WildApricot, Wix, WordPress.com, Workable, Workday, Workday Adaptive Planning, Xero, Zelt, Zoho Analytics, Zoho Billing, Zoho Bookings, Zoho BugTracker, Zoho Calendar, Zoho Campaigns, Zoho Cliq, Zoho Creator, Zoho Expense, Zoho Forms, Zoho FSM, Zoho Meeting, Zoho People, Zoho Projects, Zoho Recruit, Zoho SalesIQ, Zoho Sheet, Zoom Team Chat, Zoominfo`
  .split(",")
  .map((s) => s.trim());

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const ALIASES: Record<string, string> = { x: "twitter", xtwitter: "twitter", gsuite: "googlesuper", googleworkspace: "googlesuper", meta: "facebook", ms365: "microsoft365", office365: "microsoft365" };

export function composioStatus(name: string): { managed: "yes" | "no" | "unknown"; match?: string } {
  let n = norm(name);
  n = ALIASES[n] ?? n;
  const m = MANAGED.find((x) => norm(x) === n);
  if (m) return { managed: "yes", match: m };
  const b = BYO.find((x) => norm(x) === n);
  if (b) return { managed: "no", match: b };
  return { managed: "unknown" };
}

export function composioSlugGuess(name: string) {
  return norm(name);
}
