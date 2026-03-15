# WhatsApp CRM — Indian SMB Sales Tool

A frontend prototype of a WhatsApp-first CRM built for Indian manufacturing SMBs. Designed for sales reps like Arvind who manage their entire pipeline over WhatsApp in Hinglish.

## What it does

- **Dashboard** — Pipeline overview, stale deals, high-priority threads, today's follow-ups
- **Contacts** — Sortable table with CRM state indicators, detail panel, bulk actions
- **WhatsApp+** — Conversation inbox with CRM context per thread, AI suggestion prototype

## AI Feature (Prototype)

The WhatsApp module simulates an AI pipeline that reads inbound messages and suggests CRM actions:

1. Click **"Simulate Inbound"** in any conversation to receive a scripted Hinglish message
2. AI analyzes the message (~2s delay) and shows a suggestion card
3. Choose **Confirm**, **Edit**, or **Dismiss**
4. Confirming updates CRM state in real time (deal created, stage moved, contact saved)

Supported intents: New Contact (I-01), New Enquiry (I-02), Deal Creation (I-03), Order Confirmation (I-05)

## Stack

- React 18 + Vite
- Tailwind CSS v3
- Lucide React icons

## Run locally

```bash
npm install
npm run dev
```

## Context

Built for Mehta Industrial Supplies, Ahmedabad — pipes and bolt distributor. Full product spec in [`crm-ai.md`](./crm-ai.md).
