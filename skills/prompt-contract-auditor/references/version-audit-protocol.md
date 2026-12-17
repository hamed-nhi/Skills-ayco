# Mode B: Version Regression & Impact Audit Protocol (`v1.0` -> `v1.1`)

Use this 5-stage protocol to evaluate whether changes from `v1.0` to `v1.1` are genuinely effective and safe.

## Stage 1: Semantic vs. Cosmetic Diff

Compare `v1.0` and `v1.1` and separate all changes into:
1. **Semantic / Behavioral Changes:** Added, removed, or modified rules, constraints, thresholds, output formats, tool instructions, or examples.
2. **Cosmetic Changes:** Purely editorial rewording or formatting with no behavioral shift.

Ignore cosmetic changes unless they accidentally alter meaning or introduce ambiguity.

## Stage 2: Effectiveness Assessment

For each semantic change in `v1.1`, evaluate:
- **Problem Addressed:** What failure mode or gap in `v1.0` does this change target?
- **Signal vs. Noise:** Does the change give clear, actionable instruction, or does it add redundant verbosity / instruction bloat that dilutes attention?

## Stage 3: 4-Axis Risk & Regression Audit

Test every semantic change in `v1.1` against the full `v1.0` baseline across four risk axes:

| Risk Axis | Audit Question |
| --- | --- |
| **Cross-Domain Regression** | Does a change intended for Domain X degrade, override, or skew behavior in Domain Y? |
| **Constraint Erosion** | Did `v1.1` accidentally drop, soften, or obscure a `MUST` / `MUST NOT` rule that existed in `v1.0`? |
| **New Ambiguity** | Does the new wording allow multiple conflicting interpretations? |
| **Internal Contradiction** | Does the new clause conflict with an untouched clause elsewhere in `v1.1`? |

## Stage 4: Strict Verdict Gate

Issue exactly one of two verdicts:

### Verdict A: `APPROVED`
Use when `v1.1` has **no** Critical/Major regressions, constraint erosions, new ambiguities, or internal contradictions:
1. State `APPROVED` clearly.
2. List the verified improvements and why they are effective and acceptable.
3. **Stop.** Do not invent nitpicks, stylistic rewrites, or unsolicited edits.

### Verdict B: `NEEDS SURGICAL FIX`
Use when one or more real issues are found:
1. Summarize which changes in `v1.1` are good and should be kept.
2. List only the problematic changes with their risk axis and severity (`Critical` / `Major` / `Minor`).
3. Provide minimal `Before -> After` surgical patches on `v1.1`, each with **Why**, **Expected Effect**, and **Domain Safety**.

## Stage 5: Optional Empirical Escalation

Only if static analysis leaves a genuine empirical question (e.g., whether a softened wording still holds on borderline inputs), recommend a small, targeted test set for `promptfoo-evaluation` or `eval-llm-judge`.
