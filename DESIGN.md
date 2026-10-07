> Superseded visually by the requested [Vision UI integration](VISION_UI.md). Its current evidence is in `frontend/verification/vision-ui-2026-10-07/`.

# GymFuel design refinement — 7 October 2026

The interface now uses a warm paper background, white content surfaces, a navy navigation rail, and cobalt actions. The sign-in page gives the live shaker its own editorial panel; the workspace prioritizes records and planning. Existing account and CRUD behavior is retained.

## Design decisions

- Compact navigation with a coherent original SVG icon set, a clear active marker, and the real signed-in user's identity.
- A connected metric strip, tabular numerals, simpler card borders, quieter tables, and consistent form controls.
- Direct product copy in place of repeated motivational headings.
- Mobile sign-in shortcut, responsive single-column forms, scrollable customer tables, and persistent dialog actions.
- Button press feedback, small hover translations, and short page entrances. Reduced motion disables CSS animation and the live scene.
- Original procedural shaker and locally baked lighting remain lazy-loaded. No stock imagery, remote fonts, or new runtime package was added.

## References and provenance

The user's references were consulted for interaction and composition ideas:

- [Animate UI Button](https://animate-ui.com/docs/components/buttons/button): restrained hover/press feedback.
- [Vengeance UI](https://www.vengenceui.com/components): intentional interactive states and model presentation.
- [Uiverse](https://uiverse.io/): focus, input, and button treatments.
- [Forge UI](https://www.forgeui.org/docs): consistent product UI components. Several projects share this name; this was the reference examined.

These are reference-informed, original CSS and React components, not installations or copied source from those libraries. The existing MUI dialog and drawer retain focus management. Asset licenses remain documented in ASSETS.md.

## Main implementation

- FuelLogin.css and Login.jsx: split composition, typography, responsive hero, and account form.
- theme-3d.css, index.css, AppShell.jsx: workspace palette, navigation, tables, cards, dialogs, and motion states.
- UiIcon.jsx: shared navigation/search line icons.
- Dashboard.jsx and ResourcePage.jsx: tighter hierarchy and clearer labels.
- verify-platform.cjs: finishes finite CSS animations before screenshots, avoiding captures during entrance transitions.

Browser workflow checks use fixture data and never write to MongoDB. Physical-device and deployed-server checks remain outside this local verification.

## Verified result

- Production build, source lint, and nine frontend regression tests passed. Backend code and dependencies were not changed in this design pass.
- Chrome at 1440 x 900 and 390 x 844: no page-width overflow; account, record CRUD, failed-save recovery, dialog actions, and mobile focus restoration passed with mocked APIs.
- Live scene: median 60 FPS on desktop, mobile emulation, and 4x CPU / 1.6 Mbps / 150 ms throttling. Initial throttled sample was 46.3 FPS. Ten draw calls and 5,120 triangles.
- Reduced motion, Save-Data, low-end detection, disabled WebGL, context loss, touch drag, keyboard controls, offscreen and hidden-tab pausing passed. Zero unexpected browser errors or Three.js warnings.
- The pause check requires a frozen frame counter and allows at most one color level of compositor dithering in less than 0.1% of decoded screenshot pixels. This avoids false failures on high-DPR Chrome screenshots; the diagnosed difference was four pixels at one color level.
- Initial JavaScript: 94,880 bytes gzip. Procedural scene plus studio lighting: 342,934 bytes gzip. No added runtime dependencies.
- Mobile Lighthouse: performance 76, accessibility 100, best practices 100, SEO 100. FCP 2.0 s, LCP 2.7 s, TBT 740 ms, CLS 0, total transfer 436 KiB. The prior local run scored 72; scores vary and these are not physical-phone results. Renderer startup remains the main performance limitation.

Current reports and screenshots: frontend/verification/design-2026-10-07/. Earlier evidence is preserved separately.
