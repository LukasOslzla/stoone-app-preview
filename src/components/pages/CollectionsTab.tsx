"use client";

import { useState } from "react";
import { ChatCenteredTextIcon, ListBulletsIcon } from "@phosphor-icons/react";
import { Card, CardHeader } from "@/components/ui/Card";
import {
  DataTable,
  sortRows,
  type DataTableColumn,
  type SortState,
} from "@/components/ui/DataTable";
import { cn } from "@/lib/cn";
import type { Collection, CollectionRecord } from "@/lib/collections";
import { outOf, plural } from "@/lib/format";
import { ContentHeader, type ContentCounts } from "./ContentHeader";

type CollectionsTabProps = {
  projectSlug: string;
  collections: Collection[];
  counts: ContentCounts;
};

/** "Editor obsahu" – tab Kolekce: collections on the left, records on the right. */
export function CollectionsTab({
  projectSlug,
  collections,
  counts,
}: CollectionsTabProps) {
  const [selectedId, setSelectedId] = useState(collections[0]?.id);
  const [sort, setSort] = useState<SortState | null>(null);
  const selected =
    collections.find((collection) => collection.id === selectedId) ??
    collections[0];

  const columns: DataTableColumn<CollectionRecord>[] = selected.columns.map(
    (column, index) => ({
      id: column.id,
      header: column.label,
      width: column.width,
      sortValue: (record) => record[column.id],
      cell: (record) =>
        index === 0 ? (
          <span className="text-sm font-semibold text-fg">
            {record[column.id]}
          </span>
        ) : (
          record[column.id]
        ),
    }),
  );

  return (
    <div className="flex flex-col gap-6 px-8 pt-7 pb-8">
      <ContentHeader
        projectSlug={projectSlug}
        counts={counts}
        description="Kolekce jsou seznamy záznamů, se kterými web pracuje: poptávky z formulářů, aktuality nebo dokumenty ke stažení."
      />

      <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
        <div
          role="group"
          aria-label="Kolekce"
          className="flex w-full flex-col gap-2.5 lg:w-[300px] lg:shrink-0"
        >
          {collections.map((collection) => {
            const active = collection.id === selected.id;
            const IconComponent =
              collection.source === "form"
                ? ChatCenteredTextIcon
                : ListBulletsIcon;
            return (
              <button
                key={collection.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setSelectedId(collection.id);
                  setSort(null);
                }}
                className={cn(
                  "flex flex-col gap-2 rounded-2xl p-4 text-left transition-colors focus-visible:outline-[1.5px] focus-visible:outline-offset-2 focus-visible:outline-beige",
                  active
                    ? "border-[1.5px] border-beige bg-beige/8"
                    : "surface-card hover:brightness-110",
                )}
              >
                <span className="flex items-center gap-2.5">
                  <span
                    className={cn(
                      "flex size-8 shrink-0 items-center justify-center rounded-[10px]",
                      active ? "bg-beige text-ink" : "bg-control text-fg",
                    )}
                  >
                    <IconComponent weight="fill" className="size-[15px]" />
                  </span>
                  <span className="min-w-0 flex-1 font-text text-base leading-[1.4] font-medium text-fg">
                    {collection.name}
                  </span>
                  <span className="font-text text-xs leading-[1.4] text-fg-3">
                    {collection.total}{" "}
                    {plural(collection.total, ["záznam", "záznamy", "záznamů"])}
                  </span>
                </span>
                <span className="font-text text-xs leading-[1.45] text-fg-3">
                  {collection.description}
                </span>
              </button>
            );
          })}
        </div>

        <Card className="flex min-w-0 flex-1 flex-col px-6 py-5">
          <div className="pb-2">
            <CardHeader
              title={selected.name}
              description={
                selected.source === "form"
                  ? "Záznamy přibývají samy z formulářů na webu."
                  : "Záznamy přidáváte ručně; na webu se řadí od nejnovějších."
              }
            />
          </div>
          <DataTable
            columns={columns}
            rows={sortRows(selected.records, columns, sort)}
            rowKey={(record) => record.id}
            sort={sort}
            onSortChange={setSort}
            minWidth={560}
          />
          <p className="pt-3 font-text text-[13px] leading-[1.4] text-fg-3">
            Zobrazeno {selected.records.length} {outOf(selected.total)}{" "}
            {plural(selected.total, ["záznamu", "záznamů", "záznamů"])}
          </p>
        </Card>
      </div>
    </div>
  );
}
