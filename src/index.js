export const company = {
  name: "NGiSense Technologies",
  statement: "AI-powered apps and business solutions for African businesses.",
  products: ["Parts4Drive", "ComxFlow", "OtoSanct"],
  website: "https://ngisense.org"
};

const clean = (value) => String(value ?? "").trim();

export function normalizePartNumber(value) {
  return clean(value).toUpperCase().replace(/[^A-Z0-9]/g, "");
}

export function samePartNumber(left, right) {
  const a = normalizePartNumber(left);
  const b = normalizePartNumber(right);
  return a.length > 0 && a === b;
}

export function parseVin(vin) {
  const value = clean(vin).toUpperCase();
  const validCharacters = /^[A-HJ-NPR-Z0-9]{17}$/.test(value);
  return {
    vin: value,
    validLength: value.length === 17,
    validCharacters,
    wmi: value.slice(0, 3),
    modelYearCode: value[9] || null,
    warning: "Confirm manufacturer fitment before payment. A VIN structure check is not a fitment guarantee."
  };
}

export function money(amountMinor, currency) {
  if (!Number.isSafeInteger(amountMinor)) throw new TypeError("amountMinor must be an integer in minor units");
  const code = clean(currency).toUpperCase();
  if (!/^[A-Z]{3}$/.test(code)) throw new TypeError("currency must be a three-letter ISO code");
  return Object.freeze({ amountMinor, currency: code });
}

export function formatMoney(value, locale = "en") {
  const amount = value.amountMinor / 100;
  return new Intl.NumberFormat(locale, { style: "currency", currency: value.currency }).format(amount);
}

export function fitmentKey(vehicle = {}) {
  return [vehicle.make, vehicle.model, vehicle.year, vehicle.trim, vehicle.engine]
    .map((part) => clean(part).toLowerCase())
    .join("|");
}

export function matchesFitment(required = {}, candidate = {}) {
  const fields = ["make", "model", "year", "trim", "engine"];
  return fields.every((field) => {
    if (!clean(required[field])) return true;
    return clean(required[field]).toLowerCase() === clean(candidate[field]).toLowerCase();
  });
}

export function validateCatalogueItem(item = {}) {
  const errors = [];
  if (!clean(item.id)) errors.push("id is required");
  if (clean(item.title).length < 8) errors.push("title must describe the product clearly");
  if (!clean(item.brand)) errors.push("brand is required");
  if (!clean(item.mpn) && !clean(item.gtin)) errors.push("mpn or gtin is required");
  if (!["new", "used", "refurbished"].includes(clean(item.condition).toLowerCase())) errors.push("condition must be new, used or refurbished");
  if (!["in_stock", "out_of_stock", "preorder"].includes(clean(item.availability))) errors.push("availability is invalid");
  try { money(item.priceMinor, item.currency); } catch { errors.push("priceMinor and currency are invalid"); }
  if (item.url) {
    try { new URL(item.url); } catch { errors.push("url is invalid"); }
  }
  return { valid: errors.length === 0, errors };
}

export function validateCatalogue(items = []) {
  const seen = new Set();
  const results = items.map((item, index) => {
    const result = validateCatalogueItem(item);
    if (seen.has(item.id)) result.errors.push("duplicate id");
    seen.add(item.id);
    return { index, id: item.id || null, valid: result.errors.length === 0, errors: result.errors };
  });
  return { valid: results.every((result) => result.valid), results };
}

export function approvalGate(action = {}) {
  const consequential = ["payment", "refund", "publish", "customer_promise", "dns_change", "data_export"];
  const requiresApproval = consequential.includes(clean(action.type));
  return {
    requiresApproval,
    approved: requiresApproval ? action.approved === true : true,
    reason: requiresApproval
      ? "Consequential actions require accountable human approval."
      : "Routine reversible action."
  };
}

export function aiBudget({ limit, used = 0, requested = 0 } = {}) {
  if (![limit, used, requested].every((value) => Number.isFinite(value) && value >= 0)) {
    throw new TypeError("budget values must be non-negative numbers");
  }
  const remaining = Math.max(0, limit - used);
  return { allowed: requested <= remaining, remaining, limit, used, requested };
}

export function validateLead(input = {}) {
  const errors = [];
  const lead = {
    name: clean(input.name),
    email: clean(input.email).toLowerCase(),
    company: clean(input.company),
    product: clean(input.product),
    message: clean(input.message)
  };
  if (lead.name.length < 2) errors.push("Name is required.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email)) errors.push("A valid email is required.");
  if (lead.company.length < 2) errors.push("Company is required.");
  if (!company.products.map((name) => name.toLowerCase()).includes(lead.product.toLowerCase())) {
    errors.push("Choose Parts4Drive, ComxFlow or OtoSanct.");
  }
  if (lead.message.length < 10) errors.push("Tell us a little more about what you need.");
  if (input.consent !== true) errors.push("Consent is required before contact.");
  return { valid: errors.length === 0, errors, lead };
}
