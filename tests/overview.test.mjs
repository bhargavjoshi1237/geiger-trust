import assert from "node:assert/strict";
import test from "node:test";

const overview = await import("../features/overview/utils.js").catch(() => ({}));

test("planned modules cover the v1 monitor and the later work with unique keys", () => {
  assert.ok(Array.isArray(overview.PLANNED_MODULES));
  const keys = overview.PLANNED_MODULES.map((entry) => entry.key);
  assert.equal(new Set(keys).size, keys.length);
  for (const key of ["domains", "email-auth", "dmarc-reports", "enforcement", "domain-checks", "fix-guides", "alerts", "agency", "reports"]) {
    assert.ok(keys.includes(key), `missing planned module ${key}`);
  }
  for (const key of ["access-review", "basics-pack", "trust-page"]) {
    assert.equal(overview.PLANNED_MODULES.find((entry) => entry.key === key)?.stage, "later", `${key} is later work`);
  }
  for (const entry of overview.PLANNED_MODULES) {
    assert.ok(entry.title && entry.description, `${entry.key} needs a title and description`);
    assert.ok(["v1", "later"].includes(entry.stage), `${entry.key} needs a stage`);
  }
});

test("copy says monitors and checks, never certifies, guarantees or protects", () => {
  const copy = [overview.PRODUCT_SUMMARY, ...overview.FOUNDATION_CAPABILITIES, ...overview.PLANNED_MODULES.flatMap((m) => [m.title, m.description])].join(" ");
  assert.doesNotMatch(copy, /\b(certif(y|ies|ied|ication)|guarantee[sd]?|compliant|protects?|prevents? attacks|hack-proof|insurance-ready)\b/i);
  assert.match(overview.PRODUCT_SUMMARY, /\bmonitor/i);
});

test("overview facts come only from the verified project and session", () => {
  const facts = overview.overviewFacts({ name: "Northwind Agency", inheritedRole: "admin" }, { email: "ops@example.test" });
  assert.deepEqual(facts.map((fact) => fact.value), ["Northwind Agency", "Connected", "admin"]);
  const empty = overview.overviewFacts(null, null);
  assert.deepEqual(empty.map((fact) => fact.value), ["No project", "Signed out", "None"]);
});
