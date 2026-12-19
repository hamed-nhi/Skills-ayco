# Social Insurance Member Services Sample Usage Guide

Place the `design-system/` folder in `src/design-system/`. Import paths, dependency versions, and CSS import order are specified in `ds-contract.json`. Import the base global stylesheet before `styles/theme-overrides.css`.

- `InsuranceHistory` accepts contribution rows and years from the input data and executes filtering within the pattern itself.
- `ClaimTimeline` accepts the step sequence, status, date, and description for each step from the consumer.
- `DocumentReadiness` displays required and optional items and passes the IDs of ready documents to the preview callback.

Every pattern accepts `state` and an optional `onRetry` callback. Loading or error state is controlled by the consumer. Sample values do not reference any official process.
