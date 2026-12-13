"use client";

import { createContext, useContext, useMemo } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { resolveScreen } from "@/lib/workspace/screens.mjs";

// Where the workspace is and how it moves, derived from the URL under /project/:projectId.
const WorkspaceNavContext = createContext(null);

const sectionHref = (projectId, section) => `/project/${encodeURIComponent(projectId)}/${section}`;

export function RouteWorkspaceNav({ children }) {
  const { projectId, rest } = useParams();
  const router = useRouter();
  const match = resolveScreen(Array.isArray(rest) ? rest : rest ? [rest] : []);
  const section = match?.section ?? null;
  const screen = match?.screen ?? null;
  const value = useMemo(() => ({
    projectId, section, screen,
    hrefFor: (slug) => sectionHref(projectId, slug),
    navigate: (slug) => router.push(sectionHref(projectId, slug), { scroll: false }),
  }), [projectId, section, screen, router]);
  return <WorkspaceNavContext.Provider value={value}>{children}</WorkspaceNavContext.Provider>;
}

export function useWorkspaceNav() {
  const value = useContext(WorkspaceNavContext);
  if (!value) throw new Error("useWorkspaceNav requires a workspace nav provider");
  return value;
}

// A link to a workspace section of the current project.
export function WorkspaceLink({ section, ...props }) {
  const { hrefFor } = useWorkspaceNav();
  return <Link href={hrefFor(section)} {...props} />;
}
