# __PROJECT_NAME__

Next.js demo project with the **Starter** template for UI/UX agent handoff. Install and run with Node.js 24 and npm:

```powershell
npm.cmd ci --prefer-offline --no-audit --no-fund
npm.cmd run dev -- --hostname 127.0.0.1
```

- **Design system gallery:** `/` and `/gallery`
- **Starter reference template (demo sign-in):** `/starter`

On `/starter`, the "Sign in with demo account" option creates a local session without a username or password. The dashboard, user list, search, user details and creation, roles, and sign-out confirmation are all accessible from the same panel.

## Structure and customization

- Reference pages live in `src/app/` and the shared layout lives in `src/app/dashboard/core-shell.tsx`.
- Base styles, the approved theme, and consumer-specific overrides are loaded via `@/design-system/styles/index.css`. Use `src/design-system/styles/custom-overrides.css` for custom styles (this file is preserved when updating the design system).
- The `npm.cmd run lint` script runs with `--max-warnings=0` and reports any ESLint warning or error.
- Session data and changes are kept in process memory and cleared on sign-out or restart. For production development, replace the authentication and data service connectors in `src/shared/auth/iam.server.ts` and `src/shared/api/server-client.ts`.
