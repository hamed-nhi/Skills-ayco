# Skills-ayco

A collection of standalone agent skills. Each skill lives in its own directory under `skills/` and can be installed independently.

| Skill | Purpose |
| --- | --- |
| [agent-skill-scout](skills/agent-skill-scout/SKILL.md) | Compare agent skills, rules, and MCP servers using current sources and source inspection. |
| [architecture-designer](skills/architecture-designer/SKILL.md) | Define software architecture, module boundaries, data ownership, and infrastructure before implementation. |
| [design-system-agent](skills/design-system-agent/SKILL.md) | Build and verify an RTL design system and package it for UI/UX handoff. |
| [meeting-report](skills/meeting-report/SKILL.md) | Draft, revise, or verify meeting minutes from notes, transcripts, or accessible recordings. |
| [voice-to-meeting-report](skills/voice-to-meeting-report/SKILL.md) | Turn meeting audio into formal Persian minutes using the bundled right-to-left Word template when requested. |

## Install

Clone this repository and copy the desired skill directory from `skills/` into your Codex skills directory, usually `~/.codex/skills/` or `$CODEX_HOME/skills/` if configured. Open a new chat and invoke the skill by name, for example `$agent-skill-scout`.

Audio transcription requires a suitable tool in the current session. A transcript can also be supplied as input.
