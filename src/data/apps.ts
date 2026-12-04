import { composioStatus } from "./composio";

/**
 * The 100-app library index.
 * Prioritisation (see docs/PRODUCT.md): apps where Composio users MUST bring their own OAuth app
 * come first (no managed fallback = highest pain), then high-demand managed apps where teams
 * move to their own app for branding, scopes or quota.
 */
const RAW: [string, string, string][] = [
  // --- Bring-your-own required (no Composio-managed OAuth) ---
  ["Shopify", "shopify.com", "E-commerce"],
  ["X (Twitter)", "x.com", "Social"],
  ["Xero", "xero.com", "Accounting"],
  ["DocuSign", "docusign.com", "E-signature"],
  ["Spotify", "spotify.com", "Media"],
  ["PayPal", "paypal.com", "Payments"],
  ["Pipedrive", "pipedrive.com", "CRM"],
  ["Webflow", "webflow.com", "Website"],
  ["Wix", "wix.com", "Website"],
  ["Squarespace", "squarespace.com", "Website"],
  ["eBay", "ebay.com", "E-commerce"],
  ["TikTok", "tiktok.com", "Social"],
  ["Threads", "threads.net", "Social"],
  ["Snapchat", "snapchat.com", "Social"],
  ["Vimeo", "vimeo.com", "Media"],
  ["Dropbox Sign", "sign.dropbox.com", "E-signature"],
  ["Klaviyo", "klaviyo.com", "Marketing"],
  ["Gusto", "gusto.com", "HR & Payroll"],
  ["Deel", "deel.com", "HR & Payroll"],
  ["BambooHR", "bamboohr.com", "HR & Payroll"],
  ["Personio", "personio.com", "HR & Payroll"],
  ["Workday", "workday.com", "HR & Payroll"],
  ["NetSuite", "netsuite.com", "ERP"],
  ["ServiceNow", "servicenow.com", "ITSM"],
  ["Smartsheet", "smartsheet.com", "Productivity"],
  ["SurveyMonkey", "surveymonkey.com", "Forms"],
  ["Front", "front.com", "Support"],
  ["Help Scout", "helpscout.com", "Support"],
  ["Freshsales", "freshworks.com/crm", "CRM"],
  ["Lever", "lever.co", "Recruiting"],
  ["Workable", "workable.com", "Recruiting"],
  ["Brex", "brex.com", "Finance"],
  ["Ramp", "ramp.com", "Finance"],
  ["Razorpay", "razorpay.com", "Payments"],
  ["Snowflake", "snowflake.com", "Data"],
  ["Databricks", "databricks.com", "Data"],
  ["Datadog", "datadoghq.com", "DevOps"],
  ["DigitalOcean", "digitalocean.com", "DevOps"],
  ["Vercel", "vercel.com", "DevOps"],
  ["MongoDB", "mongodb.com", "Data"],
  ["Neon", "neon.tech", "Data"],
  ["Azure DevOps", "dev.azure.com", "DevOps"],
  ["Microsoft Entra ID", "entra.microsoft.com", "Identity"],
  ["Google Chat", "chat.google.com", "Communication"],
  ["Google Forms", "forms.google.com", "Forms"],
  ["Google Contacts", "contacts.google.com", "Productivity"],
  ["LinkedIn Ads", "business.linkedin.com", "Ads"],
  ["Microsoft Advertising", "ads.microsoft.com", "Ads"],
  ["Constant Contact", "constantcontact.com", "Marketing"],
  ["Brevo", "brevo.com", "Marketing"],
  ["Buffer", "buffer.com", "Social"],
  ["Sprout Social", "sproutsocial.com", "Social"],
  ["Bitly", "bitly.com", "Marketing"],
  ["Canvas LMS", "instructure.com", "Education"],
  ["Procore", "procore.com", "Construction"],
  ["Clio", "clio.com", "Legal"],
  ["Twilio", "twilio.com", "Communication"],
  ["WordPress.com", "wordpress.com", "Website"],
  ["Zoom Team Chat", "zoom.us", "Communication"],
  ["Lark", "larksuite.com", "Productivity"],
  // --- Managed by Composio, but teams move to their own app for production ---
  ["Gmail", "gmail.com", "Email"],
  ["Google Drive", "drive.google.com", "Storage"],
  ["Google Calendar", "calendar.google.com", "Calendar"],
  ["Slack", "slack.com", "Communication"],
  ["GitHub", "github.com", "DevOps"],
  ["Notion", "notion.so", "Productivity"],
  ["HubSpot", "hubspot.com", "CRM"],
  ["Salesforce", "salesforce.com", "CRM"],
  ["Jira", "atlassian.com/software/jira", "Project management"],
  ["Linear", "linear.app", "Project management"],
  ["Asana", "asana.com", "Project management"],
  ["Microsoft Teams", "teams.microsoft.com", "Communication"],
  ["Outlook", "outlook.com", "Email"],
  ["Zoom", "zoom.us", "Communication"],
  ["Figma", "figma.com", "Design"],
  ["Dropbox", "dropbox.com", "Storage"],
  ["Box", "box.com", "Storage"],
  ["Airtable", "airtable.com", "Productivity"],
  ["Discord", "discord.com", "Communication"],
  ["Intercom", "intercom.com", "Support"],
  ["Zendesk", "zendesk.com", "Support"],
  ["QuickBooks", "quickbooks.intuit.com", "Accounting"],
  ["Stripe", "stripe.com", "Payments"],
  ["LinkedIn", "linkedin.com", "Social"],
  ["Instagram", "instagram.com", "Social"],
  ["Facebook", "facebook.com", "Social"],
  ["YouTube", "youtube.com", "Media"],
  ["Reddit", "reddit.com", "Social"],
  ["Trello", "trello.com", "Project management"],
  ["ClickUp", "clickup.com", "Project management"],
  ["Monday", "monday.com", "Project management"],
  ["Miro", "miro.com", "Design"],
  ["Canva", "canva.com", "Design"],
  ["Calendly", "calendly.com", "Calendar"],
  ["Typeform", "typeform.com", "Forms"],
  ["Mailchimp", "mailchimp.com", "Marketing"],
  ["GitLab", "gitlab.com", "DevOps"],
  ["Confluence", "atlassian.com/software/confluence", "Productivity"],
  ["Attio", "attio.com", "CRM"],
  ["Sentry", "sentry.io", "DevOps"],
];

export const slugify = (s: string) =>
  s.toLowerCase().replace(/\(.*?\)/g, (m) => " " + m.slice(1, -1)).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export type AppEntry = { slug: string; name: string; website: string; category: string; managed: "yes" | "no" | "unknown" };

export const APPS: AppEntry[] = RAW.map(([name, website, category]) => {
  const lookup = name === "X (Twitter)" ? "Twitter" : name === "Canvas LMS" ? "Canvas" : name === "Clio" ? "Clio Manage" : name === "Procore" ? "Procore Core" : name === "Google Forms" ? "Googleforms" : name === "Google Contacts" ? "Googlecontacts" : name;
  return { slug: slugify(name), name, website, category, managed: composioStatus(lookup).managed };
});

export const findApp = (slug: string) => APPS.find((a) => a.slug === slug);
