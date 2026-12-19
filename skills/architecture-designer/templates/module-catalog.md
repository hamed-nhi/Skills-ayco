# Module Catalog & Dependency Map (Screaming Architecture)

> **Source of Truth:** `docs/architecture/architecture.model.yaml`
> This document is the official reference for business module names, explicit boundaries (`owns`/`excludes`/`invariants`), subdomains, topological layering, Slice summaries, and the dependency map.
> **Architecture Tests:** The layers and allowed dependencies in this file serve as the basis for Python package import-boundary tests.

---

## 1. Topological Layering & Module List

| Layer | Module | Display Name | Status | `Subdomain` | Data-Owning (`schema`) | `contracts/` | Hosts | Single-Sentence Responsibility (SRP) |
| ---: | :--- | :--- | :--- | :---: | :--- | :---: | :--- | :--- |
| 1 | `Catalog` | Item Catalog | `Confirmed` | `supporting` | Yes (`catalog`) | Yes (`CatalogQueries`) | `Api`, `edge_api (in-process)` | Define, maintain, and provide catalog items |
| 2 | `Orders` | Orders | `Confirmed` | `core` | Yes (`orders`) | Yes (`OrderCommands`) | `Api`, `Worker`, `edge_api (in-process)` | Place and manage order lifecycles for users and partners |
| 3 | `PartnerGateway` | Partner Gateway | `Confirmed` | `generic` | No (Data-less) | No | `edge_api` | Translate versioned external partner contracts into internal system contracts |

> **Macro-Foundation Rule:** All core product modules must reach `Confirmed` status during initial design (Incremental design is prohibited).

---

## 2. Explicit Module Boundaries

| Module | `Owns` | Explicitly `Excludes` | Integrity `Invariants` | `Allowed Callers` |
| :--- | :--- | :--- | :--- | :--- |
| `Catalog` | `{Registering and maintaining catalog items}` | `{Order placement or external partner contracts}` | `{Item code is unique}` | `{Api, Orders, PartnerGateway}` |
| `Orders` | `{Order lifecycle and State Machine}` | `{Editing catalog items; external partner contracts}` | `{Transitions only per OrderLifecycle}` | `{Api, Worker, PartnerGateway}` |
| `PartnerGateway` | `{Translating versioned partner contracts (ACL) and verifying partner trust}` | `{Persisting data or business logic}` | `{No leaking external contracts or credentials}` | `{edge_api}` |

---

## 3. Slice Summary per Module

> The full table, directories, actors, and traceability for each Slice are **auto-generated** via `--render` in `features/{Module}.md`.

- **`Catalog`** ([features/Catalog.md](features/Catalog.md)): `RegisterCatalogItem` (`command`), `GetCatalogItem` (`read`)
- **`Orders`** ([features/Orders.md](features/Orders.md)): `SubmitOrder` (`command`), `SubmitPartnerOrder` (`edge`), `StartOrderProcessing` (`command`), `ShipOrder` (`command`), `CancelOrder` (`command`)
- **`PartnerGateway`** ([features/PartnerGateway.md](features/PartnerGateway.md)): `ReceivePartnerCatalogLookup` (`command`), `ReceivePartnerOrderSubmission` (`command`)

---

## 4. Acyclic Inter-Module Dependency Map

> Code dependency direction (`ProjectReference`) is **always** from `Consumer` (higher layer) to `Producer` (lower layer).
> For `event`, runtime event publication flows in reverse (`Producer` -> `Consumer` via `async-outbox`).

```mermaid
flowchart BT
    Catalog["Catalog (L1 · supporting)"]
    Orders["Orders (L2 · core)"]
    PartnerGateway["PartnerGateway (L3 · generic)"]
    Orders -->|query [sync, OHS-PL]: CatalogQueries.get_item_by_id| Catalog
    PartnerGateway -->|query [sync, ACL]: CatalogQueries.get_item_by_id| Catalog
    PartnerGateway -->|command [sync, ACL]: OrderCommands.submit_partner_order| Orders
    Orders -.->|FK RESTRICT: orders.catalog_item_id| Catalog
```

| Consumer (Layer) | Producer (Layer) | Kind | Delivery | Context Map Pattern | `contracts/` Member | Rationale | Source |
| :--- | :--- | :---: | :---: | :---: | :--- | :--- | :--- |
| `Orders` (2) | `Catalog` (1) | `query` | `sync` | `OHS-PL` | `CatalogQueries.get_item_by_id` | `{Rationale}` | `{Brief#3}` |
| `PartnerGateway` (3) | `Catalog` (1) | `query` | `sync` | `ACL` | `CatalogQueries.get_item_by_id` | `{Rationale}` | `{Discovery#3.2}` |
| `PartnerGateway` (3) | `Orders` (2) | `command` | `sync` | `ACL` | `OrderCommands.submit_partner_order` | `{Rationale}` | `{Discovery#3.2}` |

---

## 5. Modules with `contracts/` (Consumer-Driven)

Only modules that have a consumer as a `Producer` in Section 4's table are permitted to have a `contracts/` directory:

- `Catalog` <- `CatalogQueries` (Consumers: `Orders`, `PartnerGateway`)
- `Orders` <- `OrderCommands` (Consumers: `PartnerGateway`)

All other modules **must not** have a `contracts/` directory (not even an empty one).
