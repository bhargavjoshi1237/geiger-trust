# Geiger Trust — market summary

A short summary of public market research (December 2026). Figures with a
source are sourced; lines marked **(judgment)** are opinion. Verify numbers
before using them in marketing.

## Target segment

**Small businesses and the agencies that manage their domains** — non-technical
owners who send email from their own domain, and agencies with 10–50 client
domains each. The product is a **Domain & Email Trust monitor**: sell domain and
email trust, not compliance.

## Why small firms act

- Small firms are attacked often: in the UK, **43%** of businesses found a
  breach or attack in the last year, phishing hit 38%, and only 47% use
  two-factor login ([GOV.UK CSBS 2025/26](https://www.gov.uk/government/statistics/cyber-security-breaches-survey-20252026/cyber-security-breaches-survey-20252026)).
- Money is lost mainly through email: business email compromise plus
  funds-transfer fraud are **58% of insured SMB incidents**
  ([Coalition 2026](https://coalitioninc.com/claims-report/2026)).
- But UK firms report a **median breach cost of £0** (same GOV.UK survey), so
  they rarely buy out of fear. **(Judgment)** They act when something outside
  forces them: mail gets rejected, an insurer or a large customer sends a
  questionnaire, or a rule applies.

### The forcing event: mailbox-provider sender rules

| Driver | Status (Dec 2026) | Reaches small senders? |
|---|---|---|
| Google/Yahoo bulk-sender rules (SPF, DKIM, DMARC) | Enforced since Feb 2024; Gmail rejections ramping since Nov 2025 ([Google](https://support.google.com/a/answer/14229414)) | Yes, directly |
| Microsoft Outlook sender rules | Junk folder since 5 May 2025 ([Microsoft](https://techcommunity.microsoft.com/blog/microsoftdefenderforoffice365blog/strengthening-email-ecosystem/4399730)) | Yes, directly |
| EU NIS2 | In force ([Reed Smith](https://www.reedsmith.com/articles/germany-implements-nis2-immediate-effect-broad-scope-near-term-registration/)) | Indirectly, via customer questionnaires |
| US CMMC Phase II, HIPAA Security Rule overhaul | Suspended / delayed to 2027 | No |

DMARC is mostly unfinished: **52.1%** of top domains have a valid DMARC record,
only **22.9%** enforce it, and more than half of Inc. 5000 companies with DMARC
sit at `p=none` ([EasyDMARC 2026](https://easydmarc.com/blog/dmarc-adoption-report-2026/)).

## Competitors and prices

| Segment | Examples and prices |
|---|---|
| DMARC monitoring (paid) | [EasyDMARC](https://easydmarc.com/pricing) $35.99/mo for 2 domains, $71.99 for 4; dmarcian $19.99 for 2, $199 for 8 ([Palisade](https://www.palisade.email/learning/easydmarc-vs-dmarcian)) |
| DMARC monitoring (free) | [Cloudflare](https://blog.cloudflare.com/dmarc-management-ga) for its DNS customers, Postmark weekly digests, Valimail Monitor |
| Attack-surface monitoring | Detectify from $249/mo, Intruder from $299/mo |
| Compliance automation | Vanta, Drata, Secureframe from ~$7.5K–15K/yr plus a $15K–50K audit |
| Identity and SaaS posture | Nudge ~$3–5/user/mo, Coro $6.99/user |

**(Judgment)** The open lane is a **cheap, multi-domain bundle in plain
English**. An agency with 15 client domains would pay over $72/month at
EasyDMARC or $199 at dmarcian, plus $249–$299 for attack-surface monitoring; a
$10–$15 app would be 10–40x cheaper.

## Why this wedge (judgment)

- A real forcing event (rejected or junked mail; spoofing that enables wire fraud).
- **No agent and no customer account access:** public DNS lookups plus a
  mailbox for DMARC reports.
- **Low liability:** the product checks and alerts; it never claims to protect.
- Agencies bring many domains each.
- SOC 2 automation has the biggest price gap but the wrong buyer, heavy
  integration work and open-source competition at the low end.

**Positioning:** "Is your email and domain set up safely? We check every day and
tell you, in plain English, exactly what to fix." Use *monitors, checks, alerts,
helps you prepare*. Never use *protects, prevents attacks, compliant, certified,
insurance-ready, guaranteed* or *hack-proof*.

## Pricing plan (judgment)

| Plan | Price | Includes |
|---|---|---|
| Free | $0 | 1 domain, checks only, no DMARC reports |
| Core | $10/mo | Up to 5 domains, 1M DMARC messages/mo, all passive checks, digest, 12 months history |
| Agency add-on | $5/mo per extra 10 domains | White-label client reports |
| Workspace/M365 review (later) | $5/mo up to 25 users | Access and two-step login review |
| Security basics pack (later) | $5/mo | Policies, procedures, checklists |

Still to check: whether Valimail, Red Sift or EasyDMARC already sell agency
bundles below $5 per domain.

## MVP vs later

| Stage | Scope |
|---|---|
| MVP | Add domains, prove ownership with a DNS TXT record, client folders for agencies |
| MVP | SPF (lookup count, include chain), DKIM discovery for common senders, DMARC policy check |
| MVP | Hosted DMARC report address: who sends email as you, alerts on unknown senders |
| MVP | Guided move from `p=none` to `quarantine` to `reject`; MTA-STS, TLS-RPT and BIMI checks |
| MVP | Passive checks: TLS certificate and domain expiry, DNS change alerts, dangling CNAMEs, security headers, look-alike domains |
| MVP | Alerts and a weekly plain-English digest |
| MVP | One-page client or board report |
| MVP | Plain-English explanations with the exact DNS record to paste |
| Later | Google Workspace / Microsoft 365 review: two-step login coverage, admin count, former staff, third-party and AI-connector access |
| Later | Security basics pack: policies, payment-verification procedure, readiness checklists |
| Later | Public trust page and answers to security questionnaires from the customer's own evidence |

Keep the MVP **passive**: no port or vulnerability scanning. Active scanning is
legally sensitive and outside what a new vendor should be trusted with
**(judgment)**. The later access review holds customer tenant tokens, and
restricted Google scopes may require a paid annual security assessment; check
the cost before committing.

## Risks (judgment)

- **Free tools cap the price:** DMARC alone is nearly free, so the bundle, the
  agency view and the guided fix must carry the price.
- **Churn:** a monitor that says "all good" every week can feel useless; it needs
  a guided journey and client reports.
- **The vendor becomes a target:** before launch it needs a public security page,
  `security.txt` with a disclosure policy, read-only scopes, encrypted token
  storage, an external penetration test and a sub-processor list.
- **Data platform risk:** breach-data providers change terms, so breach alerts
  stay optional ([HIBP](https://support.haveibeenpwned.com/hc/en-au/articles/15617510034063-What-happened-to-the-old-Pwned-subscription-plans)).
