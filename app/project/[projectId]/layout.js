// Segment config only: nothing below reads the request, so force-static lets Link prefetch and sidebar switches stay client-side.
export const dynamic = "force-static";

export default function ProjectIdLayout({ children }) {
  return children;
}
