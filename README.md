# NGiSense Core

Open-source core utilities from **NGiSense Technologies**, a tech company building AI-powered apps and business solutions for African businesses.

Products under NGiSense:

- **Parts4Drive** — automotive parts inventory, marketplace and fitment commerce.
- **ComxFlow** — AI-powered commerce operations across Google, Meta, TikTok, WhatsApp and owned channels.
- **OtoSanct** — mechanic discovery, diagnostics, VIN intelligence and service trust.

This package contains the safe, reusable layer beneath those products: approval gates, integer money handling, catalogue quality checks, part-number normalization, VIN structure checks, fitment matching, AI budget checks and lead validation.

No customer data, supplier prices, secrets or private platform code live here.

## Install

```bash
npm install ngisense-core
```

## Use

```js
import { approvalGate, formatMoney, money, validateCatalogueItem } from "ngisense-core";

console.log(formatMoney(money(450000, "GHS"), "en-GH"));

const item = validateCatalogueItem({
  id: "p4d-001",
  title: "Toyota Corolla 2020 front bumper cover",
  brand: "Toyota",
  mpn: "52119-02P30",
  condition: "new",
  availability: "in_stock",
  priceMinor: 450000,
  currency: "GHS"
});

console.log(item.valid);
console.log(approvalGate({ type: "payment" }));
```

## Principles

- Deterministic systems handle money, identity, fitment and permissions.
- AI assists with retrieval, classification, drafting and recommendations.
- People approve payments, publishing, customer promises and irreversible actions.
- Evidence before promises. No invented stock, fitment, prices or metrics.
- Product records stay separated. Consent is explicit.

## Develop

```bash
npm test
node examples/basic.js
```

## Licence

MIT. See `LICENSE`.
