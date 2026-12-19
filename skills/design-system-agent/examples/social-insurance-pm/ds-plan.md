# Member Services Design System Plan

**Plan Status: Approved** · 2026-12-12T11:39:50.227Z · `9bd616617ff2301a0dfc256fbcd5109ecba76c3319b3f7c7fc1f87ec7e2ab0c9`

The foundation, project, and catalog are the base system. A light theme with a dark teal primary color and balanced density was chosen for both panels. Reference pages and the base pilot entry are preserved in the runnable project.

| Gallery Scenario | Design Decision |
| --- | --- |
| Member finds a discrepancy and submits a request | A shared form opens from a history row with prefilled info, or from the "New Request" button for an unrecorded period. A summary is shown before submission. |
| Member understands what is missing | The timeline shows the current step and next action. The document checklist separates required from optional items and displays each document's error next to it. |
| Caseworker finds and reviews a case | The queue is filterable and searchable. The case view displays details and documents together. Recording an outcome previews the message sent to the member separately from the internal note. |

## Patterns and Acceptance Criteria

- **History Table & Summary, Tier 1.** Year filter and text discrepancy display; initiate request with prefilled month and employer. States: default, loading or submitting, empty, error.
- **Discrepancy Intake & Review Form, Tier 2.** Two entry points converge on one shared form. General entry also works for unrecorded history. Review before submit and go back without losing pilot session data. States: default, loading or submitting, error.
- **Document Completion Checklist, Tier 2.** Required items are separated from optional ones, per-file errors appear next to the item, and accepted items are preserved. Supplementary submission is enabled only when required documents are ready. States: default, loading or submitting, empty, error.
- **Timeline & Next Action, Tier 1.** Current step, Jalali date, and plain-language explanation are shown to the member. When documents are needed, the primary action links to the checklist. States: default, loading or submitting, empty, error.
- **Caseworker Review Queue, Tier 1.** Search by tracking code and status filter; default sort is oldest open requests first, with sort switching. Selecting any row opens that case's details. States: default, loading or submitting, empty, error.
- **Case & Document Summary, Tier 1.** Displays request, document statuses, and internal note in separate sections. Status summary appears at the top of the pattern. States: default, loading or submitting, empty, error.
- **Review Outcome Composer, Tier 2.** Caseworker selects Request Completion, Approve, or Reject. Preview shows the message to the member separately from the internal note; rejection requires a reason, and completion request requires specifying needed items. States: default, loading or submitting, error.

Status badges always include text. The gallery provides keyboard navigation and a narrow mobile preview for inspection. Data, cases, IDs, and documents are samples; legal rules and live service connections are not implemented at this stage. Upon approval, deliverables include the gallery, runnable base app, and consumer package for the UI/UX agent.

Social Insurance v11 (schema v4). The gallery is at `/` and `/gallery`, and the reference template opens at `/starter`. Every pattern in the gallery has a state selector and comparison view.

<!-- theme-palette:start -->
## Recommended Theme Colors

| Theme | Primary Color | Accent Color |
| --- | --- | --- |
| Light | #196d73 | #08434a |
<!-- theme-palette:end -->

<!-- coverage-matrix:start -->
## Requirements Coverage Matrix

| Requirement ID | Brief Reference | Requirement | Coverage |
| --- | --- | --- | --- |
| app-shell | Product Brief, role and panel needs | General shell with header and navigation adapted to role and viewport width. | app-shell |
| insurance-history | examples/social-insurance-pm/product-brief.md | Year filter and text discrepancy display; initiate request with prefilled month and employer. | insurance-history |
| discrepancy-intake | examples/social-insurance-pm/product-brief.md | Two entry points converge on one shared form. General entry also works for unrecorded history. Review before submit and go back without losing pilot session data. | discrepancy-intake |
| document-completion | examples/social-insurance-pm/product-brief.md | Required items are separated from optional ones, per-file errors appear next to the item, and accepted items are preserved. Supplementary submission is enabled only when required documents are ready. | document-completion |
| request-timeline | examples/social-insurance-pm/product-brief.md | Current step, Jalali date, and plain-language explanation are shown to the member. When documents are needed, the primary action links to the checklist. | request-timeline |
| review-work-queue | examples/social-insurance-pm/product-brief.md | Search by tracking code and status filter; default sort is oldest open requests first, with sort switching. Selecting any row opens that case's details. | review-work-queue |
| case-review | examples/social-insurance-pm/product-brief.md | Displays request, document statuses, and internal note in separate sections. Status summary appears at the top of the pattern. | case-review |
| review-outcome | examples/social-insurance-pm/product-brief.md | Caseworker selects Request Completion, Approve, or Reject. Preview shows the message to the member separately from the internal note; rejection requires a reason, and completion request requires specifying needed items. | review-outcome |
<!-- coverage-matrix:end -->

<!-- design-principles:start -->
## Design Principles

- **Next Action Clarity:** In every status, clearly display the member's next action. (Hypothetical brief, reading status and completing documents)
- **Internal Note Separation:** Keep the caseworker's internal note separate from the member-visible message. (Hypothetical brief, caseworker workbench tasks)
- **Review Before Submit:** Provide an opportunity to review and edit information before final submission. (Hypothetical brief, contribution discrepancy report)
- **Balanced & Readable Density:** Preserve readability and case discovery with balanced density. (PM interview, density for both panels and queue workflow)
<!-- design-principles:end -->
