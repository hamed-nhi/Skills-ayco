# Tailwind CSS v4 Starter Kit, Presets & Data-Rich AI UI Conventions

This guide extends the `design-system-agent` skill with a **Stack B (Tailwind CSS v4 + React/Vite)** option alongside the default **Stack A (Nasr CSS Modules + Next.js Gallery)**, plus reusable dark-first presets and battle-tested patterns for analytical, BI, and AI-assistant interfaces.

---

## 1. Choosing Between Stack A and Stack B

| Criterion | Stack A: Nasr CSS Modules + Next.js | Stack B: Tailwind CSS v4 + React/Vite |
| --- | --- | --- |
| **Best for** | Enterprise/government portals needing Jalali DatePicker, Schema v4 governance, 6-gate `axe-core` verification, and Next.js App Router starter | Rapid AI/BI dashboards, chat assistants, or custom React/Vite apps using `@theme` CSS tokens |
| **Tokens** | `Design_System/nasr/styles/` (`--ds-*` CSS variables + `theme-overrides.css`) | `presets/warm-charcoal-terracotta/tokens.tailwind-v4.css` (`@theme` `--color-*`, `--text-*`, `--radius-*`) |
| **Components** | `Design_System/nasr/components/` | `templates/tailwind-v4-kit/src/components/ui/` |
| **Showcase** | `templates/ds-gallery/` (`/gallery`) | `templates/tailwind-v4-kit/src/features/design-system/DesignSystemShowcase.tsx` (DEV-only) |

---

## 2. Applying the Warm Charcoal + Smoky Terracotta Preset

This dark-first RTL preset pairs deep warm charcoal surfaces (`#121110` → `#201d1a` → `#2a2622`) with smoky terracotta accents (`#9c4d33` fill with `5.33:1` WCAG AA contrast against `#f5f2eb` text, `#b86e53` border/icon accent) and earthy semantic states (`#5a8a5e` olive success, `#c28b38` amber warning, `#b33939` crimson error, `#527c94` slate info).

- **In Stack A (Nasr):** Merge `darkThemeOverrides` from `presets/warm-charcoal-terracotta/nasr-overrides.json` into `ds-plan.json` (setting `discoverySummary.themeMode` to `"dark"` or `"dual"`). All `--ds-*` token names are verified against `Design_System/nasr/styles/color/`.
- **In Stack B (Tailwind v4):** Copy `presets/warm-charcoal-terracotta/tokens.tailwind-v4.css` to `src/index.css`, import your local `Vazirmatn` or `IRANSansX` font-face CSS at the top, and copy `templates/tailwind-v4-kit/src/components/ui/` and `src/contexts/` into your app.

---

## 3. Data-Rich, Analytical & AI Assistant UI Rules

When building AI assistants, decision-support dashboards, or BI reporting interfaces on top of either stack:

1. **Markdown Tables & RTL Prose Alignment:**
   - Keep small/medium data tables compact (`w-fit max-w-full`, centered horizontally with `flex justify-center`) instead of stretching 2–3 column tables across 100% width.
   - Center-align table headers and cells (`!text-center`) for numeric/tabular readability, while setting body paragraphs and list items to clean word-justified prose (`text-justify`).
2. **Time-Series & Forecast Charts:**
   - Render historical actuals as a single continuous line; never coerce missing (`null`) forecast-period values to `0`.
   - Visually separate the forecast horizon using a shaded background zone (`ReferenceArea`), a vertical start marker (`ReferenceLine`), and a translucent `[min, max]` confidence band.
   - Format numeric tooltips/axes in localized digits (e.g., Persian numerals) rounded to at most 2 decimal places.
3. **Ephemeral Status Notices in Streaming UIs:**
   - Long-running status banners (e.g., "analyzing large datasets...") must be emitted as ephemeral chunks (`replace: true`) and replaced cleanly once the final answer arrives—never persisted into saved chat history or database records.
4. **Production Hygiene for Internal Showcases:**
   - Never expose design-system token showcases in production navigation menus (for either regular users or admins). Always guard showcase routes behind development-only flags (e.g., `import.meta.env.DEV`).
