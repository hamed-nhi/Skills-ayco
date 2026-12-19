# Context Map, Security, NFRs, and Glossary

> This unified file holds the macro product view (`C4 L1/L2`), `Context Map`, trust and security boundaries (`security`), quality requirements (`NFR`), and the domain language glossary.
> The structural graph of modules, state machines, and infrastructure is maintained in `docs/architecture/architecture.model.yaml`.
> The full module catalog and dependency map are in `docs/architecture/module-catalog.md`, and table ownership is in `docs/architecture/entity-ownership.md`.

---

## 1. System Context — C4 Level 1

Actors and external systems interacting with this system:

```mermaid
flowchart LR
    ACT1["{Actor Name}<br/>(Actor)"] --> SYS["{SolutionName}<br/>(Core System)"]
    SYS --> EXT1["{External System}<br/>(External System)"]
```

### Actors and External Systems

| Name | Type | Channel / Direction | Protocol & Contract | Frozen Contract? | Responsible Exchange Module (ACL / Outbound) | Source |
| :--- | :---: | :--- | :--- | :---: | :--- | :--- |
| `{Portal User}` | Actor | Web Portal (inbound) | HTTPS / JSON | — | `{Api Host}` | `{Brief#2}` |
| `{Partner System}` | External System | bidirectional | HTTPS / JSON (Versioned) | Yes | `{PartnerGateway}` | `{Discovery#3}` |

---

## 2. Container View — C4 Level 2 (Containers / Hosts)

> Details of the proposed infrastructure layout are in `docs/architecture/deployment-infrastructure.md`.

```mermaid
flowchart TB
    subgraph Hosts["Hosts (Composition Roots)"]
        API["api<br/>(Primary API)"]
        EDGE["edge_api<br/>(External Edge)"]
        WRK["worker<br/>(Outbox & Jobs)"]
        MIG["migrator<br/>(Topological Migrator)"]
    end
    DB[("PostgreSQL<br/>(Schema-per-Module)")]
    API --> DB
    EDGE --> DB
    WRK --> DB
    MIG --> DB
```

| Host | Kind | Role | Entry Modules (`modules`) | In-Process Modules (`inProcessModules`) |
| :--- | :--- | :--- | :--- | :--- |
| `api` | `api` | `{Primary host for user portal}` | `{Catalog, Orders}` | `—` |
| `edge_api` | `edge` | `{Edge host for external partners}` | `{PartnerGateway}` | `{Catalog, Orders}` |
| `worker` | `worker` | `{Outbox dispatch and background jobs}` | `{Orders}` | `—` |
| `migrator` | `migrator` | `{Sequential migration execution}` | `{Catalog, Orders}` | `—` |

---

## 3. Bounded Contexts and Context Map

### Subdomain Classification

| Module (Bounded Context) | Subdomain (`core` / `supporting` / `generic`) | Rationale | Design Depth |
| :--- | :---: | :--- | :--- |
| `{Orders}` | `core` | `{Heart of the business and key differentiator}` | Deep (full State Machine and invariants) |
| `{Catalog}` | `supporting` | `{Supports the core; custom but simple}` | Simple and clear |
| `{PartnerGateway}` | `generic` | `{External contract translation / repetitive}` | Minimal complexity; rely on standard patterns |

### Inter-Module Communication Patterns (Context Map)

> - Code dependency (`ProjectReference`) **always** flows from higher layer (`consumer`) to lower layer (`producer`).
> - For `command`/`query`, execution direction = `consumer` -> `producer`.
> - For `event`, event flow direction = `producer` (publisher) -> `consumer` (subscriber), with `delivery: async-outbox`.

| Consumer (Higher Layer) | Producer / Upstream (Lower Layer) | Kind | Delivery | DDD Pattern | Translation Responsibility (Translation / ACL) | Failure / Dead-letter |
| :--- | :--- | :---: | :---: | :---: | :--- | :--- |
| `{Orders}` | `{Catalog}` | `query` | `sync` | `OHS-PL` | `Orders consumes the DTO and retains only UUID/required values` | Typed error to caller |
| `{PartnerGateway}` | `{Catalog}` | `query` | `sync` | `ACL` | `PartnerGateway translates the partner's frozen contract to CatalogQueries` | Error in partner's frozen format |

---

## 4. Trust Boundaries, Security, and Audit (`security` — Gate `G7-SEC`)

| Security Axis | Owner (Module / Host) | Macro Policy | Source |
| :--- | :--- | :--- | :--- |
| **Human Access & Login (`humanAccess`)** | `api` | `{Enterprise authentication + RBAC; reject requests without valid role}` | `{Discovery#5}` |
| **External Partner Trust Boundary (`partnerTrust`)** | `{PartnerGateway / edge_api}` | `{Validate partner certificate/signature and message freshness before entering domain; reject and log reason}` | `{Discovery#3.2}` |
| **Security Audit (`audit`)** | `api` | `{Separate raw security events from operational views; restrict access to authorized admin}` | `{Discovery#5}` |

---

## 5. Quality Requirements (NFRs), Constraints, and Sensitive Data

| Topic / Quality Attribute | Description & Macro Goal | Architectural Impact | Source |
| :--- | :--- | :--- | :--- |
| **Deployment Constraint** | `{e.g., air-gapped environment, Python, PostgreSQL}` | `{Offline release and migration via migration job}` | `{Discovery#5}` |
| **Performance** | `{Approximate response time or throughput target}` | `{Read Contract without write locks; ClickHouse/Read Replica proposal if needed}` | `{Brief#5}` |
| **Reliability** | `{Zero event loss during network outages}` | `{Transactional Outbox in source module's schema}` | `{ADR-0001}` |
| **Sensitive Data & Security** | `{Personal/financial/credential data}` | `{No exposure in logs or public errors; owner: ...}` | `{Discovery#6}` |

---

## 6. Domain Language Glossary (Ubiquitous Language)

> The English name locked in this table for module, entity, Slice, State, and table names is fixed across the entire project.

| Domain Term | English Name (PascalCase) | Owning Module | Short Definition | Source |
| :--- | :--- | :--- | :--- | :--- |
| `{Catalog Item}` | `CatalogItem` | `Catalog` | `{Product or service offered in the catalog}` | `{Brief#1}` |
| `{Order}` | `Order` | `Orders` | `{Submitted request for an item}` | `{Brief#3}` |

### Homonyms (if any)

| Term | Meaning in First Context (`EnglishName`) | Meaning in Second Context (`EnglishName`) |
| :--- | :--- | :--- |
| `{e.g., Request}` | `{...}` | `{...}` |
