# ThreadIQ Atelier v5 — The Fit Edit

An original, responsive and interactive fashion-tech research prototype developed for **JHOL**.

**v5 focuses on fixing the waist / hip / leg alignment** of the editorial model and polishing the site without changing the underlying Fit Studio, camera-preview research code or reports.

## Run locally

The application is a static site. Keep all files together. No build step or API key is required.

```bash
python -m http.server 8000
```

Open **http://localhost:8000** on the same computer. On Windows, `py -m http.server 8000` is an alternative. A local server is recommended for camera access; some browsers restrict camera access on `file://` URLs.

## Deploy to Netlify

1. Download the project ZIP, then **extract** it.
2. Open [Netlify Drop](https://app.netlify.com/drop).
3. Drag and drop the **extracted website folder** containing `index.html`, `v5.css`, `v5.js` and `assets/`.
4. Netlify will provide an HTTPS URL. The site will be publicly accessible unless you configure access restrictions.

You can also connect a private GitHub repository and deploy the root directory (`.`) on branch `main`, leaving the build command blank. Private repository != private deployed website.

## What's new in v5

- **New SVG model rig**: torso, pelvis, two legs, shoes, hands and head are organized into named layers. Shared reference coordinates ensure visually consistent waist, hip, leg and floor alignment.
- **Three outfits, one pose**: olive jacket, midnight knit and cotton T-shirt crossfade *without transforming the lower body*.
- **Interactive fit focus**: waist, hip and inseam guides are drawn in the *same vector coordinate system* as the model instead of separate HTML overlays. Their focus controls also work with a keyboard.
- **Responsive editorial styling**: improved spacing, model positioning, controls, contrast and motion accessibility.
- **Preserved functionality**: fit recommendations, example wash simulations, garment editing, reports, and an experimental browser camera scan.

The illustration is **not a body scan or virtual try-on** and does not represent a real person's measurements. The guides demonstrate layer registration, not detected anatomical landmarks.

## Privacy, validity and scope

- The camera needs explicit permission and downloads MediaPipe model assets from an external source when started. It estimates the **outside of clothing**, not body dimensions beneath fabric. It was **not validated on a physical camera** by this project build.
- The default garment sizes and shrinkage percentages are illustrative research data, not guaranteed fitting predictions.
- Report storage is optional and local to the device/browser. Camera frames are not uploaded by this prototype's code.
- Model illustration and UI were created as original assets. This code does **not** include proprietary GetLayers or MotionSites templates/assets or require their services.

## Project files

- `index.html`: site and embedded SVG model for interactive layer control
- `assets/fit-model-rig.svg`: standalone editable master illustration; anchor landmarks documented in comments and `data-*` attributes
- `style.css`, `motion.css`, `v5.css`: interface and motion styling
- `app.js`, `engine.js`: garment data, fit calculations, report features
- `camera.js`, `scan-math.js`: experimental scanning workflow
- `motion.js`, `v5.js`: outfit choreography, wash effect and fit-focus controls
- `tests.js`, `scan-tests.js`, `motion-tests.js`, `validate-v5.py`: regression and simulated browser tests

## Test commands

```bash
node tests.js
node scan-tests.js
node motion-tests.js
python validate-v5.py
```

`validate-v5.py` uses Playwright and Chromium, so these tests need those optional tools installed. Normal use of the website does not.

This is a product-design and research demonstration, not a clinically/retail-validated sizing system.
## GitHub version

The GitHub-hosted version also retains the earlier `motion-plus.css` / `motion-plus.js` decorative scroll effects. These are optional enhancements, separate from v5's geometry and fit-focus features.
