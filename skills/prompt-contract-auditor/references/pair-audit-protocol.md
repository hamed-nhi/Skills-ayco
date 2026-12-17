# Mode A: Generator vs. Evaluator Pair-Audit Protocol

Use this 5-stage protocol to audit a **Generator** prompt against an **Evaluator / Judge** prompt.

## Stage 1: Contract & Domain Extraction

Read both prompts and build a structured inventory before comparing:
1. **Domains & Scopes:** List every distinct domain, task category, or responsibility covered by either prompt.
2. **Mandatory Rules (`MUST` / `MUST NOT`):** Extract hard constraints, prohibitions, and precedence rules.
3. **Output Contract / Schema:** Extract required format, fields, ordering, length limits, and delimiters.
4. **Evaluation / Scoring Criteria:** Extract pass/fail conditions, severity levels, rubrics, and thresholds from the Evaluator.
5. **Edge-Case & Fallback Rules:** Extract how missing data, uncertainty, refusals, or out-of-scope inputs are handled.

## Stage 2: 6-Axis Alignment Matrix

Compare the two inventories across six axes and record every mismatch with exact section/line references:

| Axis | What to Look For |
| --- | --- |
| **Direct Conflict** | Generator instructs X while Evaluator penalizes X or requires not-X. |
| **Unilateral Coverage Gap** | A mandatory rule or domain exists in one prompt and is completely absent in the other. |
| **Output Contract Mismatch** | Evaluator expects a field, tag, or structure that Generator does not produce (or vice versa). |
| **Severity / Threshold Drift** | Generator treats a constraint as optional/soft while Evaluator treats it as a hard fail (or vice versa). |
| **Ambiguity / Loophole** | A term is vague enough that Generator and Evaluator can interpret it differently in edge cases. |
| **Edge-Case & Fallback Drift** | Generator and Evaluator disagree on how to handle uncertainty, abstention, or partial answers. |

## Stage 3: Severity Triage

Classify each finding:
- **Critical:** Guaranteed false pass/fail, direct contradiction, or broken output schema.
- **Major:** Frequent misclassification or inconsistent handling across domains/edge cases.
- **Minor:** Wording drift or clarifying gap unlikely to flip verdicts on common inputs.

## Stage 4: Surgical Patch Design

For each finding (prioritizing Critical and Major):
1. **Choose the Edit Target:** Decide explicitly whether the fix belongs in the **Generator**, the **Evaluator**, or **both**, and explain why that side is the source of truth.
2. **Draft Minimal Diff:** Quote the exact minimal `Before` snippet and provide the exact `After` replacement. Do not rephrase unaffected sentences.

## Stage 5: Cross-Domain / Blast-Radius Safety Check

Before finalizing each patch:
1. Check every other domain and constraint extracted in Stage 1 against the proposed `After` text.
2. Verify the patch does not over-constrain unrelated domains, break existing examples, or introduce a new conflict.
3. Attach **Why**, **Expected Effect**, and **Domain Safety** to every patch.
4. If static analysis reveals an empirical boundary that cannot be settled by reading alone, note it explicitly as a candidate for targeted runtime testing (e.g., via `promptfoo-evaluation` or `eval-llm-judge`).
