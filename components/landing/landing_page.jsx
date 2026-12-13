"use client";

import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import Footer from "@geiger/ui/footer";
import { Badge } from "@geiger/ui/badge";
import { Button } from "@geiger/ui/button";
import { SuiteHeader } from "@geiger/ui/suite-header";
import { useProductBadges } from "@/lib/product-badges";
import { useSession } from "@/context/session-context";
import { ProfileDropdown } from "@/components/account/profile_dropdown";
import { dashHref, productHref } from "@/lib/workspace/model.mjs";
import { FOUNDATION_CAPABILITIES, PRODUCT_NAME } from "@/features/overview/utils";
import { PlannedModules } from "@/features/overview/components/planned_modules";

// Public page: what Geiger Trust is for, what works today and what is planned; it monitors and checks, never certifies or guarantees.
export default function LandingPage() {
  const badges = useProductBadges();
  const { user, status } = useSession();
  const profile = user ? <ProfileDropdown user={user} /> : status === "loading" ? <div className="size-8 rounded-full border border-border bg-surface-subtle" role="status" aria-label="Checking your Geiger session" /> : null;
  return <div className="bg-background text-foreground">
    <a href="#main-content" className="sr-only z-[60] rounded bg-background p-3 focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Skip to content</a>
    <SuiteHeader userId={user?.id} profile={profile} badges={badges}
      homeHref={dashHref("/")} signInHref={dashHref("/login?next=trust")} dashboardHref={dashHref("/org")}
      logoSrc={productHref("/logo1.svg")}
    />
    <main id="main-content" className="isolate overflow-clip pt-[calc(48px+var(--geiger-banner-h,0px))] [&_:is(a,button):focus-visible]:outline-2 [&_:is(a,button):focus-visible]:outline-offset-4 [&_:is(a,button):focus-visible]:outline-ring">
      <section className="relative isolate">
        <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[540px] [background-image:linear-gradient(to_right,color-mix(in_srgb,var(--foreground)_12%,transparent)_1px,transparent_1px),linear-gradient(to_bottom,color-mix(in_srgb,var(--foreground)_12%,transparent)_1px,transparent_1px)] bg-size-[24px_24px] [mask-image:linear-gradient(to_bottom,#000,#000_25%,transparent_90%)]" aria-hidden="true" />
        <div className="mx-auto w-full max-w-6xl px-6 pt-16 pb-20 max-md:pt-10 max-md:pb-12">
          <div className="max-w-[560px]">
            <Badge variant="outline" className="mb-5">In development · Foundation</Badge>
            <h1 className="m-0 text-[30px] leading-[1.25] font-semibold tracking-[-.025em] max-md:text-[27px]">Your domains and email, monitored in plain English.</h1>
            <p className="mt-4 mb-6 text-base leading-normal text-muted-foreground max-md:text-sm max-md:leading-[1.7]">{PRODUCT_NAME} is being built for small businesses and agencies: daily checks of SPF, DKIM, DMARC and your domains, with alerts and the exact fix when something is wrong.</p>
            <div className="flex items-center">
              <Button asChild size="lg" className="rounded-full"><Link href="/project">Open the workspace<ArrowRight className="size-4" /></Link></Button>
            </div>
          </div>
        </div>
      </section>
      <section id="foundation" className="mx-auto max-w-6xl scroll-mt-20 px-6 py-16">
        <div className="grid gap-8 md:grid-cols-[1fr_1.1fr]">
          <div>
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Available today</h2>
            <p className="mt-5 max-w-md text-sm leading-7 text-muted-foreground">The foundation connects your Geiger account, shared projects and team access. Domain and email checks arrive module by module.</p>
          </div>
          <ul className="divide-y divide-border border-y border-border">
            {FOUNDATION_CAPABILITIES.map((item) => <li key={item} className="flex items-center gap-4 py-5 text-sm">
              <Check className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <span>{item}</span>
            </li>)}
          </ul>
        </div>
      </section>
      <section id="planned" className="scroll-mt-20 border-y border-border bg-surface-subtle">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <p className="mb-4 font-mono text-xs uppercase tracking-widest text-text-tertiary">Where we’re going</p>
          <h2 className="text-3xl font-semibold tracking-tight">Planned modules</h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">None of these are available yet. Checks will be passive — public DNS lookups and DMARC reports sent to a hosted address — with no software agent and no scanning. Results are point-in-time checks, not an audit.</p>
          <PlannedModules className="mt-10" />
        </div>
      </section>
      <section id="get-started" className="mx-auto flex max-w-6xl scroll-mt-20 flex-col items-start justify-between gap-6 px-6 py-16 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">See the foundation in place.</h2>
          <p className="mt-2 text-sm text-muted-foreground">Open a shared project with your existing Geiger account.</p>
        </div>
        <Button asChild size="lg"><Link href="/project">Open {PRODUCT_NAME}<ArrowRight className="size-4" /></Link></Button>
      </section>
    </main>
    <Footer />
  </div>;
}
