# Mapping Global Standards to Agent Outputs

> Goal: Ensure the agent works "in a standards-aligned way" without overwhelming the user or architecture operator with standards bureaucracy.
> Each standard is applied only to the extent that it adds real value to macro-foundation design and alignment with the company's official template.

| Standard / Pattern | What Is Adopted | Where in Output |
| :--- | :--- | :--- |
| **ISO/IEC/IEEE 42010:2022** (Architecture Description) | Stakeholders, Concerns, Views, Rationale, and traceability of every decision to a source | `context-map.md`, `decisions/ADR-*.md`, `sources` field in `architecture.model.yaml` |
| **C4 Model** | Level 1 Context, Level 2 Container (Hosts + Infrastructure), Level 3 Component (Modules), Level 4 Code layout (Slices) | `context-map.md` (L1+L2), `deployment-infrastructure.md` (Deployment), `module-catalog.md` (L3), `src-tree.md` (L4, auto-generated) |
| **arc42** | Goals & constraints, Context, Building Blocks, Crosscutting (profile), Decisions, Quality (NFR), Deployment, and Glossary | `context-map.md`, `module-catalog.md`, `deployment-infrastructure.md`, `decisions/`, `profiles/` |
| **ADR (Nygard / MADR)** | Context, Decision Drivers, Considered Options (rejected options), Decision, Consequences, Status | `templates/adr.md` -> `decisions/ADR-XXXX-*.md` |
| **DDD Strategic Design** | Bounded Context, Ubiquitous Language, Aggregate, Subdomain (`core`/`supporting`/`generic`), Context Map (`OHS-PL`/`Customer-Supplier`/`ACL`/`Conformist`), explicit boundaries (`owns`/`excludes`/`invariants`) | `references/boundary-heuristics.md`, `context-map.md`, `module-catalog.md`, `features/{Module}.md` (auto-generated) |
| **Finite State Machine (Pure Domain)** | Declarative Transition Table, graph reachability/dead-end checks, Guards, outbound Events, typed errors, and error/idempotency behavior | `references/state-machine-guide.md`, `state-machines.md`, `validate_model.py` (`G4-SM`) |
| **EventStorming (Lightweight)** | Past event -> Command (`command`/`edge` Slice) -> Aggregate / State Machine -> Bounded Context | `references/input-analysis.md` |
| **Security & Trust Boundaries** | Separation of human access (`humanAccess`), partner trust boundaries (`partnerTrust`), and security audit (`audit`) | `context-map.md` (Section 4), `architecture.model.yaml` (`security`), `validate_model.py` (`G7-SEC`) |
| **ISO/IEC 25010:2023** | Key quality attributes (Performance, Reliability, Security, Maintainability) in concise form | `context-map.md` (Section 5) and `deployment-infrastructure.md` |
| **Fitness Functions** (Evolutionary Architectures) | Automated executable architecture rules pre-code and post-code + drift-free generation | `scripts/validate_model.py` (`--strict --render`) + `tests/tests/architecture/` in company template |
| **Feasible Infrastructure Governance** | Restricting deployment proposals to the organization's approved inventory with architecture/DevOps operator approval | `profiles/*/infrastructure-inventory.yaml`, `deployment-infrastructure.md`, `validate_model.py` (`G7-INFRA`) |
| **Shape Up (Optional Input)** | Using Appetite, Solution, Rabbit Holes, and No-Gos to sharpen the macro-foundation | `references/input-analysis.md` §3 |

## What We Deliberately **Did Not** Adopt
- Incremental design, `plannedDependencies`, and demanding `PRD`/`Backlog` in the architecture phase.
- Heavyweight UML or 4+1 diagrams and full ATAM workshops.
- Duplicate or hand-written files for derived views (such as `state-diagrams.md` or `module-dependencies.md`).
- External State Machine libraries in the `domain/` layer (in favor of a Pure Domain Transition Table compatible with `ARCH_SLC_001`).
