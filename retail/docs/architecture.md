# ThreadIQ architecture

## Current prototype

```mermaid
flowchart LR
  Node[Node static server] --> Browser[Browser]
  Browser --> Atelier
  Browser --> Kiosk
  QR[Webcam QR or keyboard scanner or manual code] --> Kiosk
  Kiosk --> Catalogue[Verified chart and demo identifier]
  Catalogue --> Engine[Weighted garment comparison]
  Atelier --> Engine
  Engine --> Result[Ranked sizes and explanations]
  Kiosk --> Pose[Experimental local pose inference]
  Result --> Aggregate[Anonymous tab totals on Finish]
  Aggregate --> Dashboard
  Tests[Recorded Node test execution] --> Lab[Validation Lab]
```

The camera receives separate consent. Its frames stay in the browser. Pose coordinates never enter the size engine. The prototype downloads the pinned pose runtime and model only on request.

## Proposed retail pilot

```mermaid
flowchart LR
  Staff[Approved retailer catalogue] --> Review[Validate fields and source]
  Review --> Catalogue[Versioned garment charts and real SKU mapping]
  Catalogue --> Fleet[Managed kiosk devices]
  Fleet --> Engine[Local recommendation]
  Engine --> Events[Approved anonymous pilot metrics]
  Events --> Report[Retailer pilot report]
  TryOn[Observed try-on outcomes] --> Compare[Evaluate fit and workflow]
  Report --> Compare
```

The proposed pilot requires retailer agreement and an approved catalogue. Dedicated hardware and fleet management remain future integration work.
