# ThreadIQ contributor guide

- Use Node.js 24. Run `npm test` for the dependency-free engine and retail suite, `npm start` for the local server, and `npm run build:netlify` for the static publish folder.
- Keep the four browser entry points at `index.html`, `kiosk.html`, `dashboard.html`, and `lab.html`. Reuse the catalogue and scoring engine in `src/data` and `src/engine`.
- Keep measurement and camera data local to the kiosk session. Dashboard totals contain aggregate demo events and do not represent retailer analytics from a live deployment.
- Cite the source and measurement definitions for garment chart changes. Keep generated validation counts tied to actual test runs.
- Preserve the explicit publish list in `deploy/build.mjs`. Keep credentials, recordings, backups, generated ZIPs, and private workspace files out of commits and deploys.
