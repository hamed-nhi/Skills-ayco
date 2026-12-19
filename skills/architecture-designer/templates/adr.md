# ADR-XXXX: {Short and Clear Decision Title}

- **Status:** `Proposed` | `Accepted` | `Superseded by ADR-YYYY` | `Deprecated`
- **Date:** `YYYY-MM-DD`
- **Deciders:** `{Architecture Operator / TechLead / CTO}`
- **Related Modules:** `{ModuleA, ModuleB}`
- **Triggered By:** `{MACRO-FOUNDATION / Q-XXX / Discovery#...}`

---

## Context

{Short description of the problem, stakeholder concern (ISO 42010), and why we must decide now.}

## Decision Drivers

- {Driver 1 — e.g., data isolation requirement and preventing two modules from writing to the same table}
- {Driver 2 — e.g., need for independent deployment in an air-gapped environment and infrastructure inventory constraints}

## Considered Options

### Option 1: {Option Name — Selected}
- **Pros:** ...
- **Cons:** ...

### Option 2: {Rejected Option Name}
- **Pros:** ...
- **Cons:** ...
- **Reason for Rejection:** ...

### Option 3: {e.g., Do Nothing / Simpler Alternative}
- **Pros:** ...
- **Cons:** ...
- **Reason for Rejection:** ...

## Decision

{Precise, clear, and actionable statement of the decision made.}

## Consequences

- **Positive:** ...
- **Negative / Trade-offs:** ...
- **Risks & Mitigations:** ...
- **Impact on Fitness Functions (`tests/architecture/` / `validate_model.py`):** {Is a new architecture test needed?}
