# ThreadIQ — The Fit Edit (v3.0)

A polished, offline-capable research prototype for JHOL's fit intelligence concept.

## Quick start

1. Extract the complete ZIP (including `assets/`).
2. Open `index.html` for Fit Studio, garment library, wash simulations and reports.
3. Camera Scan requires localhost or HTTPS. In the extracted folder, run:
   `python -m http.server 8000`
   and open `http://localhost:8000` in Chrome.
4. Camera Scan requires internet to load MediaPipe Tasks Vision and model files, and explicit camera permission. Pose estimation runs in-browser after model load.

## Design

Original bespoke editorial fashion interface, visually inspired by the "Virtual Fitting" / fashion ecommerce category on MotionSites Studio. No MotionSites source code or protected visual assets have been copied. Original overshirt artwork drawn as a bundled SVG. Interface uses DM Sans, Manrope, Playfair Display via Google Fonts (system font fallbacks work offline). No user photos or remote photography is required.

## Features retained from v2

- Live camera preview and pose/segmentation inference
- Guided front and side outline captures (experimental, clothing boundaries only)
- Measurement-entry fit scoring with adjustable fit preference
- Wash scenario comparisons and garment data editor
- Private on-device, opt-in report history and JSON export
- Print-to-PDF report

## Limitations and privacy

The camera output estimates an *outer clothing silhouette*, not actual measurements underneath opaque or loose clothes. The shrinkage model and catalog measurements are illustrative. Results are not scientifically validated and should not be treated as a guarantee of garment fit. The prototype does not upload camera frames or require an account. Mediapipe model scripts download externally when Camera Scan starts. Reports are stored locally only with opt-in.

## Tests

Run `node tests.js`, `node scan-tests.js`, and `python smoke_camera.py` (uses mocked camera and inference and is not real-device validation).

## Publish on GitHub

1. Create a repository on GitHub, for example `threadiq` (choose Public or Private deliberately; public source can be viewed and copied by anyone).
2. On the repository page select **Add file → Upload files** and drag the **contents** of this folder into the upload area. Make sure `index.html` is at the repository root and `assets/overshirt.svg` stays in `assets/`. Commit the files.
3. To host it on GitHub Pages, go to **Settings → Pages → Build and deployment**, select **Deploy from a branch**, choose `main` and `/(root)`, and save. GitHub Pages will provide an HTTPS address once deployed. Pages availability and visibility depend on repository and plan settings.
4. Open the GitHub Pages URL on a phone. Give camera permission if your device/browser supports it.

Alternatively, with Git installed and an empty GitHub repository already created:

```bash
git init
git add .
git commit -m "Initial ThreadIQ prototype"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/threadiq.git
git push -u origin main
```

Run these commands from inside this project folder. Replace `YOUR-USERNAME` with your own GitHub username. Never paste personal access tokens into shared chats or source files.
