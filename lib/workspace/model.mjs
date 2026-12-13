import { SECTIONS } from "./screens.mjs";

export { SECTIONS };

// This app's own Postgres schema; shared suite tables are read with `.schema("public")`.
export const PRODUCT_SCHEMA = "trust";

export const LAST_PROJECT_KEY = "geiger-trust:last-project";

export function pickDefaultProjectId(projects, remembered) {
  return projects.find((p) => p.id === remembered)?.id ?? projects[0]?.id ?? null;
}

export function resolveSection(rest) {
  if (!rest?.length) return "overview";
  return rest.length === 1 && SECTIONS.includes(rest[0]) ? rest[0] : null;
}

// Prefixes a URL handed straight to the DOM (logo, favicon); next/link and the router add basePath themselves.
export function productHref(path, basePath = process.env.NEXT_PUBLIC_BASE_PATH || "") {
  return `${basePath}${path === "/" ? "" : path}` || "/";
}

// Parent suite routes (/login, /org) live at the root domain, never under this app's basePath.
export function dashHref(path, origin = process.env.NEXT_PUBLIC_DASH_URL || "") {
  return `${origin.replace(/\/$/, "")}${path}`;
}

export function suiteCookieOptions(domain, production) {
  return { domain: domain || undefined, path: "/", sameSite: "lax", secure: production };
}
