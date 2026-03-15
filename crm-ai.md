
## Problem Statement

Aravind, a salesman working at Mehta industries, which has pipes and bolt manufacturing factory, works all day on Whatsapp. His CRM eventually lives on his Whatsapp. Actual CRM is updated only once a week, that too when Aravind has forgotten about 80% of his conversations with different contacts / leads over the week. If Aravind receives 40 messages daily, and for each message it takes at least 2-3 minute to perform a data entry with real values received in the CRM. That means, he needs to invest almost 80-120 minutes (2 hours!) daily on just maintaining the CRM, why would he do that? The messages which arrive in Hinglish or Gujarati, are not getting converted to actual structured data, hence the factory owner also does not have a real-time visibility on his deal pipeline. An AI Agent, who is connected to Aravind's Whatsapp, would parse the native language messages and convert them to a structured output for CRM, perform data entry if approved by Aravind.

## User Research
### 2.1 Target Customer Profile

**Profile:** Manufacturing and trading SMBs in process industries - pipes, bolts, fasteners, industrial hardware, building materials. Company size 10-50 employees. Annual revenue ₹2-20 crore. One to two dedicated sales reps handling all inbound customer communication. Located in industrial clusters - GIDC Gujarat (Ahmedabad, Surat, Rajkot), MIDC Maharashtra (Pune, Nashik), Ludhiana, Coimbatore, Faridabad.

**Two representative examples:**

_Mehta Industrial Supplies, Ahmedabad._ 18 employees. Distributes anchor bolts and fasteners to construction contractors across Gujarat. Two sales reps, Arvind and one colleague. All customer communication happens on WhatsApp Business. No formal CRM adoption. Revenue ₹4-6 crore.

_Sharma Pipe Fittings, Rajkot._ 12 employees. Manufactures GI pipe fittings. One sales rep handles all inbound. Takes orders entirely over WhatsApp. Owner reviews business status by calling the rep daily. Revenue ₹2-3 crore.

**Why this profile specifically:** These businesses have high WhatsApp message volume (40+ combined messages per day), repeat B2B relationships with structured commercial content (products, quantities, prices), and owners who are hungry for pipeline visibility but have no ops support to create it. They are the customers for whom the AI's value is immediately legible and not a nice-to-have, it is a direct replacement for hours of manual work.

---

### 2.2 What We Know

**K-01: WhatsApp is the primary B2B sales communication channel for Indian SMBs.** BSP data from Interakt and Wati shows 70%+ of Indian SMB customer conversations happen on WhatsApp Business. 
- 78% of Indian SMBs use WhatsApp for business operations.​
- 80% of small-business owners in India (including SMBs) use WhatsApp to expand business and communicate with customers.​
- 60% of Indian SMBs use WhatsApp Business App or API.​
- Over 80% of SMBs in India use WhatsApp for customer communication.

**K-02: Inbound messages contain commercially structured information in unstructured form.** Messages routinely contain product names, quantities, prices, delivery timelines, and payment commitments, expressed informally. Example: "Bhai, M12 anchor bolts chahiye, 500 pcs, rate batao?" contains product (M12 anchor bolts), quantity (500 pcs), and intent (price enquiry) which are parseable with the right model.

**K-03: Messages arrive in Hinglish or regional languages** Hinglish, Roman script Hindi mixed with English is the default mode. Regional languages (Gujarati, Marathi, Tamil) appear in specific clusters. Standard NLP models trained on formal English fail to parse these reliably. Any AI feature in this product must be explicitly tested on informal, transliterated, mixed-language text.

**K-04: Manual CRM data entry has near-zero adoption among Indian SMB sales reps.**  In India, fragmented tools like WhatsApp/emails dominate SMB sales, causing lost leads from manual processes. 32% of reps spend over 1 hour daily on entry, fueling poor adoption.

**K-05: The factory owner makes pipeline decisions on gut feel because structured data doesn't exist.** 74% of Indian SMEs cannot extract value from data due to poor IT setup, forcing reliance on experience over analytics. 58% of businesses base at least half their decisions on gut feel rather than data. Manufacturing SMBs specifically use intuition amid "Excel chaos" and manual reports, costing 20-30% slower revenue growth.

---

### 2.3 Assumptions

**A-01: Message volume assumption.** We are assuming that Sales reps in target customer profile received at least 40 messages per day on their business number during working hours. This is a low risk assumption, exact volume may fluctuate because of business size and season. 

**A-02: AI accuracy on Hinglish intent classification.**  _Assumption_ is that  An LLM-based classifier can achieve 85%+ accuracy on high-stakes intents (Order Confirmation, Payment Update, Deal Creation) and 75%+ on lower-stakes intents (New Enquiry, Delivery Follow-up) on Hinglish manufacturing messages. This is the core technical assumption and the most likely failure point. 

**A-03: Confirmation behaviour on desktop.** _Assumption:_ Arvind will confirm AI suggestions at a rate of 40%+ when using the product on desktop, where suggestions appear inline next to the conversation without requiring an app switch. This is a medium risk assumption as confirmation behaviour under real conversation pressure is unknown. 

**A-04a: Single message classification latency.** _Assumption:_ AI suggestion appears within 3 seconds of an inbound message being received. This is low risk as it can be tested immediately with a direct API latency measurement.

**A-04b: Latency under concurrent message load.** _Assumption:_ Latency remains acceptable when 5+ messages arrive within a 2-minute window. Medium risked as queue behaviour under load is unknown without infrastructure testing.

**A-05: Transparency builds trust.** _Assumption:_ Showing Arvind exactly what message the AI read, what it understood, and what action it is proposing  in plain language  is sufficient for him to trust and act on suggestions without re-reading the original message. Risk is levelled at Medium - trust calibration for AI suggestions among non-technical Indian SMB users is untested. 

---

### 2.4 Intent Taxonomy

The AI classifies every inbound WhatsApp message into one of nine intents. This taxonomy was defined before model selection, the model must be evaluated against these specific categories, not generic sentiment or topic labels.

|ID|Intent|Trigger Condition|CRM Action Suggested|
|---|---|---|---|
|I-01|New Contact|Unknown number + business message content|Save as new contact|
|I-02|New Enquiry|Known contact + asking about product or price|Create new deal — stage: Inquiry|
|I-03|Deal Creation|Known contact + message signals new opportunity distinct from open deals|Create new deal — separate from existing|
|I-04|Price Negotiation|Known contact + open deal + price discussion|Log activity on deal timeline|
|I-05|Order Confirmation|Known contact + open deal + confirming intent to proceed|Move deal to PO Received stage|
|I-06|Payment Update|Known contact + payment status or timeline shared|Log activity — tag as Payment Update|
|I-07|Delivery Follow-up|Known contact + asking about order or delivery status|Log activity — tag as Follow-up|
|I-08|Complaint|Known contact + problem with existing order|Log activity — tag as Issue, flag High Priority|
|I-09|Out of Scope|Personal message, greeting only, spam, unrelated|No CRM action suggested|

**Important architectural note:** I-01 and I-03 require the AI to query the CRM before classifying. For I-01, check if the number exists in the contacts table. For I-03, fetch existing open deals for the contact to determine if this is a new opportunity or an update to an existing one. This means the AI pipeline has two steps: context retrieval first, then classification.

Note: For MVP - we exclude the intent capture for I04,I06, I07, I08.

## AI Approach

**Step 1 — Trigger.** When exactly does the AI activate? Every message? Only inbound? Only from unknown numbers? Only during business hours?

When user receives an inbound message from known as well as unknown number, AI workflow is activated. Whenever the app is open in user's browser, AI should activate. When system is idle, AI should not be activated, instead an inbound message should trigger a "Pending Messages" entry, which will be shown on user's dashboard. When clicked on any item to take action, AI should be activated.

**Step 2 — Context Retrieval.** Before classifying the message — what does the AI need to look up? Does it check if the number is a known contact? Does it check open deals? How much conversation history does it read?




**Step 3 — Classification.** How does the AI decide what the message means? What model? What prompt structure? What are the nine intents it chooses from? What does it do when a message could be two intents simultaneously?

**Step 4 — Confidence Scoring.** How does the AI know if it's sure or unsure? What's the threshold between "show a suggestion" and "don't show anything"? What does a low-confidence message look like vs a high-confidence one?

**Step 5 — Action Mapping.** Once the AI knows the intent — what CRM action does it prepare? How does it map I-02 (New Enquiry) to "create deal at Inquiry stage"? What fields does it pre-fill? Where does it get the deal value from if the message doesn't mention a price?

**Step 6 — Suggestion Display.** What does Arvind actually see? What's on the suggestion card? How does it appear — immediately, in a batch, as a notification? What are the three buttons — confirm, edit, dismiss?

**Step 7 — Post-Confirmation.** After Arvind confirms — exactly what changes in the CRM? Who can see it? Is it instant? What if the BSP connection drops between confirmation and CRM write?