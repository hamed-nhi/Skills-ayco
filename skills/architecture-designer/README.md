# Software Architecture Design Skill (`architecture-designer` — v3.1)

`architecture-designer` is an organization-wide skill for designing a project's **upfront Macro-Foundation Architecture** before implementation starts. It supports two independent Python profiles.

- **Upfront Macro-Foundation (No Incremental Splitting):** Architecture is the foundation and columns of a building. The complete macro structure is designed **once upfront** from the **Project Discovery document**, **Product Brief**, and optional **Shape Pitch(es)**. No `PRD` or `Backlog` is required, and splitting architecture incrementally (`plannedDependencies` or Phase 1/2 modules) is forbidden.
- **Plain-Language First Interaction:** Interactive sessions use concise, plain Persian tailored for non-architects, AI Engineers, and product owners — short 6–8 line decision cards, clean one-line widget choices, and a 2-minute Review brief without jargon walls or inline arrow paragraphs.
- **Default Style Profile:** **Modular Monolith** on **FastAPI, SQLAlchemy, Alembic & PostgreSQL** using **Screaming Architecture (L1)**, **Vertical Slice Architecture (L2)**, `workerOnly: true` background slices, and **Pure Domain State Machines** (domain lifecycle strictly separated from outbound delivery/retry lifecycles).
- **Lean, Zero-Drift Output & Bounded Verification:** Produces **7 core documents + `decisions/`** plus **4 deterministically auto-rendered outputs (`--render`)**, audited by up to **2 rounds** of blind multi-subagent verification respecting ADR-documented operator trade-offs.
- **Output Language:** While this repository README is written in English for clean readability, the agent's **interactive design sessions and generated architecture documents remain in Persian** (with English PascalCase identifiers for logical modules, slices, states, and triggers; Python paths and tables use snake_case).

---

## 1. Quick Start

### 1.1 Install in Your Target Project

Copy the `skills/architecture-designer/` folder into the skill directory for your tool:

| Tool | Recommended Path in Target Repo |
| :--- | :--- |
| Codex | `.agents/skills/architecture-designer/` |
| Claude Code | `.claude/skills/architecture-designer/` |
| Antigravity | `.agents/skills/architecture-designer/` |

See the [collection README](../../README.md) for cloning instructions.

All internal links inside [SKILL.md](SKILL.md) use relative paths to profiles, references, templates, scripts, and verifiers.

### 1.2 Select a Python profile

| Profile | API and composition | Persistence and migrations |
| --- | --- | --- |
| [FastAPI](profiles/python-fastapi-modular-vsa/profile.md), default | APIRouter and Pydantic | SQLAlchemy and Alembic |
| [Django](profiles/python-django-modular-vsa/profile.md) | Django apps and URL routing, Django REST Framework | Django ORM and Django migrations |

Set `meta.profile` to `python-fastapi-modular-vsa` or `python-django-modular-vsa`. To preview the bundled example with Django, pass `--profile python-django-modular-vsa` to the validator. Rendered documents report the effective profile.

For an existing .NET model, update `meta.profile`, replace its old runtime inventory ID with `python`, and review the host assignments and contract signatures using the bundled YAML example. Revalidate and re-render after updating the model. This migrates the architecture specification. Application code and existing database data require a separate migration.

### 1.3 Prepare Inputs

| Input | Required | Purpose |
| :--- | :---: | :--- |
| Project Discovery doc | Yes | External systems, stakeholders, trust/security boundaries, existing context, and deployment constraints. |
| Product Brief | Yes | Product goals, actors, macro capabilities, out-of-scope items, and domain language. |
| Shape Pitch(es) (e.g., Pitch 1) | Optional | Clarifies flows, states, rabbit holes, and no-gos. Not required to close the macro-foundation. |
| Feasible Infrastructure Inventory | Bundled | Located at [profiles/infrastructure-inventory.yaml](profiles/infrastructure-inventory.yaml). Currently `v0.4.0` (`approved-complete`) with 10 approved technologies (`python`, `postgresql`, `clickhouse`, `sql-server`, `power-bi`, `redis`, `rabbitmq`, `silo`, `keycloak`, `nextjs-typescript`). |

### 1.4 Sample Prompt

```text
Use $architecture-designer to design the upfront macro-foundation architecture for the order management project.
Output slug: order-management
Discovery doc: docs/analysis/discovery.md
Product Brief: docs/analysis/product-brief.md
Shape Pitch (optional): docs/analysis/pitches/pitch-01.md
Close the full architecture upfront (no incremental splitting). Present ambiguities with plain-language trade-off cards and share a draft for approval before committing.
After approval, validate with --strict and generate auto-rendered docs with --render.
```

---

## 2. Agent Workflow

```mermaid
flowchart TD
    A["Read inputs, profile, and inventory"] --> B["Extract capabilities, entities, states, security, and constraints"]
    B --> C["Clarify ambiguities via Persian decision cards & record Q/A"]
    C --> D["Draft complete Macro-Foundation (no incremental splitting)"]
    D --> E{"Architecture Operator approved?"}
    E -->|Revise| C
    E -->|Approved| F["Write architecture.model.yaml & run --strict"]
    F -->|Errors or warnings| F1["Fix model"]
    F1 --> F
    F -->|PASS| G["Run --render (4 auto-rendered files) + write 6 core docs & ADRs"]
    G --> H["Run 3 blind judges (verifiers/) & remediate until PASS"]
```

1. The agent asks questions **only** when the answer is missing from inputs and changes a concrete architectural decision. Open questions are tracked as `Q-XXX` and explicit assumptions as `A-XXX`.
2. Before writing files, a concise macro-foundation draft (modules, boundaries, Context Map, state machines, security, infrastructure, and ADRs) is presented for explicit approval by the **Architecture Operator**.
3. Once approved, `architecture.model.yaml` is written and validated with `--strict` (without `--allow-draft`). The 4 derived files are generated via `--render`, and the 6 analytical core docs + ADRs are authored directly from the model.
4. When blind verification ([verifiers/README.md](verifiers/README.md)) is executed, the consolidated report is stored in `output/<project-slug>/verification/review-report.md`.

---

## 3. Architecture Outputs Guide (What Each File Is For & Why It Exists)

Default output location: `output/<project-slug>/docs/architecture/` (overridable if a target repository path is provided). Generated architecture docs are written in **Persian**.

### A. 7 Core Documents + `decisions/` (Authored from the Model)

| Output File | Purpose (Content) | Primary Consumer | Why We Need It |
| :--- | :--- | :--- | :--- |
| `architecture.model.yaml` | Single Source of Truth (SSOT): modules, boundaries, slices, entities, `dependencies`, `stateMachines`, FKs, `hosts` (incl. `inProcessModules`), `outboundIntegrations`, `security`, `infrastructure`, `adrs`. | `validate_model.py`, `--render`, blind verifiers | Enables deterministic checks for cycles, layer violations, state-machine integrity, security boundaries, and inventory compliance. |
| `context-map.md` | C4 L1/L2 views, external systems, Context Map, **security & trust boundaries (`security`)**, NFRs, and Ubiquitous Language glossary. | Architecture Operator, analysts, security team | Only document showing the full system in its external environment, actor channels, frozen contracts, trust boundaries, and locked domain terms. |
| `module-catalog.md` | Business module catalog, topological layers, explicit boundaries (`owns`/`excludes`/`invariants`), slice summaries, **dependency diagram (`flowchart BT`)**, and `contracts/`. | Architecture tests, operator, coding agent | Records the source for Python import-boundary tests. |
| `entity-ownership.md` | Single-writer entity/table matrix + `snake_case` schema map, ORM mappings and PostgreSQL connection configuration, migration order, `RESTRICT` cross-schema FKs, and intentional data-less modules. | Implementation team, DBA, coding agent | Prevents shared-table writes, cross-schema `JOIN`s, and out-of-order migrations in the migration job. |
| `state-machines.md` | `stateDiagram-v2` diagrams, transition matrices (guards, slices, emitted events, typed errors), plus error/idempotency/out-of-order behavior rules. | Implementation team, QA, coding agent | Closes the state-machine gap in the base template and prevents scattered `if/else` bugs or dead-end states before coding starts. |
| `deployment-infrastructure.md` | Organization inventory status, lightweight scale/deployment summary, approved service proposals (from the 10 approved items in `infrastructure-inventory.yaml`), `NeedsOperatorApproval` items, and deployment diagram. | Architecture Operator, DevOps team | Provides an evidence-based deployment proposal (`single-server`/`multi-server`, `bundled`/`external`) without introducing unapproved tools. |
| `open-questions.md` | Log of open questions (`Q-XXX` — DevOps/external contracts) and explicit assumptions (`A-XXX`) with risks and approval status. | Architecture Operator, DevOps, product owner | Eliminates silent guessing and tracks every item awaiting DevOps or external-contract confirmation. |
| `decisions/ADR-XXXX-*.md` | Real, high-impact architectural decisions in MADR format (context, rejected options, decision, consequences). | Tech lead, architects, future maintainers | Preserves the *why* behind strategic decisions so teams do not revisit rejected dead ends. |

### B. 4 Auto-Rendered Outputs (Generated via `validate_model.py --render` — Do Not Hand-Edit)

| Output File | Purpose (Content) | Primary Consumer | Why It Is Auto-Rendered |
| :--- | :--- | :--- | :--- |
| `src-tree.md` | Physical folder tree for the solution, confirmed modules (including `persistence/`, `clients/`, `options/`), and slices. | Coding agent, implementation team | Eliminates drift between the YAML model, folder tree, and scaffold commands. |
| `scaffold-commands.md` | Python setup commands and required module registration steps in topological layer order. | Implementation team | Lists setup steps and manual framework integration from the validated model. |
| `features/{Module}.md` | Consolidated spec per module (summary, boundaries, slices, entities, state machines, outbound integrations, `contracts/`, dependencies, related ADRs). | Developer / coding agent working on one module | Gives a focused, always-in-sync module view with zero manual drift across review iterations. |
| `README.md` (inside output dir) | Index of links and summary counts for the generated project architecture. | Operator, onboarding engineers | Fast entry point for reviewing the generated Knowledge Base. |

### C. Consolidated / Removed Legacy Files (Zero Information Lost)

| Previous Filename | Change | Mapped To | Reason |
| :--- | :---: | :--- | :--- |
| `screaming-architecture.md` | Renamed | `module-catalog.md` | Stable input for Python architecture tests. |
| `module-dependencies.md` | Merged | Section 4 of `module-catalog.md` | Avoids duplicating a small Mermaid graph in a separate file. |
| `entity-coverage.md` + `database-isolation.md` | Merged | `entity-ownership.md` | Exact template filename alignment and unified ownership + schema + migration view. |
| `state-diagrams.md` | Removed | `state-machines.md` | 100% duplicate of diagrams already inside `state-machines.md`. |

---

## 4. Updating `infrastructure-inventory.yaml`

[profiles/infrastructure-inventory.yaml](profiles/infrastructure-inventory.yaml) is the **source of truth for organization-approved infrastructure and tools**. The agent only recommends approved items as `Proposed`/`Approved`.

### Current Status (`v0.4.0` — `approved-complete`)

The organization inventory currently lists **10 approved items**:
`python`, `postgresql`, `clickhouse`, `sql-server`, `power-bi`, `redis`, `rabbitmq`, `silo`, `keycloak`, and `nextjs-typescript`.
- Any item outside this inventory required by a project must be recorded with `status: NeedsOperatorApproval` and a linked `questionId: Q-XXX` (emitting an `INFRA_OUTSIDE_INVENTORY` warning under `approved-complete` until added by DevOps).

### Step-by-Step Update Guide

1. Open `profiles/infrastructure-inventory.yaml` and bump `inventoryVersion` (e.g., `"1.0.0"`).
2. Add each officially approved (or disallowed) organization tool under `items:` using this schema:

| Field | Required | Allowed Values / Description |
| :--- | :---: | :--- |
| `id` | Yes | Unique `kebab-case` identifier (e.g., `postgresql-read-replica`, `cache-store`). Referenced by project models. |
| `name` | Yes | Exact organization tool/service name and version (e.g., `"Redis 7.x"`). |
| `category` | Yes | Category such as `application-runtime`, `relational-db`, `relational-db-replica`, `analytical-olap-db`, `bi-reporting`, `cache`, `messaging`, `storage`, `observability`, `identity`, `deployment`. |
| `approvalStatus` | Yes | `approved` (allowed for recommendation), `pending-devops-input` (cannot be marked `Approved` in a model), or `disallowed` (forbidden; validator rejects it). |
| `defaultRequired` | Yes | `true` if mandatory for every project using this profile; otherwise `false`. |
| `whenToUse` | Yes | Concise rule describing when the agent should recommend this service. |
| `constraints` | Yes | Architectural/operational constraints (e.g., "BI connects only to Read Replica or ClickHouse"). |

### Ready-to-Paste YAML Examples (Replace with Official DevOps Decisions)

```yaml
  - id: postgresql-read-replica
    name: "PostgreSQL Read Replica"
    category: relational-db-replica
    approvalStatus: approved          # or disallowed / pending-devops-input
    defaultRequired: false
    whenToUse: "Heavy read/reporting/BI workloads that must be isolated from the operational write database."
    constraints: "Read-only queries and BI only; accept minor replication lag."

  - id: bi-tool
    name: "Organization BI Tool (exact name)"
    category: bi-reporting
    approvalStatus: approved
    defaultRequired: false
    whenToUse: "Dynamic executive/analytical dashboards outside the operational panel."
    constraints: "Connect only to Read Replica or ClickHouse, never the primary write DB."

  - id: cache-store
    name: "Redis (exact version)"
    category: cache
    approvalStatus: approved
    defaultRequired: false
    whenToUse: "Distributed caching, multi-instance rate limiting, or high-traffic sessions."
    constraints: "Must not be the source of truth for domain data."

  - id: message-broker
    name: "RabbitMQ / Kafka (official choice)"
    category: messaging
    approvalStatus: approved
    defaultRequired: false
    whenToUse: "High-scale event fan-out or cross-service async integration beyond Postgres Outbox + Worker."
    constraints: "Standard scale uses Postgres Outbox + Worker."

  - id: object-storage
    name: "MinIO / S3 (official choice)"
    category: storage
    approvalStatus: approved
    defaultRequired: false
    whenToUse: "Large binary files and attachments stored outside PostgreSQL."
    constraints: "Store only metadata and object identifiers in PostgreSQL."

  - id: log-search-stack
    name: "OpenSearch / Seq (official choice)"
    category: observability
    approvalStatus: approved
    defaultRequired: false
    whenToUse: "Centralized technical logs and OpenTelemetry traces in multi-server deployments."
    constraints: "Does not replace domain/security audit records."

  - id: identity-provider
    name: "Keycloak / OIDC (official choice)"
    category: identity
    approvalStatus: approved
    defaultRequired: false
    whenToUse: "Centralized organizational SSO/OIDC authentication."
    constraints: "Domain RBAC authorization follows each product's access policy."

  - id: container-orchestrator
    name: "Docker Compose / Kubernetes (official choice)"
    category: deployment
    approvalStatus: approved
    defaultRequired: false
    whenToUse: "Container orchestration for Api, edge_api, Worker, and migration job."
    constraints: "Align with the organization's offline/air-gapped release standard."
```

3. Once the full official list is populated (and banned tools are marked `disallowed`), change `inventoryStatus` to **`approved-complete`**.
4. Update the decision matrix in [references/infrastructure-selection-guide.md](references/infrastructure-selection-guide.md) if new baseline services are added.
5. Verify the model and tests:

```bash
python scripts/validate_model.py templates/architecture.model.yaml --strict
python -m unittest discover -s scripts -p "test_*.py" -v
```

*(If you change the baseline IDs `python`, `postgresql`, or `clickhouse`, update the corresponding assertions in `scripts/test_validate_model.py` as well.)*

---

## 5. Validation, `--render`, and Unit Tests

Requires Python 3.10+ and PyYAML (`python -m pip install PyYAML`).

```bash
# Strict validation (both errors and warnings fail)
python scripts/validate_model.py output/<project-slug>/docs/architecture/architecture.model.yaml --strict

# Validate and deterministically render the 4 zero-drift outputs
python scripts/validate_model.py output/<project-slug>/docs/architecture/architecture.model.yaml --strict --render output/<project-slug>/docs/architecture

# Run unit tests for the skill itself
python -m unittest discover -s scripts -p "test_*.py" -v
```

| Flag | Effect |
| :--- | :--- |
| `--strict` | Treats warnings as failures (mandatory before final commit). |
| `--render <dir>` | After validation passes, writes `src-tree.md`, `scaffold-commands.md`, `features/*.md`, and `README.md` directly from YAML. |
| `--allow-draft` | Temporarily allows `Provisional` modules/slices during work-in-progress checks only. |
| `--json` | Outputs machine-readable JSON report including `inventoryStatus`. |
| `--scaffold` | Prints Python setup commands and registration steps to stdout. |
| `--mermaid` | Prints the module dependency diagram (`flowchart BT`). |
| `--tree` | Prints the source folder tree for confirmed modules. |
| `--states` / `--state-machines` | Prints Mermaid `stateDiagram-v2` diagrams (or full tables with `--state-machines`). |
| `--profile` / `--inventory` | Overrides the profile or inventory file for that run. |

---

## 6. Repository Layout & File Roles

| Path | Role |
| :--- | :--- |
| [README.md](README.md) | English overview, quick start, output file rationale, and inventory update guide. |
| [SKILL.md](SKILL.md) | Agent entry point: rules, inputs, workflow, outputs, and prohibitions (outputs in Persian). |
| [scripts/validate_model.py](scripts/validate_model.py) | Validator (`G1`–`G8`, incl. `G7-SEC`, `G7-INFRA`, anti-incremental) and `--render` generator. |
| [scripts/test_validate_model.py](scripts/test_validate_model.py) | `unittest` suite covering v3 rules and `--render` output integrity. |
| [profiles/python-fastapi-modular-vsa/profile.md](profiles/python-fastapi-modular-vsa/profile.md) | Human-readable `Python + PostgreSQL` style rules (`edge` slice, `inProcessModules`, `outboundIntegrations`). |
| [FastAPI profile YAML](profiles/python-fastapi-modular-vsa/profile.yaml) and [Django profile YAML](profiles/python-django-modular-vsa/profile.yaml) | Machine-readable profile settings and `outputFiles` mappings. |
| [profiles/infrastructure-inventory.yaml](profiles/infrastructure-inventory.yaml) | Organization-approved infrastructure list (`v0.4.0`, `approved-complete`, 10 approved items). |
| [references/input-analysis.md](references/input-analysis.md) | How to extract macro facts from Discovery, Product Brief, Pitches, and Inventory. |
| [references/interaction-protocol.md](references/interaction-protocol.md) | Two-stage Persian decision cards, question priorities, and Definition of Ready. |
| [references/mode-baseline.md](references/mode-baseline.md) | Step-by-step M1–M9 upfront Macro-Foundation workflow. |
| [references/boundary-heuristics.md](references/boundary-heuristics.md) | Bounded-context heuristics, technical-module traps, slice independence, and `edge`/`command` split. |
| [references/state-machine-guide.md](references/state-machine-guide.md) | Pure Domain State Machine pattern compatible with `ARCH_STR_002` and `ARCH_SLC_001`. |
| [references/infrastructure-selection-guide.md](references/infrastructure-selection-guide.md) | Proposal guide based on current approved inventory and `NeedsOperatorApproval`. |
| [references/quality-gates.md](references/quality-gates.md) | Full `G1`–`G9` quality checklist. |
| [templates/architecture.model.yaml](templates/architecture.model.yaml) | SSOT YAML model template. |
| [templates/context-map.md](templates/context-map.md) | Template for C4 L1/L2, security (`G7-SEC`), NFRs, and glossary. |
| [templates/module-catalog.md](templates/module-catalog.md) | Template for module catalog, layers (`tests/architecture/`), and dependency map. |
| [templates/entity-ownership.md](templates/entity-ownership.md) | Template for entity/table ownership, schemas, migration order, and `RESTRICT` FKs. |
| [templates/state-machines.md](templates/state-machines.md) | Template for state machines and error/idempotency rules. |
| [templates/deployment-infrastructure.md](templates/deployment-infrastructure.md) | Template for infrastructure and deployment proposal. |
| [templates/open-questions.md](templates/open-questions.md) | Template for open questions and assumptions log. |
| [templates/adr.md](templates/adr.md) | MADR template for Architecture Decision Records. |
| [verifiers/README.md](verifiers/README.md) | Blind multi-subagent verification protocol. |
| [verifiers/requirements-judge.md](verifiers/requirements-judge.md) | Judge 1: macro coverage, anti-incremental check, no-guess, and security. |
| [verifiers/ddd-boundaries-judge.md](verifiers/ddd-boundaries-judge.md) | Judge 2: business boundaries, DDD, VSA independence, and state machines. |
| [verifiers/standards-infra-judge.md](verifiers/standards-infra-judge.md) | Judge 3: company template alignment, `--render` zero-drift, and inventory compliance. |
| [docs/standards-mapping.md](docs/standards-mapping.md) | Mapping of global standards (ISO 42010, C4, arc42, MADR, DDD, Fitness Functions) to outputs. |
| [docs/template-alignment-report.md](docs/template-alignment-report.md) | Alignment between the two Python profiles, renderer, and implementation checks. |
