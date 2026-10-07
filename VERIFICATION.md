> Superseded visually by the requested [Vision UI integration](VISION_UI.md). Its current evidence is in `frontend/verification/vision-ui-2026-10-07/`.

> Latest UI pass: [7 October design refinement and measurements](DESIGN.md#verified-result). The report below records the preceding 6 October baseline; current evidence is in `frontend/verification/design-2026-10-07/`.

# GymFuel verification — 6 October 2026

Branch: `codex/gymfuel-platform-refresh`. Existing user changes were preserved before implementation. This report supersedes the earlier sign-in-only verification from 5 October.

## What was verified

- Production build: passed (`npm --prefix frontend run build`).
- Full source lint: passed with no ESLint findings.
- Frontend regression tests: 9 passed across authentication, fallback, bounded meal selection, BMI boundaries, and zero-valued nutrient validation.
- Backend tests: 7 passed covering missing/forged/expired credentials, valid JWTs, invalid auth inputs, zero/negative nutrients, category-in-use checks, and clearing meal notes, and real HTTP API contract checks with stubbed models.
- No TypeScript/typecheck script exists; this is a JavaScript project.
- Real Chrome, hardware WebGL2: model visibly renders and successive canvas screenshots differ while animating. Pausing freezes rendered pixels.
- Native touch drag, keyboard skip link, rotation/pause controls, and visibility-based stopping were checked. Hidden-document behavior uses a visibility-state simulation and event; offscreen behavior uses actual scrolling.
- At 1440×900 and 390×844: sign-in, signup, dashboard, customers, nutrition, categories, meals, profile, and dialogs were inspected. No page-width overflow. Long customer tables scroll within their own region.
- Reduced motion, Save-Data, low CPU-core detection, disabled WebGL, and forced context loss show the CSS poster and preserve form access.
- Throttled run: 4× CPU slowdown, 1.6 Mbps download, 150 ms latency.

## Workflow coverage

`frontend/scripts/verify-platform.cjs` runs against both development and production. It mocks API responses and makes no MongoDB writes. Desktop and mobile runs cover:

- Sign-in, successful signup, direct protected-route reload, logout clearing storage, and expired-session redirects.
- Dashboard customer selection and goal-based suggestions from a library too small to reach the target; selection terminates.
- Customer creation, nested emergency-contact edits, deletion, and search/no-results behavior.
- Nutrition creation, edits, deletion/cancellation, nested micronutrients, dietary restrictions, and zero macros.
- Category and meal creation/editing/deletion, category ID selection/filtering, zero nutrients, and a category-in-use rejection.
- An intentionally failed save leaves the dialog open and preserves typed values.
- Mobile navigation closes with Escape and returns focus to its trigger.

Final workflow runs report zero unexpected browser errors and zero warnings. Intentional HTTP 500/401/409 test responses are expected negative scenarios and are excluded from the unexpected-error count. Scene verification reports zero errors and zero Three.js deprecation warnings.

## Rendering measurements

The hardware Chrome scene run uses 10 draw calls and 5,120 triangles. No real-time shadows or postprocessing.

- Desktop: steady samples about 60 FPS (initial sample 53.5 FPS; median 60).
- Mobile viewport/touch emulation: 58.4–60 FPS; median 60.
- 4× CPU/network throttling: 37.8 FPS initial sample, then 59–60.4 FPS; median 60.
- Measured CLS: desktop 0.0000017; mobile 0.0000044, effectively zero.
- Adaptive DPR stays in the configured mobile 1–1.25 and desktop 1–1.5 ranges.

These are local Chrome measurements on this computer, not a physical mid-range phone certification. GPU emulation does not reproduce a phone's thermal limits. FPS instrumentation is development-only and enabled with `?sceneDebug=1`.

## Production payload and Lighthouse

Current initial JavaScript is 94,877 bytes gzip, down from 98,890 at the CRA/Router 7 checkpoint and approximately 213 KB before route splitting. Initial CSS is about 3.5 KB gzip. Vite keeps the authenticated workspace and 3D renderer out of the initial entry chunk.

The procedural 3D path consists of the lazy FuelScene chunk and studio lighting: 1,565,957 bytes raw / 342,933 bytes gzip, below the 3 MB scene budget. Optional GLB support is a separate 21,259-byte gzip chunk and is not requested for the procedural shaker. No external GLB model is transferred. Studio lighting alone is 688,128 bytes raw / 112,370 bytes gzip. Vite emits an informational large-chunk warning for the lazy renderer; measured transfer remains within the scene budget.

Final mobile Lighthouse sign-in audit on the local gzip-enabled production preview:

- Performance: **72**.
- Accessibility: **100**.
- Best practices: **100**.
- SEO: **100**.
- FCP: **2.0 s**; LCP: **2.8 s**; TBT: **1,080 ms**; CLS: **0**; speed index: **2.2 s**.
- Total page transfer in the audit: **437 KiB**.

The preceding CRA checkpoint also scored 72; scores vary between runs. The previous project's recorded baseline was 64. A score of 90 was not achieved. Initial Three.js evaluation/renderer setup remains the main cold-start cost despite smooth steady-state rendering. This local audit does not measure deployed server latency.

## Dependencies and remaining risks

- Reused Three 0.186.1, Fiber 8.18.0, and Drei 9.122.0. No added animation or postprocessing package.
- Updated Axios to 1.20.0 and React Router DOM to 7.18.4.
- Replaced react-scripts/CRA with Vite 8.3.3 and Vitest 5.0.3, modern Testing Library/jsdom, and explicit ESLint configuration. React remains 18.3.1. Tests no longer emit the old React act deprecation.
- Full frontend and backend npm audits, including dev dependencies: **zero findings each**, checked after migration. Current evidence is dependency-audit-followup.json and backend-dependency-audit.json; dependency-audit-final.json preserves the old baseline.
- Backend uses Node's built-in watch mode; unused packages and tracked generated node_modules were removed.
- ESLint 9 is pinned for React plugin compatibility and npm marks that major unsupported. A supported ESLint/plugin upgrade remains maintenance work, despite the clean current audit.
- JWT guards authenticate requests, but public registration and the shared data model remain. No tenant isolation or staff-role policy was added.
- No live MongoDB integration, deployed Vercel test, Safari/Firefox pass, or physical-device pass was performed.

## Reproduce and inspect

See `README.md` for installation, environment variables, and server commands. The development frontend runs on port 3000; static production preview runs on 3001. The preview does not proxy APIs.

From `frontend`, with the relevant servers running:

```powershell
node scripts/verify-platform.cjs
npm run verify:3d
node scripts/final-checks.cjs
node scripts/lighthouse.cjs
node scripts/bundle-sizes.cjs
```

Use `VERIFY_URL=http://127.0.0.1:3001` for mocked production workflow checks. Generated evidence is under `frontend/verification`: `platform-results.json`, `results.json`, `final-checks.json`, `sizes.json`, `lighthouse-final.json/html`, dependency audit JSON, and desktop/mobile screenshots. Older `stage1`, `stage3`, and `lighthouse.report` files are historical and are not evidence for this refresh.

Assets and license details are in `ASSETS.md`. The model, label, and poster are original; the generated studio environment and renderer libraries use MIT-licensed Three.js tooling.
