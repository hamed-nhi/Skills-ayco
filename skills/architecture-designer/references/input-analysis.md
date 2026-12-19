# Input Analysis Guide

> **Macro Principle:** The architecture agent's primary inputs are the **Project Discovery Document**, **Product Brief**, **Shape Pitches (optional but enhancing)**, and the **Approved Organizational Infrastructure Inventory (`infrastructure-inventory.yaml`)**.
> **No `PRD` or `Backlog` is needed**, and these inputs are sufficient to **lock in the full macro-architecture all at once** (no Incremental design). If the user provides a `PRD`, read it strictly as a supplemental source.

---

## 1. Project Discovery Document (Required)

| What to Extract | Destination in Knowledge Base |
| :--- | :--- |
| External systems and organizations, exchange type, protocol, frozen contract (inbound/outbound) | `context-map.md` (Section 1) + candidate `Edge` module or `outboundIntegrations` |
| Stakeholders, user roles, and access channels (portal, partner API, device) | `context-map.md` (Sections 1 & 2) + `hosts` list |
| Trust boundaries, human/partner authentication, Audit policy, and sensitive data | `context-map.md` (Section 4) + `security` in YAML (`G7-SEC`) |
| Deployment constraints (air-gapped, on-prem, single-server/multi-server) | `context-map.md` (Section 5) + `deployment-infrastructure.md` |
| Approximate data/traffic scale, log volume, analytical/reporting need, and data-intensity | `deployment-infrastructure.md` + `infrastructure` in YAML |
| Legacy systems and whether data migration is needed | `context-map.md` (Section 5) + `Q-XXX` |

**Do not infer:** Never copy module structure from an org chart or legacy database tables.

---

## 2. Product Brief (Required)

| What to Extract | Destination in Knowledge Base |
| :--- | :--- |
| Macro business capabilities and product scope | Candidate business modules (`module-catalog.md`) + `subdomain` (`core`/`supporting`/`generic`) |
| Out of Scope boundaries | `boundaries.excludes` field and preventing extra module creation |
| Key domain nouns (entities and recurring concepts) | `entity-ownership.md` + glossary in `context-map.md` (Section 6) |
| Core business flows and macro lifecycles | Candidate **State Machines** (`state-machines.md`) and core Slices |
| Success metrics, scale, and macro requirements | NFRs in `context-map.md` (Section 5) and infrastructure analysis |

**Do not infer:** Never unilaterally mark a module `Confirmed` without resolving ownership and boundary ambiguities.

---

## 3. Shape Pitches — Shape Up (Optional but Recommended)

If Shape Pitches (even just the first Pitch) are available, macro-design precision increases; their absence does not block locking in the full macro-foundation.

| Pitch Section | What to Extract | Destination |
| :--- | :--- | :--- |
| **Problem** | Actors and key use cases | Macro Slices (`command` / `read` / `edge`) |
| **Appetite** | Allowed size; preventing over-engineering | Complexity level of modules and subdomains |
| **Solution (Breadboard / Fat-marker)** | Step-by-step flows, states, entities, and transitions | `stateMachines`, Slices, and `entities` |
| **Rabbit Holes** | Technical/architectural risks, error cases, Timeouts, Retries, concurrency, idempotency | ADRs, State Machine Guards, or `Q-XXX` |
| **No-Gos** | What will explicitly **not** be designed or built | `boundaries.excludes` — building a Slice for a No-Go is prohibited |

**Flow & State Machine Extraction Method (Lightweight EventStorming):**
Extract past-tense verbs from the Brief and Pitches ("Request was submitted", "Inquiry was sent", "Was approved", "Was rejected", "Expired") ->
1. For each event, ask *what command created it* (`command`/`edge` Slice)
2. On *which entity* did the state change (Aggregate + State Machine)
3. Cluster of entities sharing a common invariant = candidate business module.

---

## 4. Approved Infrastructure Inventory (`infrastructure-inventory.yaml`)

| What to Extract | Destination |
| :--- | :--- |
| List completion status (`partial-awaiting-devops` vs. `approved-complete`) | Report in Intake and `deployment-infrastructure.md` |
| `approved` services and each one's use case/constraints | Selection for the `infrastructure` section in YAML |
| Gap between project need and approved list | Record `NeedsOperatorApproval` + mandatory `questionId: Q-XXX` for architecture operator and DevOps team |

---

## 5. Inputs That Must Not Be Demanded or Used as Boundary Basis

- **❌ `PRD` and `Backlog` / `User Stories`:** Not prerequisites or recommended inputs for the macro-architecture phase, and the agent must never demand them from the user.
- **❌ `Prototype` / `Design System` / UI Pages:** Never a basis for determining modules (**one page != one module**; a page displaying data from three modules -> three Read Contracts, not a new module).
- **❌ Org Chart or Legacy Database Schema:** Must never be copied directly into module structure.
