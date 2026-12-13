// Workspace screen registry; pure ES module, safe to import from client components and node tests.

/** Sidebar sections in display order; each one is also the source of its `trust.<section>.view` key. */
export const SECTIONS = ["overview"];

/** Human titles for the sidebar and permission labels. */
export const SECTION_TITLES = {
  overview: "Overview",
};

/** URL patterns under /project/:projectId/ mapped to a section and a screen; `:name` segments capture params. */
export const SCREENS = [
  { pattern: [], section: "overview", screen: "overview" },
  { pattern: ["overview"], section: "overview", screen: "overview" },
];

/**
 * Match URL segments against the registry.
 * @param {string[]|undefined|null} rest
 * @returns {{ section: string, screen: string, params: Record<string,string> } | null}
 */
export function resolveScreen(rest) {
  const segments = Array.isArray(rest) ? rest : [];
  for (const entry of SCREENS) {
    if (entry.pattern.length !== segments.length) continue;
    const params = {};
    let matches = true;
    for (let index = 0; index < entry.pattern.length; index += 1) {
      const token = entry.pattern[index];
      if (token.startsWith(":")) {
        params[token.slice(1)] = segments[index];
      } else if (token !== segments[index]) {
        matches = false;
        break;
      }
    }
    if (matches) return { section: entry.section, screen: entry.screen, params };
  }
  return null;
}
