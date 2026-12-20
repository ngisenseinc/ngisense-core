import { approvalGate, formatMoney, money, validateCatalogueItem } from "../src/index.js";

console.log(formatMoney(money(450000, "GHS"), "en-GH"));
console.log(validateCatalogueItem({
  id: "p4d-001",
  title: "Toyota Corolla 2020 front bumper cover",
  brand: "Toyota",
  mpn: "52119-02P30",
  condition: "new",
  availability: "in_stock",
  priceMinor: 450000,
  currency: "GHS"
}));
console.log(approvalGate({ type: "customer_promise" }));
