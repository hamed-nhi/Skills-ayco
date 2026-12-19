# Entity Ownership & Database Isolation

> **Source of Truth:** `docs/architecture/architecture.model.yaml`
> **Non-Negotiable Rules:**
> - Every entity and every table has exactly one owning module (single writer). No other module has the right to `WRITE` or `JOIN` directly against its table.
> - Referencing another module's entity in code is done only via raw `UUID`, and reading its data is done only through the owning module's `contracts/`.
> - Every data-owning module has a dedicated schema named after the module. Record ORM mapping and migration ownership according to the profile: FastAPI uses Alembic revisions with dependency ordering, and Django uses app migrations with cross-app dependencies.
> - Running migrations during API startup is prohibited and is performed solely by `migrator` in topological layer order.

---

## 1. Unique Entity & Table Ownership Matrix

| Owning Module | Schema | Table Name (`snake_case`) | Domain Entity (Python) | Kind | Status | Description / Key Invariant | Source |
| :--- | :--- | :--- | :--- | :--- | :---: | :--- | :--- |
| `Catalog` | `catalog` | `catalog_items` | `CatalogItem` | `AggregateRoot` | `Confirmed` | `{Unique code}` | `{Brief#2}` |
| `Orders` | `orders` | `orders` | `Order` | `AggregateRoot` | `Confirmed` | `{Valid item reference + State Machine}` | `{Brief#3}` |
| `Orders` | `orders` | `outbox_messages` | `OrdersOutboxMessage` | `Outbox` | `Confirmed` | `{Atomic event queue}` | `{ADR-0001}` |

---

## 2. Mandatory Migration Order & Schema Mapping

| Topological Order (Layer) | Module | Schema (`snake_case`) | `ORM Mapping` | PostgreSQL Connection Schema | Owned Tables |
| ---: | :--- | :--- | :--- | :--- | :--- |
| 1 | `Catalog` | `catalog` | `Catalog ORM mapping` | `catalog schema` | `catalog_items` |
| 2 | `Orders` | `orders` | `Orders ORM mapping` | `orders schema` | `orders`, `outbox_messages` |

---

## 3. Cross-Schema Foreign Keys

> - FK direction is only from higher layer to lower layer.
> - Cross-module `ON DELETE CASCADE` is prohibited; always `RESTRICT`.
> - The presence of a physical FK does not authorize `JOIN` or `WRITE` in code.

| From Table (Column) | To Table (Column) | Source -> Target Layer | Delete Behavior | Rationale |
| :--- | :--- | :---: | :---: | :--- |
| `orders.orders` (`catalog_item_id`) | `catalog.catalog_items` (`id`) | 2 -> 1 | `RESTRICT` | `{Ensure referential integrity}` |

---

## 4. Intentional Data-Less Modules

| Module | Justification for No Schema | Data Source (Read Contracts / Commands / Events) |
| :--- | :--- | :--- |
| `PartnerGateway` | `{Edge module; holds no domain data}` | `CatalogQueries`, `OrderCommands` |
