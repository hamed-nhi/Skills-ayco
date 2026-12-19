# Design System Agent

This repository is an **executable Design System Agent (v1.1 · Schema v4)** that takes a **Product Brief** and a **PM Discovery Interview** and generates, validates, and packages a traceable design plan, an interactive Next.js gallery, a standalone RTL component library, and a **Base** starter project in a versioned ZIP archive for the UI/UX Agent.

For quick start instructions, per-stage logic, ZIP extraction, and the acceptance checklist, see [Usage and Acceptance Guide](docs/USAGE-AND-ACCEPTANCE.md).

---

## What Parts of a Design System Does This Agent Build and How?

This agent builds and validates the 5 core layers of an executable design system on top of the **Base** catalog (using either the `reuse` or `theme-and-extend` strategy):

1. **Foundations & Tokens:** Extracts colors, contrast, typography (including mixed Persian/English and numeric specimens), spacing scale, border radius, elevation, and grid from the Base catalog, overrides them via `themeOverrides` and `darkThemeOverrides` for `light`, `dark`, or `dual` themes, and exports them in CSS and DTCG (`tokens.dtcg.json`) formats.
2. **Primitives & AppShell:** Configures standard base controls (button, field, table, status badge, RTL pagination, tabs, dialog, Jalali calendar, etc.) along with a single `AppShell` aligned with the PM interview selection.
3. **Composite Patterns & Edge States:** Builds recurring product patterns (such as searchable queue, prefilled review form, attachment checklist, status timeline, or safety lock) with a domain-neutral public API and covers all `default`, `loading`, `empty`, and `error` states.
4. **Principles & Usage Guidelines:** Produces decision-guiding principles grounded in the brief/interview and "Do / Avoid" cards (with consistent tone and without repeating universal base rules) for proper usage of components and patterns.
5. **Automated Verification & Quality Gates:** Before handoff, passes the entire output through 6 automated gates (visible content & mobile `390px`, shell & RTL pagination, contrast, zero-warning lint, `axe-core` accessibility, and source hash integrity) plus an independent consumer test.

> **Scope Boundary (Out of Scope for This Agent):** Full design of final product pages, complete multi-page navigation maps, business logic, real APIs, and enterprise authentication are not built at this stage; those are implemented using this package in the **UI/UX Agent** and development phases.

---

## Agent Inputs

| Input | Status | What Information Does It Provide? |
| --- | --- | --- |
| **Product Brief** | Required | Problem, goal, user roles, primary tasks, target devices, UI language/direction, and product constraints |
| **Two-Step PM Discovery Interview** | Required | Following a three-part document audit (Confirmed / Missing / Conflicting), covers 8 open dimensions: light/dark/dual theme & lighting environment, brand palette or assets, mobile/desktop priority per role, shell, density, visual tone, typography/script, and Tier-2 patterns/ownership |
| **Explicit Plan Approval** | Required (before build) | Locks the exact `ds-plan.json` version (hex color codes per theme, Tiers, and conflict resolutions) with timestamp and SHA-256 hash |
| **Supplementary Docs (PRD, Discovery Doc, Backlog, Brand Guide)** | Optional | UI-affecting details and logging any contradictions across documents in `conflicts` for PM resolution |

---

## Why Do We Generate These Outputs?

- **Eliminating Guesswork in Handoff to the Next Agent:** Instead of the UI/UX Agent guessing component names, tokens, import order, or approved colors, all of these are recorded in a machine-readable contract and usage guide.
- **Separating Human Review from Machine Consumption:** The PM reviews and approves decisions via `ds-plan.md` and the visual gallery; the UI/UX Agent directly consumes `design-system/`, `ds-contract.json`, and `tokens.dtcg.json`.
- **Preventing Drift from the Approved Version:** The SHA-256 hashes of the plan (`planHash`) and source (`sourceHash`) ensure that the exact version approved and tested is what gets packaged and delivered.
- **Proving Quality Before Delivery:** The `verification.json` report and the independent ZIP consumer test prove that the output actually builds, has zero overflow at `390px`, and passes contrast and accessibility criteria.

---

## Agent Outputs, Their Meaning, and How They Help the Next Agent (UI/UX)

| Output | Meaning | How It Helps the Next Agent (UI/UX) |
| --- | --- | --- |
| **`ds-plan.json` & `ds-plan.md`** | Approved plan (Schema v4) containing requirements, conflicts, design principles, hex color table per theme, coverage matrix, and approval hash | Tells the next agent **what decisions were made and why**, keeping prototypes aligned with visual direction and product constraints |
| **`design-system/`** (including `tokens.dtcg.json` & `theme-overrides.css`) | Standalone React/TypeScript source for base primitives, generic `patterns/`, styles, fonts, icons, and standard DTCG tokens | Provides **ready-to-import building blocks**; the next agent builds pages directly from these components and tokens instead of rewriting buttons, tables, or forms |
| **`ds-contract.json`** | Machine-readable installation contract: install path, alias, dependencies, CSS order (`@/design-system/styles/index.css`), export names/paths, and states per pattern | **Removes technical wiring ambiguity**; the UI/UX Agent knows what to import and from where without searching or guessing |
| **`USAGE.md`** | Practical guide for installation, pattern APIs, and key usage rules | Briefly and practically explains how to use each pattern's props (e.g., `RecordTable` or `SearchableQueue`) |
| **`decisions-log.md`** | History of design decisions and their sources/approvals | Prevents revisiting or violating resolved decisions (e.g., safety lock rationale or theme choice) during page design |
| **Interactive Gallery & `core-app/`** | Executable Next.js project containing the gallery (`/gallery`) with all states and the Base starter template (`/starter`) with demo login, dashboard, users, and roles | Serves as a **live visual reference and ready starting point**; the UI/UX Agent can inspect layout, error/empty/loading states, and mobile behavior, and copy from examples |
| **`verification.json`** | Technical status report (`READY`/`INCOMPLETE`), results of all 6 gates, contrast ratios, `axe-core` output, and `390px` measurements | Ensures the delivered foundation is healthy and pinpoints exact blockers if anything is incomplete |
| **`install-design-system.mjs`** | Script to install and update `design-system/` in a consumer project | Preserves the consumer project's `src/design-system/styles/custom-overrides.css` file during design system updates |
| **Versioned ZIP Archive (`exports/<archiveId>-ds.zip`)** | Portable, self-contained package with all of the above (excluding `node_modules` and build artifacts) | Creates a **single, versioned, independently testable handoff** between the Design System Agent and the UI/UX Agent |

---

## Key Capabilities (v1.1)

- **Full Support for Three Theme Modes (`light` / `dark` / `dual`):** Generates `theme-overrides.css` and `tokens.dtcg.json` (DTCG format), live theme switching in the gallery, and automated contrast (WCAG AA) and accessibility (`axe-core`) checks for every active theme.
- **Complete Base Package & Native RTL:** 34 React/TypeScript components with `IRANSansX` font, Jalali calendar (`jalaali-js`), proper RTL pagination arrow direction (`→ Previous page` and `Next page ←`), and BiDi isolation for LTR/numeric values.
- **Standard Five-Section Gallery:**
  1. Design Principles & Product Identity (`principles`) with short version badge and approval status/date
  2. Foundations & Tokens (`foundation`) including colors, typography, spacing/radius/shadow/grid scales, and collapsible technical specs & contrast disclosure
  3. Primitives (`primitives`) and a single `AppShell` aligned with `discoverySummary.appShell`
  4. Product Patterns (`patterns`) with `default`, `loading`, `empty`, and `error` states, side-by-side comparison matrix, and mobile (`390px`) preview
  5. Usage Guidelines (`guidelines`) with universal base rules and non-redundant product rules in a polite formal imperative tone
- **6 Automated Verification Gates in `verify-ds-gallery.mjs`:**
  - `visibleContent`: Real rendered content across all states and zero horizontal overflow for the page and every interactive control at `390px`
  - `shellPagination`: Valid `AppShell` structure and outer-edge RTL pagination arrow placement/direction
  - `contrast`: Minimum 4.5:1 contrast ratio for text/background pairs in every active theme
  - `lint`: No hardcoded colors or physical directions in `authored/`, and `eslint --max-warnings=0` (0 errors, 0 warnings)
  - `accessibility`: Zero WCAG 2.1 AA violations in `axe-core` across `1440px`, `1024px`, and `390px` viewports
  - `sourceIntegrity`: Gallery source SHA-256 hash matches the `READY` report
- **Safe Packaging & Independent Consumer Verification:** `package-design-system.mjs` names archives without duplicating the project prefix (`exports/<run-id>-ds.zip`) and verifies the exact ZIP bytes by building and rendering in an isolated Next.js project via `verify-consumer-handoff.mjs`.

---

## Reference Examples in the Repository

| Example | Theme | Patterns | Reference Use Case |
| --- | --- | --- | --- |
| [Power Grid Incident Management (`examples/power-grid/`)](examples/power-grid/) | Dual (`dual`) | `SearchableQueue`, `StatusTimeline`, `BlockedAction`, `AvailabilityCard` | Primary dual-theme example, safety lock, unknown time transparency, and `390px` mobile preview |
| [Social Insurance Services & Specialist Workbench (`examples/social-insurance-pm/`)](examples/social-insurance-pm/) | Light (`light`) | `RecordTable`, `PrefillReviewForm`, `AttachmentChecklist`, `StatusTimeline`, `SearchableQueue`, `RecordDetails`, `DualNoteComposer` | Full 7-pattern example with prefilled review form, attachment checklist, and internal vs. public note separation |

---

## Repository Structure

| Path | Responsibility |
| --- | --- |
| [docs/design-system-agent-prompt.md](docs/design-system-agent-prompt.md) | Agent system prompt: two-step interview, Schema v4, copy tone, RTL/mobile rules, and readiness gate |
| [docs/USAGE-AND-ACCEPTANCE.md](docs/USAGE-AND-ACCEPTANCE.md) | Usage guide, package architecture, and acceptance checklist |
| [Design_System/core/](Design_System/core/) | Base component library, styles, icons, and `IRANSansX` font |
| [catalog/](catalog/) | Generated catalog of Props, tokens, and usage rules ([core-catalog.md](catalog/core-catalog.md)) |
| [schemas/](schemas/) | JSON Schema v4 definitions for [Plan](schemas/ds-plan.schema.json) and [Consumer Contract](schemas/ds-contract.schema.json) |
| [scripts/](scripts/) | Tools for catalog indexing, plan rendering, approval locking, gallery building, 6-gate verification, packaging, and installation |
| [templates/](templates/) | Next.js base ([templates/next-app/](templates/next-app/)), Base IAM demo app ([templates/core-demo/](templates/core-demo/)), and gallery ([templates/ds-gallery/](templates/ds-gallery/)) |
| [examples/](examples/) | Sample inputs, approved plans, contracts, and authored pattern sources |
| `generated/` & `exports/` | Run outputs and ZIP archives (listed in `.gitignore`) |

---

## Overall Workflow

1. **Phase 1 (`PLAN`):** The agent performs a **three-part audit** of the brief and supplementary docs (Confirmed, Missing, Ambiguous/Conflicting), conducts the two-step interview (**Step A** with 8 open dimensions including light/dark/dual theme and per-role device priority → **Step B** one-by-one clarification with delegation rule), logs contradictions in `conflicts`, and ensures every answer is reflected per the **Discovery → Output** contract in `ds-plan.json` (v4) and `ds-plan.md` (with theme hex tables from `render-ds-plan.mjs`).
2. **Explicit Approval & Hash Lock:** After PM approval (and resolving all `conflicts`), `approve-ds-plan.mjs` records the plan's SHA-256 hash; `ds-run.mjs` blocks loading any plan with an unresolved conflict (`resolution` missing).
3. **Phase 2 (`DELIVER`):** The agent authors generic patterns in `authored/patterns/`, registers showcases in `authored/showcases.tsx`, and prepares `ds-contract.json`, `USAGE.md`, and `decisions-log.md`.
4. **Build, Verify, and Package:** Run `build-ds-gallery.mjs` → `verify-ds-gallery.mjs` → `package-design-system.mjs` (which runs `verify-consumer-handoff.mjs` on the exact ZIP bytes).

---

## Running the Power Grid Incident Management Example (`dual` theme)

Prerequisites: **Node.js 24**, **npm**, **Python 3**, and **Chrome or Edge** browser for geometry and accessibility checks. Run these commands in PowerShell from the repository root:

```powershell
$ErrorActionPreference = 'Stop'
npm.cmd ci --prefer-offline --no-audit --no-fund

$runId = 'power-grid-plan-v1'
$run = "generated/ds-runs/$runId"
$fixture = 'examples/power-grid'
New-Item -ItemType Directory -Path $run -Force | Out-Null
Copy-Item "$fixture/ds-plan.json","$fixture/ds-plan.md","$fixture/USAGE.md","$fixture/decisions-log.md" $run -Force
if (Test-Path "$run/authored") { Remove-Item "$run/authored" -Recurse -Force }
Copy-Item "$fixture/authored" $run -Recurse -Force
node scripts/render-ds-plan.mjs "$run/ds-plan.json"
node scripts/approve-ds-plan.mjs "$run/ds-plan.json"

$contract = Get-Content "$fixture/ds-contract.template.json" -Raw -Encoding UTF8 | ConvertFrom-Json
$contract.runId = $runId
$contract.planHash = (Get-Content "$run/ds-plan.json" -Raw -Encoding UTF8 | ConvertFrom-Json).approval.planHash
$contract | ConvertTo-Json -Depth 10 | Set-Content "$run/ds-contract.json" -Encoding utf8

node scripts/build-ds-gallery.mjs $runId
$env:DS_GALLERY_BROWSER = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
node scripts/verify-ds-gallery.mjs $runId
node scripts/package-design-system.mjs $runId
npm.cmd --prefix "$run/power-grid-gallery" run start -- --hostname 127.0.0.1 --port 3038
```

Once running, the [Local Gallery](http://127.0.0.1:3038/gallery) and [Starter Template Login](http://127.0.0.1:3038/starter) are available. The output archive is created at `exports/power-grid-plan-v1-ds.zip`.

---

## Running the Social Insurance Example (`light` theme · 7 Patterns)

```powershell
$ErrorActionPreference = 'Stop'
$runId = 'social-insurance-pm-v11'
$run = "generated/ds-runs/$runId"
$fixture = 'examples/social-insurance-pm'
New-Item -ItemType Directory -Path $run -Force | Out-Null
Copy-Item "$fixture/ds-plan.json","$fixture/ds-plan.md","$fixture/ds-contract.json","$fixture/USAGE.md","$fixture/decisions-log.md","$fixture/product-brief.md" $run -Force
if (Test-Path "$run/authored") { Remove-Item "$run/authored" -Recurse -Force }
Copy-Item "$fixture/authored" $run -Recurse -Force

node scripts/build-ds-gallery.mjs $runId
$env:DS_GALLERY_BROWSER = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
node scripts/verify-ds-gallery.mjs $runId
node scripts/package-design-system.mjs $runId
```

> If your environment restricts Loopback connections, you can use `node scripts/verify-ds-gallery.mjs <run-id> --in-process`. However, browser gates (`visibleContent`, `shellPagination`, `accessibility`, and `390px` boundary checks) require Loopback execution and `DS_GALLERY_BROWSER`.

---

## Installation, Updates, and Independent Consumer Verification

- **Install / Update in a Consumer Project:** After extracting the ZIP, run the following command (the consumer's `src/design-system/styles/custom-overrides.css` file is preserved during updates):

  ```powershell
  node install-design-system.mjs ./design-system <consumer-project>
  ```

- **CSS Import Order (Schema v4):** Import `@/design-system/styles/index.css` only once; it loads `theme-overrides.css` and `custom-overrides.css` in order.
- **Independent ZIP Verification:**

  ```powershell
  node scripts/verify-consumer-handoff.mjs exports/power-grid-plan-v1-ds.zip generated/ds-runs/power-grid-plan-v1/consumer-handoff.json
  ```

- **Rebuild Catalog After Modifying Base Source:**

  ```powershell
  npm.cmd run catalog
  ```
