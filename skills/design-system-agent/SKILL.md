---
name: design-system-agent
description: Design and package a reusable RTL design system from a product brief and product manager discovery. Supports both Nasr CSS Modules + Next.js Gallery (Schema v4) and Tailwind CSS v4 + React/Vite kits with dark-first Warm Charcoal/Terracotta presets and AI/BI UI conventions.
---

# Design System Agent

1. Read the [design system workflow](docs/design-system-agent-prompt.md) and [usage and acceptance guide](docs/USAGE-AND-ACCEPTANCE.md) before starting. For Tailwind CSS v4 React/Vite projects, presets, or AI/BI UI rules, also read [Tailwind v4, presets & AI/BI conventions](docs/TAILWIND-V4-AND-PRESETS.md).
2. Use the supplied brief and confirmed product decisions. Record missing inputs, decisions, and conflicts.
   - **Stack A (Nasr CSS Modules + Next.js):** Review the [Nasr catalog](catalog/nasr-catalog.md) before selecting components or authoring patterns. Optionally apply [Warm Charcoal + Terracotta Nasr overrides](presets/warm-charcoal-terracotta/nasr-overrides.json) for dark/dual themes.
   - **Stack B (Tailwind CSS v4 + React/Vite):** Start from [Tailwind v4 tokens](presets/warm-charcoal-terracotta/tokens.tailwind-v4.css) and [Tailwind v4 UI kit](templates/tailwind-v4-kit/package.json), keeping any showcase route gated behind `import.meta.env.DEV`.
3. For Stack A, build the design plan against the [plan schema](schemas/ds-plan.schema.json) and apply the source workflow's review and approval stages. Run the package scripts from this skill directory so their relative paths resolve.
4. Verify the generated gallery and consumer handoff using the acceptance guide. Report the package path and actual verification result. Keep implementation focused on the design system and its reference gallery.
