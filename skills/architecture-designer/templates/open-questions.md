# Open Questions & Assumptions Log

> **Role of This File:** Track open questions (including items awaiting DevOps approval and external contract details) and explicit project assumptions.
> **Macro-Foundation Principle (No Incremental):** `Blocking` questions related to module boundaries, data ownership, and dependency direction must be closed **before Commit** either with an explicit user answer or an operator-accepted assumption (`A-XXX`). Modules with open `Blocking` questions in `blockingQuestions` cannot be marked `Confirmed`.

---

## 1. Open Questions — Important 🟠 & DevOps / Infrastructure / External Contract Coordination

| ID | Priority | Topic | Question | Provisional Assumption (if any) | Affected Area | Source |
| :--- | :---: | :--- | :--- | :--- | :--- | :--- |
| `Q-001` | `Important` | `{Infrastructure / DevOps}` | `{Is deployment single-server or multi-server, and what is the Postgres mode?}` | `A-001` | `{Infrastructure}` | `{Discovery#5}` |
| `Q-002` | `Important` | `{Infrastructure / Outside Inventory}` | `{Is the proposed service outside the current Inventory approved and supportable?}` | `—` | `{NeedsOperatorApproval}` | `{Discovery#5}` |

---

## 2. Active Assumptions

> **Rule:** No assumption is applied without informing the user. `Proposed` assumptions must be confirmed or rejected by the architecture operator before final lock-in.

| ID | Status | Assumption Text | Rationale | Risk if Wrong | Related Question | Affected Area | Confirmed By |
| :--- | :---: | :--- | :--- | :--- | :---: | :--- | :--- |
| `A-001` | `Proposed` | `{Assumption text}` | `{Rationale}` | `{Risk}` | `Q-001` | `{Infrastructure}` | `—` |

---

## 3. Answered Questions (History)

| ID | Topic | Question | Final Answer | Decider | Date |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `Q-000` | `{Module Boundary / Ownership}` | `{Question text}` | `{Answer}` | `Architecture Operator` | `YYYY-MM-DD` |
