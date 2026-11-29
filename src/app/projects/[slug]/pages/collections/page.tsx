import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { CollectionsTab } from "@/components/pages/CollectionsTab";
import { PageSkeleton } from "@/components/ui/Skeleton";
import { getContentCounts } from "@/lib/content-counts";
import { getProject } from "@/lib/projects";

type Props = { params: Promise<{ slug: string }> };

export const metadata: Metadata = { title: "Kolekce" };

/** Collections of the project's web (inquiries, news, downloads). */
export default function CollectionsRoute({ params }: Props) {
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
  const { counts, collections } = await getContentCounts(slug, project.name);

  return (
    <CollectionsTab
      projectSlug={slug}
      collections={collections}
      counts={counts}
    />
  );
}
