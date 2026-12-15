---
name: design-system-agent
description: Design and package a reusable RTL design system from a product brief and product manager discovery. Use for Nasr catalog reuse, design tokens, React patterns, a Next.js gallery, or preparing a design system handoff for UI and UX work.
---

# Design System Agent

1. Read the [design system workflow](docs/design-system-agent-prompt.md) and [usage and acceptance guide](docs/USAGE-AND-ACCEPTANCE.md) before starting.
2. Use the supplied brief and confirmed product decisions. Record missing inputs, decisions, and conflicts. Review the [Nasr catalog](catalog/nasr-catalog.md) before selecting components or authoring patterns.
3. Build the design plan against the [plan schema](schemas/ds-plan.schema.json) and apply the source workflow's review and approval stages. Run the package scripts from this skill directory so their relative paths resolve.
4. Verify the generated gallery and consumer handoff using the acceptance guide. Report the package path and actual verification result. Keep implementation focused on the design system and its reference gallery.
