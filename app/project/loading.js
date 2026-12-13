import { LogoLoading } from "@geiger/ui/logo-loading";

// Route-level fallback: a full-page Geiger mark with a random animated treatment per mount.
export default function Loading() {
  return <div className="flex min-h-[60dvh] w-full items-center justify-center px-6 py-16"><LogoLoading size={80} aria-label="Loading workspace" /></div>;
}
