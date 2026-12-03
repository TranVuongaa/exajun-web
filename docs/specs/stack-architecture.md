# 0001. exajun frontend architecture and coding standards

## Scope

Next.js App Router in `src/app` handles the UI. The repository uses TypeScript in `strict` mode, Node.js 24.x, and npm. The frontend Vercel project uses the repository root as its Root Directory.

## API contract

- The backend provides the Swagger UI URL and OpenAPI document URL for the current environment. Use Swagger to look up endpoints and the OpenAPI document to read schemas with tools or generate types when needed.
- Use the published contract to determine methods, paths, authentication requirements, request and response payloads, and error codes. Record UI and API usage decisions in the web repository's specs.
- Send requests to the API URL and look up the contract at the documentation URL. If the environment lacks a contract URL or the contract omits required details, record which integration work is waiting for a backend update.

## Authentication and data

The browser signs in through Supabase Auth and calls NestJS directly in the same environment. Authenticated requests send the access token in the `Authorization` header as specified by OpenAPI. The backend owns business API endpoints and access control.

## Run locally

From the repository root, `npm ci` installs dependencies, `npm run build` builds the web app, and `npm run dev` serves the UI at `http://localhost:3000`.

## Coding standards

### Directory structure and naming

| Path from repository root | Contents |
| --- | --- |
| `src/app/` | Next.js routes, layouts, and metadata. Each page composes components from its feature. |
| `src/features/<feature>/` | Components, hooks, types, and logic for a single feature. Keep related files together. |
| `src/components/` | Shared components used by multiple features that need the same UI or behavior. |
| `src/app/globals.css` | Shared color and spacing values, plus base styles for the entire app. |

Use lowercase directory names and separate multiple words with hyphens. Use PascalCase for components and their filenames. Start hook names with `use`. Use named exports for application code and default exports for special files where Next.js requires them.

### TypeScript and components

- Keep `strict` and `noUncheckedIndexedAccess` enabled. Give props explicit types and use `unknown` for external data until its type is narrowed. ESLint rejects explicit `any`.
- Use pure functions for data transformations that can be tested independently. Keep logic used by only one screen in that feature's directory.
- Use Server Components for static UI. Place `'use client'` on the smallest component that needs state, event handlers, or browser APIs.
- Use semantic HTML elements, provide accessible labels, and verify keyboard navigation.
- ESLint rejects `src/app/**/route.*` files so HTTP endpoints stay in the backend.

### Styles

- Keep `ComponentName.module.css` alongside its component. Use camelCase for CSS Module class names and apply them through `className`.
- Use CSS custom properties in `src/app/globals.css` for shared values. Keep each component's styles in its own CSS Module.
- Prefer flexible layouts and logical properties such as `padding-inline`. Use media queries when the layout needs to change for different screen sizes.

### Code checks

Run these commands from the frontend repository root using Node.js 24.

| Command | Purpose |
| --- | --- |
| `npm run lint` | Lint the code with ESLint using Next.js and TypeScript rules. |
| `npm run format` | Format source and configuration files with Prettier. |
| `npm run format:check` | Check formatting. |
| `npm run typecheck` | Generate Next.js route types and run the TypeScript type checker. |
| `npm run check` | Run lint, formatting checks, and type checking. |
| `npm run build` | Verify that the application builds. |
