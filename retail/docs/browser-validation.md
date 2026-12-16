# Browser verification

Run on 15 December 2026 with headless Microsoft Edge and Node 24.21.0. The browser drove the actual app served from a local Node process.

| Check | Result | Evidence type |
|---|---|---|
| QR identification and cleanup | JHOL-TEE-B resolved to Loose Drop-Shoulder Tee, then the video stream cleared | Real jsQR decoder, generated card pixels, simulated camera stream |
| MediaPipe torso display and cleanup | Torso landmarks drew on the canvas, then the video stream cleared | Real pretrained Pose Landmarker Lite in Edge, Google pose image supplied as a simulated camera stream |
| Camera denied | Kiosk displayed the manual fallback | Simulated permission denial |
| 375 px and 1280 px kiosk | Consent, unknown code, keyboard scanner input, strict decimal validation, L recommendation, ranking and finish | Real browser with simulated scanner keystrokes |
| Dashboard | Recorded one Yes response after finishing and retained the totals in the same tab | Real browser session |
| Privacy reset | Form cleared on finish and on the two-minute inactivity timer | Real browser with a controlled clock |
| Atelier and Validation Lab | Expanded chart stayed open after editing a measurement. Lab showed the expected and actual result | Real browser |
| Physical camera, USB scanner, printed QR and mirror | Awaiting rehearsal on the intended equipment | Hardware unavailable for this run |
| Fit or store impact | Awaiting an independent shopper or retailer trial | No field trial |

Pose fixture source: https://storage.googleapis.com/mediapipe-assets/pose.jpg . The ZIP contains generated QR fixture data only.

`npm test` independently checks the 18 original test cases plus eight retail cases. The raw output is in [validation.txt](validation.txt). Browser checks run separately with `node tests/browser.cjs`.
