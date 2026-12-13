"use client";

import { EmptyState } from "@geiger/ui/screen-kit";
import { LockKeyhole } from "lucide-react";
import { useProject } from "@/context/project-context";
import { useRbac } from "@/context/rbac-context";
import { useSession } from "@/context/session-context";
import { OverviewScreen } from "@/features/overview/components/overview_screen";
import { WorkspaceGate } from "../workspace/workspace_states";
import { MainScreenWrapper } from "../shared/screen_wrappers";

// Registry screen keys (lib/workspace/screens.mjs) mapped to their feature components.
const screens = {
  overview: OverviewScreen,
};

// Screens receive the verified project and user as props, so feature components stay free of context wiring.
function AuthorizedScreen({ section, screen, params }) {
  const { can } = useRbac();
  const { project } = useProject();
  const { user } = useSession();
  if (!can(`trust.${section}.view`)) return <MainScreenWrapper><div className="rounded-xl border border-border bg-surface-subtle"><EmptyState icon={LockKeyhole} title="Access unavailable" description="Your current team access does not allow this screen." /></div></MainScreenWrapper>;
  const Screen = screens[screen];
  if (!Screen) return null;
  return <Screen params={params} project={project} user={user} />;
}

export function ProjectScreen({ section, screen, params }) {
  return <WorkspaceGate><AuthorizedScreen section={section} screen={screen} params={params} /></WorkspaceGate>;
}
