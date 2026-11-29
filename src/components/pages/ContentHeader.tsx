import type { ReactNode } from "react";
import { PageIntro } from "@/components/app/PageIntro";
import { TabNav } from "@/components/ui/TabNav";

export type ContentCounts = {
  pages: number;
  collections: number;
  shared: number;
};

type ContentHeaderProps = {
  projectSlug: string;
  /** One sentence about the current tab. */
  description: string;
  counts: ContentCounts;
  /** Main action of the current tab. */
  action?: ReactNode;
};

/**
 * Title and tabs shared by the three lists of "Editor obsahu": pages,
 * collections and the parts shared by the whole web or by several webs.
 */
export function ContentHeader({
  projectSlug,
  description,
  counts,
  action,
}: ContentHeaderProps) {
  const base = `/projects/${projectSlug}/pages`;

  return (
    <>
      <PageIntro
        title="Editor obsahu"
        description={description}
        action={action}
      />
      <TabNav
        label="Obsah webu"
        tabs={[
          { label: "Stránky", href: base, count: counts.pages },
          {
            label: "Kolekce",
            href: `${base}/collections`,
            count: counts.collections,
          },
          {
            label: "Sdílené části",
            href: `${base}/shared`,
            count: counts.shared,
          },
        ]}
      />
    </>
  );
}
