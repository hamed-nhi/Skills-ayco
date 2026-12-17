# prompt-workflow-router

A lightweight, progressive-disclosure router that directs prompt auditing, prompt optimization, skill authoring, LLM evaluation, and skill discovery requests to the right specialized skill—one step at a time.

## Supported Routes

1. **Prompt Pair / Version Audit:** `prompt-contract-auditor`
2. **Create / Harden a Skill:** `skill-creator` -> `writing-skills`
3. **Optimize a Single Prompt:** `senior-prompt-engineer` -> `eval-rubric` + `uig`
4. **Production Eval & Judge Pipeline:** `eval-code` -> `eval-llm-judge` -> `llm-align` -> `promptfoo-evaluation`
5. **Discover & Vet New Skills:** `agent-skill-scout`

## Install

Copy `skills/prompt-workflow-router/` into your agent skills directory (e.g., `.agents/skills/prompt-workflow-router/` or `~/.codex/skills/prompt-workflow-router/`).
