import assert from "node:assert/strict";
import test from "node:test";

const model = await import("../lib/workspace/model.mjs").catch(() => ({}));
const screens = await import("../lib/workspace/screens.mjs").catch(() => ({}));

test("project selection ignores a revoked remembered project", () => {
  assert.equal(typeof model.pickDefaultProjectId, "function");
  assert.equal(model.pickDefaultProjectId([{ id: "a" }, { id: "b" }], "b"), "b");
  assert.equal(model.pickDefaultProjectId([{ id: "a" }], "revoked"), "a");
  assert.equal(model.pickDefaultProjectId([], "revoked"), null);
});

test("unknown or nested screen URLs cannot silently become overview", () => {
  assert.equal(typeof model.resolveSection, "function");
  assert.equal(model.resolveSection(), "overview");
  assert.equal(model.resolveSection(["overview"]), "overview");
  assert.equal(model.resolveSection(["settings"]), null);
  assert.equal(model.resolveSection(["unknown"]), null);
  assert.equal(model.resolveSection(["overview", "extra"]), null);
});

test("the screen registry only resolves screens that exist", () => {
  assert.equal(typeof screens.resolveScreen, "function");
  assert.deepEqual(screens.resolveScreen([]), { section: "overview", screen: "overview", params: {} });
  assert.deepEqual(screens.resolveScreen(["overview"]), { section: "overview", screen: "overview", params: {} });
  assert.equal(screens.resolveScreen(["domains"]), null);
  assert.equal(screens.resolveScreen(["overview", "extra"]), null);
  assert.deepEqual(screens.SECTIONS, ["overview"]);
});

test("product URLs get one base path and parent URLs stay at the root", () => {
  assert.equal(typeof model.productHref, "function");
  assert.equal(model.productHref("/project", "/trust"), "/trust/project");
  assert.equal(model.productHref("/", "/trust"), "/trust");
  assert.equal(model.productHref("/project", ""), "/project");
  assert.equal(model.productHref("/", ""), "/");
  assert.equal(model.dashHref("/login?next=trust", ""), "/login?next=trust");
  assert.equal(model.dashHref("/org", "http://localhost:3000/"), "http://localhost:3000/org");
});

test("cookie options agree with the parent app in development and production", () => {
  assert.equal(typeof model.suiteCookieOptions, "function");
  assert.deepEqual(model.suiteCookieOptions(".geiger.studio", true), {
    domain: ".geiger.studio", path: "/", sameSite: "lax", secure: true,
  });
  assert.deepEqual(model.suiteCookieOptions("", false), {
    domain: undefined, path: "/", sameSite: "lax", secure: false,
  });
});

test("the product schema is trust", () => {
  assert.equal(model.PRODUCT_SCHEMA, "trust");
});
