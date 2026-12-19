# GymFuel 3D assets

- Shaker model: original procedural geometry created for this project. No external model or texture downloads and no third-party asset attribution required. Uses the repository's licensing terms.
- The supplied 1024 × 1536 PNG at `frontend/src/images/gymfuel-shaker.png` provides the front texture for the 3D model. The sides, back and measuring scale are modeled in code. The projection in `BottleFinish.jsx` is calibrated to this image's crop and proportions.
- Login and signup use `frontend/src/images/shaker-first-frame.webp` during loading and when WebGL is unavailable. After changing the model, lighting or opening pose, run `npm run build` followed by `node scripts/render-shaker.cjs` in `frontend` with Chrome installed. Rebuild to include the new frame.
- Reduced motion keeps the model still until the user turns it. Devices without WebGL and devices using data saver keep the still image.
- Studio lighting: generated locally with Three.js RoomEnvironment (MIT license) and baked into frontend/public/fuel-studio.bin. This is a static lighting map, not a render of the model. It is 688,128 bytes raw / 112,370 bytes gzip. Rebuild it from frontend with node scripts/bake-studio.cjs; metadata is saved in studio-map.json.
- Three.js, React Three Fiber and Drei: MIT-licensed dependencies; dependency notices remain in the production bundle.

To replace the shaker, set MODEL_URL in frontend/src/components/fuel/FuelScene.jsx to a local public GLB URL. Center the asset at the origin, use Y-up, and size it to roughly 2.8 units tall. Embedded animation clips play while the scene is active. Keep the GLB at or below 1.5 MB; optimize using glTF Transform and validate any required decoder configuration. Record the replacement asset's author, URL, and license here before shipping it.

Refresh note (6 October 2026): the original procedural assets were retained. `FuelModel.jsx` now isolates optional GLB loading and animation support so decoders are not downloaded for the procedural shaker. No external artwork or models were added.

## Vision UI and cursor trail integration — 7 October 2026

- Vision UI Dashboard React by Simmmple & Creative Tim: original theme colors vendored from https://github.com/creativetimofficial/vision-ui-dashboard-react, adapted to the current MUI version in src/theme/visionTheme.js. The complete upstream MIT notice is retained in frontend/src/theme/vision/LICENSE.md. The December redesign supersedes the earlier palette and layout. The original notices remain in place.
- Cursor Image Trail by Léo / Unlumen UI: adapted from the public registry at https://ui.unlumen.com/r/cursor-image-trail.json and documented at https://ui.unlumen.com/components/cursor-image-trail. Attribution is retained in the component. The registry supplies no explicit license field. Adaptations include scoped pointer tracking, capability gates, spawn-rate bounds, idle cleanup, and JavaScript/CSS integration.
- Motion 14.0.0: runtime dependency for the requested cursor-trail animation; MIT-licensed package. It is included in the lazy dashboard chunk.
- frontend/public/trail/{strength,nutrition,fuel}.svg: original GymFuel vector illustrations created for this integration; repository licensing terms. No remote images, tracking requests, or downloaded photography.
- The December dashboard replaces the original CSS orbit with a monochrome sports image. Workspace readiness and meal distribution are derived from current records, not mock business metrics.

## December 2026 visual update

- OpenAI ImageGen generated the original campaign backgrounds. The chalk texture is in `frontend/src/images/chalk.webp` with a smaller `chalk-small.webp` for phones. The panoramic dashboard artwork is in `frontend/src/images/sprint.webp`. It depicts a fictional adult athlete. Neither image represents a customer or endorsement. FFmpeg created the local WebP encodings.
- The custom GymFuel mark is in `frontend/public/mark.svg`. Interface icons use the Lucide family via react-icons.
- DM Sans Variable and Barlow Condensed ExtraBold Italic are served locally from Fontsource packages under the SIL Open Font License. Distribution notices live in [dm-sans.txt](frontend/public/licenses/dm-sans.txt) and [barlow-condensed.txt](frontend/public/licenses/barlow-condensed.txt).

## Workspace food photography

- OpenAI ImageGen created the food illustrations for GymFuel. FFmpeg encoded the local WebP files. The pictures illustrate foods and goals. Serving sizes and nutrition values come from the saved records.
- `frontend/src/images/ingredients.webp` is a four-column sheet of 20 ingredient thumbnails. `RecordArt.jsx` maps known food names to their thumbnails and uses category icons for other foods.
- `frontend/src/images/collections.webp` contains the covers for Maintenance, Weight Gain and Weight Loss. Other categories use a neutral illustration.
- [Meal photos](frontend/src/images/meals) contains 15 dish covers and one neutral ingredient photo. Each 600 × 400 image loads on demand. The card and the serving preview use the same file.
- To add a matching cover, use the lowercase meal name with spaces replaced by hyphens and `&` expanded to `and`. For instance, `Paneer tikka rice bowl` uses `paneer-tikka-rice-bowl.webp`. Vite includes local files at build time. [MealCard.jsx](frontend/src/components/workspace/MealCard.jsx) uses `prep-board.webp` for unmatched names.
