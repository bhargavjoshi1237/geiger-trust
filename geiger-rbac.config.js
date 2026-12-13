import { defineRbacConfig, defineRole } from "@geiger/rbac";
import { SECTIONS, SECTION_TITLES } from "./lib/workspace/screens.mjs";

// Read-only foundation catalog: one `trust.<section>.view` key per workspace section; write keys arrive with product tables.
const permissions = SECTIONS.map((section) => ({
  key: `trust.${section}.view`,
  label: `View ${SECTION_TITLES[section] ?? section}`,
  group: "Workspace views",
}));

const viewKeys = permissions.map((permission) => permission.key);

export default defineRbacConfig({
  product: "trust",
  permissions,
  systemRoles: [
    defineRole({ key: "owner", name: "Owner", description: "Inherited organization owner; read-only in the foundation.", permissions: viewKeys }),
    defineRole({ key: "admin", name: "Admin", description: "Inherited organization admin; read-only in the foundation.", permissions: viewKeys }),
    defineRole({ key: "manager", name: "Manager", description: "Inherited organization manager; read-only in the foundation.", permissions: viewKeys }),
    defineRole({ key: "member", name: "Member", description: "Inherited organization member; read-only in the foundation.", permissions: viewKeys }),
  ],
});
