# Using the Licensing Sample Package

Move the `design-system/` folder to `src/design-system/`. With the alias `@/* -> ./src/*`, import `@/design-system/styles/index.css` once in the root layout.

`QueueTable` and `BulkReferral` can be imported from `@/design-system/patterns`. Both accept typed rows and a display state. In `BulkReferral`, the `onRefer` callback returns a list of failed IDs so they remain selected for retry.
