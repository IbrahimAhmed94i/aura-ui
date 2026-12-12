# Aura UI — Logistics Control Tower

Aura UI is an enterprise-style React design system and logistics operations dashboard. It is organized as a pnpm/Turborepo monorepo with a Next.js application and a reusable component package.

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
  G[Seeded shipment generator: 10,000 rows] --> S[Search and status filters]
  S --> T[TanStack Table: sort and row model]
  T --> V[TanStack Virtual: viewport + overscan]
  V --> R[Accessible semantic shipment table]
  G --> M[Leaflet route visualization]
  M <--> P[Selected shipment state]
  P <--> R
  M --> A[Keyboard-accessible route-list alternative]
```

Mock shipments are generated deterministically with a local seeded PRNG. This keeps IDs, routes, statuses, and ETAs stable across runs and avoids network setup. The grid filters and sorts the client-side dataset and virtualizes visible rows. Leaflet is dynamically imported, displays selected logistics routes, and synchronizes selection with the table. The route-list alternative provides keyboard-operable controls and bilingual status labels.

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

GitHub Actions installs from the frozen pnpm lockfile, then runs lint, type-checking, unit tests, Playwright browser tests, production builds, and Lighthouse CI. Vercel can deploy `apps/web` as a Next.js application from the monorepo; Storybook can be hosted as a separate static project with `pnpm build-storybook` and `packages/ui/storybook-static` as its output directory.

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

The test and build results are recorded after the final verification run:

| Check | Command | Result |
|---|---|---|
| Frozen install | `pnpm install --frozen-lockfile` | Passed |
| ESLint | `pnpm lint` | Passed |
| TypeScript | `pnpm typecheck` | Passed |
| Unit tests | `pnpm test` | Passed — 2 tests |
| Playwright + axe | `pnpm test:e2e` | Passed — 22 tests across desktop Chromium and mobile Chromium |
| Production monorepo build | `pnpm build` | Passed — Next.js and Storybook |
| Bundle analysis | `pnpm --filter @aura/web analyze` | Passed — client, Node, and Edge reports generated |
| Lighthouse CI (production routes) | `CHROME_PATH=<Playwright Chromium> pnpm --filter @aura/web exec lhci autorun --config=../../lighthouserc.json` | Passed |

Latest Lighthouse sample: English performance **0.76**, Arabic performance **0.81**; accessibility **1.00** for both locales; best practices **0.96** and SEO **1.00** for both. Lighthouse is environment-sensitive, so treat these as a recorded local baseline rather than a universal guarantee.

## Known limitations

- Axe checks cannot establish WCAG conformance; manual assistive-technology testing and review are still outstanding.
- OpenStreetMap tile availability and external tile network performance depend on the viewer's connection. The route-list alternative remains available without interpreting the map.
- Shipment data, KPI values, and route statuses are illustrative mock data, not a live logistics feed.
- The Vercel deployment is configuration-ready but requires a Vercel project/account and deployment credentials.
