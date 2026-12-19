# Design System Agent Usage and Acceptance Guide (v1.1 · Schema v4)

## What Problem Does the Agent Solve?

This agent transforms a **Product Brief and PM decisions** into an executable, validated UI library. First, it extracts shared UI requirements and cross-document conflicts, interviews the PM on open decisions, and writes the Schema v4 plan (`ds-plan.json` and `ds-plan.md`). After explicit PM approval, it implements the theme (`light` / `dark` / `dual`) and domain-neutral patterns on top of the **Base** foundation, renders them in a Next.js gallery, and—after passing 6 technical and accessibility gates—delivers a versioned ZIP archive with a consumer contract to the UI/UX Agent.

---

## What Inputs Should We Provide to the Agent?

| Input | Requirement | Expected Content |
| --- | --- | --- |
| **Product Brief** | Primary input | Product name, problem & goal, users & roles, 3 to 5 core tasks, target channel & device, language/direction, brand/accessibility constraints, and desired outcome. |
| **PM Interview Responses** | Close open decisions | Based on a **three-part document audit** (Confirmed / Missing / Ambiguous or Conflicting) and **8 Step A dimensions** including theme mode (`light`/`dark`/`dual` and per-role lighting), brand palette/assets, per-role mobile/desktop priority, shell, density, visual tone, typography/script, and Tier-2 patterns/DS ownership. |
| **Explicit Plan Approval** | Before entering build phase | Approval of the exact `ds-plan.json` version (including hex color codes for each active theme, Tiers, and conflict resolutions), recorded with timestamp and SHA-256 hash. |
| **PRD, Discovery Doc, Backlog, or Brand Guide** | Supplementary | The agent logs any UI-affecting contradiction among these documents in `conflicts` and asks the PM to resolve it before finalizing the plan. |

Suggested brief template to get started:

```markdown
# Product Name
Problem and goal:
Audience and roles:
Three to five tasks the user must perform:
Web/mobile, language, and direction:
Brand, theme, accessibility, and data constraints:
Key states or scenarios to review in the gallery:
Confirmed decisions and items still open:
```

Complete recorded examples in the repository:
- [Social Insurance Brief](../examples/social-insurance-pm/product-brief.md)
- [Power Grid Incident Management Brief](../examples/power-grid/product-brief.md) and [its Discovery Doc](../examples/power-grid/discovery.md)

---

## Workflow and Purpose of Each Stage

| Stage | Agent or Tool Action | Purpose |
| --- | --- | --- |
| 1. Input Sufficiency | Review brief; ask 1–2 short questions if domain or users are ambiguous | Direct traceability of the plan to real needs |
| 2. Three-Part Audit & Two-Step Interview | **Three-part document audit** (Confirmed / Missing / Conflicting), then **Step A** (ask 8 open dimensions with neutral options, including light/dark/dual theme and per-role mobile/desktop priority) and **Step B** (one-by-one clarification of ambiguities, `conflicts`, and recording delegated items) | Ensure no missing decision is guessed and no answer goes unused |
| 3. Catalog Matching | Read [core-catalog.md](../catalog/core-catalog.md), [usage notes](../catalog/core-usage-notes.json), then relevant Props/tokens | Prevent rebuilding existing components or inventing imaginary APIs |
| 4. Schema v4 Plan Generation | Write `ds-plan.json` (`schemaVersion: 4`, `approval.status: "pending"`) and run `scripts/render-ds-plan.mjs` | Automatically generate per-theme hex color tables, requirements coverage matrix, and design principles in `ds-plan.md` |
| 5. Approval & Hash Lock | Run `scripts/approve-ds-plan.mjs` after explicit PM approval | Guarantee exact match between the built version and the approved version |
| 6. Authoring & Assembly | Write `authored/patterns/` (public API), `authored/showcases.tsx`, `ds-contract.json`, `USAGE.md`, and `decisions-log.md`, then run `scripts/build-ds-gallery.mjs` | Separate product logic from reusable patterns |
| 7. 6-Gate Verification & Delivery | Run `scripts/verify-ds-gallery.mjs`, then `scripts/package-design-system.mjs` (which also runs `verify-consumer-handoff.mjs`) | Guarantee build quality, `390px` mobile hygiene, RTL, contrast, Lint, and independent consumability |

Decision paths include `reuse`, `theme-and-extend` (full support for `light`, `dark`, and `dual` via `themeOverrides` and `darkThemeOverrides`), and `build-new`. The current gallery builder is implemented for `reuse` and `theme-and-extend` on top of the Base catalog.

---

## Delivery Outputs

| Output | Content and Usage |
| --- | --- |
| `ds-plan.md` & `ds-plan.json` | Human- and machine-readable plan (Schema v4) containing requirements, `conflicts`, design principles, theme hex tables, `coverageMatrix`, and approval hash. |
| Gallery at `/` & `/gallery` | 5 standard sections: Principles & Identity, Foundations & Tokens (collapsible technical section), Primitives & single `AppShell`, Patterns (with all states and `390px` preview), and Usage Guidelines (universal base rules + non-redundant product rules). |
| `design-system/` | Standalone React/TS source, base primitives, CSS Modules, `theme-overrides.css`, `custom-overrides.css`, `tokens.dtcg.json`, fonts, icons, and `patterns/`. |
| `core-app/` | Executable Next.js project containing the gallery and starter template (`/starter` for demo login, dashboard, users, roles, and sign out). |
| `ds-contract.json` | Machine-readable contract for installation, alias, dependencies, CSS order (`@/design-system/styles/index.css`), `tokenExportFile`, `customOverridesFile`, exports, and states. |
| `USAGE.md` & `decisions-log.md` | Practical usage guide, installation via `install-design-system.mjs`, and log of decisions and their sources. |
| `verification.json` | Status report (`READY` or `INCOMPLETE`), results of all 6 gates, contrast ratios, `axe-core` output, `390px` measurements, and source hash. |
| `exports/<archiveId>-ds.zip` | Versioned archive; if `runId` starts with `projectSlug`, the project prefix is not duplicated (e.g., `power-grid-plan-v1-ds.zip` and `social-insurance-pm-v11-ds.zip`). |

---

## Technical Tool Map

| Path | Technical Responsibility |
| --- | --- |
| [docs/design-system-agent-prompt.md](design-system-agent-prompt.md) | Reference system prompt, copy tone rules, usage guideline deduplication, and RTL/mobile standards |
| [schemas/ds-plan.schema.json](../schemas/ds-plan.schema.json) & [schemas/ds-contract.schema.json](../schemas/ds-contract.schema.json) | JSON Schema v4 contracts (validated with AJV 2020) |
| [scripts/render-ds-plan.mjs](../scripts/render-ds-plan.mjs) | Automatically generate/update per-theme hex color tables, coverage matrix, and design principles in `ds-plan.md` |
| [scripts/approve-ds-plan.mjs](../scripts/approve-ds-plan.mjs) & [scripts/ds-run.mjs](../scripts/ds-run.mjs) | Validate structure, reject plans with unresolved `conflicts` (missing `resolution`), and record approval timestamp and SHA-256 hash |
| [scripts/build-ds-gallery.mjs](../scripts/build-ds-gallery.mjs) & [scripts/dtcg-export.mjs](../scripts/dtcg-export.mjs) | Assemble gallery, generate `theme-overrides.css` and `tokens.dtcg.json`, and include `custom-overrides.css` in `styles/index.css` |
| [scripts/verify-ds-gallery.mjs](../scripts/verify-ds-gallery.mjs) | Check 6 gates: `visibleContent` (including bounds of every interactive control at `390px`), `shellPagination` (outer-edge RTL arrows), `contrast` (AA per theme), `lint` (`eslint --max-warnings=0` and no hardcoded colors/physical directions), `accessibility` (`axe-core` WCAG 2.1 AA), and `sourceIntegrity` |
| [scripts/package-design-system.mjs](../scripts/package-design-system.mjs) & [scripts/verify-consumer-handoff.mjs](../scripts/verify-consumer-handoff.mjs) | Safe packaging without duplicating project prefix and independent install/build/render verification on the exact ZIP bytes |
| [scripts/install-design-system.mjs](../scripts/install-design-system.mjs) | Install and update `design-system/` in a consumer project while preserving `custom-overrides.css` |

---

## Independent Installation and Consumption of the ZIP Package

After extracting the ZIP archive:

1. **Run Gallery and Starter Template Locally:**

   ```powershell
   Set-Location .\core-app
   npm.cmd ci --prefer-offline --no-audit --no-fund
   npm.cmd run build
   npm.cmd run start -- --hostname 127.0.0.1 --port 3060
   ```

   Routes: [Gallery](http://127.0.0.1:3060/gallery) · [Starter Template](http://127.0.0.1:3060/starter)

2. **Install or Update in a Consumer Project:**

   ```powershell
   node install-design-system.mjs ./design-system <consumer-project>
   ```

   In Schema v4, you only need to import `@/design-system/styles/index.css` once in your layout; it loads `theme-overrides.css` (if present) and `custom-overrides.css` in order. The consumer's `custom-overrides.css` remains untouched across subsequent updates.

---

## Acceptance Checklist for Reference Examples

### A) Power Grid Incident Management Example (`dual` theme)
Reference docs: [Readable Plan](../examples/power-grid/ds-plan.md) · [JSON Plan](../examples/power-grid/ds-plan.json) · [Patterns](../examples/power-grid/authored/showcases.tsx) · [Usage Guide](../examples/power-grid/USAGE.md)

| Check | Expected Result |
| --- | --- |
| Dual Theme & Contrast | `Light mode` / `Dark mode` buttons at the top of the gallery are active, and all color pairs in both themes meet at least 4.5:1. Disabled buttons in dark mode remain legible. |
| `390px` Mobile View | Zero horizontal overflow on the page or on interactive controls inside `[data-ds-showcase]`. `SearchableQueue` search and filters fit without overflow or extra vertical gaps, and nested bezels are removed below `640px`. |
| Typography & BiDi Specimens | LTR identifiers like `FD-204-N` and timer `01:23:45` align cleanly at inline-start directly below their labels. |
| Safety Lock & Unknown Time | `BlockedAction` displays the group lock and blocking crews with text and status badge; `AvailabilityCard` communicates unknown recovery time without fabricated numbers. |
| Lint & Packaging | `eslint --max-warnings=0` passes with 0 errors and 0 warnings, the ZIP is created as `power-grid-plan-v1-ds.zip` (without prefix duplication), and `verify-consumer-handoff.mjs` reports `PASS`. |

### B) Social Insurance Example (`light` theme · 7 Patterns)
Reference docs: [Readable Plan](../examples/social-insurance-pm/ds-plan.md) · [JSON Plan](../examples/social-insurance-pm/ds-plan.json) · [Consumer Contract](../examples/social-insurance-pm/ds-contract.json) · [Usage Guide](../examples/social-insurance-pm/USAGE.md)

| Check | Expected Result |
| --- | --- |
| Principles & Usage Guidelines | 4 principles with short titles and polite formal imperative phrasing in Section 1; product rules without repeating universal base rules in Section 5. |
| 7 Interactive Patterns | `RecordTable`, `PrefillReviewForm`, `AttachmentChecklist`, `StatusTimeline`, `SearchableQueue`, `RecordDetails`, and `DualNoteComposer` all render with their approved states. |
| Internal Note Separation | In `DualNoteComposer`, text sent to the insured user is separated from internal notes with an icon, distinct surface, and explicit audience label. |
| RTL & Pagination | `Previous page` has a right-pointing arrow on its outer right edge and `Next page` has a left-pointing arrow on its outer left edge. Step numbering uses `data-ds-step-number` + `bdi`. |
| Lint & Packaging | All 6 gates in `verify-ds-gallery.mjs` pass with 0 Lint errors and 0 warnings, and `social-insurance-pm-v11-ds.zip` gets `PASS` in independent verification. |
