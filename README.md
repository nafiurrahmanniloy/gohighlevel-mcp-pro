# GoHighLevel MCP Server — Pro

**The most useful GoHighLevel MCP server in the market.**

**566 tools across 44 categories**, but **~90k tokens of context by default** instead of 350k. Lean mode loads only the agency-80% subset on startup; you opt in to the rest. This is the single difference that determines whether a 500+ tool MCP gets uninstalled in a week or stays in your config for years.

Plus 15 bug fixes and 14 agency-grade composites that no other GHL MCP ships today — `find_all_duplicates`, `consolidate_tags`, `bulk_toggle_workflows`, `ghl_audit_workflows`, `ghl_speed_to_lead_audit`, `verify_webhook_signature` (Ed25519, future-proofed for July 2026), and 8 more.

```bash
git clone https://github.com/nafiurrahmanniloy/gohighlevel-mcp-pro.git
cd gohighlevel-mcp-pro
bash install.sh
```

[![Tools](https://img.shields.io/badge/tools-566-purple)](PATCHES.md)
[![Categories](https://img.shields.io/badge/categories-44-blueviolet)](#whats-in-the-box)
[![Default profile](https://img.shields.io/badge/default-181%20tools%20%2F%20~90k%20tokens-orange)](#pick-your-toolset)
[![node](https://img.shields.io/badge/node-%E2%89%A520-green)](https://nodejs.org)
[![MCP SDK](https://img.shields.io/badge/MCP-1.27-blue)](https://modelcontextprotocol.io)
[![GHL API](https://img.shields.io/badge/GHL-V2-orange)](https://highlevel.stoplight.io)
[![License](https://img.shields.io/badge/license-Community-brightgreen)](LICENSE)

[Deploy to Vercel](https://vercel.com/new/clone?repository-url=https://github.com/nafiurrahmanniloy/gohighlevel-mcp-pro) · [Deploy to Railway](https://railway.app/new/template) · [Deploy to Render](https://render.com/deploy)

---

## Why this fork?

Every other GHL MCP gives you raw API endpoints + a 350k-token context bomb. This fork gives you composites that map to operations agencies actually pay for, plus a sane default that doesn't kill your conversation budget.

- **Lean mode by default** (the #1 thing). Set `GHL_TOOLSETS=core` (the default) and you get ~181 tools — the agency 80% case. Compose `core,voice` or pick exact modules. Set `all` to load everything. Pattern borrowed from [github/github-mcp-server](https://github.com/github/github-mcp-server). Saves ~260k tokens of context vs the naive default.
- **Composites that map to top-voted GHL feature requests.** When GHL users vote on [ideas.gohighlevel.com](https://ideas.gohighlevel.com), the #1 ask is bulk operations on workflows — we ship `bulk_toggle_workflows`. The "merge contacts API" GHL refuses to build? We ship `find_all_duplicates` so you can fix it in the UI in minutes instead of hours. The June 2026 webhook auth migration nobody is ready for? We ship `verify_webhook_signature` with both Ed25519 + RSA support.
- **Battle-tested defensive code.** 15 bugs that broke the base servers — silent 422s on tags, wrong response shapes, empty-string locationIds, missing `updatedBy` field, response.length on undefined arrays — are fixed and documented in [PATCHES-SOLNEST.md](PATCHES-SOLNEST.md). Every patch is in both `src/` and `dist/` so it survives `npm run build`.
- **One-shot dashboards instead of API spelunking.** `get_pipeline_summary` → sales report in one call. `get_deliverability_health` → 0–100 score before GHL throttles you. `ghl_audit_workflows` → which workflows are actually wired up. `ghl_speed_to_lead_audit` → are your SDRs hitting the 5-minute SLA.

---

## What you can do in one Claude prompt

```
"Audit my GHL workflows and tell me which ones are missing triggers."
```
→ `ghl_audit_workflows` returns a structured report: 36 workflows scanned, 8 missing triggers (will never fire), 3 email nodes without templates, with direct UI links for each.

```
"Fix the tag fragmentation in my account: migrate everything tagged
'source:ig_dm' to 'source-ig-dm' and remove the old tag."
```
→ `consolidate_tags` with `dryRun: true` first, shows you what would change, then `removeOldTag: true` finishes the job.

```
"Show me a sales dashboard: opportunities per stage with total value."
```
→ `get_pipeline_summary` returns 5 pipelines, 429 opportunities, $X total, per-stage breakdown.

```
"Find every duplicate contact in my CRM."
```
→ `find_all_duplicates` paginates ~10k contacts, groups by normalized email/phone, returns recommended primary (oldest = most history) for human review.

```
"Replicate the custom-field schema from my master sub-account
(LOC_A) into the new sub-account (LOC_B)."
```
→ `export_custom_fields_schema` followed by `import_custom_fields_schema` with the target `locationId`. Done in 2 calls instead of 50–200 manual clicks.

---

## Install

```bash
git clone https://github.com/nafiurrahmanniloy/gohighlevel-mcp-pro.git
cd gohighlevel-mcp-pro
npm install
cp .env.example .env   # edit GHL_API_KEY and GHL_LOCATION_ID
npm run build
```

Add to Claude Desktop (`claude_desktop_config.json`):
```json
{
  "mcpServers": {
    "ghl": {
      "command": "node",
      "args": ["/absolute/path/to/gohighlevel-mcp-pro/dist/server.js"],
      "env": {
        "GHL_API_KEY": "pit-...",
        "GHL_LOCATION_ID": "...",
        "GHL_TOOLSETS": "core"
      }
    }
  }
}
```

Get your `GHL_API_KEY` from **Settings → Private Integrations** in any sub-account. Get your `GHL_LOCATION_ID` from the URL when you're inside that sub-account.

### Pick your toolset

`GHL_TOOLSETS` controls which tools load. Default is `core` (181 tools). Combine profiles or pick exact modules:

| Profile | Tools | Includes |
|---|---|---|
| `core` (default) | **181** | contact, conversation, calendar, opportunity, workflows, workflowBuilder, email, reporting, users, forms, location |
| `marketing` | 92 | blog, funnels, campaigns, links, socialMedia, media, templates, reputation |
| `ecommerce` | 69 | store, products, payments, invoices |
| `agency` | 49 | saas, snapshots, businesses, companies, marketplace, customMenus, agentStudio |
| `voice` | 46 | voiceAI, phone, phoneSystem |
| `advanced` | 129 | associations, customFieldsV2, objects, surveys, webhooks, triggers, emailISV, proposals, affiliates, courses, smartLists |
| `all` | **566** | Everything (legacy mode, ~350k tokens of context) |

Examples:
- `GHL_TOOLSETS=core,voice` → core + voice AI (227 tools)
- `GHL_TOOLSETS=core,advanced` → core + webhook signature verification + custom fields v2 (310 tools)
- `GHL_TOOLSETS=contact,calendar` → just two specific modules (~75 tools)
- `GHL_TOOLSETS=all` → load everything (566 tools / ~350k tokens)

---

## What's in the box

**566 tools across 44 categories** (181 in default lean profile).

### Top categories by tool count

| Category | Tools | Category | Tools |
|---|---|---|---|
| calendar | 39 | invoices | 17 |
| contacts | 36 | workflows | 16 |
| courses | 32 | affiliates | 16 |
| locations | 27 | phone-system | 15 |
| payments | 22 | analytics | 14 |
| conversations | 20 | reputation | 14 |
| phone-numbers | 20 | campaigns | 12 |
| social-media | 19 | saas | 12 |
| templates | 18 | products | 11 |
| stores | 17 | + 25 more categories | … |

### Killer tools by use case

| Category | Killer tools |
|---|---|
| **Workflow ops** | `ghl_audit_workflows` · `bulk_toggle_workflows` · `ghl_clone_workflow` · `bulk_add_contacts_to_workflow` |
| **Tag management** | `consolidate_tags` · `get_contacts_by_tag` · `add_contact_tags` · `bulk_update_contact_tags` |
| **Contact ops** | `find_all_duplicates` · `bulk_assign_contacts` · `search_contacts` (with cursor pagination) |
| **Custom fields** | `export_custom_fields_schema` · `import_custom_fields_schema` (cross-location) |
| **Reporting** | `get_pipeline_summary` · `get_deliverability_health` · `ghl_speed_to_lead_audit` · `get_email_reports` · `get_sms_reports` |
| **Webhooks (advanced)** | `verify_webhook_signature` (Ed25519 + RSA, future-proofed for July 2026) · `create_webhook` · `retry_webhook` |
| **Email** | `clone_email_template` · `update_email_template` (fixed!) · `get_email_templates` |
| **Calendar** | `create_calendar` (fixed schema!) · `get_free_slots` · `create_appointment` |
| **Sales** | `search_opportunities` · `get_pipeline_summary` · `get_pipelines` · `update_opportunity_status` |
| **+ 32 more categories** | Voice AI, Surveys, Courses, Invoices, Proposals, Affiliates, etc. |

For the full catalog, run `tools/list` against the running server, or read [PATCHES.md](PATCHES.md) for the bug-by-bug + tool-by-tool reference.

---

## What's fixed (15 bugs)

Silent failures across the most-used flows have been hardened:

- **`add_contact_tags` / `remove_contact_tags`** silently 422'd on JSON-encoded array params (most MCP clients send arrays this way)
- **`update_email_template`** was missing the required `updatedBy` field — every call returned 422
- **`get_email_templates`** read the wrong response shape and reported `"Successfully retrieved undefined templates"`
- **`get_social_accounts`** read from `.accounts` instead of `.results.accounts` and always returned 0
- **`get_users`** sent `limit`/`skip` query params that GHL rejects with 422
- **`create_calendar`** schema didn't expose `teamMembers` or `eventType`, blocking personal/round-robin calendars
- **15 `locationId` empty-string fallbacks** sent empty strings instead of falling back to the configured location
- **5 unsafe response-shape accesses** threw TypeErrors when GHL returned empty arrays
- **`bulk_add_contacts_to_workflow`** was capped at 100 contacts when given a tag — now paginates up to 5000

Full bug-by-bug detail in [PATCHES.md](PATCHES.md).

---

## Known unfixable

GHL's REST API has two server-side limitations no third-party tool can fix:

- **Workflow trigger creation** returns `5 NOT_FOUND: No document to update: triggers/{uuid}` because GHL's UI uses Firestore SDK directly, bypassing the REST endpoint. Workaround: create workflows via API, then add triggers in the UI. Use `ghl_audit_workflows` to find which ones still need triggers.
- **Contact merge** has no API at all (top-voted unfulfilled feature request). Workaround: `find_all_duplicates` returns the IDs and recommended primary; merge in the GHL UI Manage & Merge tool.

---

## License

See [LICENSE](LICENSE). Free for personal, educational, and non-commercial use; modification welcome.

---

⭐ **If this saved you time, star the repo.** That's how more agencies find it.

Maintained by [Nafiur Rahman](https://github.com/nafiurrahmanniloy) — building AI infra at [Solnest AI](https://github.com/nafiurrahmanniloy).
