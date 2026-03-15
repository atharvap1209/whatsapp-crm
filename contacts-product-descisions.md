# Contacts Module — Product Decision Log
**Product:** CRM for Indian SMBs
**Module:** Contacts
**Version:** 1.0
**Status:** Locked
**Last Updated:** February 2026

---

## How to Read This Document

Every decision has four parts:
- **Decision** — what we decided, stated precisely
- **Why** — the reasoning, including Indian SMB context
- **Alternatives Considered** — what we evaluated and rejected
- **Engineering Note** — what this means for the build

---

## Section 1 — Data Model Decisions

---

### D-01 — Can a Contact exist without an Account?

**Decision:**
Yes. Contacts can be standalone — no Account required at creation. The system nudges the user to link an Account but does not block the save.

**Why:**
In Indian SMB sales, Arvind often captures contacts from WhatsApp before knowing the company. Patel saab calls — he's a referral, individual contractor, possibly unregistered. Forcing an Account at creation breaks the WhatsApp quick-capture flow — the most critical interaction in the product. Data completeness is a goal, not a gate.

**Alternatives Considered:**
- Account mandatory — rejected. Breaks WhatsApp capture flow entirely.
- Account optional with no nudge — rejected. Data stays incomplete forever with no encouragement to fix it.

**Engineering Note:**
Contact.account_id is nullable. On the detail page, show a soft prompt when account_id is null: *"No account linked. Add one?"* — tappable CTA, not a warning banner.

---

### D-02 — Can a Contact belong to multiple Accounts?

**Decision:**
Yes — but with a constraint. One **primary account** and unlimited **secondary accounts**. Primary account flows into Deals and reports. Secondary accounts are reference-only — visible on the contact record but do not affect deal attribution or pipeline logic.

**Why:**
Some contacts in Indian B2B genuinely work across multiple companies — a CA who consults for three firms, a dealer who represents multiple manufacturers. Forcing one account loses real relationship context. But a many-to-many relationship without hierarchy creates ambiguity in deal attribution. The primary/secondary model gives flexibility without losing clarity.

**Alternatives Considered:**
- One contact, one account only — rejected. Loses real relationship context for ~15% of contacts.
- Full many-to-many with no hierarchy — rejected. Deal attribution becomes ambiguous. Engineering complexity doubles.

**Engineering Note:**
Two tables: `contact_account` (primary FK on Contact) and `contact_account_secondary` (join table). Deal attribution always uses the primary account. Secondary accounts display on contact detail page under a "Also associated with" section.

---

### D-03 — What is a Deal attached to?

**Decision:**
Deal is mandatory attached to **Contact**. Account on a Deal is auto-populated from the Contact's primary account and is editable but not mandatory.

**Why:**
In Indian SMB sales, the relationship is personal first — Arvind sells to Kiran bhai, not to Mehta Industries. The moment of deal creation is the WhatsApp capture moment — that moment has a person, almost never a company name. Making Account mandatory on a Deal breaks the quick capture flow for ~40% of deals where the company is unknown at creation time.

Kiran bhai's account-level pipeline view is achieved by traversing Contact → Account relationship in the UI — not by requiring Account on the Deal object itself. The output is identical. The input friction is eliminated.

**Alternatives Considered:**
- Deal attached to Account only — rejected. Breaks WhatsApp quick capture entirely. Pushed back on by engineering lead, rationale documented above.
- Deal attached to both, both mandatory — rejected. Same problem as Account-only.

**Engineering Note:**
Deal.contact_id — NOT NULL, FK to Contacts. Deal.account_id — nullable, FK to Accounts. On deal creation: account dropdown is pre-filtered to the selected contact's linked accounts (primary first, secondary below divider). If contact has no linked accounts — field replaced with microcopy: *"No account linked to this contact yet. You can add one from the contact page."* When contact's primary account is updated post-deal-creation — Deal.account_id auto-populates if currently null.

---

### D-04 — What happens to Deals when a Contact is deleted?

**Decision:**
Soft delete only. Contacts with associated Deals (open or closed) cannot be hard deleted. System blocks deletion and shows: *"This contact has X open deals and cannot be deleted. Archive instead?"*

**Why:**
Deleting a contact that has deal history destroys commercial records that Kiran bhai depends on for pipeline reporting and revenue tracking. Data integrity takes priority over cleanup convenience.

**Alternatives Considered:**
- Hard delete allowed — rejected. Destroys deal history.
- Hard delete with deal orphaning — rejected. Creates orphaned deals with no contact — breaks pipeline attribution entirely.

**Engineering Note:**
DELETE on Contact checks for associated Deal records first. If any exist (regardless of status) — return 409 with error message. Soft delete sets Contact.deleted_at timestamp — contact is invisible in all normal views but Deal.contact_id FK remains valid. Archived contacts accessible via a separate "Archived" view in Settings.

---

### D-05 — Tags: free text or predefined?

**Decision:**
Predefined tags created by Owner only. Reps select from the predefined list — no free text entry.

**Why:**
Free text tags create data fragmentation within weeks. "Hot lead", "hot", "Hot Lead", "priority", "PRIORITY" become five tags meaning the same thing with no way to filter reliably. Predefined tags enforced at the source keeps data clean from day one.

**Alternatives Considered:**
- Free text for all — rejected. Fragmentation guaranteed.
- Free text with auto-suggest — rejected. Doesn't prevent new variations, just makes them slightly less likely.

**Engineering Note:**
Tags table: id, label, colour, created_by (Owner only), created_at. Contact_tags join table. Tag creation UI is in Settings → Tags, Owner-level access only. Rep-facing tag selector shows predefined list only — no text input field.

---

### D-06 — Record ownership when a rep leaves

**Decision:**
User deactivation is blocked until all owned Contacts, Accounts, and Deals are reassigned to another active user. System shows: *"Arvind Shah owns 40 contacts and 12 open deals. Reassign before deactivating."*

**Why:**
Orphaned records — contacts and deals with no active owner — become invisible in "My Contacts" views and fall through the cracks permanently. Prevention at deactivation is better than cleanup after.

**Alternatives Considered:**
- Auto-assign to Owner on deactivation — rejected. Kiran bhai may not want to own 40 contacts. Forced reassignment creates its own mess.
- Allow deactivation with orphaned records — rejected. Creates invisible pipeline gaps.

**Engineering Note:**
User deactivation endpoint checks for active records where owner_id = user_id. If any exist — return 400 with counts per object type. Deactivation only proceeds when count = 0. UI shows a bulk reassignment flow — select new owner, one-click transfer of all records.

---

## Section 2 — Grid and List View Decisions

---

### D-07 — Default Views (Saved Tabs)

**Decision:**
Four default views ship out of the box for every new organisation:

| View | Filter Logic |
|------|-------------|
| My Contacts | Owner = logged-in user |
| All Contacts | No filter — all contacts in org |
| Follow-up Due Today | Follow-up Date = today AND Owner = logged-in user (Owner sees all reps) |
| Recently Modified | Last Modified within last 7 days, all owners |

Custom views creatable via + button at end of tab row. Named, saved per user, persist across sessions.

**Why:**
Generic CRMs ship with "All Records" as the only default. Arvind opens the app and sees 400 contacts with no sense of priority. Follow-up Due Today and My Contacts are Arvind's daily work views — they should exist without any setup. The product should be useful on day one, not after an hour of configuration.

**Alternatives Considered:**
- All Contacts only as default — rejected. No daily work prioritisation.
- Six or more defaults — rejected. Too many tabs creates choice paralysis. Four is the right number for V1.

**Engineering Note:**
Views are stored as saved_filters table: id, org_id, user_id (null for system defaults), name, filter_json, created_at. System defaults have user_id = null and cannot be deleted. User-created views have user_id set and can be deleted by their creator or the Owner.

---

### D-08 — Default Visible Columns

**Decision:**
Seven columns visible by default for every new user, in this order:

| # | Column | Width | Notes |
|---|--------|-------|-------|
| 1 | Name | 220px | With avatar initials |
| 2 | Phone | 140px | Primary contact number |
| 3 | WhatsApp Number | 150px | Separate field — India native |
| 4 | Account | 170px | Company name |
| 5 | Last Activity | 130px | Computed field |
| 6 | Follow-up Date | 140px | Next scheduled follow-up |
| 7 | Owner | 140px | Assigned rep |

**Why:**
WhatsApp Number as a default visible column is a product statement — this CRM was built for India. No other CRM shows WhatsApp as a default column. Last Activity and Follow-up Date together give Arvind relationship health and next action in one glance — without opening a single record. Email and Job Title are not default columns because Arvind doesn't email and doesn't care about job titles during a call block.

**Engineering Note:**
Default column configuration stored as org-level setting. User-level column customisation stored as user_column_prefs table and overrides org default. Last Activity is a computed field — updated by any associated timeline event (WhatsApp message, call log, deal stage change, note). Must be indexed for sort performance.

---

### D-09 — Default Sort Order

**Decision:**
Default sort: Last Activity descending — most recently contacted contact at top.

**Why:**
Arvind's active relationships are always visible first. Dormant contacts sink naturally without any manual curation. This mirrors how he actually works — he follows up with whoever he spoke to most recently, not whoever is alphabetically first.

**Engineering Note:**
Last Activity must be a computed, indexed column — not calculated at query time. Updated via trigger or event whenever any associated record changes: WhatsApp message sent/received, call logged, deal stage changed, note added, contact edited. Sort performance depends on this being pre-computed.

---

### D-10 — Bulk Actions

**Decision:**
Six bulk operations. Permission levels enforced at the action level, not the selection level — reps can select any contacts but restricted actions are greyed out with a tooltip: *"Owner access required."*

| Action | Permission | Behaviour |
|--------|------------|-----------|
| Add Tags | All reps | Applies predefined tags to all selected. Skips contacts that already have the tag silently. |
| Send WhatsApp | All reps | Pre-approved templates only. Warns before sending if any selected contacts have no WhatsApp number: *"X contacts will be skipped."* |
| Export CSV | Owner only | Exports selected contacts with all visible columns. No contacts selected = exports current view entirely. Filename: Contacts_Export_[MonthYear].csv |
| Merge | Owner only | Opens merge flow. User selects master record. Field-by-field conflict resolution. All deals, activities, and timeline entries move to master. Duplicate is soft-deleted. |
| Assign Owner | Owner only | Rep selector dropdown. All selected contacts reassigned simultaneously. Timeline entry added to each: *"Owner changed from [old] to [new] by [actor]."* |
| Delete | Owner only | Soft delete. Hard block if any selected contact has an associated deal — show count and offer to deselect. Confirmation required before proceeding. |

Bulk action bar: appears when ≥1 checkbox selected. Shows selected count: *"X contacts selected."* Disappears when selection cleared. Selecting all visible rows via header checkbox shows: *"All 47 contacts on this page selected. Select all 312 contacts?"*

**Engineering Note:**
Bulk operations run as background jobs for selections >50 records — show a progress indicator. For ≤50 records — synchronous with inline success/error feedback per record. Export generates server-side — do not stream large datasets to the browser.

---

### D-11 — Column Header Actions

**Decision:**
Six actions available per column header via dropdown:

| Action | Behaviour |
|--------|-----------|
| Sort Ascending | Sorts current view A→Z or oldest→newest. Active sort column shows directional arrow. Only one active sort at a time — new sort clears previous. |
| Sort Descending | Sorts Z→A or newest→oldest. Same single-sort constraint. |
| Add Filter on this column | Opens inline filter builder contextual to column data type. Text: contains / does not contain / is exactly. Date: is / is before / is after / is between. Owner: is / is not (rep selector). Tag: includes / excludes. Filter applied immediately. Adds a chip to the filter bar. |
| Hide this column | Removes column from current user's view only. Does not affect other users. "Manage columns" indicator appears in top right showing hidden count. Restore from Edit all columns. |
| Add new column to right | Opens field selector showing all available contact fields not currently visible. At bottom of selector: "Add new field" — opens field creation flow. |
| Edit all columns | Full column manager panel slides in from right. Two sections: visible columns (draggable to reorder) and hidden fields (toggle to show). Drag handles for reorder. Save / Cancel. |

---

### D-12 — Filters Panel

**Decision:**
Right panel filter system. Conditions stack vertically. Apply button at bottom.

Conflict resolution: filter panel and detail panel both slide in from the right. When a contact row is clicked while the filter panel is open — filter panel closes, detail panel opens. Filter state is fully preserved. Filter chip bar below the tab row always shows active filters as chips — Arvind sees what's filtering even when panel is closed. Chip click reopens filter panel to that condition. X on chip removes that condition instantly.

**Why:**
Right panel chosen over chips-only pattern for complex multi-condition filtering power. The conflict resolution (panel closes, state preserved) handles the UX constraint cleanly. Chip bar ensures active filters are always transparent — Arvind never wonders why he's seeing fewer contacts than expected.

**Engineering Note:**
Filter state stored in URL params for shareability. Each filter condition: `{field, operator, value}`. Multiple conditions joined by AND by default — AND/OR toggle per condition pair. Filter panel and detail panel are mutually exclusive — only one open at a time. Filter state in React context so it persists when panel closes.

---

### D-13 — Add New Field

**Decision:**
Three custom field types available in V1. Field creation is Owner-level only.

| Type | Use Case |
|------|----------|
| Text (single line) | Free-form notes fields, reference numbers |
| Number | Numeric values — credit limit, annual spend |
| Dropdown | Predefined option lists — Region, GST Category, Lead Source, Payment Terms |

Custom fields appear in: column selector, filter builder, contact detail page (Details tab), and export CSV. Field deletion is Owner only — shows warning if field has data: *"This field has data in X contacts. Deleting will remove all values permanently."*

**Why:**
Dropdown is essential — without it, region and category fields become free text, creating the same fragmentation problem as free text tags. Text and Number cover the remaining 95% of real custom field needs. Date, Checkbox, and Multi-select deferred to V1.1 to keep initial build scope tight.

**Engineering Note:**
custom_fields table: id, org_id, object_type (contact/account/deal), label, field_type, options_json (for dropdown), created_by, created_at. custom_field_values table: id, custom_field_id, record_id, value. Field ordering stored per org in a separate config. Dropdown options stored as JSON array in custom_fields.options_json.

---

## Section 3 — Mandatory Fields Decisions

---

### D-14 — Mandatory Fields: Quick Capture (WhatsApp)

**Decision:**
Two mandatory fields only:
- First Name
- Phone Number (pre-filled from WhatsApp)

Everything else optional. Form saves in under 15 seconds.

**Why:**
The WhatsApp quick capture moment is time-critical. Arvind is in a conversation. Every additional mandatory field is a reason to abandon the capture and return to WhatsApp — where the lead is lost. First Name and Phone Number are the minimum viable identity. Everything else can be added from the full contact form later.

---

### D-15 — Mandatory Fields: Full Contact Form

**Decision:**
Three mandatory fields:
- First Name
- Phone Number
- Contact Type (Personal / Business) — defaults to Business

**Why:**
Contact Type is mandatory on the full form because it affects downstream behaviour — Personal contacts don't need GSTIN, Business contacts do. Getting this right at full form entry prevents data model confusion later. It is not mandatory in quick capture because Arvind doesn't have time to classify in the moment.

---

### D-16 — Mandatory Fields: Account

**Decision:**
One mandatory field:
- Company Name

GSTIN is optional at account creation. Hard warning surfaces at quote generation if GSTIN is missing: *"GSTIN missing for this account. Add it before sending a GST-compliant quote."*

**Why:**
Forcing GSTIN at account creation blocks legitimate saves — many small businesses Arvind deals with are GST-exempt, unregistered, or he simply doesn't have the number on hand. The GSTIN requirement surfaces exactly when it matters — at quote generation — not as a creation blocker.

---

### D-17 — Mandatory Fields: Deal

**Decision:**

| Field | Mandatory | Behaviour |
|-------|-----------|-----------|
| Contact | Yes — consciously filled | Search-as-you-type from existing contacts |
| Deal Name | Yes — but auto-generated | `[Contact Name] — [Month Year]`. Editable pre-filled field. Arvind never has to type it. |
| Deal Stage | Yes — auto-filled | Defaults to Inquiry. Arvind never has to select it. |
| Owner | Yes — auto-filled | Defaults to logged-in user. |
| Deal Value | No | Optional. Add later. |
| Expected Close Date | No | Optional. Indian SMB cycles too unpredictable for this to be reliable data in V1. |

**Why:**
Contact is the only field Arvind must consciously fill. Everything else is either auto-generated or auto-filled. This keeps deal creation under 20 seconds — fast enough to happen in the moment rather than being deferred and forgotten.

---

## Section 4 — Notification and Activity Decisions

---

### D-18 — Timeline: Auto-logged vs Manual

**Decision:**

**Auto-logged by system (zero effort from Arvind):**
- WhatsApp message sent or received — direction, timestamp, message preview
- Quote created and sent — quote number, value, timestamp
- Deal stage changed — old stage, new stage, actor, timestamp
- Contact created — actor, timestamp

**Manually logged by Arvind:**
- Phone call — via dialer integration (auto-logs call data: direction, duration, timestamp, recording async). Post-call card prompts outcome (Answered / No Answer / Call Back Requested) and optional note within 3 seconds of call end.
- In-person meeting — date, outcome, optional note
- Follow-up outcome — one tap: Yes (connected) / No (no answer) / Reschedule
- Lost reason — mandatory hard gate when deal moved to Lost. Predefined dropdown: Price / Competitor / No Budget / No Response / Other. Deal does not move to Lost without this.

**Why:**
Every auto-logged event is a system action where the data already exists — capturing it costs Arvind zero additional effort. Manual logs are for events the system cannot know about (calls on personal phone before dialer integration, in-person meetings). The post-call card makes call logging near-automatic — 5 seconds, not a separate workflow.

**Engineering Note:**
activities table: id, org_id, actor_id, action_type (enum), record_type (contact/deal/account), record_id, payload_json, created_at. Every timeline entry uses this schema regardless of action type — payload_json contains the variable data per type. Index on record_type + record_id for fast timeline queries. Recording attachment: call_recordings table with async status field — timeline entry created immediately, recording_url populated when processing completes.

---

### D-19 — Duplicate Detection

**Decision:**
- Primary signal: phone number match
- Secondary signal: email match
- Name alone never triggers a duplicate warning

Behaviour: soft inline warning below the phone field when a match is detected — not a modal, not a hard block. Shows existing contact's name, account, and last activity. Two options: "View existing contact" or "Save as new anyway." User can override and save.

Merge is Owner-level action only — accessible from bulk actions and from the duplicate count indicator on Owner dashboard.

**Why:**
Phone numbers are unique identifiers in India in a way email addresses are not. People have multiple emails, rarely multiple active mobile numbers. Name matching produces too many false positives — too many Rajesh Mehtas in Gujarat.

**Engineering Note:**
Normalise all phone numbers to E.164 format on ingestion — before storage and before matching. `+91` prefix, no spaces, no dashes. Display formatting handled at render time. Duplicate check runs on phone field blur — async API call, not blocking. Index on normalised phone number for fast lookup.

---

### D-20 — Notification Behaviour

**Decision:**

| Notification Type | Timing | Delivery |
|------------------|--------|----------|
| Follow-up reminders | 9am daily digest | Push notification listing all follow-ups due today |
| Inbound WhatsApp | Real-time | Push only for Action Needed messages. Silent badge for rest. |
| System alerts (duplicate, GSTIN missing, deal stale) | Contextual | In-app only. No push. Surfaces on relevant screen. |

Power users can change follow-up reminder timing to exact time in Settings → Notifications. Default is always 9am digest.

**Why:**
Real-time push for every WhatsApp message creates notification fatigue — Arvind gets 40-50 messages per day. Within two weeks he turns off notifications entirely. Pushing only for Action Needed messages preserves his attention for what genuinely requires response. The badge count tells him volume without interrupting him for every message.

---

## Section 5 — GST and Currency Decisions

---

### D-21 — Currency

**Decision:**
INR only in V1. All monetary values display in Indian number format — lakhs and crores with ₹ symbol.

Examples: ₹12,50,000 not ₹1,250,000. ₹45,00,000 not ₹4,500,000.

**Why:**
100% of V1 customers are Indian SMBs transacting in INR. Multi-currency adds complexity to every calculation, display, and report for zero V1 customer benefit.

**Engineering Note:**
Store all monetary values as integers in paise (smallest unit). Display layer handles formatting to lakhs/crores. Never store formatted strings in the database.

---

### D-22 — GST Fields

**Decision:**

| Field | Location | Mandatory |
|-------|----------|-----------|
| GSTIN | Account record | No — warned at quote generation |
| GST Rate | Quote line item | No — defaults to company default set in Settings |
| GST Slabs | Predefined: 5%, 12%, 18%, 28% | Owner sets company default in Settings |

**Why:**
GSTIN on Account is for compliance reference — it flows into quote PDFs. Making it mandatory at account creation blocks legitimate saves. GST rate lives on the line item because different products have different slabs — the account's GSTIN is just a registration number, not a rate indicator. Predefined slabs prevent entry errors and match how Indian businesses think about GST.

---

## Decision Summary Table

| ID | Decision | Status |
|----|----------|--------|
| D-01 | Contact standalone — nudge to link account | Locked |
| D-02 | One primary account, unlimited secondary | Locked |
| D-03 | Deal mandatory to Contact, inherits Account | Locked |
| D-04 | Soft delete only for contacts with deals | Locked |
| D-05 | Tags predefined by Owner, selected by reps | Locked |
| D-06 | User deactivation blocked until records reassigned | Locked |
| D-07 | Four default views — My Contacts, All, Follow-up Due Today, Recently Modified | Locked |
| D-08 | Seven default columns including WhatsApp Number | Locked |
| D-09 | Default sort: Last Activity descending | Locked |
| D-10 | Six bulk actions with permission levels | Locked |
| D-11 | Six column header actions | Locked |
| D-12 | Right panel filters, chip bar always visible, state preserved | Locked |
| D-13 | Three custom field types: Text, Number, Dropdown | Locked |
| D-14 | Quick capture: First Name + Phone only | Locked |
| D-15 | Full form: adds Contact Type, defaults Business | Locked |
| D-16 | Account: Company Name only, GSTIN warned at quote | Locked |
| D-17 | Deal: Contact consciously filled, rest auto-filled | Locked |
| D-18 | Timeline: auto and manual log split defined | Locked |
| D-19 | Duplicate detection: phone primary, soft warning | Locked |
| D-20 | Notifications: 9am digest + Action Needed push only | Locked |
| D-21 | INR only, Indian number formatting | Locked |
| D-22 | GST slabs predefined, GSTIN optional at account creation | Locked |

---

*Document maintained by Product. All decisions reviewed and locked February 2026. Changes require PM sign-off and engineering impact assessment before sprint planning.*