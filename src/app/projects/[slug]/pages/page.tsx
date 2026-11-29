import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui/Skeleton";
import { PagesList } from "@/components/pages/PagesList";
import { notFound } from "next/navigation";
import { getContentCounts } from "@/lib/content-counts";
import { getSiteStatus } from "@/lib/pages";
import { getProject } from "@/lib/projects";

type Props = { params: Promise<{ slug: string }> };

export const metadata: Metadata = { title: "Stránky webu" };

/** Pages of the project's public web ("Editor obsahu" in the menu). */
export default function PagesRoute({ params }: Props) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: Props) {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) notFound();
  const [{ counts, pages }, site] = await Promise.all([
    getContentCounts(slug, project.name),
    getSiteStatus(slug),
  ]);

  return (
    <PagesList
      pages={pages}
      site={site}
      editorHref={`/projects/${slug}/editor`}
      projectSlug={slug}
      counts={counts}
    />
  );
}
