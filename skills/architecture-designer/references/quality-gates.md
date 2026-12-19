# Quality Gates & Self-Assessment (v3)

> `scripts/validate_model.py` automatically checks items marked with (⚙️).
> Unmarked items are checked by the agent and the blind judges in `verifiers/`.

## G1. Traceability & No-Guessing
- [ ] Every module, entity, Slice, and relationship has `sources`/`traces` ⚙️ (Warning)
- [ ] No fact lacks an input source (`Discovery`/`Brief`/`PITCH`), a question answer (`Q-XXX`), or a logged assumption (`A-XXX`)
- [ ] All assumptions in `open-questions.md` have an ID, risk, and status
- [ ] No `Confirmed` module has open `blockingQuestions` ⚙️

## G2. Macro-Foundation & Business Modules (No Incremental)
- [ ] No `plannedDependencies` key exists and no module has `status: Candidate` ⚙️
- [ ] At final Commit (without `--allow-draft`), all modules and Slices have `status: Confirmed` ⚙️
- [ ] PascalCase names, no dots, no prohibited names (`Common`, `Utils`, `Helpers`, `Shared`, `Core`, `Services`, `Management`, ...) ⚙️
- [ ] No hidden technical modules (`boundary-heuristics.md §2` traps) have been created
- [ ] Names are recorded in the `context-map.md` glossary
- [ ] Single-sentence purpose without "and" (SRP)
- [ ] **Explicit boundaries (`boundaries`)** including `owns` and `excludes` (and `invariants`) are recorded ⚙️
- [ ] `subdomain` is one of `core` / `supporting` / `generic` ⚙️
- [ ] `SharedKernel` is not in the business modules list ⚙️
- [ ] Data-owning module -> `schema` = `snake_case` of module name ⚙️
- [ ] Data-less module -> no schema/entity + `dataLessJustification` ⚙️
- [ ] `outboundIntegrations` field (if present) is a valid list ⚙️

## G3. Data Ownership
- [ ] Every entity and every table has exactly one owner ⚙️
- [ ] No Reference Data or domain concepts (including State Machine Enums) are in `SharedKernel`
- [ ] No two modules are writers on the same table

## G4. Slices (Vertical Slice L2)
- [ ] Use-case-oriented names; no generic verbs (`Create`, `Update`, `Delete`, `Manage`, `Handle`, `Process`, `Do`, `Login`) ⚙️ (Warning)
- [ ] Unique name within module and valid type (`command`/`read`/`edge`) ⚙️
- [ ] `isEdge: true` module has no `edge` type Slices (only `command`/`read`) ⚙️
- [ ] `edge` type Slice in a domain module -> `exposesContracts: true` and matching member in `contracts` ⚙️
- [ ] Slice with `workerOnly: true` is `type: command` and its module is listed in a `worker` host (no public HTTP endpoint on `Api`) ⚙️
- [ ] No Slice directly calls another Slice in the same module
- [ ] No Slice is built for Brief/Pitch No-Gos

## G4-SM. State Machines
- [ ] Every flow-driven entity (≥ 3 states with rule-governed transitions) has an entry in `stateMachines`
- [ ] Domain lifecycle is separated from durable outbound message/Callback delivery lifecycle (with `NetworkBlocked -> Resume` path and `DeadLetter`/replay policy)
- [ ] 4-case boundary transition checklist has been reviewed (ingress failure, late Callback with Guard, Retry vs. NetworkBlocked distinction, exit from external wait)
- [ ] `ownerModule` exists and has `dataOwning: true`, and `aggregate` belongs to that module ⚙️
- [ ] `initialState` is valid, `terminalStates` have no outgoing transitions, no dead-ends, and all states are reachable ⚙️
- [ ] Each transition is linked to a non-`read` Slice in the same owning module, and `(from, trigger)` is not duplicated without distinct Guards ⚙️
- [ ] Error behavior, Idempotency (in owning module, not `Data-Less`), and out-of-order messages are documented in `state-machines.md`

## G5. Context Map Relationships, Dependencies, and Layers
- [ ] `consumer` and `producer` are valid and distinct, `consumer` layer > `producer` layer, acyclic graph ⚙️
- [ ] `producer` has `exposesContracts: true` and every `exposesContracts: true` has at least one consumer ⚙️
- [ ] `delivery` is valid (`sync`/`async-outbox`) and for `event` strictly `async-outbox`; `pattern` is valid ⚙️

## G6. Database (`entity-ownership.md`)
- [ ] Cross-schema FK: source in higher layer, `onDelete: RESTRICT` ⚙️
- [ ] Migration order = layer order, and PostgreSQL connection & schema mapping is documented

## G7. Hosts, Security (`G7-SEC`), and Approved Infrastructure (`G7-INFRA`)
- [ ] Every `Confirmed` module is hosted in at least one host ⚙️
- [ ] Domain modules called `sync` by the Edge module are listed in `inProcessModules` of the `edge` host ⚙️ (Warning)
- [ ] **G7-SEC:** If an `isEdge: true` module exists, `security.partnerTrust` (`owner`, `policy`) is mandatory ⚙️ and `rejectionAudit` is recommended ⚙️ (Warning)
- [ ] **G7-SEC:** If an `api` host exists, `security.humanAccess` and `security.audit` are checked ⚙️ (Warning)
- [ ] **G7-INFRA:** `Approved`/`Proposed` items must only be from `approved` services in `infrastructure-inventory.yaml` ⚙️
- [ ] **G7-INFRA:** Any out-of-inventory service is permitted only with `status: NeedsOperatorApproval` **and `questionId` (`Q-XXX`)** ⚙️
- [ ] **G7-INFRA:** `topology` and `postgresMode` are specified or linked with `topologyQuestionId`/`postgresModeQuestionId` ⚙️ (Warning)

## G8. Docs, Alignment, and Zero-Drift
- [ ] `module-catalog.md` (aligned with `tests/architecture/`) and `entity-ownership.md` match `architecture.model.yaml` exactly
- [ ] `src-tree.md`, `scaffold-commands.md`, `features/*.md`, and `README.md` are generated with `validate_model.py --strict --render` (no hand-editing)
- [ ] Obsolete redundant files (`state-diagrams.md`, `module-dependencies.md`, `screaming-architecture.md`, `entity-coverage.md`, `database-isolation.md`) have not been generated
- [ ] Every major structural and infrastructure decision has an ADR, with rejected options and consequences
- [ ] Blind judging loop did not exceed the max cap of 2 re-audit rounds, and operator trade-offs documented in ADRs were respected

## G9. Final Self-Check
1. Did I guess anywhere without declaring it as an assumption?
2. Did I ask all questions with a plain-language decision card?
3. Do I have any hidden technical module, Slice-to-Slice call, or Incremental slicing?
4. Do all flow-driven entities have a complete State Machine?
5. Did `validate_model.py --strict` pass with zero Errors/Warnings and was `--render` executed?
