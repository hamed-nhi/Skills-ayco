# State Machine Design Guide (AI-Friendly Pure Domain State Machine)

> **Why Is This Guide Mandatory?**
> The organization's projects are flow-driven (Flow & State), and the refactor team's initial template lacked an explicit State Machine pattern.
> Without a State Machine, conditional `if/else` logic scatters across Orchestrators and causes invalid-state bugs.
> This pattern is both **testable and remains independent of the web framework and ORM**.

---

## 1. Which Entities Need a State Machine?

| Entity Condition | State Machine Needed? | Rationale |
| :--- | :---: | :--- |
| Entity with **≥ 3 states** and rule-governed transitions (e.g., case, order, inquiry, transaction, ticket) | **Yes (Mandatory)** | Prevent illegal transitions, dead-end states, and scattered conditionals |
| Entity with **2 simple states** and no complex transition rules (e.g., `IsActive` active/inactive) | No | Avoid over-engineering; a simple invariant in the Aggregate suffices |
| Append-only log/audit table (`AuditLedger` / technical `Outbox`) | No (unless the Outbox has a special business lifecycle) | Technical Outbox status is managed in `SharedKernel` |

---

## 2. Architecture-Level State Machine Design Rules (`architecture.model.yaml`)

Every flow-driven entity gets an entry in the `stateMachines:` section of `architecture.model.yaml`, and `docs/architecture/state-machines.md` is authored from it (without creating a duplicate `state-diagrams.md`):

1. **Strict Single Ownership (`ownerModule`):** Only **one data-owning module** owns the entity and its state machine. No other module may directly mutate `State` (only via a `Command` on the owning module's `contracts/`).
2. **Clear Naming (English `PascalCase`):**
   - **States (`states`):** Adjective or stable condition (`Draft`, `Submitted`, `UnderReview`, `Approved`, `Rejected`, `Cancelled`, `Expired`). Never a verb.
   - **Triggers (`trigger`):** Domain verb (`Submit`, `Approve`, `Reject`, `Cancel`, `Expire`).
3. **Initial State and Terminal States (`initialState`, `terminalStates`):**
   - Exactly one `initialState` that is a member of `states`.
   - At least one `terminalStates` (states with zero outgoing transitions).
4. **Complete Transition Matrix (`transitions`):** Each transition includes: `from`, `to`, `trigger`, `slice` (non-`read` in the same owning module), `guards`, `emits`, `errorCode`.
5. **Graph Health (Automatically Verified by `validate_model.py`):**
   - All states must be reachable from `initialState`.
   - No non-terminal state may lack outgoing transitions (dead-end).
   - No terminal state may have outgoing transitions.
   - No `(from, trigger)` pair may be duplicated without distinct Guards.
6. **Mandatory Separation of Domain Lifecycle from Durable Outbound Delivery Lifecycle:**
   - Never mix an entity's business status with the network delivery status of an outbound message or Callback to external systems (Retry / Backoff / `NetworkBlocked` / `DeadLetter`) in a single State Machine.
   - Any durable delivery/Callback queue with ≥ 3 states must have **an independent State Machine** from round one (with a `NetworkBlocked -> Resume` path and a controlled `DeadLetter` / replay policy).
7. **4-Case Boundary Transition Checklist (Before Commit and Judge Round 1):**
   1. **Ingress/Validation Failure:** Does the initial state have a validation failure or initial invocation failure path (`Initial -> ValidationFailed / Failed`)?
   2. **Late Response/Callback:** If an external response arrives after `Timeout` or `Failed`, is a recovery transition defined with an **explicit Guard** (e.g., verifying existence of an issued link/attempt)?
   3. **Transient Error vs. Network Block:** Is transient retry (`RetryScheduled`) separated from firewall/whitelist blocking (`NetworkBlocked`) so the Worker does not retry pointlessly?
   4. **Exit from External Wait:** Does every "awaiting external confirmation" state have an explicit exit path (Timeout / Exhausted) so the entity never gets stuck there?
8. **Coverage of Error Paths, Idempotency, and Out-of-Order Messages:**
   - *Duplicate Message (Idempotency):* Must not trigger another transition (persistent check inside the owning module's DB transaction, not in a `Data-Less` module).
   - *Out-of-Order Message:* Must not roll back a terminal state.
   - *Timeout / Transient External System Error:* Must have a defined exit path (Retry/Pending).
   - *Cancellation, Return for Correction, or Expiration:* If present in the domain, define a transition and owning Slice (e.g., `workerOnly: true`).

---

## 3. Mapping to Python

| Concept | Location | Contract |
| --- | --- | --- |
| State and Trigger | `domain/value_objects/order_state.py` | `Enum` with domain names |
| Transition Table and Guards | `domain/aggregates/order.py` | Explicit mapping of (state, trigger) pair to target state and precondition checks |
| Invalid Transition | `domain/value_objects/transition_error.py` | Typed result or domain exception, translated to HTTP response in the delivery layer |
| Domain Event | `domain/events.py` | Typed event recorded alongside the state change in the application layer |

In unit tests, verify allowed and disallowed transitions and ensure state does not change after rejection. Persistence, outbox publishing, and retry processing happen outside the domain.

## 4. Prohibited Anti-Patterns

- ❌ Scattering `if (entity.State == ...)` inside `delivery/` or `workflow/Orchestrator` instead of the Aggregate
- ❌ **Directly calling another Slice in the same module to perform a state transition** (in VSA each Slice is independent; call the Aggregate's domain method)
- ❌ Putting `public set` on the entity's `State` field
- ❌ Putting an entity's state Enum in `SharedKernel`
- ❌ Throwing `InvalidOperationException` instead of returning a `Result` with a typed error code
- ❌ Leaving a `Pending` or `Failed` state without an exit path (Dead-end) or without defining a terminal state
- ❌ Linking a State Machine transition to a `read` Slice
