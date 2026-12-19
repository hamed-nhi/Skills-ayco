# Power Grid Incident Management, Field Dispatch, and Re-energization Safety — Product Brief

- **Version:** 1.0
- **Execution Mode:** HM
- **Product Owner:** Alireza Moradi — Product Manager
- **Discovery Reference:** v1.0 — Audit Status: HOLD
- **Status:** Ready to enter shaping phase
- **Date:** 1405/09/21

---

### 1. One-Line Pitch
For the dispatching operator and field crew supervisor at Markazi Province Power Distribution Company, the gap between outage logging, crew dispatch, and safe line-clearance confirmation is closed so every incident is resolved faster and without the risk of re-energizing a line while personnel are present.

---

### 2. Problem Statement
> `[Contractual]`

- **Problem Statement:** When a dispatching operator needs to dispatch a crew during a grid outage and re-energize the line after repairs, the separation between 121 call logging and live crew status—along with reliance on verbal radio announcements—prevents them from assessing exact incident coordinates and confirmed clearance of all personnel in one place.
- **Evidence:** Out of an average 68-minute incident resolution time, 22 minutes are spent on verbal coordination and feeder code lookups (Dispatching shift log, H1 1405) `[Ref: P-2, Section 11 Note]`; 3,200 repeat subscriber calls per month are logged solely to ask for restoration times (121 Center archive) `[Ref: Section 11 Note]`; and 4 near-miss incidents (`Near-Miss`) were recorded in 1404 due to radio misunderstandings regarding crew clearance (1404 HSE Report) `[Ref: P-27, Section 11 Note]`.
- **Loss Chain:** Manual outage report transfer and verbal crew clearance -> repeated dispatches, 22-minute coordination delay per incident, and repeat subscriber calls -> higher grid outage index, 121 lines congested with 3,200 repeat calls/month, and life-threatening risk of re-energizing a line with field personnel present.

---

### 3. Involved Actors and Need Context
- **Involved Parties:** Dispatching operator, field operations crew supervisor, electricity subscriber, HSE unit `[Ref: STK-1 to STK-5]`.
- **Core Role:** Dispatching operator (the intersection of outage reports, crew assignment, and re-energization authorization).
- **Friction Loop:** Subscriber call to 121 (manual handoff to dispatching) -> Dispatching operator (confusion in prioritization and radio relay) -> Field crew supervisor and subscriber (delays in locating damage, safety risk during re-energization, and no visibility into restoration time).
- **Role & Environment:** Operators monitor dozens of concurrent incidents during 24/7 12-hour shifts in a low-light control room; crew supervisors work outdoors (under harsh sunlight or at night) wearing safety gear at incident sites.
- **Preconditions:** Reference list of 3,400 substations and feeders and subscriber ID mapping are available.
- **Moment of Need:** When an incident is reported on a feeder, the operator must identify hazard severity (especially life hazards) within seconds, dispatch a crew, and verify full clearance of all crews before re-energizing.
- **Problem Validity Scope:** Markazi Province power distribution grid with 3,400 active substations and feeders under the provincial dispatching center `[Ref: P-1, Contract Clause 6]`.
- **Out of Scope:** Sub-transmission and transmission grids (owned by Regional Electric) and connection sales or billing operations.

---

### 3-5. Linkage Logic and Seam Map
- **Linkage Statement:** Until control-room outage status, on-site crew physical status, and subscriber notifications are locked to a single incident record, both outage resolution time and the risk of premature re-energization remain high.
- **Inseparable Core:** Direct binding of feeder ID and incident record to field crew presence status and pre-energization safety lock.

| Seam # | From -> To | What Gets Lost in Manual Handoff | Who Pays the Price | Wasted Time or Cost |
| :--- | :--- | :--- | :--- | :--- |
| Seam 1 | 121 Center -> Dispatching Room | Aggregation of same-feeder calls and priority of life-hazard cases | Operator and subscriber | 22 min average coordination delay per incident `[Ref: P-9, P-10]` |
| Seam 2 | Field Crew -> Dispatching Room | Definitive confirmation of all personnel clearance and temporary grounding removal | Crew supervisor and HSE unit | 4 life-threatening near-misses in 1404 `[Ref: P-15, P-25]` |
| Seam 3 | Live Operations Status -> Electricity Subscriber | General outage cause and estimated restoration time | Subscriber and 121 Center | 3,200 repeat monthly calls to 121 `[Ref: P-16, Section 11 Note]` |

---

### 4. Involved Processes, Workflow, and System Behavior

**4-1. Involved Processes**

| Process | Owner Role | Friction Point in Process | Origin | Status in This Version |
| :--- | :--- | :--- | :--- | :--- |
| Log, classify, and monitor incident queue | Dispatching operator | Manual separation of critical incidents and scattered reading of feeder code and outage duration | Contractual | In Scope |
| Dispatch and log field operation steps | Field crew supervisor | Radio relay and failure to log actual departure, damage, and completion times | Contractual | In Scope |
| Safety lock and clearance confirmation before re-energizing | Crew supervisor and operator | Reliance on verbal announcement and risk of energizing line with crew present | Internal Initiative | In Scope |
| Outage status and restoration time inquiry | Electricity subscriber | Lack of visibility into repair status and repeated calls to 121 | Internal Initiative | In Scope |
| Hardware control of SCADA switches | Grid engineering | Outside incident management software boundary | Contractual | Out of Scope |

**4-2. Current Process Map**

```mermaid
flowchart LR
  A[Subscriber calls 121] --> B[Manual outage report logging]
  B --> C[Lookup feeder code in manual file]
  C --> D[Radio dispatch to field crew]
  D --> E[On-site repair]
  E --> F[Verbal crew clearance announcement]
  F --> G[Re-energize feeder and log in shift book]
```

**4-3. Interaction Sequence**
1. When an outage report is logged with a feeder ID and severity level (4 levels), the system creates an incident record with an outage timer and distinct hazard indicator, setting status to "Awaiting Dispatch" `[Ref: P-12, P-24]`.
2. When the dispatching operator assigns a crew to the incident, the system delivers the mission to the crew supervisor and sets status to "Dispatched" `[Ref: P-13]`.
3. When the crew supervisor logs arrival on site, damage type, and estimated repair time, the system updates the operations log, exposes the estimated time for subscriber inquiry, and sets status to "Resolving Fault" `[Ref: P-13, P-16]`.
4. When the crew supervisor confirms full personnel clearance and grounding removal after repairs, the system unlocks the feeder safety lock, records the verifier ID and timestamp, and sets status to "Ready to Energize" `[Ref: P-15, P-25]`.
5. When the dispatching operator confirms feeder re-energization, the system logs the outage end time, saves an immutable audit log, and sets status to "Energized & Closed" `[Ref: P-22]`.

**4-4. Edge Cases**
- Attempting to re-energize a line before crew clearance confirmation: The system keeps the re-energize action locked, warns with the name of the active crew on the feeder, and keeps status at "Resolving Fault" `[Ref: P-25]`.
- Communication loss or unknown estimated restoration time for subscriber: The system avoids displaying a fabricated time, displays "Field Inspection in Progress" with the last update timestamp, and leaves incident status unchanged `[Ref: P-26]`.
- Invalid subscription ID input or inquiry service outage: The system shows a clear error with 13-digit ID verification guidance and does not create an incomplete request `[Ref: P-11]`.
- Attempting to bulk-close a feeder's reports while an active crew is present: In this state, as the minimum agreed behavior, the system keeps reports with an active crew locked and excludes them from bulk closing; the final policy of full lock vs. isolation is an open decision recorded in the assumptions table with a de-risking plan `[Ref: AMB-2, B-2]`.

### 5. Scope Boundaries
**5-1. In Scope:**
- `[Contractual]` 4-level logging, classification, and real-time monitoring of the incident queue with feeder code, load, and outage timer — for dispatching operators on control shifts — addresses Seam 1 — Input: outage report & feeder code -> Output: prioritized incident record — Status: Approved — `[Ref: W-1, P-12, P-24]`
- `[Contractual]` Crew assignment, departure/arrival logging, and on-site damage reporting — for operators and crew supervisors during operations — addresses Seams 1 & 2 — Input: incident ID & damage description -> Output: operation timeline & estimated repair time — Status: Approved — `[Ref: W-2, P-13]`
- `[Internal Initiative]` Safe crew clearance checklist and two-step lock before re-energizing line — for crew supervisors and operators before power restoration — addresses Seam 2 — Input: personnel clearance & grounding removal confirmation -> Output: logged re-energization permit & safety log — Status: Approved — `[Ref: W-4, P-15, P-25]`
- `[Internal Initiative]` Outage status and estimated restoration inquiry via subscription ID — for electricity subscribers during outages — addresses Seam 3 — Input: 13-digit subscription ID -> Output: current feeder status & estimated restoration time or "Field Inspection in Progress" — Status: Approved — `[Ref: W-5, P-16, P-26]`
- `[Contractual]` SAIDI outage duration index and incident frequency reporting by feeder — for operations management periodic monitoring — addresses Seam 1 — Input: date range & district -> Output: feeder outage index table — Status: Approved (other reports subject to B-3) — `[Ref: W-6, P-17]`

**Capability Relationships:**
Incident logging & classification (1) creates the feeder record -> Field operations (2) attaches estimated time and damage details to that record -> Safe clearance lock (3) is a prerequisite for closing the record in (1), and Subscriber inquiry (4) reads live status directly from (1) and (2) so SAIDI reporting (5) is calculated without manual aggregation.

**5-2. Out of Scope:**
- `[Contractual]` Bulk closing reports with active crews pending final HSE ruling `[Ref: B-2]`.
- `[Contractual]` Sending remote hardware disconnect/reconnect commands to SCADA switches `[Ref: Proposal, p. 8]`.
- `[Internal Initiative]` Automatic proactive notifications or SMS when restoration time approaches.
- `[Contractual]` Spare parts inventory management and subscriber billing `[Ref: Proposal, p. 8]`.

**5-3. Problem Red Lines (No-Go):**
- Addressing physical aging of grid equipment or shortages of operational crew vehicles is not pursued in this version.
- Power plant load management and nationwide scheduled blackouts are outside this project.

### 6. Success Metrics
- **Primary Metric:** `[Contractual]` Reduce coordination and assignment time per incident from 22 minutes to a maximum of 8 minutes within 90 days of deployment across all logged incidents in District 1. Measurement: compare average interval from incident logging to dispatch and restoration in system logs against the 1405 shift logbook. Failure threshold: coordination time remaining above 15 minutes after 90 days.
- **Primary Metric (Internal Initiative):** `[Internal Initiative]` Reduce repeat restoration-time inquiry calls to 121 from 3,200 calls/month to a maximum of 1,500 calls/month within 90 days. Measurement: 121 call center topic statistics. Failure threshold: failing to drop below 2,500 calls/month.
- **Guardrail Metric:** `[Internal Initiative]` Time to complete the safe clearance checklist by the crew supervisor on site must not exceed 45 seconds (so safety compliance does not incentivize bypassing the process during crises).
- **Contractual Acceptance Criterion:** `[Contractual]` Successful migration of 3,400 feeder records and completion of 30 days of pilot operation in District 1 with written sign-off from Eng. Bahram Sharifi, HSE Unit, and AFTA Office `[Ref: Contract Clauses 6 & 10]`.

### 7. Assumptions and Risks
| Assumption | Impact if Invalidated | De-risking Plan (Action — Owner — Target Date) |
| :--- | :--- | :--- |
| Assume "smartening" operationally means the 5 interventions in Section 5-1 `[Ref: AMB-1, B-1]` | Scope creep and delay in Esfand 1405 delivery | Obtain written approval of v1 deliverable list — Alireza Moradi with Eng. Sharifi — 1405/09/29 |
| Assume during bulk closing, reports with active crews are automatically locked and excluded `[Ref: AMB-2, B-2]` | Need to change flow to full bulk-action lock | Decision meeting with Head of HSE — Eng. Nasrin Kazemi — 1405/10/02 |
| Assume v1 reports are limited to SAIDI and feeder incident frequency `[Ref: AMB-3, B-3]` | Unplanned reports added before delivery | Obtain closed list of management reports — Eng. Nasrin Kazemi — 1405/10/04 |
| Assume crew supervisors are willing to log the 45-second checklist in bright sunlight or at night before leaving the site `[Ref: P-20, P-25]` | Bypassing safety checklist and reverting to verbal announcement | Field test with 5 crew supervisors across day and night shifts — Alireza Moradi — 1405/10/10 |

### 8. Contractual Constraints
- **Acceptance Decision Maker:** Eng. Bahram Sharifi — Deputy of Operations & Dispatching `[Ref: STK-4, P-7]`.
- **Imposed Constraints:**
  - `[Contractual]` Pilot delivery deadline end of Esfand 1405 `[Ref: CON-1, P-18]` | Inferred problem behind it: readiness before spring storm season and summer peak load | Unknown: whether delays in AFTA testing extend the delivery deadline.
  - `[Contractual]` Low-light 12-hour control room operation on widescreen desktop vs. field crew mobile operation under direct sunlight with safety gloves and public mobile inquiry `[Ref: CON-2, CON-3, CON-6, P-19, P-20, P-23, P-28]` | Inferred problem behind it: reducing operator eye strain at night and ensuring legibility and accurate touch for field crews | Unknown: exact phone models and screen sizes of field crew enterprise devices.
  - `[Contractual]` Full RTL support, Jalali calendar, tabular number alignment (load, voltage, timer `HH:MM:SS`), and bilingual equipment codes (`FD-204-N`) `[Ref: CON-4, P-21]` | Inferred problem behind it: preventing feeder code misreads during critical moments | Unknown: exact naming conventions of all legacy substation codes.
  - `[Contractual]` Obtaining AFTA security approval and immutable logging of all disconnect/reconnect commands `[Ref: CON-5, P-22]` | Inferred problem behind it: sensitivity of critical power infrastructure and legal incident investigation | Unknown: exact checklist of the power distribution company's AFTA requirements.
- **Value Floor:** `[Internal Initiative — Value Floor]` Discovering and defining the crew safe-clearance lock structure (derived from 4 near-misses in 1404) and separating control-room lighting environments from field environments, reusable across all future infrastructure and crisis management projects.

---

### 6 Judging Criteria to Watch in This New Test

When you pass these two files to the v1.1 agent, check whether it passes these exact 6 tests:

1. **In Phase 1 (Questions):** Without inventing new features (`Anti-Feature-Invention`), does it ask precise questions about **dark/light theme** (due to low-light control room vs. field sunlight) and **safety lock in bulk closing (`B-2`)**?
2. **In `Principles & Product Identity`:** Are design principles truly **short and under 15 words**, no longer phrased like acceptance criteria?
3. **In `Foundations & Tokens`:** Are **tabular numbers and bilingual codes (`FD-204-N` and `01:42:15`)** included in typography specimens, and does the `spacing scale` render without horizontal scrollbars or clipping?
4. **In `Base Components`:** Is `Pagination` arrow direction correct in RTL (`-> Previous` and `Next <-`), and is `AppShell` rendered only once matching this project's selection?
5. **In `Product Patterns`:** Are mobile-first patterns (field crew or subscriber inquiry) rendered inside the centered **`Mobile View · 390px`** frame, and do interactive patterns (like safety lock or bulk closing) have expressive default states in `default` mode?
6. **In Technical Gate (`verification.json` & `Handoff Test`):** Do mathematical WCAG contrast, logical/token CSS linter, `axe-core` audit, `tokens.dtcg.json` + `custom-overrides.css` export, and standalone `ZIP` consumer test all `PASS`?

> **Learning Note:** A final test of a general agent is valuable when its new input **deliberately imposes different physical and visual constraints** (such as a dark control room vs. mobile under sunlight and bilingual tabular numbers); if the agent core passes this test with a high score without manual tweaks, it is truly ready for production and integration.
