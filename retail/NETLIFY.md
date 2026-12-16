# Deploy ThreadIQ Round 2 Retail

## Upload the production folder

1. Sign in to your Team JHOL Netlify account and select the intended team. For a new project, open [Netlify Drop](https://app.netlify.com/drop). For an existing ThreadIQ project, open its **Deploys** page and use that project's manual deploy dropzone.
2. Extract `ThreadIQ-Netlify-Production.zip`. Upload the extracted folder that contains `index.html`, `_headers` and `_redirects` at its top level. If using the local checkout, upload `netlify-dist` from `npm run build:netlify`.
3. Open the HTTPS URL shown by Netlify and check the four interfaces below. No environment variables, database, Functions or backend deployment are required.

| Interface | Production URL path |
|---|---|
| Atelier | `/` |
| Retail kiosk | `/kiosk.html` or `/kiosk` |
| Retailer dashboard | `/dashboard.html` or `/dashboard` |
| Validation Lab | `/lab.html` or `/lab` |

The build copies existing files from an explicit publish list. The public folder contains the app, Netlify rules, public reports and QR codes. Tests, backend source, backups, archives, private configuration and the local TLS preview are outside that folder.

## Deploy from Git

Connect the intended repository using **Add new project → Import an existing project**. On the codex/threadiq-retail branch, use `retail` as the base directory. Leave the base directory at the repository root if it contains ThreadIQ directly. Use `npm run build:netlify` as the build command and `netlify-dist` as the publish directory. The included `netlify.toml` declares these values and Node 24. For an authenticated Netlify CLI session already linked to the correct project, run `npm run build:netlify`, then `netlify deploy --prod --dir netlify-dist`.

## Verify the HTTPS deployment

1. Visit `/kiosk.html` in a standalone tab with a webcam. Start a fitting, accept the session information, then select **Allow camera and scan code**. Allow camera access and scan the **JHOL-TEE-B** card from `/docs/demo-qr.pdf`. Confirm that the camera stops when the garment is selected.
2. On the measurement step, explicitly start the experimental pose camera. Confirm shoulders and hips render as landmarks and **Stop camera** releases the stream. This feature needs access to jsDelivr and Google Cloud Storage. Manual measurements work without those hosts.
3. Choose **Use chart example**, leave **Regular** selected and compare. Expect **L**, with an **8 cm** length difference. Finish with **Yes**. Confirm the session clears. Open the demo dashboard in the same tab and check that the count, size, feedback and measured duration update.
4. Use the camera permission menu to deny access and repeat the scan step. Confirm the kiosk offers manual entry. Enter `JHOL-TEE-B` to continue.
5. Open `/lab.html` and confirm the summary shows the 26 passing checks. Open the technical PDF and QR sheet, and verify the layout on desktop and mobile. Confirm `/.env`, `/server.js` and `/tests/browser.cjs` return 404.

The browser suite can also target a deployed URL. Set `THREADIQ_BASE_URL` to the HTTPS origin, then run `node tests/browser.cjs` from the source checkout with Playwright available. The suite uses a fake media device and simulated QR footage. Set `THREADIQ_POSE_FIXTURE` to a local copy of the [Google MediaPipe pose fixture](https://storage.googleapis.com/mediapipe-assets/pose.jpg) to exercise actual inference. The hardware steps above check the browser prompt and the equipment you will use for the demonstration.
