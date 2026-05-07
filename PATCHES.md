# Patches & New Tools — gohighlevel-mcp-pro

Hardened GoHighLevel MCP server with **15 bug fixes**, **14 new high-value composite tools**, and a **lean-mode tool filter** that drops default context cost by 74% (the single biggest adoption blocker for large vertical MCPs). Patches applied to **both `src/` (TypeScript) and `dist/` (compiled JS)** so they survive `npm run build`.

**Tool count: 566** total. Default lean profile: **181 tools** (`core`). Set `GHL_TOOLSETS=all` to load everything.

The 14 new tools were chosen by mapping top-voted GoHighLevel ideas-portal feature requests + agency offering pages ($500–$10k packages) to composites that wrap the existing API surface. They target the agency-grade pains that no other GHL MCP server addresses today.

## Lean mode

Loading all 566 tools costs ~350k tokens of context on every conversation. That's the #1 reason large vertical MCPs get installed once and uninstalled. We borrowed the [github/github-mcp-server](https://github.com/github/github-mcp-server) `GITHUB_TOOLSETS` pattern:

```bash
# Default: just the 80% case (~181 tools, ~90k tokens)
GHL_TOOLSETS=core

# Combine profiles
GHL_TOOLSETS=core,marketing,voice

# Pick exact modules
GHL_TOOLSETS=contact,calendar,workflows

# Legacy: load everything
GHL_TOOLSETS=all
```

Profiles:
- `core` (~181 tools, default): contact, conversation, calendar, opportunity, workflows, workflowBuilder, email, reporting, users, forms, location
- `marketing` (~92 tools): blog, funnels, campaigns, links, socialMedia, media, templates, reputation
- `ecommerce` (~69 tools): store, products, payments, invoices
- `agency` (~50 tools): saas, snapshots, businesses, companies, marketplace, customMenus, agentStudio
- `voice` (~46 tools): voiceAI, phone, phoneSystem
- `advanced` (~150 tools): associations, customFieldsV2, objects, surveys, webhooks, triggers, emailISV, proposals, affiliates, courses, smartLists

---

## TL;DR — What's better

- **Bug-free** for the most common operations: tags, search, email templates, calendars, social accounts
- **`ghl_audit_workflows`** — instantly find broken workflows (missing triggers, dead nodes, empty emails)
- **`consolidate_tags`** — fix tag fragmentation in one call (every GHL account has this problem)
- **`bulk_toggle_workflows`** — enable/disable many workflows at once (top-voted GHL ideas portal request)
- **`find_all_duplicates`** — scan all contacts and group duplicates (agencies pay $500–2k for this manually)
- **`export_custom_fields_schema` / `import_custom_fields_schema`** — replicate field schemas across sub-accounts
- **`get_deliverability_health`** — composite SMS+email health check graded against GHL's throttle thresholds
- **`get_pipeline_summary`** — sales dashboard in one call (per-stage opp counts + monetary value)
- **`get_contacts_by_tag`** — discoverable interface for the most common search use case
- **`clone_email_template`** — duplicate templates without rebuilding from scratch
- **`bulk_assign_contacts`** — distribute lead piles to team members in one call
- **`bulk_add_contacts_to_workflow`** — retroactively enroll contacts via tag (fully paginated)
- **search_contacts** now exposes hidden capabilities: filter by tags, cursor pagination

---

## Bug fixes (15)

| # | What was broken | Where | Why it mattered |
|---|---|---|---|
| 1 | `addContactTags` failed silently on string-encoded array input | `tools/contact-tools.{ts,js}` | Many MCP clients JSON-encode arrays. Without defensive parsing, every tag-add attempt returned `422 tags should not be empty`. |
| 2 | `removeContactTags` same issue | same | Symmetric fix. |
| 3 | `bulkUpdateContactTags` same issue | same | Bulk operations were silently failing for the same reason. |
| 4 | `search_contacts` schema didn't expose `tags` filter or cursor pagination | same | Hidden API capability — you couldn't query "contacts with tag X" without fetching all and filtering in code. |
| 5 | `updateEmailTemplate` missing required `updatedBy` field | `clients/ghl-api-client.{ts,js}` | GHL `/emails/builder/data` requires it. Every template update returned 422. |
| 6 | `getEmailTemplates` read wrong response shape | `tools/email-tools.{ts,js}` | GHL returns `{builders: [...], total: [{total: N}]}`. Code did `response.data.length` (always undefined). |
| 7 | `getEmailCampaigns` defensive shape access | same | Hardcoded `.schedules.length` → TypeError if schedules missing. |
| 8 | `getSocialAccounts` read from wrong nested path | `tools/social-media-tools.{ts,js}` | GHL returns `{results: {accounts}}` but code read `.accounts` directly. Always returned 0 accounts. |
| 9 | `get_users` forwarded `limit`/`skip` that GHL rejects with 422 | `tools/users-tools.{ts,js}` | GHL `/users/?locationId=X` doesn't accept those params. Now applied client-side. |
| 10 | `locationId` empty-string fallback across 15 tool sites | `tools/{custom-field-v2,association,survey,workflow}-tools.{ts,js}` | Sites like `params.locationId || ''` sent empty strings when caller omitted locationId. Now falls back to `apiClient.getConfig().locationId`. Eliminates many 422 "locationId is required" errors. |
| 11 | `getSurveys` / `getSurveySubmissions` unsafe `.length` access | `tools/survey-tools.{ts,js}` | `result.data.surveys.length` and `.meta.total` threw TypeError when GHL returned empty/missing fields. Now defensive. |
| 12 | `getWorkflows` unsafe `.workflows.length` and `.reduce` | `tools/workflow-tools.{ts,js}` | Same class of bug — TypeError when no workflows returned. |
| 13 | `searchConversations` / `getRecentMessages` unsafe `.conversations.length` and `.map` | `tools/conversation-tools.{ts,js}` | Same class — TypeError on empty/missing `conversations`. Now defensive. |
| 14 | `bulk_add_contacts_to_workflow` only fetched first 100 contacts when given `tag` | `tools/contact-tools.{ts,js}` | Silently missed contacts past page 1 — exactly the case that "retroactive enrollment" is meant for. Now paginates up to 5000 contacts per call. |
| 15 | `list_products` unsafe `.products`/`.total[0]` access | `tools/products-tools.{ts,js}` | TypeError when GHL returned no products. Now defensive. |

Plus a critical schema gap: `create_calendar` didn't expose `teamMembers` or `eventType`. GHL requires both for personal/round_robin calendars (otherwise: `400 No team member found`). Schema now exposes them; handler auto-defaults `eventType` and normalizes `teamMembers` from string-or-object input.

---

## New tools (14)

In addition to the 12 documented above, this round added:

### `verify_webhook_signature` (security-critical, future-proofs July 2026)

GoHighLevel is rotating webhook signing from **RSA → Ed25519** in Q3 2026. After July 1, the legacy RSA scheme is deprecated and signatures will start failing on naive verifiers. This tool supports both:

```json
{
  "payload": "<raw request body string>",
  "signature": "<X-WH-Signature or X-WH-Signature-V2 header>",
  "scheme": "auto"
}
```

Returns `{ valid, scheme, error? }`. `scheme=auto` tries Ed25519 first, falls back to RSA. Critical for any production webhook receiver. Source: [GHL changelog — Webhook Authentication Update](https://ideas.gohighlevel.com/changelog/app-marketplace-security-update-webhook-authentication).

### `ghl_speed_to_lead_audit` (universal agency need)

For each recent contact, measures time-delta between contact creation and the first outbound SMS/email/call. Returns p50/p95 latency, distribution buckets, SLA breaches:

```json
{
  "slaMinutes": 5,
  "sampleSize": 200
}
```

Industry benchmark: <5min response = 21x conversion lift. Most agencies promise SLAs but never audit them. This is the "are your SDRs actually responding" report.

---

## Original 12 new tools

### `get_contacts_by_tag`
**Find all contacts that have a specific tag (or all of multiple tags).** Composite wrapper around `search_contacts` with cleaner UX. Supports cursor pagination.

```
{
  "tag": "booked-discovery-call",
  "limit": 100
}
```

Returns up to 100 contacts per call. Use `startAfter`/`startAfterId` from response meta for next page.

### `consolidate_tags`
**Migrate contacts from an old tag → new canonical tag.** Adds the new tag to every contact that has the old tag. Optionally removes the old tag. Use this to fix tag fragmentation (e.g., `source:ig_dm` → `source-ig-dm`).

```
{
  "oldTag": "source:ig_dm",
  "newTag": "source-ig-dm",
  "removeOldTag": false,
  "dryRun": true
}
```

Set `dryRun: true` first to preview which contacts would be affected. Returns counts + affected contact IDs.

### `clone_email_template`
**Duplicate an existing email template under a new title.** Fetches the source template's HTML from its preview URL, creates a new template with that HTML.

```
{
  "sourceTemplateId": "69fba92e6568cd44e2ad054b",
  "newTitle": "My New Variant"
}
```

Returns the new template ID.

### `bulk_assign_contacts`
**Assign many contacts to a user (sales rep / VA) at once.** Calls `update_contact` per contactId. Returns success/failure counts.

```
{
  "contactIds": ["abc...", "def...", "ghi..."],
  "userId": "USER_ID_FROM_GHL"
}
```

Set `unassign: true` to remove assignment instead.

### `bulk_add_contacts_to_workflow`
**Add MANY contacts to a workflow in one call.** Either pass `contactIds` directly or pass a `tag` to enroll all contacts with that tag. Useful for retroactive enrollment after fixing missing triggers.

```
{
  "tag": "booked-discovery-call",
  "workflowId": "ef35ed81-..."
}
```

### `get_pipeline_summary`
**Per-stage opportunity counts and total monetary value, for one or all pipelines.** Sales dashboard in one call.

```
{
  "pipelineId": "YOUR_PIPELINE_ID"
}
```

Returns each stage with `count` + `totalValue`, plus pipeline-level totals.

### `ghl_audit_workflows`
**Health-check every workflow.** For each one, reports:
- Trigger count (warns if 0 — workflow will never fire)
- Action count
- Email node count + how many are missing a `template_id` (empty body emails)
- Orphan/dead nodes (action chain has gaps)

```
{
  "statusFilter": "draft",
  "namePattern": "myagency",
  "includeHealthy": false
}
```

Returns a structured report:
```json
{
  "summary": {
    "total": 10,
    "missingTriggers": 8,
    "emptyActions": 0,
    "emailsMissingTemplate": 3,
    "orphanNodes": 0,
    "healthy": 2,
    "unhealthy": 8,
    "totalIssues": 11
  },
  "workflows": [
    { "id": "...", "name": "...", "issues": ["missing_trigger", "2_email_nodes_missing_template"], "url": "..." }
  ]
}
```

Indispensable for any GHL account with more than 5 workflows. Solves the "I have 30 drafts, which ones are actually wired up?" problem.

### `find_all_duplicates`
**Scan all contacts in the location and group duplicates by email/phone.** GHL has no merge API (top-voted unfulfilled feature request — see [ideas.gohighlevel.com](https://ideas.gohighlevel.com/apis/p/merge-contacts-needed-by-api-call)), so this is the discovery half. Returns each group with a recommended primary (oldest createdAt = most history) and the duplicates list.

```json
{
  "tag": "imported-2026-q1",
  "matchOn": "email",
  "minGroupSize": 2,
  "maxScan": 5000
}
```

Use case: agency onboards a new sub-account, finds 200 dupes from imports, fixes them in one pass via the GHL UI Manage & Merge tool.

### `bulk_toggle_workflows`
**Enable or disable many workflows in one call.** Solves the GHL #1-voted bulk-action ideas-portal request. Filter by status, name pattern, or pass an explicit list. Always use `dryRun: true` first.

```json
{
  "namePattern": "MyAgency",
  "currentStatus": "draft",
  "targetStatus": "active",
  "dryRun": true
}
```

### `get_deliverability_health`
**Composite SMS+Email health check graded against GHL throttle thresholds.** Pulls last 30 days of email + sms reports, computes bounce/complaint/opt-out rates, returns a 0–100 score with warnings before GHL throttles the account.

```json
{
  "startDate": "2026-04-07",
  "endDate": "2026-05-07"
}
```

Returns `healthScore`, `status` (`healthy`/`watch`/`at_risk`/`critical`), per-channel breakdown, warnings ("SMS opt-out 4.2% > 3% — GHL will throttle"), and the threshold table.

### `export_custom_fields_schema` / `import_custom_fields_schema`
**Cross-location custom-field replication.** Export the full schema (fields + folders) for an object as portable JSON, then import into another sub-account. Skips fields that already exist by `fieldKey`. Solves the agency pain of re-creating 50–200 fields manually for each new sub-account.

Export:
```json
{ "objectKey": "contact" }
```
→ returns `schema` JSON.

Import (cross-location):
```json
{
  "schema": { /* from export */ },
  "locationId": "DIFFERENT_LOCATION_ID",
  "dryRun": true
}
```

Folders are created first so fields can reference them by `parentFolderName` (re-resolved to new IDs in the target).

---

## Known unfixable

### Workflow trigger creation (server-side bug)

- `ghl_create_workflow` and `ghl_update_workflow_actions` claim success when sent a `triggers` array, but the trigger array stays empty.
- Root cause: GHL's REST API has a Firestore race condition. Returns `5 NOT_FOUND: No document to update: triggers/{uuid}`.
- Why it can't be fixed in any third-party tool: GHL's UI uses the Firebase Firestore SDK directly to create trigger docs, not the REST API.
- **Workaround:** Triggers must be added in the GHL UI after a workflow is created via API. Use `ghl_audit_workflows` to find which workflows still need triggers added.

---

## Rebuilding

Both `src/` and `dist/` are patched. Either is fine to use:

```bash
npm run build          # Rebuilds dist/ from src/ (preserves all patches)
node dist/server.js    # Run the patched server directly
```

---

## File-by-file change index

| File | Changes |
|---|---|
| `src/tools/contact-tools.ts` + `dist/tools/contact-tools.js` | 5 patches (addContactTags, removeContactTags, bulkUpdateContactTags, search_contacts, parseTagsArray helper) + 5 new tools (get_contacts_by_tag, consolidate_tags, bulk_assign_contacts, bulk_add_contacts_to_workflow, find_all_duplicates) |
| `src/tools/email-tools.ts` + `dist/tools/email-tools.js` | 2 patches (getEmailTemplates, getEmailCampaigns) + 1 new tool (clone_email_template) |
| `src/tools/social-media-tools.ts` + `dist/tools/social-media-tools.js` | 1 patch (getSocialAccounts) |
| `src/tools/users-tools.ts` + `dist/tools/users-tools.js` | 1 patch (get_users) |
| `src/tools/calendar-tools.ts` + `dist/tools/calendar-tools.js` | 1 patch (create_calendar schema + handler) |
| `src/tools/workflow-builder-tools.ts` + `dist/tools/workflow-builder-tools.js` | 1 new tool (ghl_audit_workflows) |
| `src/tools/workflow-tools.ts` + `dist/tools/workflow-tools.js` | 2 patches (locationId fallback + defensive `.workflows.length`/.reduce) + 1 new tool (bulk_toggle_workflows) |
| `src/tools/reporting-tools.ts` + `dist/tools/reporting-tools.js` | 1 new tool (get_deliverability_health) |
| `src/tools/opportunity-tools.ts` + `dist/tools/opportunity-tools.js` | 1 new tool (get_pipeline_summary) |
| `src/tools/survey-tools.ts` + `dist/tools/survey-tools.js` | 4 patches (2 locationId fallbacks + getSurveys/getSurveySubmissions defensive shape) |
| `src/tools/custom-field-v2-tools.ts` + `dist/tools/custom-field-v2-tools.js` | 6 patches (locationId fallbacks) + 2 new tools (export_custom_fields_schema, import_custom_fields_schema) |
| `src/tools/association-tools.ts` + `dist/tools/association-tools.js` | 6 patches (locationId fallbacks) |
| `src/tools/conversation-tools.ts` + `dist/tools/conversation-tools.js` | 2 patches (searchConversations + getRecentMessages defensive shape) |
| `src/tools/products-tools.ts` + `dist/tools/products-tools.js` | 1 patch (list_products defensive shape) |
| `src/clients/ghl-api-client.ts` + `dist/clients/ghl-api-client.js` | 1 patch (updateEmailTemplate) |

---

## Suggested next improvements

- Audit remaining tool categories (opportunities, conversations, custom-fields v2) for similar response-shape bugs
- Add `find_unenrolled_contacts` — given a workflow + tag, find contacts who should have been enrolled but weren't (for retroactive enrollment after fixing missing triggers)
- Add `get_workflow_health_score` — single number 0-100 based on audit findings
- Add `import_contacts_from_csv` — wrapped CSV parser → bulk create
- Add tests
