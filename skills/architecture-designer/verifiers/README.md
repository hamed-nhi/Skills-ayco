# Blind Multi-Subagent Architecture Verifier

> **Why blind verification?**
> The agent that designed an architecture naturally carries confirmation bias toward its own choices.
> This subsystem audits every project output using **3 independent subagents with fresh, isolated contexts**.

---

## 1. Zero-Bias Isolation Protocol

When verifying `<project-slug>`:

1. Run each judge in a **fresh, independent subagent** (for example, `research` with an empty context).
2. **Inputs provided to each judge:**
   - Only the **raw project inputs** (Discovery doc, Product Brief, optional Shape Pitches)
   - Only the **generated output files** under `output/<project-slug>/docs/architecture/`
   - Only the **standard rules** (the selected Python profile under `profiles/` and `references/*`)
   - The judge's own rubric (`verifiers/*-judge.md`)
3. **Inputs strictly withheld from judges:**
   - The designer agent's conversation history
   - Justifications, defenses, or explanations of *why* the designer chose an option
   - Reports from the other judges (all 3 judges evaluate **in parallel and independently**).

---

## 2. The Three Specialized Judges

| Judge | Rubric File | Audit Focus |
| :--- | :--- | :--- |
| **Judge 1 — Macro Requirements, No-Guess & Security** | [requirements-judge.md](requirements-judge.md) | Alignment with Discovery, Product Brief, and Pitches; no incremental splitting (`plannedDependencies`); no unsupported guesses; No-Go compliance; trust/security boundaries (`G7-SEC`). |
| **Judge 2 — Business Boundaries, DDD & State Machines** | [ddd-boundaries-judge.md](ddd-boundaries-judge.md) | No hidden technical modules; proper `edge` slice separation; no direct Slice-to-Slice calls; quality of `owns`/`excludes`/`invariants`; Context Map; complete State Machines. |
| **Judge 3 — Company Template, `--render` & Inventory** | [standards-infra-judge.md](standards-infra-judge.md) | Alignment with `module-catalog.md` and `entity-ownership.md`; passing `validate_model.py --strict` and zero-drift `--render` outputs; strict `infrastructure-inventory.yaml` compliance (`NeedsOperatorApproval` + `questionId`). |

---

## 3. Severity Levels & Consolidated Verdict

| Severity | Definition | Impact on Verdict |
| :--- | :--- | :--- |
| `Critical` | Violation of a non-negotiable rule (incremental splitting / `plannedDependencies`, dependency cycle, technical module, dual table ownership, dead-end/incomplete State Machine, missing `security.partnerTrust` with an Edge module, unapproved out-of-inventory tool marked `Approved`, or missing core capability). | Automatic **`FAIL`** |
| `Major` | Serious boundary ambiguity, missing `excludes` or key guard, direct Slice-to-Slice call, hand-edited drift in `--render` files, or disproportionate infrastructure proposal. | At least **`CONDITIONAL`** |
| `Minor` | Naming polish, clearer phrasing, or an optional supporting ADR. | Recorded; does not block `PASS` |

### Consolidated Verdict Rules
- **`PASS`:** Zero `Critical` and zero `Major` findings across all 3 judges + `validate_model.py --strict` passes.
- **`CONDITIONAL`:** Zero `Critical` findings, at least one `Major` finding — must be fixed before final handoff to the Architecture Operator.
- **`FAIL`:** One or more `Critical` findings in any judge — **handoff blocked**; fix and re-run the failing judge(s) with fresh context.

---

## 4. Consolidated Report & Remediation Loop (Max 2 Rounds)

1. Save all 3 judge reports verbatim in `output/<project-slug>/verification/review-report.md`.
2. **Respect Documented Operator Trade-Offs (ADR Rule):** Before issuing a `Major` finding, judges must read `decisions/ADR-*.md` and `open-questions.md`. An intentional trade-off explicitly approved by the Architecture Operator and documented in an ADR (that does **not** violate a non-negotiable rule such as dependency cycles, dual table ownership, missing State Machine, or unapproved infrastructure) must **not** be flagged as `Major` (at most a `Minor` risk reminder).
3. **Consolidated Fix Batch + Anti-Regression Self-Check:** For each valid `Critical` and `Major` finding, fix everything in one consolidated batch and record either **Accepted & Fixed** (citing the exact change) or **Rejected with Evidence**. Whenever a fix introduces a new entity, table, or transition, immediately ensure its State Machine, Guards, Contracts, Dependencies, and ADRs are updated in the same batch before re-running verification.
4. **Hard Remediation Cap (Max 2 Verification Rounds):** Re-run `validate_model.py --strict --render <out>/docs/architecture` and re-run only the judge(s) that reported `Critical`/`Major` findings with fresh context for **Round 2 (final re-audit)**. Do **not** loop through 3+ blind rounds: if Round 2 yields zero `Critical` findings and only a minor guard polish or an ADR-documented operator trade-off remains, close with documented rationale and passing `--strict --render`. If any `Critical` finding remains after Round 2, escalate directly to the Architecture Operator.
