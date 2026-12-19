# Using the SalamatYar Package

Place the `design-system/` folder in `src/design-system/`. Configure dependencies and path aliases according to `ds-contract.json`. Import the stylesheets in the root layout in this order:

```tsx
import "@/design-system/styles/index.css";
import "@/design-system/styles/theme-overrides.css";
```

`PatientQueueBoard` and `TimeSlotSelector` are exported from `@/design-system/patterns`. The queue receives its list of rows and an action callback from the consumer; the callback returns a result message after the action completes. Time slot selection is controlled, and the Jalali date is passed in as a string from the consumer.
