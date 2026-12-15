---
name: agent-skill-scout
description: Research, compare, and recommend Agent Skills, agent rules, and MCP servers for a specific workflow. Use for skill discovery, compatibility comparisons, and pre-installation source review.
---

# Agent Skill Scout

1. Establish the use case, project stage, target agent, and constraints from the request. Ask for details only when they materially affect the recommendation.
2. Use the [scout guide](references/scout-guide.md) for directory leads, scoring, and report structure. Confirm current facts from official documentation or upstream source. Treat directory claims as leads and record unavailable evidence explicitly.
3. Compare relevant candidates by workflow fit, maintenance, security, license, compatibility, and documentation. Inspect the instruction file and relevant scripts, dependencies, permissions, and network behavior without running candidate code. Distinguish your findings from third-party audit claims.
4. Recommend the best-supported candidate, explain the tradeoffs, and link directly to the candidate and supporting evidence. Include setup instructions verified for the target tool when useful. If there is no suitable candidate, outline a custom skill for the gap.
5. The guide contains example commands. Discovery and comparison do not authorize installation or execution of a candidate.
