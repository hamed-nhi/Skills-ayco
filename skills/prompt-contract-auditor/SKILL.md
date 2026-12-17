---
name: prompt-contract-auditor
description: Audit alignment between a Generator prompt and an Evaluator/Judge prompt (Mode A: pair-audit) or evaluate changes between prompt versions v1.0 and v1.1 (Mode B: version-audit) to produce minimal, surgical, domain-safe edits with transparent rationale and impact analysis.
---

# Prompt Contract Auditor

Perform high-precision, generalizable static audits on prompts without rewriting unaffected sections or breaking adjacent domains.

## Mode Selection

1. **Mode A (`pair-audit`)** — When given a **Generator** prompt and an **Evaluator / Judge** prompt to reconcile conflicts, gaps, and misalignments. Read [pair-audit-protocol.md](references/pair-audit-protocol.md) only.
2. **Mode B (`version-audit`)** — When given two versions of the same prompt (`v1.0` and `v1.1`) to verify whether changes are effective, safe, and free of regressions or ambiguities. Read [version-audit-protocol.md](references/version-audit-protocol.md) only.
3. **Output Formatting** — Read [output-templates.md](references/output-templates.md) when formatting the final report.

If the user's input does not clearly indicate Mode A or Mode B, ask one brief clarifying question before auditing.

## Hard Invariants

1. **Domain-Agnostic & Generalizable:** Make no assumptions about the prompt's language, industry, or architecture. Extract domains, `MUST` / `MUST NOT` rules, output contracts, scoring criteria, and fallback rules directly from the supplied text.
2. **Minimal Surgical Diff Only:** Never rewrite an entire prompt or touch working sections. Propose exact `Before -> After` edits targeting only the specific clause causing the issue.
3. **Cross-Domain / Blast-Radius Safety:** For every proposed edit, explicitly check whether adjacent domains, tools, tone, or constraints could be weakened or broken.
4. **Full Transparency:** Every proposed edit must state three things explicitly:
   - **Why:** the exact conflict, gap, or regression it resolves.
   - **Expected Effect:** how model/evaluator behavior changes after the edit.
   - **Domain Safety:** why other domains and invariants remain intact.
5. **Anti-Nitpick Rule (Mode B):** If `v1.1` introduces no real regression, ambiguity, contradiction, or domain damage, issue `APPROVED`, summarize the effective improvements, and propose zero unnecessary edits.
