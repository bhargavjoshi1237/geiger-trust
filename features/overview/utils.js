// Overview helpers and copy; pure data with no JSX so node tests can cover it.

export const PRODUCT_NAME = "Geiger Trust";

export const PRODUCT_SUMMARY = "Monitor your domains and email setup from one shared Geiger workspace, with plain-English fixes.";

// What the foundation actually does today; nothing here may describe an unbuilt module.
export const FOUNDATION_CAPABILITIES = [
  "Sign in with your existing Geiger account",
  "Open a shared Geiger project",
  "Carry your organization's team access with you (read-only)",
];

// The v1 Domain & Email Trust monitor for small businesses and agencies, then later work; every entry is planned, none is built.
export const PLANNED_MODULES = [
  { key: "domains", stage: "v1", title: "Domain list", description: "Add domains, prove ownership with a DNS TXT record and group them by client." },
  { key: "email-auth", stage: "v1", title: "SPF, DKIM, DMARC, BIMI & MTA-STS", description: "Checks SPF lookup counts and include chains, finds DKIM keys for common senders, and reads DMARC, BIMI, MTA-STS and TLS-RPT records." },
  { key: "dmarc-reports", stage: "v1", title: "DMARC report ingestion", description: "A hosted address for DMARC aggregate reports that shows who sends email as your domain and flags unknown senders." },
  { key: "enforcement", stage: "v1", title: "Path to p=reject", description: "A guided move from p=none to quarantine to reject, with readiness checks before each step." },
  { key: "domain-checks", stage: "v1", title: "Passive domain checks", description: "TLS certificate and domain expiry, DNS change watch, dangling records, security headers and look-alike domains. No port or vulnerability scanning." },
  { key: "fix-guides", stage: "v1", title: "Plain-English fix guides", description: "What each finding means and the exact DNS record to change." },
  { key: "alerts", stage: "v1", title: "Alerts & weekly digest", description: "Alerts in the suite notification bell and a weekly email summary." },
  { key: "agency", stage: "v1", title: "Agency multi-domain view", description: "One view across many client domains, with a folder per client." },
  { key: "reports", stage: "v1", title: "Client & board reports", description: "A one-page summary of current check results to share with a client or board." },
  { key: "access-review", stage: "later", title: "Workspace & Microsoft 365 access review", description: "Two-step login coverage, admin count, former staff accounts and third-party app access." },
  { key: "basics-pack", stage: "later", title: "Security basics pack", description: "Policy templates, a payment-verification procedure and readiness checklists." },
  { key: "trust-page", stage: "later", title: "Trust page", description: "A public page that shares current check results with customers." },
];

// Read-only facts about the open workspace, shaped for the overview tiles.
export function overviewFacts(project, user) {
  return [
    { key: "project", label: "Project", value: project?.name || "No project", hint: "Shared across Geiger" },
    { key: "session", label: "Session", value: user ? "Connected" : "Signed out", hint: user?.email || "Sign in through Geiger Studio" },
    { key: "access", label: "Your access", value: project?.inheritedRole || "None", hint: "Inherited from your Geiger team" },
  ];
}
