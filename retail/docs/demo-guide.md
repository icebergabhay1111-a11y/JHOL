# Round 2 demonstration guide

1. From the project folder run `npm test` and `npm start` with Node 24. Open http://127.0.0.1:8080/kiosk.html on the demo computer.
2. Print [the QR cards](demo-qr.pdf). Choose Full screen, Start fitting and Agree and continue.
3. Scan JHOL-TEE-B using the webcam. If the camera is unavailable, type JHOL-TEE-B and press Enter. A USB scanner in keyboard mode can type the same value with an Enter suffix.
4. Choose Use chart example. Keep Regular selected. Compare sizes. The expected result is L. The 8 cm length gap gives a score of 1.60. Open the ranking details and show the length warning.
5. Finish with Yes or No. Show that the next session opens blank. Open Demo dashboard in the same tab to show the real session total and measured duration.
6. Open Validation Lab. Show the KND sources, expected and actual examples, and recorded test count.
7. Optional pose segment. In a new kiosk session select a garment. Open Experimental pose camera and explicitly enable it. Keep shoulders and hips visible. Use manual garment measurements throughout. Internet access is needed to fetch the runtime and model.
8. Rehearse with the exact camera, browser, network and scanner before filming. For a reliable offline route, select the style or enter the code manually. HTTPS or localhost is needed for webcam access.
