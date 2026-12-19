# Feasible Infrastructure Selection Guide

> **Inventory-Based Proposal Principle:**
> The architecture agent must analyze the project's scale and data-intensity at a macro level and propose an infrastructure and deployment layout
> to the **Architecture Operator** — **strictly from among the organization's approved tools and services**
> in [infrastructure-inventory.yaml](../profiles/infrastructure-inventory.yaml).

---

## 1. Golden Rule (No Inventing Infrastructure)

1. Before making any proposal, read the active profile's `infrastructure-inventory.yaml` and check its `inventoryStatus`.
2. **Current Organizational Inventory Status:** `approved-complete` (version `0.4.0` — 10 `approved` items, extensible in future versions):
   - `python` (`Python`) — standard backend execution runtime
   - `postgresql` (`PostgreSQL`) — primary and default relational database for new projects (Schema-per-Module)
   - `sql-server` (`SQL Server`) — relational database (only for projects/integrations with an existing SQL Server dependency; PostgreSQL takes priority for new projects)
   - `clickhouse` (`ClickHouse`) — OLAP analytical database (when there is a real need for high-volume log/event analytics)
   - `power-bi` (`Power BI`) — management dashboards and analytical reporting (BI)
   - `redis` (`Redis`) — distributed caching and Rate Limiting
   - `rabbitmq` (`RabbitMQ`) — Message Broker for queues and asynchronous events
   - `silo` (`Silo`) — Object Storage for storing large files and attachments
   - `keycloak` (`Keycloak`) — centralized authentication (SSO / OIDC)
   - `nextjs-typescript` (`Next.js (TypeScript)`) — standard framework for new web frontends
3. **Recording Rule in `architecture.model.yaml`:**
   - `approved` items inside the Inventory -> can be recorded with status `Proposed` or (after operator approval) `Approved`.
   - Any other service outside the Inventory (such as `Read Replica`, `OpenSearch/Seq`, `Reverse Proxy/mTLS`, etc.) -> you **may not** mark it `Approved` or `Proposed`; it must be recorded only with status `NeedsOperatorApproval` **and the mandatory field `questionId: Q-XXX`** so it is ready in `deployment-infrastructure.md` and `open-questions.md` for final decision by the architecture operator and DevOps team.

---

## 2. Lightweight Scale and Deployment Signals (No Heavy Numeric Questionnaires)

Only examine signals obtainable from project inputs (`Discovery` / `Brief`) or clarified with a short question:

| Axis | What to Check in Inputs | Impact on Proposal |
| :--- | :--- | :--- |
| **Data-Intensity / High-Volume Logs** | Does the project have high-volume logs/events or heavy aggregated analytical reporting (OLAP)? | Decision to propose or reject `clickhouse` |
| **Network & Deployment Environment** | Is the environment `air-gapped`, `on-prem`, and single-server or multi-server? | `single-server` vs. `multi-server` and `bundled` vs. `external` |
| **Need for Out-of-Inventory Service** | Is a `Read Replica`, centralized log search engine (`OpenSearch/Seq`), or `Reverse Proxy/mTLS` outside the list needed? | Record `NeedsOperatorApproval` + `questionId: Q-XXX` |

---

## 3. Proposal Matrix from Currently Approved Items

| Service (`inventoryId`) | When to Propose | When **Not** to Propose (Anti-Over-Engineering) |
| :--- | :--- | :--- |
| **`python`** | **Always (baseline of `python-fastapi-modular-vsa` profile)** for running all hosts. | — |
| **`postgresql`** | **Default for new projects (`python-fastapi-modular-vsa`)**: each data-owning module has a dedicated schema. | — |
| **`sql-server`** | Only when the project connects to an existing SQL Server database/system or has an explicit requirement. | In new projects with no SQL Server dependency (`postgresql` takes priority). |
| **`clickhouse`** | When the project is heavily data/event-driven (millions of logs/telemetry, long retention, or fast aggregated analytical reports). | When data volume is low/moderate and there is no real OLAP need; avoid unnecessary operational and sync overhead. |
| **`power-bi`** | When the project needs management/analytical dashboards and enterprise reporting outside the operational panel. | For simple operational reports inside the panel that can be solved with direct module queries. |
| **`redis`** | When distributed caching, cross-instance Rate Limiting, or high-traffic ephemeral data is needed. | In low-traffic single-server deployments where in-memory caching (`IMemoryCache`) is sufficient. |
| **`rabbitmq`** | When event/queue transport between multiple independent services or high-load asynchronous processing is needed. | In typical integrations inside a Modular Monolith where Postgres Outbox + Worker suffices. |
| **`silo`** | When the project has large files, documents, or attachments that should not be stored in the database. | When the project has no significant file/attachment storage. |
| **`keycloak`** | When centralized enterprise authentication (SSO/OIDC) or identity integration across multiple systems is needed. | When the system is just a very small isolated tool with no SSO need (subject to operator judgment). |
| **`nextjs-typescript`** | For new web frontends and modern user panels. | When the project is purely API/Backend or a service without a web UI. |

---

## 4. Deployment Topology & Coordination with DevOps

Two deployment decisions are always recorded in `deployment-infrastructure.md` and the model's `infrastructure` section (or linked to an open question via `topologyQuestionId`/`postgresModeQuestionId`):

1. **Server Topology (`topology`):** `single-server` (unified Docker Compose) vs. `multi-server` (separating application/edge server from database/analytics).
2. **PostgreSQL Management (`postgresMode`):** `bundled` (bundled with deployment package) vs. `external` (managed by DevOps/organization team).

> **Final Rule:** The `deployment-infrastructure.md` output is a **reasoned architectural proposal**; finalizing it always requires approval from the **Architecture Operator** and **DevOps Team**.
