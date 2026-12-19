# Power Grid Incident Management Design System Plan

**Plan Status: Approved** · 2026-12-12T09:12:04.955Z · `86fe5d2f77553c52e1349bab549e32a38a6d281ded96d810a354d2100d616c58`

Status: The plan is approved and the gallery sample and consumer package (`power-grid-plan-v1`) have been validated with status `READY`; final HSE sign-off for operational use remains open.

## Interview Decisions
Industrial gray, distinct accent color, relatively sharp corners, responsive side menu, and role-appropriate density. The gallery covers four patterns—queue, mission, safety, and inquiry; the administrative table does not have a gallery sample in v1.

## Dual-Theme Feasibility
The gallery template and build tool export light and dark tokens separately. For this sample, the incident queue is shown in dark theme and the field and public inquiry samples are shown in light theme. Contrast and accessibility for both themes must be verified in the final review phase.

## Safety
When any active crew is present, bulk operations are completely locked and blocking crews are listed. This decision is for the sample, and final HSE approval remains open. A UI or sample does not replace real safety controls.

## Sources & Constraints
The Product Brief and Discovery document are the inputs; no PRD was provided. Review of open project documents and decisions—including B-1 and B-3—must continue. SCADA hardware control is out of scope.

<!-- coverage-matrix:start -->
## Requirements Coverage Matrix

| Requirement ID | Brief Reference | Requirement | Coverage |
| --- | --- | --- | --- |
| app-shell | Discovery CON-2, CON-3, and CON-6 | Responsive shell for desktop and mobile environments | app-shell, AppShell |
| incident-queue | Discovery W-1 and R-1 | Display four severity levels, feeder, load, duration, and filter with non-color indicators | incident-queue, Table, Badge, FilterBar, Search |
| field-mission | Discovery W-2 and CON-3 | Mission steps with legible controls suited for mobile and gloved use; operational usability requires field testing | field-mission, Card, Badge, Button, Stepper |
| safety-lock | Discovery W-3, W-4, R-2, and AMB-2; User Decision | Full lock of bulk action when any active crew exists, listing blocking crews; final HSE decision remains open | safety-lock, Card, Badge, Checkbox, Button |
| public-status | Discovery W-5 and R-3 | Subscription ID and outage status; unknown restoration time without fabricated numbers | public-status, Card, TextField, Badge, Button |
<!-- coverage-matrix:end -->

<!-- design-principles:start -->
## Design Principles

- **Clear Safety:** Communicate hazards and restrictions with text and badges as well (Discovery R-1 and R-2)
- **Environment-Appropriate Legibility:** Align layout and density with the usage environment (Discovery CON-2 and CON-3; Interview)
- **Trustworthy Information:** State unknown restoration times explicitly (Discovery R-3)
- **Industrial Structure:** Use clear structure and relatively sharp corners (Product Manager Interview)
<!-- design-principles:end -->

<!-- theme-palette:start -->
## Recommended Theme Colors

| Theme | Primary Color | Accent Color |
| --- | --- | --- |
| Light | #0057a3 | #004a8e |
| Dark | #0057a3 | #004a8e |
<!-- theme-palette:end -->
