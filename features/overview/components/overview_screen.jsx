"use client";

import { CheckCircle2, ExternalLink, Folder, ShieldCheck, UserRound } from "lucide-react";
import { ScreenHeader, SectionCard } from "@geiger/ui/screen-kit";
import { Badge } from "@geiger/ui/badge";
import { Button } from "@geiger/ui/button";
import { MainScreenWrapper } from "@/components/internal/shared/screen_wrappers";
import { dashHref } from "@/lib/workspace/model.mjs";
import { FOUNDATION_CAPABILITIES, PRODUCT_NAME, overviewFacts } from "../utils";
import { PlannedModules } from "./planned_modules";

const FACT_ICONS = { project: Folder, session: UserRound, access: ShieldCheck };

// Project overview: real session and project facts, the honest foundation status and the planned modules; no invented data.
export function OverviewScreen({ project, user }) {
  const facts = overviewFacts(project, user);
  const manageHref = dashHref(project.organizationId ? `/org/${project.organizationId}` : "/org");
  return <MainScreenWrapper>
    <ScreenHeader
      title="Overview"
      description={`${PRODUCT_NAME} workspace for ${project.name}.`}
      actions={<Button asChild variant="outline"><a href={manageHref}>Manage in Geiger<ExternalLink className="size-4" /></a></Button>}
    />
    <div className="grid gap-4 sm:grid-cols-3">
      {facts.map(({ key, label, value, hint }) => {
        const Icon = FACT_ICONS[key];
        return <SectionCard key={key}>
          <div className="flex items-center justify-between text-text-secondary">
            <span className="text-[11px] font-medium uppercase tracking-wider">{label}</span>
            <Icon className="size-4" aria-hidden="true" />
          </div>
          <p className="mt-3 truncate text-xl font-semibold capitalize">{value}</p>
          <p className="mt-1 truncate text-xs text-muted-foreground">{hint}</p>
        </SectionCard>;
      })}
    </div>
    <SectionCard
      title="Foundation stage"
      description={`${PRODUCT_NAME} is being built. This workspace is ready; domain checks, DMARC reports and alerts are not available yet.`}
      action={<Badge variant="outline">Foundation</Badge>}
    >
      <ul className="space-y-3">
        {FOUNDATION_CAPABILITIES.map((item) => <li key={item} className="flex items-center gap-3 text-sm">
          <CheckCircle2 className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <span>{item}</span>
        </li>)}
      </ul>
    </SectionCard>
    <SectionCard title="Planned modules" description="What this workspace will hold. None of these are available yet.">
      <PlannedModules />
    </SectionCard>
  </MainScreenWrapper>;
}

export default OverviewScreen;
