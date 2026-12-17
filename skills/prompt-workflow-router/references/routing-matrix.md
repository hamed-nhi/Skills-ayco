# Routing Matrix

Select the route that matches the user's primary intent. Execute steps sequentially, loading one skill at a time.

| Route | User Intent | Ordered Skill Sequence | Notes |
| --- | --- | --- | --- |
| **1. Prompt Pair or Version Audit** | Compare Generator vs. Evaluator prompts, or audit `v1.0` -> `v1.1` changes for regressions and domain safety | 1. `prompt-contract-auditor` | Optional runtime escalation only if static audit flags an empirical ambiguity: `eval-llm-judge` -> `promptfoo-evaluation`. |
| **2. Create or Harden a Skill** | Build a new `SKILL.md` from scratch, refine triggers, or stress-test an existing skill | 1. `skill-creator`<br>2. `writing-skills` | Use `skill-creator` for structure & trigger optimization; load `writing-skills` afterward only for TDD/pressure hardening. Optional CI check: `promptfoo-evaluation`. |
| **3. Optimize a Single Prompt** | Improve a weak or inconsistent prompt with baseline metrics | 1. `senior-prompt-engineer`<br>2. `eval-rubric` + `uig` | Establish a baseline and input grid before editing; change one variable at a time. |
| **4. Production Eval & Judge Pipeline** | Design deterministic + LLM judges, align judge with human labels, and wire CI regression gates | 1. `eval-code`<br>2. `eval-llm-judge`<br>3. `llm-align`<br>4. `promptfoo-evaluation` | Deterministic code checks first; single-criterion PASS/FAIL LLM judges second; human alignment (`TPR`/`TNR`) third; Promptfoo config last. |
| **5. Discover & Vet New Skills** | Search ecosystem directories for new skills, rules, or MCP servers | 1. `agent-skill-scout` | Read-only discovery and source inspection; never installs without user approval. |

## Overlap Prevention Rules

- Never load `skill-creator` and `writing-skills` together in the same step.
- Never install or load duplicate `promptfoo` skills; standardize on `promptfoo-evaluation`.
- If the user's request spans two routes (e.g., audit a prompt pair, then build a Promptfoo suite), finish Route 1 completely, present the surgical diff, and confirm before starting Route 4.
