# Deployment & Feasible Infrastructure Proposal

> **Model Source of Truth:** `docs/architecture/architecture.model.yaml` (`infrastructure` and `hosts` sections)
> **Organizational Reference Inventory:** `profiles/infrastructure-inventory.yaml`
> **Role of This Document:** Present a reasoned infrastructure layout proposal tailored to the project's scale and data-intensity, **strictly from approved organizational tools**, for review and final approval by the **Architecture Operator** and **DevOps Team**.

---

## 1. Organizational Infrastructure Inventory Status

- **Reference List Status:** `approved-complete` *(version `0.4.0` — 10 `approved` items)*
- **Currently Approved Items:** `python`, `postgresql`, `sql-server`, `clickhouse`, `power-bi`, `redis`, `rabbitmq`, `silo`, `keycloak`, `nextjs-typescript`.
- **Rule:** Any service outside this list is proposed only with status `NeedsOperatorApproval` and a `questionId` (`Q-XXX`) to be resolved by the architecture operator and DevOps team.

---

## 2. Scale, Deployment, and Topology Summary

| Axis | Status / Estimate | Source / Assumption | Impact on Decision |
| :--- | :--- | :--- | :--- |
| **Data / Event Volume & Analytical Need** | `{Concise summary from input docs — e.g., moderate operational transactions without OLAP need}` | `{Discovery#4}` | `{Single Postgres node suffices / ClickHouse needed}` |
| **Network & Release Constraint** | `{e.g., On-Premise / Air-Gapped}` | `{Discovery#5}` | `{Offline installation package and separate edge_api}` |
| **Proposed Server Topology** | `{single-server | multi-server}` | `{ADR-0002 / Q-XXX}` | `{Run on one server or separate DMZ/DB}` |
| **PostgreSQL Hosting Mode** | `{bundled | external}` | `{ADR-0002 / Q-XXX}` | `{Bundled with Compose or managed by DevOps}` |

---

## 3. Proposed Infrastructure Layout

| Service (`inventoryId`) | Role in This Project | Status | Rationale | Open Question (`questionId`) |
| :--- | :--- | :---: | :--- | :---: |
| `python` | Execution runtime for all hosts | `Approved` | Baseline standard of company profile | `—` |
| `postgresql` | Primary database for modules (Schema-per-Module) | `Approved` | Baseline standard of company profile | `—` |
| `{clickhouse}` | `{Optional: high-volume log/event analytics}` | `{Proposed / Rejected}` | `{Reason}` | `{Q-XXX or —}` |
| `{Out-of-list Service}` | `{e.g., Read Replica / OpenSearch / Reverse Proxy mTLS}` | `NeedsOperatorApproval` | `{Outside current organizational Inventory}` | `{Q-XXX}` |

---

## 4. Deployment Topology

```mermaid
flowchart TB
    subgraph AppNode["Application Server (Python)"]
        API["api"]
        EDGE["edge_api"]
        WRK["worker"]
        MIG["migrator (One-Shot)"]
    end
    subgraph DataNode["Data Layer (External / Bundled)"]
        PG[("PostgreSQL<br/>(Schema-per-Module)")]
    end
    API --> PG
    EDGE --> PG
    WRK --> PG
    MIG --> PG
```

---

## 5. Items Requiring Architecture Operator and DevOps Approval

- [ ] Final approval of topology (`single-server` vs. `multi-server`) and `PostgreSQL` mode (`bundled` vs. `external`)
- [ ] Resolution of `NeedsOperatorApproval` items (if any) in `open-questions.md`
- [ ] Final layout approval by the architecture operator in MR
