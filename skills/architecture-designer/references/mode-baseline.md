# Macro-Foundation Workflow

> **Philosophy (One-Shot Macro-Foundation Principle):** Architecture is like a building's foundation and columns. Instead of piecemeal, iterative design,
> the entire product architectural skeleton (business modules, boundaries, data ownership, state machines, security, macro Slices, and infrastructure proposal)
> is locked in **at project inception and all at once** based on `Discovery`, `Product Brief`, (if available) `Shape Pitches`, and
> the `approved infrastructure inventory` — **without needing a PRD or Backlog and without `plannedDependencies`**.

---

## Prerequisites
- Minimum: `Project Discovery Document` + `Product Brief` (or clear user answers to the context and capabilities questionnaire).
- Recommended (optional): `Shape Pitches` (sharpening Slices, States, Rabbit Holes, and No-Gos).
- Infrastructure inventory: [profiles/infrastructure-inventory.yaml](../profiles/infrastructure-inventory.yaml).

---

## Execution Steps (M1 to M9)

### M1. Intake and Framing
- Report received inputs and `infrastructure-inventory.yaml` status (`interaction-protocol.md §1.1`).
- In one short round, confirm:
  - Logical project ID in `meta.solution` (English `PascalCase`), with Python paths in `snake_case`
  - Project slug (`projectSlug`) for the output path `output/<project-slug>/docs/architecture/`
  - Style profile (default `python-fastapi-modular-vsa`, or `python-django-modular-vsa` by explicit choice)

### M2. Context, Security, Scale, and Macro NFRs
Extract from `Discovery` and `Product Brief`, and ask only about gaps using a transparent decision card. Destination: [templates/context-map.md](../templates/context-map.md).
- [ ] Primary actors and their access channels (web portal, partner API, device system)
- [ ] List of external systems (inbound and outbound) + direction + sync/async + whether contract is frozen
- [ ] Trust boundaries, human/partner authentication, and security audit policy (`security`: gate `G7-SEC`)
- [ ] Deployment constraints (air-gapped? on-prem? single-server or multi-server?)
- [ ] Lightweight scale/data-intensity signals (analytical reporting, log/event volume) and Legacy/data migration status

### M3. Domain Language Glossary (Ubiquitous Language)
- Collect key domain nouns across the entire product and record them in Section 6 of `context-map.md`.
- Discover and clarify synonyms and homonyms (`Q-XXX`).
- Confirm and lock the English `PascalCase` name for each key concept in a single batch.

### M4. Macro Design of Business Modules (`module-catalog.md`), Explicit Boundaries, and Context Map
- Relying on [boundary-heuristics.md](boundary-heuristics.md), convert all macro product capabilities at once into **business modules** — **watch out for the technical module trap**.
- For each module, define:
  - `subdomain`: `core` | `supporting` | `generic`
  - `purpose`: single-sentence responsibility without "and" (SRP)
  - **`boundaries`:** `owns`, `excludes`, `invariants`, and `allowedCallers`
  - `outboundIntegrations`: if making outbound calls to an external system (creates `infrastructure/clients/` and `options/`)
  - `status`: **At final Commit, all core modules must be `Confirmed`.** If external contract details remain open, close the macro boundary with an operator-approved explicit assumption (`A-XXX`) and track details in `open-questions.md` (`Q-XXX`); do not omit the module from the foundation and do not create `plannedDependencies`.
- Draw `C4 L1` (System Context) and `C4 L2` (Containers / Hosts) diagrams in `context-map.md`.

### M5. Data Ownership & Schema Isolation (`entity-ownership.md`)
- For every macro entity in the product, assign a single owner (`dataOwning: true` + `schema: snake_case`).
- **Persistent `Idempotency` control** lives only inside the `dataOwning` owning module's database transaction (never in a `Data-Less` module like Edge).
- Specify the edge security rejection logging path (`rejectionAudit` in `security.partnerTrust`) and separation of the raw security audit table (`Admin Only`) from operational views.
- Tableless modules must either be merged into the owning module as Slices, or justified with a clear `dataLessJustification` (such as an `Edge` module).
- Record migration order (per layer), `ORM mapping`, PostgreSQL connection & schema mapping, and cross-schema FKs (`onDelete: RESTRICT`) all together in `entity-ownership.md`.

### M6. State Machine Design (`state-machines.md`)
- Per [state-machine-guide.md](state-machine-guide.md), identify all flow-driven entities (≥ 3 states and rule-governed transitions).
- **From round one**, separate the domain lifecycle from the durable outbound message/Callback delivery lifecycle, and run the 4-case boundary transition checklist (ingress failure, late Callback with Guard, Retry vs. NetworkBlocked distinction, exit from external wait).
- For each State Machine in `architecture.model.yaml`, specify: `ownerModule`, `aggregate`, `initialState`, `terminalStates`, `states`, and the full `transitions` table (`from`, `to`, `trigger`, `slice`, `guards`, `emits`, `errorCode`).
- Document duplicate, out-of-order, transient error/Timeout, and hard rejection behavior in Section 3 of `state-machines.md`.

### M7. Macro Slice Design (VSA L2), Host Composition, and Topological Layering
- For each module, specify macro Slices (`command`, `read`, `edge`):
  - On an `isEdge: true` module: partner ingress endpoints use `command` (or `read`).
  - On a domain module: operations called only via `contracts/` by an Edge module use `edge`.
  - Operations executed only by `worker` use `type: command` with the **`workerOnly: true`** flag so they are not exposed as public HTTP endpoints on `Api`.
  - Directly calling one Slice from inside another Slice in the same module is **prohibited**.
- List domain modules called `sync` by the Edge module in `inProcessModules` of the `edge_api` host.
- Record Context Map relationships in `dependencies` (without `plannedDependencies`) and compute each module's topological layer.

### M8. Infrastructure & Deployment Layout Proposal (`deployment-infrastructure.md`)
- Per [infrastructure-selection-guide.md](infrastructure-selection-guide.md) and by reading `infrastructure-inventory.yaml`:
  - Based on information in the inputs (without imposing heavy numeric questionnaires), propose a baseline layout from `approved` items (single-server vs. multi-server, Postgres Bundled vs. External, whether ClickHouse is needed).
  - Any service outside the current Inventory is recorded only with `NeedsOperatorApproval` + `questionId: Q-XXX`.

### M9. Targeted ADRs, Review, Commit, and Verify
1. **Real, High-Cost ADRs:**
   - `ADR-0001`: Architectural style & profile + Pure Domain State Machine pattern
   - `ADR-0002`: Host separation (`Api`, `edge_api`, `Worker`, `migration job`) and proposed infrastructure layout
   - One ADR for each non-trivial boundary/persistence/security decision (with rejected options and consequences; no boilerplate ADRs).
2. **Short Review with Architecture Operator:** Present a 2-minute plain-language draft (no heavy jargon and no long arrow-chained paragraphs) and obtain explicit approval.
3. **Commit:**
   - Write `architecture.model.yaml`
   - Run `python scripts/validate_model.py <out>/docs/architecture/architecture.model.yaml --strict`
   - Run `python scripts/validate_model.py <out>/docs/architecture/architecture.model.yaml --strict --render <out>/docs/architecture` (auto-generates `src-tree.md`, `scaffold-commands.md`, `features/*.md`, `README.md`)
   - Write the 6 core analytical docs (`context-map.md`, `module-catalog.md`, `entity-ownership.md`, `state-machines.md`, `deployment-infrastructure.md`, `open-questions.md`) and `decisions/ADR-*.md`.
4. **Verify (Recommended — Max 2 Rounds):** Run the 3 blind judges in [verifiers/README.md](../verifiers/README.md) with an anti-regression check before Round 2 and respect for operator trade-offs documented in ADRs.

---

## Macro-Design Completion Criteria
- [ ] `validate_model.py --strict` passes with **zero Errors and zero Warnings** (without `--allow-draft`)
- [ ] Zero `plannedDependencies` or `Candidate` / `Provisional` modules in the final output
- [ ] All auto-generated outputs (`src-tree.md`, `scaffold-commands.md`, `features/*.md`, `README.md`) generated via `--render`
- [ ] `security` (`G7-SEC`), `owns`/`excludes`/`invariants` boundaries, and State Machines are complete
- [ ] Infrastructure proposal aligns with `infrastructure-inventory.yaml` and out-of-list items are recorded with `NeedsOperatorApproval` + `questionId`
- [ ] Explicit approval from the architecture operator is recorded
