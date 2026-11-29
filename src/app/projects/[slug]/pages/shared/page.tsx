import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { SharedPartsTab } from "@/components/pages/SharedPartsTab";
import { PageSkeleton } from "@/components/ui/Skeleton";
import { getContentCounts } from "@/lib/content-counts";
import { getProject } from "@/lib/projects";

type Props = { params: Promise<{ slug: string }> };

export const metadata: Metadata = { title: "Sdílené části" };

/** Header, footer and the content shared with other webs. */
export default function SharedPartsRoute({ params }: Props) {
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
  const { counts, shared } = await getContentCounts(slug, project.name);

  return (
    <SharedPartsTab
      projectSlug={slug}
      projectName={project.name}
      shared={shared.map(({ id, name, sites }) => ({ id, name, sites }))}
      counts={counts}
    />
  );
}
