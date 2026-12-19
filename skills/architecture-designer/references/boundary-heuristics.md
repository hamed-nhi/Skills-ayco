# Logic for Module Boundaries, Screaming/VSA Edge Cases, Context Map, and Slices

> Based on DDD Strategic Design (Evans, Vernon), EventStorming (Brandolini), enterprise macro-design principles, and the refactor template (`python-fastapi-modular-vsa`).
> Whenever two criteria yield different results -> ask the architecture operator a transparent question (`Q-XXX`).

---

## 1. Four Core Questions for Each Capability / Entity (Bounded Context)

1. **Ubiquitous Language:** Does this term mean two different things in two parts of the business?
   - Yes -> strong signal of two separate Bounded Contexts. Communicate only via `UUID` and `contracts/`.
2. **Data Owner (Who writes?):** Who *creates* and *modifies* it?
   - Owner = the module that writes. **Reading does not confer ownership.**
3. **Invariants & Transactions:** Which data must remain consistent **together and atomically**?
   - They belong in one Aggregate and one module. Cross-module invariant -> Eventual Consistency (`async-outbox`).
4. **Lifecycle & Rate of Change:** Does it change at a different pace or for a different business reason?
   - Yes -> signal for separation (not sufficient alone; must be checked alongside data ownership).

---

## 2. Screaming & Vertical Slice Edge Cases — Preventing Technical Modules

> **Key Warning:** The biggest mistake architecture agents make is drifting toward technical modules instead of business modules. Screaming Architecture is fundamentally opposed to technical modules.

### Common Traps (Technical Module Traps) & Correct Decisions

| Tempting Name (Technical Trap) | When Is It **Wrong**? | When Is It **Right**? | Correct Business Alternative |
| :--- | :--- | :--- | :--- |
| **`Auth` / `Security` / `IAM`** | A giant module for all users, roles, organizations, and partner tokens | Only when internal identity/access is an independent capability with its own tables | `AccessControl` (human access/roles only); external partner trust validation -> inside the `Edge` module |
| **`Notification` / `Messaging`** | Just an SMTP/SMS wrapper with no business rules and no tables | When it has notification history, templates, user preferences, or Retry/Escalation policies | If just simple sending -> technical `Infrastructure`; if a real capability -> `CustomerNotifications` |
| **`Reporting` / `Analytics` / `Dashboard`** | If it is merely a few report pages over other modules' tables (without an independent Read Model) | When it maintains a dedicated Read Model via `async-outbox` or independent monitoring/Audit | Small reports -> `read` Slice inside the owning module; heavy analytics -> ClickHouse in infrastructure layer; independent operational monitoring -> domain-named module |
| **`Logging` / `Audit`** | Technical application logging (Serilog/OTel) is never a business module | Only a business/security audit ledger that auditors report against | Technical logging -> `host/` (Observability); business audit -> inside owning module or an event-driven monitoring module |
| **`FileStorage` / `Documents`** | Merely uploading files to disk/S3 with no domain concept | When document lifecycle (approval/expiration/signature/versioning) is an independent capability | Simple upload -> infrastructure client; document management -> `CaseDocuments` / `DocumentVerification` |
| **`Scheduler` / `Jobs` / `Background`** | Creating a module just because a job is scheduled | Never a business module! | Technical scheduler lives in `worker` and calls a Slice of the owning business module |
| **`WorkflowEngine` / `StateManager`** | Building a generic module to manage the state of all entities | Never in this architecture! | Every flow-driven entity has **its own State Machine** inside the owning module's `domain/` |
| **`Integration` / `ExternalServices`** | Mixing all external clients without separating contracts | Only a disciplined **Edge module** on `edge_api` for frozen inbound contracts | Domain-named Edge module (e.g., `PartnerGateway`) + outbound adapters in `outboundIntegrations` of the owning module |

### 8 Edge Case Rules for Module vs. Slice Boundaries

1. **Independent Module or Slice?** If the new capability has no independent table and only reads or changes the state/data of an existing module -> it is a **Slice inside that owning module**, not a separate module.
2. **Permitted Data-Less Module Exception:** Only when an independent capability exists without data ownership (such as an `Edge` module, an aggregated read view, or public verification) and operates solely through `contracts/` -> permitted with a clear `dataLessJustification`.
3. **Prohibition of Persistent State and `Idempotency` in `Data-Less` Modules:** A database-less module (such as an `Edge` module) never owns persistent storage of duplicate-prevention keys (`IdempotencyKey`). The edge module only extracts and forwards the key; checking and persisting it happens inside the `dataOwning` owning module's database transaction.
4. **Edge Security Rejection Logging Path (Cycle-Free):** Whenever an `isEdge: true` module exists, specify from round one how requests rejected **at the edge itself** (invalid certificate/signature/timestamp before reaching the domain) are recorded in the security audit ledger (respecting cycle-free topological layers — e.g., the Edge module at a higher layer consumes an audit-recording contract), and keep the raw security audit table/access (`Admin Only`) separate from operational views.
5. **Background-Only Slices (`workerOnly: true`):** Operations executed exclusively by `worker` (Outbox/Callback dispatch, scheduled jobs, Timeout checks) are defined with `type: command` and tagged `workerOnly: true` so the coding agent does not expose them as public HTTP endpoints on the `Api` host.
6. **Slice Independence in VSA:** Directly calling one Slice from inside another Slice in the same module is **prohibited**. Place shared logic or transitions on a domain method of the Aggregate (or `domain/Services/`) so both Slices call it.
7. **Read Model vs. Write Model Boundary:** Never perform cross-schema `JOIN`s. Either use a `Read Contract` (sync `query`), or build an independent `ReadModel` via `event` (`async-outbox`) (or use `ClickHouse` under heavy analytical load).
8. **Cohesion vs. Premature Splitting:** When in doubt between "one cohesive module" and "two small coupled modules", in a Modular Monolith **one cohesive module** is safer.

---

## 3. Recording Explicit Module Boundaries (`boundaries`)

Every `Confirmed` module in `architecture.model.yaml` must have these 4 fields: `owns`, `excludes`, `invariants`, `allowedCallers`.

```yaml
boundaries:
  owns:
    - "Placing, tracking, and managing the order request lifecycle"
    - "Maintaining the orders table and order events Outbox"
  excludes:
    - "Managing inventory or base prices of catalog items (owned by Catalog)"
    - "Translating versioned external partner contracts (owned by PartnerGateway)"
  invariants:
    - "An order cannot be placed without a valid catalog item"
    - "An order cannot change state after Shipped or Cancelled"
  allowedCallers:
    - "api (portal users)"
    - "PartnerGateway (via OrderCommands)"
```

---

## 4. Subdomain Classification (Anti-Over-Engineering)

| Subdomain | Definition | Design Approach |
| :--- | :--- | :--- |
| `core` | Heart of the business and primary product differentiator | Deep design, rigorous State Machine, strict invariants |
| `supporting` | Specific to this business and necessary, but not the core differentiator | Simple, clear, and without extra complexity |
| `generic` | Repetitive and standard problem (edge gateway, basic access, monitoring) | Minimal custom design; rely on standard patterns/tools |

---

## 5. Context Map & Inbound/Outbound Integrations

- **`consumer` (higher layer)** and **`producer` (lower layer):**
  - Code dependency (`ProjectReference`) always flows from `consumer` to `producer.Contracts` (acyclic).
  - For `command` and `query`: call direction = `consumer` -> `producer`.
  - For `event`: event publication direction is reversed = `producer` -> `consumer` with `delivery: async-outbox`.
- **`pattern`:** `OHS-PL` · `Customer-Supplier` · `ACL` · `Conformist`.
- **Inbound Integration (`isEdge: true` on `edge_api`):** The Edge module accepts frozen external inputs, checks partner trust (`security.partnerTrust`), and after ACL translation calls the `I{Module}Api` contract. Domain modules called synchronously (`sync`) are listed in `inProcessModules` of the `edge_api` host.
- **Outbound Integration (`outboundIntegrations`):** If a domain module makes outbound calls to an external system (such as calling a partner/carrier/external gateway API), declare it in that module's `outboundIntegrations` field so thin adapters live in `infrastructure/clients/` and `infrastructure/options/` of that module.

---

## 6. Determining Slices (Resolving `edge` vs. `command` Ambiguity)

| Question | Slice Type | Allowed Location | Directories |
| :--- | :---: | :--- | :--- |
| Mutates state or data and has a direct endpoint (either on `Api` or on an `isEdge: true` module in `edge_api`)? | `command` | Domain module **or** `isEdge: true` module | `delivery/`, `workflow/`, `business_actions/`, `domain/value_objects/` |
| Read-only, with no side effects and no state transitions? | `read` | Domain module or `isEdge: true` module | `delivery/` |
| Is it a **domain module** operation called **only** via `contracts/` by an `isEdge: true` module (with no HTTP endpoint of its own)? | `edge` | **Domain module only** with `exposesContracts: true` | `workflow/`, `business_actions/`, `domain/value_objects/` |

- **Slice Name:** Domain verb + object (`SubmitOrder`, not `CreateOrder`).
- **Layer Calculation:** Module with no dependencies -> Layer 1; others = 1 + max layer of the `producer`s they depend on.

---

## 7. Architecture Smells (Signs of Wrong Boundaries)
- Module purpose cannot be stated without "and" <- two separate responsibilities
- Module with one Slice and no tables <- should be a Slice of another module
- Need for bidirectional dependency <- make one direction `event` (`async-outbox`) or redesign the boundary
- Host calls two modules sequentially for one task <- a missing unowned Slice
- A Slice calls another Slice in the same module <- move shared logic to the Aggregate
- Module named after a UI page/menu/org team <- boundary came from UI or org chart, not the domain
- Vague names (`Common`, `Management`, `Core`, `General`, `Base`, `Helper`, `Manager`) <- prohibited
