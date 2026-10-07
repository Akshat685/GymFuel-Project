# GymFuel — Vision UI integration

The requested Creative Tim Vision UI theme and Unlumen Cursor Image Trail are integrated into GymFuel. This supersedes the earlier light design in DESIGN.md.

## Theme and layout

Original Vision UI color tokens are vendored in frontend/src/theme/vision/colors.js, with its full MIT license alongside them. visionTheme.js adapts the palette to the current MUI version. The interface uses the theme's navy cover/card gradients, blue icon tiles, rounded panels, and floating navigation across dashboard, resource pages, profile, forms, and account screens. Existing React, routes, data stores, and backend contracts remain intact.

The overview includes real record counts, a visual welcome panel, readiness calculated from four nonempty libraries, a meal distribution chart, and library setup links. The session planner uses a compact input band and two suggestion panels. Empty libraries show actions rather than invented chart data. Readiness measures initial library setup, not a customer's fitness or progress. API failures display unavailable values rather than reporting incomplete counts as zero.

## Requested cursor component

CursorImageTrail.jsx adapts the actual public Unlumen registry source, with attribution retained. Motion 14.0.0 provides enter/exit, scale, and rotation animation. Three local original SVG images cycle through the trail.

The effect is confined to the welcome panel and masked away from its main text. It preserves the normal cursor, ignores interactive controls, is decorative to assistive technology, and disables spawning for touch/coarse pointers, reduced motion, and Save-Data. It caps the active trail at six images, limits spawning to one per 80 ms, and clears after inactivity, pointer leave, or tab visibility changes.

## Sources

- Theme: https://www.creative-tim.com/product/vision-ui-dashboard-react
- Theme source and MIT license: https://github.com/creativetimofficial/vision-ui-dashboard-react
- Requested component: https://ui.unlumen.com/components/cursor-image-trail
- Public component registry: https://ui.unlumen.com/r/cursor-image-trail.json

See ASSETS.md for attribution and source-license details. No stock photography or remote image loading was introduced.

## Verification

Production build, ESLint, and nine frontend regression tests pass. Desktop 1440 x 900 and mobile 390 x 844 workflow tests cover CRUD, failed saves, zero/nested values, signup, expired sessions, focus restoration, and protected routes. They report zero unexpected errors and warnings. APIs are mocked; no MongoDB writes were made.

The dedicated verify-vision.cjs script confirms working cursor images, bounded spawning, idle removal, mobile/reduced-motion/Save-Data suppression, and an empty-library dashboard with one customer (25% setup readiness).

Full frontend npm audit after installing Motion: zero findings. Initial JavaScript remains 94,880 bytes gzip. The lazy dashboard chunk is 45,021 bytes gzip including Motion and the new dashboard UI (previous dashboard was about 2.3 KB). The sign-in bundle does not load Motion.

Evidence is saved under frontend/verification/vision-ui-2026-10-07. From frontend, run verify-platform.cjs, verify-vision.cjs, final-checks.cjs, verify-scene.cjs, and lighthouse.cjs with VERIFY_OUTPUT set to that directory. npm start serves development on port 3000; npm run preview serves the built frontend on port 3001. The static preview does not proxy API requests.

Local Chrome emulation does not certify physical phones, Safari, or a deployed environment. Account isolation and live database integration remain unchanged from the earlier project review.

### Final rendering and audit results

- Final local mobile Lighthouse on the production sign-in page: performance 78, accessibility 100, best practices 100, SEO 100. FCP 2.0 s, LCP 2.7 s, TBT 650 ms, CLS 0, total transfer 437 KiB. The preceding run scored 83/96 before the contrast and accessible-name fixes; scores vary between runs. This audit is for the public entry page, not the authenticated dashboard.
- Button text uses a slightly deeper blue than the original Vision token to meet contrast requirements. The decorative logo dot is hidden from assistive technology.
- Live 3D scene: median 60 FPS desktop/mobile emulation, 59.9 FPS under 4x CPU and 1.6 Mbps / 150 ms throttling. Transient low samples were observed (15.2 FPS mobile and 22.7 FPS at throttled startup); no sustained physical-device frame-rate guarantee is made.
- Reduced motion, Save-Data, low-end detection, disabled WebGL, context loss, offscreen pause, hidden-tab pause/resume, touch drag, and keyboard rotation/reset checks passed. Zero scene errors and warnings. Paused render counters remain frozen; the pixel comparator permits at most two color levels of compositor variation in fewer than 0.1% of pixels. Final captured paused pixels were identical.
- Original 3D assets remain unchanged; procedural scene and baked studio lighting total about 343 KB gzip.

Optional next work: organization-scoped customer access; staging database integration tests; performance profiling on physical phones.
