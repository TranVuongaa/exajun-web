# Exajun web

Robot Registry is available at `/robots`. The existing `/` dashboard remains a separate design system demonstration. Its Robots navigation opens the Registry.

## Local setup

1. Configure `.env.local` using `.env.example`. Both applications must use the same Clerk instance. Never expose `CLERK_SECRET_KEY` through a public environment variable.
2. Start the API on port 3001 using [the API setup guide](../exajun-api/docs/setup/prisma-clerk.md). The Clerk user needs a Registry organization membership. The development administrator is configured by the API seed.
3. Run `npm ci` and `npm run dev`. Open `http://localhost:3000/robots` and sign in.

Registry data comes from the authenticated API. DEMO identity checks, certificates and heartbeats are synthetic and visibly labeled. An unavailable API shows an error; the page does not substitute local sample records.

## Verification

Run `npm run check` and `npm run build`. Use `npm run start` to serve the production build.

`scripts/verify-registry.mjs` drives an installed Playwright package and Chrome. Set `PLAYWRIGHT_MODULE` to that package path, and `REGISTRY_DEMO_ACCOUNT_FILE` to a local JSON file containing `email` and `password`. The default account file is `../exajun-api/.tmp/demo-account.json`. Keep this file private. Use only the configured Clerk development instance and a DEMO organization.

```sh
PLAYWRIGHT_MODULE=/absolute/path/to/playwright node scripts/verify-registry.mjs
REGISTRY_STATES_ONLY=true PLAYWRIGHT_MODULE=/absolute/path/to/playwright node scripts/verify-registry.mjs
```

The main run creates clearly named DEMO robots, archives them, and creates then deletes a temporary empty group. Audit records remain. It covers real Clerk login, registration review, onboarding, certificate rotation, archive, CSV, groups, network recovery, mobile layout, notifications and sign out. The states run uses browser response stubs for conflicts and permission displays, without modifying application behavior. Server authorization is separately covered by API integration and HTTP tests.

Screenshots are written to `.tmp/registry-proof/`. Test account credentials and screenshots are ignored by Git. No new browser testing dependency was added to this application.
