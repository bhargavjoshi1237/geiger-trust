import rbacConfig from "../../geiger-rbac.config.js";

// Role comes from verified organization membership only (never user metadata); missing data denies.
export function inheritedRole(project, memberships, userId) {
  if (!project || !userId) return null;
  if (!project.organizationId) return project.createdBy === userId ? "owner" : null;
  const membership = memberships.find((row) => row.organizationId === project.organizationId && row.userId === userId);
  if (!membership) return null;
  const role = String(membership.role ?? "").toLowerCase();
  return ["owner", "admin", "manager"].includes(role) ? role : "member";
}

// Binds an inherited suite role to the @geiger/rbac role/grant shape for one project.
export function inheritedAuthorization(roleKey, userId, projectId) {
  const role = rbacConfig.systemRoles.find((r) => r.key === roleKey);
  if (!role || !userId || !projectId) return { roles: [], grants: [] };
  const roleId = `${projectId}:inherited:${roleKey}`;
  return {
    roles: [{ ...role, id: roleId }],
    grants: [{ roleId, userId, projectId, scope: {}, status: "active" }],
  };
}
