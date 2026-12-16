# ThreadIQ Codex evidence

This record describes the existing Team JHOL prototype and the later retail work. It does not establish that the project began during a workshop or that one person authored all contributions.

## Development record

| Stage | Project owner | Codex | Reviewable record |
|---|---|---|---|
| Understand | Supplied the original garment comparison brief and later retail requirements. | Traced the catalogue, comparison engine, browser flow, and separate ShopLedger workspace. | [Architecture](architecture.md), [garment provenance](provenance.md) |
| Plan | Approved an incremental upgrade with the kiosk and product lookup first. | Mapped the retail steps to the existing app and separated the proposed pilot from the current implementation. | [Architecture and proposed pilot](architecture.md), [demo guide](demo-guide.md) |
| Build | Supplied the earlier Atelier reference and required verified chart data. | Implemented the retail kiosk, product lookup, scoring explanations, dashboard and camera integration. | [Kiosk controller](../src/ui/kiosk.js), [scoring engine](../src/engine/match.js), [catalogue](../src/data/charts.js) |
| Test | Asked Codex to retain the original tests and verify the full shopper journey. | Ran the 26-test suite and exercised the demo flow in Edge. Earlier HTTPS verification used simulated QR video and a public image for actual MediaPipe inference. | [Automated output](validation.txt), [browser verification](browser-validation.md), [browser test](../tests/browser.cjs) |
| Review | Asked for verifiable capabilities, private file exclusions and an eligibility check. | Checked the target repository, compared the earlier Atelier history to the retail snapshot, and reviewed the files selected for packaging. | [Publication review](submission-review.md), [publish allowlist](../deploy/build.mjs) |
| Document | Requested a technical handoff, setup commands and a demo script. | Prepared the setup instructions, evidence pack and technical artifacts. | [README](../README.md), [technical report](technical-report.pdf), [demo scripts](scripts.md) |
| Ship | Requested publication to the existing JHOL repo and retained responsibility for the form. | Prepared and verified a local runnable release. Packaged the retail source separately from the earlier Atelier files on the submission branch. | [Release setup](../README.md), [hosting instructions](../NETLIFY.md) |
| Automate | Requested use of existing automation or a minimal test workflow. | Added GitHub Actions to run the existing tests on Node 24. The local test result is recorded. Check the [run history](https://github.com/icebergabhay1111-a11y/JHOL/actions/workflows/threadiq-tests.yml) for the outcome of each push. | [GitHub Actions workflow](../../.github/workflows/threadiq-tests.yml) |

The work used Codex in the shared workspace for code inspection, edits, test execution, browser verification and packaging, with an authenticated GitHub connection for repository inspection. Exact model names are unverified in the evidence available for publication.

## Evidence still needed

- Add your workshop date and a redacted record that establishes when this entry's implementation began.
- Add a contribution statement that names what you authored and identifies any teammate or third-party contributions, including the earlier Atelier work. Record any organiser decision that permits an update to this existing prototype.
- For a hosted demonstration, add a demo URL that loads the retail build when signed out.
- If the form asks for the exact Codex model, add a screenshot or export showing the model label for the relevant session. Omit account and invite details.
