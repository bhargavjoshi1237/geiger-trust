import { LayoutDashboard } from "lucide-react";

// Sidebar navigation lists only screens that exist; each leaf names its path, the registry screens it lights up and the section gating it.
export const workspaceNav = [
  {
    title: "Overview",
    icon: LayoutDashboard,
    path: "overview",
    section: "overview",
    screens: ["overview"],
  },
];

/** Every destination (leaf) in sidebar order. */
export const navLeaves = workspaceNav.flatMap((item) => item.subItems ?? [item]);

/** The leaf a registry screen belongs to, so the sidebar can highlight it. */
export function leafForScreen(screen) {
  if (!screen) return null;
  return navLeaves.find((leaf) => leaf.screens?.includes(screen)) ?? null;
}

/** The nav the current actor may see: leaves gated on their section's `trust.<section>.view` key, empty groups dropped. */
export function visibleNav(can) {
  return workspaceNav
    .map((item) => {
      if (!item.subItems) return can(`trust.${item.section}.view`) ? item : null;
      const subItems = item.subItems.filter((sub) => can(`trust.${sub.section}.view`));
      return subItems.length ? { ...item, subItems } : null;
    })
    .filter(Boolean);
}
