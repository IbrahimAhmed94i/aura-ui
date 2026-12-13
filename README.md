[![CI](https://github.com/IbrahimAhmed94i/aura-ui/actions/workflows/ci.yml/badge.svg)](https://github.com/IbrahimAhmed94i/aura-ui/actions/workflows/ci.yml)

# Aura UI — Logistics Control Tower

**[Live demo](https://aura-ui-jet.vercel.app/en)** · **[العربية](https://aura-ui-jet.vercel.app/ar)** · **[Storybook](https://aura-ui-storybook.vercel.app)**

https://github.com/user-attachments/assets/3c873730-12f4-4ed0-b7a7-f231a9005213

Aura UI is a React design system with a demo logistics operations dashboard, built as a pnpm/Turborepo monorepo with a Next.js application and a reusable component package. All shipment data is simulated.

## Highlights

- **10,000 shipments** in a sortable, filterable, virtualized table.
- **Arabic and English** with full RTL/LTR layouts, plus light and dark themes.
- **Simulated live updates** over Server-Sent Events.
- **Optimistic editing** with revision checks and rollback on failure.
- **Interactive map** on OpenStreetMap with marker clustering and a text route list.
- **Automated quality checks:** Vitest, Playwright on desktop and mobile, axe accessibility scans, and GitHub Actions CI.

## Pages

| Page | What it shows |
| --- | --- |
| Overview | KPI cards, network map, exception queue, shipment table |
| Shipments | Search, status filters, and a shipment detail drawer |
| Warehouses | Shipment count per warehouse |
| Analytics | Shipment count per status |
| Settings | Language and theme switches |

## Problems solved along the way

- Low footer contrast in dark mode, found by axe and fixed instead of disabling the rule.
- Server error on section pages: `useTranslations` inside an async component, replaced with `getTranslations`.
- Map tiles started requiring an API key, so the map moved to OpenStreetMap.
- `React is not defined` in Storybook, fixed with the automatic JSX runtime.

## Architecture

```text
aura-ui/
├── apps/
│   └── web/
│       ├── src/app/                 # Next.js App Router, locale routes
│       ├── src/features/shipments/  # Shipment data, grid, map, KPI cards
│       ├── src/components/          # Application shell and providers
│       ├── messages/                # English and Arabic messages
│       ├── e2e/                     # Playwright browser tests
│       └── src/**/*.test.ts         # Vitest unit tests
├── packages/
│   └── ui/
│       ├── src/components/          # Shared Aura UI components
│       ├── src/styles/tokens.css    # Light/dark design tokens
│       └── .storybook/              # Component documentation and controls
├── .github/workflows/ci.yml
├── pnpm-workspace.yaml
├── turbo.json
└── lighthouserc.json
```

### Monorepo and tooling

- **pnpm workspaces** manages dependencies and links `apps/*` and `packages/*`.
- **Turborepo** coordinates cached builds, linting, type-checking, and unit tests.
- **Next.js 15 App Router** serves the dashboard and locale routes.
- **Aura UI** provides shared React/TypeScript components, Tailwind utilities, and semantic CSS tokens.
- **Storybook** documents UI components with light/dark, LTR/RTL, and accessibility controls.

### Internationalization, RTL, and themes

`next-intl` handles `/en` and `/ar`, locale-aware navigation, message loading, and route generation. The document sets `lang` and `dir` from the active locale; Radix receives direction context. Layouts use logical CSS properties, and mixed-direction tracking IDs and dates are isolated with `<bdi>`.

CSS custom properties provide the shared semantic colors and theme values. `next-themes` updates `data-theme` without changing direction. Arabic uses Noto Sans Arabic; English uses Inter.

### Control Tower data flow

```mermaid
flowchart LR
  API[Next.js shipment Route Handler] --> Q[TanStack Query cache]
  G[Seeded shipment generator: 10,000 rows] --> API
  Q --> S[Search and status filters]
  S --> T[TanStack Table: sort and row model]
  T --> V[TanStack Virtual: viewport + overscan]
  V --> R[Accessible semantic shipment table]
  API --> SSE[Server-sent events]
  SSE --> Q
  Q --> M[Leaflet route visualization + marker clusters]
  M <--> P[Selected shipment state]
  P <--> R
  M --> A[Keyboard-accessible route-list alternative]
  P --> D[Shipment detail drawer + event history]
  D --> U[Optimistic patch and revision check]
  U --> API
```

The Next.js Route Handler exposes the deterministic 10,000-record shipment set. TanStack Query fetches and caches it; TanStack Table filters and sorts it, and TanStack Virtual renders only visible rows. Shipment edits validate status transitions and revisions, update the cache optimistically, and restore the previous snapshot on failure. A detail drawer shows shipment fields and an event history. The SSE endpoint simulates carrier status updates and pushes cache changes and screen-reader announcements. Leaflet is dynamically imported, clusters shipment markers, offers a hub marker filter and keyboard zoom controls, and has a synchronized textual route alternative.

**Demo backend limitation:** the API store lives in Node.js process memory. It is suitable for a single-instance demonstration only; data and event history can reset on restart and do not synchronize across serverless instances or regions. The role selector is a UI-only demonstration, not authentication or authorization. A real deployment must replace these pieces with a durable shared database, authenticated identity, server-enforced permissions, and a production event broker.

### Locale and application shell

```mermaid
flowchart TD
  B[Browser request: /en or /ar] --> I[next-intl middleware]
  I --> L[Locale App Router segment]
  L --> C[Messages + document lang/dir]
  C --> D[Radix DirectionProvider]
  D --> H[Dashboard shell]
  H --> K[KPI cards + trends]
  H --> W[Leaflet map + route alternative]
  H --> X[Shipment grid + exception dialog]
```

### CI and delivery

GitHub Actions installs from the frozen pnpm lockfile, then runs lint, type-checking, unit/integration tests, desktop/mobile Playwright browser tests, production builds, and Lighthouse CI. CI sets the mock failure rate to zero for deterministic runs; the application defaults to a 10% mock API failure rate. Vercel can deploy `apps/web` as a Next.js application from the monorepo; Storybook can be hosted as a separate static project with `pnpm build-storybook` and `packages/ui/storybook-static` as its output directory.

### Runtime configuration and security

Copy `apps/web/.env.example` to `.env.local` for local work. `NEXT_PUBLIC_APP_URL` is required in production and is used for canonical, Open Graph, sitemap, and robots URLs. `MOCK_API_FAILURE_RATE` accepts `0`–`1` (default `0.1`); `SHIPMENT_STREAM_INTERVAL_MS` accepts `5000`–`300000` (default `15000`). `NEXT_PUBLIC_TILE_URL` may configure a custom Leaflet tile template. Only public, non-secret values belong in `NEXT_PUBLIC_*`.

The Next.js config applies a Content Security Policy, HSTS, `X-Content-Type-Options`, frame denial, Referrer Policy, Permissions Policy, COOP, and CORP. The current CSP permits inline scripts/styles for the existing Next.js/Leaflet setup and is not a nonce-based strict CSP. Review tile origins, analytics, HSTS scope, and CSP reporting/nonce strategy against the target deployment before launch. Open Graph/Twitter metadata, localized canonical links, `sitemap.xml`, and `robots.txt` are provided.

## Accessibility

The implementation includes semantic landmarks, a skip link, focus-visible styling, native filter controls, sortable table headers, screen-reader result counts, keyboard-selectable rows, Radix dialog focus management, reduced-motion support, bidirectional text isolation, and an accessible route list alternative for the map. Automated axe checks run against English, Arabic, and dark theme routes.

**This project is not represented as WCAG 2.1 AA certified.** Automated checks cover rendered pages and the implemented interactions, but manual screen-reader testing (NVDA/VoiceOver), full keyboard review, zoom/reflow validation, and an expert audit of the interactive map and all future workflows remain necessary before making a conformance claim.

## Performance

- Shipment data is deterministic and local; no API round trip is required.
- TanStack Virtual renders only the viewport plus a small overscan buffer.
- Leaflet is loaded on demand through a client-only dynamic import.
- KPI sparklines are decorative, have animation disabled, and expose their trend context as text.
- Bundle analysis is available through `pnpm --filter @aura/web analyze`.
- Lighthouse CI collects English and Arabic routes and enforces accessibility, with performance and other categories reported as warning-level budgets.

## Development

Requirements: Node.js 20.9+ and pnpm 12.

```sh
pnpm install
pnpm dev
```

Dashboard URLs: `/en` and `/ar`.

```sh
pnpm storybook       # Component workbench
pnpm lint            # ESLint
pnpm typecheck       # TypeScript
pnpm test            # Vitest unit tests
pnpm test:e2e        # Playwright desktop + mobile flows and axe checks
pnpm build           # Next.js and Storybook production builds
pnpm build-storybook # Storybook static output
```

Playwright requires Chromium. Install locally with:

```sh
pnpm --filter @aura/web exec playwright install --with-deps chromium
```

## Test and validation record

Recorded during initial development. The CI badge at the top shows the current status of `main`.

| Check | Command | Result |
|---|---|---|
| Frozen install | `pnpm install --frozen-lockfile` | Passed — lockfile verified |
| ESLint | `pnpm lint` | Passed |
| TypeScript | `pnpm typecheck` | Passed |
| Unit/integration tests | `pnpm test` | Passed — 44 tests |
| Playwright + axe | `pnpm test:e2e` | Passed — 36 tests across desktop Chromium and mobile Chromium |
| Production monorepo build | `NEXT_PUBLIC_APP_URL=https://aura.example MOCK_API_FAILURE_RATE=0 SHIPMENT_STREAM_INTERVAL_MS=300000 pnpm build` | Passed — Next.js and Storybook |
| Bundle analysis | `pnpm --filter @aura/web analyze` | Passed — client, Node, and Edge reports generated |
| Lighthouse CI (production routes) | `CHROME_PATH=<Playwright Chromium> pnpm --filter @aura/web exec lhci autorun --config=../../lighthouserc.json` | Passed |

Latest Lighthouse sample: English performance **0.84**, Arabic performance **0.78**; accessibility **1.00** for both locales; best practices **0.96** and SEO **0.92** for both. Lighthouse is environment-sensitive, so treat these as a recorded local baseline rather than a universal guarantee. The production dashboard's initial route bundle is approximately **219 kB** (including shared JavaScript); profile on representative devices before setting stricter performance budgets.

## Known limitations and deployment readiness

- Axe checks cannot establish WCAG conformance; manual assistive-technology testing and review are still outstanding.
- The process-local mock API is not durable or shared across serverless instances. The 10% failure rate and SSE updates are simulation only, not a live logistics integration.
- The role selector is not access control; authentication, server-enforced RBAC, audit retention, and operational data governance are not implemented.
- Shipment data and event history are illustrative and can reset on restart. Do not send real customer or shipment data to this demo.
- OpenStreetMap tile availability, terms, and network performance depend on external providers. The route-list alternative remains available without interpreting the map.
- CSP currently allows inline scripts/styles and requires security review before a strict production policy can be claimed. Confirm custom tile origins and HSTS domain policy for the deployment.
- The demo is deployed on Vercel. Real operations would still require a durable API, data, and event service.
- The header search box is visual only; search works inside the shipment table.
- The hub filter hides hub markers only; it does not filter routes or shipments.
- This project is not WCAG 2.1 AA certified. Full manual keyboard, screen-reader, zoom/reflow, map, and expert conformance testing remains pending.

## Author

**Ibrahim Ahmed Ibrahim Eissa** · [GitHub](https://github.com/IbrahimAhmed94i)

## License

[MIT](LICENSE)
