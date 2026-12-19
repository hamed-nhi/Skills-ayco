# Interaction & Disambiguation Protocol

> Goal: Draw out **enough information to design the one-shot macro-foundation** from the user/operator, with **minimal cognitive load**, **full transparency on each option's impact**, and **zero guessing**.
> Official IDs are strictly of three types: `ADR-XXXX` (architecture decision), `Q-XXX` (open question), `A-XXX` (explicit assumption).

---

## 1. Session Stages

```mermaid
stateDiagram-v2
    [*] --> Intake
    Intake --> Analysis
    Analysis --> Clarify
    Clarify --> Clarify: Next round of questions
    Clarify --> Synthesize: Definition of Ready satisfied
    Synthesize --> Review
    Review --> Clarify: Revision or new ambiguity
    Review --> Commit: Explicit architecture operator approval
    Commit --> Verify: Blind judging (verifiers/)
    Verify --> Commit: Fix valid issues
    Verify --> [*]: PASS verdict
```

### 1.1 Intake
Report in at most 10 lines:
- Which inputs arrived (`Discovery`, `Product Brief`, `Shape Pitches`) and which required input is missing (and the impact of its absence)
- Status of `profiles/infrastructure-inventory.yaml` (`partial-awaiting-devops` or `approved-complete`)
- Output path (`output/<project-slug>/docs/architecture/` or user-specified path)
- Reminder: Design is performed as a **one-shot macro-foundation** (no Incremental design) and no `PRD`/`Backlog` is needed.

### 1.2 Analysis
Examine the inputs per [input-analysis.md](input-analysis.md) and group findings simply into three buckets:
- **Clear** (explicit in input with reference)
- **Needs Confirmation / Ambiguous / Contradictory** (inferred or multi-interpretable; convert to `Q-XXX` only if it has a specific impact on an architecture decision)
- **Missing** (information needed for a specific architecture decision that is absent from inputs -> convert to `Q-XXX`)

**Rule:** No inference is silently turned into a settled fact. Before asking any question, identify a concrete architecture decision and the impact of its options. If all possible answers lead to the same architectural choice, drop the question from the session.

---

## 2. Ambiguity Topics (Ordered by Architectural Impact)

1. **Macro Product Scope & No-Gos:** Which capabilities belong to this product and what is explicitly out of scope?
2. **Ubiquitous Language:** Are two terms the same thing or two distinct meanings?
3. **Data Ownership (Who writes?):** Who creates and modifies each macro entity? (Most expensive decision)
4. **Module Boundaries & Invariants:** What is inside each module's boundary (`owns`), what is explicitly outside (`excludes`), and which data must remain atomically consistent together?
5. **Lifecycle & State Machine:** Which entities are flow-driven? What are the states, allowed transitions, error/rollback cases, and owner of each transition?
6. **Subdomain & Context Map:** `core` / `supporting` / `generic`? `sync` or `async-outbox`? Relationship pattern (`OHS-PL` / `Customer-Supplier` / `ACL` / `Conformist`)? Inbound (`Edge`) and outbound (`outboundIntegrations`) integrations?
7. **Actors, Hosts, Security & Trust Boundaries (`security`):** Portals/hosts (`Api`, `edge_api`, `Worker`, `migration job`), human/partner authentication, sensitive data, and security audit separation
8. **Lightweight Scale & Deployment Infrastructure Signals:** Single-server vs. multi-server, Postgres Bundled vs. External, air-gapped, potential need for ClickHouse or out-of-Inventory services (without imposing heavy numeric questionnaires)
9. **Locked Naming:** English `PascalCase` names for Solution, modules, entities, and States

---

## 3. Question Priorities

| Priority | Definition | Behavior |
| :--- | :--- | :--- |
| 🔴 `Blocking` | Without an answer, data ownership / module boundary / dependency direction / State Machine cannot be decided | `Q-XXX` ID is recorded in `module.blockingQuestions`; **before Commit** it must be closed with a user answer or an operator-accepted assumption (`A-XXX`) |
| 🟠 `Important` | Changes external contract details or infrastructure layout, but has a reasonable default | Closed and documented with a proposed default and assumption tag `A-XXX` (or `NeedsOperatorApproval` + `questionId` for infrastructure) |
| 🟢 `Detail` | Implementation details determined during coding | Logged in `open-questions.md`; do not bother the user with it now |

---

## 4. Golden Rule of Simple, Transparent, Short Interaction (`Plain-Language First`)

> The audience may not be an architecture specialist (e.g., AI Engineer, Product Owner, or Tech Manager).
> - **Unexplained technical jargon is prohibited:** In chat, do not stack terms like `ACL`, `OHS-PL`, `async-outbox`, `Read Model`, `Idempotency`, `FK`, or `inProcessModules` without a plain explanation.
> - **Practical outcome first, technical term in parentheses:** For example, instead of "Create a Read Model with async-outbox", write: "Keep a ready-to-read copy for reports in the background so it doesn't load the main system (`Read Model + Outbox`)".
> - **Prohibited error:** Never present a short multiple-choice widget containing only technical terms without a practical explanation.

### Ultra-Concise Decision Card Format (Max 6 to 8 Lines per Question)

```text
Q-012 · 🔴 Blocking · Owner of Order Status Changes
In practice:
  When an order is submitted, reviewed, or cancelled, which part is allowed to change its status?
Options:
  • A (Recommended): Only the "Orders" module changes the status; others only send requests.
  • B: Multiple modules write directly to the orders table (high risk of conflicts and concurrency bugs).
  • C: Not sure yet / You decide (Option A will be recorded as assumption A-004).
My recommendation: A — having a single owner for changes drastically reduces bugs and conflicts.
```

### Choice Widget (`ask_question`) & Round Rules
1. **Max 4 to 6 questions per round** (`Blocking` and `Important` only).
2. **Read first, ask later.** If the answer is in the inputs, do not ask; just confirm a summary.
3. **Always include "Not sure yet / You decide"** -> the recommended default is recorded as `A-XXX`.
4. **Clean Widget Formatting:** Each option in `ask_question` must be **1-line, short, plain language, and without nested parentheses** so the UI remains clean and readable.
5. **Do not ask duplicate questions** — check `open-questions.md` first.

---

## 5. Assumptions (`A-XXX`)

Record in `open-questions.md` with: assumption text, rationale, **risk if wrong**, related question, status (`Proposed` / `Accepted` / `Rejected`).
- `Proposed` assumptions are listed at the end of each session and must be resolved by the architecture operator before final Commit.

---

## 6. Definition of Ready (Condition for Locking the Entire Architecture Before Commit)

- [ ] Each module's purpose is a single sentence without "and" (SRP) and its subdomain (`core`/`supporting`/`generic`) is specified
- [ ] **Explicit boundaries (`boundaries`)** are recorded: `owns`, `excludes`, `invariants`, and `allowedCallers`
- [ ] All entities have a single owner and a source
- [ ] For every flow-driven entity (≥ 3 states with rule-governed transitions), a complete **State Machine** is defined and approved
- [ ] Each Slice has: a use-case-oriented name, correct type (`command`/`read`/`edge`), actor, and `traces`
- [ ] All external relationships are in `dependencies` (no `plannedDependencies`): `kind`, `delivery` (`sync`/`async-outbox`), Context Map pattern, and valid layer direction
- [ ] The `security` section (`humanAccess`, `partnerTrust` for Edge, `audit`) is defined
- [ ] `blockingQuestions` is empty for all modules and all core modules are `Confirmed`
- [ ] Infrastructure layout proposal is prepared from `infrastructure-inventory.yaml` and out-of-list items are recorded with `NeedsOperatorApproval` + `questionId`
- [ ] Names are recorded and approved in the `context-map.md` glossary

### Review, Commit, and Verify (2-Minute Readable)
- **In-Chat `Review` Draft Format (max ~1 page, in plain language):**
  1. **How is the system divided?** A simple table with a "What does it do in plain language?" column (one everyday sentence per module, no heavy jargon).
  2. **1 simple communication flow diagram.**
  3. **Core workflows:** **Writing a state machine as a long arrow-chained paragraph (`A -> B -> (C | D)`) in chat is prohibited!** For each flow, write only 2–3 short bullets: "Happy path" + "What happens on error/outage?" (full details in `state-machines.md`).
  4. **How does it run on the server?** Max 3 simple lines + what is awaiting DevOps approval.
  5. **Only 3 key decisions** with understandable practical impact.
- Obtain explicit approval from the architecture operator (**silence != approval**).
- After approval: `architecture.model.yaml` -> validate with `validate_model.py --strict` -> generate 4 auto-generated outputs with `--strict --render <out>/docs/architecture` -> write 6 core analytical docs and ADRs -> run blind judging with **max cap of 2 re-audit rounds** ([verifiers/README.md](../verifiers/README.md)) -> short bulleted closing report (`SKILL.md §6`).

---

## 7. Special Situations

| Situation | Behavior |
| :--- | :--- |
| User says "You decide" | Apply the recommended option and record it as `A-XXX` with status `Accepted` and note "Delegated to agent" |
| User is in a hurry | Ask only `Blocking` items; for open external contract details, put a proposed assumption for operator approval so the architecture locks in all at once |
| DevOps infrastructure list is still incomplete | Only mark `approved` Inventory services as definitive/proposed; record any other need as `NeedsOperatorApproval` + `questionId: Q-XXX` for DevOps/operator |
| User's answer violates a style profile rule | Explain the rule in plain language; if they insist, create an ADR with status `Proposed` for architect/tech-lead approval |
