import assert from "node:assert/strict";
import test from "node:test";
import { can } from "@geiger/rbac";

const access = await import("../lib/workspace/access.mjs").catch(() => ({}));
const { default: config } = await import("../geiger-rbac.config.js").catch(() => ({}));

test("an org project requires membership even for its creator", () => {
  assert.equal(typeof access.inheritedRole, "function");
  const project = { organizationId: "org", createdBy: "u" };
  assert.equal(access.inheritedRole(project, [], "u"), null);
  assert.equal(access.inheritedRole(project, [{ organizationId: "other", userId: "u", role: "Owner" }], "u"), null);
  assert.equal(access.inheritedRole(project, [{ organizationId: "org", userId: "other", role: "Owner" }], "u"), null);
});

test("suite roles map from trusted membership rows", () => {
  assert.equal(typeof access.inheritedRole, "function");
  const project = { organizationId: "org" };
  for (const [suite, expected] of [["Owner", "owner"], ["ADMIN", "admin"], ["Manager", "manager"], ["User", "member"]]) {
    assert.equal(access.inheritedRole(project, [{ organizationId: "org", userId: "u", role: suite }], "u"), expected);
  }
});

test("only the authenticated creator can enter an org-less project", () => {
  assert.equal(typeof access.inheritedRole, "function");
  const project = { organizationId: null, createdBy: "u" };
  assert.equal(access.inheritedRole(project, [], "u"), "owner");
  assert.equal(access.inheritedRole(project, [], "other"), null);
  assert.equal(access.inheritedRole({ organizationId: null, createdBy: null }, [], null), null);
});

test("every inherited role can view the foundation and nothing else", () => {
  assert.equal(typeof access.inheritedAuthorization, "function");
  assert.equal(config.product, "trust");
  for (const role of ["owner", "admin", "manager", "member"]) {
    const options = { config, ...access.inheritedAuthorization(role, "u", "project"), actorId: "u" };
    assert.equal(can("trust.overview.view", options), true);
    assert.equal(can("trust.overview.update", options), false);
    assert.equal(can("trust.nope.missing", options), false);
  }
});

test("the catalog is read-only: only view keys exist", () => {
  assert.ok(config.permissions.length > 0);
  for (const permission of config.permissions) assert.match(permission.key, /^trust\.[a-z_]+\.view$/);
});

test("missing identity, project or role fails closed", () => {
  assert.equal(typeof access.inheritedAuthorization, "function");
  for (const [role, user, project] of [[null, null, null], ["owner", null, "project"], ["owner", "u", null], ["unknown", "u", "project"]]) {
    const options = { config, ...access.inheritedAuthorization(role, user, project), actorId: user };
    assert.equal(can("trust.overview.view", options), false);
  }
});
