# prompt-contract-auditor

A domain-agnostic prompt auditing skill with two modes:

1. **Mode A (`pair-audit`):** Compares a **Generator** prompt and an **Evaluator / Judge** prompt to detect conflicts, coverage gaps, schema mismatches, and loopholes, then proposes minimal `Before -> After` surgical patches with explicit rationale and cross-domain safety checks.
2. **Mode B (`version-audit`):** Compares prompt `v1.0` and `v1.1` to verify whether changes are genuinely effective and free of regressions, constraint erosion, or ambiguity—issuing `APPROVED` when clean or minimal surgical fixes when needed.

## Install

Copy `skills/prompt-contract-auditor/` into your agent skills directory (e.g., `.agents/skills/prompt-contract-auditor/` or `~/.codex/skills/prompt-contract-auditor/`).

## Example Invocations

- *"Audit this Generator prompt against this Evaluator prompt and give surgical fixes without breaking other domains."*
- *"Compare v1.0 and v1.1 of this system prompt: are the v1.1 improvements effective and regression-free?"*
