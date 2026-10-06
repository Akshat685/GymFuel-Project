# GymFuel verification — 6 October 2026

Branch: `codex/gymfuel-platform-refresh`. Existing user changes were preserved before implementation. This report supersedes the earlier sign-in-only verification from 5 October.

## What was verified

- Production build: passed (`npm --prefix frontend run build`).
- Full source lint: passed with no ESLint findings.
- Frontend regression tests: 9 passed across authentication, fallback, bounded meal selection, BMI boundaries, and zero-valued nutrient validation.
- Backend tests: 6 passed covering missing/forged/expired credentials, valid JWTs, invalid auth inputs, zero/negative nutrients, category-in-use checks, and clearing meal notes.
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

- Desktop: steady samples about 60 FPS (initial sample 52.5 FPS; median 60).
- Mobile viewport/touch emulation: 59.1–60 FPS; median 60.
- 4× CPU/network throttling: 58.4–60.1 FPS; median 60.
- Measured CLS: desktop 0.0000017; mobile 0.0000044, effectively zero.
- Adaptive DPR stays in the configured mobile 1–1.25 and desktop 1–1.5 ranges.

These are local Chrome measurements on this computer, not a physical mid-range phone certification. GPU emulation does not reproduce a phone's thermal limits. FPS instrumentation is development-only and enabled with `?sceneDebug=1`.

## Production payload and Lighthouse

Current initial JavaScript is about 92.3 KB gzip, down from approximately 213 KB before route splitting. Initial CSS is about 3.6 KB gzip, down from about 99 KB. Sizes include the final compatible Axios/Router updates.

The procedural 3D path consists of the renderer chunk, scene chunk, and studio lighting: 1,619,269 bytes raw / 352,253 bytes gzip, below the 3 MB scene budget. Optional GLB support is a separate chunk and is not requested for the procedural shaker. No external GLB model is transferred. Studio lighting alone is 688,128 bytes raw / 112,370 bytes gzip.

Final mobile Lighthouse sign-in audit on the local gzip-enabled production preview:

- Performance: **72**.
- Accessibility: **100**.
- Best practices: **100**.
- SEO: **100**.
- FCP: **0.8 s**; LCP: **3.5 s**; TBT: **780 ms**; CLS: **0**; speed index: **1.8 s**.
- Total page transfer in the audit: **444 KiB**.

The preceding optimized run scored 70; scores vary between runs. The previous project's recorded baseline was 64. A score of 90 was not achieved. Initial Three.js evaluation/renderer setup remains the main cold-start cost despite smooth steady-state rendering. This local audit does not measure deployed server latency.

## Dependencies and remaining risks

- Reused Three 0.186.1, Fiber 8.18.0, and Drei 9.122.0. No added animation or postprocessing package.
- Updated Axios to 1.20.0 and React Router DOM to 6.30.6 after auditing direct runtime advisories.
- Explicitly declared the Babel proposal plugin imported by CRA, so clean installations do not depend on an accidental transitive package.
- Remaining frontend audit: 107 findings (6 low, 17 moderate, 80 high, 4 critical). Remaining backend audit: 11 (1 low, 3 moderate, 5 high, 2 critical). These are dependency-tree counts, not demonstrated exploit paths. Full dependency remediation remains open; see `PROJECT_REVIEW.md`.
- CRA still emits Node/Browserslist warnings. Testing Library 13 emits a React `act` deprecation in the test runner; it is not a browser/Three.js warning.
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
