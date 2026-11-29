/**
 * Collections: lists of records of one kind that the web works with
 * (inquiries from forms, news, documents to download).
 *
 * MOCK DATA — replace the functions below with real API calls.
 */

export type CollectionColumn = {
  id: string;
  label: string;
  /** Tailwind width class; columns without it share the rest. */
  width?: string;
};

export type CollectionRecord = { id: string } & Record<string, string>;

export type Collection = {
  id: string;
  name: string;
  description: string;
  /** Where the records come from. */
  source: "form" | "manual";
  /** Total number of records (the list below is the latest few). */
  total: number;
  columns: CollectionColumn[];
  records: CollectionRecord[];
};

const collections: Collection[] = [
  {
    id: "inquiries",
    name: "Poptávky",
    description: "Zprávy z formulářů na webu",
    source: "form",
    total: 76,
    columns: [
      { id: "name", label: "Jméno" },
      { id: "unit", label: "Byt", width: "w-[110px]" },
      { id: "form", label: "Formulář", width: "w-[190px]" },
      { id: "received", label: "Přijato", width: "w-[130px]" },
      { id: "state", label: "Stav", width: "w-[120px]" },
    ],
    records: [
      ["Jana Nováková", "A.421", "Detail bytu", "dnes 13:40", "Nová"],
      ["Petr Dvořák", "A.221", "Detail bytu", "dnes 9:12", "Nová"],
      ["Lucie Marková", "—", "Kontakt", "včera", "Vyřízená"],
      ["Tomáš Král", "B.604", "Detail bytu", "24. 11.", "Vyřízená"],
      ["Eva Šimková", "—", "Financování", "22. 11.", "Vyřízená"],
    ].map(([name, unit, form, received, state], index) => ({
      id: `inquiry-${index}`,
      name,
      unit,
      form,
      received,
      state,
    })),
  },
  {
    id: "news",
    name: "Aktuality",
    description: "Novinky ze stavby a z prodeje",
    source: "manual",
    total: 6,
    columns: [
      { id: "title", label: "Nadpis" },
      { id: "published", label: "Zveřejněno", width: "w-[140px]" },
      { id: "author", label: "Autor", width: "w-[150px]" },
    ],
    records: [
      ["Hrubá stavba budovy AB je hotová", "18. 11. 2026", "Jana N."],
      ["Otevřeli jsme vzorový byt", "2. 11. 2026", "Dominik Ř."],
      ["Spouštíme prodej druhé etapy", "14. 10. 2026", "Jana N."],
    ].map(([title, published, author], index) => ({
      id: `news-${index}`,
      title,
      published,
      author,
    })),
  },
  {
    id: "downloads",
    name: "Ke stažení",
    description: "Dokumenty, které si zájemci stahují z webu",
    source: "manual",
    total: 4,
    columns: [
      { id: "title", label: "Název" },
      { id: "file", label: "Soubor", width: "w-[220px]" },
      { id: "downloads", label: "Stažení (30 dní)", width: "w-[150px]" },
    ],
    records: [
      ["Standardy vybavení", "standardy-2026.pdf", "214"],
      ["Platební kalendář", "platebni-kalendar.pdf", "96"],
      ["Vzor smlouvy", "vzor-smlouvy.pdf", "41"],
      ["Katalog projektu", "momentum-katalog.pdf", "187"],
    ].map(([title, file, downloads], index) => ({
      id: `download-${index}`,
      title,
      file,
      downloads,
    })),
  },
];

export async function getCollections(
  projectSlug: string,
): Promise<Collection[]> {
  void projectSlug;
  return collections;
}
