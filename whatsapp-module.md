# WhatsApp+ Module — User Stories
**Product:** CRM for Indian SMBs
**Module:** WhatsApp+
**Version:** 1.0 — Draft
**Status:** In Progress
**Last Updated:** February 2026

---

## Context & Decisions Log

Before reading these stories, the following product decisions govern this entire module:

- WhatsApp Business number connects via BSP (Interakt / Wati) — not Meta Cloud API directly
- Five CRM states determine what the action bar shows per conversation thread
- High Priority flag is persistent across all states — always available in thread header
- Overflow menu always shows all possible actions regardless of current CRM state
- Action Needed tab has three entry triggers — follow-up due today, inbound unreplied, deal stale 7+ days AND contact messaged
- Conversations exit Action Needed only when all applicable triggers are cleared
- 24-hour WhatsApp messaging window is handled with greyed input and plain language banner
- State transitions are real-time — no page refresh required
- All monetary values display in INR with Indian number formatting (lakhs and crores)

---

## Story Index

| ID | Title | Status |
|----|-------|--------|
| US-01 | Triage Inbox with Three Tabs | Ready for Dev |
| US-02 | Colour-Coded Left Border by CRM State | Ready for Dev |
| US-03 | Action Needed Tab — Entry, Exit, and Empty State | Ready for Dev |
| US-04 | State 1 — Unknown Number Action Bar | Ready for Dev |
| US-05 | State 2 — Known Contact, No Open Deal | Draft |
| US-06 | State 3 — Known Contact, Open Deal | Draft |
| US-07 | State 4 — Known Contact, Deal Won | Draft |
| US-08 | State 5 — Known Contact, Deal Lost | Draft |
| US-09 | Quick Action — Save Contact from Unknown Thread | Draft |
| US-10 | Quick Action — Create Inquiry from Unknown Thread | Draft |
| US-11 | Quick Action — Update Deal Stage | Draft |
| US-12 | Quick Action — Send Quote from Thread | Draft |
| US-13 | Quick Action — Set Follow-up from Thread | Draft |
| US-14 | High Priority Flag | Draft |
| US-15 | Overflow Menu — All Actions | Draft |
| US-16 | 24-Hour Messaging Window Closed | Draft |
| US-17 | Multiple Open Deals — Deal Selector | Draft |

---

## Stories — Ready for Development

---

### US-01 — Triage Inbox with Three Tabs

**As a** Salesperson,
**When** I open the WhatsApp+ module,
**I want** to see my business WhatsApp conversations in a triage inbox with three tabs — All, Action Needed, and High Priority,
**So that** I can immediately know which conversations need my attention today.

---

#### Acceptance Criteria

**AC-01 — Default tab on load**
Given Arvind opens WhatsApp+ for the first time in a session — When the module loads — Then the **All** tab is selected by default and displays all conversations sorted by latest message timestamp descending.

**AC-02 — Tab selected state**
Given Arvind is on any tab — When he taps a different tab — Then the tapped tab shows an active/filled state, the previously active tab returns to default state, and the conversation list updates immediately to reflect the selected filter — no page reload required.

**AC-03 — All tab content**
Given Arvind is on the All tab — Then every conversation from the connected WhatsApp Business number is visible regardless of CRM state — sorted by latest message timestamp descending.

**AC-04 — Action Needed tab content**
Given Arvind taps Action Needed — Then only conversations matching at least one qualifying trigger are shown. If no conversations qualify — Then the empty state displays: *"You're all caught up. No actions needed right now."*

**AC-05 — High Priority tab content**
Given Arvind taps High Priority — Then only conversations manually flagged as High Priority are shown. If none exist — Then the empty state displays: *"No high priority conversations. Flag a chat to see it here."*

**AC-06 — Badge count on Action Needed tab**
Given there are conversations qualifying for Action Needed — Then a numeric badge appears on the Action Needed tab showing the exact count — updates in real time as conversations enter or exit — badge disappears when count reaches zero.

---

#### Edge Cases

**BSP offline**
Given the BSP connection is offline — When Arvind opens WhatsApp+ — Then a yellow banner appears: *"WhatsApp connection interrupted. Messages may be delayed."* — The last loaded conversation list is shown from cache — Tab switching still functions on cached data.

**No conversations exist**
Given the WhatsApp Business number has no message history — When Arvind opens WhatsApp+ — Then the All tab shows: *"No conversations yet. Your WhatsApp Business messages will appear here once customers start messaging."*

**New qualifying message arrives while on Action Needed**
Given Arvind is viewing the Action Needed tab — When a new qualifying message arrives — Then it appears at the top of the list in real time without requiring a manual refresh.

**All conversations cleared from Action Needed**
Given Arvind has actioned every conversation — When the last one is resolved — Then the empty state appears immediately without a page refresh.

---

#### Out of Scope
- Content inside conversation threads (covered in US-04 through US-08)
- Left border colour coding (covered in US-02)
- Action bar logic per state (covered in US-04 through US-08)
- How High Priority is set (covered in US-14)

---

### US-02 — Colour-Coded Left Border by CRM State

**As a** Salesperson,
**When** I view the conversation list in WhatsApp+,
**I want** each thread to show a colour-coded left border based on CRM state,
**So that** I can instantly understand the context of each conversation without opening it.

---

#### Acceptance Criteria

**AC-01 — Colour mapping on load**
Given Arvind opens WhatsApp+ and conversations load — Then each conversation row displays a left border coloured according to CRM state:
- 🔘 **Grey** — Unknown number (not found in contacts table)
- 🔵 **Blue** — Known contact with no open deal
- 🟠 **Orange** — Known contact with one or more open deals
- 🔴 **Red** — Any conversation manually flagged as High Priority regardless of other CRM state

**AC-02 — Priority order when states overlap**
Given a contact has an open deal AND is flagged High Priority — Then the left border shows **Red**. Priority order: Red (High Priority) → Orange (Open Deal) → Blue (Known Contact) → Grey (Unknown). High Priority always overrides all other states.

**AC-03 — Real-time border update on state change**
Given Arvind saves an unknown contact from a thread — When the contact is saved — Then that thread's left border updates from Grey to Blue immediately without a page refresh. Given Arvind creates a deal for a contact — When the deal is saved — Then the border updates from Blue to Orange immediately.

**AC-04 — Border consistent across all three tabs**
Given Arvind is on All, Action Needed, or High Priority tab — Then the colour-coded left border is visible on every conversation row consistently across all tabs.

**AC-05 — Additional context on conversation row**
Given Arvind is viewing the conversation list — Then each row displays: contact name (or phone number if unknown), last message preview truncated to one line, timestamp of last message, and left border colour. For Orange rows — a deal stage tag is shown on the right (e.g. *"Quote Sent"*). For Red rows — a High Priority flag icon is shown on the right.

**AC-06 — Unknown number display format**
Given a conversation is from an unknown number — Then the row displays the raw phone number in place of a contact name — formatted in Indian standard (e.g. +91 98250 12345) — with a Grey left border.

**AC-07 — Closed deal does not show Orange**
Given a contact's only deal is Closed Won or Closed Lost with no other open deal — Then the border shows **Blue** — not Orange. Orange is reserved for active open deals only.

---

#### Edge Cases

**Contact CRM state changes while Arvind is viewing the list**
Given Arvind's colleague updates a deal stage on the same contact simultaneously — When the update is saved — Then Arvind's conversation list reflects the correct border colour within 30 seconds without manual refresh.

**High Priority flag removed**
Given Arvind removes the High Priority flag from a conversation — When the flag is removed — Then the border immediately reverts to the next applicable state — Orange if open deal exists, Blue if known contact, Grey if unknown.

**BSP offline — conversations loaded from cache**
Given the BSP connection is offline and conversations are showing from cache — Then border colours still render based on locally available CRM state data.

**Multiple open deals**
Given a contact has multiple open deals — Then the border shows Orange — the deal stage tag on the right shows the most recently updated deal's stage.

---

#### Out of Scope
- Content inside conversation threads (covered in US-04 through US-08)
- Action bar logic per state (covered in US-04 through US-08)
- How High Priority is set (covered in US-14)
- The context banner inside a thread showing deal name and stage (separate story)

---

### US-03 — Action Needed Tab — Entry, Exit, and Empty State

**As a** Salesperson,
**When** I tap the Action Needed tab in WhatsApp+,
**I want** to see only conversations that require my response today,
**So that** I know exactly where to focus without scrolling through all my chats.

---

#### Acceptance Criteria

**AC-01 — Entry trigger logic**
Given Arvind taps Action Needed — When the tab loads — Then only conversations matching at least one of the following triggers are shown:
1. A follow-up is due today for that contact
2. An inbound message exists with zero outbound replies sent after it
3. The linked deal has had no stage change in 7+ days AND the contact has sent at least one message in that period

Conversations matching none of these conditions are not shown.

**AC-02 — Exit logic: inbound replied trigger**
Given Arvind sends an outbound reply to a conversation — When the reply is delivered — Then the *"inbound message with no reply"* trigger is cleared for that conversation. If no other trigger applies — Then the conversation is removed from Action Needed immediately.

**AC-03 — Exit logic: follow-up completed trigger**
Given Arvind completes or reschedules a follow-up for a contact — When the follow-up is marked done or snoozed — Then the *"follow-up due today"* trigger is cleared. If no other trigger applies — Then the conversation is removed from Action Needed immediately.

**AC-04 — Multiple triggers on one conversation**
Given a conversation qualifies on multiple triggers simultaneously — Then it appears once in Action Needed — not multiple times. Exit from Action Needed requires all applicable triggers to be cleared — not just one.

**AC-05 — Empty state**
Given no conversations qualify for Action Needed — When Arvind taps the tab — Then the empty state displays: *"You're all caught up. No actions needed right now."* — The badge count on the tab shows zero with no badge indicator visible.

**AC-06 — Badge count**
Given there are qualifying conversations — Then the numeric badge on the Action Needed tab shows the exact count — updates in real time as conversations enter or exit — disappears when count reaches zero.

**AC-07 — Conversation sort order**
Given multiple conversations qualify for Action Needed — Then they are sorted in this order: follow-up due today first, then inbound unreplied sorted by time waiting (longest first), then stale deal conversations. Within each group — sorted by latest message timestamp descending.

**AC-08 — Context preservation**
Given Arvind is viewing the Action Needed tab — Then conversations remain visible and the thread can be opened without leaving the tab context. On close of thread — Arvind is returned to the Action Needed tab at the same scroll position.

---

#### Edge Cases

**BSP offline**
Given the BSP connection is offline — When Arvind opens WhatsApp+ — Then a yellow banner appears: *"WhatsApp connection interrupted. Messages may be delayed."* — The last loaded conversation list is shown from cache — Tab switching still works on cached data.

**New qualifying message arrives while on Action Needed**
Given Arvind is viewing Action Needed — When a new qualifying message arrives — Then it appears at the top of the list in real time without requiring a manual refresh.

**Multi-rep: Rep B replies to a conversation Rep A is viewing**
Given two reps have access to the same WhatsApp+ inbox — When Rep B sends an outbound reply to a conversation Rep A is currently viewing — Then the conversation is removed from Rep A's Action Needed tab in real time — and Rep A sees an inline notification: *"Replied by [Rep B's name]."*

---

#### Out of Scope
- Content inside conversation threads (covered in US-04 through US-08)
- How follow-up is marked done (covered in US-13)
- How High Priority is set (covered in US-14)
- The left border colour coding (covered in US-02)

---

### US-04 — State 1: Unknown Number Action Bar

**As a** Salesperson,
**When** I open a conversation thread from a number not found in my CRM contacts,
**I want** to see three contextual quick actions — Save Contact, Create Inquiry, and Mark Spam,
**So that** I can immediately act on the conversation without losing context.

---

#### Acceptance Criteria

**AC-01 — Action bar renders for unknown number**
Given Arvind opens a thread from a number not found in the CRM contacts table — When the thread loads — Then exactly three quick actions are visible in a fixed order: **Save Contact** (first), **Create Inquiry** (second), **Mark Spam** (third). No other quick actions are shown.

**AC-02 — Conversation context preserved while acting**
Given Arvind taps any quick action — When the capture form opens — Then the conversation thread remains visible and scrollable behind the form — Arvind can read the message while filling the form.

**AC-03 — Save Contact: form behaviour**
Given Arvind taps Save Contact — When the capture form opens — Then: phone number is pre-filled from the WhatsApp number in E.164 format, First Name is mandatory and empty, all other fields are optional, and a *"Link to existing contact"* option is available for cases where the number belongs to a known person on a new number.

**AC-04 — Save Contact: post-save state transition**
Given Arvind saves the contact — Then: the contact record is created, the conversation thread left border updates from Grey to Blue immediately, the action bar transitions to State 2 (Create Deal / Send Quote / Set Follow-up) without a page refresh, and the contact name replaces the phone number in the conversation list on the left.

**AC-05 — Create Inquiry: simultaneous contact and deal creation**
Given Arvind taps Create Inquiry — When the form opens — Then it captures: Contact First Name (mandatory), phone number (pre-filled), and Deal details with stage defaulting to Inquiry. Given both are saved — Then a Contact record and a linked Deal record are created simultaneously, the border updates to Orange, the action bar transitions to State 3, and the contact name replaces the phone number in the conversation list.

**AC-06 — Mark Spam: removal and re-entry behaviour**
Given Arvind taps Mark Spam — Then the conversation is removed from All, Action Needed, and High Priority tabs immediately — the number is flagged as spam in the system but is NOT blocked on WhatsApp. Given the same number sends another message — Then it reappears in the All tab only — with a *"Previously marked spam"* label on the conversation row and a Grey border — Arvind can choose to unmark spam at that point.

**AC-07 — Link to existing contact flow**
Given Arvind taps Save Contact and selects *"Link to existing contact"* — When he searches and selects an existing contact — Then the new number is added as a secondary phone number on that existing contact record — and the conversation thread immediately inherits that contact's CRM state and corresponding border colour.

**AC-08 — Overflow menu availability**
Given Arvind is in any unknown number thread — Then an overflow menu (three dots) is accessible in the thread header — showing all possible actions regardless of current state — including actions not in the primary action bar.

---

#### Edge Cases

**BSP offline**
Given the BSP connection is offline — When Arvind opens WhatsApp+ — Then a yellow banner appears: *"WhatsApp connection interrupted. Messages may be delayed."* — The last loaded conversation list is shown from cache — Tab switching still works on cached data.

**Multi-rep: Rep B saves contact while Rep A is viewing the thread**
Given Rep B saves the unknown number as a contact — When Rep A is viewing the same thread — Then Rep A's action bar transitions from State 1 to State 2 in real time — and Rep A sees an inline notification: *"Contact saved by [Rep B's name]."* — The contact name and Blue border update immediately on Rep A's screen.

**Multi-rep: Rep B creates inquiry while Rep A is viewing**
Given Rep B creates an inquiry for the unknown number — When Rep A is viewing the same thread — Then Rep A's action bar transitions to State 3 in real time — Rep A sees: *"Inquiry created by [Rep B's name]."* — Border updates to Orange immediately.

**Multi-rep: Rep B marks as spam while Rep A is viewing**
Given Rep B marks the conversation as spam — When Rep A is viewing the same thread — Then the conversation is removed from Rep A's view — Rep A sees an inline notification: *"Marked as spam by [Rep B's name]."*

**Existing contact messages from a new number**
Given an unknown number sends a message and Arvind recognises it as an existing contact on a new number — When Arvind taps Save Contact and selects *"Link to existing contact"* — Then the new number is added as a secondary number to the existing contact — the thread inherits the existing contact's full CRM state, deal history, and border colour immediately.

**Duplicate number detected on save**
Given Arvind enters or confirms a phone number that already exists in the CRM — When he taps Save — Then an inline warning appears below the phone field: *"This number belongs to [Contact Name]. View their record or save as new contact."* — Two options: View Existing Contact / Save as New. Save is not blocked.

---

#### Out of Scope
- State 2 action bar behaviour after contact is saved (covered in US-05)
- State 3 action bar behaviour after inquiry is created (covered in US-06)
- Full contact form with all fields (covered in Contacts module stories)
- Full deal creation form (covered in Deals module stories)
- How High Priority is set (covered in US-14)

---

## Stories — Draft (To Be Written)

> The following stories are defined by title and context. Acceptance criteria and edge cases to be completed.

---

### US-05 — State 2: Known Contact, No Open Deal

**As a** Salesperson,
**When** I open a conversation thread from a contact in my CRM with no open deal,
**I want** to see three contextual quick actions — Create Deal, Send Quote, Set Follow-up,
**So that** I can move this contact toward a commercial opportunity without leaving the conversation.

**Key behaviours to cover in AC:**
- Action bar shows exactly these three actions in fixed order
- Create Deal pre-fills contact, defaults stage to Inquiry
- Send Quote pre-fills contact, opens quote builder
- Set Follow-up opens date/time picker, creates reminder for 9am digest
- Post-action state transitions — Create Deal → State 3 (Orange border), others stay State 2
- Context preservation — thread stays visible during action

**Key edge cases to cover:**
- Rep B creates deal while Rep A is viewing — Rep A notified inline, border updates to Orange
- Contact has a closed deal (Won/Lost) but no open deal — still State 2, not State 3

---

### US-06 — State 3: Known Contact, Open Deal

**As a** Salesperson,
**When** I open a conversation thread from a contact who has at least one open deal,
**I want** to see three contextual quick actions — Update Stage, Send Quote, Set Follow-up,
**So that** I can advance the deal or schedule my next action without leaving the conversation.

**Key behaviours to cover in AC:**
- Deal context banner shows above messages — deal name, current stage, days since last activity
- Update Stage opens a stage selector with current stage highlighted — only forward and backward one stage selectable in quick action (full stage jump available in overflow)
- Stage change auto-logs in deal timeline with actor name and timestamp
- Send Quote pre-fills contact and linked deal
- Multiple deals — deal selector strip appears above action bar, most recently updated pre-selected
- Post-stage-update — deal card on Kiran bhai's dashboard updates in real time

**Key edge cases to cover:**
- Deal is moved to Won from WhatsApp thread — triggers Won confirmation with deal value confirmation prompt
- Deal is moved to Lost — triggers mandatory Lost Reason dropdown before confirming
- Rep B updates stage while Rep A is viewing — Rep A sees inline notification, deal banner updates

---

### US-07 — State 4: Known Contact, Deal Won

**As a** Salesperson,
**When** I open a conversation thread from a contact whose most recent deal is Closed Won,
**I want** to see three contextual quick actions — Create New Deal, Log Issue, Set Follow-up,
**So that** I can capture a repeat opportunity or handle a post-sale concern immediately.

**Key behaviours to cover in AC:**
- Won deal context banner shows — deal name, close date, deal value
- Create New Deal starts fresh deal with contact pre-filled, stage defaults to Inquiry
- Log Issue creates a note on the contact record tagged as Post-Sale Issue — visible on contact timeline
- Set Follow-up creates a reminder — appears in 9am digest
- Border stays Blue (no open deal) until new deal is created — then transitions to Orange

**Key edge cases to cover:**
- Contact has Won deal AND a new open deal simultaneously — State 3 takes priority (Orange border)
- Log Issue when GSTIN is missing on account — no impact, issue log doesn't require GSTIN

---

### US-08 — State 5: Known Contact, Deal Lost

**As a** Salesperson,
**When** I open a conversation thread from a contact whose most recent deal is Closed Lost,
**I want** to see three contextual quick actions — Reopen Deal, Create New Deal, Log Interaction,
**So that** I can act on a returning prospect without creating duplicate records.

**Key behaviours to cover in AC:**
- Lost deal context banner shows — deal name, lost reason, date closed
- Reopen Deal changes deal status back to the stage it was in before being marked Lost — adds timeline entry: "Deal reopened by [name]" — border updates to Orange
- Create New Deal creates a fresh deal — previous lost deal remains closed — both visible on contact timeline
- Log Interaction adds a note to contact record — no deal change — useful when contact is just checking in
- Border is Blue until a deal is reopened or created — then Orange

**Key edge cases to cover:**
- Reopening a deal that was Lost 6 months ago — prompt: "This deal was closed 6 months ago. Are you sure you want to reopen it?" — confirmation required
- Contact messages after being marked Lost but rep isn't sure if it's a new requirement or same one — Log Interaction is the right first action — no premature deal creation

---

### US-09 — Quick Action: Save Contact from Unknown Thread

*(Partially covered in US-04 AC-03 and AC-04. This story covers the full Save Contact flow in detail including the complete form, validation, and timeline entry.)*

---

### US-10 — Quick Action: Create Inquiry from Unknown Thread

*(Partially covered in US-04 AC-05. This story covers the full Create Inquiry flow — dual object creation, mandatory fields, and failure handling.)*

---

### US-11 — Quick Action: Update Deal Stage

**As a** Salesperson,
**When** I tap Update Stage from the action bar in an open deal thread,
**I want** to move the deal to the next stage from within the conversation,
**So that** the pipeline is updated in real time without me switching to the Deals module.

**Key behaviours to cover in AC:**
- Stage selector shows all five stages — current stage highlighted
- One tap to select new stage — confirmation not required for forward movement
- Stage change auto-logs in deal timeline: actor name, old stage, new stage, timestamp
- Moving to Won — triggers deal value confirmation prompt
- Moving to Lost — triggers mandatory Lost Reason dropdown (predefined options: Price / Competitor / No Budget / No Response / Other)
- Kiran bhai's dashboard updates in real time

---

### US-12 — Quick Action: Send Quote from Thread

**As a** Salesperson,
**When** I tap Send Quote from the action bar in any conversation thread,
**I want** to generate a GST-compliant quote PDF and send it directly to that WhatsApp conversation,
**So that** I can respond to a pricing request professionally in under 3 minutes without switching apps.

**Key behaviours to cover in AC:**
- Contact pre-filled from thread, deal auto-attached if open deal exists
- Line item entry — item name, quantity, unit price, GST slab selector (5% / 12% / 18% / 28% — default from company Settings)
- GST amount and total auto-calculated on entry — no manual calculation
- GSTIN warning if account has no GSTIN: *"GSTIN missing for this account. Add it before sending a GST-compliant quote."* — not a hard block, Arvind can proceed
- Quote PDF generated with company letterhead, GSTIN (if available), line items, GST breakup, total
- PDF sent directly to the WhatsApp thread — auto-logged in deal timeline as "Quote Sent — ₹[value]"
- Quote generation failure — form stays open with all data preserved, inline error, retry button

---

### US-13 — Quick Action: Set Follow-up from Thread

**As a** Salesperson,
**When** I tap Set Follow-up from the action bar in any conversation thread,
**I want** to schedule a reminder for this contact,
**So that** I don't rely on memory and the follow-up appears in my 9am digest on the right day.

**Key behaviours to cover in AC:**
- Date picker opens — today and past dates not selectable
- Default suggestion: tomorrow
- Optional note field — what to follow up about
- On save — follow-up is linked to the contact and the open deal (if exists)
- Follow-up appears in 9am digest on the selected date
- Follow-up due today trigger activates in Action Needed tab on the selected date
- Existing follow-up for same contact — prompt: "You already have a follow-up set for [date]. Replace it or add another?"

---

### US-14 — High Priority Flag

**As a** Salesperson,
**When** I identify a conversation that needs urgent attention,
**I want** to flag it as High Priority from the thread header,
**So that** it is pinned to the top of my inbox and visible on Kiran bhai's dashboard immediately.

**Key behaviours to cover in AC:**
- High Priority flag icon always visible in thread header regardless of CRM state
- One tap to flag — one tap to unflag
- Flagged conversation: moves to top of All tab, appears in High Priority tab, border turns Red, flag icon appears on Kiran bhai's dashboard under "Needs Attention"
- Flag persists until manually removed — not auto-cleared by any system action
- Unflagging: border reverts to next applicable state (Orange if open deal, Blue if known contact, Grey if unknown)

---

### US-15 — Overflow Menu: All Actions

**As a** Salesperson,
**When** I need an action that is not in the current quick action bar,
**I want** to access an overflow menu from the thread header,
**So that** I am never blocked by the contextual action bar from taking any action I need.

**Key behaviours to cover in AC:**
- Overflow menu accessible via three-dot icon in thread header — all states
- Shows full list of all possible actions regardless of current CRM state
- Actions that don't apply to current state are shown but greyed out with a one-line explanation (e.g. "Set Follow-up — Save contact first to enable")
- Tapping any active action from overflow behaves identically to tapping it from the action bar

---

### US-16 — 24-Hour Messaging Window Closed

**As a** Salesperson,
**When** the 24-hour WhatsApp messaging window has closed for a conversation,
**I want** to see a clear explanation and a way to restart the conversation using a template,
**So that** I understand why I can't send a free message and know exactly what to do next.

**Key behaviours to cover in AC:**
- Text input is greyed out — not hidden, not removed
- Yellow banner above input: *"You can't send a free message right now. Send a template to restart this conversation."*
- Single CTA: "Choose Template" — opens bottom sheet with Owner's pre-approved templates
- Template bottom sheet shows template name and preview — Arvind selects and sends in two taps
- Sending a template restarts the 24-hour window — input returns to active state immediately after template is sent
- Quick action bar remains active — Arvind can still log actions, update stage, set follow-up

---

### US-17 — Multiple Open Deals: Deal Selector

**As a** Salesperson,
**When** I open a conversation thread from a contact who has more than one open deal,
**I want** to see a deal selector above the action bar,
**So that** I can choose which deal the quick action applies to before taking any action.

**Key behaviours to cover in AC:**
- Deal selector appears as a thin horizontal strip above the action bar — shows deal names and current stages
- Most recently updated deal is pre-selected by default — highlighted
- Arvind taps a different deal to switch — action bar context updates immediately to reflect selected deal's state
- All quick actions apply to the selected deal — not all deals simultaneously
- Deal selector is visible in State 3 only — not in other states (other states have at most one relevant deal)
- Maximum five deals shown in selector — if more exist, a "View all deals" link opens the full deal list for that contact

---

## Appendix — CRM State Reference

| State | Condition | Border Colour | Action Bar |
|-------|-----------|---------------|------------|
| 1 — Unknown | Number not in contacts table | Grey | Save Contact / Create Inquiry / Mark Spam |
| 2 — Known, No Deal | Contact exists, no open deal | Blue | Create Deal / Send Quote / Set Follow-up |
| 3 — Known, Open Deal | Contact exists, ≥1 open deal | Orange | Update Stage / Send Quote / Set Follow-up |
| 4 — Deal Won | Contact exists, last deal Closed Won | Blue | Create New Deal / Log Issue / Set Follow-up |
| 5 — Deal Lost | Contact exists, last deal Closed Lost | Blue | Reopen Deal / Create New Deal / Log Interaction |

**State priority when multiple conditions are true:**
Red (High Priority) → Orange (Open Deal) → Blue (Known Contact) → Grey (Unknown)

---

## Appendix — Action Needed Trigger Reference

| Trigger | Entry Condition | Exit Condition |
|---------|----------------|----------------|
| Follow-up Due | Follow-up date = today | Follow-up marked done or rescheduled |
| Inbound Unreplied | Inbound message exists with no outbound reply after it | Arvind sends any outbound reply |
| Stale Deal + Contact Messaged | Deal stage unchanged 7+ days AND contact has sent ≥1 message | Deal stage is updated OR Arvind replies |

*A conversation with multiple active triggers exits Action Needed only when ALL triggers are cleared.*

---

*Document maintained by Product. Engineering queries → raise in sprint planning. Design references → see WhatsApp+ prototype (link TBD).*