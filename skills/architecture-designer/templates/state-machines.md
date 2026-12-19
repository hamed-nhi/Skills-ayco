# Domain State Machines

> **Source of Truth:** `docs/architecture/architecture.model.yaml` (`stateMachines` section)
> **Goal:** Define the lifecycle of all flow-driven entities precisely, consistently, and unambiguously; prevent scattered `if/else` logic in `Orchestrator`s; and verify state graph integrity before code generation.
> **Python Pattern:** Implement transitions with an explicit table and Enum in the domain, and restrict state changes to valid transitions.
> (No external libraries and no `throw Exception` for invalid transitions — return a typed `Result`).

---

## 1. Product State Machine Inventory

| State Machine Name | Owning Module | Entity / Aggregate | Initial State | `Terminal` States | States / Transitions Count | Source |
| :--- | :--- | :--- | :---: | :--- | :---: | :--- |
| `OrderLifecycle` | `Orders` | `Order` | `Draft` | `Shipped`, `Cancelled` | 5 / 7 | `{Brief#3, PITCH-001}` |

---

## 2. State Machine Details

> To generate the diagram and transition table directly from the model, you can run `python scripts/validate_model.py architecture.model.yaml --state-machines`.

### OrderLifecycle

Owner `Orders`, Entity `Order`, Initial `Draft`, Terminal `Shipped` and `Cancelled`.

```mermaid
stateDiagram-v2
    direction LR
    [*] --> Draft
    Draft --> Submitted: Submit
    Draft --> Submitted: Submit From Partner
    Draft --> Cancelled: Cancel
    Submitted --> Processing: Start Processing
    Submitted --> Cancelled: Cancel
    Processing --> Shipped: Ship
    Processing --> Cancelled: Cancel
    Shipped --> [*]
    Cancelled --> [*]
```

#### Allowed Transition Matrix

| `From` State | `Trigger` | `To` State | Triggering Slice | Precondition / Guard | Outbound Event (`Emits`) | Invalid Transition Error Code |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `Draft` | `Submit` | `Submitted` | `SubmitOrder` | Catalog item is active and valid | `OrderSubmittedEvent` | `Orders.InvalidStateTransition` |
| `Draft` | `SubmitFromPartner` | `Submitted` | `SubmitPartnerOrder` | Partner request is valid and catalog item is active | `OrderSubmittedEvent` | `Orders.InvalidStateTransition` |
| `Draft` | `Cancel` | `Cancelled` | `CancelOrder` | — | `OrderCancelledEvent` | `Orders.InvalidStateTransition` |
| `Submitted` | `StartProcessing` | `Processing` | `StartOrderProcessing` | — | `OrderProcessingStartedEvent` | `Orders.InvalidStateTransition` |
| `Submitted` | `Cancel` | `Cancelled` | `CancelOrder` | — | `OrderCancelledEvent` | `Orders.InvalidStateTransition` |
| `Processing` | `Ship` | `Shipped` | `ShipOrder` | Shipping details are complete | `OrderShippedEvent` | `Orders.InvalidStateTransition` |
| `Processing` | `Cancel` | `Cancelled` | `CancelOrder` | Not yet handed over to shipping carrier | `OrderCancelledEvent` | `Orders.InvalidStateTransition` |

#### File Mapping for Implementation Agent (`arch.generic.md`)

- `src/orders/domain/aggregates/order.py`
- `src/orders/domain/value_objects/order_state.py`
- `src/orders/domain/events.py`
---

## 3. Error Behavior, Idempotency, and Out-of-Order Message Rules

| Event | Allowed Behavior on State and History |
| :--- | :--- |
| **Duplicate Message** | `{Record reference to history and return latest state; without triggering another transition}` |
| **Out-of-Order Message** | `{Preserve latest valid state and log event for tracking/replay; prohibit rolling back a terminal state}` |
| **Transient Error or External System Timeout** | `{Record cause and schedule retry in durable queue (Outbox/Worker) without losing the accepted message}` |
| **Hard Rejection / Contract Violation** | `{Explicit transition to a state requiring correction or reject request and record typed error without automatic retry}` |
