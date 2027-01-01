# Skills-ayco

A collection of standalone agent skills. Each skill lives in its own directory under `skills/` and can be installed independently.

| Skill | Purpose |
| --- | --- |
| [agent-skill-scout](skills/agent-skill-scout/SKILL.md) | Compare agent skills, rules, and MCP servers using current sources and source inspection. |
| [architecture-designer](skills/architecture-designer/SKILL.md) | Define software architecture, module boundaries, data ownership, and infrastructure before implementation. |
| [ayco-simplify](skills/ayco-simplify/SKILL.md) | Visualize requirements, Mermaid, code, git diffs, GitHub PRs, and GitLab MRs as standalone interactive HTML/SVG/WebM diagrams, explainers, and local code analysis with full Persian RTL and offline Mikhak font support. |
| [codebase-onboarding-fa](skills/codebase-onboarding-fa/SKILL.md) | Progressive, architectural Persian (RTL) codebase onboarding for the AI-coding era: Vazirmatn dark-mode HTML lessons focused on architecture, structure, mechanics, component interactions, inputs/outputs, design decisions, and performance (no code minutiae). |
| [design-system-agent](skills/design-system-agent/SKILL.md) | Build and verify an RTL design system and package it for UI/UX handoff. |
| [meeting-report](skills/meeting-report/SKILL.md) | Draft, revise, or verify meeting minutes from notes, transcripts, or accessible recordings. |
| [persian-pro-writer](skills/persian-pro-writer/SKILL.md) | Write, revise, and audit formal or academic Persian while preserving the source document’s structure and evidence. |
| [prompt-contract-auditor](skills/prompt-contract-auditor/SKILL.md) | Audit Generator vs. Evaluator alignment or v1.0 to v1.1 prompt changes with minimal, domain-safe surgical edits. |
| [prompt-workflow-router](skills/prompt-workflow-router/SKILL.md) | Route prompt auditing, optimization, skill authoring, and evaluation tasks to the right skill with progressive disclosure. |
| [voice-to-meeting-report](skills/voice-to-meeting-report/SKILL.md) | Turn meeting audio into formal Persian minutes using the bundled right-to-left Word template when requested. |

## Install

Clone this repository and copy the desired skill directory from `skills/` into your Codex skills directory, usually `~/.codex/skills/` or `$CODEX_HOME/skills/` if configured. Open a new chat and invoke the skill by name, for example `$agent-skill-scout`.

Audio transcription requires a suitable tool in the current session. A transcript can also be supplied as input.
