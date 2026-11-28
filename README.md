# ThreadIQ — The Fit Edit / Motion Studio v4.0

A responsive editorial fashion technology prototype for **JHOL**, with a new interactive menswear motion illustration, clothes switching, scanning visuals, a visual washing experiment and the original fit/AI-camera modules.

## Run locally

```bash
python -m http.server 8000
```

From this folder, open <http://localhost:8000>. The dashboard and interactive motion demo also work by opening `index.html` directly. The **Camera Scan** needs a secure origin (`https://` or `localhost`), camera permission and internet access to load the MediaPipe model. Real-device validation remains outstanding.

## New in v4

- A **fashion model motion stage**, hand-drawn as original SVG (not AI-generated photography or copied website templates).
- **Three distinct illustrated outfits**: field jacket, studio knit and everyday tee. Switch using numbered swatches. They also auto-cycle approximately every 6.5 seconds while the page is in view.
- Subtle **pose motion, simulated scanning sweep, measurement callouts, look transitions** and pointer parallax on supported devices.
- **Pause motion** control; automatic animation is disabled when the operating system requests reduced motion. Animations stop progressing when the tab or overview page is hidden.
- An interactive, clearly labelled **illustrative washing experiment** with a slider that changes the garment diagram from 0 to -3.5% width and 0 to -2.2% length. **These are made-up example values for visualization, not an experimentally validated shrinkage model.**
- Scroll reveal for the new section and an accessible mobile layout.

## What stays working from v3

- Manual measurements and fit comparison across garment sizes.
- Experimental two-view **outer clothing silhouette** estimation from camera frames, using MediaPipe. **Not body measurement.**
- Editable garment database, washing-condition simulations, reports and opt-in device-local history.
- Camera runs locally with no camera-frame saving/upload from the app; scripts/models are downloaded from third parties when scanning starts.

## Tests

```bash
node tests.js
node scan-tests.js
node motion-tests.js
python validate-motion.py
```

`python smoke_camera.py` tests the scanner only with *mocked* camera/inference; actual camera/device accuracy testing is still needed. Browser visual tests were restricted by the local test environment; do not interpret source checks as cross-device visual validation.

## GitHub & Pages

The latest code is in `icebergabhay1111-a11y/JHOL`. To host the application publicly, go to **Settings → Pages → Build and deployment**, select **Deploy from a branch**, choose `main` and `/(root)`, then save. On a compatible plan/configuration, the intended Pages URL is <https://icebergabhay1111-a11y.github.io/JHOL/>. This URL is not active until deployment finishes.

## Notes

This is a research/demo prototype, not production-grade clothing measurement. Fit score is a heuristic, not a probability. Catalog and shrinkage data are illustrative. Neither Motion Studio nor Camera Lab should be used to make claims about a person's body or precise clothing fit. SVG art was drawn specifically for ThreadIQ; no MotionSites template or protected photography is copied.