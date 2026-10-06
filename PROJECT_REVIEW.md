# GymFuel project review — 6 October 2026

## Context and preservation

Inspected the frontend routes, components, styles, Redux slices, API contracts, backend routes/controllers/models, package scripts, assets, deployment configuration, and Git state before editing. GymFuel is treated as a shared gym/coaching workspace, because its current data model has neither account ownership nor organization roles.

The starting branch was `main` at `1207d10`. Existing uncommitted dashboard, signup, and dark-theme work was preserved in checkpoint `a083741` on `codex/gymfuel-platform-refresh`. No production data was changed, and no deployment, push, or merge was performed.

## Keep

- React 18, React Router 6, Redux Toolkit/Persist, Express, Mongoose, npm, and the existing deployment layout.
- Customer, nutrition, category, meal-plan, authentication, and profile workflows.
- The blue GymFuel identity and the user's direction toward dark surfaces.
- The existing procedural live shaker, locally baked lighting, lazy scene loading, and accessibility fallbacks.

## Fix

- Dashboard meal selection used an unbounded loop when a library could not meet a protein target. Selection now exhausts a finite queue and uses each food at most once.
- Login expected top-level profile fields, while the API returns `user`. The frontend now matches that response. Registration uses the actual `/api/auth/register` endpoint and consistent password validation. Email lookup also supports earlier mixed-case addresses.
- Logout left a local token behind. Logout and expired API sessions now clear local identity and Redux data, and protected routes redirect. Old persisted customer data is discarded during migration; only authentication is persisted.
- Data routes previously lacked JWT checks. All four data routers now require a verified HS256 bearer token. This is authentication, not tenant isolation; see limitations below.
- Meal/category reducers stored response envelopes instead of records. They now normalize the actual controller responses.
- Several forms reported success before saving, rejected zero nutrient values, lost nested edits, or hid server errors. Shared dialogs await fulfilled requests, retain failed drafts, disable duplicate submissions, support cancellation, and report useful errors.
- Customer/nutrition/category updates now run model validators. Nutrient schemas reject negative values. Notes can be cleared. Category deletion checks for referenced meals, and meal writes require an existing category. These checks are not transactional against concurrent category/meal requests.
- BMI boundary labels were corrected and adult-only input gating added. The unsupported fixed weight-change timeline was removed. Existing protein factors are explicitly identified as planning assumptions.
- Mobile navigation now includes all routes and sign-out, restores focus on closing, and supports Escape. A broken profile image and profile logging were removed from the active page.

## Improve

- A single dark-blue palette, consistent typography, quieter surfaces, clearer page headings, real counts, useful links, searchable records, empty states, retry actions, and accessible forms.
- Customers retain all original fields in a scrollable table; the page itself stays within the viewport. Nutrition and meals use responsive cards with real macros, serving sizes, and details.
- Lazy authenticated layout and route chunks. Removed global loading of Bootstrap, duplicate Material Dashboard CSS, its source map, icon-font styles, and remote font imports from the active application. Legacy source files remain for reference but are not imported by the new route tree.
- Login/signup share the workspace palette and product-specific coaching copy. One 3D idea anchors the sign-in page: the blue shaker with physical materials, studio lighting, pointer highlight, inertia, native-scroll camera movement, and HTML rotate/pause/reset controls.
- A short product workflow section uses progressively enhanced native CSS scroll animation. No scroll library, scroll interception, particles, competing 3D scenes, or postprocessing was added.
- Optional GLB loading and animation support now load only when a model URL is configured.

## Main files changed

- `frontend/src/App.js`, `index.js`, `index.css`, `routes/AppRouter.jsx`: routing, lazy loading, session handling, and baseline styling.
- `frontend/src/components/workspace/AppShell.jsx`, `ResourcePage.jsx`: navigation, shared theme, accessible record editing, loading/error/empty states.
- `frontend/src/Pages/{Dashboard,Diet,DietCategory,Nutrition,Profile,Login,Signup}.jsx` and `components/CustomerManagement.jsx`: preserved workflows with refreshed presentation and corrected behavior.
- `frontend/src/styles/theme-3d.css`, `FuelLogin.css`: responsive design and motion integration.
- `frontend/src/components/fuel/{FuelHero,FuelScene,FuelModel}.jsx`: lifecycle race fix, reset control, responsive quality, optional-loader split.
- `frontend/src/lib/{api,planning}.js`, Redux auth/store, and feature slices: authenticated requests, bounded planning, normalized records and persistence.
- Backend auth/data controllers, four data routers, `middleware/requireAuth.js`, nutrient schemas, and `tests`: scoped data/authentication fixes and regression coverage.
- Browser verification scripts, README, `.env.example`, this review, `VERIFICATION.md`, and `ASSETS.md` document the delivered result.

## Dependencies and assets

Updated existing runtime dependencies to `axios@1.20.0` and `react-router-dom@6.30.6` after npm audit identified direct advisories. Added `@babel/plugin-proposal-private-property-in-object@7.21.11` as an explicit development dependency because CRA’s Babel preset imports that package without declaring it. The legacy package name is required by CRA even though Babel now prefers its transform equivalent. Reused installed `three@0.186.1`, `@react-three/fiber@8.18.0`, `@react-three/drei@9.122.0`, Playwright, and Lighthouse. WebGLRenderer fits the existing React 18/CRA application; a WebGPU migration would add compatibility work without demonstrated benefit here. The version-checked Fiber Timer adapter remains necessary for this combination.

All visible 3D geometry, the CSS poster, and label are original project assets. Studio lighting was generated locally using Three.js RoomEnvironment. See `ASSETS.md` for license details and replacement instructions.

## Remaining constraints and next work

1. **Access control:** registration is public and authenticated users share all records. Organization/account ownership, staff invitations, roles, rate limiting, and session revocation need a separately designed backend change before treating this as an isolated multi-tenant product. Sensitive customer fields make this consequential.
2. **Verification scope:** browser CRUD tests use mock responses; backend tests use validation and model stubs. Live MongoDB reads/writes and deployed Vercel behavior were not tested. A dedicated staging database should be the next integration check.
3. **Performance:** live rendering meets the measured frame-rate target in Chrome emulation, but mobile cold-start Lighthouse performance is 72. Initial Three.js work remains the main bottleneck. Actual mid-range phones, Safari, and Firefox still need device coverage.
4. **Toolchain:** CRA 5 emits existing Node/Browserslist warnings, and the older Testing Library emits a React test `act` warning. JavaScript has no configured standalone typecheck. A scoped toolchain/dependency modernization is preferable to an untested bulk upgrade. The repository also already tracks backend `node_modules`; cleaning that history and packaging is separate work.

The final frontend `npm audit --omit=dev` reports 107 dependency findings: 6 low, 17 moderate, 80 high, and 4 critical. Counts include inherited build/server tooling because CRA is declared in production dependencies; they are not proof of browser exploitability. The Axios finding and high React Router findings were addressed. A moderate React Router finding and CRA-related findings remain. A full dependency remediation and reachability review is still needed; this refresh is not a clean security bill of health. The backend audit additionally reports 11 findings: 1 low, 3 moderate, 5 high, and 2 critical. Backend dependencies were not upgraded in this frontend refresh; its tracked dependency directory also needs repository cleanup. Machine-readable details are in `frontend/verification/dependency-audit-final.json` and `backend-dependency-audit.json`.

Optional next upgrades: a staging integration suite with isolated database fixtures; organization-scoped access and staff roles; a measured CRA migration plus a branded, optimized GLB if art direction calls for one.
