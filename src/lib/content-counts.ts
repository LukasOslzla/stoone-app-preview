import { getCollections } from "@/lib/collections";
import { getEditorData } from "@/lib/editor";
import { getSitePages } from "@/lib/pages";

/** Numbers on the tabs of "Editor obsahu" (pages, collections, shared parts). */
export async function getContentCounts(
  projectSlug: string,
  projectName: string,
) {
  const [pages, collections, editor] = await Promise.all([
    getSitePages(projectSlug),
    getCollections(projectSlug),
    getEditorData(projectSlug, projectName),
  ]);
  return {
    counts: {
      pages: pages.length,
      collections: collections.length,
      // Header and footer plus the content shared with other webs.
      shared: 3,
    },
    pages,
    collections,
    shared: [editor.shared],
  };
}
