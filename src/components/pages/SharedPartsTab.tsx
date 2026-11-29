import Link from "next/link";
import {
  LinkSimpleIcon,
  PencilSimpleIcon,
  SquareHalfBottomIcon,
  SquareHalfIcon,
} from "@phosphor-icons/react/ssr";
import { Card } from "@/components/ui/Card";
import { plural } from "@/lib/format";
import { ContentHeader, type ContentCounts } from "./ContentHeader";

type SharedPartsTabProps = {
  projectSlug: string;
  projectName: string;
  /** Content shared with other webs (opening hours…). */
  shared: { id: string; name: string; sites: string[] }[];
  counts: ContentCounts;
};

/**
 * "Editor obsahu" – tab Sdílené části: what is not a page of its own. The
 * header and footer repeat on every page of this web; shared content is
 * edited once and shows on several webs.
 */
export function SharedPartsTab({
  projectSlug,
  projectName,
  shared,
  counts,
}: SharedPartsTabProps) {
  const editor = `/projects/${projectSlug}/editor`;

  const groups = [
    {
      title: `Celý web ${projectName}`,
      note: "Zobrazuje se na každé stránce tohoto webu.",
      parts: [
        {
          id: "header",
          name: "Hlavička",
          description: "Logo, položky menu a odkazy vpravo",
          icon: SquareHalfIcon,
          accent: false,
        },
        {
          id: "footer",
          name: "Patička",
          description: "Kontakt, odkazy a sociální sítě",
          icon: SquareHalfBottomIcon,
          accent: false,
        },
      ],
    },
    {
      title: "Společné pro více projektů",
      note: "Upravíte na jednom místě, změna se projeví na všech uvedených webech.",
      parts: shared.map((item) => ({
        id: item.id,
        name: item.name,
        description: `${item.sites.length} ${plural(item.sites.length, ["web", "weby", "webů"])}: ${item.sites.join(", ")}`,
        icon: LinkSimpleIcon,
        accent: true,
      })),
    },
  ];

  return (
    <div className="flex flex-col gap-6 px-8 pt-7 pb-8">
      <ContentHeader
        projectSlug={projectSlug}
        counts={counts}
        description="Části webu, které nejsou samostatná stránka: opakují se na celém webu, nebo je sdílí víc projektů."
      />

      {groups.map((group) => (
        <section key={group.title} className="flex flex-col gap-3">
          <div className="flex flex-col gap-0.5">
            <h2 className="font-title text-lg leading-[1.25] font-medium text-fg">
              {group.title}
            </h2>
            <p className="font-text text-[13px] leading-[1.4] text-fg-3">
              {group.note}
            </p>
          </div>
          <ul className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            {group.parts.map((part) => (
              <li key={part.id}>
                <Card className="flex items-center gap-3.5 rounded-2xl p-4">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-control">
                    <part.icon
                      weight="fill"
                      className={`size-[18px] ${part.accent ? "text-ai" : "text-fg"}`}
                    />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-px">
                    <span className="font-text text-[15px] leading-[1.4] font-semibold text-fg">
                      {part.name}
                    </span>
                    <span className="truncate font-text text-xs leading-[1.4] text-fg-3">
                      {part.description}
                    </span>
                  </span>
                  <Link
                    href={`${editor}?part=${part.id}`}
                    aria-label={`Upravit: ${part.name}`}
                    className="flex h-[30px] shrink-0 items-center gap-1.5 rounded-full border border-line px-3 font-text text-[13px] leading-none font-semibold text-fg transition-colors hover:bg-tint/5 focus-visible:outline-[1.5px] focus-visible:outline-offset-2 focus-visible:outline-beige"
                  >
                    <PencilSimpleIcon
                      weight="fill"
                      className="size-[13px] text-fg-2"
                    />
                    Upravit
                  </Link>
                </Card>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
