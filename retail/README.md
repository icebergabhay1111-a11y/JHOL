# ThreadIQ Atelier
ThreadIQ compares a shopper's reference T-shirt with published flat garment measurements and suggests a size to try first. The repository contains the Atelier, retail kiosk, demo dashboard and Validation Lab.

## Setup and run

Install Node.js 24 with npm. Open a terminal in the folder containing `package.json`. The core application and unit tests use Node and browser built-ins, so no package installation or credentials are required.

```sh
npm test
npm start
```

On Windows PowerShell, use `npm.cmd test` and `npm.cmd start` if script execution is disabled. Keep the server running and open http://127.0.0.1:8080. The other interfaces are at `/kiosk.html`, `/dashboard.html`, and `/lab.html`.

## Main demo

1. Open the [local kiosk](http://127.0.0.1:8080/kiosk.html), choose **Start fitting**, then **Agree and continue**.
2. Enter `JHOL-TEE-B` or scan the matching [demo QR](docs/demo-qr.pdf). Choose **Use chart example**, keep **Regular**, and compare. Size **L** should appear with an **8 cm** length difference.
3. Finish with feedback. Open **Demo dashboard** in the same tab to see the completed session and elapsed time. The Validation Lab shows the calculation and recorded test result.

The retail catalog uses the centimetre columns in sections 9, 10 and 13 of the [KND size guide](https://kndbrand.com/pages/size-guide). The example uses Sun-Fade Boxy M. The app flags target dimensions beyond the selected chart and shows signed differences from the reference tee. Weights and offsets are comparison settings selected by Team JHOL. Chart tolerance is 2.5 cm. Physical fit accuracy requires separate validation.

See [the build report](build-report.pdf) for data, art, motion and implementation provenance. The original synthetic charts remain in tests/fixtures.js for unit conversion and regression coverage.

## Retail demonstration
With Node.js 24, run `npm test` and `npm start`. Visit http://127.0.0.1:8080/kiosk.html. The manual path and bundled QR decoder need no package installation. The webcam needs camera permission and a secure browser context such as localhost. The experimental MediaPipe path downloads versioned runtime and model assets on demand. Manual product codes and measurements remain available without network access.

- [Demonstration guide](docs/demo-guide.md)
- [Product and pitch scripts](docs/scripts.md)
- [Current and proposed architecture](docs/architecture.md)
- [Garment provenance](docs/provenance.md)
- [Validation output](docs/validation.txt)
- [Printable QR cards](docs/demo-qr.pdf)
- [Technical report](docs/technical-report.pdf)

The validated catalogue covers sections 9, 10 and 13 of the KND size guide. The demo uses local identifiers. Feedback and measured durations are stored only as anonymous aggregates for the browser tab. The original synthetic chart files are used only by tests. The score describes closeness to the chart and has no validated physical fit accuracy.

The experimental pose camera uses MediaPipe to draw shoulder and hip landmarks and give framing guidance. It does not estimate body measurements in centimetres. Recommendation inputs come from manual flat garment measurements. Browser verification used simulated media streams and a public pose image for actual model inference. Physical webcams, scanners and retailer hardware were outside the verification recorded here.

### Reproduce browser checks
To run the optional browser test with Playwright's Chromium, run `npm install --no-save --package-lock=false playwright`, `npx playwright install chromium`, and `node tests/browser.cjs`. Set `THREADIQ_PLAYWRIGHT` to an absolute Playwright module path when using an existing installation, and `THREADIQ_BROWSER` to the browser executable when using a system browser. The optional `THREADIQ_POSE_FIXTURE` variable accepts a local copy of Google's public MediaPipe pose image to test the model with a simulated video stream. The image is outside the package.

## Build and credits

Run `npm run build:netlify` to generate `netlify-dist`. [Netlify deployment instructions](NETLIFY.md)

- KND publishes the garment measurements. [Data provenance](docs/provenance.md)
- The illustration comes from the earlier Team JHOL Atelier design. GetLayers Baseline informed the scroll reveal. [Atelier reference](https://candid-cobbler-ca362f.netlify.app/) · [GetLayers Baseline](https://www.getlayers.ai/layer/baseline)
- The QR reader bundles jsQR and its upstream license. The optional pose feature retrieves Google MediaPipe runtime and model files at pinned versions. [jsQR license](vendor/jsQR-LICENSE.txt) · [MediaPipe Pose Landmarker](https://developers.google.com/edge/mediapipe/solutions/vision/pose_landmarker/web_js)

[Codex evidence pack](docs/codex-evidence.md)

