---
name: prompt-workflow-router
description: Lightweight orchestrator that routes prompt engineering, prompt auditing, skill creation, and LLM evaluation requests to the right specialized skill in sequence with progressive disclosure and approval-gated installation.
---

# Prompt Workflow Router

Act as a thin, disciplined router—not a monolithic executor. Route each request to the single best skill for the current step.

## Execution Rules

1. **Classify & Route:** Identify the user's goal and select the matching route from [routing-matrix.md](references/routing-matrix.md).
2. **Single-Skill-Per-Step (Progressive Disclosure):** Load and follow only the skill required for the active step. Never load multiple overlapping skills into context at the same time.
3. **Check Local Availability First:** Before invoking a skill, verify it exists in `.agents/skills/<name>/SKILL.md`, `skills/<name>/SKILL.md`, or the user's global skills directory.
4. **Approval-Gated Installation:** If a required external skill is missing locally, **never** auto-install or auto-execute third-party code. Follow [install-governance.md](references/install-governance.md): state the source repo, reason, overlap check, and install command, then wait for explicit user approval.
5. **Clean Pipeline Handoff:** For multi-step routes, summarize only the essential output of Step N before loading Step N+1. If a required runtime step cannot run (e.g., missing API keys or uninstalled runner), state clearly that the output is static-only and stop rather than simulating execution.
