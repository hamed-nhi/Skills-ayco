# Usage Guide

Install or update the `design-system` folder into `src/design-system` using `node install-design-system.mjs ./design-system <consumer-project>` (the consumer's `src/design-system/styles/custom-overrides.css` file is preserved). With the `@/*` alias, import `@/design-system/styles/index.css` once; this file imports `theme-overrides.css` and `custom-overrides.css` in order. Dependencies are listed in `ds-contract.json`. The `AppShell` shell and the `SearchableQueue`, `StatusTimeline`, `BlockedAction`, and `AvailabilityCard` patterns are exported from the contract paths.

To select a theme, set `data-theme="light"` or `data-theme="dark"` on the root element or a standalone container. Tokens for both modes are defined in `tokens.dtcg.json`. The safety lock in the gallery is purely a UI sample; operational use requires server-side enforcement and HSE approval.
