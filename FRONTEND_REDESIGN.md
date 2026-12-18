# GymFuel frontend review

December 2026 · React 18, React Router 7, Redux Toolkit and Vite 8

GymFuel is a shared coaching workspace. The primary task is preparing for a customer session. A coach looks up a record, checks preferences, reviews foods and compares meals for maintenance and a weight goal. The redesign keeps those tasks and the existing Express API. Browser test data lives in the verification scripts.

## Design decisions

The original login placed the bottle below the pitch. The overview repeated navigation and counts before the planner. Dense customer details and long edit forms competed for space on narrow screens. I considered a quiet training journal, a photography-led sports campaign and a shaker-led product design. The third gave GymFuel the strongest identity on entry and left room for quieter reading and editing after sign-in.

The sign-in view pairs a cobalt shaker with monochrome chalk. A single sports photograph introduces the dashboard. Lime marks primary actions on dark surfaces. Warm white surfaces, DM Sans and visible units make names and amounts easier to compare. Barlow Condensed is reserved for the brand and short headlines. Colors, spacing, radii, type, elevation, focus and motion tokens live in [index.css](frontend/src/index.css). The [MUI theme](frontend/src/theme/visionTheme.js) aligns overlays with the same system.

The design study considered product focus, application hierarchy and progressive disclosure. [Apple](https://www.apple.com/airpods-pro/) · [Linear](https://linear.app/now/how-we-redesigned-the-linear-ui) · [Stripe](https://stripe.com/payments)

## Coverage

| Screen | What changed |
| --- | --- |
| Sign in · `/` | Split campaign and form, compact phone layout, password visibility, keyboard skip link, registration feedback, internal return path and workflow guide. |
| Registration · `/signup` | Shared `CoachAccess` form, password length and byte checks, visible shared-access notice and sign-in handoff. |
| Overview · `/dashboard` | `VisionOverview` shows the current account, four linked totals, setup progress and a category chart calculated from real records. The chart highlights a category’s share on hover or keyboard focus. Its legend links to the matching meals. |
| Session planner | `SessionPlanner` resets the previous customer’s choices on change. It shows adult BMI when available, compares maintenance and goal servings, and totals protein against each estimate. The existing factors, bounded selection and meal order remain. The chosen kg amount is for discussion. It does not change the formula. |
| Customers · `/customers` | Search by name, email or phone. Filter by goal or sort alphabetically. Select a name to expand contacts, membership dates and notes. Rows become cards on smaller screens. The editor groups fields and normalizes stored dates. |
| Nutrition · `/nutrition` | Food thumbnails, food-type filter, serving values, macro energy strips, expandable nutrient details and dietary restriction controls. The nutrition and meal libraries support sorting by name, calories or protein and switching between grid and list layouts on larger screens. |
| Diet categories · `/dietcategory` | Category cards show meal counts, average calories and protein per saved meal when available. Each links to the filtered meal library. Deleting a category still shows the server’s conflict response when meals depend on it. |
| Meal plans · `/diet` | Photo cards show serving sizes, calories, nutrients, goals and notes. Open a photo to read the full notes and preview nutrition for ½, 1, 1½ or 2 servings. Closing the preview clears the local serving choice. Goal filters show counts and preserve browser history. Switching categories reuses loaded meals. |
| Profile · `/profile` | Account identity, email copy with success and failure feedback, shared-access guidance and return to overview. |
| Navigation and feedback | `AppShell` combines a collapsible rail, mobile drawer, breadcrumb, account shortcut, sign-out and footer. `Brand`, `Notice`, `Busy` and `RouteMessage` cover loading, success, warning, request failure, 404 and render failure. |
| Record workflows | `PageHeading`, `ResourcePage`, `RecordList`, `Macros` and `RecordDialog` share search, facets, 12-record pages, loading, empty and retry states, validation, nested edits, error recovery and delete confirmation. The dialog preserves failed drafts. |

Source lives under [Pages](frontend/src/Pages), [components](frontend/src/components) and [styles](frontend/src/styles). Earlier unused template files are outside the active route tree. No new backend endpoints, recovery flows, user roles or sample accounts were introduced.

## Motion and access

- CSS handles page entry, headline timing, press and hover feedback, notifications, chart growth and a progressive scroll reveal in the workflow guide. Normal document scrolling and native anchors remain available.
- `Choice` keeps the native select and keyboard controls. Browsers with customizable select support and a fine pointer get a styled menu. Touch devices retain their system picker. The first Escape closes an open menu and the next dismisses the dialog.
- MUI manages drawer and dialog transitions, focus containment, Escape and restoration. Controls have keyboard labels, visible focus and accessible feedback. Saved records stay in the Redux slices. Only the existing account state is persisted. Rehydration clears obsolete busy and error flags.
- Motion runs the bounded image trail only in the overview banner. It clears on idle and skips touch, reduced motion and data saver. The banner and forms remain usable without animation.
- The existing procedural shaker and transparent poster were retained. The larger stage uses studio lighting, a ribbed lid, flip top, handle, movement with drag inertia, keyboard rotation, pause and reset. The scene loads separately when visible. Rendering stops when hidden, offscreen or paused. The poster covers loading, reduced motion, constrained devices, data saver, unsupported graphics and lost context. The mobile stage uses a smaller poster when appropriate and avoids multisample antialiasing.
- The API client limits automatic token attachment to relative application API requests, excludes authentication calls and clears an expired session only when its bearer value matches the current token. It gives separate messages for network failures, timeouts, rate limits, permission errors and server faults. The active UI renders data through React text bindings.

Implementation references include [MUI dialogs](https://mui.com/material-ui/react-dialog/), [Motion accessibility](https://motion.dev/docs/react-accessibility), [React Three Fiber performance](https://r3f.docs.pmnd.rs/next/advanced/scaling-performance) and [Three.js cleanup](https://threejs.org/manual/en/cleanup.html).

## Packages and assets

- Added `@fontsource-variable/dm-sans` and `@fontsource/barlow-condensed` 5.3.1 for local typography. Added development-only `axe-core` 4.14.1 for browser checks and `prettier` 3.10.3 for formatting. See [asset notes](ASSETS.md) for artwork and licenses.
- Updated `react-router-dom` 7.18.4 → 7.18.8, Vite 8.3.3 → 8.4.4 and compatible lockfile dependencies for security fixes. The frontend npm audit reported zero findings at review time.
- Removed unused `animate.css`, `bootstrap-icons`, `chart.js`, `react-chartjs-2`, `react-hook-form`, `react-modal` and the direct `redux-thunk` dependency. The existing Redux Toolkit middleware remains.
- Kept Three.js 0.186.1, Fiber 8.18.0, Drei 9.122.0 and Motion 14.0.0. No additional runtime animation engine was required.

## Initial redesign measurements and trade-offs

These measurements predate the workspace food artwork and form updates. Mobile Lighthouse ran on the local production sign-in page in Chrome. One baseline and one final lab run. Both used the static poster path. Results can vary with machine load.

| Measure | Before | After |
| --- | ---: | ---: |
| Performance | 100 | 98 |
| Accessibility / best practices / SEO | 100 / 100 / 100 | 100 / 100 / 100 |
| First contentful paint | 1.4 s | 1.5 s |
| Largest contentful paint | 1.6 s | 2.3 s |
| Total blocking time | 60 ms | 20 ms |
| Cumulative layout shift | 0 | 0 |
| Transferred | 153 KiB | 218 KiB |
| Entry JS, gzip | 94,904 B | 97,741 B |
| App shell JS, gzip | 8,559 B | 8,263 B |
| Dashboard JS, gzip | 45,021 B | 44,403 B |
| Lazy 3D JS, gzip | 231,562 B | 230,125 B |

The artwork and two fonts increased transfer and paint time. A responsive shaker poster reduced the intermediate 252 KiB mobile result to 218 KiB. The final build still warns about the deferred 3D chunk at roughly 878 kB minified. A device that loads WebGL also requests studio lighting. Field INP and real-device frame rate were not measured.

Chrome SwiftShader recorded 11 draw calls and 8,336 triangles. Desktop samples were about 12–18 fps and phone-sized samples about 36–59 fps. These are software results from a development build. ReadPixels warnings appeared during capture. An early run also logged a framebuffer warning that did not recur in the final scene run. A physical GPU is still needed to assess the 60 fps target.

### Three review passes

1. Compared matching desktop and phone captures. Moved the athlete away from the greeting, adjusted headline scale and spacing, darkened the mobile chalk behind text and added room for the shaker controls.
2. Tested touch drag, keyboard controls, reset, hidden-tab and offscreen suspension, context loss, disabled WebGL, reduced motion, data saver, a constrained device and a 4× CPU slowdown with 1.6 Mbps throughput and 150 ms latency. Adjusted canvas sizing and mobile rendering.
3. Fixed lost return paths after skip navigation and mismatched accessible labels. Checked failure recovery, filter history, long names, pagination, a short landscape dialog, route refresh and repeated actions. Rechecked the optimized build.

Chrome and Edge passed the layout matrix on all eight routes and a missing URL at 320, 360, 375, 390, 430, 768, 820, 1024, 1280, 1366, 1440, 1536, 1920 and 2560 px. No horizontal page overflow was detected. Automated axe checks at 390 and 1440 plus the customer dialog reported zero violations in the selected WCAG A/AA rules. This is partial accessibility coverage. A manual screen-reader review, Safari, Firefox and physical phones remain unverified.

The desktop and phone workflow checks exercised registration, login, logout, expiry, protected routes, planner comparisons, record creation, editing and deletion, zero nutrient values, conflict errors, failed saves, search, menu focus and cancellation. The browser intercepted API requests with test fixtures. The copy test used a test clipboard. The seven backend tests used existing test doubles. No live database operations were tested. Lint, 12 frontend tests, seven backend tests and the production build passed. The JavaScript project has no separate type-check script.

## Run and verify

Use Node 24.15 or newer within the 24.x line. Verification used 24.24.0. From the repository root, install with npm and configure a development-only database as described in the [README](README.md).

```powershell
npm --prefix frontend ci
npm --prefix backend ci
npm --prefix frontend run lint
npm --prefix frontend test
npm --prefix backend test
npm --prefix frontend run build
```

Run `npm --prefix backend run dev` and `npm --prefix frontend start` in separate terminals. The frontend at http://127.0.0.1:3000 proxies API requests to port 5000. For a frontend-only static preview, run `npm --prefix frontend run preview` on port 3001.

For browser verification with both frontend servers running and Chrome installed, open another PowerShell terminal at the project root. Choose a fresh evidence directory.

```powershell
Set-Location frontend
$env:VERIFY_OUTPUT = 'verification/review-' + (Get-Date -Format yyyyMMdd-HHmmss)
New-Item -ItemType Directory -Path $env:VERIFY_OUTPUT | Out-Null
$env:VERIFY_URL = 'http://127.0.0.1:3001'
node scripts/verify-platform.cjs
node scripts/verify-vision.cjs
node scripts/verify-layout.cjs
node scripts/bundle-sizes.cjs
node scripts/lighthouse.cjs
$env:VERIFY_URL = 'http://127.0.0.1:3000'
npm run verify:3d
node scripts/final-checks.cjs
```

Set `$env:CHANNEL = 'msedge'` before the layout check for Edge. Set `$env:SOFTWARE = '1'` before the last two checks to use software WebGL in the local isolated browser.

## Before using real customer information

All registered accounts share access to the same workspace. Keep the portfolio demonstration on sample data. Enforce account or team isolation at the API, address the existing backend dependency findings, rotate previously exposed credentials and review browser token storage before onboarding real customers. The frontend redesign does not change server permissions. Nothing was pushed or deployed.
