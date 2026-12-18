# GymFuel

A React coaching workspace with a live Three.js shaker, customer records, a nutrition library, diet categories, and meal planning. The frontend uses React 18, React Router 7, Redux Toolkit, Vite 8, and npm; the API uses Express and MongoDB.

## Local development

Use Node.js 24.15 or newer within the Node 24 release line. Install each application's dependencies:

```powershell
npm --prefix frontend ci
npm --prefix backend ci
```

Create `backend/.env` from `backend/.env.example` only if you do not already have one. Set a development MongoDB URI and a long random `JWT_SECRET`. Keep credentials out of Git.

In two terminals:

```powershell
npm --prefix backend run dev
```

```powershell
npm --prefix frontend start
```

Open http://127.0.0.1:3000. The frontend proxies `/api` to http://127.0.0.1:5000. Create an account, then sign in. Data routes require a bearer token. All registered accounts currently share the same workspace; account isolation and staff roles are not implemented.

## Food photos

Use **Upload photo** when adding or editing a meal or nutrition item. Choose or drop a JPG, PNG or WebP up to 10 MB. You can preview, replace, remove or undo a photo change before saving. Removing a photo restores the built-in artwork. Photos are visible to signed-in users in the shared workspace.

The browser reduces large images before upload. Express validates the image with Sharp and saves a metadata-free WebP up to 1200 pixels on its longest side in the same MongoDB document. The library loads photos separately through authenticated requests. Existing records need no migration. Deploy the updated backend and frontend together.

## Build and verify

```powershell
npm --prefix frontend run build
npm --prefix frontend run lint
npm --prefix frontend test
npm --prefix backend test
node frontend/scripts/verify-photos.mjs
```

The photo check uses the frontend build, local Chrome and the Express food routes with temporary in-memory records. It does not connect to MongoDB.

For browser verification, install Google Chrome and start the frontend. From `frontend`:

```powershell
node scripts/verify-platform.cjs
npm run verify:3d
```

`verify-platform.cjs` mocks APIs and exercises record workflows without touching MongoDB. `verify:3d` measures live rendering and tests fallbacks. Screenshots and machine-readable reports are written to `frontend/verification`.

For a static production preview, run `npm --prefix frontend run preview` after building and open http://127.0.0.1:3001. This preview serves the frontend only; it does not proxy the API. Set `VERIFY_URL=http://127.0.0.1:3001` to run mocked production workflow tests. From `frontend`, `node scripts/lighthouse.cjs` audits the production preview. `node scripts/final-checks.cjs` needs both development and preview servers.

## Design and project review

- [Current frontend design, test coverage and performance](FRONTEND_REDESIGN.md)
- [Earlier Vision UI theme and cursor trail](VISION_UI.md)
- [Earlier design refinement](DESIGN.md)
- [Project review and implementation notes](PROJECT_REVIEW.md)
- [Earlier measured verification results](VERIFICATION.md)
- [Asset provenance and one-line GLB replacement](ASSETS.md)

The scene runs live in WebGL2, with lazy loading, a local WebP shaker poster, responsive quality, touch/keyboard controls, and reduced-motion support. It does not use video, GIFs, external fonts, or downloaded models. Optional GLB loading is isolated in its own chunk.

To keep browser evidence separate from earlier runs, set `VERIFY_OUTPUT` to an existing output folder (for example `verification/design-2026-10-07`). Scene and workflow scripts create that folder automatically.
