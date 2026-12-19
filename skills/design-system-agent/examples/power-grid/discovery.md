# Provincial Power Distribution Grid Incident Logging, Dispatch, and Resolution — Project Discovery Document

| Attribute | Value |
| :--- | :--- |
| **Client Organization** | Markazi Province Power Distribution Company |
| **Respondent (Analyst / Product Manager)** | Alireza Moradi — Product Manager |
| **Version & Date** | v1.0 — 1405/09/21 |
| **Document Status** | Awaiting Response |

---

## 1. Executive Summary
Markazi Province Power Distribution Company intends to unify the process of logging outage reports, dispatching operational crews to incident sites, verifying safety clearance before re-energizing lines, and notifying subscribers of restoration times `[Source: Proposal, p. 2]`. This project was initiated due to delays in relaying exact incident coordinates between the 121 call center, the dispatching room, and field crews, as well as coordination errors when re-energizing feeders `[Source: Meeting voice transcript — 1405/09/10]`. The client expects average outage resolution time to decrease, safe crew clearance to be logged before re-energizing, and subscribers to check outage status in their area without repeated calls to 121 `[Source: Proposal, p. 4]`. Project discovery is in "Awaiting Response" status with 3 open items (including 2 blockers) to finalize safety boundaries and scope `[Source: Repository P Analysis Report]`.

---

## 2. Client, Business Context, and Rationale
- **Client Organization & Domain:** Markazi Province Power Distribution Company, responsible for operation, maintenance, and incident resolution across the province's medium- and low-voltage grid `[Source: Proposal, p. 2]`.
- **Why Now:** Logging outage calls in the legacy 121 system, relaying instructions via radio to field crews, and manually recording outage and restoration times in paper shift logs have caused repeated mis-dispatches, prolonged outages, and increased safety incident risk when re-energizing lines `[Source: Meeting voice transcript — 1405/09/10]`.
- **Expected Outcome:** "Smartening" incident crew dispatch, reducing average subscriber outage duration, and accurately logging safety clearance before re-energizing `[Source: Proposal, p. 4]`.

---

## 3. Stakeholders, Roles, Regulatory Bodies, and Information Sources
Day-to-day users include dispatching control room operators (24/7 12-hour shifts), field crew supervisors, and electricity subscribers. Alongside them, the Health, Safety & Environment (HSE) unit and the Cybersecurity Compliance Office (AFTA) act as regulatory bodies that must approve safety and security compliance prior to production rollout.

| ID | Role | Organization or Unit | Relationship | Statement ID (P) | Source |
| :--- | :--- | :--- | :--- | :--- | :--- |
| STK-1 | Dispatching Operator (Control Center) | Operations & Dispatching Deputy | User | P-4 | `[Source: Proposal, p. 5]` |
| STK-2 | Field Operations Crew Supervisor | Incident & Outage Management | User | P-5 | `[Source: Proposal, p. 5]` |
| STK-3 | Electricity Subscriber (Residential & Industrial) | External Public | User | P-6 | `[Source: Proposal, p. 6]` |
| STK-4 | Deputy of Operations & Dispatching (Eng. Bahram Sharifi) | Power Distribution Company | Decision Maker | P-7 | `[Source: Contract, Clause 4]` |
| STK-5 | HSE Unit & AFTA Office | Power Distribution Company | Regulatory & Compliance Body | P-8 | `[Source: Contract, Clause 9]` |

- **Final Decision Maker:** Eng. Bahram Sharifi — Deputy of Operations & Dispatching, Markazi Province Power Distribution Company `[Source: Contract, Clause 4]`.
- **Client Executive Liaison:** Eng. Nasrin Kazemi — Head of IT Department `[Source: Initial PM Notes]`.
- **Other Information Sources (People, Docs, Systems):** 1404 dispatching shift logbooks and 121 call center ticket archives `[Source: Meeting voice transcript — 1405/09/10]`.

---

## 4. Current State and System Boundaries
Currently, subscriber calls are logged in the 121 system, then the dispatching operator manually consolidates reports on paper and notifies the nearest field crew via radio. After repairs are complete, the crew supervisor announces line clearance over radio, and the operator writes the restoration time in the paper shift logbook.

- **Current Process (Step-by-Step):** Log outage call in 121 system -> Manually look up corresponding feeder and transformer in operations Excel file -> Radio-dispatch field crew -> Verbal report of damage status and estimated repair time -> Radio announcement of crew clearance -> Re-energize feeder and manually log in shift book `[Source: Meeting voice transcript — 1405/09/10]`.
- **Legacy Data Migration:** Migrating the reference list of 3,400 substations and medium-voltage feeders from the operations Excel file is mandatory `[Source: Contract, Clause 6]`.
- **Scope Boundaries per Client:**
  - **In Scope:** Incident logging and severity classification, crew dispatch assignment and tracking, safe clearance checklist logging before line re-energization, and subscriber outage status inquiry `[Source: Proposal, p. 7]`.
  - **Out of Scope:** Electricity billing and invoicing, remote hardware control of SCADA switches, and equipment inventory management `[Source: Proposal, p. 8]`.

### Systems, Tools, and External Integrations
| ID | System or Service Name | Type | Role in Current State or Required Integration | Statement ID (P) | Source |
| :--- | :--- | :--- | :--- | :--- | :--- |
| SYS-1 | 121 Call Center System | Legacy Internal | Receive subscriber outage phone calls and pass subscription ID | P-9 | `[Source: Meeting voice transcript — 1405/09/10]` |
| SYS-2 | Feeders Excel File & Paper Shift Log | Legacy Internal | Store feeder codes (`FD-xxx`) and manually log outage/restoration times | P-10 | `[Source: Meeting voice transcript — 1405/09/10]` |
| SYS-3 | Subscription ID & Substation Lookup Service | External / Gov Service | Map 13-digit subscriber ID to supplying feeder and transformer code | P-11 | `[Source: Technical Appendix, Clause 3]` |

---

## 5. Requirements, Deliverables, and Acceptance
The client requires unified incident logging, crisis severity display, field crew tracking, and safety control before re-energizing lines. Deliverables include deployed software, operator training, and 18 months of support.

### Client Requirements (In Client's Words)
| ID | Requirement Description | Statement ID (P) | Source |
| :--- | :--- | :--- | :--- |
| W-1 | Log, categorize, and prioritize incidents across 4 severity levels (Critical safety/hospital, High, Medium, Scheduled maintenance) with feeder code, load, and exact outage duration | P-12 | `[Source: Proposal, p. 9]` |
| W-2 | Assign field crew, log departure and arrival times, record damage type, and report job completion on site via mobile phone | P-13 | `[Source: Proposal, p. 9]` |
| W-3 | Ability for dispatching operator to bulk-close all outage reports associated with a feeder after power restoration | P-14 | `[Source: Meeting voice transcript — 1405/09/10]` |
| W-4 | Record crew safe clearance confirmation before enabling the feeder re-energize command | P-15 | `[Source: Technical Appendix, Clause 4]` |
| W-5 | Subscriber inquiry of outage status, general cause, and estimated restoration time by entering subscription ID on mobile or desktop | P-16 | `[Source: Proposal, p. 10]` |
| W-6 | Reporting on outage duration index (SAIDI), incident count per feeder, "and other management reports" | P-17 | `[Source: Proposal, p. 11]` |

### Deliverables and Acceptance Criteria
- **Software & System:** Version deployed on internal dispatching center servers `[Source: Contract, Clause 5]`.
- **Documentation & Training:** Operator and field crew user guides + 3 hands-on training sessions `[Source: Contract, Clause 7]`.
- **Support & SLA:** 18 months of bug-fix support with a maximum 2-hour response time for critical incidents `[Source: Contract, Clause 8]`.
- **Overall Project Acceptance:** Provisional handover after 30 days of pilot operation in District 1, approved by Eng. Bahram Sharifi, HSE Unit, and AFTA Office `[Source: Contract, Clause 10]`.
- **Functional Acceptance Criteria:** Complete migration of 3,400 feeder records and successful execution of 5 key scenarios: incident logging, dispatch, safe clearance confirmation, re-energizing, and subscriber inquiry `[Source: Technical Appendix, Clause 6]`.

---

## 6. Constraints, Requirements, and Business Rules
| ID | Category | Constraint or Requirement Description | Statement ID (P) | Source |
| :--- | :--- | :--- | :--- | :--- |
| CON-1 | Timeline | Pilot version delivery deadline is the end of Esfand 1405 | P-18 | `[Source: Contract, Clause 3]` |
| CON-2 | Deployment & Infrastructure | Dispatching control room runs in 24/7 12-hour shifts in low-light environments on widescreen desktop monitors over the intranet | P-19 | `[Source: Technical Appendix, Clause 1]` |
| CON-3 | Deployment & Infrastructure | Field crew module runs on mobile phones under direct sunlight or night darkness (while wearing safety gloves) | P-20 | `[Source: Technical Appendix, Clause 2]` |
| CON-4 | Quality | RTL support, Jalali calendar, tabular aligned numbers (voltage, load, and outage timer `HH:MM:SS`), and bilingual equipment codes (`FD-204-N`) are mandatory | P-21 | `[Source: Technical Appendix, Clause 2]` |
| CON-5 | Security & AFTA | Obtaining AFTA security approval and maintaining an immutable log of all line disconnect/reconnect commands is mandatory | P-22 | `[Source: Contract, Clause 9]` |
| CON-6 | Deployment & Infrastructure | Subscriber inquiry module must be accessible from the public internet on mobile screens | P-23 | `[Source: Proposal, p. 10]` |

### Business Rules
| ID | Rule Description | Statement ID (P) | Source |
| :--- | :--- | :--- | :--- |
| R-1 | Life-hazard incidents (downed wire, substation fire, or hospital outage) must be placed at the highest queue priority and identified without relying solely on color (with distinct warning badges and labels) | P-24 | `[Source: Technical Appendix, Clause 4]` |
| R-2 | Issuing a line re-energize command is prohibited until the field crew supervisor has logged full personnel clearance and removal of temporary grounding | P-25 | `[Source: Contract, Clause 9]` |
| R-3 | During communication loss or when restoration time is unknown, the status "Field Inspection in Progress" must be shown to the subscriber and no fabricated time may be displayed | P-26 | `[Source: Proposal, p. 10]` |

---

## 7. Client-Stated Concerns
- Strong concern from the HSE unit that during storm surges, a dispatching operator might bulk-close or re-energize a feeder's cases while a field crew is still working on a branch of that same feeder `[Source: Meeting voice transcript — 1405/09/10]`.
- Concern from night-shift operators regarding eye strain caused by bright white backgrounds in a dark control room `[Source: Meeting voice transcript — 1405/09/10]`.

---

## 8. Glossary
| Term or Acronym | Operational Meaning per Documents or Client | Status | Statement ID (P) | Source |
| :--- | :--- | :--- | :--- | :--- |
| Feeder | Medium-voltage power supply line serving multiple substations and subscribers | Clear | P-10 | `[Source: Meeting voice transcript — 1405/09/10]` |
| Dispatching | Control center for coordinating grid disconnect, reconnect, and incident dispatch operations | Clear | P-4 | `[Source: Proposal, p. 5]` |
| SAIDI | System Average Interruption Duration Index per subscriber over a given period | Clear | P-17 | `[Source: Proposal, p. 11]` |

---

## 9. Ambiguities, Contradictions, and Unclear Items
| ID | Type | Detailed Description or Both Sides of Contradiction | Base Statements (P) | Source | Related Open Item |
| :--- | :--- | :--- | :--- | :--- | :--- |
| AMB-1 | Ambiguity | The term "smartening" in the project goal lacks a measurable operational definition | P-3 | `[Source: Proposal, p. 4]` | B-1 |
| AMB-2 | Contradiction | W-3 requests bulk closing of a feeder's reports by the operator, whereas rule R-2 and HSE concern (P-27) prohibit closing or re-energizing any feeder before every active crew on it confirms clearance | P-14, P-25, P-27 | `[Source: Meeting voice transcript — 1405/09/10]` | B-2 |
| AMB-3 | Open Phrase | In W-6, the phrase "and other management reports" leaves the report list open-ended | P-17 | `[Source: Proposal, p. 11]` | B-3 |

---

## 10. Actionable Checklist of Open Items and Follow-ups
Of the 3 identified open items, 2 are blockers (bulk-closing boundary when an active crew is present, and operational definition of the goal) and 1 is supplementary (closed list of reports).

| ID | Priority | Related Section | What Needs Clarification | Impact of No Answer | Respondent | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| B-1 | Blocker | Section 2 | What is the exact operational meaning of "smartening" in the v1 deliverable? | Cannot define acceptance boundaries | Client (Eng. Sharifi) | Open |
| B-2 | Blocker | Sections 5 & 6 | When bulk-closing a feeder's reports, if a field crew has not yet confirmed clearance, should the entire action be blocked or only reports without an active crew be closed? | Direct safety risk and conflict with HSE approval | Client (HSE Unit & Dispatching) | Open |
| B-3 | Supplementary | Section 5 | What is the exact closed list of management report titles for v1? | Report scope remains open at delivery | Project Liaison (Eng. Kazemi) | Open |

### Ready-to-Send Question Pack (By Audience)
**Addressed to Eng. Bahram Sharifi and HSE Unit:**
1. **(B-1 — Blocker):** Which exact countable deliverables do you expect from "smartening" for v1 acceptance?
2. **(B-2 — Blocker):** When bulk-closing a feeder's reports, if an active crew is on one of its branches, which behavior does HSE approve: locking the entire action until crew clearance, or isolating and keeping only that active case locked?

**Addressed to Eng. Nasrin Kazemi (Executive Liaison):**
1. **(B-3):** What is the exact closed list of v1 management report titles?
