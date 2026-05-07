# Changelog

All notable changes to the GoHighLevel MCP Server are documented here.

Format follows [Keep a Changelog](https://keepachangelog.com/en/1.0.0/) and [Semantic Versioning](https://semver.org/).

---

## [v2.0.0] — 2026-05-07

Hardened fork with **15 bug fixes + 14 new composite tools + lean mode** (env-driven tool-filter). Tool count: 552 → 566. Default lean profile: 181 tools (74% smaller context vs. loading all 566). Set `GHL_TOOLSETS=all` for legacy behavior. See `PATCHES-SOLNEST.md` for the full reference.

### Added (lean mode)

- **`GHL_TOOLSETS` env var** — borrowed from github/github-mcp-server pattern. Default `core` (~181 tools / ~90k tokens). Profiles: `core`, `marketing`, `ecommerce`, `agency`, `voice`, `advanced`. Combinable: `GHL_TOOLSETS=core,voice`. Use `all` to load everything.
- **`verify_webhook_signature`** — supports Ed25519 (post-July-2026) and legacy RSA. Critical for production webhook receivers as GHL deprecates RSA scheme.
- **`ghl_speed_to_lead_audit`** — composite report: how fast new leads get their first outbound contact. Returns p50/p95 latency, SLA breaches, distribution buckets. Industry benchmark: <5min = 21x conversion lift.

### Fixed

- **`addContactTags`** / **`removeContactTags`** / **`bulkUpdateContactTags`** — defensive array deserialization. No more silent `422 tags should not be empty` errors when MCP clients JSON-encode array params.
- **`updateEmailTemplate`** — now sends required `updatedBy` field. Was 422'ing on every call.
- **`getEmailTemplates`** — reads correct nested response shape (`{builders: [...], total: [{total: N}]}`). Was reporting "Successfully retrieved undefined templates".
- **`getEmailCampaigns`** — defensive shape access on `.schedules`.
- **`getSocialAccounts`** — reads from `.results.accounts` (was reading `.accounts` directly, always returning 0).
- **`get_users`** — drops `limit`/`skip` query params that GHL rejects with 422. Applies them client-side instead.
- **`create_calendar`** — schema now exposes `teamMembers` and `eventType` (required for personal/round_robin calendars; otherwise `400 No team member found`). Handler auto-defaults `eventType` and normalizes `teamMembers` from string-or-object input.
- **`search_contacts`** — schema now exposes hidden capabilities: filter by `tags` array, cursor pagination via `startAfter`/`startAfterId`.
- **`locationId` fallback (15 sites)** — `custom-field-v2-tools`, `association-tools`, `survey-tools`, `workflow-tools` no longer pass empty string when caller omits `locationId`. They now fall back to `apiClient.getConfig().locationId`.
- **`getSurveys` / `getSurveySubmissions`** — defensive shape access. No more TypeError on `result.data.surveys.length` / `.meta.total` when GHL returns empty results.
- **`getWorkflows`** — defensive shape access on `.workflows.length` and `.reduce`.
- **`searchConversations` / `getRecentMessages`** — defensive shape access on `.conversations.length` and `.map`.
- **`bulk_add_contacts_to_workflow`** — paginates `tag`-based contact lookup. Was capped at 100 contacts; now enrolls up to 5000 per call. Critical for retroactive enrollment.
- **`list_products`** — defensive shape access on `.products` and `.total[0]`. No more TypeError when no products exist.

### Added

- **`get_contacts_by_tag`** — discoverable wrapper for "find all contacts tagged X" (the most common search use case).
- **`consolidate_tags`** — bulk-migrate contacts from old tag → new canonical tag. Supports `dryRun` preview, optional `removeOldTag`. Solves the universal GHL tag-fragmentation problem.
- **`clone_email_template`** — duplicate an existing template under a new title. Fetches HTML from preview URL.
- **`bulk_assign_contacts`** — assign many contacts to a user in one call. Per-contact updateContact. Returns counts + failures.
- **`bulk_add_contacts_to_workflow`** — enroll many contacts in a workflow at once. Pass `contactIds` directly or `tag` (auto-resolves to all contacts with that tag). Useful for retroactive enrollment after fixing missing triggers.
- **`ghl_audit_workflows`** — health-check every workflow: missing triggers (workflow won't fire), empty actions, email nodes without templates, orphan/dead nodes. Filterable by status and name. Indispensable for any GHL account with more than 5 workflows.
- **`get_pipeline_summary`** — per-stage opportunity counts and total monetary value, for one or all pipelines. Sales dashboard in one call.
- **`find_all_duplicates`** — scan all contacts and group duplicates by email/phone. Returns recommended primary (oldest createdAt) + duplicates list. GHL has no merge API — this is the discovery half. Optional tag filter for scoped cleanup.
- **`bulk_toggle_workflows`** — enable/disable many workflows at once. Filter by status, name pattern, or pass an explicit list. `dryRun` recommended. Solves GHL's #1-voted bulk-action ideas-portal request.
- **`get_deliverability_health`** — composite SMS+email health check graded against GHL's known throttle thresholds (3% opt-out, 6%/10% error rates). Returns 0–100 score, per-channel breakdown, warnings before throttling kicks in.
- **`export_custom_fields_schema`** — export full custom-field schema (fields + folders) for an object as portable JSON. Strips IDs and timestamps for re-import.
- **`import_custom_fields_schema`** — import schema into another sub-account. Creates folders first, then fields. Skips existing field-keys. Cross-location replication in 2 calls.

### Known unfixable

- **Workflow trigger creation** via REST API returns `5 NOT_FOUND: No document to update: triggers/{uuid}` — GHL's UI uses Firestore SDK directly, bypassing this REST endpoint. Use `ghl_audit_workflows` to find which workflows need triggers added in the UI.

---

## [1.0.0] — 2026-01-15

### Added — 520+ Tools across 40 categories

#### Contact Management (31 tools)
- `create_contact`, `get_contact`, `update_contact`, `delete_contact`, `search_contacts`
- `list_contacts`, `add_contact_tag`, `remove_contact_tag`, `bulk_update_contacts`
- Full contact lifecycle: notes, tasks, appointments, activities
- Contact merge, DND (do-not-disturb) management, custom field updates

#### Messaging & Conversations (20 tools)
- `send_sms`, `send_email`, `send_whatsapp`, `list_conversations`, `get_conversation`
- `create_conversation`, `update_conversation`, `delete_conversation`
- Message history, read receipts, conversation assignment

#### Opportunity Management (10 tools)
- `create_opportunity`, `get_opportunity`, `update_opportunity`, `delete_opportunity`
- `list_opportunities`, `move_opportunity_stage`, `get_pipelines`
- Pipeline management, stage transitions, deal value tracking

#### Calendar & Appointments (14 tools)
- `create_appointment`, `get_appointment`, `update_appointment`, `delete_appointment`
- `list_appointments`, `get_calendar_slots`, `list_calendars`
- Availability checking, recurring appointments, staff assignment

#### Blog Management (7 tools)
- `list_blog_posts`, `get_blog_post`, `create_blog_post`, `update_blog_post`, `delete_blog_post`
- `list_blog_categories`, `get_blog_authors`
- Full CMS: SEO fields, scheduling, category management

#### Email Marketing (5 tools)
- `list_email_campaigns`, `get_email_campaign`, `create_email_campaign`
- `update_email_campaign`, `delete_email_campaign`

#### Location Management (24 tools)
- Full sub-account configuration, business info, timezone, logo
- Social media links, payment gateway settings, custom values
- Snapshot management, location onboarding

#### Social Media Management (17 tools)
- `list_social_posts`, `create_social_post`, `schedule_social_post`
- `delete_social_post`, `get_social_accounts`, `list_social_categories`
- Multi-platform posting: Facebook, Instagram, LinkedIn, Twitter/X, GMB

#### Store Management (18 tools)
- `list_products`, `create_product`, `update_product`, `delete_product`
- `list_orders`, `get_order`, `update_order`, `list_coupons`, `create_coupon`
- E-commerce: inventory, fulfillment, discount codes

#### Payments Management (20 tools)
- `list_transactions`, `get_transaction`, `list_subscriptions`
- `create_payment_link`, `list_payment_integrations`
- Stripe integration, text2pay links, subscription management

#### Invoices & Billing (39 tools)
- Full invoice lifecycle: create, send, update, delete, mark paid
- Estimates, recurring billing, payment schedules
- Templates, line items, tax management

#### Voice AI (11 tools)
- `list_voice_agents`, `create_voice_agent`, `update_voice_agent`
- `list_voice_calls`, `get_voice_call`
- AI phone agents, call routing, voicemail

#### Custom Objects (9 tools)
- `list_objects`, `get_object`, `create_object_record`, `update_object_record`
- `delete_object_record`, `list_object_records`

#### Association Management (10 tools)
- Object-to-object associations, relationship mapping
- `create_association`, `delete_association`, `list_associations`

#### Custom Fields V2 (8 tools)
- `list_custom_fields`, `create_custom_field`, `update_custom_field`, `delete_custom_field`
- Field options, conditional logic, field grouping

#### Workflow Management (1 tool)
- `list_workflows` — enumerate all automations

#### Workflow Builder (7 tools)
- Create and manage workflow nodes, triggers, actions

#### Survey Management (2 tools)
- `list_surveys`, `get_survey_submissions`

#### Media Library (3 tools)
- `list_media_files`, `upload_media_file`, `delete_media_file`

#### Custom Menus (5 tools)
- White-label menu customization for sub-accounts

#### Marketplace & Billing (7 tools)
- `list_marketplace_installations`, `delete_marketplace_installation`
- App billing, subscription management, usage tracking

#### Phone System (2 tools)
- `list_phone_numbers`, `get_phone_number`

#### Proposals & Documents (4 tools)
- `list_documents`, `get_document`, `send_document`

---

### Infrastructure

- **MCP SDK**: `@modelcontextprotocol/sdk` v1.27.1 — 2025-11-25 spec compliance
- **Transports**: Stdio (Claude Desktop) + Streamable HTTP (Vercel/Railway)
- **Auth**: GoHighLevel Private Integrations API v2 (Bearer token)
- **Error handling**: Retry with exponential backoff, circuit breaker pattern
- **Rate limiting**: Automatic detection and wait on 429 responses
- **TypeScript**: Strict mode, full type definitions for all GHL API shapes
- **Testing**: Jest test suite with integration tests
- **Deployment**: Vercel, Railway, Render, Docker — all supported

### Documentation

- Full README with 500+ lines of examples and setup guides
- Claude Desktop and Cursor configuration snippets
- Deployment guides for all platforms
- Tool catalog with 520+ tools indexed by category
