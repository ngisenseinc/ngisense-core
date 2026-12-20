import test from "node:test";
import assert from "node:assert/strict";
import { approvalGate, aiBudget, formatMoney, matchesFitment, money, normalizePartNumber, parseVin, samePartNumber, validateCatalogue, validateLead } from "../src/index.js";

test("part numbers normalize safely", () => {
  assert.equal(normalizePartNumber(" 41080-vk126 "), "41080VK126");
  assert.equal(samePartNumber("41080-vk126", "41080 VK126"), true);
});

test("VIN parsing warns against fitment guarantees", () => {
  const result = parseVin("1HGCM82633A004352");
  assert.equal(result.validCharacters, true);
  assert.match(result.warning, /Confirm manufacturer fitment/);
});

test("money uses integer minor units", () => {
  assert.equal(formatMoney(money(125050, "NGN"), "en-NG").includes("1,250.50"), true);
  assert.throws(() => money(10.5, "GHS"));
});

test("fitment requires exact known fields", () => {
  assert.equal(matchesFitment({ make: "Toyota", model: "Corolla", year: 2020 }, { make: "toyota", model: "Corolla", year: 2020 }), true);
  assert.equal(matchesFitment({ make: "Toyota", year: 2020 }, { make: "Toyota", year: 2021 }), false);
});

test("catalogue validation catches duplicates and bad prices", () => {
  const item = { id: "a", title: "Toyota Corolla front bumper", brand: "Toyota", mpn: "52119", condition: "new", availability: "in_stock", priceMinor: 1000, currency: "GHS" };
  assert.equal(validateCatalogue([item]).valid, true);
  assert.equal(validateCatalogue([item, item]).valid, false);
});

test("approval gates and AI budgets protect consequential work", () => {
  assert.equal(approvalGate({ type: "payment" }).requiresApproval, true);
  assert.equal(approvalGate({ type: "payment", approved: true }).approved, true);
  assert.equal(aiBudget({ limit: 100, used: 90, requested: 20 }).allowed, false);
});

test("lead validation requires consent and a real product", () => {
  assert.equal(validateLead({ name: "Ada", email: "ada@example.com", company: "Example", product: "ComxFlow", message: "We need commerce operations help.", consent: true }).valid, true);
  assert.equal(validateLead({ name: "Ada", email: "bad", company: "", product: "Unknown", message: "short", consent: false }).valid, false);
});
